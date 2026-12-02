// Copied from Energy Dashboard (lib/appliances.js) by scripts/sync-energy.js. Do not edit here.
'use strict';

// Is a new fridge or freezer worth buying? The owner picks the plug or meter of the appliance and
// its type. The kWh counter over the last three months, turned into a year, is held against what
// a new appliance of that size uses. A fridge runs day and night, so a few weeks of a counter say
// enough and no detail per hour is needed. The numbers of a new appliance are estimates from
// Dutch consumer sources: a range from frugal to average, unless the owner fills in the label.
// A cooler room saves energy for any fridge, so the new appliance is put in the same room: its
// numbers are scaled from the test climate to the temperature of the room, when a sensor knows it.
// When the size or height is known, real models from a list that ships with the app take the place
// of the estimate: the most frugal one that fits and the one that pays back first. The list holds
// the label data from EPREL (the EU database) and a price checked by hand at release
// (scripts/appliance-models.js), so it is never fetched while the app runs.

const { meterSteps } = require('./energy');
const MODEL_LIST = require('./appliance-models.json');

const WINDOW = 'last3Months';
const DAY = 24 * 3600 * 1000;
// Fewer days than this say too little
const MIN_DAYS = 14;
// A longer hole in the readings (the plug was off) counts neither as time nor as energy
const MAX_GAP = 3 * DAY;
// A fridge never draws this much: above it a counter jumped
const MAX_KW = 3;
const DEFAULT_PRICE = 0.3;
// Within this of a new appliance there is nothing to gain
const CLOSE_TO_NEW = 1.15;
// Years to earn the purchase back; a new appliance lasts about 15 years
const PAYS_OFF = 8;
const LIFETIME = 15;

// The label is measured at 16 and 32 °C: the middle of those counts as its room temperature
const TEST_ROOM = 24;
// Readings of a room: a sensor outside these is in a fridge, a shed or a machine
const ROOM_MIN = 8;
const ROOM_MAX = 40;
const MIN_READINGS = 10;
const MAX_SENSORS = 4;
// Devices that have a temperature, but not the one of the room
const NOT_ROOM = /^(boiler|waterheater|heatpump|evcharger|car|vehicle|battery|solarpanel)$/;
const IN_APPLIANCE = /koel|vries|vriez|fridge|freez/i;

// A new appliance of `liters`: frugal and average kWh per year, a usual purchase in euro, and the
// share of use per °C of room temperature. The leak of heat follows the difference with the inside
// (about 4 °C, a freezer -18 °C) and the compressor works less well in a warmer room.
const TYPES = {
  fridge: { liters: 250, low: 100, high: 130, cost: 600, perDegree: 0.05 },
  combi: { liters: 300, low: 130, high: 180, cost: 800, perDegree: 0.04 },
  freezer: { liters: 200, low: 120, high: 165, cost: 500, perDegree: 0.03 },
};

// A model fits when its size is within this share of the old one
const SIZE_MIN = 0.8;
const SIZE_MAX = 1.25;
// A built-in appliance is a little lower than its niche; a freestanding one may be 1 cm higher
const NICHE_SPARE = 8;
const FREE_SPARE = 1;

const isNumber = v => typeof v === 'number' && Number.isFinite(v);
const positive = v => (isNumber(v) && v > 0 ? v : null);
const time = t => new Date(t).getTime();

// Half of the use of an appliance hardly depends on its size (the compressor, the door)
function reference(type, liters) {
  const size = positive(liters) ? Math.min(Math.max(liters, 30), 800) / type.liters : 1;
  const factor = 0.5 + 0.5 * size;
  return { low: type.low * factor, high: type.high * factor };
}

// How much more (above 1) or less a new appliance uses in this room than on its label
function roomFactor(type, temperature) {
  if (!isNumber(temperature)) return 1;
  return Math.min(Math.max(1 + type.perDegree * (temperature - TEST_ROOM), 0.6), 1.4);
}

