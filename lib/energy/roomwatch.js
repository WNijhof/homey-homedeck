// Copied from Energy Dashboard (lib/roomwatch.js) by scripts/sync-energy.js. Do not edit here.
'use strict';

// Watches the rooms once a minute for the blocks "Vocht en condens" and "Kamers opwarmen": the
// humidity per room (lib/climate.js) and the warm-ups per thermostat (lib/heatup.js). Fires the
// Flow cards and, when turned on, a notification in Homey. Shared by the Homey app and the pc
// version, which each give their own ways to read devices, Insights and to save the logs.

const { discover } = require('./energy');
const {
  CHART_PERIODS, climateRooms, outdoorSensor, roomStatus, findPeaks, ClimateMonitor, climateChart, climateSummary, inSteps, isOutdoor,
} = require('./climate');
const { HeatupTracker, heatupSummary, heatupSpans, roomReading, demandCapability, DEFAULT_HOURS } = require('./heatup');

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const CHART_TTL = 2 * MINUTE;
const HEATUP_PERIODS = {
  day: { span: DAY, step: 15 * MINUTE, resolution: 'last24Hours' },
  week: { span: 7 * DAY, step: HOUR, resolution: 'last7Days' },
};
const tenth = v => (typeof v === 'number' ? Math.round(v * 10) / 10 : null);

class RoomWatch {

  // getDevices(), getZoneNames(), getEntries(deviceId, capability, resolution) → [{ t: Date, v }],
  // weather (WeatherService), place() → { lat, lon } | null, config() → the app config,
  // lang() → 'nl' | 'en', saveClimate(log), saveHeatup(log), trigger(card, tokens), notify(text)
  constructor(io) {
    this.io = { log: () => {}, trigger: async () => {}, notify: async () => {}, saveClimate: () => {}, saveHeatup: () => {}, lang: () => 'nl', ...io };
    this.climate = new ClimateMonitor(io.climateLog);
    this.heatup = new HeatupTracker(io.heatupLog || {});
    this.charts = new Map();
    this.outdoorNow = null;
    this.thermostats = [];
  }

  config() {
    const cfg = this.io.config();
    return {
      ...cfg,
      climate: { glazing: 'hrpp', limit: 70, notify: false, outdoor: '', rooms: {}, ...cfg.climate },
      heatup: { hours: DEFAULT_HOURS, notify: false, ...cfg.heatup },
    };
  }

  // The outdoor air: a sensor outside, else the weather at the Homey's place
  async outdoor(devices, zoneNames, cfg) {
    const sensor = outdoorSensor(devices, zoneNames, cfg.climate.outdoor);
    if (sensor) return sensor;
    const weather = await this.io.weather?.hourly(this.io.place() || {}).catch(() => null);
    return weather?.now ? { source: 'weather', name: null, temperature: weather.now.temp, humidity: weather.now.rh } : null;
  }

  async read(now = Date.now()) {
    const cfg = this.config();
    const devices = await this.io.getDevices();
    const zoneNames = (await this.io.getZoneNames().catch(() => ({}))) || {};
    const found = discover(devices, cfg.devices);
    const outdoor = await this.outdoor(devices, zoneNames, cfg);
    const rooms = climateRooms(devices, zoneNames, cfg.climate, found).map(r => ({ ...r, status: roomStatus(r, outdoor) }));
    const thermostats = [found.thermostat, ...(found.rooms || [])].filter(Boolean);
    return { cfg, devices, zoneNames, found, outdoor, rooms, thermostats, now };
  }

