// Deterministic screenshot staging: ?shot=1..4 (optionally &seed=) loads a fixed
// mid-game board — a different world and mode each time, several differences already
// ringed on both panels, several still hiding, and the REMAINING counter mid-count.
// Shot 4 also shows the hint quadrant pulse and the 2x magnifier lens in action.

export const SHOT_BOARDS = [
  { shot: 1, world: 0, seed: 'shot-harbour', diffCount: 9, found: 4, mode: 'campaign',
    title: 'Harbour at Dusk 7/15', modeName: 'Campaign', score: 2480, streak: 4, mistakes: 1,
    elapsed: 84, hintsLeft: 2 },
  { shot: 2, world: 1, seed: 'shot-market', diffCount: 10, found: 5, mode: 'daily',
    title: 'Daily Twin · Night Market', modeName: 'Daily Twin', score: 3150, streak: 5, mistakes: 0,
    elapsed: 97, hintsLeft: 3 },
  { shot: 3, world: 6, seed: 'shot-aquarium', diffCount: 11, found: 4, mode: 'zen',
    title: 'Zen · Coral Aquarium', modeName: 'Zen', score: 1960, streak: 3, mistakes: 2,
    elapsed: 143, hintsLeft: 2 },
  { shot: 4, world: 7, seed: 'shot-lantern', diffCount: 12, found: 5, mode: 'blitz',
    title: 'Blitz board 3 · Lantern Festival', modeName: 'Blitz 90', score: 4275, streak: 5, mistakes: 1,
    elapsed: 61, blitzLeft: 47, hintsLeft: 1, hint: true, lens: true },
];

/** Parse ?shot= from the URL; returns the staging board or null for normal play. */
export function shotFromUrl(search = globalThis.location?.search ?? '') {
  const params = new URLSearchParams(search);
  const n = Number(params.get('shot'));
  if (!Number.isInteger(n) || n < 1 || n > SHOT_BOARDS.length) return null;
  const board = { ...SHOT_BOARDS[n - 1] };
  if (params.get('seed')) board.seed = params.get('seed');
  return board;
}
