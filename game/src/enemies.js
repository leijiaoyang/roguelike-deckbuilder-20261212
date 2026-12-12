// enemies.js — the shadow-beasts of the Gloaming, their bodies and intents.
// Each enemy cycles through a move pattern; the next move is always shown
// above its head as an intent, so the player can plan around it.
// Move kinds: attack (dmg x hits), guard (block), buff (strength),
// hex (weak/vuln on the player), mixed (attack + hex), summon, charge.

export const ENEMIES = {
  ink_imp: {
    name: 'Ink Imp', hp: [24, 30], art: 'imp', scale: 0.9, tint: '#5b4382',
    moves: [
      { kind: 'attack', dmg: 6 },
      { kind: 'attack', dmg: 5, hits: 2 },
      { kind: 'hex', weak: 1 },
    ],
  },
  soot_hound: {
    name: 'Soot Hound', hp: [30, 38], art: 'hound', scale: 1.0, tint: '#4a3b33',
    moves: [
      { kind: 'attack', dmg: 8 },
      { kind: 'attack', dmg: 7 },
      { kind: 'buff', str: 2 },
    ],
  },
  paper_wraith: {
    name: 'Paper Wraith', hp: [26, 34], art: 'wraith', scale: 1.0, tint: '#8fa3b8',
    moves: [
      { kind: 'hex', vuln: 1 },
      { kind: 'attack', dmg: 9 },
      { kind: 'guard', block: 10 },
    ],
  },
  cinder_crab: {
    name: 'Cinder Crab', hp: [40, 50], art: 'crab', scale: 1.05, tint: '#a8502e',
    moves: [
      { kind: 'guard', block: 12 },
      { kind: 'attack', dmg: 10 },
      { kind: 'attack', dmg: 6, hits: 2 },
    ],
  },
  gloom_bat: {
    name: 'Gloom Bat', hp: [20, 26], art: 'bat', scale: 0.85, tint: '#3d3654',
    moves: [
      { kind: 'attack', dmg: 5, hits: 2 },
      { kind: 'attack', dmg: 8 },
      { kind: 'hex', weak: 1 },
    ],
  },
  margin_golem: {
    name: 'Margin Golem', hp: [54, 66], art: 'golem', scale: 1.2, tint: '#6b6257',
    moves: [
      { kind: 'attack', dmg: 12 },
      { kind: 'guard', block: 14 },
      { kind: 'attack', dmg: 16 },
      { kind: 'buff', str: 2 },
    ],
  },
  quill_serpent: {
    name: 'Quill Serpent', hp: [36, 46], art: 'serpent', scale: 1.05, tint: '#2e6b5e',
    moves: [
      { kind: 'mixed', dmg: 7, weak: 1 },
      { kind: 'attack', dmg: 6, hits: 2 },
      { kind: 'hex', vuln: 2 },
    ],
  },
  lantern_moth: {
    name: 'Lantern Moth', hp: [32, 40], art: 'moth', scale: 0.95, tint: '#b8862e',
    moves: [
      { kind: 'buff', str: 2 },
      { kind: 'attack', dmg: 10 },
      { kind: 'mixed', dmg: 6, vuln: 1 },
    ],
  },
  bookmark_knight: {
    name: 'Bookmark Knight', hp: [48, 58], art: 'knight', scale: 1.15, tint: '#7a4a56',
    moves: [
      { kind: 'guard', block: 12 },
      { kind: 'attack', dmg: 11 },
      { kind: 'attack', dmg: 8, hits: 2 },
      { kind: 'buff', str: 2 },
    ],
  },
  // ---- elites ----
  ash_ogre: {
    name: 'Ash Ogre', hp: [96, 110], art: 'ogre', scale: 1.45, tint: '#7d4a2d', elite: true,
    moves: [
      { kind: 'attack', dmg: 14 },
      { kind: 'buff', str: 3 },
      { kind: 'attack', dmg: 9, hits: 2 },
      { kind: 'guard', block: 16 },
    ],
  },
  veil_weaver: {
    name: 'Veil Weaver', hp: [82, 94], art: 'weaver', scale: 1.35, tint: '#4d3a6b', elite: true,
    moves: [
      { kind: 'hex', weak: 2 },
      { kind: 'attack', dmg: 12 },
      { kind: 'mixed', dmg: 9, vuln: 1 },
      { kind: 'attack', dmg: 7, hits: 3 },
    ],
  },
  iron_scribe: {
    name: 'Iron Scribe', hp: [104, 118], art: 'scribe', scale: 1.4, tint: '#54606e', elite: true,
    moves: [
      { kind: 'guard', block: 18 },
      { kind: 'attack', dmg: 15 },
      { kind: 'buff', str: 2 },
      { kind: 'attack', dmg: 11, hits: 2 },
    ],
  },
  // ---- boss ----
  hollow_cartographer: {
    name: 'The Hollow Cartographer', hp: [210, 210], art: 'boss', scale: 1.55, tint: '#2b2140', boss: true,
    moves: [
      { kind: 'mixed', dmg: 12, vuln: 1 },
      { kind: 'summon' },
      { kind: 'attack', dmg: 18 },
      { kind: 'buff', str: 3 },
      { kind: 'attack', dmg: 9, hits: 3 },
      { kind: 'guard', block: 24 },
      { kind: 'charge', dmg: 30 },
    ],
  },
};

export function intentLabel(move, strength) {
  if (!move) return '';
  const dmg = (move.dmg || 0) + (strength || 0);
  switch (move.kind) {
    case 'attack': return move.hits > 1 ? `ATK ${dmg}x${move.hits}` : `ATK ${dmg}`;
    case 'guard': return `DEF ${move.block}`;
    case 'buff': return `BUFF +${move.str} STR`;
    case 'hex': return move.weak ? `HEX Weak ${move.weak}` : `HEX Vuln ${move.vuln}`;
    case 'mixed': return `ATK ${dmg} + HEX`;
    case 'summon': return 'SUMMON';
    case 'charge': return `CHARGE ${dmg}!`;
    default: return '?';
  }
}

export function intentKind(move) {
  if (!move) return 'none';
  if (move.kind === 'attack' || move.kind === 'mixed' || move.kind === 'charge') return 'attack';
  if (move.kind === 'guard') return 'guard';
  if (move.kind === 'buff') return 'buff';
  if (move.kind === 'hex') return 'hex';
  return 'special';
}

// Encounter tables by depth: early floors are gentle, late floors bite.
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['hollow_cartographer'];
  if (kind === 'elite') return [rng.pick(['ash_ogre', 'veil_weaver', 'iron_scribe'])];
  const early = [
    ['ink_imp'], ['soot_hound'], ['gloom_bat', 'gloom_bat'],
    ['ink_imp', 'gloom_bat'], ['paper_wraith'],
  ];
  const mid = [
    ['cinder_crab'], ['soot_hound', 'ink_imp'], ['quill_serpent'],
    ['paper_wraith', 'gloom_bat'], ['lantern_moth', 'ink_imp'],
    ['margin_golem'],
  ];
  const late = [
    ['bookmark_knight'], ['margin_golem', 'gloom_bat'],
    ['quill_serpent', 'lantern_moth'], ['cinder_crab', 'paper_wraith'],
    ['bookmark_knight', 'ink_imp'], ['margin_golem', 'lantern_moth'],
  ];
  const table = floor <= 4 ? early : floor <= 9 ? mid : late;
  return rng.pick(table).slice();
}

export function scaleHp(base, floor, kind) {
  if (kind === 'boss') return base;
  const mult = 1 + Math.max(0, floor - 1) * 0.035;
  return Math.round(base * mult);
}
