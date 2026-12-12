// render.js — the combat scene and overlays; dispatches to screens.js for
// the title, map, reward, shop, rest, event and end screens.
import { W, H, PAL } from './config.js';
import { cardDef, cardName } from './cards.js';
import { intentLabel, intentKind } from './enemies.js';
import { drawBackdrop, drawPlayer, drawEnemyBody } from './art.js';
import { FONT, panel, text, paragraph, button, bar, chip, drawCard, drawPile, roundRect } from './ui.js';
import {
  drawTopBar, drawMessage, drawTitle, drawMap, drawReward, drawShop, drawRest, drawEvent, drawEnd,
} from './screens.js';

export function drawGame(game, ctx, time) {
  game.hits = [];
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  }
  switch (game.screen) {
    case 'title': drawTitle(game, ctx, time); break;
    case 'map': drawMap(game, ctx, time); break;
    case 'combat': drawCombat(game, ctx, time); break;
    case 'reward': drawReward(game, ctx, time, false); break;
    case 'treasure': drawReward(game, ctx, time, true); break;
    case 'shop': drawShop(game, ctx, time); break;
    case 'rest': drawRest(game, ctx, time); break;
    case 'event': drawEvent(game, ctx, time); break;
    case 'over': drawEnd(game, ctx, time, false); break;
    case 'victory': drawEnd(game, ctx, time, true); break;
    default: drawTitle(game, ctx, time); break;
  }
  drawFx(game, ctx, time);
  ctx.restore();
  if (game.overlay === 'deck') drawDeckOverlay(game, ctx);
  else if (game.overlay === 'help') drawHelpOverlay(game, ctx);
  else if (game.overlay === 'upgrade' || game.overlay === 'remove') drawPickOverlay(game, ctx);
}

