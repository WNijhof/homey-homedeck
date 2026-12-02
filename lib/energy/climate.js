// Copied from Energy Dashboard (lib/climate.js) by scripts/sync-energy.js. Do not edit here.
'use strict';

// Humidity per room (block "Vocht en condens"): every device with a humidity sensor, grouped by
// its Homey zone, with the temperature of that room, the dew point and whether the windows can
// mist up. Window glass is colder than the room: how much colder follows from the glazing and the
// outdoor temperature (the centre of the pane; the edge and the frame are colder still, so a margin
// is kept). The app keeps one value per hour per room itself (Insights keeps fine steps only for a
// week), and finds peaks such as a shower: how long the room takes to dry again.

const DAY = 24 * 3600 * 1000;
const HOUR = 3600 * 1000;
const MINUTE = 60 * 1000;

// U-value of the glass (W/m²K) and the inner surface resistance (m²K/W) used for condensation
// checks. The centre of the pane is T_in - (T_in - T_out) x U x Rsi.
const GLAZING = { single: 5.8, double: 2.8, hr: 1.8, hrpp: 1.1, triple: 0.6 };
const DEFAULT_GLAZING = 'hrpp';
const RSI = 0.13;
// The edge of the pane and the frame are colder than its centre
const EDGE_MARGIN = 2;
const DEFAULT_LIMIT = 70;
// A warning ends only when the humidity is this far under the limit again, so it does not repeat
const HYSTERESIS = 5;
// Warmer heating is only suggested up to this many degrees above the room temperature now
const WARMER_MAX = 4;

// Names of devices or zones that are outside, and of sensors that are not about a room
const OUTDOOR = /buiten|outdoor|outside|tuin|garden|balkon|balcony|terras|weerstation|weather station/i;
const NOT_ROOM = /koel|vriez|fridge|freez|boiler|\bcv\b|ketel|warmtepomp|heat ?pump|aquarium|vijver|pond|zwembad|pool|sauna/i;
const NOT_ROOM_CLASSES = new Set(['heatpump', 'boiler', 'waterheater', 'fridge', 'freezer', 'car', 'vehicle']);

const LOG_VERSION = 1;
const KEEP_DAYS = 400;
const PEAKS_KEPT = 30;

