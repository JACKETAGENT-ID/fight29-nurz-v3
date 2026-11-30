// fighters.js — the four Tidebound Clash fighters: stats, palette and moves.
// Every move has distinct reach (range), damage, startup and recovery frames,
// so each match-up plays differently. No names, art or moves are borrowed
// from any commercial game: all four are original harbour-folk.
export const FIGHTERS = [
  {
    id: 'marin',
    name: 'MARIN',
    title: 'Tidecaller',
    color: '#2fa8d8', dark: '#0d5f86', light: '#8fe3ff', accent: '#e8f7ff',
    height: 118, width: 46, speed: 3.4, jump: 13.5, hp: 100,
    weapon: 'trident',
    blurb: 'Long trident pokes. Slow, but out-ranges everyone.',
    moves: {
      light:  { name: 'Tide Jab',    range: 62,  dmg: 5,  startup: 5,  active: 3, recover: 9,  knock: 2.5, meter: 6 },
      heavy:  { name: 'Trident Sweep', range: 96, dmg: 11, startup: 13, active: 4, recover: 20, knock: 6,   meter: 10 },
      sweep:  { name: 'Low Tide',    range: 78,  dmg: 8,  startup: 10, active: 4, recover: 17, knock: 5,   meter: 8, low: true },
      special:{ name: 'Wave Lash',   range: 150, dmg: 9,  startup: 16, active: 5, recover: 24, knock: 5,   meter: 0, projectile: true },
      super:  { name: 'RIPTIDE',     range: 120, dmg: 24, startup: 10, active: 8, recover: 26, knock: 11,  meter: -50 },
    },
  },
  {
    id: 'kip',
    name: 'KIP',
    title: 'Spark Runner',
    color: '#ffc233', dark: '#a86e00', light: '#ffe9a8', accent: '#fff6d8',
    height: 96, width: 42, speed: 5.2, jump: 14.5, hp: 88,
    weapon: 'fists',
    blurb: 'Fastest feet in the harbour. Tiny reach, endless pressure.',
    moves: {
      light:  { name: 'Spark Jab',   range: 46,  dmg: 4,  startup: 3,  active: 2, recover: 6,  knock: 1.5, meter: 6 },
      heavy:  { name: 'Volt Cross',  range: 58,  dmg: 9,  startup: 10, active: 3, recover: 14, knock: 4,   meter: 10 },
      sweep:  { name: 'Trip Wire',   range: 60,  dmg: 7,  startup: 8,  active: 3, recover: 13, knock: 4,   meter: 8, low: true },
      special:{ name: 'Bolt Dash',   range: 170, dmg: 10, startup: 8,  active: 6, recover: 18, knock: 7,   meter: 0, dash: true },
      super:  { name: 'STORM RUSH', range: 190, dmg: 22, startup: 6,  active: 10, recover: 22, knock: 10,  meter: -50 },
    },
  },
  {
    id: 'fern',
    name: 'FERN',
    title: 'Bloom Witch',
    color: '#7ed957', dark: '#2f7a2e', light: '#c9f7a8', accent: '#f2ffe6',
    height: 110, width: 44, speed: 3.8, jump: 13, hp: 94,
    weapon: 'vine',
    blurb: 'Vine whip and seed shots. Controls space, punishes jumps.',
    moves: {
      light:  { name: 'Thorn Flick', range: 58,  dmg: 5,  startup: 6,  active: 3, recover: 10, knock: 2,   meter: 6 },
      heavy:  { name: 'Vine Arc',    range: 104, dmg: 10, startup: 14, active: 4, recover: 19, knock: 5,   meter: 10 },
      sweep:  { name: 'Root Trip',   range: 72,  dmg: 8,  startup: 11, active: 4, recover: 16, knock: 5,   meter: 8, low: true },
      special:{ name: 'Seed Shot',   range: 999, dmg: 8,  startup: 15, active: 3, recover: 22, knock: 4,   meter: 0, projectile: true },
      super:  { name: 'OVERGROWTH', range: 130, dmg: 26, startup: 12, active: 9, recover: 28, knock: 12,  meter: -50 },
    },
  },
  {
    id: 'grit',
    name: 'GRIT',
    title: 'Dockmaster',
    color: '#e0643a', dark: '#7a2c12', light: '#ffb08a', accent: '#ffe9dc',
    height: 132, width: 62, speed: 2.6, jump: 11.5, hp: 118,
    weapon: 'anchor',
    blurb: 'Swings a ship anchor. Slowest walk, hardest hits, most health.',
    moves: {
      light:  { name: 'Anchor Tap',  range: 60,  dmg: 7,  startup: 8,  active: 3, recover: 13, knock: 3,   meter: 6 },
      heavy:  { name: 'Anchor Slam', range: 88,  dmg: 15, startup: 19, active: 5, recover: 28, knock: 9,   meter: 12 },
      sweep:  { name: 'Chain Low',   range: 82,  dmg: 10, startup: 13, active: 4, recover: 21, knock: 6,   meter: 8, low: true },
      special:{ name: 'Chain Throw', range: 170, dmg: 12, startup: 18, active: 5, recover: 26, knock: 8,   meter: 0, projectile: true },
      super:  { name: 'DEAD WEIGHT', range: 110, dmg: 32, startup: 16, active: 8, recover: 34, knock: 14,  meter: -50 },
    },
  },
];

export const ARENAS = [
  {
    id: 'docks',
    name: 'HARBOUR DOCKS',
    sub: 'Dusk tide · gulls · the old bell',
    sky: ['#2b1d4e', '#7a3b5e', '#e07a4a'],
    sun: '#ffd9a0', sunX: 0.78, sunY: 0.32,
    sea: '#274b63', seaLight: '#3f7d9e',
    floor: '#5a3a26', floorTop: '#7a5236', plank: '#4a2e1e',
    accent: '#ffb347',
  },
  {
    id: 'market',
    name: 'LANTERN MARKET',
    sub: 'Rainy night · paper lanterns · wet stone',
    sky: ['#0c1226', '#1c2a52', '#3a2a5e'],
    sun: '#f4ead8', sunX: 0.12, sunY: 0.32,
    sea: '#141c33', seaLight: '#26355e',
    floor: '#3c3a4a', floorTop: '#57536b', plank: '#2c2a38',
    accent: '#ff5e7a',
  },
];

export function fighterById(id) {
  return FIGHTERS.find((f) => f.id === id) || FIGHTERS[0];
}
export function arenaById(id) {
  return ARENAS.find((a) => a.id === id) || ARENAS[0];
}
