// main.js — boot and state machine for Tidebound Clash.
// Screens: menu → fighter select → arena select → fight → winner.
// ?shot=cover|ko|arena2|select renders one frozen frame for screenshots.
import { FIGHTERS, ARENAS } from './fighters.js';
import { newMatch, tick, ROUND_TIME } from './engine.js';
import { installInput, readPlayer, wasPressed, endFrame, P1_KEYS, P2_KEYS, isHeld } from './input.js';
import { drawArena, drawFighter, drawSparks, drawProjectiles, drawHud, drawCenterText, drawMenu, drawSelect, drawKoScreen, drawWinnerScreen } from './render.js';
import { ensureAudio, toggleMute, sfxSelect } from './audio.js';
import { applyShot, shotMatch } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let screen = 'menu'; // menu | select | fight
let menuSel = 0;
let mode = 'cpu';
let selStep = 0; // 0: P1 fighter, 1: P2 fighter, 2: arena
let p1i = 0, p2i = 1, arenaI = 0;
let m = null;
let t = 0;
let last = performance.now();
let acc = 0;

function modeLabel() {
  if (m) return m.mode === 'cpu' ? 'VS CPU' : m.mode === 'versus' ? '2 PLAYERS' : 'TRAINING';
  return mode === 'cpu' ? 'VS CPU' : mode === 'versus' ? '2 PLAYERS' : 'TRAINING';
}

function announce(text) { if (status) status.textContent = text; }

installInput((code) => {
  ensureAudio();
  if (code === 'KeyM') toggleMute();
  if (screen === 'menu') {
    if (code === 'ArrowUp' || code === 'KeyW') menuSel = (menuSel + 2) % 3;
    if (code === 'ArrowDown' || code === 'KeyS') menuSel = (menuSel + 1) % 3;
    if (code === 'Enter' || code === 'Space') {
      mode = menuSel === 0 ? 'cpu' : menuSel === 1 ? 'versus' : 'training';
      screen = 'select'; selStep = 0; p1i = 0; p2i = 1; arenaI = 0;
      sfxSelect();
      announce('Choose your fighter');
    }
  } else if (screen === 'select') {
    if (selStep === 0) {
      if (wasPressed('KeyA')) p1i = (p1i + FIGHTERS.length - 1) % FIGHTERS.length;
      if (wasPressed('KeyD')) p1i = (p1i + 1) % FIGHTERS.length;
      if (wasPressed('KeyF')) { selStep = 1; sfxSelect(); if (p2i === p1i) p2i = (p1i + 1) % FIGHTERS.length; }
    } else if (selStep === 1) {
      if (wasPressed('ArrowLeft')) p2i = (p2i + FIGHTERS.length - 1) % FIGHTERS.length;
      if (wasPressed('Comma')) {
        if (p2i === p1i) p2i = (p2i + 1) % FIGHTERS.length;
        selStep = 2; sfxSelect();
      }
    } else {
      if (wasPressed('KeyA')) arenaI = (arenaI + ARENAS.length - 1) % ARENAS.length;
      if (wasPressed('KeyD')) arenaI = (arenaI + 1) % ARENAS.length;
      if (wasPressed('KeyF')) {
        const p2id = mode === 'training' ? p1i : p2i;
        m = newMatch(FIGHTERS[p1i].id, FIGHTERS[p2id].id, ARENAS[arenaI].id, mode);
        screen = 'fight';
        sfxSelect();
        announce(FIGHTERS[p1i].name + ' versus ' + FIGHTERS[p2id].name + ' at ' + ARENAS[arenaI].name);
      }
    }
    if (wasPressed('Escape')) screen = 'menu';
  } else if (screen === 'fight' && m && m.phase === 'over') {
    if (code === 'Enter') {
      m = newMatch(m.p1.def.id, m.p2.def.id, m.arena.id, m.mode);
      announce('Rematch!');
    }
    if (code === 'Escape') { screen = 'menu'; m = null; }
  } else if (screen === 'fight' && m && m.mode === 'training' && wasPressed('KeyR')) {
    m = newMatch(m.p1.def.id, m.p2.def.id, m.arena.id, m.mode);
  }
});

function render() {
  ctx.clearRect(0, 0, 1280, 720);
  if (screen === 'menu') { drawMenu(ctx, t, menuSel); return; }
  if (screen === 'select') { drawSelect(ctx, t, FIGHTERS, p1i, p2i, arenaI, selStep, modeLabel()); return; }
  if (!m) return;
  ctx.save();
  if (m.shake > 0) ctx.translate((Math.random() - 0.5) * m.shake, (Math.random() - 0.5) * m.shake);
  drawArena(ctx, m.arena, t, m.bellWave);
  drawProjectiles(ctx, m.projectiles);
  drawFighter(ctx, m.p2, t);
  drawFighter(ctx, m.p1, t);
  drawSparks(ctx, m.sparks);
  ctx.restore();
  drawHud(ctx, m, modeLabel());
  if (m.phase === 'intro') {
    drawCenterText(ctx, 'ROUND ' + m.round, 300, 64, '#ffffff');
    drawCenterText(ctx, m.p1.def.name + '  VS  ' + m.p2.def.name, 360, 34, '#ffe66d');
    drawCenterText(ctx, m.arena.name, 410, 24, '#cfe8ff');
  }
  if (m.messageT > 0 && m.message) drawCenterText(ctx, m.message, 250, 56, '#ffe66d');
  if (m.bellWarn > 0) drawCenterText(ctx, '⚠ THE HARBOUR BELL — WAVE INCOMING ⚠', 200, 26, '#ffd76a');
  if (m.phase === 'ko') drawKoScreen(ctx, m);
  if (m.phase === 'over') drawWinnerScreen(ctx, m);
  if (m.mode === 'training' && m.phase === 'fight') {
    ctx.font = '16px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#cfe8ff';
    ctx.fillText('TRAINING — dummy stands still · R resets · P1 damage: ' + m.p2.lastDamage, 640, 700);
  }
}

// Screenshot mode: one deterministic frozen frame, then signal readiness.
if (shot) {
  if (shot === 'select') {
    screen = 'select'; selStep = 0; p1i = 0; p2i = 2; mode = 'versus';
    t = 120;
    render();
  } else {
    m = shotMatch(shot);
    applyShot(m, shot);
    screen = 'fight';
    t = 240;
    render();
  }
  window.__shotReady = true;
} else {
  function loop(now) {
    const dt = Math.min(100, now - last);
    last = now;
    acc += dt;
    t++;
    const STEP = 1000 / 60;
    while (acc >= STEP) {
      acc -= STEP;
      if (screen === 'fight' && m && m.phase !== 'over') {
        tick(m, readPlayer(P1_KEYS), readPlayer(P2_KEYS));
      }
      endFrame();
    }
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