function drawFx(game, ctx, time) {
  for (const p of game.particles) {
    const age = (time - p.born) / 1000;
    ctx.globalAlpha = Math.max(0, 1 - age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of game.floaters) {
    const age = (time - f.born) / f.life;
    ctx.globalAlpha = Math.max(0, 1 - age * age);
    text(ctx, f.text, f.x, f.y - age * 64, {
      font: FONT.bold(f.size), color: f.color, align: 'center', shadow: true,
    });
  }
  ctx.globalAlpha = 1;
}

// ----------------------------------------------------------------- combat
function drawCombat(game, ctx, time) {
  const c = game.combat;
  drawBackdrop(ctx, time, c.kind === 'boss' ? 'boss' : 'dusk');
  drawTopBar(game, ctx);
  // Turn banner
  const banner = c.kind === 'boss' ? 'FINAL FLOOR — THE HOLLOW CARTOGRAPHER'
    : c.kind === 'elite' ? `ELITE BATTLE · TURN ${c.turn}`
      : `TURN ${c.turn} · FLOOR ${game.run.floor}`;
  text(ctx, banner, W / 2, 96, {
    font: FONT.bold(17), color: c.kind === 'boss' ? '#ff9a7a' : PAL.muted,
    align: 'center', shadow: true,
  });
  drawMessage(game, ctx);

  // Player
  drawPlayer(ctx, 300, 512, time, { block: c.block });
  drawCombatantHud(game, ctx, {
    x: 300, y: 520, name: 'The Cartographer',
    hp: game.run.hp, maxHp: game.run.maxHp, block: c.block,
    statuses: statusList({
      Strength: c.strength, Dexterity: c.dexterity,
      Vulnerable: c.vulnerable, Weak: c.weak,
    }),
  });

  // Enemies
  c.enemies.forEach((enemy, i) => {
    if (enemy.hp <= 0) return;
    const pos = game.enemyPos(enemy);
    const targeting = c.selected >= 0
      && cardDef(c.hand[c.selected]).target === 'enemy';
    if (targeting) {
      ctx.strokeStyle = 'rgba(255,196,107,0.9)';
      ctx.lineWidth = 3.4;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y - 58 * enemy.scale, 80 * enemy.scale, 88 * enemy.scale, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    drawEnemyBody(ctx, enemy, pos.x, pos.y + 120, time);
    drawIntent(game, ctx, enemy, pos.x, Math.max(148, pos.y - 150 * enemy.scale - 30));
    drawCombatantHud(game, ctx, {
      x: pos.x, y: pos.y + 128, name: enemy.name,
      hp: enemy.hp, maxHp: enemy.maxHp, block: enemy.block,
      statuses: statusList({
        Strength: enemy.strength, Vulnerable: enemy.vulnerable,
        Weak: enemy.weak, Burn: enemy.burn,
      }),
      boss: enemy.boss,
    });
    game.hits.push({
      x: pos.x - 92 * enemy.scale, y: pos.y - 150 * enemy.scale,
      w: 184 * enemy.scale, h: 280 * enemy.scale,
      action: 'enemy', data: i,
    });
  });

  // Powers in play, listed by the player.
  if (c.turnPowers.length) {
    let py = 300;
    text(ctx, 'POWERS', 92, py - 14, { font: FONT.bold(13), color: PAL.violet });
    const names = { smolder: 'Smolder', grand: 'Grand Cartographer', livingflame: 'Living Flame' };
    for (const p of c.turnPowers) {
      chip(ctx, 92, py, names[p.kind] || p.kind, PAL.violet);
      py += 32;
    }
  }

  drawHand(game, ctx, time);
  drawCombatControls(game, ctx);
}

function statusList(map) {
  const colors = {
    Strength: '#ff9a3c', Dexterity: '#7fb2d9', Vulnerable: '#ff7a5c',
    Weak: '#b8a888', Burn: '#e4572e',
  };
  return Object.entries(map)
    .filter(([, v]) => v > 0)
    .map(([name, v]) => ({ label: `${name} ${v}`, color: colors[name] }));
}

function drawCombatantHud(game, ctx, opts) {
  const w = opts.boss ? 300 : 218;
  const x = opts.x - w / 2;
  panel(ctx, x, opts.y, w, 62, { r: 11, fill: 'rgba(24,17,12,0.88)' });
  text(ctx, opts.name, opts.x, opts.y + 20, {
    font: FONT.bold(opts.boss ? 17 : 15), color: PAL.paper, align: 'center', shadow: true,
  });
  bar(ctx, x + 12, opts.y + 30, w - 24, 17, opts.hp / opts.maxHp,
    opts.hp / opts.maxHp > 0.35 ? '#7fa653' : '#c0392b');
  text(ctx, `${opts.hp} / ${opts.maxHp}`, opts.x, opts.y + 43, {
    font: FONT.bold(14), color: '#fdf6e0', align: 'center', baseline: 'middle', shadow: true,
  });
  if (opts.block > 0) {
    // Shield badge with the block number.
    const bx = x + w - 6, by = opts.y + 8;
    ctx.fillStyle = '#3f6d8e';
    ctx.beginPath();
    ctx.moveTo(bx, by - 17); ctx.lineTo(bx + 16, by - 11); ctx.lineTo(bx + 14, by + 9);
    ctx.quadraticCurveTo(bx + 7, by + 18, bx, by + 20);
    ctx.quadraticCurveTo(bx - 7, by + 18, bx - 14, by + 9);
    ctx.lineTo(bx - 16, by - 11);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#bfe0f5'; ctx.lineWidth = 2.2; ctx.stroke();
    text(ctx, String(opts.block), bx, by + 2, {
      font: FONT.bold(16), color: '#fdf6e0', align: 'center', baseline: 'middle',
    });
  }
  let cx = x + 4;
  for (const status of opts.statuses) {
    cx += chip(ctx, cx, opts.y + 66, status.label, status.color) + 6;
  }
}

// The intent badge: what this enemy will do when you end your turn.
function drawIntent(game, ctx, enemy, x, y) {
  const move = game.enemyMove(enemy);
  const kind = intentKind(move);
  const colors = {
    attack: '#c0392b', guard: '#3f6d8e', buff: '#7fa653',
    hex: '#5b4382', special: '#b8862e', none: '#6b6257',
  };
  const label = intentLabel(move, enemy.strength);
  ctx.font = FONT.bold(19);
  const w = ctx.measureText(label).width + 62;
  const bob = Math.sin(performance.now() / 380 + enemy.uid) * 3;
  panel(ctx, x - w / 2, y + bob, w, 40, { r: 20, fill: 'rgba(24,17,12,0.92)', edge: colors[kind], edgeWidth: 2.6 });
  // Icon: sword, shield, arrow, hex star.
  ctx.save();
  ctx.translate(x - w / 2 + 26, y + bob + 20);
  ctx.strokeStyle = colors[kind];
  ctx.fillStyle = colors[kind];
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  if (kind === 'attack') {
    ctx.beginPath(); ctx.moveTo(-8, 9); ctx.lineTo(9, -10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11, 3); ctx.lineTo(-3, 12); ctx.stroke();
  } else if (kind === 'guard') {
    ctx.beginPath();
    ctx.moveTo(0, -12); ctx.lineTo(10, -7); ctx.lineTo(9, 5);
    ctx.quadraticCurveTo(5, 11, 0, 13);
    ctx.quadraticCurveTo(-5, 11, -9, 5);
    ctx.lineTo(-10, -7);
    ctx.closePath(); ctx.fill();
  } else if (kind === 'buff') {
    ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(0, -9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -3); ctx.lineTo(0, -12); ctx.lineTo(8, -3); ctx.stroke();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 5 : 12;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(a) * r; const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  text(ctx, label, x + 14, y + bob + 21, {
    font: FONT.bold(19), color: '#fdf6e0', align: 'center', baseline: 'middle', shadow: true,
  });
}

// The hand: a fan of cards along the bottom, hover to raise, click to play.
export function handLayout(count) {
  const cardW = 138, cardH = 186;
  const spacing = count <= 5 ? 146 : Math.min(146, 760 / Math.max(1, count - 1));
  const totalW = spacing * (count - 1) + cardW;
  const startX = W / 2 - totalW / 2;
  return { cardW, cardH, spacing, startX, baseY: H - cardH + 6 };
}

function drawHand(game, ctx, time) {
  const c = game.combat;
  const { cardW, cardH, spacing, startX, baseY } = handLayout(c.hand.length);
  let hoverIndex = -1;
  c.hand.forEach((instance, i) => {
    const x = startX + i * spacing;
    if (game.mouse.x >= x && game.mouse.x <= x + cardW
      && game.mouse.y >= baseY - 70 && game.mouse.y <= H) hoverIndex = i;
  });
  c.hand.forEach((instance, i) => {
    const def = cardDef(instance);
    const affordable = def.cost <= c.energy && c.phase === 'player';
    const selected = c.selected === i;
    const hover = hoverIndex === i && c.phase === 'player';
    const lift = selected ? 86 : hover ? 62 : 0;
    const x = startX + i * spacing;
    const y = baseY - lift + Math.abs(i - (c.hand.length - 1) / 2) * 7;
    const angle = (i - (c.hand.length - 1) / 2) * 0.035;
    drawCard(ctx, instance, x, y, cardW, cardH, {
      angle: selected || hover ? 0 : angle,
      affordable,
      dim: !affordable,
      selected,
      glow: selected || (hover && affordable),
      badge: String(i + 1),
    });
    game.hits.push({ x, y: y - 8, w: cardW, h: cardH + 8, action: 'card', data: i });
  });
  if (c.selected >= 0 && c.hand[c.selected]) {
    const def = cardDef(c.hand[c.selected]);
    if (def.target === 'enemy') {
      // Targeting line from the raised card to the cursor.
      const sx = startX + c.selected * spacing + cardW / 2;
      const sy = baseY - 86;
      ctx.strokeStyle = 'rgba(255,196,107,0.95)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 9]);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo((sx + game.mouse.x) / 2, Math.min(sy, game.mouse.y) - 90,
        game.mouse.x, game.mouse.y);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, `Choose a target for ${cardName(c.hand[c.selected])} — click an enemy (Esc to cancel)`,
        W / 2, 140, { font: FONT.bold(18), color: PAL.emberHot, align: 'center', shadow: true });
    }
  }
  if (c.phase === 'enemy') {
    text(ctx, 'Enemy turn…', W / 2, H - 128, {
      font: FONT.title(30), color: '#ff9a7a', align: 'center', shadow: true,
    });
  }
}

function drawCombatControls(game, ctx) {
  const c = game.combat;
  // Energy orb
  const ex = 108, ey = 688;
  const glow = ctx.createRadialGradient(ex, ey, 8, ex, ey, 78);
  glow.addColorStop(0, 'rgba(255,180,80,0.55)');
  glow.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(ex, ey, 78, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ex, ey, 47, 0, Math.PI * 2);
  const grad = ctx.createRadialGradient(ex - 14, ey - 16, 6, ex, ey, 50);
  grad.addColorStop(0, '#ffe1a0');
  grad.addColorStop(0.55, '#ff9a3c');
  grad.addColorStop(1, '#c94a24');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#7a3b10';
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, `${c.energy}/${c.maxEnergy}`, ex, ey + 2, {
    font: FONT.bold(31), color: '#2b1608', align: 'center', baseline: 'middle',
  });
  text(ctx, 'ENERGY', ex, ey + 62, {
    font: FONT.bold(16), color: PAL.emberHot, align: 'center', shadow: true,
  });
  // Draw and discard piles
  drawPile(ctx, 196, 646, c.drawPile.length, 'DECK', '#33555c');
  drawPile(ctx, 1012, 646, c.discard.length, 'DISCARD', '#5b4382');
  if (c.exhausted.length) {
    text(ctx, `Exhausted: ${c.exhausted.length}`, 1043, 776, {
      font: FONT.body(13.5), color: PAL.muted, align: 'center', shadow: true,
    });
  }
  // End turn
  button(game, ctx, 1100, 664, 164, 64, c.phase === 'player' ? 'END TURN' : '…', 'endturn', {
    primary: c.phase === 'player', disabled: c.phase !== 'player', fontSize: 20,
  });
  text(ctx, 'Space', 1182, 748, { font: FONT.body(13), color: PAL.muted, align: 'center', shadow: true });
}

