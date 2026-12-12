// config.js — canvas size, palette and tuning constants for Emberbound Atlas.
export const W = 1280;
export const H = 800;

export const PAL = {
  ink: '#1d150e',
  paper: '#f3e5c3',
  paperDim: '#d9c69a',
  parchment: '#e8d5ab',
  night: '#191423',
  night2: '#241b33',
  dusk: '#3a2a4d',
  ember: '#ff9a3c',
  emberHot: '#ffc46b',
  flame: '#e4572e',
  blood: '#c0392b',
  moss: '#7fa653',
  teal: '#3fa7a0',
  sky: '#7fb2d9',
  violet: '#9b7ede',
  gold: '#e8b93e',
  bone: '#efe6d0',
  muted: '#b8a888',
  panel: 'rgba(29,21,14,0.88)',
  panelSoft: 'rgba(43,32,22,0.82)',
  line: 'rgba(232,213,171,0.35)',
};

export const CARD_COLORS = {
  attack: { top: '#8e3324', body: '#f0dfba', edge: '#5d2013', gem: '#e4572e' },
  skill: { top: '#2e5d63', body: '#e9e4c8', edge: '#1c3d42', gem: '#3fa7a0' },
  power: { top: '#5b4382', body: '#ece0f2', edge: '#3a2a55', gem: '#9b7ede' },
};

export const RARITY_COLORS = {
  starter: '#b8a888',
  common: '#cfd6da',
  uncommon: '#6fc3df',
  rare: '#e8b93e',
};

export const TUNING = {
  startHp: 74,
  startGold: 99,
  baseEnergy: 3,
  handSize: 5,
  potionSlots: 3,
  mapFloors: 15,
  restHealFrac: 0.3,
  removalBasePrice: 75,
};

export const NODE_META = {
  battle: { label: 'Battle', glyph: 'X', color: '#e4572e' },
  elite: { label: 'Elite', glyph: 'E', color: '#c0392b' },
  rest: { label: 'Rest site', glyph: 'R', color: '#7fa653' },
  shop: { label: 'Shop', glyph: '$', color: '#e8b93e' },
  event: { label: 'Mystery', glyph: '?', color: '#9b7ede' },
  treasure: { label: 'Treasure', glyph: 'T', color: '#3fa7a0' },
  boss: { label: 'BOSS', glyph: 'B', color: '#ff5a3c' },
};

export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
