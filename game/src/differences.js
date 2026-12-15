// The difference engine: picks N well-spread entities from a scene and mutates each
// one on the right panel with one of 10 difference types. Pure logic (no DOM), so the
// Node test-suite imports this file directly to prove counts, spacing and determinism.

import { makeRng } from './rng.js';
import { buildScene, PANEL_W, PANEL_H } from './scenes.js';
import { entityRadius } from './entities.js';

export const DIFFERENCE_TYPES = [
  'missing', 'extra', 'colour', 'moved', 'resized',
  'flipped', 'pattern', 'count', 'text', 'light',
];
export const TYPE_LABELS = {
  missing: 'Vanished object', extra: 'Extra object', colour: 'Colour swap',
  moved: 'Moved object', resized: 'Resized object', flipped: 'Flipped object',
  pattern: 'Pattern change', count: 'Count change', text: 'Sign text change',
  light: 'Light on/off',
};

const SWAP_COLOURS = ['#e8483f', '#00bbf9', '#fee440', '#9b5de5', '#2a9d8f', '#ff8fab', '#4361ee', '#7fd069'];
const TEXT_SWAPS = { OPEN: 'SHUT', CAFE: 'TEA', FISH: 'CRAB', 'PIER 9': 'PIER 6', HOT: 'ICE', SALE: 'SOLD',
  TEA: 'CAFE', BOOKS: 'MAPS', PIES: 'CAKE', 'No.7': 'No.1', 'No.12': 'No.21', '24H': '12H',
  FRESH: 'STALE', TICKETS: 'TOKENS', BAKERY: 'BUTTER', SOUP: 'STEW', FERRY: 'CARGO', STARS: 'MOON',
  ALPINE: 'SUMMIT', FEST: 'FAIR', '福': '春', '春': '秋', '喜': '乐', '乐': '喜', '安': '平', '月': '日', '星': '云', '灯': '光' };

/** Which difference types read clearly on a given entity kind. */
export function applicableTypes(e) {
  const types = ['missing', 'colour', 'moved', 'resized'];
  if (['boat', 'bird', 'person', 'cat', 'fish', 'turtle', 'train', 'flag', 'kite', 'umbrella'].includes(e.kind)) types.push('flipped');
  if (['stall', 'balloon', 'umbrella', 'fish', 'house', 'cup', 'cat', 'flag', 'cloud'].includes(e.kind)) types.push('pattern');
  if (['flock', 'starcluster', 'house'].includes(e.kind)) types.push('count');
  if (['sign', 'lantern'].includes(e.kind)) types.push('text');
  if (['lamp', 'lantern', 'house', 'dome', 'train', 'jellyfish', 'planet', 'star'].includes(e.kind)) types.push('light');
  return types;
}

/** Mutate a clone of `e` for the right panel. Returns the right-panel entity or null. */
export function mutateEntity(e, type, rng) {
  const r = { ...e };
  switch (type) {
    case 'missing': return null;
    case 'colour': {
      let c = rng.pick(SWAP_COLOURS);
      if (c === e.c) c = SWAP_COLOURS[(SWAP_COLOURS.indexOf(c) + 3) % SWAP_COLOURS.length];
      r.c = c; r.c2 = rng.pick(SWAP_COLOURS);
      return r;
    }
    case 'moved': {
      const dx = rng.range(30, 44) * rng.sign();
      r.x = Math.max(30, Math.min(PANEL_W - 30, e.x + (e.x + dx > PANEL_W - 40 || e.x + dx < 40 ? -dx : dx)));
      r.y = Math.max(34, Math.min(PANEL_H - 30, e.y + rng.range(-14, 14)));
      return r;
    }
    case 'resized': r.s = e.s * (rng.chance(0.5) ? 1.5 : 0.58); return r;
    case 'flipped': r.flip = -(e.flip ?? 1); return r;
    case 'pattern': r.variant = e.variant === 1 ? 0 : 1; return r;
    case 'count': r.count = Math.max(1, (e.count ?? 3) + (rng.chance(0.5) ? 2 : -2)); return r;
    case 'text': r.text = TEXT_SWAPS[e.text] ?? 'NEW'; return r;
    case 'light': r.lit = !e.lit; return r;
    default: return r;
  }
}

/**
 * Generate a puzzle: scene + `count` differences, spaced at least ~64px apart so hit
 * circles never overlap, with types rotated for variety. Deterministic per seed.
 */
export function generatePuzzle(worldIndex, seed, count) {
  const scene = buildScene(worldIndex, seed);
  const rng = makeRng(`diffs:${scene.world.id}:${seed}:${count}`);
  const candidates = rng.shuffle(scene.entities.filter(
    (e) => !e.small && e.s >= 0.72 && e.x > 34 && e.x < PANEL_W - 34 && e.y > 36 && e.y < PANEL_H - 26));
  const extras = rng.shuffle(scene.extras);
  const diffs = [];
  const usedTypes = [];
  const farEnough = (x, y) => diffs.every((d) => Math.hypot(d.x - x, d.y - y) >= 66);

  const tryAdd = (e, forcedType) => {
    if (diffs.length >= count || !farEnough(e.x, e.y)) return false;
    const options = forcedType ? [forcedType] : applicableTypes(e);
    // Prefer a type not used yet, so a 10-difference board shows all 10 kinds.
    const fresh = options.filter((t) => !usedTypes.includes(t));
    const type = rng.pick(fresh.length ? fresh : options);
    const right = type === 'extra' ? { ...e } : mutateEntity(e, type, rng);
    const hx = type === 'moved' && right ? (e.x + right.x) / 2 : e.x;
    const hy = type === 'moved' && right ? (e.y + right.y) / 2 : e.y;
    diffs.push({
      id: diffs.length, type, label: TYPE_LABELS[type], entityId: e.id,
      x: hx, y: hy, r: Math.max(30, entityRadius(e) + 8),
      left: type === 'extra' ? null : e, right,
    });
    usedTypes.push(type);
    return true;
  };

  // One "extra object" difference first (from reserved extras), then entity mutations.
  if (count >= 5 && extras.length) tryAdd(extras[0], 'extra');
  for (const e of candidates) {
    if (diffs.length >= count) break;
    tryAdd(e);
  }
  // Relax spacing if a dense scene starved the picker.
  for (const e of candidates) {
    if (diffs.length >= count) break;
    if (diffs.some((d) => d.entityId === e.id)) continue;
    const saved = diffs.length;
    if (!tryAdd(e) && diffs.length === saved && diffs.every((d) => Math.hypot(d.x - e.x, d.y - e.y) >= 40)) {
      const type = rng.pick(applicableTypes(e));
      diffs.push({ id: diffs.length, type, label: TYPE_LABELS[type], entityId: e.id,
        x: e.x, y: e.y, r: Math.max(30, entityRadius(e) + 8), left: e, right: mutateEntity(e, type, rng) });
    }
  }
  return { scene, diffs, total: diffs.length };
}

/** Nearest unfound difference whose hit circle contains (x, y), else null. */
export function hitTest(diffs, found, x, y) {
  let best = null, bestDist = Infinity;
  for (const d of diffs) {
    if (found.has(d.id)) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

/** Quadrant (0..3) a difference sits in — what a hint pulses. */
export function quadrantOf(d) {
  return (d.y >= PANEL_H / 2 ? 2 : 0) + (d.x >= PANEL_W / 2 ? 1 : 0);
}

/** Difficulty ramp: campaign level 1..15 in a world asks for 5..12 differences. */
export function differencesForLevel(levelInWorld) {
  return Math.min(12, 5 + Math.floor((levelInWorld - 1) / 2));
}
