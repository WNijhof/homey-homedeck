/* global HomeyWeb */
/*
 * What a screen in the house adds to the plan: a strip that only shows what needs attention, buttons for moods and
 * Flows, the "I'm leaving" check, a clock for the night, and the doorbell. Works on the state of widget.js.
 */
(function () {
  'use strict';

  var STRINGS = {
    en: {
      batteries: 'Batteries low', low: 'Low', keepNote: 'Untick a lamp that should stay on. This screen remembers it.',
      openNote: 'Untick a door that is often open on purpose (a washing machine left ajar): it no longer counts as open on this screen. It stays in this list.',
      leave: "I'm leaving", leaveTitle: 'Before you go', allFine: 'Everything is closed and off.', open: 'Open', unlocked: 'Not locked', lights: 'Lamps on', lightsOff: 'All lamps are off', allOff: 'Turn all lamps off', sure: 'Tap again to turn them off', done: 'Done',
      openCount: ' open', rainOpen: 'Rain is coming, %n open', lowBattery: ' low on battery', cheapest: 'Cheapest at ', cheapNow: 'Electricity is cheap now', tomorrow: 'Tomorrow: ', today: 'Today: ', ring: 'Someone is at the door', runFailed: 'Could not start',
    },
    nl: {
      batteries: 'Batterijen bijna leeg', low: 'Bijna leeg', keepNote: 'Vink een lamp uit die aan moet blijven. Dit scherm onthoudt dat.',
      openNote: 'Vink een deur uit die vaak bewust open staat (een wasmachine op een kier): die telt op dit scherm niet meer mee als open. Hij blijft in deze lijst staan.',
      leave: 'Ik ga weg', leaveTitle: 'Voordat je gaat', allFine: 'Alles is dicht en uit.', open: 'Open', unlocked: 'Niet op slot', lights: 'Lampen aan', lightsOff: 'Alle lampen zijn uit', allOff: 'Alle lampen uit', sure: 'Tik nogmaals om ze uit te doen', done: 'Klaar',
      openCount: ' open', rainOpen: 'Er komt regen, %n open', lowBattery: ' batterij bijna leeg', cheapest: 'Goedkoopst om ', cheapNow: 'Stroom is nu goedkoop', tomorrow: 'Morgen: ', today: 'Vandaag: ', ring: 'Er staat iemand aan de deur', runFailed: 'Starten lukte niet',
    },
  };
  var lang = (navigator.language || 'en').slice(0, 2);
  var T = STRINGS[lang] || STRINGS.en;
  var $ = function (id) { return document.getElementById(id); };
  var st = function () { return window.__widgetState(); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ALARMS = ['alarm_smoke', 'alarm_water', 'alarm_co', 'alarm_co2', 'alarm_heat', 'alarm_gas', 'alarm_fire'];
  var BELL = ['alarm_generic', 'alarm_doorbell', 'doorbell', 'button'];
  var BINS = /(container|afval|vuilnis|kliko|\bgft\b|\bpmd\b|oud papier|\bbins?\b|trash|garbage|recycl|rubbish)/i;
  var core = window.FloorplanCore;
  var agenda = [];
  var waste = null; // from a waste app on the Homey, then the agenda is not asked

  function devices() {
    var list = [];
    st().devices.forEach(function (d) { list.push(d); });
    return list;
  }
  var isOpenNow = function (d) { return d.caps.alarm_contact === true || d.caps.garagedoor_closed === false; };
  // A door that is often open on purpose (a washing machine left ajar, a dishwasher that opens itself) can be left out of
  // the count on this screen: it is still listed, unticked (forum NL #122)
  var ignored = function () { return HomeyWeb.Homey.getSettings().openIgnore || []; };
  var isOpen = function (d) { return isOpenNow(d) && ignored().indexOf(d.id) < 0; };
  // Also what only its name tells is a lamp, on a plug; other sockets (a fridge) stay on
  var LAMP_NAME = /(lamp|licht|light|verlichting)/i;
  var isLightOn = function (d) { return (core.deviceKind(d) === 'light' || ('onoff' in d.caps && LAMP_NAME.test(d.name))) && core.isOn(d); };
  var isLow = function (d) { return d.caps.alarm_battery === true || (typeof d.caps.measure_battery === 'number' && d.caps.measure_battery < 15); };
  var kept = function () { return HomeyWeb.Homey.getSettings().leaveKeep || []; };
  function send(deviceId, capabilityId, value) {
    return HomeyWeb.request('POST', '/capability', { deviceId: deviceId, capabilityId: capabilityId, value: value });
  }

  /* --------------------------------------- what needs attention right now */

  function attention() {
    var out = [];
    var all = devices();
    all.forEach(function (d) {
      if (ALARMS.some(function (a) { return d.caps[a] === true; })) out.push({ cls: 'alarm', icon: '🚨', text: d.name });
    });
    var open = all.filter(isOpen);
    if (open.length) {
      var weather = st().weather;
      var soon = weather && Array.isArray(weather.hourly) ? weather.hourly.slice(0, 3) : [];
      var rain = window.HouseCore && soon.some(function (h) { return window.HouseCore.weatherKind(h.iconId) === 'rain'; });
      out.push(rain ? { cls: 'warn', icon: '🌧', text: T.rainOpen.replace('%n', open.length), list: 'open' } : { icon: '🚪', text: open.length + T.openCount, list: 'open' });
    }
    var low = all.filter(isLow);
    if (low.length) out.push({ icon: '🪫', text: low.length + T.lowBattery, list: 'battery' });
    var now = new Date();
    var morning = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (waste && waste.today && now.getHours() < 12) out.push({ icon: '🗑', text: T.today + waste.today });
    if (waste && waste.tomorrow) out.push({ icon: '🗑', text: T.tomorrow + waste.tomorrow });
    agenda.forEach(function (e) {
      var days = Math.floor((new Date(e.start) - morning) / 86400000);
      if (!waste && BINS.test(e.title || '') && days >= 0 && days <= 1 && (days === 1 || now.getHours() < 12)) out.push({ icon: '🗑', text: (days ? T.tomorrow : T.today) + e.title });
    });
    return out.concat(window.FpPanels.chips()).slice(0, 6);
  }

  function actions() {
    var plan = st().plan;
    return (plan && plan.actions) || [];
  }

  // The lamps a lamp button switches: those placed on its level, or on the whole plan ('all')
  function buttonLamps(a) {
    var plan = st().plan;
    var ids = {};
    ((plan && plan.levels) || []).forEach(function (l) {
      if (a.id !== 'all' && l.id !== a.id) return;
      (l.items || []).forEach(function (it) { if (it.kind === 'device' && it.deviceId) ids[it.deviceId] = true; });
    });
    return devices().filter(function (d) { return ids[d.id] && 'onoff' in d.caps && (core.deviceKind(d) === 'light' || LAMP_NAME.test(d.name)); });
  }

  // Its name follows the level when that is renamed
  function buttonName(a) {
    if (a.kind !== 'lights' || a.id === 'all') return a.name;
    var level = ((st().plan && st().plan.levels) || []).filter(function (l) { return l.id === a.id; })[0];
    return level ? '' + level.name : a.name;
  }

  function renderStrip() {
    var strip = $('strip');
    var items = attention();
    var buttons = actions();
    strip.hidden = !st().plan;
    fill('attention', items.map(function (i) {
      return '<button type="button" class="fp-chip ' + (i.cls || '') + '"' + (i.list ? ' data-x="list" data-list="' + i.list + '"' : i.energy ? ' data-x="energy"' : i.x ? ' data-sheet="' + i.x + '"' : '') + '>' + i.icon + ' ' + esc(i.text) + '</button>';
    }).join(''));
    fill('actions', buttons.map(function (a, n) {
      if (a.kind === 'lights') {
        var lamps = buttonLamps(a);
        var on = lamps.filter(core.isOn).length;
        return '<button type="button" class="fp-chip action' + (on ? ' on' : '') + '" data-x="lights" data-n="' + n + '"' + (lamps.length ? '' : ' disabled') + '>💡 ' + esc(buttonName(a)) + (on ? ' · ' + on + '/' + lamps.length : '') + '</button>';
      }
      return '<button type="button" class="fp-chip action" data-x="run" data-n="' + n + '">' + (a.kind === 'mood' ? '🎨' : '▶') + ' ' + esc(a.name) + '</button>';
    }).join('') + window.FpPanels.buttons().map(function (b) {
      return '<button type="button" class="fp-chip action" data-sheet="' + b[0] + '">' + b[1] + ' ' + esc(b[2]) + '</button>';
    }).join('') + '<button type="button" class="fp-chip action" data-x="leave">👋 ' + esc(T.leave) + '</button>');
  }

  // Only when something changed: a button being pressed stays the same button.
  var filled = {};
  function fill(id, html) {
    if (filled[id] === html) return;
    filled[id] = html;
    $(id).innerHTML = html;
  }

  /* -------------------------------------------------------- I'm leaving */

  // A chip in the strip shows the devices it is about.
  function renderList(kind) {
    var battery = kind === 'battery';
    var list = devices().filter(battery ? isLow : isOpenNow);
    var skip = ignored();
    $('sheet-title').textContent = battery ? T.batteries : T.open;
    $('sheet-body').innerHTML = list.map(function (d) {
      if (!battery) return '<label class="fp-row"><span class="fp-name">' + esc(d.name) + '</span><input type="checkbox" data-open-count="' + esc(d.id) + '"' + (skip.indexOf(d.id) < 0 ? ' checked' : '') + '></label>';
      var value = typeof d.caps.measure_battery === 'number' ? Math.round(d.caps.measure_battery) + '%' : T.low;
      return '<div class="fp-row"><span class="fp-name">' + esc(d.name) + '</span><span class="fp-val">' + esc(value) + '</span></div>';
    }).join('') + (battery ? '' : '<p class="fp-sub" style="text-transform:none;letter-spacing:0">' + esc(T.openNote) + '</p>');
    $('sheet').hidden = false;
  }

  var armed = false;
  function renderLeave() {
    var all = devices();
    var group = function (title, list) {
      return list.length ? '<p class="fp-sub">' + esc(title) + '</p>' + list.map(function (d) { return '<div class="fp-row"><span class="fp-name">' + esc(d.name) + '</span></div>'; }).join('') : '';
    };
    var open = all.filter(isOpenNow); // (before leaving every open door counts)
    var unlocked = all.filter(function (d) { return d.caps.locked === false; });
    var lights = all.filter(isLightOn);
    var keep = kept();
    var lamps = lights.length ? '<p class="fp-sub">' + esc(T.lights) + '</p>' + lights.map(function (d) {
      return '<label class="fp-row"><span class="fp-name">' + esc(d.name) + '</span><input type="checkbox" data-leave-lamp="' + esc(d.id) + '"' + (keep.indexOf(d.id) < 0 ? ' checked' : '') + '></label>';
    }).join('') + '<p class="fp-sub" style="text-transform:none;letter-spacing:0">' + esc(T.keepNote) + '</p>' : '';
    var body = group(T.open, open) + group(T.unlocked, unlocked) + lamps;
    if (!body) body = '<p>' + esc(T.allFine) + '</p>';
    else if (!lights.length) body += '<p class="fp-sub">' + esc(T.lightsOff) + '</p>';
    if (lights.some(function (d) { return keep.indexOf(d.id) < 0; })) body += '<button type="button" class="fp-btn primary" data-x="lights-off">' + esc(armed ? T.sure : T.allOff) + '</button>';
    $('sheet-title').textContent = T.leaveTitle;
    $('sheet-body').innerHTML = body;
    $('sheet').hidden = false;
  }

  /* ------------------------------------------------- the clock at night */

  var lastTouch = Date.now();
  var saving = false;
  function saverWanted() {
    var mode = HomeyWeb.Homey.getSettings().saver || 'off';
    if (mode === 'off' || Date.now() - lastTouch < 5 * 60000 || !$('sheet').hidden) return false;
    if (mode === 'always') return true;
    var e = st().energy;
    var hour = new Date().getHours();
    return e && typeof e.night === 'boolean' ? e.night : hour >= 23 || hour < 7;
  }
  function setSaver(on) {
    if (on === saving) return;
    saving = on;
    $('saver').hidden = !on;
    // with the page out of view its 3D stops drawing
    $('app').style.display = on ? 'none' : '';
    if (!on) window.dispatchEvent(new Event('resize'));
    if (on) drawClock();
  }
  function drawClock() {
    var now = new Date();
    var weather = st().weather;
    var temp = weather && weather.now && typeof weather.now.temperature === 'number' ? ' · ' + Math.round(weather.now.temperature) + '°' : '';
    $('saver-time').textContent = now.toLocaleTimeString(navigator.language, { hour: '2-digit', minute: '2-digit' });
    $('saver-date').textContent = now.toLocaleDateString(navigator.language, { weekday: 'long', day: 'numeric', month: 'long' }) + temp;
    // a slow walk over the screen, so nothing burns in
    var m = now.getMinutes();
    $('saver').firstElementChild.style.transform = 'translate(' + ((m * 7) % 30 - 15) + 'vw,' + ((m * 11) % 40 - 20) + 'vh)';
  }
  function touched() {
    lastTouch = Date.now();
    setSaver(false);
  }

  /* ---------------------------------------------------------- the doorbell */

  var bells = {};
  function isBell(d) {
    return d.cls === 'doorbell' || /(deurbel|doorbell)/i.test(d.name || '');
  }
  function ring(d) {
    touched();
    $('ring-name').textContent = d.name;
    $('ring-text').textContent = T.ring;
    var img = $('ring-img');
    img.hidden = !d.camera;
    // Homey serves the picture of a camera on its own address
    if (d.camera) img.src = location.protocol + '//' + location.hostname + d.camera + (d.camera.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now();
    $('ring').hidden = false;
    clearTimeout(ring.timer);
    ring.timer = setTimeout(function () { $('ring').hidden = true; }, 45000);
  }
  function watchBells() {
    devices().filter(isBell).forEach(function (d) {
      var now = BELL.some(function (c) { return d.caps[c] === true; });
      if (now && bells[d.id] === false) ring(d);
      bells[d.id] = now;
    });
  }

  // The alarm goes off, or smoke, CO or water: over everything, also over the clock at night.
  var sirenFor = null;
  function watchAlarm() {
    var a = window.FpPanels.alarm();
    var danger = devices().filter(function (d) { return ALARMS.some(function (c) { return d.caps[c] === true; }); })[0];
    var who = (a && a.firing) || danger || null;
    var id = who ? who.id : null;
    if (id === sirenFor) return;
    sirenFor = id;
    $('siren').hidden = !who;
    if (!who) return;
    touched();
    $('siren-name').textContent = who.name;
    $('siren-off').hidden = !(a && a.firing) || !!HomeyWeb.Homey.getSettings().guest;
  }

  /* ---------------------------------------------------------------- start */

  function loadSlow() {
    HomeyWeb.request('GET', '/agenda').then(function (a) { agenda = (a && a.events) || []; renderStrip(); }).catch(function () {});
    HomeyWeb.request('GET', '/waste').then(function (w) { waste = w; renderStrip(); }).catch(function () {});
    if (window.__widgetState && st().plan) window.FpPanels.loadSlow();
  }

  /* ------------------------------------------- what a Flow asks to show */

  var backTimers = {};
  function goTo(levelId) {
    var tab = document.querySelector('#levels [data-level="' + levelId + '"]');
    if (tab) tab.click();
  }
  function restoreIn(what, seconds, undo) {
    clearTimeout(backTimers[what]);
    backTimers[what] = seconds > 0 ? setTimeout(undo, seconds * 1000) : null;
  }
  function energyOverlay(show) {
    var box = $('energy-view');
    box.hidden = !show;
    box.innerHTML = show ? '<iframe src="energy/?embed=1" title="Energy"></iframe>' : '';
  }
  // Only on the named screen, or on all of them
  function onScreen(msg) {
    if (!msg || (msg.screen && msg.screen !== HomeyWeb.screenName())) return;
    touched();
    var from = st().levelId;
    var seconds = msg.seconds;
    if (msg.what === 'camera' && window.FpPanels.showCamera()) restoreIn('camera', seconds, function () { $('camview').hidden = true; });
    if (msg.what === 'message') { window.FpPanels.message(msg.detail); restoreIn('message', seconds, function () { $('ring').hidden = true; }); }
    if (msg.what === 'energy') { energyOverlay(true); restoreIn('energy', seconds, function () { energyOverlay(false); }); }
    if (msg.what === 'house' || msg.what === 'level') {
      var level = msg.what === 'house' ? { id: 'house' } : st().plan.levels.filter(function (l) { return l.name.toLowerCase() === msg.detail.toLowerCase(); })[0] || st().plan.levels[0];
      goTo(level.id);
      restoreIn('level', seconds, function () { goTo(from); });
    }
  }

  /* --------------------------------------------------- back to the start */

  function goHome() {
    var s = HomeyWeb.Homey.getSettings();
    var minutes = Number(s.landing);
    if (!minutes || saving || Date.now() - lastTouch < minutes * 60000 || !$('sheet').hidden) return;
    var start = s.start === 'level' ? (s.level && s.level.id) || st().plan.levels[0].id : 'house';
    if (st().levelId !== start) goTo(start);
  }

  /* ---------------------------------------------------- how this screen is */

  function applyScreen() {
    var s = HomeyWeb.Homey.getSettings();
    document.body.classList.toggle('fp-guest', !!s.guest);
    if (s.sidebar === 'energy' && !$('split-energy')) {
      var frame = document.createElement('iframe');
      frame.id = 'split-energy';
      frame.className = 'card fp-split';
      frame.title = 'Energy';
      frame.src = 'energy/?embed=1';
      document.querySelector('.layout').appendChild(frame);
    }
  }

  document.addEventListener('change', function (ev) {
    var door = ev.target.dataset && ev.target.dataset.openCount;
    if (door) {
      var skip = ignored().filter(function (k) { return k !== door; });
      if (!ev.target.checked) skip.push(door);
      HomeyWeb.Homey.setSettings({ openIgnore: skip });
      renderStrip();
      return;
    }
    var id = ev.target.dataset && ev.target.dataset.leaveLamp;
    if (!id) return;
    var keep = kept().filter(function (k) { return k !== id; });
    if (!ev.target.checked) keep.push(id);
    HomeyWeb.Homey.setSettings({ leaveKeep: keep });
    armed = false;
    renderLeave();
  });

  document.addEventListener('click', function (ev) {
    var sheet = ev.target.closest && ev.target.closest('[data-sheet]');
    if (sheet) window.FpPanels.open(sheet.dataset.sheet);
    if (ev.target.id === 'energy-view') energyOverlay(false);
    var b = ev.target.closest && ev.target.closest('[data-x]');
    if (!b) return;
    if (b.dataset.x === 'leave') { armed = false; renderLeave(); }
    if (b.dataset.x === 'list') renderList(b.dataset.list);
    if (b.dataset.x === 'energy') { var link = document.querySelector('a[href*="energy"]'); if (link) location.href = link.href; }
    if (b.dataset.x === 'lights-off') {
      if (!armed) { armed = true; renderLeave(); return; }
      armed = false;
      devices().filter(isLightOn).filter(function (d) { return kept().indexOf(d.id) < 0; }).forEach(function (d) { send(d.id, 'onoff', false).catch(function () {}); });
      $('sheet').hidden = true;
    }
    // A lamp button: all its lamps on, or all off when one of them is on
    if (b.dataset.x === 'lights') {
      var lb = actions()[Number(b.dataset.n)];
      if (!lb) return;
      var lamps = buttonLamps(lb);
      var value = !lamps.some(core.isOn);
      lamps.forEach(function (d) { send(d.id, 'onoff', value).catch(function () {}); });
    }
    if (b.dataset.x === 'run') {
      var a = actions()[Number(b.dataset.n)];
      if (!a) return;
      b.disabled = true;
      HomeyWeb.request('POST', '/actions/run', { plan: st().plan.id, kind: a.kind, id: a.id })
        .catch(function (e) {
          b.title = T.runFailed; b.classList.add('alarm');
          // Homey refused the Flow: say what helps, the message stays until someone taps
          if (e && /HomeDeck/.test(e.message || '')) window.FpPanels.message(e.message);
        })
        .then(function () { setTimeout(function () { b.disabled = false; b.classList.remove('alarm'); }, 1500); });
    }
  });
  $('ring').addEventListener('click', function () { $('ring').hidden = true; });
  $('siren-off').addEventListener('click', function () { var a = window.FpPanels.alarm(); if (a) send((a.firing || a.device).id, 'homealarm_state', 'disarmed').catch(function () {}); });
  ['pointerdown', 'keydown'].forEach(function (name) { window.addEventListener(name, touched, true); });

  var started = false;
  setInterval(function () {
    if (!window.__widgetState || !st().plan) return;
    if (!started) { started = true; applyScreen(); loadSlow(); }
    watchBells();
    watchAlarm();
    goHome();
    if (saverWanted()) setSaver(true);
    if (saving) drawClock(); else { renderStrip(); window.FpPanels.tick(); }
  }, 1000);
  applyScreen();
  HomeyWeb.Homey.on('screen', onScreen);
  HomeyWeb.Homey.on('lists', function () { window.FpPanels.reloadLists(); });
  HomeyWeb.Homey.on('advice', function (a) { window.FpPanels.state.advice = (a && a.items) || []; });
  setInterval(loadSlow, 5 * 60000);

  window.__extras = { touched: touched, setSaver: setSaver, attention: attention, onScreen: onScreen, goHome: goHome };
}());
