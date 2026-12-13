// Lantern Tide — the rules of the lake.
//
// One day runs 06:00 to 22:00. Hold to charge a cast, release into the
// sweet band to reach deep water, watch the bobber, strike when it dips,
// then fight the fish: reel while it rests, ease off while it runs, steer
// against its darts, and never let the tension needle pin in the red.
// Coins buy bait and tackle; the journal remembers every species, its best
// weight and how many of its kind the day has given up. Headless: this file
// knows nothing about canvas, so the whole loop can be play-tested in Node.

import { BAITS, SPECIES, SPOTS, UPGRADES, WATER_Y, WEATHERS, daypart } from './config.js';
import { makeRng } from './random.js';

export function createGame(seed = 7) {
  const rng = makeRng(seed);
  const g = {
    seed, rng, mode: 'title', returnMode: 'idle', paused: false, shot: false,
    time: 0, clock: 6.4, day: 1, weather: 'clear', weatherT: 55,
    spot: 0, bait: 0, baitCounts: [Infinity, 5, 3, 1],
    upgrades: { rod: 0, reel: 0, line: 0 },
    coins: 70, spent: 0, score: 0, catches: 0, totalWeight: 0, best: 0,
    casts: 0, perfects: 0, combo: 0, escaped: 0, snapped: 0,
    power: 0, powerDir: 1, aim: 0.5,
    bobber: { x: 360, y: WATER_Y - 120, vx: 0, vy: 0 },
    hookDepth: 0, zone: 0, castMeters: 0,
    biteTimer: 0, biteWindow: 0, nibbleT: 0, approaching: null,
    hooked: null, lastCatch: null, catchT: 0,
    journal: {}, log: [], message: '', messageT: 0,
    particles: [], ripples: [], bubbles: [], ambient: [],
    buttons: [], shake: 0, flash: 0, muted: false, events: [],
    dayCatches: 0, dayCoins: 0, dayBest: 0,
  };
  for (const s of SPECIES) g.journal[s.id] = { count: 0, best: 0 };
  stockAmbient(g);
  say(g, 'The lanterns are lit. The lake is listening.');
  return g;
}

export function say(g, text) { g.message = text; g.messageT = 4.5; }
function emit(g, name) { g.events.push(name); }

export function stockAmbient(g) {
  g.ambient = [];
  for (let i = 0; i < 9; i++) {
    const sp = weightedSpecies(g, { ambient: true });
    g.ambient.push({
      sp, x: g.rng.range(430, 1240), y: g.rng.range(WATER_Y + 70, 640),
      dir: g.rng.chance(0.5) ? 1 : -1, speed: g.rng.range(9, 26),
      phase: g.rng.range(0, 6.28), scale: g.rng.range(0.5, 0.95),
    });
  }
}

