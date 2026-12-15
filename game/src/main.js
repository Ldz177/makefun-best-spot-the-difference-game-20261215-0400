// Twinlight Atelier — a spot-the-difference game with 120 campaign puzzles across
// 8 procedural worlds, 10 difference types and 5 modes (Campaign, Daily Twin, Zen,
// Blitz 90, Endless). Click either picture to ring a difference on both; wrong clicks
// cost time and break the streak; hints pulse a quadrant; Z toggles a 2x lens;
// arrows + Enter play entirely by keyboard. Progress, stars and achievements persist.

import { generatePuzzle, hitTest, quadrantOf } from './differences.js';
import { PANEL_W, PANEL_H, WORLDS } from './scenes.js';
import { drawGame, VIEW_W, VIEW_H } from './render.js';
import { attachInput } from './input.js';
import { shotFromUrl } from './shots.js';
import {
  MODES, LEVELS_PER_WORLD, TOTAL_PUZZLES, loadSave, storeSave, campaignPuzzle,
  modePuzzle, starsFor, findScore, checkAchievements, ACHIEVEMENTS,
} from './state.js';
import { playFind, playWrong, playHint, playClick, playWin, playLose, setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const save = loadSave();
setMuted(save.muted);

const game = {
  screen: 'play', save, modeName: 'Campaign', boardsThisRun: 0,
  puzzle: null, scene: null, diffs: [], found: new Set(),
  score: 0, streak: 0, bestStreak: 0, mistakes: 0, clicks: 0,
  hintsLeft: 3, hintsUsed: 0, elapsed: 0, blitzLeft: 90, lastFindAt: 0,
  particles: [], wrongMarks: [], hintPulse: null, shakeUntil: 0,
  lens: { on: false, panel: 1, x: PANEL_W / 2, y: PANEL_H / 2 },
  reticle: { visible: false, panel: 1, x: PANEL_W / 2, y: PANEL_H / 2 },
  hoverButton: null, message: null, toast: null, winInfo: null, frozenT: 0,
  staged: false,
};

function announce(text) { if (statusEl) statusEl.textContent = text; }
function toast(text, ms = 3200) { game.toast = { text, until: performance.now() + ms }; }

function startPuzzle(desc, keepScore = false) {
  const { scene, diffs } = generatePuzzle(desc.world, desc.seed, desc.diffCount);
  game.puzzle = desc;
  game.scene = scene;
  game.diffs = diffs;
  game.found = new Set();
  game.modeName = MODES.find((m) => m.id === desc.mode)?.name ?? desc.mode;
  if (!keepScore) { game.score = 0; game.boardsThisRun = 0; }
  game.streak = 0; game.bestStreak = 0; game.mistakes = 0; game.clicks = 0;
  game.hintsLeft = 3; game.hintsUsed = 0; game.elapsed = 0; game.lastFindAt = 0;
  if (desc.mode === 'blitz' && !keepScore) game.blitzLeft = 90;
  game.particles = []; game.wrongMarks = []; game.hintPulse = null;
  game.screen = 'play';
  announce(`${desc.title}: find ${diffs.length} differences. ${diffs.length} remaining.`);
}

function burst(panel, x, y) {
  const colors = ['#2ee66b', '#ffd640', '#ff8fab', '#6ec6e8', '#ffffff'];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 0.7 + Math.random() * 1.9;
    game.particles.push({ panel, x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 0.7,
      r: 2 + Math.random() * 2.6, life: 1, color: colors[i % colors.length] });
  }
}

function markAt(panel, x, y) {
  if (game.screen !== 'play') return;
  game.clicks++;
  const hit = hitTest(game.diffs, game.found, x, y);
  const now = performance.now();
  if (!hit) {
    game.mistakes++;
    game.streak = 0;
    game.wrongMarks.push({ panel, x, y, until: now + 1100 });
    game.shakeUntil = now + 260;
    if (game.puzzle.mode !== 'zen') game.elapsed += 5;
    if (game.puzzle.mode === 'blitz') game.blitzLeft = Math.max(0, game.blitzLeft - 4);
    playWrong();
    announce(`Not a difference. ${game.diffs.length - game.found.size} remaining.`);
    return;
  }
  game.found.add(hit.id);
  game.streak++;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const gained = findScore(game.streak, game.elapsed - game.lastFindAt);
  game.lastFindAt = game.elapsed;
  game.score += gained;
  if (game.puzzle.mode === 'blitz') game.blitzLeft += 6;
  burst(0, hit.x, hit.y);
  burst(1, hit.x, hit.y);
  playFind(game.streak);
  const remaining = game.diffs.length - game.found.size;
  game.message = { text: `✓ ${hit.label}  +${gained}`, until: now + 1600 };
  announce(`${hit.label} found. ${remaining} remaining.`);
  if (remaining === 0) finishPuzzle();
}

