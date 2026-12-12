// main.js — boot Emberbound Atlas: read ?seed= / ?shot=, wire input,
// and run the render loop. No network, no libraries, works offline.
import { Game } from './engine.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = params.get('seed');
const seed = seedParam !== null && seedParam !== ''
  ? (Number.isNaN(Number(seedParam)) ? seedParam : Number(seedParam))
  : 20261212;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / canvas.width, window.innerHeight / canvas.height);
  canvas.style.width = `${Math.floor(canvas.width * scale)}px`;
  canvas.style.height = `${Math.floor(canvas.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const game = new Game(seed);
applyShot(game, params.get('shot'));
attachInput(game, canvas);

// Handle for playtests and curious cartographers.
window.ember = game;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.tickFx(now, dt);
  drawGame(game, ctx, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
