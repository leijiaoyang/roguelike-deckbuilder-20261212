// engine.js — run and combat rules for Emberbound Atlas.
// One Game object holds the whole state; render.js draws it, input.js and
// the playtests drive it through the same public methods.
import { TUNING, clamp } from './config.js';
import { Rng } from './random.js';
import {
  CARDS, CARD_BY_ID, RELICS, TONICS, cardDef, cardName, rewardPool, starterDeck,
} from './cards.js';
import { ENEMIES, encounterFor, scaleHp } from './enemies.js';
import { generateMap, nodeById, reachableFrom } from './mapgen.js';
import { EVENTS } from './events.js';
import { sfx } from './audio.js';

let uidCounter = 1;
export function makeCard(id, up = false) {
  return { uid: uidCounter++, id, up };
}

export class Game {
  constructor(seed = 1) {
    this.seed = seed;
    this.rng = new Rng(seed);
    this.screen = 'title'; // title | map | combat | reward | shop | rest | event | treasure | over | victory
    this.overlay = null; // 'deck' | 'help' | 'upgrade' | 'remove' | null
    this.mouse = { x: 0, y: 0 };
    this.hits = [];
    this.floaters = [];
    this.particles = [];
    this.log = [];
    this.message = '';
    this.messageUntil = 0;
    this.shake = 0;
    this.startedAt = Date.now();
    this.newRun();
  }

  // ------------------------------------------------------------- run setup
  newRun() {
    this.rng = new Rng(this.seed);
    this.run = {
      hp: TUNING.startHp,
      maxHp: TUNING.startHp,
      gold: TUNING.startGold,
      deck: starterDeck().map((id) => makeCard(id)),
      relics: ['ember_compass'],
      tonics: ['healing_tonic'],
      map: generateMap(this.rng),
      currentNode: null,
      floor: 0,
      removals: 0,
      featherUsed: false,
      stats: { kills: 0, elites: 0, battles: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 },
    };
    this.combat = null;
    this.reward = null;
    this.shop = null;
    this.event = null;
    this.pendingNode = null;
    this.log = ['The atlas opens. Choose your first road.'];
  }

  startRun() {
    this.newRun();
    this.screen = 'map';
    this.say('Choose a room on the first floor.');
    sfx.click();
  }

  hasRelic(id) { return this.run.relics.includes(id); }
  tonicSlots() { return TUNING.potionSlots + (this.hasRelic('deep_pockets') ? 1 : 0); }

  say(text) {
    this.message = text;
    this.messageUntil = performance.now() + 4200;
    this.log.push(text);
    if (this.log.length > 30) this.log.shift();
  }

  score() {
    const r = this.run;
    let s = r.floor * 120 + r.stats.kills * 45 + r.stats.elites * 350;
    s += r.hp * 4 + r.gold + r.deck.length * 12 + r.relics.length * 90;
    if (this.screen === 'victory') s += 2500;
    return Math.max(0, Math.round(s));
  }

  // ------------------------------------------------------------------- map
  reachable() { return reachableFrom(this.run.map, this.run.currentNode); }

