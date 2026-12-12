// main.ts — hand Emberbound Atlas in: copy game/ and screenshots/ to the
// output directory and write dossier.json with the kit's buildDossier.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The caps this bounty grades with (see RULES.txt: dossier text cap,
// 3-4 screenshots of at most 256 KiB, game tree limits).
const CAPS = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// Fail fast with a readable reason instead of a half-written output.
if (!existsSync(join(here, 'game', 'index.html'))) {
  fail('game/index.html is missing — the game must live under game/');
}
const shotsDir = join(here, 'screenshots');
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((name) => /\.(png|jpe?g)$/i.test(name)).sort()
  : [];
if (shots.length < 3 || shots.length > 4) {
  fail(`screenshots/ must hold 3 or 4 images, found ${shots.length}`);
}
for (const name of shots) {
  const bytes = statSync(join(shotsDir, name)).size;
  if (bytes > CAPS.screenshots.max_bytes) {
    fail(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
  }
}

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(here, CAPS);
if (dossier.byteLength > 1536 * 1024) {
  fail(`dossier.json would be ${dossier.byteLength} bytes, over the 1.5 MiB gate cap`);
}
writeFileSync(join(outDir, 'dossier.json'), dossier);

// Summarise what was handed in so a human can sanity-check the output.
const countFiles = (dir: string): { files: number; bytes: number } => {
  let files = 0;
  let bytes = 0;
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, name.name);
    if (name.isDirectory()) {
      const sub = countFiles(path);
      files += sub.files;
      bytes += sub.bytes;
    } else {
      files++;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
};
const gameStats = countFiles(join(here, 'game'));
console.log(
  `Emberbound Atlas handed in: game/ (${gameStats.files} files, ${gameStats.bytes} bytes) `
  + `+ ${shots.length} screenshots copied, dossier.json ${dossier.byteLength} bytes `
  + `written to ${outDir}`,
);
