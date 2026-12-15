// Seeded randomness for Twinlight Atelier. Every puzzle, daily board and screenshot is
// reproducible from its seed string, so a campaign level is the same picture on every
// machine and the daily puzzle is identical for every player on that date.

/** Hash any seed string/number to a 32-bit integer (xmur3-style finaliser). */
export function hashSeed(seed) {
  let h = 1779033703 ^ String(seed).length;
  const s = String(seed);
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}

/** mulberry32: tiny fast PRNG with a full 2^32 period, good enough for scene layout. */
export function makeRng(seed) {
  let a = hashSeed(seed);
  const next = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (lo, hi) => lo + next() * (hi - lo),
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    sign: () => (next() < 0.5 ? -1 : 1),
    shuffle(arr) {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a2[i], a2[j]] = [a2[j], a2[i]];
      }
      return a2;
    },
  };
}

/** Deterministic daily seed, e.g. dailySeed(new Date()) -> "daily-2026-12-15". */
export function dailySeed(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `daily-${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}