const median = list => {
  const sorted = [...list].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

// Sensors in the room of the appliance. A plug's or heater's own temperature is not the room's,
// and neither is a sensor inside the fridge.
function roomSensors(appliance, devices) {
  return devices.filter(d => d.id !== appliance.id && d.zone && d.zone === appliance.zone
    && (d.capabilities || []).includes('measure_temperature')
    && !(d.capabilities || []).includes('measure_power')
    && !NOT_ROOM.test(d.virtualClass || d.class || '') && !IN_APPLIANCE.test(d.name || '')).slice(0, MAX_SENSORS);
}

// The average temperature of the room over the same months: the sensor the owner chose, else
// the median of the sensors in that room. Null when none is known.
async function roomTemperature(item, device, devices, read) {
  const chosen = item.sensor ? devices.filter(d => d.id === item.sensor) : null;
  const means = [];
  for (const sensor of chosen || roomSensors(device, devices)) {
    const capability = (sensor.capabilities || []).find(c => c.startsWith('measure_temperature'));
    const values = (capability ? await read(sensor, capability) : []).map(e => e.v).filter(isNumber);
    if (values.length < MIN_READINGS) continue;
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    if (chosen || (mean >= ROOM_MIN && mean <= ROOM_MAX)) means.push(mean);
  }
  return means.length ? median(means) : null;
}

// kWh and days from a cumulative kWh counter
function fromCounter(entries) {
  let days = 0;
  for (let i = 1; i < entries.length; i++) {
    const gap = time(entries[i].t) - time(entries[i - 1].t);
    if (gap <= MAX_GAP) days += gap / DAY;
  }
  let kWh = 0;
  for (const { prev, next, delta } of meterSteps(entries, MAX_KW)) {
    if (time(next.t) - time(prev.t) <= MAX_GAP) kWh += delta;
  }
  return { kWh, days };
}

// kWh and days from power readings (W), for a plug that keeps no counter in Insights
function fromPower(entries) {
  let days = 0;
  let kWh = 0;
  for (let i = 1; i < entries.length; i++) {
    const gap = time(entries[i].t) - time(entries[i - 1].t);
    if (gap > MAX_GAP) continue;
    days += gap / DAY;
    kWh += entries[i - 1].v * gap / 3600000 / 1000;
  }
  return { kWh, days };
}

// Reads the chosen appliances; one whose device is gone from Homey is left out
async function collectAppliances(list = [], devices, read) {
  const out = [];
  for (const item of list) {
    const device = devices.find(d => d.id === item.device);
    if (!device) continue;
    const has = capability => (device.capabilities || []).includes(capability);
    const counter = fromCounter(has('meter_power') ? await read(device, 'meter_power') : []);
    const power = counter.days >= MIN_DAYS || !has('measure_power') ? null : fromPower(await read(device, 'measure_power'));
    const roomTemp = await roomTemperature(item, device, devices, read);
    out.push({ ...item, name: device.name || '?', roomTemp, ...(power && power.days > counter.days ? power : counter) });
  }
  return out;
}

// What a kWh cost over the last 12 months with a known price; null when that says too little
function averagePrice(rows = []) {
  const known = rows.filter(r => r && r.import > 0 && isNumber(r.costImport)).slice(-12);
  const kWh = known.reduce((sum, r) => sum + r.import, 0);
  const cost = known.reduce((sum, r) => sum + r.costImport, 0);
  return kWh >= 20 && cost > 0 ? cost / kWh : null;
}

const verdictFor = payback => (payback <= PAYS_OFF ? 'replace' : payback <= LIFETIME ? 'broken' : 'keep');

// Models of the list that would take the place of this one: same kind and placing, a size close to
// it and a height that fits. Without a size or height nothing is known to fit.
function fittingModels(item, models) {
  const liters = positive(item.liters);
  const height = positive(item.height);
  if (!liters && !height) return [];
  const builtIn = item.fit === 'builtin';
  return models.filter(m => m.kind === (TYPES[item.type] ? item.type : 'combi') && m.builtIn === builtIn
    && (!liters || (m.liters >= liters * SIZE_MIN && m.liters <= liters * SIZE_MAX))
    && (!height || (m.height <= height + (builtIn ? 0 : FREE_SPARE) && (!builtIn || m.height >= height - NICHE_SPARE))));
}

// The most frugal model that fits and, when prices count, the one that pays back first
function modelAdvice(shared, year, fitting, factor, price, euro) {
  const rated = fitting.map(m => {
    const kWh = m.kWh * factor;
    const save = price === null ? null : (year - kWh) * price;
    const payback = euro && save > 0 ? m.price / save : null;
    return {
      brand: m.brand, model: m.model, eprel: m.eprel, kind: m.kind, builtIn: m.builtIn, liters: m.liters, height: m.height,
      energyClass: m.energyClass, kWh, price: euro ? m.price : null, save, payback,
    };
  });
  const frugal = rated.reduce((best, m) => (m.kWh < best.kWh || (m.kWh === best.kWh && m.price < best.price) ? m : best));
  const paying = rated.filter(m => m.payback !== null);
  const quick = paying.length ? paying.reduce((best, m) => (m.payback < best.payback ? m : best)) : null;
  // A payback of decades says nothing more than "it does not pay back", so it is left out
  const shown = m => ({
    ...m, kWh: Math.round(m.kWh), save: m.save === null ? null : Math.round(m.save),
    payback: m.payback === null || m.payback > 2 * LIFETIME ? null : Math.round(m.payback),
  });
  const models = [{ role: 'frugal', ...shown(frugal) }];
  if (quick && quick !== frugal) models.push({ role: 'quick', ...shown(quick) });
  const result = { ...shared, newLow: Math.round(frugal.kWh), newHigh: Math.round(frugal.kWh), models };
  if (year <= frugal.kWh * CLOSE_TO_NEW) return { ...result, verdict: 'good' };
  if (!quick) return { ...result, verdict: 'saving', kWhLow: Math.round(year - frugal.kWh), kWhHigh: Math.round(year - frugal.kWh) };
  return { ...result, verdict: verdictFor(quick.payback) };
}

function advice(item, price, euro, models) {
  const type = TYPES[item.type] || TYPES.combi;
  const out = { name: item.name, type: TYPES[item.type] ? item.type : 'combi', days: Math.floor(item.days || 0) };
  if (!item.days || item.days < 1) return { ...out, verdict: 'nodata' };
  if (item.days < MIN_DAYS) return { ...out, verdict: 'measuring', daysLeft: Math.ceil(MIN_DAYS - item.days) };
  const year = item.kWh / item.days * 365;
  // Less than a tiny fridge can use: it is off, or the plug does not measure it
  if (year < 20) return { ...out, verdict: 'nodata' };
  // A label or price of their own means the owner has an appliance in mind: no models then
  const own = Boolean(positive(item.newKwh) || positive(item.price));
  const fitting = own ? [] : fittingModels(item, models);
  if (fitting.length) {
    const shared = { ...out, year: Math.round(year) };
    if (isNumber(item.roomTemp)) shared.roomTemp = Math.round(item.roomTemp * 10) / 10;
    return modelAdvice(shared, year, fitting, roomFactor(type, item.roomTemp), price, euro);
  }
  const label = positive(item.newKwh);
  const base = label ? { low: label, high: label } : reference(type, item.liters);
  const factor = roomFactor(type, item.roomTemp);
  const low = base.low * factor;
  const high = base.high * factor;
  const cost = positive(item.price) ?? (euro ? type.cost : null);
  // What the estimate stands for; without a size the owner can still get real models
  const shared = {
    ...out, year: Math.round(year), newLow: Math.round(low), newHigh: Math.round(high), builtIn: item.fit === 'builtin',
    liters: positive(item.liters) ?? null, askSize: !own && !positive(item.liters) && !positive(item.height),
  };
  if (isNumber(item.roomTemp)) shared.roomTemp = Math.round(item.roomTemp * 10) / 10;
  if (year <= high * CLOSE_TO_NEW) return { ...shared, cost, verdict: 'good' };
  const kWhLow = Math.max(year - high, 0);
  const kWhHigh = year - low;
  if (price === null) return { ...shared, verdict: 'saving', cost, kWhLow: Math.round(kWhLow), kWhHigh: Math.round(kWhHigh) };
  const saveLow = kWhLow * price;
  const saveHigh = kWhHigh * price;
  const result = { ...shared, cost, saveLow: Math.round(saveLow), saveHigh: Math.round(saveHigh) };
  if (cost === null) return { ...result, verdict: 'saving' };
  const payback = cost / ((saveLow + saveHigh) / 2);
  return {
    ...result,
    paybackLow: Math.round(cost / saveHigh),
    paybackHigh: saveLow > 0 ? Math.round(cost / saveLow) : null,
    verdict: verdictFor(payback),
  };
}

// The block's data. `price` is the kWh price of the household, null when unknown: in euro the
// block then uses a usual price and says so, in another currency it shows kWh only. The prices of
// the models are in euro, so in another currency they are left out.
function applianceSummary(measured, { price = null, currency = 'EUR', solar = false, models = MODEL_LIST } = {}) {
  const euro = !currency || currency === 'EUR';
  const used = price ?? (euro ? DEFAULT_PRICE : null);
  const items = measured.map(item => advice(item, used, euro, models.models || []));
  const out = { items, price: used, priceAssumed: price === null && used !== null, solar };
  if (items.some(item => item.models)) out.modelsChecked = models.checked || null;
  return out;
}

module.exports = { WINDOW, MIN_DAYS, collectAppliances, averagePrice, applianceSummary, fromCounter, fromPower, roomSensors };
