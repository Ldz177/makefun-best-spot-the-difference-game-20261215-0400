// Rendering: HUD bar, the two picture panels (painted to offscreen canvases so the
// magnifier lens can crop them), found-ring markers on BOTH panels, particle bursts,
// hint quadrant pulse, keyboard reticle, footer buttons and menu/win/album overlays.
// Logical size is 1280x480 — exactly the screenshot size, scaled to fit the window.

import { PANEL_W, PANEL_H, WORLDS, paintBackground } from './scenes.js';
import { paintEntity } from './entities.js';
import { MODES, ACHIEVEMENTS, TOTAL_PUZZLES, totalStars, formatTime } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 480;
export const PANELS = [
  { x: 16, y: 74, label: 'ORIGINAL' },
  { x: 648, y: 74, label: 'TWIN · spot the changes' },
];

const panelCanvas = [document.createElement('canvas'), document.createElement('canvas')];
for (const c of panelCanvas) { c.width = PANEL_W; c.height = PANEL_H; }

let buttons = [];
export function currentButtons() { return buttons; }
export function buttonAt(x, y) {
  return buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ?? null;
}
function addButton(id, x, y, w, h, label, opts = {}) {
  buttons.push({ id, x, y, w, h, label, ...opts });
}

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(ctx, str, x, y, font, col, align = 'left') {
  ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** Paint one panel (background + entities, right panel with difference mutations). */
function paintPanel(index, game, t) {
  const ctx = panelCanvas[index].getContext('2d');
  const { scene, diffs } = game;
  paintBackground(ctx, scene);
  const mutated = new Map();
  const extras = [];
  for (const d of diffs) {
    if (d.type === 'extra') extras.push(d.right);
    else mutated.set(d.entityId, d.right);
  }
  const list = scene.entities
    .map((e) => (index === 1 && mutated.has(e.id) ? mutated.get(e.id) : e))
    .filter(Boolean);
  if (index === 1) list.push(...extras);
  list.sort((a, b) => a.layer - b.layer || a.y - b.y);
  for (const e of list) paintEntity(ctx, e, t);
  return panelCanvas[index];
}

function drawHud(ctx, game) {
  const grad = ctx.createLinearGradient(0, 0, VIEW_W, 66);
  grad.addColorStop(0, '#171233'); grad.addColorStop(0.55, '#241a4d'); grad.addColorStop(1, '#3a1f52');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, 66);
  ctx.fillStyle = '#ffb703'; ctx.fillRect(0, 66, VIEW_W, 3);
  text(ctx, '✦ TWINLIGHT ATELIER', 18, 22, 'bold 21px system-ui, sans-serif', '#fff7e8');
  text(ctx, '120 puzzles · 8 worlds · 10 difference types · 5 modes', 18, 47, '12.5px system-ui, sans-serif', '#c9b8ff');
  const world = WORLDS[game.puzzle.world];
  text(ctx, `${world.icon} ${game.puzzle.title}`, 470, 22, 'bold 17px system-ui, sans-serif', '#ffe9a8', 'center');
  text(ctx, `${game.modeName} · seed ${String(game.puzzle.seed).slice(0, 18)}`, 470, 46, '12px system-ui, sans-serif', '#b9a8e8', 'center');

  const remaining = game.diffs.length - game.found.size;
  // The big REMAINING counter — the number the whole game is about.
  rr(ctx, 688, 8, 168, 50, 12);
  ctx.fillStyle = remaining === 0 ? '#2a9d8f' : '#e8483f'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'REMAINING', 772, 21, 'bold 11px system-ui, sans-serif', '#ffe3e0', 'center');
  text(ctx, String(remaining), 772, 43, 'bold 27px system-ui, sans-serif', '#ffffff', 'center');

  const pills = [
    ['FOUND', `${game.found.size}/${game.diffs.length}`],
    [game.puzzle.mode === 'blitz' ? 'BLITZ' : 'TIME',
      game.puzzle.mode === 'zen' ? '∞ zen' : formatTime(game.puzzle.mode === 'blitz' ? game.blitzLeft : game.elapsed)],
    ['SCORE', String(game.score)],
    ['STREAK', game.streak > 1 ? `🔥×${game.streak}` : '—'],
    ['HINTS', '💡'.repeat(Math.max(0, game.hintsLeft)) || 'none'],
  ];
  let x = 866;
  for (const [label, value] of pills) {
    const w = label === 'HINTS' ? 86 : 76;
    rr(ctx, x, 8, w - 6, 50, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.09)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1; ctx.stroke();
    text(ctx, label, x + (w - 6) / 2, 21, 'bold 10px system-ui, sans-serif', '#b9a8e8', 'center');
    text(ctx, value, x + (w - 6) / 2, 43, 'bold 16px system-ui, sans-serif', '#fff7e8', 'center');
    x += w;
  }
}

