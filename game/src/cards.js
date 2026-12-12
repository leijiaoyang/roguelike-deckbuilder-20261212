// cards.js — every card, relic and tonic in Emberbound Atlas.
// A card definition is plain data; engine.js interprets the effect fields:
//   dmg / hits   damage per hit and number of hits (target or all enemies)
//   block        block gained        draw     cards drawn
//   energy       energy gained       vuln     Vulnerable applied
//   weak         Weak applied        burn     Burn applied (damage each turn)
//   str / dex    Strength / Dexterity gained for the combat
//   heal         HP restored         loseHp   HP paid as a cost
//   special      a named one-off effect handled in engine.js
// `up` holds the upgraded values; upgraded names gain a '+'.

export const CARDS = [
  // ---- starter deck ----
  { id: 'kindle_cut', name: 'Kindle Cut', type: 'attack', rarity: 'starter', cost: 1, target: 'enemy', dmg: 6, up: { dmg: 9 }, art: 'blade' },
  { id: 'paper_aegis', name: 'Paper Aegis', type: 'skill', rarity: 'starter', cost: 1, target: 'self', block: 5, up: { block: 8 }, art: 'shield' },
  { id: 'lantern_flare', name: 'Lantern Flare', type: 'attack', rarity: 'starter', cost: 1, target: 'all', dmg: 4, vuln: 1, up: { dmg: 6, vuln: 2 }, art: 'flare' },

  // ---- common attacks ----
  { id: 'ember_lash', name: 'Ember Lash', type: 'attack', rarity: 'common', cost: 1, target: 'enemy', dmg: 8, burn: 2, up: { dmg: 11, burn: 3 }, art: 'lash' },
  { id: 'double_ink', name: 'Double Inkstroke', type: 'attack', rarity: 'common', cost: 1, target: 'enemy', dmg: 4, hits: 2, up: { dmg: 6 }, art: 'blade' },
  { id: 'shoulder_map', name: 'Shoulder the Atlas', type: 'attack', rarity: 'common', cost: 2, target: 'enemy', dmg: 14, up: { dmg: 19 }, art: 'atlas' },
  { id: 'cinder_kick', name: 'Cinder Kick', type: 'attack', rarity: 'common', cost: 0, target: 'enemy', dmg: 4, up: { dmg: 7 }, art: 'kick' },
  { id: 'sweeping_arc', name: 'Sweeping Arc', type: 'attack', rarity: 'common', cost: 1, target: 'all', dmg: 6, up: { dmg: 9 }, art: 'arc' },
  { id: 'weak_point', name: 'Mark the Weak Point', type: 'attack', rarity: 'common', cost: 1, target: 'enemy', dmg: 5, vuln: 2, up: { dmg: 7, vuln: 3 }, art: 'mark' },
  { id: 'ashen_jab', name: 'Ashen Jab', type: 'attack', rarity: 'common', cost: 1, target: 'enemy', dmg: 7, weak: 1, up: { dmg: 10, weak: 2 }, art: 'jab' },
  { id: 'kindling', name: 'Kindling Blow', type: 'attack', rarity: 'common', cost: 1, target: 'enemy', dmg: 6, special: 'kindling', up: { dmg: 9 }, art: 'flame' },

  // ---- common skills ----
  { id: 'folded_wall', name: 'Folded Wall', type: 'skill', rarity: 'common', cost: 1, target: 'self', block: 8, up: { block: 11 }, art: 'wall' },
  { id: 'quick_sketch', name: 'Quick Sketch', type: 'skill', rarity: 'common', cost: 1, target: 'self', draw: 2, up: { draw: 3 }, art: 'sketch' },
  { id: 'soot_veil', name: 'Soot Veil', type: 'skill', rarity: 'common', cost: 1, target: 'all', weak: 1, block: 4, up: { weak: 2, block: 6 }, art: 'veil' },
  { id: 'steady_hand', name: 'Steady Hand', type: 'skill', rarity: 'common', cost: 0, target: 'self', block: 4, up: { block: 7 }, art: 'hand' },
  { id: 'compass_step', name: 'Compass Step', type: 'skill', rarity: 'common', cost: 1, target: 'self', block: 6, draw: 1, up: { block: 9, draw: 2 }, art: 'compass' },
  { id: 'oil_flask', name: 'Oil Flask', type: 'skill', rarity: 'common', cost: 1, target: 'enemy', burn: 5, up: { burn: 8 }, art: 'flask' },
  { id: 'second_wind', name: 'Second Wind', type: 'skill', rarity: 'common', cost: 1, target: 'self', energy: 1, draw: 1, exhaust: true, up: { energy: 2 }, art: 'wind' },

  // ---- uncommon ----
  { id: 'pyre_chant', name: 'Pyre Chant', type: 'attack', rarity: 'uncommon', cost: 2, target: 'all', dmg: 9, burn: 3, up: { dmg: 13, burn: 4 }, art: 'pyre' },
  { id: 'glass_dagger', name: 'Glass Dagger', type: 'attack', rarity: 'uncommon', cost: 1, target: 'enemy', dmg: 10, special: 'glass', up: { dmg: 15 }, art: 'dagger' },
  { id: 'reckless_route', name: 'Reckless Route', type: 'attack', rarity: 'uncommon', cost: 1, target: 'enemy', dmg: 12, loseHp: 3, up: { dmg: 17 }, art: 'route' },
  { id: 'triple_margin', name: 'Triple Margin', type: 'attack', rarity: 'uncommon', cost: 2, target: 'enemy', dmg: 5, hits: 3, up: { dmg: 7 }, art: 'margin' },
  { id: 'inkstorm', name: 'Inkstorm', type: 'attack', rarity: 'uncommon', cost: 2, target: 'all', dmg: 7, weak: 1, up: { dmg: 10, weak: 2 }, art: 'storm' },
  { id: 'iron_binding', name: 'Iron Binding', type: 'skill', rarity: 'uncommon', cost: 2, target: 'self', block: 16, up: { block: 22 }, art: 'binding' },
  { id: 'field_notes', name: 'Field Notes', type: 'skill', rarity: 'uncommon', cost: 1, target: 'self', draw: 3, exhaust: true, up: { cost: 0 }, art: 'notes' },
  { id: 'ember_heart', name: 'Ember Heart', type: 'power', rarity: 'uncommon', cost: 1, target: 'self', str: 2, up: { str: 3 }, art: 'heart' },
  { id: 'sure_footing', name: 'Sure Footing', type: 'power', rarity: 'uncommon', cost: 1, target: 'self', dex: 2, up: { dex: 3 }, art: 'boot' },
  { id: 'smolder', name: 'Smolder', type: 'power', rarity: 'uncommon', cost: 1, target: 'self', special: 'smolder', up: { special: 'smolder2' }, art: 'smoke' },
  { id: 'tide_of_pages', name: 'Tide of Pages', type: 'skill', rarity: 'uncommon', cost: 2, target: 'self', draw: 3, block: 6, up: { draw: 4, block: 9 }, art: 'pages' },
  { id: 'blood_ink', name: 'Blood Ink', type: 'skill', rarity: 'uncommon', cost: 0, target: 'self', loseHp: 4, energy: 2, exhaust: true, up: { energy: 3 }, art: 'blood' },
  { id: 'mirror_parry', name: 'Mirror Parry', type: 'skill', rarity: 'uncommon', cost: 1, target: 'self', block: 7, special: 'parry', up: { block: 10 }, art: 'mirror' },
  { id: 'scavenged_map', name: 'Scavenged Map', type: 'skill', rarity: 'uncommon', cost: 1, target: 'self', special: 'scavenge', up: { special: 'scavenge2' }, art: 'map' },

  // ---- rare ----
  { id: 'dawn_breaker', name: 'Dawn Breaker', type: 'attack', rarity: 'rare', cost: 3, target: 'enemy', dmg: 26, up: { dmg: 34 }, art: 'dawn' },
  { id: 'wildfire_atlas', name: 'Wildfire Atlas', type: 'attack', rarity: 'rare', cost: 2, target: 'all', dmg: 12, burn: 4, vuln: 1, up: { dmg: 16, burn: 6, vuln: 2 }, art: 'wildfire' },
  { id: 'phoenix_page', name: 'Phoenix Page', type: 'skill', rarity: 'rare', cost: 2, target: 'self', heal: 12, exhaust: true, up: { heal: 18 }, art: 'phoenix' },
  { id: 'grand_cartographer', name: 'Grand Cartographer', type: 'power', rarity: 'rare', cost: 2, target: 'self', special: 'grand', up: { cost: 1 }, art: 'grand' },
  { id: 'living_flame', name: 'Living Flame', type: 'power', rarity: 'rare', cost: 2, target: 'self', special: 'livingflame', up: { special: 'livingflame2' }, art: 'livingflame' },
  { id: 'final_edition', name: 'Final Edition', type: 'attack', rarity: 'rare', cost: 2, target: 'enemy', dmg: 8, special: 'finaledition', up: { dmg: 11 }, art: 'book' },
  { id: 'aegis_of_dawn', name: 'Aegis of Dawn', type: 'skill', rarity: 'rare', cost: 2, target: 'self', block: 12, special: 'aegisdawn', up: { block: 16 }, art: 'aegis' },
  { id: 'starfall_ink', name: 'Starfall Ink', type: 'attack', rarity: 'rare', cost: 1, target: 'enemy', dmg: 6, hits: 2, draw: 1, up: { dmg: 8, draw: 2 }, art: 'star' },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function cardDef(instance) {
  const base = CARD_BY_ID[instance.id];
  if (!instance.up) return base;
  return { ...base, ...(base.up || {}), upgraded: true };
}

export function cardName(instance) {
  const base = CARD_BY_ID[instance.id];
  return base.name + (instance.up ? '+' : '');
}

// Human-readable rules text, built from the same numbers the engine uses.
export function describeCard(def) {
  const lines = [];
  if (def.dmg) {
    const hits = def.hits && def.hits > 1 ? ` ${def.hits} times` : '';
    lines.push(def.target === 'all'
      ? `Deal ${def.dmg} damage to ALL enemies${hits}.`
      : `Deal ${def.dmg} damage${hits}.`);
  }
  if (def.block) lines.push(`Gain ${def.block} Block.`);
  if (def.vuln) lines.push(def.target === 'all'
    ? `Apply ${def.vuln} Vulnerable to ALL.`
    : `Apply ${def.vuln} Vulnerable.`);
  if (def.weak) lines.push(def.target === 'all'
    ? `Apply ${def.weak} Weak to ALL.`
    : `Apply ${def.weak} Weak.`);
  if (def.burn) lines.push(def.target === 'all'
    ? `Apply ${def.burn} Burn to ALL.`
    : `Apply ${def.burn} Burn.`);
  if (def.str) lines.push(`Gain ${def.str} Strength.`);
  if (def.dex) lines.push(`Gain ${def.dex} Dexterity.`);
  if (def.draw) lines.push(`Draw ${def.draw} card${def.draw > 1 ? 's' : ''}.`);
  if (def.energy) lines.push(`Gain ${def.energy} Energy.`);
  if (def.heal) lines.push(`Heal ${def.heal} HP.`);
  if (def.loseHp) lines.push(`Lose ${def.loseHp} HP.`);
  const specialText = {
    kindling: 'If the enemy is Burning, draw 1 card.',
    glass: 'Exhausts after use. Twice as sharp vs Vulnerable.',
    parry: 'Reflect 4 damage to attackers this turn.',
    scavenge: 'Gain 12 gold. Exhaust.',
    scavenge2: 'Gain 20 gold. Exhaust.',
    smolder: 'At turn start, apply 2 Burn to ALL enemies.',
    smolder2: 'At turn start, apply 3 Burn to ALL enemies.',
    grand: 'At turn start, draw 1 extra card and gain 1 Energy every other turn.',
    livingflame: 'At turn start, gain 1 Strength.',
    livingflame2: 'At turn start, gain 1 Strength and 4 Block.',
    finaledition: 'Hits once more for each Power you have played.',
    aegisdawn: 'Keep half your Block next turn.',
  };
  if (def.special && specialText[def.special]) lines.push(specialText[def.special]);
  if (def.exhaust) lines.push('Exhaust.');
  return lines.join(' ');
}

export const RELICS = [
  { id: 'ember_compass', name: 'Ember Compass', desc: 'Start each combat with 6 Block.', glyph: 'compass' },
  { id: 'brass_lantern', name: 'Brass Lantern', desc: 'Gain 1 extra Energy on turn 1.', glyph: 'lantern' },
  { id: 'torn_page', name: 'Torn Page', desc: 'Draw 1 extra card on turn 1.', glyph: 'page' },
  { id: 'iron_spine', name: 'Iron Spine', desc: 'Start each combat with 1 Strength.', glyph: 'spine' },
  { id: 'soft_boots', name: 'Soft Boots', desc: 'Start each combat with 1 Dexterity.', glyph: 'boot' },
  { id: 'golden_inkpot', name: 'Golden Inkpot', desc: 'Gain 25% more gold from battles.', glyph: 'inkpot' },
  { id: 'warm_coat', name: 'Warm Coat', desc: 'Heal 4 HP after every battle.', glyph: 'coat' },
  { id: 'thorn_broach', name: 'Thorn Broach', desc: 'Attackers take 3 damage.', glyph: 'thorn' },
  { id: 'deep_pockets', name: 'Deep Pockets', desc: 'Gain 1 extra tonic slot.', glyph: 'pocket' },
  { id: 'phoenix_feather', name: 'Phoenix Feather', desc: 'Once per run, revive at 30% HP instead of dying.', glyph: 'feather' },
  { id: 'heavy_atlas', name: 'Heavy Atlas', desc: 'Your first Attack each combat deals +8 damage.', glyph: 'atlas' },
  { id: 'candle_stub', name: 'Candle Stub', desc: 'Rest sites heal 12 extra HP.', glyph: 'candle' },
  { id: 'merchant_seal', name: 'Merchant Seal', desc: 'Shop prices are 20% lower.', glyph: 'seal' },
  { id: 'storm_vial', name: 'Storm Vial', desc: 'Start each combat: apply 3 Burn to ALL enemies.', glyph: 'vial' },
  { id: 'heart_of_coals', name: 'Heart of Coals', desc: 'Gain 1 Energy every turn. Lose 8 max HP when taken.', glyph: 'heart' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const TONICS = [
  { id: 'healing_tonic', name: 'Healing Tonic', desc: 'Heal 14 HP.', color: '#c0392b' },
  { id: 'surge_tonic', name: 'Surge Tonic', desc: 'Gain 2 Energy.', color: '#e8b93e' },
  { id: 'iron_tonic', name: 'Iron Tonic', desc: 'Gain 12 Block.', color: '#7fb2d9' },
  { id: 'might_tonic', name: 'Might Tonic', desc: 'Gain 2 Strength.', color: '#e4572e' },
  { id: 'swift_tonic', name: 'Swift Tonic', desc: 'Draw 3 cards.', color: '#3fa7a0' },
  { id: 'firebomb', name: 'Firebomb', desc: 'Deal 14 damage to ALL enemies.', color: '#ff9a3c' },
];
export const TONIC_BY_ID = Object.fromEntries(TONICS.map((t) => [t.id, t]));

export function starterDeck() {
  const ids = [
    'kindle_cut', 'kindle_cut', 'kindle_cut', 'kindle_cut', 'kindle_cut',
    'paper_aegis', 'paper_aegis', 'paper_aegis', 'paper_aegis',
    'lantern_flare',
  ];
  return ids;
}

export function rewardPool(rng, floor) {
  // Weighted rarity: rares get likelier deeper into the atlas.
  const rareP = 0.06 + floor * 0.008;
  const pool = [];
  for (let i = 0; i < 3; i++) {
    const roll = rng.next();
    const rarity = roll < rareP ? 'rare' : roll < rareP + 0.34 ? 'uncommon' : 'common';
    const options = CARDS.filter((c) => c.rarity === rarity);
    let pick = rng.pick(options);
    let guard = 0;
    while (pool.includes(pick.id) && guard++ < 20) pick = rng.pick(options);
    pool.push(pick.id);
  }
  return pool;
}