  // Once a minute
  async tick(now = Date.now()) {
    const { cfg, devices, outdoor, rooms, thermostats } = await this.read(now);
    this.outdoorNow = outdoor;
    this.thermostats = thermostats.map(d => ({ id: d.id, name: d.name }));
    const lang = this.io.lang();

    // Humidity per room
    if (rooms.length || this.climate.latest.length) {
      const { saved, started } = this.climate.track(rooms, now);
      let changed = saved;
      for (const room of rooms) {
        if (this.climate.log.replayed[room.id]) continue;
        // The first time: the peaks of the last 24 hours from Insights (5-minute steps)
        this.climate.log.replayed[room.id] = now;
        changed = true;
        const sensor = room.sensors[0];
        const entries = sensor ? await this.io.getEntries(sensor.id, 'measure_humidity', 'last24Hours').catch(() => []) : [];
        this.climate.addPeaks(room.id, findPeaks(entries).filter(p => p.at < now - 30 * MINUTE));
      }
      if (changed) await Promise.resolve(this.io.saveClimate(this.climate.log)).catch(err => this.io.log(`Climate log: ${err.message}`));
      const alerts = this.climate.alerts(lang);
      for (const s of started) {
        const status = s.room.status || {};
        const prefix = s.type === 'high' ? 'humid' : 'condens';
        const alert = alerts.find(a => a.id === `${prefix}-${s.room.id}-${s.since}`);
        if (s.type === 'high') {
          await this.io.trigger('humidity-high', { room: s.room.name, humidity: s.room.humidity, temperature: s.room.temperature ?? 0, limit: s.room.limit });
        } else {
          await this.io.trigger('condensation-risk', { room: s.room.name, humidity: s.room.humidity, dew_point: status.dewPoint ?? 0, glass_temperature: status.glass ?? 0 });
        }
        if (cfg.climate.notify && alert) await this.io.notify(alert.text);
      }
    }

    // Warm-ups per thermostat
    let changed = false;
    for (const d of thermostats) changed = this.heatup.add(roomReading(d, outdoor?.temperature), now) || changed;
    for (const id of [...this.heatup.open.keys()]) {
      if (!thermostats.some(d => d.id === id)) changed = this.heatup.close(id, this.heatup.open.get(id), now, null, false, 'gone') || changed;
    }
    if (thermostats.length && !this.heatup.replayed && !this.replaying) {
      this.replaying = true;
      try {
        const series = await Promise.all(thermostats.map(async d => ({
          id: d.id,
          name: d.name,
          temps: await this.io.getEntries(d.id, 'measure_temperature', 'last7Days').catch(() => []),
          targets: await this.io.getEntries(d.id, 'target_temperature', 'last7Days').catch(() => []),
        })));
        const count = this.heatup.replay(series.map(s => ({ ...s, temps: s.temps.filter(e => +e.t < now - HOUR) })), now);
        this.io.log(`Rooms warming up: ${count} warm-ups found in the last week`);
        changed = true;
      } finally {
        this.replaying = false;
      }
    }
    const hours = Number(cfg.heatup.hours) > 0 ? Number(cfg.heatup.hours) : DEFAULT_HOURS;
    const due = this.heatup.due(hours, now);
    if (due.length) {
      changed = true;
      const alerts = this.heatup.alerts(hours, lang, now);
      for (const d of due) {
        await this.io.trigger('room-not-warm', { room: d.name, temperature: d.temperature ?? 0, target: d.target ?? 0, hours: Math.round(d.minutes / 6) / 10 });
        const alert = alerts.find(a => a.id === `heatup-${d.id}-${d.start}`);
        if (cfg.heatup.notify && alert) await this.io.notify(alert.text);
      }
    }
    if (changed) await Promise.resolve(this.io.saveHeatup(this.heatup.toJSON())).catch(err => this.io.log(`Heat-up log: ${err.message}`));
    return { rooms: rooms.length, thermostats: thermostats.length, devices: devices.length };
  }

  // What the climate block shows now: read fresh, so a new screen does not wait for the minute
  async climateNow() {
    const { outdoor, rooms, now } = await this.read();
    return climateSummary(rooms, outdoor, this.climate.log.peaks, now);
  }

  async heatupNow() {
    const { cfg, thermostats, outdoor, now } = await this.read();
    // A screen opened before the first minute still shows the rooms
    for (const d of thermostats) if (!this.heatup.latest.has(d.id)) this.heatup.latest.set(d.id, { ...roomReading(d, outdoor?.temperature), at: now });
    const hours = Number(cfg.heatup.hours) > 0 ? Number(cfg.heatup.hours) : DEFAULT_HOURS;
    return heatupSummary(this.heatup, thermostats.map(d => ({ id: d.id, name: d.name })), { hours, now });
  }

  alerts(lang = 'nl') {
    const cfg = this.config();
    const hours = Number(cfg.heatup.hours) > 0 ? Number(cfg.heatup.hours) : DEFAULT_HOURS;
    return [...this.climate.alerts(lang), ...this.heatup.alerts(hours, lang)];
  }

  // The outdoor temperature over a chart: the outdoor sensor's Insights, else the hourly weather
  async outdoorPoints(devices, zoneNames, cfg, resolution, span) {
    const sensor = cfg.climate.outdoor ? devices.find(d => d.id === cfg.climate.outdoor)
      : devices.find(d => isOutdoor(d, zoneNames) && typeof d.capabilitiesObj?.measure_temperature?.value === 'number');
    if (sensor) {
      return (await this.io.getEntries(sensor.id, 'measure_temperature', resolution).catch(() => [])).map(e => ({ t: +e.t, temp: e.v }));
    }
    if (span > 7 * DAY) return [];
    const weather = await this.io.weather?.hourly(this.io.place() || {}).catch(() => null);
    return weather?.hours || [];
  }

  // /api/room-chart: the chart of one room
  async chart(kind, room, period = 'day') {
    const key = `${kind}|${room}|${period}`;
    const cached = this.charts.get(key);
    if (cached && Date.now() - cached.at < CHART_TTL) return cached.data;
    const data = kind === 'heatup' ? await this.heatupChart(room, period) : await this.climateChart(room, period);
    this.charts.set(key, { at: Date.now(), data });
    for (const [k, v] of this.charts) if (Date.now() - v.at > CHART_TTL) this.charts.delete(k);
    return data;
  }