// ---------------------------------------------------------------- overlays
function overlayShell(game, ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(12,9,16,0.78)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 90, 56, 1100, 688, { r: 18 });
  text(ctx, title, W / 2, 116, { font: FONT.title(36), color: PAL.emberHot, align: 'center', shadow: true });
  if (subtitle) {
    text(ctx, subtitle, W / 2, 148, { font: FONT.body(15.5), color: PAL.muted, align: 'center' });
  }
  button(game, ctx, 1096, 76, 72, 44, 'Close', 'closeoverlay', { fontSize: 14 });
}

function drawDeckGrid(game, ctx, action, filter) {
  const cards = game.run.deck.filter(filter || (() => true));
  const perRow = 7;
  const cardW = 132, cardH = 184;
  cards.slice(0, 21).forEach((instance, i) => {
    const x = 150 + (i % perRow) * 146;
    const y = 176 + Math.floor(i / perRow) * 196;
    const hover = game.mouse.x >= x && game.mouse.x <= x + cardW
      && game.mouse.y >= y && game.mouse.y <= y + cardH;
    drawCard(ctx, instance, x, hover && action ? y - 8 : y, cardW, cardH, {
      glow: hover && !!action,
    });
    if (action) game.hits.push({ x, y: y - 8, w: cardW, h: cardH + 8, action, data: instance.uid });
  });
  if (cards.length > 21) {
    text(ctx, `…and ${cards.length - 21} more`, W / 2, 724, {
      font: FONT.body(15), color: PAL.muted, align: 'center',
    });
  }
  return cards.length;
}