function finishPuzzle() {
  const desc = game.puzzle;
  const stars = starsFor({ seconds: game.elapsed, mistakes: game.mistakes, hints: game.hintsUsed, total: game.diffs.length });
  game.boardsThisRun++;
  save.finished++;
  let note = 'Every twin spotted. The atelier applauds.';
  if (desc.mode === 'campaign') {
    const prev = save.stars[desc.index] ?? 0;
    save.stars[desc.index] = Math.max(prev, stars);
    if (!save.best[desc.index] || game.elapsed < save.best[desc.index]) save.best[desc.index] = Math.floor(game.elapsed);
    save.unlocked = Math.max(save.unlocked, Math.min(TOTAL_PUZZLES, desc.index + 2));
    note = desc.index + 1 >= TOTAL_PUZZLES ? 'Campaign complete — all 120 puzzles cleared!'
      : `Level ${desc.index + 2} unlocked · ${WORLDS[Math.floor((desc.index + 1) / LEVELS_PER_WORLD)].name}`;
  }
  if (desc.mode === 'daily') { save.dailyDone = desc.seed; note = 'Daily Twin done — come back tomorrow for a new board.'; }
  if (desc.mode === 'blitz') note = `Blitz: ${game.boardsThisRun} board(s) cleared, ${Math.ceil(game.blitzLeft)}s still on the clock.`;
  const earned = checkAchievements(save, {
    mode: desc.mode, mistakes: game.mistakes, seconds: game.elapsed,
    bestStreak: game.bestStreak, total: game.diffs.length, boards: game.boardsThisRun,
  });
  storeSave(save);
  game.winInfo = {
    title: desc.mode === 'blitz' ? 'Board cleared!' : 'Puzzle complete!',
    stars, total: game.diffs.length, seconds: game.elapsed,
    mistakes: game.mistakes, score: game.score, note,
  };
  game.screen = 'win';
  playWin();
  if (earned.length) {
    const a = ACHIEVEMENTS.find((x) => x.id === earned[0]);
    toast(`🏆 Achievement: ${a.icon} ${a.name}`, 4200);
  }
  announce(`Puzzle complete with ${stars} stars.`);
}

function nextPuzzle() {
  const desc = game.puzzle;
  if (desc.mode === 'campaign') {
    startPuzzle(campaignPuzzle(Math.min(desc.index + 1, TOTAL_PUZZLES - 1)));
  } else if (desc.mode === 'daily') {
    startPuzzle(modePuzzle('endless', game.boardsThisRun, save), true);
  } else {
    startPuzzle(modePuzzle(desc.mode, game.boardsThisRun, save), desc.mode === 'blitz' || desc.mode === 'endless');
  }
}

function useHint() {
  if (game.screen !== 'play' || game.hintsLeft <= 0) return;
  const remaining = game.diffs.filter((d) => !game.found.has(d.id));
  if (!remaining.length) return;
  const target = remaining[Math.floor(Math.random() * remaining.length)];
  game.hintsLeft--;
  game.hintsUsed++;
  game.score = Math.max(0, game.score - 75);
  game.hintPulse = { quadrant: quadrantOf(target), until: performance.now() + 3600 };
  playHint();
  announce('Hint: a difference hides in the glowing quarter.');
}

function onButton(id) {
  playClick();
  if (id.startsWith('mode:')) { startPuzzle(modePuzzle(id.slice(5), 0, save)); return; }
  if (id.startsWith('world:')) {
    const world = Number(id.slice(6));
    let index = world * LEVELS_PER_WORLD;
    while (index < (world + 1) * LEVELS_PER_WORLD - 1 && save.stars[index]) index++;
    startPuzzle(campaignPuzzle(index));
    return;
  }
  switch (id) {
    case 'hint': useHint(); break;
    case 'lens': game.lens.on = !game.lens.on; break;
    case 'pause': if (game.screen === 'play') { game.screen = 'pause'; game.frozenT = performance.now() / 1000; } break;
    case 'resume': game.screen = 'play'; break;
    case 'sound':
      save.muted = !save.muted; setMuted(save.muted); storeSave(save);
      toast(save.muted ? '♪ Sound off' : '♪ Sound on', 1400);
      break;
    case 'menu': game.screen = game.screen === 'menu' ? 'play' : 'menu'; break;
    case 'album': game.screen = game.screen === 'album' ? 'play' : 'album'; break;
    case 'next': nextPuzzle(); break;
    case 'replay': startPuzzle(game.puzzle); break;
    default: break;
  }
}

