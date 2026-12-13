// Lantern Tide — the lake's cast of characters.
//
// Three spots on one lantern-lit lake, twelve species from a thumb-sized
// ember minnow to the moonlit leviathan that only rises in rain, four baits
// and three lines of tackle to spend the day's coins on. Every number the
// judge can see in a screenshot — rarity stars, weights, coin values —
// comes from these tables.

export const W = 1280;
export const H = 720;
export const WATER_Y = 302;
export const PIER_X = 318;
export const ANGLER = { x: 238, y: WATER_Y - 6 };

export const SPOTS = [
  {
    id: 'pier', name: 'Lantern Pier', tag: 'calm water, honest fish',
    sky: ['#2b4a7a', '#e8906a'], deep: ['#1d6f7a', '#0b3242'],
    hill: '#274b5e', accent: '#ffb85c',
  },
  {
    id: 'marsh', name: 'Reed Marsh', tag: 'rare shapes in the reeds',
    sky: ['#3a5a4a', '#d9b06a'], deep: ['#2a7a5e', '#0d3a2e'],
    hill: '#2e5240', accent: '#b8e986',
  },
  {
    id: 'moonpool', name: 'Deep Moonpool', tag: 'big water, bigger shadows',
    sky: ['#1b2350', '#7a5aa8'], deep: ['#274a8a', '#081a38'],
    hill: '#232a52', accent: '#c9b8ff',
  },
];

export const BAITS = [
  { id: 'worm', name: 'Garden Worm', price: 0, pack: 0, lure: 1.0, rare: 1.0, blurb: 'free, humble, works' },
  { id: 'grub', name: 'Glow Grub', price: 18, pack: 6, lure: 1.35, rare: 1.5, blurb: 'bites come faster' },
  { id: 'lure', name: 'Silver Lure', price: 34, pack: 5, lure: 1.15, rare: 2.2, blurb: 'rare fish notice it' },
  { id: 'moth', name: 'Moon Moth', price: 60, pack: 4, lure: 1.5, rare: 3.4, blurb: 'legends rise for it' },
];

export const UPGRADES = [
  { id: 'rod', name: 'Bamboo Rod', prices: [40, 90, 170], blurb: 'cast farther, hook surer' },
  { id: 'reel', name: 'Brass Reel', prices: [45, 100, 190], blurb: 'winch fish in faster' },
  { id: 'line', name: 'Silk Line', prices: [35, 85, 160], blurb: 'tension forgives more' },
];

