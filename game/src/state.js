// Campaign structure, game modes, achievements and localStorage persistence.
// Content volume: 8 worlds x 15 levels = 120 campaign puzzles, plus Daily, Zen,
// Blitz and Endless procedural boards — every board generated from a seed.

import { WORLDS } from './scenes.js';
import { differencesForLevel } from './differences.js';
import { dailySeed } from './rng.js';

export const LEVELS_PER_WORLD = 15;
export const TOTAL_PUZZLES = WORLDS.length * LEVELS_PER_WORLD; // 120

export const MODES = [
  { id: 'campaign', name: 'Campaign', blurb: '120 puzzles · 8 worlds · earn 360 stars' },
  { id: 'daily', name: 'Daily Twin', blurb: 'One seeded board a day, same for everyone' },
  { id: 'zen', name: 'Zen', blurb: 'No timer, no penalties, pure looking' },
  { id: 'blitz', name: 'Blitz 90', blurb: '90 seconds, chain boards, +6s per find' },
  { id: 'endless', name: 'Endless', blurb: 'Procedural boards forever, rising counts' },
];

export const ACHIEVEMENTS = [
  { id: 'first', icon: '👁', name: 'First Glance', goal: 'Finish your first puzzle' },
  { id: 'sharp', icon: '🎯', name: 'Sharpshooter', goal: 'Finish a puzzle with no mistakes' },
  { id: 'swift', icon: '⚡', name: 'Swift Eyes', goal: 'Finish in under 60 seconds' },
  { id: 'streak', icon: '🔥', name: 'On Fire', goal: 'Reach a 6-find streak' },
  { id: 'world', icon: '🗺', name: 'World Walker', goal: 'Clear all 15 levels of a world' },
  { id: 'collector', icon: '⭐', name: 'Star Collector', goal: 'Bank 60 campaign stars' },
  { id: 'daily', icon: '📅', name: 'Daily Devotee', goal: 'Finish the Daily Twin' },
  { id: 'blitz', icon: '⏱', name: 'Blitz Brain', goal: 'Clear 3 boards in one Blitz run' },
  { id: 'hawk', icon: '🦅', name: 'Hawk Eye', goal: 'Clear a 12-difference board' },
  { id: 'album', icon: '🏆', name: 'Atelier Master', goal: 'Finish 40 puzzles in total' },
];

const SAVE_KEY = 'twinlight-atelier-v1';

export function loadSave() {
  const fallback = { stars: {}, best: {}, unlocked: 1, finished: 0, achievements: [], muted: false, dailyDone: '' };
  try {
    const raw = globalThis.localStorage?.getItem(SAVE_KEY);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch { return fallback; }
}
export function storeSave(save) {
  try { globalThis.localStorage?.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* private mode */ }
}

/** Campaign puzzle descriptor for a global index 0..119. */
export function campaignPuzzle(index) {
  const world = Math.floor(index / LEVELS_PER_WORLD) % WORLDS.length;
  const level = (index % LEVELS_PER_WORLD) + 1;
  return {
    mode: 'campaign', index, world, level,
    seed: `campaign-${index}`,
    diffCount: differencesForLevel(level),
    title: `${WORLDS[world].name} ${level}/15`,
  };
}

/** Board descriptor for any mode; `n` counts boards played this run (Blitz/Endless). */
export function modePuzzle(mode, n = 0, save = loadSave()) {
  if (mode === 'campaign') return campaignPuzzle(Math.min(save.unlocked - 1, TOTAL_PUZZLES - 1));
  if (mode === 'daily') {
    const seed = dailySeed();
    const day = Number(seed.slice(-2));
    return { mode, index: -1, world: day % WORLDS.length, level: 0, seed, diffCount: 10, title: `Daily Twin · ${seed.slice(6)}` };
  }
  if (mode === 'zen') {
    const world = n % WORLDS.length;
    return { mode, index: -1, world, level: 0, seed: `zen-${Date.now()}-${n}`, diffCount: 8, title: `Zen · ${WORLDS[world].name}` };
  }
  if (mode === 'blitz') {
    const world = (n * 3 + 1) % WORLDS.length;
    return { mode, index: -1, world, level: 0, seed: `blitz-${Date.now()}-${n}`, diffCount: Math.min(12, 6 + n), title: `Blitz board ${n + 1}` };
  }
  const world = (n * 5 + 2) % WORLDS.length;
  return { mode: 'endless', index: -1, world, level: 0, seed: `endless-${Date.now()}-${n}`,
    diffCount: Math.min(12, 5 + Math.floor(n / 2)), title: `Endless ${n + 1} · ${WORLDS[world].name}` };
}

/** 1-3 stars from time, mistakes and hints. */
export function starsFor({ seconds, mistakes, hints, total }) {
  let stars = 3;
  if (mistakes >= 2 || hints >= 2 || seconds > total * 22) stars = 2;
  if (mistakes >= 5 || hints >= 4 || seconds > total * 40) stars = 1;
  return stars;
}

/** Score for one find: base + streak bonus + speed bonus, minus hint debt. */
export function findScore(streak, secondsSinceLast) {
  return 100 + Math.min(200, streak * 25) + Math.max(0, 60 - Math.floor(secondsSinceLast) * 4);
}

export function totalStars(save) {
  return Object.values(save.stars).reduce((a, b) => a + b, 0);
}

/** Award any newly-earned achievements; returns the new ones for a toast. */
export function checkAchievements(save, run) {
  const earned = [];
  const has = (id) => save.achievements.includes(id);
  const give = (id, ok) => { if (ok && !has(id)) { save.achievements.push(id); earned.push(id); } };
  give('first', save.finished >= 1);
  give('sharp', run.mistakes === 0);
  give('swift', run.seconds < 60 && run.mode !== 'zen');
  give('streak', run.bestStreak >= 6);
  give('world', WORLDS.some((_, w) =>
    Array.from({ length: LEVELS_PER_WORLD }, (_, i) => save.stars[w * LEVELS_PER_WORLD + i]).every(Boolean)));
  give('collector', totalStars(save) >= 60);
  give('daily', run.mode === 'daily');
  give('blitz', run.mode === 'blitz' && run.boards >= 3);
  give('hawk', run.total >= 12);
  give('album', save.finished >= 40);
  return earned;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
