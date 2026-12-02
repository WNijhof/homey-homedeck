// Copied from Energy Dashboard (lib/heatup.js) by scripts/sync-energy.js. Do not edit here.
'use strict';

// Does every room get warm? (block "Kamers opwarmen"). A room asks for heat while its thermostat
// or radiator valve is set at least DEMAND_GAP above the room temperature: tado and most other
// thermostats give no heat demand in Homey, so that gap is the demand. A warm-up runs from the
// first moment of demand until the room is within REACHED_GAP of its setpoint. Per room the app
// keeps the warm-ups of the last two months: how fast it warmed (°C per hour), how long it took,
// and how often it did not get warm within the hours set. A room that warms much slower than the
// others usually has a radiator that is not balanced, not vented, or too small for the flow
// temperature of the boiler.

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const DEMAND_GAP = 0.5;
const REACHED_GAP = 0.2;
// A setpoint below this is frost protection or "off"
const MIN_TARGET = 10;
const KEEP_DAYS = 60;
const KEEP_EVENTS = 600;
// Warm-ups that were stopped (setpoint lowered, thermostat off) count only when they lasted this long
const STOPPED_MIN = 30 * MINUTE;
// A rate needs a warm-up of at least this long and this much rise
const RATE_MIN_MINUTES = 30;
const RATE_MIN_RISE = 0.3;
// A room is "slower" than the others below this share of their median rate
const SLOWER_SHARE = 0.6;
const DEFAULT_HOURS = 2;