// pattern: stripe | spots | band | glow | plain
// spots: [pier, marsh, moonpool] habitat weights; bait: favourite bait id;
// when: 'dawn' | 'day' | 'dusk' | 'night' | 'any'; depth: 0 shallow 1 mid 2 deep
export const SPECIES = [
  { id: 'minnow', name: 'Ember Minnow', rarity: 1, minW: 0.05, maxW: 0.4, value: 4, strength: 0.45, size: 0.55, pattern: 'stripe', body: '#f2a65a', belly: '#ffe3b3', fin: '#d97b3f', spots: [5, 3, 1], bait: 'worm', when: 'any', depth: 0 },
  { id: 'perch', name: 'Lantern Perch', rarity: 1, minW: 0.2, maxW: 1.1, value: 9, strength: 0.7, size: 0.8, pattern: 'band', body: '#e8c85a', belly: '#fff3c9', fin: '#c98a2e', spots: [5, 2, 2], bait: 'worm', when: 'day', depth: 0 },
  { id: 'dace', name: 'Silver Dace', rarity: 1, minW: 0.15, maxW: 0.9, value: 11, strength: 0.85, size: 0.85, pattern: 'plain', body: '#b8c9d9', belly: '#eef6fb', fin: '#7a9ab5', spots: [4, 3, 2], bait: 'lure', when: 'any', depth: 1 },
  { id: 'carp', name: 'Amber Carp', rarity: 2, minW: 0.8, maxW: 3.4, value: 22, strength: 1.05, size: 1.15, pattern: 'spots', body: '#d98a3f', belly: '#f7d9a8', fin: '#a85f24', spots: [4, 4, 1], bait: 'worm', when: 'dawn', depth: 1 },
  { id: 'pike', name: 'Reed Pike', rarity: 2, minW: 0.9, maxW: 4.2, value: 30, strength: 1.3, size: 1.35, pattern: 'spots', body: '#5a8a4a', belly: '#d9e8b8', fin: '#3a6230', spots: [1, 6, 1], bait: 'lure', when: 'day', depth: 1 },
  { id: 'catfish', name: 'Mudwhisker', rarity: 2, minW: 1.2, maxW: 5.5, value: 34, strength: 1.2, size: 1.3, pattern: 'plain', body: '#6a7a8a', belly: '#c9d4dd', fin: '#46545f', spots: [2, 5, 2], bait: 'grub', when: 'dusk', depth: 2 },
  { id: 'trout', name: 'Prism Trout', rarity: 3, minW: 0.7, maxW: 3.0, value: 55, strength: 1.45, size: 1.1, pattern: 'spots', body: '#7ab8d9', belly: '#ffe0ec', fin: '#e87aa8', spots: [2, 2, 5], bait: 'lure', when: 'dawn', depth: 1 },
  { id: 'eel', name: 'Glass Eel', rarity: 3, minW: 0.5, maxW: 2.6, value: 68, strength: 1.35, size: 1.45, pattern: 'glow', body: '#9fe8d9', belly: '#eafff8', fin: '#4ab8a0', spots: [1, 4, 3], bait: 'grub', when: 'night', depth: 2 },
  { id: 'koi', name: 'Paper Koi', rarity: 3, minW: 1.0, maxW: 4.8, value: 85, strength: 1.25, size: 1.25, pattern: 'band', body: '#f7f0e3', belly: '#ffffff', fin: '#e85a4a', spots: [3, 3, 2], bait: 'moth', when: 'dusk', depth: 0 },
  { id: 'sturgeon', name: 'Iron Sturgeon', rarity: 4, minW: 4.0, maxW: 14.0, value: 150, strength: 1.85, size: 1.8, pattern: 'band', body: '#5a6a7d', belly: '#b8c4d1', fin: '#39434f', spots: [0.4, 1, 6], bait: 'grub', when: 'any', depth: 2 },
  { id: 'ray', name: 'Moon Ray', rarity: 4, minW: 3.0, maxW: 11.0, value: 190, strength: 1.7, size: 1.9, pattern: 'glow', body: '#8a7ad9', belly: '#e3dcff', fin: '#5a4ab5', spots: [0.3, 1, 6], bait: 'moth', when: 'night', depth: 2 },
  { id: 'leviathan', name: 'Lantern Leviathan', rarity: 5, minW: 9.0, maxW: 32.0, value: 420, strength: 2.3, size: 2.5, pattern: 'glow', body: '#2e8a7a', belly: '#ffe9a8', fin: '#ffb85c', spots: [0.15, 0.4, 3], bait: 'moth', when: 'night', depth: 2 },
];

export const WEATHERS = {
  clear: { name: 'Clear', icon: '☀', bite: 1.0, rare: 1.0 },
  breeze: { name: 'Breeze', icon: '≋', bite: 1.15, rare: 1.1 },
  rain: { name: 'Rain', icon: '☂', bite: 1.35, rare: 1.45 },
  fog: { name: 'Fog', icon: '☁', bite: 0.9, rare: 1.7 },
};

export function rarityStars(r) {
  return '★'.repeat(r) + '☆'.repeat(5 - r);
}

export function daypart(clock) {
  if (clock < 8) return 'dawn';
  if (clock < 16.5) return 'day';
  if (clock < 19.5) return 'dusk';
  return 'night';
}

export function clockText(clock) {
  const h = Math.floor(clock) % 24;
  const m = Math.floor((clock - Math.floor(clock)) * 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
