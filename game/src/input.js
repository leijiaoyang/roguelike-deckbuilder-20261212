// input.js — mouse and keyboard, routed to the same Game methods the
// buttons, keys and playtests all share.
import { cardDef } from './cards.js';
import { ensureAudio, setMuted, isMuted, sfx, startAmbient } from './audio.js';

export function attachInput(game, canvas) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };
  canvas.addEventListener('mousemove', (event) => {
    game.mouse = toGame(event);
  });
  canvas.addEventListener('mousedown', (event) => {
    ensureAudio();
    startAmbient();
    game.mouse = toGame(event);
    handleClick(game, game.mouse.x, game.mouse.y);
  });
  window.addEventListener('keydown', (event) => {
    ensureAudio();
    startAmbient();
    handleKey(game, event);
  });
}

export function handleClick(game, x, y) {
  // Topmost hit region wins (later registrations draw on top).
  for (let i = game.hits.length - 1; i >= 0; i--) {
    const hit = game.hits[i];
    if (x >= hit.x && x <= hit.x + hit.w && y >= hit.y && y <= hit.y + hit.h) {
      dispatch(game, hit.action, hit.data);
      return true;
    }
  }
  // Clicking empty space cancels a selected card.
  if (game.combat) game.combat.selected = -1;
  return false;
}

export function dispatch(game, action, data) {
  switch (action) {
    case 'start': game.startRun(); break;
    case 'newseed':
      game.seed = Math.floor(Math.random() * 900000) + 1000;
      game.newRun();
      game.screen = 'title';
      game.say(`New seed ${game.seed}.`);
      sfx.click();
      break;
    case 'newrun':
      game.seed = Math.floor(Math.random() * 900000) + 1000;
      game.startRun();
      break;
    case 'help': game.overlay = 'help'; sfx.click(); break;
    case 'deck': game.overlay = game.overlay === 'deck' ? null : 'deck'; sfx.click(); break;
    case 'closeoverlay': game.overlay = null; sfx.click(); break;
    case 'mute': setMuted(!isMuted()); game.say(isMuted() ? 'Sound off.' : 'Sound on.'); break;
    case 'node': game.chooseNode(data); break;
    case 'card': selectOrPlay(game, data); break;
    case 'enemy': playOnEnemy(game, data); break;
    case 'endturn': game.endTurn(); break;
    case 'tonic': game.useTonic(data); break;
    case 'reward': game.pickReward(data); break;
    case 'skipreward': game.skipReward(); break;
    case 'continue': game.backToMap(); break;
    case 'shopcard': game.buyShopCard(data); break;
    case 'shoprelic': game.buyShopRelic(); break;
    case 'shoptonic': game.buyShopTonic(); break;
    case 'shopremove': {
      const shop = game.shop;
      if (shop && !shop.removalUsed && game.run.gold >= shop.removalPrice) {
        game.overlay = 'remove';
        game.removeContext = 'shop';
      } else sfx.error();
      break;
    }
    case 'restheal': game.restHeal(); break;
    case 'restupgrade': game.overlay = 'upgrade'; sfx.click(); break;
    case 'pickupgrade':
      if (game.upgradeCard(data)) {
        game.overlay = null;
        if (game.screen === 'rest') game.backToMap();
      }
      break;
    case 'pickremove': {
      if (game.removeContext === 'shop' && game.shop) {
        if (game.removeCard(data)) {
          game.run.gold -= game.shop.removalPrice;
          game.shop.removalUsed = true;
          game.run.removals++;
        }
      } else {
        game.removeCard(data);
      }
      game.overlay = null;
      game.removeContext = null;
      break;
    }
    case 'event': game.chooseEvent(data); break;
    default: break;
  }
}

// Clicking a card: single-target cards arm targeting, others play at once.
// Clicking the armed card again also plays it on the first living enemy.
export function selectOrPlay(game, index) {
  const c = game.combat;
  if (!c || c.phase !== 'player') return;
  const instance = c.hand[index];
  if (!instance) return;
  const def = cardDef(instance);
  if (def.cost > c.energy) {
    game.say(`Not enough Energy — ${def.name} costs ${def.cost}.`);
    sfx.error();
    return;
  }
  if (def.target === 'enemy' && c.selected !== index) {
    c.selected = index;
    sfx.cardPick();
    return;
  }
  game.playCard(index);
}

export function playOnEnemy(game, enemyIndex) {
  const c = game.combat;
  if (!c || c.phase !== 'player' || c.selected < 0) return;
  game.playCard(c.selected, enemyIndex);
}

export function handleKey(game, event) {
  const key = event.key;
  if (key === 'Escape') {
    if (game.overlay) game.overlay = null;
    else if (game.combat) game.combat.selected = -1;
    return;
  }
  if (key === 'm' || key === 'M') { dispatch(game, 'mute'); return; }
  if (key === 'h' || key === 'H') {
    game.overlay = game.overlay === 'help' ? null : 'help';
    return;
  }
  if (key === 'd' || key === 'D') {
    game.overlay = game.overlay === 'deck' ? null : 'deck';
    return;
  }
  if (game.overlay) return;
  if (game.screen === 'title') {
    if (key === 'Enter' || key === ' ') { event.preventDefault(); game.startRun(); }
    if (key === 'n' || key === 'N') dispatch(game, 'newseed');
    return;
  }
  if (game.screen === 'over' || game.screen === 'victory') {
    if (key === 'Enter') dispatch(game, 'newrun');
    return;
  }
  if (game.screen === 'map') {
    const n = parseInt(key, 10);
    const reachable = game.reachable();
    if (n >= 1 && n <= reachable.length) game.chooseNode(reachable[n - 1]);
    return;
  }
  if (game.screen === 'combat') {
    if (key === ' ' || key === 'Enter') {
      event.preventDefault();
      game.endTurn();
      return;
    }
    const n = parseInt(key, 10);
    if (n >= 1 && n <= 9) selectOrPlay(game, n - 1);
  }
}
