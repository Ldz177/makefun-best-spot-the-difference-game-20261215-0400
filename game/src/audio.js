// Synthesised sound effects with WebAudio — no audio assets, works fully offline.
// A soft two-note chime per find (rising with the streak), a low buzz for mistakes,
// a little arpeggio on victory, and quiet UI clicks. M toggles mute.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (muted) return null;
  try {
    ctx ??= new (globalThis.AudioContext || globalThis.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

/** Find chime: climbs the pentatonic ladder as the streak grows. */
export function playFind(streak = 0) {
  const base = SCALE[Math.min(streak, SCALE.length - 1)];
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.12);
}
export function playWrong() {
  tone(160, 0, 0.2, 'triangle', 0.14);
  tone(118, 0.05, 0.26, 'triangle', 0.12);
}
export function playHint() {
  tone(880, 0, 0.16, 'sine', 0.1);
  tone(1174.66, 0.1, 0.24, 'sine', 0.1);
}
export function playClick() { tone(660, 0, 0.07, 'triangle', 0.07); }
export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.11, 0.42, 'sine', 0.15));
  tone(261.63, 0, 0.7, 'triangle', 0.08);
}
export function playLose() {
  [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, i * 0.14, 0.34, 'triangle', 0.11));
}
