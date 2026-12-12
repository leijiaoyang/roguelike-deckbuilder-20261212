// shots.js — ?shot= presets that stage real scenes through the game's own
// rules for screenshots: a mid-run elite fight, the atlas map, a reward
// draft and the boss. Nothing here fakes state the engine cannot reach.
import { makeCard } from './engine.js';
import { nodeById } from './mapgen.js';

function midRunDeck(game) {
  const ids = [
    'kindle_cut', 'kindle_cut', 'kindle_cut', 'paper_aegis', 'paper_aegis',
    'lantern_flare', 'ember_lash', 'weak_point', 'folded_wall', 'quick_sketch',
    'pyre_chant', 'ember_heart', 'glass_dagger', 'compass_step',
  ];
  game.run.deck = ids.map((id, i) => makeCard(id, i === 6 || i === 10));
  game.run.relics = ['ember_compass', 'brass_lantern', 'thorn_broach', 'warm_coat'];
  game.run.tonics = ['healing_tonic', 'surge_tonic', 'firebomb'];
  game.run.gold = 186;
  game.run.hp = 58;
  game.run.maxHp = 74;
}

function markRoad(game, floors) {
  // Walk a plausible road up the map so visited/reachable read correctly.
  let current = null;
  for (let f = 0; f < floors; f++) {
    const options = current
      ? current.next.map((id) => nodeById(game.run.map, id))
      : game.run.map.rows[0];
    const node = options[Math.min(1, options.length - 1)];
    node.visited = true;
    current = node;
    game.run.currentNode = node.id;
    game.run.floor = node.floor + 1;
  }
  return current;
}

export function applyShot(game, shot) {
  if (!shot) return;
  game.startRun();
  if (shot === 'title') {
    game.screen = 'title';
    game.message = '';
    return;
  }
  if (shot === 'map') {
    midRunDeck(game);
    markRoad(game, 6);
    game.screen = 'map';
    game.message = '';
    game.log = [];
    return;
  }
  if (shot === 'combat') {
    midRunDeck(game);
    markRoad(game, 5);
    game.run.floor = 6;
    game.startCombat('elite');
    // Stage a readable mid-turn: two foes, statuses up, a strong hand.
    const c = game.combat;
    const second = game.spawnEnemy('ink_imp', 6, 'battle', 1);
    second.hp = 19; second.maxHp = 27; second.vulnerable = 2; second.burn = 3;
    c.enemies.push(second);
    c.enemies[0].hp = Math.round(c.enemies[0].maxHp * 0.62);
    c.enemies[0].vulnerable = 1;
    c.block = 11;
    c.strength = 2;
    c.energy = 3;
    c.hand = ['pyre_chant', 'ember_lash', 'folded_wall', 'weak_point', 'quick_sketch']
      .map((id, i) => makeCard(id, i === 0 || i === 1));
    c.drawPile = game.run.deck.slice(0, 9).map((card) => ({ ...card }));
    c.discard = game.run.deck.slice(9, 12).map((card) => ({ ...card }));
    c.selected = 1;
    game.mouse = { x: 770, y: 330 };
    game.message = 'Elite fight — read the intents, then spend your Energy.';
    game.messageUntil = performance.now() + 60000;
    return;
  }
  if (shot === 'reward') {
    midRunDeck(game);
    markRoad(game, 4);
    game.run.floor = 5;
    game.reward = {
      kind: 'elite', gold: 47, tonic: 'swift_tonic', relic: 'golden_inkpot',
      cards: ['dawn_breaker', 'smolder', 'tide_of_pages'], picked: false,
    };
    game.run.relics.push('golden_inkpot');
    game.screen = 'reward';
    game.mouse = { x: 640, y: 430 };
    game.message = '';
    return;
  }
  if (shot === 'boss') {
    midRunDeck(game);
    game.run.deck.push(makeCard('dawn_breaker', true), makeCard('living_flame'),
      makeCard('aegis_of_dawn'), makeCard('starfall_ink', true));
    game.run.relics.push('heart_of_coals', 'phoenix_feather');
    game.run.hp = 49;
    markRoad(game, 14);
    game.run.floor = 15;
    game.startCombat('boss');
    const c = game.combat;
    const minion = game.spawnEnemy('gloom_bat', 15, 'battle', 1);
    minion.hp = 14; minion.maxHp = 24; minion.burn = 2;
    c.enemies.push(minion);
    c.enemies[0].hp = 132;
    c.enemies[0].vulnerable = 2;
    c.enemies[0].burn = 4;
    c.enemies[0].strength = 3;
    c.block = 14;
    c.strength = 3;
    c.dexterity = 1;
    c.energy = 4;
    c.maxEnergy = 4;
    c.turn = 6;
    c.turnPowers = [{ kind: 'livingflame', amount: 1 }, { kind: 'smolder', amount: 2 }];
    c.hand = ['dawn_breaker', 'aegis_of_dawn', 'starfall_ink', 'ember_lash', 'quick_sketch']
      .map((id, i) => makeCard(id, i === 0 || i === 2 || i === 3));
    c.drawPile = game.run.deck.slice(0, 11).map((card) => ({ ...card }));
    c.discard = game.run.deck.slice(11, 15).map((card) => ({ ...card }));
    game.message = 'The Hollow Cartographer is charging a 33-damage blow!';
    game.messageUntil = performance.now() + 60000;
    // Force the charge intent for the screenshot.
    c.enemies[0].moveIndex = 6;
    return;
  }
  if (shot === 'shop') {
    midRunDeck(game);
    markRoad(game, 3);
    game.openShop();
    game.message = '';
  }
}