  async climateChart(id, period) {
    const { cfg, devices, zoneNames, rooms } = await this.read();
    const room = rooms.find(r => r.id === id) || rooms[0];
    if (!room) throw Object.assign(new Error('Geen kamer met een vochtsensor'), { status: 404 });
    const p = CHART_PERIODS[period] ? period : 'day';
    const { resolution, span } = CHART_PERIODS[p];
    const now = Date.now();
    const recent = list => list.filter(e => +e.t >= now - span);
    const [humidity, temperature, weather] = await Promise.all([
      Promise.all(room.sensors.map(s => this.io.getEntries(s.id, 'measure_humidity', resolution).catch(() => []).then(recent))),
      Promise.all(room.tempSensors.map(s => this.io.getEntries(s, 'measure_temperature', resolution).catch(() => []).then(recent))),
      this.outdoorPoints(devices, zoneNames, cfg, resolution, span),
    ]);
    return climateChart({
      room,
      period: p,
      insights: { humidity: humidity.filter(l => l.length), temperature: temperature.filter(l => l.length) },
      logHours: this.climate.hours(room.id, now - span, now),
      weather,
      now,
    });
  }

  async heatupChart(id, period) {
    const { cfg, devices, zoneNames, thermostats } = await this.read();
    const device = thermostats.find(d => d.id === id) || thermostats[0];
    if (!device) throw Object.assign(new Error('Geen thermostaat gevonden'), { status: 404 });
    const p = HEATUP_PERIODS[period] ? period : 'day';
    const { span, step, resolution } = HEATUP_PERIODS[p];
    const now = Date.now();
    const steps = Math.round(span / step);
    const start = Math.floor((now - span) / step) * step + step;
    const [temps, targets, outdoor] = await Promise.all([
      this.io.getEntries(device.id, 'measure_temperature', resolution).catch(() => []),
      this.io.getEntries(device.id, 'target_temperature', resolution).catch(() => []),
      this.outdoorPoints(devices, zoneNames, cfg, resolution, span),
    ]);
    // Insights logs a change only: a setpoint holds until the next one, up to the whole chart
    const points = list => list.map(e => ({ t: +e.t, v: e.v }));
    const now0 = device.capabilitiesObj?.target_temperature?.value;
    let target = targets.length ? inSteps(points(targets), start, steps, step, { hold: steps }) : null;
    if (target && typeof now0 === 'number') {
      // Steps before the first logged setpoint of the chart keep the one before it, if known
      const first = target.findIndex(v => v !== null);
      if (first > 0) target = target.map((v, i) => (i < first ? null : v));
    }
    if (!target && typeof now0 === 'number') target = new Array(steps).fill(now0);
    return {
      room: device.id,
      name: device.name,
      period: p,
      start,
      step,
      temperature: inSteps(points(temps), start, steps, step, { hold: Math.round(2 * HOUR / step) }).map(tenth),
      target: target && target.map(tenth),
      outdoor: outdoor.length ? inSteps(outdoor.map(o => ({ t: o.t, v: o.temp })), start, steps, step, { hold: Math.max(1, Math.round(HOUR / step)) }).map(tenth) : null,
      spans: heatupSpans(this.heatup, device.id, start, now, now),
      demandCapability: demandCapability(device),
    };
  }

  // For the settings page: every room with a humidity sensor (also the hidden ones) and the
  // thermostats, and which device counts as the outdoor sensor
  async settingsInfo() {
    const { cfg, devices, zoneNames, found } = await this.read();
    const all = climateRooms(devices, zoneNames, cfg.climate, found, { all: true });
    const outdoor = outdoorSensor(devices, zoneNames, cfg.climate.outdoor);
    return {
      climateRooms: all.map(r => ({ id: r.id, name: r.name, sensors: r.sensors.map(s => s.name), hide: r.hide, limit: cfg.climate.rooms?.[r.id]?.limit ?? null, glazing: cfg.climate.rooms?.[r.id]?.glazing || '' })),
      heatupRooms: [found.thermostat, ...(found.rooms || [])].filter(Boolean).map(d => ({ id: d.id, name: d.name })),
      outdoor: outdoor ? devices.find(d => d.name === outdoor.name)?.id || null : null,
      isOutdoor: d => isOutdoor(d, zoneNames),
    };
  }

  // For the diagnosis: what was found, without readings
  diagnosis() {
    return {
      climate: {
        rooms: this.climate.latest.map(r => ({ sensors: r.sensors.length, temperature: typeof r.temperature === 'number', level: r.status?.level || null })),
        outdoor: this.outdoorNow?.source || null,
        loggedDays: Object.keys(this.climate.log.days).length,
      },
      heatup: {
        rooms: this.thermostats.length,
        events: this.heatup.events.length,
        open: this.heatup.open.size,
        replayed: this.heatup.replayed,
      },
    };
  }

}

module.exports = { RoomWatch };
