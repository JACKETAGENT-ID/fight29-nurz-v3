// audio.js — tiny WebAudio synth for hits, blocks, bells and the KO sting.
// No audio files: every sound is synthesized live, so the game loads nothing.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const c = ensureAudio();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type || 'square';
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(vol || 0.12, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export function sfxHit(heavy) {
  tone(heavy ? 140 : 220, 0.09, 'square', 0.16, 60);
  tone(heavy ? 90 : 160, 0.12, 'sawtooth', 0.1, 50);
}
export function sfxBlock() { tone(320, 0.06, 'triangle', 0.12, 240); }
export function sfxWhiff() { tone(500, 0.05, 'sine', 0.05, 300); }
export function sfxJump() { tone(300, 0.08, 'sine', 0.06, 520); }
export function sfxSuper() {
  tone(180, 0.35, 'sawtooth', 0.14, 720);
  tone(90, 0.4, 'square', 0.1, 360);
}
export function sfxBell() {
  tone(660, 0.9, 'sine', 0.12, 650);
  tone(990, 0.7, 'sine', 0.06, 980);
}
export function sfxKo() {
  tone(220, 0.5, 'sawtooth', 0.16, 40);
  tone(110, 0.6, 'square', 0.12, 30);
}
export function sfxSelect() { tone(440, 0.07, 'triangle', 0.1, 660); }
export function sfxRound() { tone(523, 0.15, 'triangle', 0.12); tone(784, 0.2, 'triangle', 0.12); }