const round = (v, digits = 1) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 10 ** digits) / 10 ** digits : null);
const median = list => {
  const sorted = list.filter(v => typeof v === 'number' && Number.isFinite(v)).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
const number = (d, capability) => {
  const v = d?.capabilitiesObj?.[capability]?.value;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
};

// A heat demand or valve opening (%) when the app of the thermostat gives one (not tado)
const DEMAND_CAPABILITIES = /^(tado_heating_power|heating_power|measure_heating_power|heat_demand|measure_heat_demand|valve_position|measure_valve_position|measure_valve|valve_opening)(\..+)?$/;
function demandCapability(d) {
  return (d?.capabilities || []).find(c => DEMAND_CAPABILITIES.test(c)) || null;
}

// What the tracker needs from a thermostat now
function roomReading(d, outdoor = null) {
  const mode = d?.capabilitiesObj?.thermostat_mode?.value;
  const demandCap = demandCapability(d);
  return {
    id: d.id,
    name: d.name,
    temp: number(d, 'measure_temperature'),
    target: number(d, 'target_temperature'),
    off: mode === 'off' || d?.capabilitiesObj?.onoff?.value === false || d.available === false,
    demand: demandCap ? number(d, demandCap) : null,
    outdoor: typeof outdoor === 'number' ? outdoor : null,
  };
}

class HeatupTracker {

  constructor(log = {}) {
    this.events = Array.isArray(log.events) ? log.events : [];
    this.open = new Map(Object.entries(log.open && typeof log.open === 'object' ? log.open : {}));
    this.replayed = log.replayed || null;
    this.latest = new Map();
  }

  toJSON() {
    return { events: this.events, open: Object.fromEntries(this.open), replayed: this.replayed };
  }

  // One reading of a room. Returns true when the log changed (a warm-up started or ended).
  add(r, now = Date.now()) {
    this.latest.set(r.id, { ...r, at: now });
    const open = this.open.get(r.id);
    const usable = typeof r.temp === 'number' && typeof r.target === 'number' && !r.off && r.target >= MIN_TARGET;
    if (!usable) {
      if (open) return this.close(r.id, open, now, r.temp, false, 'off');
      return false;
    }
    const gap = r.target - r.temp;
    if (open) {
      open.last = r.temp;
      open.lastAt = now;
      open.max = Math.max(open.max ?? r.temp, r.temp);
      if (typeof r.outdoor === 'number' && typeof open.outdoor !== 'number') open.outdoor = r.outdoor;
      // The setpoint went down before the room got there (the evening schedule): stopped, not
      // reached, unless the room was already within reach of the old setpoint
      const lowered = r.target < open.target - REACHED_GAP;
      if (lowered && r.temp < open.target - REACHED_GAP && gap < DEMAND_GAP) return this.close(r.id, open, now, r.temp, false, 'lowered');
      if (gap <= REACHED_GAP) return this.close(r.id, open, now, r.temp, true);
      if (r.target !== open.target) open.target = r.target;
      return false;
    }
    if (gap >= DEMAND_GAP) {
      this.open.set(r.id, { id: r.id, name: r.name, start: now, from: r.temp, target: r.target, last: r.temp, lastAt: now, max: r.temp, outdoor: r.outdoor, notified: false });
      return true;
    }
    return false;
  }

  close(id, open, now, temp, reached, reason = null) {
    this.open.delete(id);
    const minutes = Math.round((now - open.start) / MINUTE);
    if (!reached && now - open.start < STOPPED_MIN) return true;
    const to = typeof temp === 'number' ? temp : open.last;
    const rise = typeof to === 'number' ? to - open.from : null;
    this.events.push({
      id,
      name: open.name,
      start: open.start,
      end: now,
      minutes,
      from: round(open.from),
      to: round(to),
      target: round(open.target),
      reached,
      reason,
      rate: minutes >= RATE_MIN_MINUTES && rise !== null && rise >= RATE_MIN_RISE ? round(rise / (minutes / 60), 2) : null,
      outdoor: round(open.outdoor),
      ...(open.replayed ? { replayed: true } : {}),
    });
    this.prune(now);
    return true;
  }

  prune(now = Date.now()) {
    this.events = this.events.filter(e => e.end >= now - KEEP_DAYS * DAY).slice(-KEEP_EVENTS);
  }

  // Warm-ups running now that did not reach the setpoint within `hours`: each once, for the
  // notification and the Flow card. Returns the ones that are due now and marks them.
  due(hours = DEFAULT_HOURS, now = Date.now()) {
    const out = [];
    for (const open of this.open.values()) {
      if (open.notified || now - open.start < hours * HOUR) continue;
      const latest = this.latest.get(open.id);
      if (!latest || typeof latest.temp !== 'number' || latest.target - latest.temp < DEMAND_GAP) continue;
      open.notified = true;
      out.push(this.describe(open, now));
    }
    return out;
  }

  describe(open, now = Date.now()) {
    const latest = this.latest.get(open.id) || {};
    const hours = (now - open.start) / HOUR;
    const temp = typeof latest.temp === 'number' ? latest.temp : open.last;
    return {
      id: open.id,
      name: open.name,
      start: open.start,
      minutes: Math.round((now - open.start) / MINUTE),
      from: round(open.from),
      temperature: round(temp),
      target: round(latest.target ?? open.target),
      gap: round((latest.target ?? open.target) - temp),
      rate: hours >= 0.5 && typeof temp === 'number' ? round((temp - open.from) / hours, 2) : null,
      demand: typeof latest.demand === 'number' ? Math.round(latest.demand) : null,
    };
  }

  // The warnings of now (shown in the Meldingen block): rooms past the hours set
  alerts(hours = DEFAULT_HOURS, lang = 'nl', now = Date.now()) {
    const t = TEXTS[lang] || TEXTS.nl;
    const out = [];
    for (const open of this.open.values()) {
      if (now - open.start < hours * HOUR) continue;
      const d = this.describe(open, now);
      if (d.gap === null || d.gap < DEMAND_GAP) continue;
      out.push({ id: `heatup-${open.id}-${open.start}`, level: 'warning', text: t.notWarm(d.name, Math.floor(d.minutes / 60), decimal(d.gap, lang), decimal(d.target, lang)) });
    }
    return out;
  }

  // Warm-ups found in Insights from before the tracker ran (hourly readings of the last week),
  // so the block has something to show from the first day
  replay(series, now = Date.now()) {
    const found = [];
    for (const { id, name, temps = [], targets = [] } of series) {
      if (this.open.has(id) || !temps.length) continue;
      const tracker = new HeatupTracker();
      const times = [...new Set([...temps, ...targets].map(e => +e.t))].sort((a, b) => a - b);
      let ti = 0;
      let gi = 0;
      let temp = null;
      let target = null;
      const sortedT = temps.slice().sort((a, b) => a.t - b.t);
      const sortedG = targets.slice().sort((a, b) => a.t - b.t);
      for (const t of times) {
        while (ti < sortedT.length && +sortedT[ti].t <= t) temp = sortedT[ti++].v;
        while (gi < sortedG.length && +sortedG[gi].t <= t) target = sortedG[gi++].v;
        tracker.add({ id, name, temp, target, off: false }, t);
        const open = tracker.open.get(id);
        if (open) open.replayed = true;
      }
      found.push(...tracker.events);
    }
    const first = Math.min(now, ...this.events.map(e => e.start));
    this.events = [...found.filter(e => e.end <= first), ...this.events].sort((a, b) => a.start - b.start);
    this.replayed = now;
    this.prune(now);
    return found.length;
  }

}

const decimal = (value, lang) => {
  if (typeof value !== 'number') return '?';
  const text = Number.isInteger(Math.round(value * 10) / 10) ? String(Math.round(value)) : value.toFixed(1);
  return lang === 'nl' ? text.replace('.', ',') : text;
};

const TEXTS = {
  nl: { notWarm: (room, h, gap, target) => `${room} wordt niet warm: na ${h} uur nog ${gap} °C onder ${target} °C` },
  en: { notWarm: (room, h, gap, target) => `${room} does not get warm: after ${h} hours still ${gap} °C below ${target} °C` },
};

// Per room over the last 30 days: how many warm-ups, the median rate and time, how often it took
// longer than `hours` (or never got there), and whether it is much slower than the other rooms
function heatupSummary(tracker, rooms, { hours = DEFAULT_HOURS, now = Date.now() } = {}) {
  const since = now - 30 * DAY;
  const out = rooms.map(r => {
    const events = tracker.events.filter(e => e.id === r.id && e.start >= since);
    const reached = events.filter(e => e.reached);
    const late = events.filter(e => (e.reached ? e.minutes > hours * 60 : e.minutes >= hours * 60));
    const latest = tracker.latest.get(r.id) || {};
    const open = tracker.open.get(r.id);
    return {
      id: r.id,
      name: r.name,
      temperature: round(latest.temp ?? null),
      target: round(latest.target ?? null),
      off: Boolean(latest.off),
      demand: typeof latest.demand === 'number' ? Math.round(latest.demand) : null,
      now: open ? tracker.describe(open, now) : null,
      count: events.length,
      reached: reached.length,
      late: late.length,
      rate: round(median(events.map(e => e.rate)), 2),
      minutes: reached.length ? Math.round(median(reached.map(e => e.minutes))) : null,
      outdoor: round(median(events.map(e => e.outdoor))),
      last: events.length ? events[events.length - 1] : null,
    };
  });
  // Slower than the rest: compared with the median rate of the other rooms with a rate
  for (const room of out) {
    const others = out.filter(o => o !== room && typeof o.rate === 'number').map(o => o.rate);
    const theirs = median(others);
    room.slower = typeof room.rate === 'number' && theirs && others.length >= 1 && room.rate < theirs * SLOWER_SHARE
      ? round(theirs / room.rate, 1) : null;
  }
  return { hours, rooms: out };
}

// The warm-ups of one room within a chart, for shading the times it asked for heat
function heatupSpans(tracker, id, from, till, now = Date.now()) {
  const spans = tracker.events
    .filter(e => e.id === id && e.end >= from && e.start <= till)
    .map(e => ({ start: e.start, end: e.end, reached: e.reached }));
  const open = tracker.open.get(id);
  if (open && open.start <= till) spans.push({ start: open.start, end: now, reached: false, open: true });
  return spans;
}

module.exports = {
  DEMAND_GAP, REACHED_GAP, DEFAULT_HOURS,
  HeatupTracker, heatupSummary, heatupSpans, roomReading, demandCapability,
};
