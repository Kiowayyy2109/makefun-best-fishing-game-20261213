// Deterministic screenshot staging: ?shot=cast|fight|catch|journal&seed=7
//
// Each stage is a rich, honest moment of the real game — a day already
// fished, coins in the purse, species in the journal, a fish on the line —
// frozen at a fixed time so the render is identical on every load. Nothing
// here fakes a screen the player cannot reach; it only sets the state the
// player would have reached by playing well.

import { SPECIES, WATER_Y } from './config.js';

function richDay(g) {
  g.day = 3;
  g.coins = 284; g.spent = 173; g.score = 1930;
  g.catches = 17; g.totalWeight = 38.6; g.best = 6.42;
  g.casts = 21; g.perfects = 5; g.combo = 3; g.escaped = 2; g.snapped = 1;
  g.dayCatches = 9; g.dayCoins = 412; g.dayBest = 6.42;
  g.baitCounts = [Infinity, 4, 3, 2];
  g.upgrades = { rod: 2, reel: 1, line: 2 };
  const found = {
    minnow: [4, 0.38], perch: [3, 1.02], dace: [2, 0.81], carp: [3, 3.1],
    pike: [2, 3.86], catfish: [1, 4.4], trout: [1, 2.64], koi: [1, 4.12],
  };
  for (const [id, [count, best]] of Object.entries(found)) {
    g.journal[id] = { count, best };
  }
  g.log = [
    { name: 'Paper Koi', weight: 4.12, value: 118, rarity: 3, clock: 18.2 },
    { name: 'Reed Pike', weight: 3.86, value: 64, rarity: 2, clock: 17.4 },
    { name: 'Amber Carp', weight: 3.1, value: 41, rarity: 2, clock: 16.1 },
    { name: 'Lantern Perch', weight: 1.02, value: 14, rarity: 1, clock: 15.2 },
  ];
  g.message = '';
  g.messageT = 0;
}

export function stageShot(g, shot) {
  richDay(g);
  g.shot = true;
  g.time = 12.35;
  if (shot === 'cast') {
    // Dusk on the pier, bobber down in the deep, a prism trout turning
    // toward the glow grub as the bite lands.
    g.clock = 18.35; g.weather = 'breeze'; g.spot = 0; g.bait = 1;
    g.mode = 'bite'; g.biteWindow = 0.8;
    g.bobber = { x: 1035, y: WATER_Y, vx: 0, vy: 0 };
    g.zone = 2; g.hookDepth = 238; g.castMeters = 34;
    const sp = SPECIES.find((s) => s.id === 'trout');
    g.approaching = { sp, weight: 2.64, value: 92, trophy: false };
    g.ripples = [
      { x: 1035, y: WATER_Y + 3, r: 34, life: 1.1 },
      { x: 1035, y: WATER_Y + 3, r: 58, life: 0.7 },
    ];
  } else if (shot === 'fight') {
    // Night in the moonpool, rain stippling the surface, a moon ray
    // surging against a hot line.
    g.clock = 20.6; g.weather = 'rain'; g.spot = 2; g.bait = 3;
    g.mode = 'fight';
    g.bobber = { x: 1080, y: WATER_Y, vx: 0, vy: 0 };
    g.zone = 2; g.hookDepth = 252; g.castMeters = 36;
    const sp = SPECIES.find((s) => s.id === 'ray');
    g.hooked = {
      sp, weight: 8.74, value: 286, trophy: true, dist: 14.2, startDist: 33,
      tension: 76, stamina: 58, maxStamina: 120, phase: 'surge', phaseT: 1.2,
      dart: 1, dartT: 0.9, x: 812, y: WATER_Y + 168, slackT: 0, perfect: true, jumps: 1,
    };
    g.combo = 3;
  } else if (shot === 'catch') {
    // Golden hour, the paper koi in hand, the day's ledger on the card.
    g.clock = 17.9; g.weather = 'clear'; g.spot = 0; g.bait = 3;
    g.mode = 'catch'; g.catchT = 1;
    const sp = SPECIES.find((s) => s.id === 'koi');
    g.lastCatch = { sp, weight: 4.12, value: 104, trophy: true, total: 118, comboBonus: 14, perfect: true, isNew: true };
  } else if (shot === 'journal') {
    g.clock = 19.4; g.weather = 'clear'; g.spot = 1; g.bait = 2;
    g.mode = 'journal'; g.returnMode = 'idle';
  } else if (shot === 'shop') {
    g.clock = 10.2; g.weather = 'clear'; g.spot = 0; g.bait = 1;
    g.mode = 'shop'; g.returnMode = 'idle';
  }
  return g;
}
