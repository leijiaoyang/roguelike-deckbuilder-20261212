// screens.js — title, atlas map, reward, shop, rest, event and end screens.
// Combat itself lives in render.js; both share ui.js helpers and register
// hit regions that input.js dispatches.
import { W, H, PAL, NODE_META } from './config.js';
import { CARD_BY_ID, RELIC_BY_ID, TONIC_BY_ID, cardName } from './cards.js';
import { nodeById } from './mapgen.js';
import { drawBackdrop, drawPlayer, drawEnemyBody, drawRelicGlyph } from './art.js';
import { FONT, panel, text, paragraph, button, bar, chip, drawCard, roundRect } from './ui.js';
import { isMuted } from './audio.js';

// --------------------------------------------------------------- top bar
export function drawTopBar(game, ctx) {
  const r = game.run;
  panel(ctx, 14, 12, W - 28, 54, { r: 12, fill: 'rgba(24,17,12,0.9)' });
  // HP heart + bar
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(46, 52);
  ctx.quadraticCurveTo(22, 34, 32, 24);
  ctx.quadraticCurveTo(40, 16, 46, 26);
  ctx.quadraticCurveTo(52, 16, 60, 24);
  ctx.quadraticCurveTo(70, 34, 46, 52);
  ctx.fill();
  text(ctx, `${r.hp} / ${r.maxHp} HP`, 78, 40, { font: FONT.bold(19), baseline: 'middle', shadow: true });
  bar(ctx, 78, 50, 130, 9, r.hp / r.maxHp, '#e4572e');
  // Gold
  ctx.fillStyle = PAL.gold;
  ctx.beginPath(); ctx.arc(244, 39, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#9a7414'; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, '$', 244, 40, { font: FONT.bold(15), color: '#5d430a', align: 'center', baseline: 'middle' });
  text(ctx, `${r.gold} gold`, 264, 40, { font: FONT.bold(18), baseline: 'middle', shadow: true });
  // Floor
  text(ctx, r.floor > 0 ? `Floor ${r.floor} / 15` : 'The Gloaming Atlas', 420, 40, {
    font: FONT.bold(18), color: PAL.paper, baseline: 'middle', shadow: true,
  });
  // Relics with hover tooltips
  let rx = 580;
  let tooltip = null;
  for (const id of r.relics) {
    const def = RELIC_BY_ID[id];
    drawRelicGlyph(ctx, def.glyph, rx, 39, 17);
    if (Math.hypot(game.mouse.x - rx, game.mouse.y - 39) < 19) {
      tooltip = `${def.name} — ${def.desc}`;
    }
    rx += 42;
  }
  // Tonics (clickable in combat)
  let tx = 1010;
  r.tonics.forEach((id, i) => {
    const def = TONIC_BY_ID[id];
    drawTonic(ctx, tx, 39, def.color);
    if (Math.hypot(game.mouse.x - tx, game.mouse.y - 39) < 18) {
      tooltip = `${def.name} — ${def.desc} (click to use)`;
    }
    game.hits.push({ x: tx - 16, y: 20, w: 32, h: 40, action: 'tonic', data: i });
    tx += 40;
  });
  for (let i = r.tonics.length; i < game.tonicSlots(); i++) {
    ctx.strokeStyle = 'rgba(184,168,136,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(tx, 42, 11, 0, Math.PI * 2); ctx.stroke();
    tx += 40;
  }
  button(game, ctx, 1146, 20, 52, 38, `Deck ${r.deck.length}`, 'deck', { fontSize: 13 });
  button(game, ctx, 1204, 20, 52, 38, isMuted() ? 'Muted' : 'Sound', 'mute', { fontSize: 13 });
  if (tooltip) {
    ctx.font = FONT.body(14.5);
    const w = Math.min(560, ctx.measureText(tooltip).width + 28);
    const x = Math.min(game.mouse.x + 14, W - w - 16);
    panel(ctx, x, 74, w, 40, { r: 9 });
    text(ctx, tooltip, x + 14, 95, { font: FONT.body(14.5), baseline: 'middle' });
  }
}

export function drawTonic(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y + 5, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 4, y - 14, 8, 10);
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(x - 5, y - 17, 10, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.arc(x - 4, y + 1, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(29,21,14,0.7)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(x, y + 5, 12, 0, Math.PI * 2); ctx.stroke();
}

export function drawMessage(game, ctx) {
  if (!game.message || performance.now() > game.messageUntil) return;
  ctx.font = FONT.bold(17);
  const w = Math.min(880, ctx.measureText(game.message).width + 44);
  panel(ctx, W / 2 - w / 2, 76, w, 40, { r: 20, fill: 'rgba(43,32,22,0.92)' });
  text(ctx, game.message, W / 2, 97, {
    font: FONT.bold(17), color: PAL.paper, align: 'center', baseline: 'middle',
  });
}

// ------------------------------------------------------------------ title
export function drawTitle(game, ctx, time) {
  drawBackdrop(ctx, time);
  // Hero vignette: cartographer left, shadow-beasts right.
  drawPlayer(ctx, 300, 560, time, { block: 0 });
  const demo = (art, tint, scale, uid) => ({
    art, tint, scale, uid, flash: 0, shakeX: 0, lunge: 0,
  });
  drawEnemyBody(ctx, demo('ogre', '#7d4a2d', 1.25, 91), 960, 560, time);
  drawEnemyBody(ctx, demo('imp', '#5b4382', 0.95, 92), 1100, 565, time);
  drawEnemyBody(ctx, demo('bat', '#3d3654', 0.9, 93), 845, 470, time);
  panel(ctx, 290, 66, 700, 252, { r: 20, fill: 'rgba(24,17,12,0.82)' });
  text(ctx, 'EMBERBOUND', W / 2, 142, {
    font: FONT.title(72), color: PAL.emberHot, align: 'center', shadow: true,
  });
  text(ctx, 'A T L A S', W / 2, 204, {
    font: FONT.title(56), color: PAL.paper, align: 'center', shadow: true,
  });
  text(ctx, 'A roguelike deckbuilder — chart the Gloaming, burn the dark', W / 2, 242, {
    font: FONT.body(17.5), color: PAL.muted, align: 'center',
  });
  text(ctx, '15 floors · branching map · 38 cards · relics · tonics · one Hollow Cartographer', W / 2, 272, {
    font: FONT.bold(15), color: PAL.teal, align: 'center',
  });
  // Fanned starter cards.
  const fan = ['kindle_cut', 'lantern_flare', 'paper_aegis'];
  fan.forEach((id, i) => {
    drawCard(ctx, { id, up: i === 1 }, 470 + i * 128, 348, 148, 206, {
      angle: (i - 1) * 0.1, glow: i === 1,
    });
  });
  button(game, ctx, W / 2 - 170, 592, 340, 62, 'Begin the Run  (Enter)', 'start', { primary: true, fontSize: 22 });
  button(game, ctx, W / 2 - 170, 666, 164, 46, 'How to Play (H)', 'help', { fontSize: 15 });
  button(game, ctx, W / 2 + 6, 666, 164, 46, 'New Seed (N)', 'newseed', { fontSize: 15 });
  text(ctx, `Seed ${game.seed} — same seed, same atlas. Click cards, then click a target. Keys 1-9 play cards, Space ends the turn.`,
    W / 2, 748, { font: FONT.body(15), color: PAL.muted, align: 'center', shadow: true });
}

// -------------------------------------------------------------------- map
export function drawMap(game, ctx, time) {
  drawBackdrop(ctx, time, 'map');
  drawTopBar(game, ctx);
  const r = game.run;
  const reachable = new Set(game.reachable());
  // Legend / run summary (left).
  panel(ctx, 24, 92, 300, 660, { r: 16 });
  text(ctx, 'THE ATLAS', 174, 132, { font: FONT.title(30), color: PAL.emberHot, align: 'center' });
  text(ctx, r.floor === 0 ? 'Choose your first room' : `Floor ${r.floor} cleared — choose ahead`,
    174, 160, { font: FONT.body(15.5), color: PAL.muted, align: 'center' });
  let ly = 196;
  for (const [type, meta] of Object.entries(NODE_META)) {
    drawNodeGlyph(ctx, 66, ly, type, 17, false);
    text(ctx, meta.label, 98, ly + 1, { font: FONT.bold(16), baseline: 'middle' });
    const blurb = {
      battle: 'fight, earn gold + a card', elite: 'hard fight, win a relic',
      rest: 'heal or upgrade a card', shop: 'buy cards, relics, tonics',
      event: 'a strange choice', treasure: 'free relic and gold',
      boss: 'the Hollow Cartographer',
    }[type];
    text(ctx, blurb, 98, ly + 21, { font: FONT.body(13), color: PAL.muted });
    ly += 52;
  }
  text(ctx, `Deck: ${r.deck.length} cards`, 48, ly + 16, { font: FONT.bold(16) });
  text(ctx, `Relics: ${r.relics.length}   Score: ${game.score()}`, 48, ly + 42, { font: FONT.body(15), color: PAL.muted });
  text(ctx, 'Glowing rooms are reachable.', 48, ly + 74, { font: FONT.body(14), color: PAL.teal });
  // Map parchment.
  panel(ctx, 348, 92, 584, 660, { r: 16, fill: 'rgba(232,213,171,0.94)', edge: '#8a6d3b' });
  text(ctx, 'Road to the Hollow Cartographer', 640, 126, {
    font: FONT.title(21), color: '#4a3520', align: 'center',
  });
  const map = r.map;
  // Edges first.
  for (const row of map.rows) {
    for (const node of row) {
      for (const nextId of node.next) {
        const next = nodeById(map, nextId);
        const isRoad = node.id === r.currentNode && reachable.has(nextId);
        const walked = node.visited && next.visited;
        ctx.strokeStyle = isRoad ? '#e4572e' : walked ? '#7a5410' : 'rgba(122,84,16,0.38)';
        ctx.lineWidth = isRoad ? 4.4 : walked ? 3.4 : 2.2;
        ctx.setLineDash(isRoad || walked ? [] : [5, 6]);
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.quadraticCurveTo((node.x + next.x) / 2, (node.y + next.y) / 2 - 8, next.x, next.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
  let hoverNode = null;
  for (const row of map.rows) {
    for (const node of row) {
      const isReach = reachable.has(node.id);
      const isCurrent = node.id === r.currentNode;
      const pulse = isReach ? 1 + Math.sin(time / 260) * 0.09 : 1;
      const radius = (node.type === 'boss' ? 23 : 16.5) * pulse;
      if (isReach) {
        ctx.fillStyle = 'rgba(255,154,60,0.35)';
        ctx.beginPath(); ctx.arc(node.x, node.y, radius + 11, 0, Math.PI * 2); ctx.fill();
      }
      drawNodeGlyph(ctx, node.x, node.y, node.type, radius, node.visited && !isCurrent);
      if (isCurrent) {
        ctx.strokeStyle = '#2e5d63'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(node.x, node.y, radius + 6, 0, Math.PI * 2); ctx.stroke();
        text(ctx, 'YOU', node.x, node.y - radius - 14, {
          font: FONT.bold(13), color: '#2e5d63', align: 'center',
        });
      }
      if (node.type === 'boss') {
        text(ctx, 'BOSS', node.x, node.y + radius + 20, {
          font: FONT.bold(15), color: '#8e3324', align: 'center',
        });
      }
      if (Math.hypot(game.mouse.x - node.x, game.mouse.y - node.y) < radius + 6) hoverNode = node;
      if (isReach) {
        game.hits.push({
          x: node.x - radius - 4, y: node.y - radius - 4,
          w: radius * 2 + 8, h: radius * 2 + 8,
          action: 'node', data: node.id,
        });
      }
    }
  }
  // Right panel: hovered room + deck summary.
  panel(ctx, 956, 92, 300, 660, { r: 16 });
  const focus = hoverNode || (r.currentNode ? nodeById(map, r.currentNode) : null);
  text(ctx, focus ? NODE_META[focus.type].label.toUpperCase() : 'THE ROAD AHEAD', 1106, 132, {
    font: FONT.title(23), color: PAL.emberHot, align: 'center',
  });
  const focusText = focus ? {
    battle: 'Shadow-beasts guard this page. Win gold and choose 1 of 3 cards.',
    elite: 'A named terror. Harder fight, but victory grants a relic.',
    rest: 'Heal 30% of max HP, or upgrade a card in your deck.',
    shop: 'Spend gold on cards, a relic, a tonic, or removing a card.',
    event: 'Something strange waits. Choices have teeth.',
    treasure: 'A cedar chest: a relic and gold, no fight.',
    boss: 'The Hollow Cartographer. End the run — or be erased.',
  }[focus.type] : 'Pick a glowing room. Every road ends at the boss on floor 15.';
  paragraph(ctx, focusText, 984, 168, 244, { font: FONT.body(15.5), lineHeight: 23, color: PAL.paper });
  if (focus) {
    text(ctx, `Floor ${focus.floor + 1} of 15`, 984, 258, { font: FONT.bold(15), color: PAL.teal });
    if (reachable.has(focus.id)) {
      text(ctx, 'Click to enter this room.', 984, 284, { font: FONT.bold(15), color: PAL.emberHot });
    }
  }
  text(ctx, 'YOUR DECK', 984, 336, { font: FONT.bold(15), color: PAL.muted });
  const counts = {};
  for (const card of r.deck) counts[cardName(card)] = (counts[cardName(card)] || 0) + 1;
  const lines = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 11);
  lines.forEach(([name, n], i) => {
    text(ctx, `${n}x ${name}`, 984, 364 + i * 24, { font: FONT.body(14.5), color: PAL.paper });
  });
  button(game, ctx, 984, 656, 244, 48, 'View Full Deck (D)', 'deck', { fontSize: 15 });
  drawMessage(game, ctx);
}

export function drawNodeGlyph(ctx, x, y, type, radius, dimmed) {
  const meta = NODE_META[type];
  ctx.save();
  if (dimmed) ctx.globalAlpha = 0.45;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#2b2016';
  ctx.fill();
  ctx.strokeStyle = meta.color;
  ctx.lineWidth = type === 'boss' ? 4.4 : 3.2;
  ctx.stroke();
  ctx.fillStyle = meta.color;
  ctx.strokeStyle = meta.color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const u = radius / 21;
  ctx.translate(x, y);
  ctx.scale(u, u);
  switch (type) {
    case 'battle':
      ctx.beginPath(); ctx.moveTo(-9, 9); ctx.lineTo(9, -9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9, 9); ctx.lineTo(-9, -9); ctx.stroke();
      break;
    case 'elite':
      ctx.beginPath();
      ctx.moveTo(0, -13); ctx.lineTo(4, -4); ctx.lineTo(13, -4); ctx.lineTo(6, 3);
      ctx.lineTo(8, 12); ctx.lineTo(0, 6); ctx.lineTo(-8, 12); ctx.lineTo(-6, 3);
      ctx.lineTo(-13, -4); ctx.lineTo(-4, -4);
      ctx.closePath(); ctx.fill();
      break;
    case 'rest':
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.quadraticCurveTo(9, -2, 6, 8);
      ctx.quadraticCurveTo(3, 13, -3, 11);
      ctx.quadraticCurveTo(-10, 6, -6, -4);
      ctx.quadraticCurveTo(-3, -9, 0, -13);
      ctx.fill();
      break;
    case 'shop':
      text(ctx, '$', 0, 1, { font: FONT.bold(22), color: meta.color, align: 'center', baseline: 'middle' });
      break;
    case 'event':
      text(ctx, '?', 0, 1, { font: FONT.bold(24), color: meta.color, align: 'center', baseline: 'middle' });
      break;
    case 'treasure':
      ctx.strokeRect(-11, -6, 22, 14);
      ctx.beginPath(); ctx.arc(0, -6, 11, Math.PI, 0); ctx.stroke();
      ctx.fillRect(-2.4, -3, 4.8, 7);
      break;
    case 'boss':
      ctx.beginPath(); ctx.arc(0, -2, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2b2016';
      ctx.beginPath(); ctx.arc(-4.4, -4, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(4.4, -4, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = meta.color;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(i * 7, -11); ctx.lineTo(i * 10, -19); ctx.stroke();
      }
      break;
    default: break;
  }
  ctx.restore();
}

// ----------------------------------------------------------------- reward
export function drawReward(game, ctx, time, treasure = false) {
  drawBackdrop(ctx, time);
  drawTopBar(game, ctx);
  const reward = game.reward;
  panel(ctx, 190, 96, 900, 620, { r: 18 });
  text(ctx, treasure ? 'TREASURE!' : reward.kind === 'elite' ? 'ELITE SLAIN!' : 'VICTORY!', W / 2, 158, {
    font: FONT.title(46), color: PAL.emberHot, align: 'center', shadow: true,
  });
  let line = `+${reward.gold} gold`;
  if (reward.tonic) line += `   ·   Tonic: ${TONIC_BY_ID[reward.tonic].name}`;
  if (reward.relic) line += `   ·   Relic: ${RELIC_BY_ID[reward.relic].name}`;
  text(ctx, line, W / 2, 196, { font: FONT.bold(19), color: PAL.gold, align: 'center' });
  if (reward.relic) {
    text(ctx, RELIC_BY_ID[reward.relic].desc, W / 2, 224, {
      font: FONT.body(15.5), color: PAL.muted, align: 'center',
    });
  }
  if (!treasure && reward.cards.length) {
    text(ctx, reward.picked ? 'Added to your deck.' : 'Choose 1 card to add to your deck:', W / 2, 262, {
      font: FONT.bold(19), color: PAL.paper, align: 'center',
    });
    reward.cards.forEach((id, i) => {
      const x = 300 + i * 240;
      const hover = game.mouse.x >= x && game.mouse.x <= x + 200
        && game.mouse.y >= 292 && game.mouse.y <= 570;
      drawCard(ctx, { id, up: false }, x, hover && !reward.picked ? 282 : 292, 200, 278, {
        glow: hover && !reward.picked, dim: reward.picked,
      });
      if (!reward.picked) {
        game.hits.push({ x, y: 282, w: 200, h: 288, action: 'reward', data: i });
      }
    });
    if (!reward.picked) {
      button(game, ctx, W / 2 - 110, 606, 220, 50, 'Skip — take none', 'skipreward', { fontSize: 16 });
    }
  } else {
    drawPlayer(ctx, W / 2 - 130, 520, time, {});
    const glyph = reward.relic ? RELIC_BY_ID[reward.relic].glyph : 'seal';
    drawRelicGlyph(ctx, glyph, W / 2 + 130, 420, 62);
    text(ctx, reward.relic ? RELIC_BY_ID[reward.relic].name : 'Gold and glory', W / 2 + 130, 516, {
      font: FONT.bold(20), color: PAL.paper, align: 'center',
    });
  }
  if (reward.picked) {
    button(game, ctx, W / 2 - 140, 624, 280, 56, 'Continue to the Map', 'continue', { primary: true, fontSize: 19 });
  }
  drawMessage(game, ctx);
}

// ------------------------------------------------------------------- shop
export function drawShop(game, ctx, time) {
  drawBackdrop(ctx, time);
  drawTopBar(game, ctx);
  const shop = game.shop;
  panel(ctx, 60, 92, 1160, 656, { r: 18 });
  text(ctx, 'THE LANTERN STALL', W / 2, 140, {
    font: FONT.title(38), color: PAL.emberHot, align: 'center', shadow: true,
  });
  text(ctx, `You have ${game.run.gold} gold. Prices include the dusk tax.`, W / 2, 170, {
    font: FONT.body(16), color: PAL.muted, align: 'center',
  });
  shop.cards.forEach((item, i) => {
    const x = 104 + i * 222;
    drawCard(ctx, { id: item.id, up: false }, x, 196, 196, 272, {
      dim: item.sold || game.run.gold < item.price,
    });
    if (item.sold) {
      text(ctx, 'SOLD', x + 98, 340, { font: FONT.title(34), color: PAL.flame, align: 'center', shadow: true });
    } else {
      button(game, ctx, x + 28, 482, 140, 44, `Buy · ${item.price}g`, 'shopcard', {
        data: i, disabled: game.run.gold < item.price, fontSize: 16,
      });
    }
  });
  // Relic, tonic and removal services along the bottom.
  const services = [
    {
      title: shop.relic ? `Relic: ${RELIC_BY_ID[shop.relic.id].name}` : 'Relic: sold out',
      desc: shop.relic ? RELIC_BY_ID[shop.relic.id].desc : 'The stall is bare.',
      price: shop.relic ? shop.relic.price : 0,
      sold: !shop.relic || shop.relic.sold,
      action: 'shoprelic',
      glyph: shop.relic ? RELIC_BY_ID[shop.relic.id].glyph : 'seal',
    },
    {
      title: `Tonic: ${TONIC_BY_ID[shop.tonic.id].name}`,
      desc: TONIC_BY_ID[shop.tonic.id].desc,
      price: shop.tonic.price,
      sold: shop.tonic.sold,
      action: 'shoptonic',
      tonicColor: TONIC_BY_ID[shop.tonic.id].color,
    },
    {
      title: 'Card Removal',
      desc: 'Tear one card out of your deck forever.',
      price: shop.removalPrice,
      sold: shop.removalUsed,
      action: 'shopremove',
      glyph: 'page',
    },
  ];
  services.forEach((svc, i) => {
    const x = 104 + i * 372;
    panel(ctx, x, 548, 348, 118, { r: 12, fill: 'rgba(43,32,22,0.9)' });
    if (svc.tonicColor) drawTonic(ctx, x + 42, 596, svc.tonicColor);
    else drawRelicGlyph(ctx, svc.glyph, x + 42, 600, 26);
    text(ctx, svc.title, x + 84, 584, { font: FONT.bold(16.5), color: PAL.paper });
    paragraph(ctx, svc.desc, x + 84, 606, 196, { font: FONT.body(13.5), lineHeight: 18, color: PAL.muted });
    if (svc.sold) {
      text(ctx, 'DONE', x + 292, 608, { font: FONT.bold(16), color: PAL.flame, align: 'center' });
    } else {
      button(game, ctx, x + 248, 576, 88, 46, `${svc.price}g`, svc.action, {
        disabled: game.run.gold < svc.price, fontSize: 16,
      });
    }
  });
  button(game, ctx, W - 252, 690, 192, 48, 'Leave Shop', 'continue', { primary: true, fontSize: 17 });
  drawMessage(game, ctx);
}

// ------------------------------------------------------------------- rest
export function drawRest(game, ctx, time) {
  drawBackdrop(ctx, time);
  drawTopBar(game, ctx);
  drawPlayer(ctx, 330, 590, time, {});
  // Campfire.
  const fx = 560, fy = 590;
  ctx.strokeStyle = '#5d4326'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx - 52, fy); ctx.lineTo(fx + 44, fy - 16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 52, fy); ctx.lineTo(fx - 44, fy - 16); ctx.stroke();
  const flick = Math.sin(time / 120) * 6;
  for (const [s, color] of [[1.5, '#e4572e'], [1.05, '#ff9a3c'], [0.62, '#ffc46b']]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 108 * s - flick);
    ctx.quadraticCurveTo(fx + 38 * s, fy - 40 * s, fx + 24 * s, fy - 8);
    ctx.quadraticCurveTo(fx, fy + 4, fx - 24 * s, fy - 8);
    ctx.quadraticCurveTo(fx - 38 * s, fy - 44 * s, fx, fy - 108 * s - flick);
    ctx.fill();
  }
  const glow = ctx.createRadialGradient(fx, fy - 50, 10, fx, fy - 50, 260);
  glow.addColorStop(0, 'rgba(255,170,80,0.4)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(fx, fy - 50, 260, 0, Math.PI * 2); ctx.fill();
  panel(ctx, 700, 150, 500, 470, { r: 18 });
  text(ctx, 'REST SITE', 950, 212, { font: FONT.title(40), color: PAL.moss, align: 'center', shadow: true });
  paragraph(ctx, 'A sheltered landing above the ink-sea. The lantern burns low and steady. Choose one:',
    748, 252, 404, { font: FONT.body(16.5), lineHeight: 25, color: PAL.paper });
  const healAmt = Math.ceil(game.run.maxHp * 0.3) + (game.hasRelic('candle_stub') ? 12 : 0);
  button(game, ctx, 760, 348, 380, 64, `Rest — heal ${healAmt} HP`, 'restheal', { primary: true, fontSize: 19 });
  text(ctx, `Now ${game.run.hp} / ${game.run.maxHp} HP`, 950, 438, {
    font: FONT.body(15), color: PAL.muted, align: 'center',
  });
  button(game, ctx, 760, 462, 380, 64, 'Hone — upgrade a card', 'restupgrade', { fontSize: 19 });
  text(ctx, 'Upgraded cards gain a + and stronger numbers.', 950, 552, {
    font: FONT.body(15), color: PAL.muted, align: 'center',
  });
  drawMessage(game, ctx);
}

// ------------------------------------------------------------------ event
export function drawEvent(game, ctx, time) {
  drawBackdrop(ctx, time);
  drawTopBar(game, ctx);
  const ev = game.event;
  panel(ctx, 290, 110, 700, 600, { r: 18, fill: 'rgba(232,213,171,0.96)', edge: '#8a6d3b' });
  text(ctx, '?', W / 2, 196, { font: FONT.title(64), color: '#5b4382', align: 'center' });
  text(ctx, ev.def.title, W / 2, 252, { font: FONT.title(36), color: '#3a2a18', align: 'center' });
  paragraph(ctx, ev.def.body, 370, 296, 540, {
    font: FONT.body(17), lineHeight: 26, color: '#4a3520',
  });
  if (ev.resolved) {
    paragraph(ctx, ev.resolved, 370, 440, 540, {
      font: FONT.bold(18), lineHeight: 27, color: '#2e5d63',
    });
    button(game, ctx, W / 2 - 150, 580, 300, 56, 'Continue to the Map', 'continue', { primary: true, fontSize: 18 });
  } else {
    ev.def.choices.forEach((choice, i) => {
      const y = 442 + i * 80;
      const afford = !choice.cost || game.run.gold >= choice.cost;
      button(game, ctx, 370, y, 540, 66, choice.label, 'event', {
        data: i, disabled: !afford, fontSize: 17,
      });
      text(ctx, choice.detail, W / 2, y + 52, {
        font: FONT.body(13.5), color: afford ? PAL.muted : '#6b6257', align: 'center',
      });
    });
  }
  drawMessage(game, ctx);
}

// ------------------------------------------------------------- end screens
export function drawEnd(game, ctx, time, victory) {
  drawBackdrop(ctx, time, victory ? 'dusk' : 'boss');
  if (victory) {
    drawPlayer(ctx, 330, 590, time, { block: 5 });
  } else {
    const demo = { art: 'boss', tint: '#2b2140', scale: 1.5, uid: 99, flash: 0, shakeX: 0, lunge: 0 };
    drawEnemyBody(ctx, demo, 950, 590, time);
  }
  panel(ctx, 360, 104, 560, 560, { r: 20 });
  text(ctx, victory ? 'DAWN BREAKS!' : 'THE ATLAS CLOSES', W / 2, 182, {
    font: FONT.title(victory ? 52 : 42), color: victory ? PAL.emberHot : '#ff7a5c',
    align: 'center', shadow: true,
  });
  paragraph(ctx, victory
    ? 'The Hollow Cartographer unravels into blank pages. Every road in the Gloaming is yours to draw now.'
    : `Your road ends on floor ${game.run.floor}. The Gloaming keeps the page — this time.`,
  430, 226, 420, { font: FONT.body(16.5), lineHeight: 25, color: PAL.paper });
  const r = game.run;
  const rows = [
    ['Floors charted', `${r.floor} / 15`],
    ['Beasts dissolved', String(r.stats.kills)],
    ['Elites slain', String(r.stats.elites)],
    ['Cards played', String(r.stats.cardsPlayed)],
    ['Damage dealt', String(r.stats.damageDealt)],
    ['Deck size', `${r.deck.length} cards`],
    ['Relics gathered', String(r.relics.length)],
    ['Gold in purse', String(r.gold)],
    ['FINAL SCORE', String(game.score())],
  ];
  rows.forEach(([label, value], i) => {
    const y = 316 + i * 34;
    const last = i === rows.length - 1;
    if (last) {
      roundRect(ctx, 430, y - 24, 420, 40, 10);
      ctx.fillStyle = 'rgba(232,185,62,0.18)';
      ctx.fill();
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2; ctx.stroke();
    }
    text(ctx, label, 448, y, {
      font: last ? FONT.bold(19) : FONT.body(16), color: last ? PAL.gold : PAL.muted,
    });
    text(ctx, value, 832, y, {
      font: FONT.bold(last ? 22 : 17), color: last ? PAL.gold : PAL.paper, align: 'right',
    });
  });
  button(game, ctx, W / 2 - 240, 656, 230, 54, 'New Run (Enter)', 'newrun', { primary: true, fontSize: 18 });
  button(game, ctx, W / 2 + 10, 656, 230, 54, 'Same Seed Again', 'start', { fontSize: 18 });
}