  chooseNode(id) {
    if (this.screen !== 'map') return false;
    if (!this.reachable().includes(id)) { sfx.error(); return false; }
    const node = nodeById(this.run.map, id);
    node.visited = true;
    this.run.currentNode = id;
    this.run.floor = node.floor + 1;
    this.pendingNode = node;
    sfx.click();
    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
      this.startCombat(node.type);
    } else if (node.type === 'rest') {
      this.screen = 'rest';
      this.say('A quiet landing. Rest, or hone a page.');
    } else if (node.type === 'shop') {
      this.openShop();
    } else if (node.type === 'event') {
      this.event = { def: this.rng.pick(EVENTS), resolved: null };
      this.screen = 'event';
    } else if (node.type === 'treasure') {
      this.openTreasure();
    }
    return true;
  }

  backToMap() {
    this.combat = null;
    this.reward = null;
    this.shop = null;
    this.event = null;
    this.overlay = null;
    this.screen = 'map';
    this.say(`Floor ${this.run.floor} cleared. Choose the road ahead.`);
  }

  // ---------------------------------------------------------------- combat
  startCombat(kind) {
    const floor = this.run.floor;
    const ids = encounterFor(this.rng, floor, kind);
    const enemies = ids.map((id, i) => this.spawnEnemy(id, floor, kind, i));
    const c = {
      kind,
      enemies,
      drawPile: this.rng.shuffle(this.run.deck.map((card) => ({ ...card }))),
      hand: [],
      discard: [],
      exhausted: [],
      energy: TUNING.baseEnergy,
      maxEnergy: TUNING.baseEnergy + (this.hasRelic('heart_of_coals') ? 1 : 0),
      block: 0,
      strength: 0,
      dexterity: 0,
      vulnerable: 0,
      weak: 0,
      reflect: 0,
      keepBlock: false,
      powersPlayed: 0,
      firstAttackBonus: this.hasRelic('heavy_atlas') ? 8 : 0,
      turn: 0,
      phase: 'player', // player | enemy | done
      selected: -1,
      turnPowers: [], // {kind:'smolder',amount} etc.
    };
    this.combat = c;
    this.screen = 'combat';
    this.run.stats.battles++;
    // Relic openers.
    if (this.hasRelic('ember_compass')) c.block += 6;
    if (this.hasRelic('iron_spine')) c.strength += 1;
    if (this.hasRelic('soft_boots')) c.dexterity += 1;
    if (this.hasRelic('storm_vial')) enemies.forEach((e) => { e.burn += 3; });
    this.beginPlayerTurn(true);
    const names = enemies.map((e) => e.name).join(' and ');
    this.say(kind === 'boss' ? `${names} bars the final page!`
      : kind === 'elite' ? `Elite: ${names}!`
        : `${names} blocks the road.`);
  }

  spawnEnemy(id, floor, kind, index) {
    const def = ENEMIES[id];
    const baseHp = this.rng.int(def.hp[0], def.hp[1]);
    const hp = scaleHp(baseHp, floor, kind);
    return {
      uid: uidCounter++,
      id,
      name: def.name,
      art: def.art,
      tint: def.tint,
      scale: def.scale,
      elite: !!def.elite,
      boss: !!def.boss,
      hp, maxHp: hp,
      block: 0,
      strength: 0,
      vulnerable: 0,
      weak: 0,
      burn: 0,
      moveIndex: this.rng.int(0, def.moves.length - 1),
      flash: 0,
      shakeX: 0,
      slot: index,
    };
  }

  enemyMove(enemy) {
    return ENEMIES[enemy.id].moves[enemy.moveIndex % ENEMIES[enemy.id].moves.length];
  }

  beginPlayerTurn(first = false) {
    const c = this.combat;
    c.turn++;
    c.phase = 'player';
    c.selected = -1;
    c.energy = c.maxEnergy;
    if (first && this.hasRelic('brass_lantern')) c.energy += 1;
    if (!c.keepBlock) c.block = 0;
    c.keepBlock = false;
    c.reflect = 0;
    // Powers tick at the start of the player's turn.
    for (const p of c.turnPowers) {
      if (p.kind === 'smolder') {
        c.enemies.filter((e) => e.hp > 0).forEach((e) => { e.burn += p.amount; });
        this.say('Smolder: the shadows catch fire.');
      } else if (p.kind === 'livingflame') {
        c.strength += 1;
        if (p.amount > 1) c.block += 4;
      } else if (p.kind === 'grand') {
        this.drawCards(1);
        if (c.turn % 2 === 0) c.energy += 1;
      }
    }
    let draw = TUNING.handSize;
    if (first && this.hasRelic('torn_page')) draw += 1;
    this.drawCards(draw);
    sfx.draw();
  }

  drawCards(n) {
    const c = this.combat;
    for (let i = 0; i < n; i++) {
      if (c.hand.length >= 10) return;
      if (c.drawPile.length === 0) {
        if (c.discard.length === 0) return;
        c.drawPile = this.rng.shuffle(c.discard);
        c.discard = [];
        this.say('Discard shuffled back into the deck.');
      }
      c.hand.push(c.drawPile.pop());
    }
  }

  // Damage the player, respecting block, vulnerable and the phoenix feather.
  hurtPlayer(amount, source = null) {
    const c = this.combat;
    let dmg = amount;
    if (c && c.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
    let blocked = 0;
    if (c && c.block > 0) {
      blocked = Math.min(c.block, dmg);
      c.block -= blocked;
      dmg -= blocked;
    }
    if (dmg > 0) {
      this.run.hp -= dmg;
      this.shake = Math.max(this.shake, 7);
      this.floater(300, 430, `-${dmg}`, '#ff7a5c', 34);
      sfx.hurt();
    } else if (blocked > 0) {
      this.floater(300, 430, 'Blocked', '#9fd8e8', 24);
      sfx.block();
    }
    if (source && dmg >= 0) {
      const thorns = (this.hasRelic('thorn_broach') ? 3 : 0) + (c ? c.reflect : 0);
      if (thorns > 0 && source.hp > 0) this.damageEnemy(source, thorns, { raw: true });
    }
    if (this.run.hp <= 0) {
      if (this.hasRelic('phoenix_feather') && !this.run.featherUsed) {
        this.run.featherUsed = true;
        this.run.hp = Math.ceil(this.run.maxHp * 0.3);
        this.say('The Phoenix Feather burns — you rise again!');
        sfx.heal();
      } else {
        this.run.hp = 0;
        this.gameOver();
      }
    }
    return dmg;
  }

  // Damage one enemy. opts: {raw} skips strength/weak/vulnerable maths.
  damageEnemy(enemy, amount, opts = {}) {
    if (enemy.hp <= 0) return 0;
    const c = this.combat;
    let dmg = amount;
    if (!opts.raw && c) {
      dmg += c.strength;
      if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
      if (enemy.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
    }
    dmg = Math.max(0, dmg);
    let blocked = 0;
    if (enemy.block > 0) {
      blocked = Math.min(enemy.block, dmg);
      enemy.block -= blocked;
      dmg -= blocked;
    }
    enemy.hp -= dmg;
    enemy.flash = 1;
    enemy.shakeX = 8;
    this.run.stats.damageDealt += dmg;
    const pos = this.enemyPos(enemy);
    this.floater(pos.x, pos.y - 120, dmg > 0 ? `-${dmg}` : 'Blocked',
      dmg > 0 ? '#ffd166' : '#9fd8e8', dmg >= 18 ? 40 : 30);
    this.burst(pos.x, pos.y - 60, enemy.tint, dmg > 0 ? 14 : 5);
    if (dmg >= 18) sfx.heavyHit(); else if (dmg > 0) sfx.attack();
    if (enemy.hp <= 0) {
      enemy.hp = 0;
      this.run.stats.kills++;
      if (enemy.elite) this.run.stats.elites++;
      this.say(`${enemy.name} dissolves into ink.`);
      sfx.death();
      this.burst(pos.x, pos.y - 60, '#e8b93e', 30);
    }
    return dmg;
  }

  enemyPos(enemy) {
    const alive = this.combat ? this.combat.enemies : [enemy];
    const n = alive.length;
    const idx = alive.indexOf(enemy);
    const spread = n === 1 ? [880] : n === 2 ? [770, 990] : [680, 880, 1080];
    return { x: spread[Math.min(idx, spread.length - 1)], y: enemy.boss ? 392 : 356 };
  }

  canPlay(instance) {
    const c = this.combat;
    if (!c || c.phase !== 'player') return false;
    return cardDef(instance).cost <= c.energy;
  }

  // Play hand[index]; targetIndex is required for single-target cards.
  playCard(index, targetIndex = -1) {
    const c = this.combat;
    if (!c || c.phase !== 'player') return false;
    const instance = c.hand[index];
    if (!instance) return false;
    const def = cardDef(instance);
    if (def.cost > c.energy) {
      this.say(`Not enough Energy for ${cardName(instance)} (needs ${def.cost}).`);
      sfx.error();
      return false;
    }
    const alive = c.enemies.filter((e) => e.hp > 0);
    let target = null;
    if (def.target === 'enemy') {
      target = targetIndex >= 0 ? c.enemies[targetIndex] : alive[0];
      if (!target || target.hp <= 0) return false;
    }
    c.energy -= def.cost;
    c.hand.splice(index, 1);
    c.selected = -1;
    this.run.stats.cardsPlayed++;
    sfx.cardPlay();
    this.applyCard(def, target, instance);
    const exhausts = def.exhaust || def.special === 'glass'
      || def.special === 'scavenge' || def.special === 'scavenge2'
      || def.type === 'power';
    if (exhausts) c.exhausted.push(instance);
    else c.discard.push(instance);
    this.checkCombatEnd();
    return true;
  }

  applyCard(def, target, instance) {
    const c = this.combat;
    const targets = def.target === 'all'
      ? c.enemies.filter((e) => e.hp > 0)
      : target ? [target] : [];
    if (def.loseHp) {
      this.run.hp = Math.max(1, this.run.hp - def.loseHp);
      this.floater(300, 430, `-${def.loseHp}`, '#ff7a5c', 26);
    }
    if (def.dmg) {
      let hits = def.hits || 1;
      if (def.special === 'finaledition') hits += c.powersPlayed;
      for (const enemy of targets) {
        for (let h = 0; h < hits; h++) {
          if (enemy.hp <= 0) break;
          let dmg = def.dmg;
          if (def.special === 'glass' && enemy.vulnerable > 0) dmg *= 2;
          if (c.firstAttackBonus > 0 && def.type === 'attack') {
            dmg += c.firstAttackBonus;
            c.firstAttackBonus = 0;
            this.say('Heavy Atlas: the first blow lands harder.');
          }
          this.damageEnemy(enemy, dmg);
        }
      }
    }
    for (const enemy of targets) {
      if (enemy.hp <= 0) continue;
      if (def.vuln) { enemy.vulnerable += def.vuln; sfx.debuff(); }
      if (def.weak) { enemy.weak += def.weak; sfx.debuff(); }
      if (def.burn) { enemy.burn += def.burn; sfx.burn(); }
    }
    if (def.block) {
      c.block += def.block + c.dexterity;
      this.floater(300, 380, `+${def.block + c.dexterity} Block`, '#9fd8e8', 26);
      sfx.block();
    }
    if (def.str) { c.strength += def.str; sfx.buff(); }
    if (def.dex) { c.dexterity += def.dex; sfx.buff(); }
    if (def.energy) c.energy += def.energy;
    if (def.heal) this.heal(def.heal);
    if (def.draw) this.drawCards(def.draw);
    switch (def.special) {
      case 'kindling':
        if (target && target.burn > 0) this.drawCards(1);
        break;
      case 'parry': c.reflect += 4; break;
      case 'scavenge': this.gainGold(12); break;
      case 'scavenge2': this.gainGold(20); break;
      case 'smolder': c.turnPowers.push({ kind: 'smolder', amount: 2 }); break;
      case 'smolder2': c.turnPowers.push({ kind: 'smolder', amount: 3 }); break;
      case 'grand': c.turnPowers.push({ kind: 'grand', amount: 1 }); break;
      case 'livingflame': c.turnPowers.push({ kind: 'livingflame', amount: 1 }); break;
      case 'livingflame2': c.turnPowers.push({ kind: 'livingflame', amount: 2 }); break;
      case 'aegisdawn': c.keepBlock = true; break;
      default: break;
    }
    if (def.type === 'power') {
      c.powersPlayed++;
      this.say(`${cardName(instance)} takes hold.`);
    }
  }

  heal(amount) {
    const before = this.run.hp;
    this.run.hp = Math.min(this.run.maxHp, this.run.hp + amount);
    const gained = this.run.hp - before;
    if (gained > 0) {
      this.floater(300, 400, `+${gained} HP`, '#9fe8a8', 28);
      sfx.heal();
    }
    return gained;
  }

  gainGold(amount) {
    this.run.gold += amount;
    this.run.stats.goldEarned += amount;
    sfx.gold();
  }

  useTonic(index, targetIndex = -1) {
    const c = this.combat;
    const id = this.run.tonics[index];
    if (!id) return false;
    if (id !== 'healing_tonic' && (!c || c.phase !== 'player')) {
      this.say('Tonics are for battle — except the healing one.');
      return false;
    }
    this.run.tonics.splice(index, 1);
    sfx.buff();
    switch (id) {
      case 'healing_tonic': this.heal(14); break;
      case 'surge_tonic': c.energy += 2; break;
      case 'iron_tonic': c.block += 12; break;
      case 'might_tonic': c.strength += 2; break;
      case 'swift_tonic': this.drawCards(3); break;
      case 'firebomb':
        c.enemies.filter((e) => e.hp > 0)
          .forEach((e) => this.damageEnemy(e, 14, { raw: true }));
        break;
      default: break;
    }
    this.say(`Used a tonic.`);
    if (c) this.checkCombatEnd();
    return true;
  }

  endTurn() {
    const c = this.combat;
    if (!c || c.phase !== 'player') return false;
    c.phase = 'enemy';
    c.selected = -1;
    c.discard.push(...c.hand);
    c.hand = [];
    sfx.endTurn();
    // Burn ticks on enemies before they act.
    for (const enemy of c.enemies) {
      if (enemy.hp > 0 && enemy.burn > 0) {
        this.say(`${enemy.name} burns for ${enemy.burn}.`);
        this.damageEnemy(enemy, enemy.burn, { raw: true });
        enemy.burn = Math.max(0, enemy.burn - 1);
      }
    }
    if (this.checkCombatEnd()) return true;
    const acting = c.enemies.filter((e) => e.hp > 0);
    let i = 0;
    const step = () => {
      if (this.screen !== 'combat' || !this.combat) return;
      if (i >= acting.length) {
        // Statuses decay, then the player's turn begins.
        if (c.vulnerable > 0) c.vulnerable--;
        if (c.weak > 0) c.weak--;
        for (const e of c.enemies) {
          if (e.vulnerable > 0) e.vulnerable--;
          if (e.weak > 0) e.weak--;
          e.block = 0;
        }
        this.beginPlayerTurn();
        return;
      }
      const enemy = acting[i++];
      if (enemy.hp > 0) this.enemyAct(enemy);
      if (this.screen !== 'combat') return;
      if (this.checkCombatEnd()) return;
      setTimeout(step, 520);
    };
    setTimeout(step, 420);
    return true;
  }

  enemyAct(enemy) {
    const c = this.combat;
    const move = this.enemyMove(enemy);
    enemy.moveIndex++;
    enemy.lunge = 1;
    const strength = enemy.strength;
    const weakened = enemy.weak > 0;
    const atk = (base) => {
      let dmg = base + strength;
      if (weakened) dmg = Math.floor(dmg * 0.75);
      return Math.max(0, dmg);
    };
    switch (move.kind) {
      case 'attack':
      case 'charge': {
        const hits = move.hits || 1;
        for (let h = 0; h < hits; h++) this.hurtPlayer(atk(move.dmg), enemy);
        this.say(`${enemy.name} hits for ${atk(move.dmg)}${hits > 1 ? ` x${hits}` : ''}.`);
        break;
      }
      case 'mixed':
        this.hurtPlayer(atk(move.dmg), enemy);
        if (move.weak) c.weak += move.weak;
        if (move.vuln) c.vulnerable += move.vuln;
        this.say(`${enemy.name} strikes and hexes you.`);
        sfx.debuff();
        break;
      case 'guard':
        enemy.block += move.block;
        this.say(`${enemy.name} guards (${move.block} Block).`);
        sfx.block();
        break;
      case 'buff':
        enemy.strength += move.str;
        this.say(`${enemy.name} grows stronger (+${move.str} Strength).`);
        sfx.buff();
        break;
      case 'hex':
        if (move.weak) c.weak += move.weak;
        if (move.vuln) c.vulnerable += move.vuln;
        this.say(`${enemy.name} hexes you.`);
        sfx.debuff();
        break;
      case 'summon': {
        const alive = c.enemies.filter((e) => e.hp > 0).length;
        if (alive < 3) {
          const minion = this.spawnEnemy(this.rng.pick(['ink_imp', 'gloom_bat']),
            this.run.floor, 'battle', c.enemies.length);
          c.enemies.push(minion);
          this.say(`${enemy.name} tears a ${minion.name} from the page!`);
        } else {
          enemy.strength += 2;
          this.say(`${enemy.name} feeds on the dark (+2 Strength).`);
        }
        sfx.debuff();
        break;
      }
      default: break;
    }
  }

  checkCombatEnd() {
    const c = this.combat;
    if (!c || c.phase === 'done') return false;
    if (this.run.hp <= 0) return true;
    if (c.enemies.every((e) => e.hp <= 0)) {
      c.phase = 'done';
      this.combatWon();
      return true;
    }
    return false;
  }

  combatWon() {
    const kind = this.combat.kind;
    if (this.hasRelic('warm_coat')) this.heal(4);
    if (kind === 'boss') {
      this.screen = 'victory';
      sfx.victory();
      this.say('Dawn breaks over the atlas. The road is yours.');
      return;
    }
    let gold = kind === 'elite' ? this.rng.int(38, 55) : this.rng.int(14, 28);
    if (this.hasRelic('golden_inkpot')) gold = Math.round(gold * 1.25);
    this.gainGold(gold);
    const tonic = this.run.tonics.length < this.tonicSlots() && this.rng.chance(0.4)
      ? this.rng.pick(TONICS).id : null;
    if (tonic) this.run.tonics.push(tonic);
    this.reward = {
      kind,
      gold,
      tonic,
      cards: rewardPool(this.rng, this.run.floor),
      relic: kind === 'elite' ? this.randomRelic() : null,
      picked: false,
    };
    if (this.reward.relic) this.gainRelic(this.reward.relic);
    this.screen = 'reward';
    sfx.gold();
    this.say('Victory! Choose a card for your deck.');
  }

  gameOver() {
    this.screen = 'over';
    sfx.defeat();
    this.say('The atlas closes on an unfinished road.');
  }

  // ---------------------------------------------------------------- rewards
  randomRelic() {
    const owned = new Set(this.run.relics);
    const options = RELICS.filter((r) => !owned.has(r.id));
    return options.length ? this.rng.pick(options).id : null;
  }

  gainRelic(id) {
    if (!id || this.hasRelic(id)) return;
    this.run.relics.push(id);
    if (id === 'heart_of_coals') {
      this.run.maxHp = Math.max(20, this.run.maxHp - 8);
      this.run.hp = Math.min(this.run.hp, this.run.maxHp);
    }
    const def = RELICS.find((r) => r.id === id);
    this.say(`Relic gained: ${def.name}.`);
    sfx.buff();
  }

  pickReward(index) {
    if (this.screen !== 'reward' || !this.reward || this.reward.picked) return false;
    const id = this.reward.cards[index];
    if (!id) return false;
    this.run.deck.push(makeCard(id));
    this.reward.picked = true;
    this.say(`${CARD_BY_ID[id].name} added to your deck (${this.run.deck.length} cards).`);
    sfx.cardPick();
    return true;
  }

  skipReward() {
    if (this.screen !== 'reward') return false;
    this.reward.picked = true;
    this.say('You leave the pages where they lie.');
    return true;
  }

  // ------------------------------------------------------------------- shop
  openShop() {
    const discount = this.hasRelic('merchant_seal') ? 0.8 : 1;
    const price = (base) => Math.max(1, Math.round(base * discount));
    const cardPrice = (id) => {
      const rarity = CARD_BY_ID[id].rarity;
      return price(rarity === 'rare' ? 150 : rarity === 'uncommon' ? 82 : 48);
    };
    const cards = rewardPool(this.rng, this.run.floor)
      .concat(rewardPool(this.rng, this.run.floor).slice(0, 2));
    this.shop = {
      cards: cards.map((id) => ({ id, price: cardPrice(id), sold: false })),
      relic: (() => { const id = this.randomRelic(); return id ? { id, price: price(165), sold: false } : null; })(),
      tonic: { id: this.rng.pick(TONICS).id, price: price(52), sold: false },
      removalPrice: price(TUNING.removalBasePrice + this.run.removals * 25),
      removalUsed: false,
    };
    this.screen = 'shop';
    this.say('A lantern-lit stall. Everything has a price.');
  }

  buyShopCard(index) {
    const item = this.shop && this.shop.cards[index];
    if (!item || item.sold || this.run.gold < item.price) { sfx.error(); return false; }
    this.run.gold -= item.price;
    item.sold = true;
    this.run.deck.push(makeCard(item.id));
    this.say(`Bought ${CARD_BY_ID[item.id].name}.`);
    sfx.gold();
    return true;
  }

  buyShopRelic() {
    const item = this.shop && this.shop.relic;
    if (!item || item.sold || this.run.gold < item.price) { sfx.error(); return false; }
    this.run.gold -= item.price;
    item.sold = true;
    this.gainRelic(item.id);
    return true;
  }

  buyShopTonic() {
    const item = this.shop && this.shop.tonic;
    if (!item || item.sold || this.run.gold < item.price
      || this.run.tonics.length >= this.tonicSlots()) { sfx.error(); return false; }
    this.run.gold -= item.price;
    item.sold = true;
    this.run.tonics.push(item.id);
    sfx.gold();
    return true;
  }

  // -------------------------------------------------------------- rest etc.
  restHeal() {
    const amount = Math.ceil(this.run.maxHp * TUNING.restHealFrac)
      + (this.hasRelic('candle_stub') ? 12 : 0);
    this.heal(amount);
    this.say(`You rest by the lantern and heal ${amount} HP.`);
    this.backToMap();
  }

  upgradeCard(uid) {
    const card = this.run.deck.find((c) => c.uid === uid);
    if (!card || card.up) return false;
    card.up = true;
    this.say(`${cardName(card)} — the page is rebound, stronger.`);
    sfx.buff();
    return true;
  }

  removeCard(uid) {
    const idx = this.run.deck.findIndex((c) => c.uid === uid);
    if (idx < 0 || this.run.deck.length <= 5) return false;
    const [gone] = this.run.deck.splice(idx, 1);
    this.say(`${cardName(gone)} removed from your deck.`);
    sfx.cardPick();
    return true;
  }

  openTreasure() {
    const relic = this.randomRelic();
    const gold = this.rng.int(30, 60);
    this.gainGold(gold);
    if (relic) this.gainRelic(relic);
    this.reward = { kind: 'treasure', gold, relic, cards: [], tonic: null, picked: true };
    this.screen = 'treasure';
    this.say('A cedar chest, warm to the touch.');
  }

  chooseEvent(index) {
    if (this.screen !== 'event' || !this.event || this.event.resolved) return false;
    const choice = this.event.def.choices[index];
    if (!choice) return false;
    if (choice.cost && this.run.gold < choice.cost) {
      this.say(`You need ${choice.cost} gold for that.`);
      sfx.error();
      return false;
    }
    if (choice.cost) this.run.gold -= choice.cost;
    const r = this.run;
    let result = '';
    switch (choice.effect) {
      case 'rare_card': {
        const id = this.rng.pick(CARDS.filter((c) => c.rarity === 'rare')).id;
        r.deck.push(makeCard(id));
        result = `${CARD_BY_ID[id].name} joins your deck.`;
        break;
      }
      case 'wade': r.hp = Math.max(1, r.hp - 8); this.gainGold(90); result = 'Cold, bitten, and 90 gold richer.'; break;
      case 'offer_gold': this.heal(22); result = 'The coals flare. Your wounds close.'; break;
      case 'offer_memory': {
        const card = this.rng.pick(r.deck);
        this.removeCard(card.uid);
        const relic = this.randomRelic();
        if (relic) this.gainRelic(relic);
        result = 'A memory for a relic. A fair trade, the coals think.';
        break;
      }
      case 'warm': this.heal(6); result = 'Warm hands, steadier heart.'; break;
      case 'rebind': {
        const options = r.deck.filter((c) => !c.up);
        if (options.length) this.upgradeCard(this.rng.pick(options).uid);
        result = 'The binder hums. A page comes back stronger.';
        break;
      }
      case 'tear': {
        const starters = r.deck.filter((c) => CARD_BY_ID[c.id].rarity === 'starter');
        if (starters.length) this.removeCard(this.rng.pick(starters).uid);
        result = 'One starter page fewer. The deck breathes.';
        break;
      }
      case 'trade_reflection': {
        r.maxHp = Math.max(20, r.maxHp - 6);
        r.hp = Math.min(r.hp, r.maxHp);
        for (let i = 0; i < 2; i++) {
          const id = this.rng.pick(CARDS.filter((c) => c.rarity === 'uncommon')).id;
          r.deck.push(makeCard(id));
        }
        result = 'Your reflection keeps the change. Two new cards are yours.';
        break;
      }
      case 'drink': this.heal(14); r.gold = Math.max(0, r.gold - 30); result = 'Sweet water. Your purse feels lighter.'; break;
      case 'break_pool': this.gainGold(45); result = 'Coins glitter under the ripples.'; break;
      case 'take_pack': {
        const relic = this.randomRelic();
        if (relic) this.gainRelic(relic);
        if (r.tonics.length < this.tonicSlots()) r.tonics.push(this.rng.pick(TONICS).id);
        result = 'Her pack is heavy with useful things.';
        break;
      }
      case 'finish_road': {
        r.hp = Math.max(1, r.hp - 6);
        const options = this.rng.shuffle(r.deck.filter((c) => !c.up));
        options.slice(0, 2).forEach((c) => this.upgradeCard(c.uid));
        result = 'The road is finished. Two pages shine.';
        break;
      }
      case 'bury': this.heal(10); this.gainGold(30); result = 'A small cairn, a quieter heart.'; break;
      case 'free_taste': {
        r.hp = Math.max(1, r.hp - 5);
        for (let i = 0; i < 2 && r.tonics.length < this.tonicSlots(); i++) {
          r.tonics.push(this.rng.pick(TONICS).id);
        }
        result = 'It tastes of dusk and pepper. Tonics acquired.';
        break;
      }
      case 'buy_crate': {
        r.maxHp += 8; this.heal(8);
        while (r.tonics.length < this.tonicSlots()) r.tonics.push(this.rng.pick(TONICS).id);
        result = 'A crate of dusk-water, and a hardier heart.';
        break;
      }
      default: result = 'You move on.';
    }
    this.event.resolved = result;
    this.say(result);
    sfx.click();
    return true;
  }

  // ------------------------------------------------------------ fx helpers
  floater(x, y, text, color, size = 28) {
    this.floaters.push({ x, y, text, color, size, born: performance.now(), life: 1100 });
  }

  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 170;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0.5 + Math.random() * 0.6,
        born: performance.now(),
        color,
        r: 2 + Math.random() * 3.5,
      });
    }
  }

  tickFx(now, dt) {
    this.floaters = this.floaters.filter((f) => now - f.born < f.life);
    this.particles = this.particles.filter((p) => (now - p.born) / 1000 < p.life);
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 26);
    if (this.combat) {
      for (const e of this.combat.enemies) {
        if (e.flash > 0) e.flash = Math.max(0, e.flash - dt * 3.2);
        if (e.shakeX > 0) e.shakeX = Math.max(0, e.shakeX - dt * 30);
        if (e.lunge > 0) e.lunge = Math.max(0, e.lunge - dt * 2.4);
      }
    }
  }
}

export { clamp };
