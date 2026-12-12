// ui.js — shared drawing helpers: panels, buttons, bars and the card face.
// Every interactive element registers a hit region on game.hits so input.js
// can route clicks and keys to the same actions the playtests call.
import { PAL, CARD_COLORS, RARITY_COLORS } from './config.js';
import { cardDef, cardName, describeCard } from './cards.js';
import { drawCardArt } from './art.js';

export const FONT = {
  title: (s) => `bold ${s}px Georgia, 'Times New Roman', serif`,
  body: (s) => `${s}px Verdana, Geneva, sans-serif`,
  bold: (s) => `bold ${s}px Verdana, Geneva, sans-serif`,
};

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, opts = {}) {
  ctx.save();
  if (opts.shadow !== false) {
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
  }
  roundRect(ctx, x, y, w, h, opts.r ?? 14);
  ctx.fillStyle = opts.fill || PAL.panel;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.edge || PAL.line;
  ctx.lineWidth = opts.edgeWidth || 2;
  ctx.stroke();
  ctx.restore();
}

export function text(ctx, str, x, y, opts = {}) {
  ctx.save();
  ctx.font = opts.font || FONT.body(16);
  ctx.fillStyle = opts.color || PAL.bone;
  ctx.textAlign = opts.align || 'left';
  ctx.textBaseline = opts.baseline || 'alphabetic';
  if (opts.shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;
  }
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function wrapText(ctx, str, maxWidth, font) {
  ctx.save();
  ctx.font = font;
  const words = String(str).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  ctx.restore();
  return lines;
}

export function paragraph(ctx, str, x, y, maxWidth, opts = {}) {
  const font = opts.font || FONT.body(16);
  const lines = wrapText(ctx, str, maxWidth, font);
  const lh = opts.lineHeight || 23;
  lines.forEach((line, i) => {
    text(ctx, line, x, y + i * lh, { ...opts, font });
  });
  return y + lines.length * lh;
}

// A button that draws itself and registers its click region.
export function button(game, ctx, x, y, w, h, label, action, opts = {}) {
  const hover = game.mouse.x >= x && game.mouse.x <= x + w
    && game.mouse.y >= y && game.mouse.y <= y + h;
  const disabled = !!opts.disabled;
  ctx.save();
  roundRect(ctx, x, y, w, h, opts.r ?? 10);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (disabled) { grad.addColorStop(0, '#4a4038'); grad.addColorStop(1, '#38302a'); }
  else if (opts.primary) { grad.addColorStop(0, hover ? '#ffb056' : '#ff9a3c'); grad.addColorStop(1, hover ? '#e4572e' : '#c94a24'); }
  else { grad.addColorStop(0, hover ? '#5a4630' : '#453322'); grad.addColorStop(1, hover ? '#453322' : '#33261a'); }
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = disabled ? 'rgba(184,168,136,0.3)' : opts.primary ? '#ffd9a0' : PAL.line;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  text(ctx, label, x + w / 2, y + h / 2 + 1, {
    font: opts.font || FONT.bold(opts.fontSize || 17),
    color: disabled ? '#8d7f68' : opts.primary ? '#2b1608' : PAL.bone,
    align: 'center', baseline: 'middle', shadow: !opts.primary,
  });
  if (!disabled) game.hits.push({ x, y, w, h, action, data: opts.data });
  return hover;
}

export function bar(ctx, x, y, w, h, frac, color, back = 'rgba(0,0,0,0.55)') {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = back;
  ctx.fill();
  const fw = Math.max(0, Math.min(1, frac)) * (w - 4);
  if (fw > 2) {
    roundRect(ctx, x + 2, y + 2, fw, h - 4, (h - 4) / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.strokeStyle = 'rgba(243,229,195,0.4)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

export function chip(ctx, x, y, label, color) {
  ctx.save();
  ctx.font = FONT.bold(13);
  const w = ctx.measureText(label).width + 18;
  roundRect(ctx, x, y, w, 24, 12);
  ctx.fillStyle = 'rgba(20,14,10,0.85)';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();
  text(ctx, label, x + w / 2, y + 13, {
    font: FONT.bold(13), color, align: 'center', baseline: 'middle',
  });
  return w;
}

// The card face: cost gem, name, art window, type line and rules text.
export function drawCard(ctx, instance, x, y, w, h, opts = {}) {
  const def = cardDef(instance);
  const colors = CARD_COLORS[def.type];
  ctx.save();
  if (opts.angle) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(opts.angle);
    ctx.translate(-w / 2, -h / 2);
    x = 0; y = 0;
  }
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = opts.glow ? 26 : 12;
  ctx.shadowOffsetY = 6;
  if (opts.glow) ctx.shadowColor = 'rgba(255,180,80,0.9)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = colors.body;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.selected ? '#ffc46b' : colors.edge;
  ctx.lineWidth = opts.selected ? 4.5 : 3;
  ctx.stroke();
  // Header band with the name.
  roundRect(ctx, x + 3, y + 3, w - 6, h * 0.155, 9);
  ctx.fillStyle = colors.top;
  ctx.fill();
  let nameSize = w > 150 ? 17 : 14.5;
  ctx.font = FONT.bold(nameSize);
  while (ctx.measureText(cardName(instance)).width > w - 46 && nameSize > 10) {
    nameSize -= 0.7;
    ctx.font = FONT.bold(nameSize);
  }
  text(ctx, cardName(instance), x + w / 2 + 8, y + h * 0.082 + 1, {
    font: FONT.bold(nameSize), color: '#fdf6e0', align: 'center', baseline: 'middle', shadow: true,
  });
  // Art window.
  const artY = y + h * 0.175;
  const artH = h * 0.34;
  drawCardArt(ctx, def.art, x + 9, artY, w - 18, artH, colors);
  // Type / rarity line.
  const typeY = artY + artH + h * 0.045;
  text(ctx, `${def.type.toUpperCase()} · ${def.rarity.toUpperCase()}`, x + w / 2, typeY, {
    font: FONT.bold(w > 150 ? 12.5 : 11), color: RARITY_COLORS[def.rarity] === '#cfd6da' ? '#6b6257' : shadeText(RARITY_COLORS[def.rarity]),
    align: 'center', baseline: 'middle',
  });
  // Rules text.
  const desc = describeCard(def);
  const descFont = FONT.body(w > 150 ? 14.5 : 12.5);
  const lines = wrapText(ctx, desc, w - 22, descFont);
  lines.slice(0, 5).forEach((line, i) => {
    text(ctx, line, x + w / 2, typeY + h * 0.075 + i * (w > 150 ? 19 : 16.5), {
      font: descFont, color: '#2b2016', align: 'center', baseline: 'middle',
    });
  });
  if (def.exhaust || def.type === 'power') {
    text(ctx, def.type === 'power' ? 'POWER — stays in play' : 'EXHAUST', x + w / 2, y + h - 13, {
      font: FONT.bold(10.5), color: '#8e3324', align: 'center', baseline: 'middle',
    });
  }
  // Cost gem.
  const gemR = w > 150 ? 21 : 18;
  const gx = x + 4, gy = y + 4;
  ctx.beginPath(); ctx.arc(gx + gemR * 0.55, gy + gemR * 0.55, gemR, 0, Math.PI * 2);
  ctx.fillStyle = opts.affordable === false ? '#6b6257' : '#e8b93e';
  ctx.fill();
  ctx.strokeStyle = '#7a5410';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, String(def.cost), gx + gemR * 0.55, gy + gemR * 0.55 + 1, {
    font: FONT.bold(gemR + 4), color: '#2b1608', align: 'center', baseline: 'middle',
  });
  if (opts.dim) {
    roundRect(ctx, x, y, w, h, 12);
    ctx.fillStyle = 'rgba(20,16,24,0.45)';
    ctx.fill();
  }
  if (opts.badge) {
    ctx.beginPath(); ctx.arc(x + w - 8, y + h - 8, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#2e5d63'; ctx.fill();
    ctx.strokeStyle = '#f3e5c3'; ctx.lineWidth = 2.4; ctx.stroke();
    text(ctx, opts.badge, x + w - 8, y + h - 7, {
      font: FONT.bold(15), color: '#fdf6e0', align: 'center', baseline: 'middle',
    });
  }
  ctx.restore();
}

function shadeText(hex) {
  // Darken bright rarity colours so they read on the pale card body.
  const map = { '#6fc3df': '#2e7d9b', '#e8b93e': '#9a7414', '#b8a888': '#7d6f55' };
  return map[hex] || hex;
}

export function drawPile(ctx, x, y, count, label, faceColor) {
  for (let i = 2; i >= 0; i--) {
    roundRect(ctx, x + i * 3, y - i * 3, 62, 86, 8);
    ctx.fillStyle = i === 0 ? faceColor : '#2b2016';
    ctx.fill();
    ctx.strokeStyle = PAL.line;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,196,107,0.9)';
  ctx.beginPath(); ctx.arc(x + 31, y + 34, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a3b24';
  ctx.beginPath();
  ctx.moveTo(x + 31, y + 18);
  ctx.quadraticCurveTo(x + 42, y + 34, x + 36, y + 46);
  ctx.quadraticCurveTo(x + 31, y + 52, x + 26, y + 46);
  ctx.quadraticCurveTo(x + 20, y + 34, x + 31, y + 18);
  ctx.fill();
  text(ctx, String(count), x + 31, y + 68, {
    font: FONT.bold(22), color: '#fdf6e0', align: 'center', baseline: 'middle', shadow: true,
  });
  text(ctx, label, x + 31, y + 104, {
    font: FONT.bold(14), color: PAL.bone, align: 'center', shadow: true,
  });
}
