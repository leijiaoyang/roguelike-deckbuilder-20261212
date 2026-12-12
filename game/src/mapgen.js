// mapgen.js — the branching atlas: 15 floors of rooms ending in the boss.
// Every floor offers 3-4 rooms; edges connect each room to 1-2 rooms above,
// so the road ahead is always a real choice between risk and reward.
import { TUNING } from './config.js';

export function generateMap(rng) {
  const floors = TUNING.mapFloors;
  const rows = [];
  for (let f = 0; f < floors; f++) {
    const isBoss = f === floors - 1;
    const count = isBoss ? 1 : rng.int(3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: `f${f}n${i}`,
        floor: f,
        col: i,
        cols: count,
        type: 'battle',
        next: [],
        visited: false,
        x: 0, y: 0,
      });
    }
    rows.push(row);
  }
  // Connect each room upward to the nearest one or two rooms on the next floor.
  for (let f = 0; f < floors - 1; f++) {
    const cur = rows[f];
    const nxt = rows[f + 1];
    cur.forEach((node, i) => {
      const frac = cur.length === 1 ? 0.5 : i / (cur.length - 1);
      const centre = Math.round(frac * (nxt.length - 1));
      const targets = new Set([centre]);
      if (rng.chance(0.55)) {
        const side = centre + (rng.chance(0.5) ? -1 : 1);
        if (side >= 0 && side < nxt.length) targets.add(side);
      }
      node.next = [...targets].sort((a, b) => a - b).map((j) => nxt[j].id);
    });
    // Guarantee every room above is reachable from somewhere below.
    const reached = new Set(cur.flatMap((n) => n.next));
    nxt.forEach((node, j) => {
      if (!reached.has(node.id)) {
        const frac = nxt.length === 1 ? 0.5 : j / (nxt.length - 1);
        const from = cur[Math.round(frac * (cur.length - 1))];
        from.next.push(node.id);
        from.next.sort();
      }
    });
  }
  assignTypes(rng, rows, floors);
  layout(rows, floors);
  return { rows, floors };
}

function assignTypes(rng, rows, floors) {
  rows.forEach((row, f) => {
    row.forEach((node) => {
      if (f === floors - 1) { node.type = 'boss'; return; }
      if (f === 0) { node.type = 'battle'; return; }
      if (f === floors - 2) { node.type = rng.chance(0.7) ? 'rest' : 'shop'; return; }
      if (f === 7) { node.type = rng.chance(0.5) ? 'treasure' : 'rest'; return; }
      node.type = rng.weighted([
        ['battle', 46],
        ['event', 16],
        ['elite', f >= 3 ? 13 : 0],
        ['rest', 12],
        ['shop', 8],
        ['treasure', 5],
      ]);
    });
    // Keep a floor from being all elites or all shops: soften duplicates.
    const elites = row.filter((n) => n.type === 'elite');
    if (elites.length > 1) elites.slice(1).forEach((n) => { n.type = 'battle'; });
    const shops = row.filter((n) => n.type === 'shop');
    if (shops.length > 1) shops.slice(1).forEach((n) => { n.type = 'event'; });
  });
}

function layout(rows, floors) {
  // Map panel geometry (shared with render.js): x 330..950, boss at top.
  const left = 400, right = 880, top = 166, bottom = 706;
  rows.forEach((row, f) => {
    const y = bottom - (f / (floors - 1)) * (bottom - top);
    row.forEach((node, i) => {
      const frac = row.length === 1 ? 0.5 : i / (row.length - 1);
      node.x = left + frac * (right - left);
      node.y = y;
    });
  });
}

export function nodeById(map, id) {
  for (const row of map.rows) {
    for (const node of row) if (node.id === id) return node;
  }
  return null;
}

export function reachableFrom(map, currentId) {
  if (!currentId) return map.rows[0].map((n) => n.id);
  const cur = nodeById(map, currentId);
  return cur ? cur.next.slice() : [];
}