function drawDeckOverlay(game, ctx) {
  overlayShell(game, ctx, `YOUR DECK — ${game.run.deck.length} CARDS`,
    'Every card you have drafted, bought or been given this run. Esc or Close to return.');
  drawDeckGrid(game, ctx, null);
}

function drawPickOverlay(game, ctx) {
  const upgrade = game.overlay === 'upgrade';
  overlayShell(game, ctx, upgrade ? 'HONE A PAGE' : 'TEAR OUT A PAGE',
    upgrade ? 'Click a card to upgrade it permanently (+).'
      : 'Click a card to remove it from your deck forever.');
  drawDeckGrid(game, ctx, upgrade ? 'pickupgrade' : 'pickremove',
    upgrade ? (card) => !card.up : () => true);
}

function drawHelpOverlay(game, ctx) {
  overlayShell(game, ctx, 'HOW TO PLAY', 'Chart 15 floors, build a deck, and erase the Hollow Cartographer.');
  const columns = [
    ['THE MAP', [
      'Glowing rooms are reachable. Battles earn gold and a choice of 1 of 3 cards.',
      'Elites are harder but grant relics. Rest sites heal or upgrade. Shops sell cards, relics, tonics and card removal.',
      'Mystery rooms are choices with teeth. The boss waits on floor 15.',
    ]],
    ['COMBAT', [
      'You have 3 Energy each turn and draw 5 cards. Click a card, then click an enemy to target it. Self and ALL cards play at once.',
      'The badge above each enemy is its INTENT — exactly what it will do when you end your turn. Block absorbs damage and resets each turn.',
      'Vulnerable: +50% damage taken. Weak: -25% damage dealt. Burn: damage at the start of the enemy turn. Strength and Dexterity boost attacks and Block.',
    ]],
    ['BUILDING THE DECK', [
      'Draft cards that combine: apply Vulnerable, then hit hard; stack Burn, then stall behind Block; play Powers early.',
      'Removing starter cards and upgrading your best pages makes every draw stronger.',
      'Keys: 1-9 select a card, Space ends the turn, D views the deck, H help, M mute, Esc cancels.',
    ]],
  ];
  columns.forEach(([title, lines], i) => {
    const x = 140 + i * 356;
    text(ctx, title, x, 206, { font: FONT.bold(19), color: PAL.teal });
    let y = 240;
    for (const line of lines) {
      y = paragraph(ctx, line, x, y, 322, { font: FONT.body(15), lineHeight: 22, color: PAL.paper }) + 14;
    }
  });
  button(game, ctx, W / 2 - 140, 656, 280, 52, 'Back to the Atlas', 'closeoverlay', { primary: true, fontSize: 17 });
}