// --- choosing what bites -------------------------------------------------
export function weightedSpecies(g, opts = {}) {
  const bait = BAITS[g.bait];
  const part = daypart(g.clock);
  const wx = WEATHERS[g.weather];
  let total = 0;
  const weights = SPECIES.map((sp) => {
    let w = Math.pow(0.42, sp.rarity - 1) * 10;
    w *= sp.spots[g.spot];
    if (!opts.ambient) {
      w *= Math.pow(bait.rare, sp.rarity - 1);
      if (sp.bait === bait.id) w *= 2.6;
      if (sp.when === part) w *= 2.2;
      else if (sp.when !== 'any') w *= 0.45;
      if (sp.depth === g.zone) w *= 2.4;
      else if (Math.abs(sp.depth - g.zone) === 2) w *= 0.25;
      w *= Math.pow(wx.rare, sp.rarity - 1);
      if (sp.id === 'leviathan' && !(g.weather === 'rain' && part === 'night')) w *= 0.04;
    }
    total += w;
    return w;
  });
  let roll = g.rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

function rollFish(g) {
  const sp = weightedSpecies(g);
  const t = Math.pow(g.rng(), 1.6);
  const weight = +(sp.minW + (sp.maxW - sp.minW) * t).toFixed(2);
  const trophy = weight > sp.minW + (sp.maxW - sp.minW) * 0.82;
  const value = Math.round(sp.value * (0.55 + weight / sp.maxW) * (trophy ? 1.6 : 1));
  return { sp, weight, value, trophy };
}

// --- casting -------------------------------------------------------------
export function pressAction(g) {
  if (g.mode === 'title') { g.mode = 'idle'; emit(g, 'start'); return; }
  if (g.mode === 'idle') {
    if (g.baitCounts[g.bait] <= 0) { say(g, 'Out of ' + BAITS[g.bait].name + ' — press B for the shop.'); emit(g, 'deny'); return; }
    g.mode = 'charging'; g.power = 0; g.powerDir = 1;
  } else if (g.mode === 'bite') {
    strike(g);
  } else if (g.mode === 'catch') {
    dismissCatch(g);
  } else if (g.mode === 'dayend') {
    nextDay(g);
  }
}

export function releaseAction(g) {
  if (g.mode === 'charging') launchCast(g);
}

function launchCast(g) {
  const rodBonus = g.upgrades.rod * 0.09;
  const reach = Math.min(1, g.power * (0.82 + rodBonus) + rodBonus * 0.4);
  g.castMeters = Math.round(6 + reach * 34);
  g.zone = reach < 0.38 ? 0 : reach < 0.72 ? 1 : 2;
  const targetX = 470 + reach * 720;
  const fromX = 352, fromY = WATER_Y - 118;
  const flight = 0.85 + reach * 0.55;
  g.bobber = {
    x: fromX, y: fromY,
    vx: (targetX - fromX) / flight,
    vy: (WATER_Y - fromY) / flight - 0.5 * 620 * flight,
    t: 0, flight,
  };
  g.mode = 'flying';
  g.casts++;
  if (g.baitCounts[g.bait] !== Infinity) g.baitCounts[g.bait]--;
  emit(g, 'cast');
  const zoneName = ['the shallows', 'the reed edge', 'the deep'][g.zone];
  say(g, 'Cast ' + g.castMeters + ' m into ' + zoneName + '.');
}

function splash(g, x, y, n = 16, color = '#cfeef5') {
  for (let i = 0; i < n; i++) {
    g.particles.push({
      x, y, vx: g.rng.range(-70, 70), vy: g.rng.range(-150, -30),
      life: g.rng.range(0.35, 0.8), max: 0.8, size: g.rng.range(1.5, 3.6), color, grav: 420,
    });
  }
  g.ripples.push({ x, y: WATER_Y + 3, r: 6, life: 1.4 });
}

function landBobber(g) {
  g.mode = 'waiting';
  g.bobber.y = WATER_Y;
  g.hookDepth = [70, 150, 250][g.zone] + g.rng.range(-14, 14);
  const bait = BAITS[g.bait];
  const wx = WEATHERS[g.weather];
  g.biteTimer = g.rng.range(2.6, 6.5) / (bait.lure * wx.bite);
  g.nibbleT = g.biteTimer * g.rng.range(0.35, 0.6);
  g.approaching = null;
  splash(g, g.bobber.x, WATER_Y, 18);
  emit(g, 'splash');
}

function beginBite(g) {
  g.mode = 'bite';
  g.biteWindow = 0.95 + g.upgrades.rod * 0.12;
  g.approaching = rollFish(g);
  splash(g, g.bobber.x, WATER_Y, 10, '#ffe9a8');
  emit(g, 'bite');
  say(g, 'The bobber dips — STRIKE! (Space / click)');
}

export function strike(g) {
  const perfect = g.biteWindow > 0.62 + g.upgrades.rod * 0.12;
  const f = g.approaching || rollFish(g);
  const dist = Math.max(9, g.castMeters * 0.92);
  g.hooked = {
    ...f, dist, startDist: dist, tension: 34, stamina: 55 + f.sp.strength * 38,
    maxStamina: 55 + f.sp.strength * 38, phase: 'rest', phaseT: g.rng.range(1.2, 2.2),
    dart: 0, dartT: 0, x: g.bobber.x, y: WATER_Y + g.hookDepth, slackT: 0, perfect,
    jumps: 0,
  };
  if (perfect) { g.perfects++; g.combo++; say(g, 'PERFECT hook-set! Combo ×' + g.combo); }
  else { g.combo = 0; say(g, 'Hooked! Reel with hold, ease off on the runs.'); }
  g.mode = 'fight';
  g.shake = Math.min(7, 2 + f.sp.strength * 2);
  splash(g, g.bobber.x, WATER_Y, 24, '#ffe9a8');
  emit(g, perfect ? 'perfect' : 'hook');
}

function loseFish(g, why) {
  if (why === 'snap') { g.snapped++; say(g, 'SNAP! The line parts and the ' + g.hooked.sp.name + ' is gone.'); emit(g, 'snap'); }
  else { g.escaped++; say(g, 'Slack line — the ' + g.hooked.sp.name + ' shakes the hook free.'); emit(g, 'escape'); }
  g.combo = 0;
  g.hooked = null;
  g.mode = 'idle';
  advanceClock(g, 0.16);
}

function landFish(g) {
  const f = g.hooked;
  const comboBonus = Math.round(f.value * 0.12 * Math.min(g.combo, 5));
  const total = f.value + comboBonus + (f.perfect ? 8 : 0);
  g.coins += total; g.dayCoins += total;
  g.catches++; g.dayCatches++;
  g.totalWeight = +(g.totalWeight + f.weight).toFixed(2);
  g.best = Math.max(g.best, f.weight);
  g.dayBest = Math.max(g.dayBest, f.weight);
  g.score += total + Math.round(f.weight * 6) + f.sp.rarity * 15;
  const j = g.journal[f.sp.id];
  const isNew = j.count === 0;
  j.count++; j.best = Math.max(j.best, f.weight);
  g.lastCatch = { ...f, total, comboBonus, isNew };
  g.log.unshift({ name: f.sp.name, weight: f.weight, value: total, rarity: f.sp.rarity, clock: g.clock });
  g.log = g.log.slice(0, 8);
  g.hooked = null;
  g.mode = 'catch'; g.catchT = 0;
  splash(g, 420, WATER_Y, 30, '#ffe9a8');
  emit(g, f.sp.rarity >= 4 ? 'legend' : 'catch');
  advanceClock(g, 0.22);
}

export function dismissCatch(g) {
  g.lastCatch = null;
  if (g.clock >= 22) { g.mode = 'dayend'; emit(g, 'dayend'); }
  else g.mode = 'idle';
}

function advanceClock(g, hours) {
  g.clock += hours;
  if (g.clock >= 22 && g.mode === 'idle') { g.mode = 'dayend'; emit(g, 'dayend'); }
}

export function nextDay(g) {
  g.day++; g.clock = 6.4; g.dayCatches = 0; g.dayCoins = 0; g.dayBest = 0;
  g.weather = g.rng.pick(['clear', 'clear', 'breeze', 'rain', 'fog']);
  g.mode = 'idle';
  stockAmbient(g);
  say(g, 'Day ' + g.day + ' on Lantern Tide. ' + WEATHERS[g.weather].name + ' skies.');
  emit(g, 'start');
}

// --- shop & selection ------------------------------------------------------
export function selectSpot(g, i) {
  if (!['idle', 'title'].includes(g.mode) || i === g.spot) return;
  g.spot = i; stockAmbient(g);
  say(g, SPOTS[i].name + ' — ' + SPOTS[i].tag + '.');
  emit(g, 'spot');
}

export function cycleBait(g, dir = 1) {
  g.bait = (g.bait + dir + BAITS.length) % BAITS.length;
  say(g, 'Bait: ' + BAITS[g.bait].name + ' (' + baitCountText(g, g.bait) + ') — ' + BAITS[g.bait].blurb + '.');
  emit(g, 'spot');
}

export function baitCountText(g, i) {
  return g.baitCounts[i] === Infinity ? '∞' : String(g.baitCounts[i]);
}

export function buyBait(g, i) {
  const b = BAITS[i];
  if (b.price === 0 || g.coins < b.price) { emit(g, 'deny'); return false; }
  g.coins -= b.price; g.spent += b.price;
  g.baitCounts[i] += b.pack; g.bait = i;
  say(g, 'Bought ' + b.pack + '× ' + b.name + ' for ' + b.price + ' coins.');
  emit(g, 'buy');
  return true;
}

export function buyUpgrade(g, id) {
  const up = UPGRADES.find((u) => u.id === id);
  const lvl = g.upgrades[id];
  if (lvl >= 3 || g.coins < up.prices[lvl]) { emit(g, 'deny'); return false; }
  g.coins -= up.prices[lvl]; g.spent += up.prices[lvl];
  g.upgrades[id]++;
  say(g, up.name + ' upgraded to level ' + g.upgrades[id] + ' — ' + up.blurb + '.');
  emit(g, 'buy');
  return true;
}

export function openOverlay(g, mode) {
  if (['journal', 'shop'].includes(g.mode)) { g.mode = g.returnMode; return; }
  if (!['idle', 'title', 'catch'].includes(g.mode)) return;
  g.returnMode = g.mode === 'catch' ? 'idle' : g.mode;
  if (g.mode === 'catch') g.lastCatch = null;
  g.mode = mode;
  emit(g, 'spot');
}

export function closeOverlay(g) {
  if (['journal', 'shop'].includes(g.mode)) g.mode = g.returnMode;
}

// --- the fight -------------------------------------------------------------
function updateFight(g, dt, input) {
  const f = g.hooked;
  f.phaseT -= dt;
  if (f.phaseT <= 0) {
    const staminaFrac = f.stamina / f.maxStamina;
    const roll = g.rng();
    if (f.phase === 'rest') {
      f.phase = roll < 0.45 + f.sp.strength * 0.12 ? 'run' : roll < 0.72 ? 'surge' : 'rest';
      if (f.phase === 'surge' && g.rng.chance(0.5)) { f.jumps++; emit(g, 'jump'); splash(g, f.x, WATER_Y, 14); }
    } else {
      f.phase = roll < 0.62 - staminaFrac * 0.2 ? 'rest' : 'run';
    }
    f.phaseT = g.rng.range(0.9, 2.1) * (f.phase === 'rest' ? 1.25 - staminaFrac * 0.4 : 0.8 + staminaFrac * 0.5);
    if (f.phase !== 'rest') {
      f.dart = g.rng.chance(0.5) ? -1 : 1;
      f.dartT = 1.15;
    }
  }
  if (f.dartT > 0) {
    f.dartT -= dt;
    if (input.steer === -f.dart) { f.tension -= 26 * dt; f.dartT = 0; emit(g, 'steer'); say(g, 'You lean against the dart — tension eases.'); }
    else if (input.steer === f.dart && input.steer !== 0) f.tension += 14 * dt;
  }

  const pull = { rest: 0.25, run: 1.0, surge: 1.65 }[f.phase] * f.sp.strength;
  const lineGrace = 1 + g.upgrades.line * 0.22;
  if (input.reeling) {
    const winch = (5.2 + g.upgrades.reel * 1.7) * (f.phase === 'rest' ? 1 : 0.45);
    f.dist -= Math.max(0.4, winch - pull * 2.1) * dt;
    f.tension += (13 + pull * 21) / lineGrace * dt;
    if (f.tension > 38 && f.tension < 88) f.stamina -= (7 + g.upgrades.reel * 1.5) * dt;
    f.slackT = 0;
    if (g.rng.chance(dt * 7)) emit(g, 'reel');
  } else {
    f.tension -= 30 * lineGrace * dt;
    f.dist += pull * 1.15 * dt;
    if (f.tension < 12 && f.phase !== 'rest') f.slackT += dt; else f.slackT = Math.max(0, f.slackT - dt);
  }
  if (f.stamina <= 0) { f.phase = 'rest'; f.tension = Math.min(f.tension, 62); }
  f.tension = Math.max(0, Math.min(104, f.tension));
  f.dist = Math.min(f.startDist + 6, f.dist);

  // fish position: distance maps back toward the pier, depth bobs with phase
  const frac = Math.max(0, Math.min(1, f.dist / f.startDist));
  f.x = 430 + frac * (g.bobber.x - 430);
  const targetY = WATER_Y + 60 + frac * (g.hookDepth - 40) + (f.phase === 'surge' ? -46 : 0);
  f.y += (targetY - f.y) * Math.min(1, dt * 3.2) + Math.sin(g.time * 6) * 14 * dt;
  if (g.rng.chance(dt * 3)) g.bubbles.push({ x: f.x - 24, y: f.y - 8, r: g.rng.range(2, 5), life: 1.6 });

  if (f.tension >= 100) return loseFish(g, 'snap');
  if (f.slackT > 2.6) return loseFish(g, 'escape');
  if (f.dist <= 1.6) return landFish(g);
}

// --- main update -------------------------------------------------------------
export function update(g, dt, input = {}) {
  if (g.paused || g.shot) return;
  g.time += dt;
  g.messageT = Math.max(0, g.messageT - dt);
  g.shake = Math.max(0, g.shake - dt * 14);
  g.flash = Math.max(0, g.flash - dt * 2);
  for (const p of g.particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt; }
  g.particles = g.particles.filter((p) => p.life > 0);
  for (const r of g.ripples) { r.r += 46 * dt; r.life -= dt; }
  g.ripples = g.ripples.filter((r) => r.life > 0);
  for (const b of g.bubbles) { b.y -= 34 * dt; b.life -= dt; }
  g.bubbles = g.bubbles.filter((b) => b.life > 0 && b.y > WATER_Y + 8);
  if (g.rng.chance(dt * 1.6)) {
    g.bubbles.push({ x: g.rng.range(430, 1230), y: g.rng.range(560, 690), r: g.rng.range(1.6, 4), life: 4 });
  }
  for (const a of g.ambient) {
    a.x += a.dir * a.speed * dt;
    a.y += Math.sin(g.time * 1.4 + a.phase) * 7 * dt;
    if (a.x > 1260) a.dir = -1;
    if (a.x < 400) a.dir = 1;
  }
  if (g.mode !== 'title') {
    g.clock += dt * 0.006;
    g.weatherT -= dt;
    if (g.weatherT <= 0) {
      g.weatherT = g.rng.range(70, 130);
      const next = g.rng.pick(['clear', 'clear', 'breeze', 'rain', 'fog']);
      if (next !== g.weather) { g.weather = next; say(g, 'Weather turns: ' + WEATHERS[next].name + '.'); }
    }
  }

  if (g.mode === 'charging') {
    g.power += g.powerDir * dt * 0.92;
    if (g.power >= 1) { g.power = 1; g.powerDir = -1; }
    if (g.power <= 0 && g.powerDir < 0) { g.power = 0; g.powerDir = 1; }
  } else if (g.mode === 'flying') {
    const b = g.bobber;
    b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 620 * dt;
    if (b.y >= WATER_Y && b.vy > 0) landBobber(g);
  } else if (g.mode === 'waiting') {
    g.biteTimer -= dt;
    if (g.nibbleT > 0) {
      g.nibbleT -= dt;
      if (g.nibbleT <= 0) { g.ripples.push({ x: g.bobber.x, y: WATER_Y + 3, r: 5, life: 1.1 }); emit(g, 'nibble'); }
    }
    if (g.biteTimer <= 0) beginBite(g);
  } else if (g.mode === 'bite') {
    g.biteWindow -= dt;
    if (g.biteWindow <= 0) {
      g.escaped++; g.combo = 0; g.approaching = null; g.mode = 'idle';
      say(g, 'Too slow — the fish spits the bait and is gone.');
      emit(g, 'escape');
      advanceClock(g, 0.12);
    }
  } else if (g.mode === 'fight') {
    updateFight(g, dt, input);
  } else if (g.mode === 'catch') {
    g.catchT += dt;
  }
}

export function journalProgress(g) {
  const found = SPECIES.filter((s) => g.journal[s.id].count > 0).length;
  return { found, total: SPECIES.length };
}