const number = (d, capability) => {
  const v = d?.capabilitiesObj?.[capability]?.value;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
};
const has = (d, capability) => (d?.capabilities || []).includes(capability);
const round = (v, digits = 1) => (typeof v === 'number' ? Math.round(v * 10 ** digits) / 10 ** digits : null);
const median = list => {
  const sorted = list.filter(v => typeof v === 'number').sort((a, b) => a - b);
  if (!sorted.length) return null;
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
const mean = list => {
  const known = list.filter(v => typeof v === 'number');
  return known.length ? known.reduce((a, b) => a + b, 0) / known.length : null;
};

// Dew point (°C) with the Magnus formula (Sonntag constants), good to a few tenths from -45 to 60 °C
function dewPoint(temp, rh) {
  if (typeof temp !== 'number' || typeof rh !== 'number' || rh <= 0) return null;
  const g = Math.log(Math.min(100, rh) / 100) + 17.62 * temp / (243.12 + temp);
  return 243.12 * g / (17.62 - g);
}

// Water in the air, in grams per cubic metre
function absoluteHumidity(temp, rh) {
  if (typeof temp !== 'number' || typeof rh !== 'number') return null;
  const vapour = 6.112 * Math.exp(17.62 * temp / (243.12 + temp)) * Math.min(100, Math.max(0, rh)) / 100;
  return 216.7 * vapour / (273.15 + temp);
}

const glazingOf = key => (GLAZING[key] ? key : DEFAULT_GLAZING);

// The temperature of the centre of the glass
function glassTemperature(inside, outside, glazing = DEFAULT_GLAZING) {
  if (typeof inside !== 'number' || typeof outside !== 'number') return null;
  return inside - (inside - outside) * GLAZING[glazingOf(glazing)] * RSI;
}

const isOutdoor = (d, zoneNames = {}) => OUTDOOR.test(d.name || '') || OUTDOOR.test(zoneNames[d.zone] || '');
const notRoom = (d, found = {}) => NOT_ROOM.test(d.name || '') || NOT_ROOM_CLASSES.has(d.class) || NOT_ROOM_CLASSES.has(d.virtualClass)
  || d.id === found.boiler?.id || (found.heating || []).some(h => h.id === d.id);

// The settings of one room, with the house's defaults
function roomSettings(cfg = {}, zone) {
  const own = (cfg.rooms && cfg.rooms[zone]) || {};
  const limit = Number(own.limit) > 0 ? Number(own.limit) : Number(cfg.limit) > 0 ? Number(cfg.limit) : DEFAULT_LIMIT;
  return { hide: own.hide === true, limit: Math.min(99, Math.max(30, limit)), glazing: glazingOf(own.glazing || cfg.glazing) };
}

// Every room (zone) with at least one humidity sensor. The temperature comes from those sensors,
// else from the other temperature sensors in the room (their median). `all` also gives the rooms
// that are left out in the settings (for the settings page).
function climateRooms(devices, zoneNames = {}, cfg = {}, found = {}, { all = false } = {}) {
  const sensors = devices.filter(d => has(d, 'measure_humidity') && !isOutdoor(d, zoneNames) && !notRoom(d, found));
  const byZone = new Map();
  for (const d of sensors) {
    const zone = d.zone || 'none';
    if (!byZone.has(zone)) byZone.set(zone, []);
    byZone.get(zone).push(d);
  }
  const rooms = [];
  for (const [zone, list] of byZone) {
    const settings = roomSettings(cfg, zone);
    if (settings.hide && !all) continue;
    const working = list.filter(d => d.available !== false);
    let temps = working.filter(d => number(d, 'measure_temperature') !== null);
    let temperature = mean(temps.map(d => number(d, 'measure_temperature')));
    if (temperature === null) {
      temps = devices.filter(d => d.zone === zone && d.available !== false && number(d, 'measure_temperature') !== null
        && !isOutdoor(d, zoneNames) && !notRoom(d, found));
      temperature = median(temps.map(d => number(d, 'measure_temperature')));
    }
    rooms.push({
      id: zone,
      name: zoneNames[zone] || list[0].name,
      humidity: round(mean(working.map(d => number(d, 'measure_humidity'))), 0),
      temperature: round(temperature),
      sensors: list.map(d => ({ id: d.id, name: d.name })),
      tempSensors: temps.map(d => d.id),
      ...settings,
    });
  }
  return rooms.sort((a, b) => a.name.localeCompare(b.name));
}

// An outdoor sensor: the one chosen, else one whose name or room says it is outside
function outdoorSensor(devices, zoneNames = {}, chosen = '') {
  const pinned = chosen && devices.find(d => d.id === chosen);
  const device = pinned || devices.find(d => isOutdoor(d, zoneNames) && number(d, 'measure_temperature') !== null && d.available !== false);
  if (!device || number(device, 'measure_temperature') === null) return null;
  return { source: 'device', name: device.name, temperature: number(device, 'measure_temperature'), humidity: number(device, 'measure_humidity') };
}

// How a room is doing now. Levels: 'wet' (the dew point is above the centre of the glass), 'edge'
// (above its edge), 'high' (humidity above the limit), 'ok', or 'unknown'. With the outdoor air it
// tells whether airing helps (less water in a cubic metre outside) and how warm the room would
// have to be for dry glass.
function roomStatus(room, outdoor) {
  const { humidity: rh, temperature: t } = room;
  if (typeof rh !== 'number') return { level: 'unknown' };
  const dp = dewPoint(t, rh);
  const outT = typeof outdoor?.temperature === 'number' ? outdoor.temperature : null;
  const glass = typeof t === 'number' && outT !== null ? glassTemperature(t, outT, room.glazing) : null;
  let level = rh >= room.limit ? 'high' : 'ok';
  if (dp !== null && glass !== null) {
    if (dp >= glass) level = 'wet';
    else if (dp >= glass - EDGE_MARGIN) level = 'edge';
  }
  if (typeof t !== 'number' && level === 'ok') level = 'unknown';
  const inside = absoluteHumidity(t, rh);
  const outside = typeof outdoor?.humidity === 'number' && outT !== null ? absoluteHumidity(outT, outdoor.humidity) : null;
  // The room temperature at which the edge of the glass stays above the dew point (the water in
  // the air stays the same, so the dew point does too)
  let warmer = null;
  if ((level === 'wet' || level === 'edge') && glass !== null) {
    const k = GLAZING[room.glazing] * RSI;
    const needed = (dp + EDGE_MARGIN + 0.5 - outT * k) / (1 - k);
    warmer = needed - t <= WARMER_MAX ? round(Math.ceil(needed * 2) / 2) : 'no';
  }
  return {
    level,
    dewPoint: round(dp),
    glass: round(glass),
    absolute: round(inside),
    outdoorAbsolute: round(outside),
    // Airing helps when a cubic metre of outdoor air holds clearly less water
    airing: inside !== null && outside !== null ? outside < inside - 1 : null,
    warmer,
  };
}

// ---------- Peaks: a shower, cooking ----------

// A peak starts when the humidity rose at least RISE points above the lowest of the last half hour
// and is at least PEAK_MIN; it ends when it is back within SETTLED points of where it started.
const RISE = 8;
const PEAK_MIN = 60;
const SETTLED = 5;
const PEAK_MAX = 6 * HOUR;
const BASE_WINDOW = 30 * MINUTE;

class PeakDetector {

  constructor() {
    this.recent = [];
    this.open = null;
  }

  // One reading; returns a finished peak or null
  add(t, rh) {
    if (typeof rh !== 'number') return null;
    this.recent.push({ t, rh });
    while (this.recent.length && this.recent[0].t < t - BASE_WINDOW) this.recent.shift();
    if (this.open) {
      this.open.peak = Math.max(this.open.peak, rh);
      if (rh <= this.open.base + SETTLED || t - this.open.at > PEAK_MAX) {
        const done = { at: this.open.at, minutes: Math.round((t - this.open.at) / MINUTE), base: Math.round(this.open.base), peak: Math.round(this.open.peak), settled: rh <= this.open.base + SETTLED };
        this.open = null;
        return done;
      }
      return null;
    }
    // The latest lowest reading: the peak starts where the rise starts
    const low = this.recent.reduce((m, r) => (r.rh <= m.rh ? r : m), this.recent[0]);
    if (rh - low.rh >= RISE && rh >= PEAK_MIN) this.open = { at: low.t, base: low.rh, peak: rh };
    return null;
  }

}

// The peaks in a list of readings [{ t, v }], oldest first
function findPeaks(entries) {
  const detector = new PeakDetector();
  const peaks = [];
  for (const e of entries) {
    const done = detector.add(typeof e.t === 'number' ? e.t : new Date(e.t).getTime(), e.v);
    if (done) peaks.push(done);
  }
  return peaks;
}

// How long a room takes to dry after a peak: the median of the settled peaks of the last 14 days
function peakSummary(peaks = [], now = Date.now()) {
  const recent = peaks.filter(p => p.at >= now - 14 * DAY);
  const settled = recent.filter(p => p.settled);
  if (!recent.length) return null;
  return {
    count: recent.length,
    minutes: settled.length ? Math.round(median(settled.map(p => p.minutes))) : null,
    peak: Math.round(median(recent.map(p => p.peak))),
    last: recent[recent.length - 1],
  };
}

// ---------- The app's own log ----------

const dayKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function validClimateLog(log) {
  return log && log.version === LOG_VERSION && log.days && typeof log.days === 'object'
    ? { peaks: {}, ...log }
    : { version: LOG_VERSION, days: {}, peaks: {}, replayed: {} };
}

// Watches the rooms about once a minute: keeps the hour averages, finds peaks, and decides on the
// warnings (with a margin before a warning ends, so it does not come and go around the limit)
class ClimateMonitor {

  constructor(log) {
    this.log = validClimateLog(log);
    if (!this.log.replayed) this.log.replayed = {};
    this.hour = null;
    this.sums = new Map();
    this.detectors = new Map();
    this.high = new Map();
    this.wet = new Map();
    this.latest = [];
  }

  // `rooms` from climateRooms() with their roomStatus() as `status`. Returns what changed:
  // { saved: the log has a new hour or peak, started: [warnings that began now] }
  track(rooms, now = Date.now()) {
    let saved = false;
    const hour = Math.floor(now / HOUR) * HOUR;
    if (this.hour !== null && hour !== this.hour) {
      this.flush(this.hour);
      saved = true;
    }
    this.hour = hour;
    const started = [];
    const seen = new Set();
    for (const room of rooms) {
      seen.add(room.id);
      if (typeof room.humidity === 'number') {
        const sum = this.sums.get(room.id) || { rh: 0, n: 0, t: 0, tn: 0 };
        sum.rh += room.humidity;
        sum.n += 1;
        if (typeof room.temperature === 'number') {
          sum.t += room.temperature;
          sum.tn += 1;
        }
        this.sums.set(room.id, sum);
        if (!this.detectors.has(room.id)) this.detectors.set(room.id, new PeakDetector());
        const peak = this.detectors.get(room.id).add(now, room.humidity);
        if (peak) {
          this.addPeaks(room.id, [peak]);
          saved = true;
        }
      }
      const status = room.status || {};
      // Too humid: from the limit up, until it is HYSTERESIS points under it again
      if (typeof room.humidity === 'number') {
        if (!this.high.has(room.id) && room.humidity >= room.limit) {
          this.high.set(room.id, now);
          started.push({ type: 'high', room, since: now });
        } else if (this.high.has(room.id) && room.humidity < room.limit - HYSTERESIS) {
          this.high.delete(room.id);
        }
      }
      // Mist on the glass: from the edge of the pane, until the dew point is a degree below it again
      const misting = status.level === 'wet' || status.level === 'edge';
      if (!this.wet.has(room.id) && misting) {
        this.wet.set(room.id, now);
        started.push({ type: 'condensation', room, since: now });
      } else if (this.wet.has(room.id) && !misting && (status.glass === null || status.dewPoint === null || status.dewPoint < status.glass - EDGE_MARGIN - 1)) {
        this.wet.delete(room.id);
      }
    }
    for (const id of [...this.high.keys()]) if (!seen.has(id)) this.high.delete(id);
    for (const id of [...this.wet.keys()]) if (!seen.has(id)) this.wet.delete(id);
    this.latest = rooms;
    return { saved, started };
  }

  // The averages of a finished hour go in the log as [humidity, temperature]
  flush(hour) {
    const date = new Date(hour);
    const key = dayKey(date);
    const h = date.getHours();
    for (const [id, sum] of this.sums) {
      if (!sum.n) continue;
      const day = this.log.days[key] || (this.log.days[key] = {});
      const hours = day[id] || (day[id] = new Array(24).fill(null));
      hours[h] = [Math.round(sum.rh / sum.n), sum.tn ? round(sum.t / sum.tn) : null];
    }
    this.sums.clear();
    this.prune(hour);
  }

  addPeaks(id, peaks) {
    const list = [...(this.log.peaks[id] || []), ...peaks]
      .filter((p, i, all) => all.findIndex(q => Math.abs(q.at - p.at) < 20 * MINUTE) === i)
      .sort((a, b) => a.at - b.at);
    this.log.peaks[id] = list.slice(-PEAKS_KEPT);
  }

  prune(now = Date.now()) {
    const oldest = dayKey(new Date(now - KEEP_DAYS * DAY));
    for (const key of Object.keys(this.log.days)) if (key < oldest) delete this.log.days[key];
  }

  // The warnings of now, in the language of `t` (TEXTS below)
  alerts(lang = 'nl') {
    const t = TEXTS[lang] || TEXTS.nl;
    const out = [];
    for (const room of this.latest) {
      if (this.wet.has(room.id)) {
        out.push({ id: `condens-${room.id}-${this.wet.get(room.id)}`, level: 'warning', text: t.condensation(room.name, room.humidity, decimal(room.status?.dewPoint, lang)) });
      } else if (this.high.has(room.id)) {
        out.push({ id: `humid-${room.id}-${this.high.get(room.id)}`, level: 'info', text: t.high(room.name, room.humidity, room.limit) });
      }
    }
    return out;
  }

  // Hour points of one room from the log, [{ t, rh, temp }]
  hours(id, from, till) {
    const out = [];
    for (const [key, day] of Object.entries(this.log.days)) {
      const hours = day[id];
      if (!hours) continue;
      const [y, m, d] = key.split('-').map(Number);
      hours.forEach((v, h) => {
        if (!v) return;
        const t = new Date(y, m - 1, d, h, 30).getTime();
        if (t >= from && t < till) out.push({ t, rh: v[0], temp: v[1] });
      });
    }
    return out.sort((a, b) => a.t - b.t);
  }

}

const decimal = (value, lang) => {
  if (typeof value !== 'number') return '?';
  const text = Number.isInteger(Math.round(value * 10) / 10) ? String(Math.round(value)) : value.toFixed(1);
  return lang === 'nl' ? text.replace('.', ',') : text;
};

const TEXTS = {
  nl: {
    high: (room, rh, limit) => `${room}: luchtvochtigheid ${rh}%, boven je grens van ${limit}%`,
    condensation: (room, rh, dp) => `${room}: kans op condens op de ramen (${rh}%, dauwpunt ${dp} °C)`,
  },
  en: {
    high: (room, rh, limit) => `${room}: humidity ${rh}%, above your limit of ${limit}%`,
    condensation: (room, rh, dp) => `${room}: windows may mist up (${rh}%, dew point ${dp} °C)`,
  },
};

// ---------- Charts ----------

// The periods of the room chart, with the Insights resolution that reaches back far enough and
// the step of the chart
const CHART_PERIODS = {
  day: { span: DAY, step: 15 * MINUTE, resolution: 'last24Hours' },
  week: { span: 7 * DAY, step: HOUR, resolution: 'last7Days' },
  month: { span: 30 * DAY, step: 3 * HOUR, resolution: 'last31Days' },
  year: { span: 365 * DAY, step: DAY, resolution: 'last2Years' },
};

// Averages of [{ t, v }] in steps from `start`; null for a step without readings. With `hold` a
// value is carried into empty steps after it (Insights logs only a change), up to `hold` steps.
function inSteps(points, start, steps, stepMs, { hold = 0 } = {}) {
  const sum = new Array(steps).fill(0);
  const count = new Array(steps).fill(0);
  for (const p of points) {
    const t = typeof p.t === 'number' ? p.t : new Date(p.t).getTime();
    const i = Math.floor((t - start) / stepMs);
    if (i < 0 || i >= steps || typeof p.v !== 'number') continue;
    sum[i] += p.v;
    count[i] += 1;
  }
  const out = sum.map((s, i) => (count[i] ? s / count[i] : null));
  if (hold) {
    let last = null;
    let age = 0;
    for (let i = 0; i < steps; i++) {
      if (out[i] !== null) { last = out[i]; age = 0; } else if (last !== null && ++age <= hold) out[i] = last;
    }
  }
  return out;
}

// Several devices in one room: the mean per step of the ones that have a value
const combine = lists => {
  if (!lists.length) return null;
  return lists[0].map((_, i) => mean(lists.map(l => l[i])));
};

// The chart of one room. `insights` holds per sensor its entries ({ humidity: [[...]], temperature:
// [[...]] }); the app's own hour log fills the steps Insights has nothing for, and wins in steps of
// an hour or longer (Insights is coarse after a week). `weather` gives hourly outdoor points
// [{ t, temp, rh }] for the dew point against the glass.
function climateChart({ room, period = 'day', insights = {}, logHours = [], weather = [], now = Date.now() }) {
  const p = CHART_PERIODS[period] || CHART_PERIODS.day;
  const steps = Math.round(p.span / p.step);
  const start = Math.floor((now - p.span) / p.step) * p.step + p.step;
  const hold = Math.max(1, Math.round(2 * HOUR / p.step));
  const fromInsights = key => combine((insights[key] || []).map(list => inSteps(list, start, steps, p.step, { hold })));
  const fromLog = key => inSteps(logHours.map(h => ({ t: h.t, v: key === 'rh' ? h.rh : h.temp })), start, steps, p.step);
  const merge = (a, b) => {
    if (!a && !b) return null;
    return Array.from({ length: steps }, (_, i) => {
      const own = b ? b[i] : null;
      const ins = a ? a[i] : null;
      return p.step >= HOUR ? (own ?? ins) : (ins ?? own);
    });
  };
  const humidity = merge(fromInsights('humidity'), fromLog('rh'));
  const temperature = merge(fromInsights('temperature'), fromLog('temp'));
  const outdoor = weather.length && p.span <= 7 * DAY
    ? inSteps(weather.map(w => ({ t: w.t, v: w.temp })), start, steps, p.step, { hold: Math.max(1, Math.round(HOUR / p.step)) })
    : null;
  const dew = humidity && temperature ? humidity.map((rh, i) => round(dewPoint(temperature[i], rh))) : null;
  const glass = outdoor && temperature ? temperature.map((t, i) => round(glassTemperature(t, outdoor[i], room.glazing))) : null;
  return {
    room: room.id,
    name: room.name,
    period,
    start,
    step: p.step,
    limit: room.limit,
    glazing: room.glazing,
    humidity: humidity && humidity.map(v => round(v, 0)),
    temperature: temperature && temperature.map(v => round(v)),
    dewPoint: dew,
    glass,
    outdoor: outdoor && outdoor.map(v => round(v)),
  };
}

// What the block shows: per room now, its status and its peaks, the room most at risk first
const LEVEL_ORDER = { wet: 0, edge: 1, high: 2, ok: 3, unknown: 4 };
function climateSummary(rooms, outdoor, peaks = {}, now = Date.now()) {
  return {
    outdoor: outdoor ? { source: outdoor.source, name: outdoor.name || null, temperature: round(outdoor.temperature), humidity: round(outdoor.humidity, 0) } : null,
    rooms: rooms
      .map(room => ({
        id: room.id,
        name: room.name,
        humidity: room.humidity,
        temperature: room.temperature,
        limit: room.limit,
        glazing: room.glazing,
        sensors: room.sensors.map(s => s.name),
        ...(room.status || roomStatus(room, outdoor)),
        peaks: peakSummary(peaks[room.id], now),
      }))
      .sort((a, b) => (LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]) || ((b.humidity ?? 0) - (a.humidity ?? 0))),
  };
}

module.exports = {
  GLAZING, DEFAULT_GLAZING, DEFAULT_LIMIT, EDGE_MARGIN, CHART_PERIODS,
  dewPoint, absoluteHumidity, glassTemperature, roomSettings, climateRooms, outdoorSensor, roomStatus,
  PeakDetector, findPeaks, peakSummary, ClimateMonitor, validClimateLog, climateChart, climateSummary, inSteps, isOutdoor,
};