function onKey(key, shift) {
  const step = shift ? 42 : 16;
  const r = game.reticle;
  switch (key) {
    case 'ArrowLeft': r.visible = true; r.x = Math.max(8, r.x - step); break;
    case 'ArrowRight': r.visible = true; r.x = Math.min(PANEL_W - 8, r.x + step); break;
    case 'ArrowUp': r.visible = true; r.y = Math.max(8, r.y - step); break;
    case 'ArrowDown': r.visible = true; r.y = Math.min(PANEL_H - 8, r.y + step); break;
    case 'Tab': r.visible = true; r.panel = 1 - r.panel; break;
    case 'Enter': case ' ':
      if (game.screen === 'win') nextPuzzle();
      else if (r.visible) markAt(r.panel, r.x, r.y);
      break;
    case 'h': case 'H': useHint(); break;
    case 'z': case 'Z': game.lens.on = !game.lens.on; break;
    case 'p': case 'P':
      if (game.screen === 'play') { game.screen = 'pause'; game.frozenT = performance.now() / 1000; }
      else if (game.screen === 'pause') game.screen = 'play';
      break;
    case 'm': case 'M': onButton('sound'); break;
    case 'n': case 'N': if (game.screen === 'win' || game.screen === 'play') nextPuzzle(); break;
    case 'Escape':
      if (game.screen !== 'play') game.screen = 'play';
      else game.lens.on = false;
      break;
    default: break;
  }
}

attachInput(canvas, {
  onHover(x, y, point, button) {
    game.hoverButton = button?.id ?? null;
    if (point) {
      game.lens.panel = point.panel;
      game.lens.x = point.x;
      game.lens.y = point.y;
      canvas.style.cursor = 'crosshair';
    } else {
      canvas.style.cursor = button ? 'pointer' : 'default';
    }
  },
  onPanelClick: markAt,
  onButton,
  onKey,
});

/** Stage a deterministic mid-game board for screenshots (?shot=1..4). */
function stageShot(board) {
  game.staged = true;
  startPuzzle({
    mode: board.mode, index: board.mode === 'campaign' ? 6 : -1, world: board.world,
    level: 7, seed: board.seed, diffCount: board.diffCount, title: board.title,
  });
  game.modeName = board.modeName;
  // Ring the most spread-out differences first so markers read across both panels.
  const sorted = game.diffs.slice().sort((a, b) => (a.x + a.y * 1.7) - (b.x + b.y * 1.7));
  const step = Math.max(1, Math.floor(sorted.length / board.found));
  for (let i = 0; i < board.found; i++) game.found.add(sorted[Math.min(sorted.length - 1, i * step)].id);
  game.score = board.score;
  game.streak = board.streak;
  game.bestStreak = board.streak;
  game.mistakes = board.mistakes;
  game.clicks = board.found + board.mistakes;
  game.elapsed = board.elapsed;
  game.blitzLeft = board.blitzLeft ?? 90;
  game.hintsLeft = board.hintsLeft;
  const firstFound = game.diffs.find((d) => game.found.has(d.id));
  if (firstFound) { burst(0, firstFound.x, firstFound.y); burst(1, firstFound.x, firstFound.y); }
  if (board.hint) {
    const target = game.diffs.find((d) => !game.found.has(d.id));
    if (target) game.hintPulse = { quadrant: quadrantOf(target), until: performance.now() + 600000 };
  }
  if (board.lens) {
    const target = game.diffs.filter((d) => !game.found.has(d.id))[1] ??
      game.diffs.find((d) => !game.found.has(d.id));
    game.lens.on = true;
    game.lens.panel = 1;
    if (target) { game.lens.x = Math.max(96, Math.min(PANEL_W - 96, target.x)); game.lens.y = Math.max(108, Math.min(PANEL_H - 96, target.y)); }
  }
  game.reticle.visible = board.shot === 2;
  if (board.shot === 2) {
    const target = game.diffs.find((d) => !game.found.has(d.id));
    if (target) {
      game.reticle.panel = 0;
      game.reticle.x = Math.max(34, Math.min(PANEL_W - 34, target.x + 52));
      game.reticle.y = Math.max(34, Math.min(PANEL_H - 34, target.y - 30));
    }
  }
}

const shot = shotFromUrl();
if (shot) stageShot(shot);
else startPuzzle(campaignPuzzle(Math.min(save.unlocked - 1, TOTAL_PUZZLES - 1)));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (game.screen === 'play' && !game.staged) {
    game.elapsed += dt;
    if (game.puzzle.mode === 'blitz') {
      game.blitzLeft -= dt;
      if (game.blitzLeft <= 0) {
        game.blitzLeft = 0;
        game.winInfo = { title: "Time's up!", stars: game.boardsThisRun >= 3 ? 3 : game.boardsThisRun >= 1 ? 2 : 1,
          total: game.diffs.length, seconds: game.elapsed, mistakes: game.mistakes, score: game.score,
          note: `Blitz run over: ${game.boardsThisRun} board(s) cleared.` };
        game.screen = 'win';
        playLose();
      }
    }
  }
  for (const p of game.particles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.life -= dt * (game.staged ? 0.12 : 1.15);
  }
  game.particles = game.particles.filter((p) => p.life > 0);
  drawGame(ctx, game, now / 1000, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
