// art.js — every picture in the game is drawn with canvas shapes:
// the cartographer, the shadow-beasts, card art and the dusk backdrop.
import { W, H, PAL } from './config.js';

export function drawBackdrop(ctx, time, mood = 'dusk') {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  if (mood === 'boss') {
    grad.addColorStop(0, '#160f24'); grad.addColorStop(0.55, '#2b1830'); grad.addColorStop(1, '#3d1f1a');
  } else if (mood === 'map') {
    grad.addColorStop(0, '#1c1626'); grad.addColorStop(0.6, '#2a2038'); grad.addColorStop(1, '#241a14');
  } else {
    grad.addColorStop(0, '#191423'); grad.addColorStop(0.55, '#33244a'); grad.addColorStop(1, '#2a1c14');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // Stars (deterministic pseudo-random positions).
  ctx.fillStyle = 'rgba(243,229,195,0.8)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 173.3) % W;
    const y = (i * 97.7) % 330;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time / 900 + i));
    ctx.globalAlpha = tw * 0.75;
    ctx.fillRect(x, y, i % 7 === 0 ? 2.4 : 1.4, i % 7 === 0 ? 2.4 : 1.4);
  }
  ctx.globalAlpha = 1;
  // Low moon.
  const moon = ctx.createRadialGradient(1120, 110, 8, 1120, 110, 90);
  moon.addColorStop(0, 'rgba(255,230,180,0.95)');
  moon.addColorStop(0.35, 'rgba(255,214,150,0.55)');
  moon.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = moon;
  ctx.beginPath(); ctx.arc(1120, 110, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7e3b0';
  ctx.beginPath(); ctx.arc(1120, 110, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(210,180,120,0.5)';
  ctx.beginPath(); ctx.arc(1108, 100, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1132, 122, 5, 0, Math.PI * 2); ctx.fill();
  // Torn-page mountain ridges.
  ridge(ctx, 470, '#2c2140', 46, 3);
  ridge(ctx, 545, '#241a30', 60, 7);
  // Ground: a giant open atlas page.
  const ground = ctx.createLinearGradient(0, 540, 0, H);
  ground.addColorStop(0, '#4a3520');
  ground.addColorStop(0.25, '#3a2a1a');
  ground.addColorStop(1, '#241812');
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(W / 2, 520, W, 560);
  ctx.lineTo(W, H); ctx.lineTo(0, H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(232,213,171,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(60 + i * 30, 600 + i * 42);
    ctx.quadraticCurveTo(W / 2, 565 + i * 42, W - 60 - i * 30, 600 + i * 42);
    ctx.stroke();
  }
  // Drifting embers.
  for (let i = 0; i < 26; i++) {
    const speed = 14 + (i % 5) * 6;
    const x = ((i * 211.7 + time / 28) % (W + 40)) - 20;
    const y = 640 - ((time / speed + i * 53) % 380);
    ctx.fillStyle = i % 3 ? 'rgba(255,154,60,0.75)' : 'rgba(255,196,107,0.9)';
    ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

function ridge(ctx, baseY, color, amp, seedStep) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, baseY + 90);
  for (let x = 0; x <= W; x += 80) {
    const y = baseY - Math.abs(Math.sin(x / 170 + seedStep)) * amp - ((x * seedStep) % 37);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, baseY + 90);
  ctx.closePath(); ctx.fill();
}

export function drawPlayer(ctx, x, y, time, opts = {}) {
  const bob = Math.sin(time / 520) * 3;
  // Lantern glow.
  const glow = ctx.createRadialGradient(x + 52, y - 58 + bob, 6, x + 52, y - 58 + bob, 150);
  glow.addColorStop(0, 'rgba(255,190,90,0.55)');
  glow.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x + 52, y - 58 + bob, 150, 0, Math.PI * 2); ctx.fill();
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(x, y + 8, 62, 14, 0, 0, Math.PI * 2); ctx.fill();
  // Cloak.
  ctx.fillStyle = '#33555c';
  ctx.beginPath();
  ctx.moveTo(x - 44, y);
  ctx.quadraticCurveTo(x - 52, y - 105 + bob, x - 18, y - 138 + bob);
  ctx.quadraticCurveTo(x + 26, y - 150 + bob, x + 40, y - 96 + bob);
  ctx.quadraticCurveTo(x + 52, y - 40, x + 46, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#27424a';
  ctx.beginPath();
  ctx.moveTo(x - 44, y);
  ctx.quadraticCurveTo(x - 20, y - 60 + bob, x + 2, y - 66 + bob);
  ctx.quadraticCurveTo(x + 26, y - 40, x + 46, y);
  ctx.closePath(); ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#3d6670';
  ctx.beginPath(); ctx.arc(x + 2, y - 138 + bob, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(x + 6, y - 134 + bob, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1d12';
  ctx.beginPath(); ctx.arc(x + 12, y - 137 + bob, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 0, y - 137 + bob, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + 6, y - 126 + bob, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Scarf.
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 112 + bob); ctx.lineTo(x + 30, y - 112 + bob);
  ctx.lineTo(x + 22, y - 96 + bob); ctx.lineTo(x - 14, y - 96 + bob);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 100 + bob);
  ctx.quadraticCurveTo(x - 48, y - 78 + bob + Math.sin(time / 300) * 5, x - 40, y - 52 + bob);
  ctx.lineTo(x - 24, y - 58 + bob);
  ctx.closePath(); ctx.fill();
  // Atlas book in the left hand.
  ctx.save();
  ctx.translate(x - 44, y - 72 + bob);
  ctx.rotate(-0.18);
  ctx.fillStyle = '#7a3b24'; ctx.fillRect(-26, -18, 52, 38);
  ctx.fillStyle = '#f3e5c3'; ctx.fillRect(-22, -14, 20, 30); ctx.fillRect(2, -14, 20, 30);
  ctx.strokeStyle = '#b8a888'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-18, -8 + i * 7); ctx.lineTo(-6, -8 + i * 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -8 + i * 7); ctx.lineTo(18, -8 + i * 7); ctx.stroke();
  }
  ctx.restore();
  // Lantern in the right hand.
  const lx = x + 52, ly = y - 58 + bob;
  ctx.strokeStyle = '#5d4326'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 34, y - 88 + bob); ctx.lineTo(lx, ly - 22); ctx.stroke();
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(lx - 13, ly - 24, 26, 6);
  ctx.fillStyle = 'rgba(255,205,110,0.95)'; ctx.fillRect(lx - 10, ly - 18, 20, 30);
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 3; ctx.strokeRect(lx - 10, ly - 18, 20, 30);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.ellipse(lx, ly - 2 + Math.sin(time / 140) * 1.6, 5, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  if (opts.block > 0) {
    ctx.strokeStyle = 'rgba(127,178,217,0.85)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y - 78 + bob, 84, -0.4, Math.PI * 1.15); ctx.stroke();
    ctx.strokeStyle = 'rgba(180,220,245,0.4)';
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(x, y - 78 + bob, 84, 0.2, Math.PI * 0.8); ctx.stroke();
  }
}

// One shadow-beast body. `kind` selects the silhouette; all share glowing
// eyes, a ground shadow and a flash overlay when hit.
export function drawEnemyBody(ctx, enemy, x, y, time) {
  const s = enemy.scale || 1;
  const bob = Math.sin(time / 480 + enemy.uid) * 4 * s;
  const lunge = (enemy.lunge || 0) * -34;
  const shake = enemy.shakeX ? (Math.random() - 0.5) * enemy.shakeX : 0;
  const cx = x + lunge + shake;
  const cy = y + bob;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(x, y + 10, 58 * s, 13 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  const tint = enemy.tint;
  const dark = shade(tint, -34);
  const light = shade(tint, 34);
  const body = (fn) => { ctx.fillStyle = tint; fn(); };
  switch (enemy.art) {
    case 'hound': {
      body(() => { ctx.beginPath(); ctx.ellipse(0, -46, 56, 32, 0, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = dark;
      [[-38, -16], [-14, -12], [22, -12], [42, -16]].forEach(([lx, ly]) => ctx.fillRect(lx, ly, 11, 22));
      body(() => { ctx.beginPath(); ctx.ellipse(-58, -72, 27, 21, -0.3, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.moveTo(-72, -88); ctx.lineTo(-60, -116); ctx.lineTo(-48, -90); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-44, -90); ctx.lineTo(-30, -112); ctx.lineTo(-24, -86); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = dark; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(52, -58); ctx.quadraticCurveTo(84, -78, 80, -104); ctx.stroke();
      teeth(ctx, -78, -58);
      eyes(ctx, -66, -76, 9);
      break;
    }
    case 'bat': case 'moth': {
      const flap = Math.sin(time / 130 + enemy.uid) * 18;
      ctx.fillStyle = dark;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 12, -78);
        ctx.quadraticCurveTo(dir * 78, -118 - flap, dir * 96, -70 - flap);
        ctx.quadraticCurveTo(dir * 62, -62, dir * 58, -38);
        ctx.quadraticCurveTo(dir * 30, -52, dir * 12, -44);
        ctx.closePath(); ctx.fill();
      }
      body(() => { ctx.beginPath(); ctx.ellipse(0, -66, 27, 36, 0, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = light;
      ctx.beginPath(); ctx.ellipse(0, -52, 15, 22, 0, 0, Math.PI * 2); ctx.fill();
      if (enemy.art === 'moth') {
        ctx.strokeStyle = dark; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-8, -98); ctx.quadraticCurveTo(-26, -126, -40, -122); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(8, -98); ctx.quadraticCurveTo(26, -126, 40, -122); ctx.stroke();
        ctx.fillStyle = '#ffc46b';
        ctx.beginPath(); ctx.arc(0, -66, 9, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.moveTo(-16, -96); ctx.lineTo(-10, -122); ctx.lineTo(-2, -98); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(16, -96); ctx.lineTo(10, -122); ctx.lineTo(2, -98); ctx.closePath(); ctx.fill();
        teeth(ctx, -8, -66);
      }
      eyes(ctx, -10, -82, 20);
      break;
    }
    case 'crab': {
      ctx.strokeStyle = dark; ctx.lineWidth = 8; ctx.lineCap = 'round';
      for (const dir of [-1, 1]) for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(dir * 34, -34 + i * 8);
        ctx.quadraticCurveTo(dir * 72, -26 + i * 10, dir * 80, -2);
        ctx.stroke();
      }
      body(() => { ctx.beginPath(); ctx.ellipse(0, -52, 58, 38, 0, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = light;
      ctx.beginPath(); ctx.ellipse(0, -64, 42, 24, 0, 0, Math.PI * 2); ctx.fill();
      for (const dir of [-1, 1]) {
        ctx.fillStyle = tint;
        ctx.beginPath(); ctx.arc(dir * 66, -78, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(dir * 66, -100); ctx.lineTo(dir * 92, -116); ctx.lineTo(dir * 84, -84);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = dark; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-14, -84); ctx.lineTo(-18, -108); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, -84); ctx.lineTo(18, -108); ctx.stroke();
      eyes(ctx, -18, -112, 36);
      break;
    }
    case 'serpent': {
      ctx.strokeStyle = tint; ctx.lineWidth = 30; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-52, -8);
      ctx.quadraticCurveTo(40, -4, 34, -40);
      ctx.quadraticCurveTo(28, -74, -16, -82);
      ctx.stroke();
      ctx.strokeStyle = light; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(-40, -16); ctx.quadraticCurveTo(28, -12, 24, -42); ctx.stroke();
      body(() => { ctx.beginPath(); ctx.ellipse(-30, -92, 26, 19, -0.25, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#e4572e';
      ctx.beginPath();
      ctx.moveTo(-54, -88); ctx.lineTo(-76, -84); ctx.lineTo(-56, -80);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = dark;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(-6 + i * 14, -96 + i * 6);
        ctx.lineTo(2 + i * 14, -122 + i * 6);
        ctx.lineTo(10 + i * 14, -92 + i * 6);
        ctx.closePath(); ctx.fill();
      }
      eyes(ctx, -40, -98, 16);
      break;
    }
    case 'wraith': {
      ctx.globalAlpha = 0.92;
      body(() => {
        ctx.beginPath();
        ctx.moveTo(-38, -6);
        ctx.quadraticCurveTo(-48, -96, 0, -128);
        ctx.quadraticCurveTo(48, -96, 38, -6);
        ctx.quadraticCurveTo(24, -22, 12, -6);
        ctx.quadraticCurveTo(0, -24, -12, -6);
        ctx.quadraticCurveTo(-24, -22, -38, -6);
        ctx.closePath(); ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.ellipse(0, -96, 22, 26, 0, 0, Math.PI * 2); ctx.fill();
      eyes(ctx, -10, -100, 20);
      ctx.fillStyle = 'rgba(20,16,30,0.9)';
      ctx.beginPath(); ctx.ellipse(0, -78, 7, 11, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'golem': case 'ogre': case 'scribe': {
      const bulky = enemy.art === 'ogre';
      ctx.fillStyle = dark;
      ctx.fillRect(-40, -34, 26, 34); ctx.fillRect(16, -34, 26, 34);
      body(() => {
        ctx.beginPath();
        ctx.moveTo(-52, -30); ctx.lineTo(-58, -108); ctx.lineTo(-26, -128);
        ctx.lineTo(30, -128); ctx.lineTo(58, -104); ctx.lineTo(52, -30);
        ctx.closePath(); ctx.fill();
      });
      ctx.fillStyle = light;
      ctx.beginPath(); ctx.ellipse(0, -82, 34, 36, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = tint;
      ctx.beginPath(); ctx.ellipse(-66, -76, 17, 34, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(66, -76, 17, 34, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-72, -38, 17, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(72, -38, 17, 0, Math.PI * 2); ctx.fill();
      body(() => { ctx.beginPath(); ctx.arc(0, -140, bulky ? 30 : 25, 0, Math.PI * 2); ctx.fill(); });
      if (enemy.art === 'ogre') {
        ctx.fillStyle = '#e8dcc0';
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(dir * 24, -152); ctx.lineTo(dir * 46, -178); ctx.lineTo(dir * 32, -140);
          ctx.closePath(); ctx.fill();
        }
        teeth(ctx, -14, -124);
      }
      if (enemy.art === 'scribe') {
        ctx.fillStyle = '#d9c69a'; ctx.fillRect(-30, -104, 60, 44);
        ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3; ctx.strokeRect(-30, -104, 60, 44);
        ctx.strokeStyle = '#5d4326'; ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath(); ctx.moveTo(-22, -94 + i * 10); ctx.lineTo(22, -94 + i * 10); ctx.stroke();
        }
      }
      if (enemy.art === 'golem') {
        ctx.strokeStyle = 'rgba(255,154,60,0.8)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-20, -120); ctx.lineTo(-4, -92); ctx.lineTo(-16, -64); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(24, -116); ctx.lineTo(10, -88); ctx.stroke();
      }
      eyes(ctx, -11, -144, 22);
      break;
    }
    case 'knight': {
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(-34, 0); ctx.quadraticCurveTo(-44, -80, -20, -116);
      ctx.lineTo(24, -116); ctx.quadraticCurveTo(44, -70, 36, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = tint;
      ctx.beginPath(); ctx.ellipse(0, -76, 34, 44, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = light;
      ctx.beginPath(); ctx.arc(0, -132, 26, Math.PI, 0); ctx.fill();
      ctx.fillRect(-26, -134, 52, 30);
      ctx.fillStyle = '#1d150e'; ctx.fillRect(-18, -124, 36, 7);
      ctx.fillStyle = '#e4572e';
      ctx.beginPath();
      ctx.moveTo(0, -158); ctx.quadraticCurveTo(34, -150, 30, -118);
      ctx.quadraticCurveTo(14, -134, 0, -138);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#cfd6da'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(44, -84); ctx.lineTo(78, -132); ctx.stroke();
      ctx.fillStyle = '#8e3324';
      ctx.beginPath();
      ctx.moveTo(-58, -108); ctx.lineTo(-24, -108); ctx.lineTo(-28, -44);
      ctx.quadraticCurveTo(-42, -30, -54, -44);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e8b93e'; ctx.lineWidth = 3; ctx.stroke();
      eyes(ctx, -9, -120, 18);
      break;
    }
    case 'weaver': {
      ctx.strokeStyle = dark; ctx.lineWidth = 8; ctx.lineCap = 'round';
      for (const dir of [-1, 1]) for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(dir * 24, -52 - i * 4);
        ctx.quadraticCurveTo(dir * (66 + i * 8), -96 + i * 18, dir * (84 + i * 6), -8);
        ctx.stroke();
      }
      body(() => { ctx.beginPath(); ctx.ellipse(14, -62, 46, 40, 0, 0, Math.PI * 2); ctx.fill(); });
      body(() => { ctx.beginPath(); ctx.arc(-34, -78, 27, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = light;
      ctx.beginPath(); ctx.ellipse(20, -72, 26, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(240,230,210,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-34, -52); ctx.lineTo(-58, -6); ctx.stroke();
      teeth(ctx, -54, -64);
      eyes(ctx, -46, -86, 17);
      ctx.fillStyle = '#ffc46b';
      ctx.beginPath(); ctx.arc(-37, -98, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-27, -98, 3.4, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'boss': {
      // A towering hooded figure holding a burning atlas, pages orbiting.
      const glow = ctx.createRadialGradient(0, -110, 10, 0, -110, 170);
      glow.addColorStop(0, 'rgba(155,126,222,0.4)');
      glow.addColorStop(1, 'rgba(155,126,222,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, -110, 170, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e1730';
      ctx.beginPath();
      ctx.moveTo(-62, 0);
      ctx.quadraticCurveTo(-76, -150, -34, -196);
      ctx.quadraticCurveTo(0, -222, 36, -196);
      ctx.quadraticCurveTo(76, -146, 62, 0);
      ctx.quadraticCurveTo(30, -18, 0, 0);
      ctx.quadraticCurveTo(-32, -18, -62, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.moveTo(-44, -8);
      ctx.quadraticCurveTo(-50, -130, -20, -176);
      ctx.lineTo(24, -176);
      ctx.quadraticCurveTo(50, -120, 44, -8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#120d1e';
      ctx.beginPath(); ctx.ellipse(0, -182, 27, 32, 0, 0, Math.PI * 2); ctx.fill();
      eyes(ctx, -12, -188, 24);
      // Crown of quills.
      ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 14, -208);
        ctx.lineTo(i * 22, -244 - (2 - Math.abs(i)) * 8);
        ctx.stroke();
      }
      // Burning atlas.
      ctx.save();
      ctx.translate(0, -96); ctx.rotate(Math.sin(time / 700) * 0.05);
      ctx.fillStyle = '#5d2013'; ctx.fillRect(-46, -30, 92, 62);
      ctx.fillStyle = '#f3e5c3'; ctx.fillRect(-40, -24, 36, 50); ctx.fillRect(4, -24, 36, 50);
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-32, 12); ctx.quadraticCurveTo(-16, -14, -6, 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, 14); ctx.quadraticCurveTo(24, -16, 34, 4); ctx.stroke();
      ctx.restore();
      // Orbiting pages.
      for (let i = 0; i < 5; i++) {
        const a = time / 1100 + (i * Math.PI * 2) / 5;
        const px = Math.cos(a) * 104;
        const py = -120 + Math.sin(a) * 54;
        ctx.save();
        ctx.translate(px, py); ctx.rotate(a + 0.6);
        ctx.fillStyle = 'rgba(243,229,195,0.92)';
        ctx.fillRect(-13, -17, 26, 34);
        ctx.strokeStyle = '#b8a888'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(8, -8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(4, 8); ctx.stroke();
        ctx.restore();
      }
      break;
    }
    default: { // imp and anything else: a horned little shadow
      body(() => { ctx.beginPath(); ctx.ellipse(0, -56, 38, 46, 0, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = light;
      ctx.beginPath(); ctx.ellipse(0, -42, 22, 28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dark;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 20, -94);
        ctx.quadraticCurveTo(dir * 52, -116, dir * 46, -84);
        ctx.quadraticCurveTo(dir * 32, -92, dir * 24, -80);
        ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.ellipse(dir * 44, -52, 12, 26, dir * 0.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = dark; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(30, -22); ctx.quadraticCurveTo(66, -14, 62, -48); ctx.stroke();
      ctx.fillStyle = '#e4572e';
      ctx.beginPath(); ctx.moveTo(62, -60); ctx.lineTo(72, -42); ctx.lineTo(54, -42); ctx.closePath(); ctx.fill();
      teeth(ctx, -13, -66);
      eyes(ctx, -14, -80, 28);
      break;
    }
  }
  if (enemy.flash > 0) {
    ctx.globalAlpha = Math.min(0.75, enemy.flash);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, -78, 62, 78, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function eyes(ctx, x, y, gap) {
  ctx.fillStyle = '#ffc46b';
  ctx.shadowColor = '#ff9a3c';
  ctx.shadowBlur = 9;
  ctx.beginPath(); ctx.arc(x, y, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + gap, y, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
}

function teeth(ctx, x, y) {
  ctx.fillStyle = '#f3e5c3';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 9, y);
    ctx.lineTo(x + i * 9 + 4, y + 10);
    ctx.lineTo(x + i * 9 + 8, y);
    ctx.closePath(); ctx.fill();
  }
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return `rgb(${r},${g},${b})`;
}

// Small motif painted in a card's art window.
export function drawCardArt(ctx, art, x, y, w, h, colors) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#33244a');
  grad.addColorStop(1, '#1d150e');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(243,229,195,0.75)';
  for (let i = 0; i < 12; i++) ctx.fillRect(x + ((i * 37) % w), y + ((i * 23) % (h * 0.6)), 1.6, 1.6);
  const cx = x + w / 2;
  const cy = y + h / 2;
  const u = Math.min(w, h) / 60;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(u, u);
  ctx.lineCap = 'round';
  const flame = (fx, fy, s, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 26 * s);
    ctx.quadraticCurveTo(fx + 16 * s, fy - 4 * s, fx + 10 * s, fy + 14 * s);
    ctx.quadraticCurveTo(fx + 4 * s, fy + 24 * s, fx - 6 * s, fy + 20 * s);
    ctx.quadraticCurveTo(fx - 18 * s, fy + 8 * s, fx - 10 * s, fy - 8 * s);
    ctx.quadraticCurveTo(fx - 4 * s, fy - 16 * s, fx, fy - 26 * s);
    ctx.fill();
  };
  switch (art) {
    case 'blade': case 'dagger': case 'jab': case 'kick':
      ctx.strokeStyle = '#e8eef2'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-20, 22); ctx.lineTo(20, -24); ctx.stroke();
      ctx.strokeStyle = colors.gem; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-26, 12); ctx.lineTo(-12, 28); ctx.stroke();
      flame(14, -16, 0.55, '#ff9a3c');
      break;
    case 'shield': case 'wall': case 'binding': case 'aegis': case 'mirror': case 'hand': case 'boot':
      ctx.fillStyle = colors.gem;
      ctx.beginPath();
      ctx.moveTo(0, -28); ctx.lineTo(24, -18); ctx.lineTo(22, 10);
      ctx.quadraticCurveTo(12, 26, 0, 30);
      ctx.quadraticCurveTo(-12, 26, -22, 10);
      ctx.lineTo(-24, -18);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#f3e5c3'; ctx.lineWidth = 3.4; ctx.stroke();
      ctx.fillStyle = '#f3e5c3';
      ctx.beginPath(); ctx.arc(0, -2, 7, 0, Math.PI * 2); ctx.fill();
      break;
    case 'flare': case 'pyre': case 'wildfire': case 'livingflame': case 'flame': case 'smoke':
      flame(0, 2, 1.25, '#e4572e');
      flame(-4, 8, 0.85, '#ff9a3c');
      flame(2, 14, 0.5, '#ffc46b');
      break;
    case 'lash': case 'arc': case 'storm': case 'route': case 'margin':
      ctx.strokeStyle = colors.gem; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(0, 6, 26, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.arc(0, 6, 17, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      flame(24, -16, 0.5, '#ff9a3c');
      break;
    case 'mark': case 'star': case 'dawn':
      ctx.fillStyle = '#ffc46b';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 11 : 27;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const px = Math.cos(a) * r; const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      break;
    case 'compass': case 'map': case 'atlas': case 'grand': case 'notes': case 'sketch': case 'pages': case 'book': case 'veil':
      ctx.fillStyle = '#f3e5c3';
      ctx.fillRect(-28, -20, 26, 40); ctx.fillRect(2, -20, 26, 40);
      ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 2.6;
      ctx.strokeRect(-28, -20, 26, 40); ctx.strokeRect(2, -20, 26, 40);
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-22, 10); ctx.quadraticCurveTo(-12, -12, -4, 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, 12); ctx.quadraticCurveTo(18, -14, 24, 0); ctx.stroke();
      break;
    case 'heart': case 'phoenix': case 'blood':
      ctx.fillStyle = '#e4572e';
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.quadraticCurveTo(-34, 2, -20, -18);
      ctx.quadraticCurveTo(-8, -30, 0, -14);
      ctx.quadraticCurveTo(8, -30, 20, -18);
      ctx.quadraticCurveTo(34, 2, 0, 26);
      ctx.fill();
      flame(0, 0, 0.55, '#ffc46b');
      break;
    case 'flask': case 'wind': case 'double':
      ctx.fillStyle = colors.gem;
      ctx.beginPath(); ctx.arc(0, 10, 19, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-6, -26, 12, 20);
      ctx.fillStyle = '#ffc46b';
      ctx.beginPath(); ctx.arc(-6, 4, 4.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, 14, 3.4, 0, Math.PI * 2); ctx.fill();
      break;
    default:
      flame(0, 4, 1.0, colors.gem);
      break;
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(29,21,14,0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

export function drawRelicGlyph(ctx, glyph, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#2b2016';
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = PAL.emberHot;
  ctx.strokeStyle = PAL.emberHot;
  const u = r / 16;
  ctx.scale(u, u);
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  switch (glyph) {
    case 'lantern': case 'candle': case 'vial':
      ctx.strokeRect(-6, -8, 12, 16);
      ctx.beginPath(); ctx.ellipse(0, 1, 3.4, 6, 0, 0, Math.PI * 2); ctx.fill();
      break;
    case 'compass':
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(4, 4); ctx.lineTo(0, 1); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill();
      break;
    case 'heart':
      ctx.beginPath();
      ctx.moveTo(0, 11);
      ctx.quadraticCurveTo(-14, 0, -8, -8);
      ctx.quadraticCurveTo(-3, -13, 0, -6);
      ctx.quadraticCurveTo(3, -13, 8, -8);
      ctx.quadraticCurveTo(14, 0, 0, 11);
      ctx.fill();
      break;
    case 'feather':
      ctx.beginPath();
      ctx.moveTo(-8, 12);
      ctx.quadraticCurveTo(-10, -10, 10, -13);
      ctx.quadraticCurveTo(8, 6, -8, 12);
      ctx.fill();
      break;
    case 'thorn': case 'spine':
      ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -12); ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(0, 6 - i * 7); ctx.lineTo(8, 1 - i * 7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 6 - i * 7); ctx.lineTo(-8, 1 - i * 7); ctx.stroke();
      }
      break;
    case 'page': case 'atlas': case 'seal':
      ctx.strokeRect(-9, -11, 18, 22);
      ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(5, -5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(5, 1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, 7); ctx.lineTo(2, 7); ctx.stroke();
      break;
    default:
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
      break;
  }
  ctx.restore();
}