function drawMarkers(ctx, game, t) {
  for (const panel of PANELS) {
    for (const d of game.diffs) {
      if (!game.found.has(d.id)) continue;
      const x = panel.x + d.x, y = panel.y + d.y;
      const pulse = 1 + Math.sin(t * 4 + d.id) * 0.045;
      ctx.save();
      ctx.strokeStyle = '#2ee66b'; ctx.lineWidth = 3.4;
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 5;
      ctx.beginPath(); ctx.arc(x, y, Math.min(34, d.r - 2) * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(x, y, Math.min(34, d.r - 2) * pulse + 3.4, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#2ee66b';
      ctx.beginPath(); ctx.arc(x + Math.min(34, d.r - 2) * 0.72, y - Math.min(34, d.r - 2) * 0.72, 9, 0, Math.PI * 2); ctx.fill();
      text(ctx, '✓', x + Math.min(34, d.r - 2) * 0.72, y - Math.min(34, d.r - 2) * 0.72 + 0.5,
        'bold 12px system-ui, sans-serif', '#0b2e18', 'center');
      ctx.restore();
    }
  }
}

function drawEffects(ctx, game, t, now) {
  // hint quadrant pulse on both panels
  if (game.hintPulse && now < game.hintPulse.until) {
    const q = game.hintPulse.quadrant;
    const alpha = 0.16 + 0.13 * Math.sin(now / 130);
    for (const panel of PANELS) {
      ctx.fillStyle = `rgba(255,214,64,${alpha})`;
      rr(ctx, panel.x + (q % 2) * PANEL_W / 2 + 4, panel.y + Math.floor(q / 2) * PANEL_H / 2 + 4,
        PANEL_W / 2 - 8, PANEL_H / 2 - 8, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,214,64,0.85)'; ctx.lineWidth = 2.4; ctx.stroke();
    }
    const panel = PANELS[1];
    rr(ctx, panel.x + PANEL_W / 2 - 158, panel.y + PANEL_H - 38, 316, 28, 9);
    ctx.fillStyle = 'rgba(16,12,42,0.82)'; ctx.fill();
    text(ctx, '💡 hint: look in the glowing quarter', panel.x + PANEL_W / 2, panel.y + PANEL_H - 23.5,
      'bold 14px system-ui, sans-serif', '#ffe9a8', 'center');
  }
  // wrong-click red X marks
  for (const m of game.wrongMarks) {
    if (now > m.until) continue;
    const panel = PANELS[m.panel];
    const x = panel.x + m.x, y = panel.y + m.y;
    ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 11); ctx.lineTo(x + 11, y + 11);
    ctx.moveTo(x + 11, y - 11); ctx.lineTo(x - 11, y + 11);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  // particle bursts
  for (const p of game.particles) {
    const panel = PANELS[p.panel];
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(panel.x + p.x, panel.y + p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // keyboard reticle
  if (game.reticle.visible && game.screen === 'play') {
    const panel = PANELS[game.reticle.panel];
    const x = panel.x + game.reticle.x, y = panel.y + game.reticle.y;
    ctx.strokeStyle = '#ffd640'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    for (const [dx, dy] of [[-24, 0], [24, 0], [0, -24], [0, 24]]) {
      ctx.beginPath(); ctx.moveTo(x + dx * 0.72, y + dy * 0.72); ctx.lineTo(x + dx, y + dy); ctx.stroke();
    }
    ctx.fillStyle = '#ffd640'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  // magnifier lens: 2x crop of the panel under the mouse
  if (game.lens.on && game.screen === 'play') {
    const { panel: pi, x, y } = game.lens;
    const panel = PANELS[pi];
    const R = 80, zoom = 2.1;
    ctx.save();
    ctx.beginPath(); ctx.arc(panel.x + x, panel.y + y, R, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(panelCanvas[pi],
      x - R / zoom, y - R / zoom, (2 * R) / zoom, (2 * R) / zoom,
      panel.x + x - R, panel.y + y - R, 2 * R, 2 * R);
    ctx.restore();
    ctx.strokeStyle = '#ffd640'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(panel.x + x, panel.y + y, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(panel.x + x, panel.y + y, R + 3.4, 0, Math.PI * 2); ctx.stroke();
    const labelY = y - R - 14 < 14 ? panel.y + y + R + 16 : panel.y + y - R - 12;
    rr(ctx, panel.x + x - 42, labelY - 11, 84, 22, 8);
    ctx.fillStyle = 'rgba(16,12,42,0.82)'; ctx.fill();
    text(ctx, '◎ 2× lens', panel.x + x, labelY, 'bold 13px system-ui, sans-serif', '#ffe9a8', 'center');
  }
}

function drawFooter(ctx, game) {
  ctx.fillStyle = '#171233'; ctx.fillRect(0, 442, VIEW_W, 38);
  ctx.fillStyle = '#ffb703'; ctx.fillRect(0, 442, VIEW_W, 2);
  const acc = game.clicks ? Math.round((game.found.size / game.clicks) * 100) : 100;
  text(ctx, `Click either picture · mistakes ${game.mistakes} · accuracy ${acc}%`, 18, 461,
    '13px system-ui, sans-serif', '#c9b8ff');
  const defs = [
    ['hint', `💡 Hint (H) ×${game.hintsLeft}`], ['lens', `◎ Lens (Z) ${game.lens.on ? 'on' : 'off'}`],
    ['pause', '⏸ Pause (P)'], ['sound', game.save.muted ? '♪ Sound off (M)' : '♪ Sound on (M)'],
    ['menu', '☰ Worlds & modes'], ['album', '🏆 Album'],
  ];
  let x = 372;
  for (const [id, label] of defs) {
    const w = id === 'menu' ? 142 : id === 'album' ? 92 : 112;
    rr(ctx, x, 448, w - 8, 26, 8);
    ctx.fillStyle = game.hoverButton === id ? '#4a3680' : 'rgba(255,255,255,0.10)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1; ctx.stroke();
    text(ctx, label, x + (w - 8) / 2, 461.5, 'bold 12.5px system-ui, sans-serif', '#fff7e8', 'center');
    addButton(id, x, 448, w - 8, 26, label);
    x += w;
  }
  text(ctx, 'Arrows+Enter · Tab swaps', 1262, 461, '12px system-ui, sans-serif', '#8f7fc9', 'right');
}

function card(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, 18);
  ctx.fillStyle = 'rgba(23,18,51,0.94)'; ctx.fill();
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 2.4; ctx.stroke();
}
function bigButton(ctx, game, id, x, y, w, h, label, primary = false) {
  rr(ctx, x, y, w, h, 11);
  ctx.fillStyle = primary ? '#e8483f' : (game.hoverButton === id ? '#4a3680' : 'rgba(255,255,255,0.12)');
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.4; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 0.5, 'bold 15px system-ui, sans-serif', '#ffffff', 'center');
  addButton(id, x, y, w, h, label);
}

function drawMenu(ctx, game) {
  ctx.fillStyle = 'rgba(10,8,32,0.62)'; ctx.fillRect(0, 69, VIEW_W, 373);
  card(ctx, 150, 84, 980, 344);
  text(ctx, '✦ TWINLIGHT ATELIER — spot every difference', 640, 112, 'bold 25px system-ui, sans-serif', '#fff7e8', 'center');
  text(ctx, `Campaign progress: ${game.save.finished} finished · ⭐ ${totalStars(game.save)}/${TOTAL_PUZZLES * 3} stars · level ${Math.min(game.save.unlocked, TOTAL_PUZZLES)}/${TOTAL_PUZZLES} unlocked`,
    640, 140, '14px system-ui, sans-serif', '#c9b8ff', 'center');
  // mode buttons
  MODES.forEach((mode, i) => {
    const x = 186 + i * 184;
    bigButton(ctx, game, `mode:${mode.id}`, x, 158, 168, 58, mode.name, mode.id === 'campaign');
    text(ctx, mode.blurb, x + 84, 230, '10.5px system-ui, sans-serif', '#b9a8e8', 'center');
  });
  // world grid with per-world stars
  WORLDS.forEach((world, i) => {
    const x = 186 + (i % 4) * 232, y = 252 + Math.floor(i / 4) * 66;
    const stars = Array.from({ length: 15 }, (_, k) => game.save.stars[i * 15 + k] ?? 0).reduce((a, b) => a + b, 0);
    rr(ctx, x, y, 216, 56, 11);
    ctx.fillStyle = game.hoverButton === `world:${i}` ? '#4a3680' : 'rgba(255,255,255,0.09)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.stroke();
    text(ctx, `${world.icon} ${world.name}`, x + 14, y + 19, 'bold 14.5px system-ui, sans-serif', '#fff7e8');
    text(ctx, `15 puzzles · ⭐ ${stars}/45`, x + 14, y + 40, '12px system-ui, sans-serif', '#c9b8ff');
    addButton(`world:${i}`, x, y, 216, 56, world.name);
  });
  text(ctx, 'Click a mode, or a world to jump into its first unfinished puzzle · Esc closes',
    640, 408, '12.5px system-ui, sans-serif', '#8f7fc9', 'center');
}

function drawWin(ctx, game) {
  ctx.fillStyle = 'rgba(10,8,32,0.45)'; ctx.fillRect(0, 69, VIEW_W, 373);
  card(ctx, 390, 128, 500, 252);
  const w = game.winInfo;
  text(ctx, w.title, 640, 162, 'bold 27px system-ui, sans-serif', '#fff7e8', 'center');
  text(ctx, '⭐'.repeat(w.stars) + '☆'.repeat(3 - w.stars), 640, 198, '34px system-ui, sans-serif', '#ffd640', 'center');
  text(ctx, `${w.total} differences · ${formatTime(w.seconds)} · ${w.mistakes} mistakes · score ${w.score}`,
    640, 234, '15px system-ui, sans-serif', '#c9b8ff', 'center');
  text(ctx, w.note, 640, 260, '13.5px system-ui, sans-serif', '#ffe9a8', 'center');
  bigButton(ctx, game, 'next', 440, 288, 180, 48, '▶ Next puzzle (N)', true);
  bigButton(ctx, game, 'replay', 640, 288, 110, 48, '↻ Replay');
  bigButton(ctx, game, 'menu', 766, 288, 110, 48, '☰ Map');
}

function drawAlbum(ctx, game) {
  ctx.fillStyle = 'rgba(10,8,32,0.62)'; ctx.fillRect(0, 69, VIEW_W, 373);
  card(ctx, 230, 92, 820, 328);
  text(ctx, `🏆 Album — ${game.save.achievements.length}/${ACHIEVEMENTS.length} achievements · ⭐ ${totalStars(game.save)} campaign stars`,
    640, 122, 'bold 20px system-ui, sans-serif', '#fff7e8', 'center');
  ACHIEVEMENTS.forEach((a, i) => {
    const x = 266 + (i % 2) * 400, y = 150 + Math.floor(i / 2) * 48;
    const got = game.save.achievements.includes(a.id);
    rr(ctx, x, y, 384, 40, 10);
    ctx.fillStyle = got ? 'rgba(255,183,3,0.20)' : 'rgba(255,255,255,0.06)'; ctx.fill();
    text(ctx, `${a.icon} ${a.name}`, x + 14, y + 14, 'bold 14px system-ui, sans-serif', got ? '#ffe9a8' : '#8f7fc9');
    text(ctx, got ? '✓ earned' : a.goal, x + 14, y + 30, '11.5px system-ui, sans-serif', got ? '#c9b8ff' : '#6f5fa8');
  });
  text(ctx, 'Esc or click Album again to close', 640, 402, '12.5px system-ui, sans-serif', '#8f7fc9', 'center');
}

function drawPause(ctx, game) {
  ctx.fillStyle = 'rgba(10,8,32,0.55)'; ctx.fillRect(0, 69, VIEW_W, 373);
  card(ctx, 470, 150, 340, 190);
  text(ctx, '⏸ Paused', 640, 192, 'bold 27px system-ui, sans-serif', '#fff7e8', 'center');
  text(ctx, `${game.diffs.length - game.found.size} differences still hiding`, 640, 224, '14px system-ui, sans-serif', '#c9b8ff', 'center');
  bigButton(ctx, game, 'resume', 540, 248, 200, 46, '▶ Resume (P)', true);
  bigButton(ctx, game, 'menu', 540, 302, 200, 34, '☰ Worlds & modes');
}

/** Draw the whole frame. `t` seconds (idle motion), `now` ms (effect lifetimes). */
export function drawGame(ctx, game, t, now) {
  buttons = [];
  ctx.fillStyle = '#100c2a';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const shake = game.shakeUntil > now ? Math.sin(now / 18) * 4 : 0;
  for (let i = 0; i < 2; i++) {
    const panel = PANELS[i];
    const img = paintPanel(i, game, game.screen === 'pause' ? game.frozenT : t);
    ctx.save();
    rr(ctx, panel.x + shake, panel.y, PANEL_W, PANEL_H, 14);
    ctx.clip();
    ctx.drawImage(img, panel.x + shake, panel.y);
    ctx.restore();
    rr(ctx, panel.x + shake, panel.y, PANEL_W, PANEL_H, 14);
    ctx.strokeStyle = i === 1 ? '#ffb703' : 'rgba(255,255,255,0.5)';
    ctx.lineWidth = i === 1 ? 3 : 2;
    ctx.stroke();
    // panel label tab
    rr(ctx, panel.x + 10, panel.y + 9, i === 0 ? 104 : 196, 24, 8);
    ctx.fillStyle = 'rgba(16,12,42,0.72)'; ctx.fill();
    text(ctx, panel.label, panel.x + (i === 0 ? 62 : 108), panel.y + 21.5,
      'bold 12px system-ui, sans-serif', i === 1 ? '#ffd640' : '#dfe7f2', 'center');
  }
  drawMarkers(ctx, game, t);
  drawEffects(ctx, game, t, now);
  drawHud(ctx, game);
  drawFooter(ctx, game);
  if (game.message && now < game.message.until) {
    rr(ctx, 480, 82, 320, 34, 12);
    ctx.fillStyle = 'rgba(23,18,51,0.92)'; ctx.fill();
    ctx.strokeStyle = '#2ee66b'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, game.message.text, 640, 99.5, 'bold 15px system-ui, sans-serif', '#a7f3c0', 'center');
  }
  if (game.toast && now < game.toast.until) {
    rr(ctx, 430, 84, 420, 40, 12);
    ctx.fillStyle = 'rgba(23,18,51,0.95)'; ctx.fill();
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, game.toast.text, 640, 104.5, 'bold 15px system-ui, sans-serif', '#ffe9a8', 'center');
  }
  if (game.screen === 'menu') drawMenu(ctx, game);
  else if (game.screen === 'win') drawWin(ctx, game);
  else if (game.screen === 'album') drawAlbum(ctx, game);
  else if (game.screen === 'pause') drawPause(ctx, game);
}
