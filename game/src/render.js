// render.js — every pixel of Tidebound Clash: arenas, fighter silhouettes,
// hit sparks, HUD, menus, select screens and the KO/winner screen.
// All art is drawn in code; the game ships no image files.
import { FIGHTERS, ARENAS } from './fighters.js';
import { FLOOR_Y } from './engine.js';

const W = 1280, H = 720;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function skyGradient(c, arena) {
  const g = c.createLinearGradient(0, 0, 0, FLOOR_Y);
  g.addColorStop(0, arena.sky[0]);
  g.addColorStop(0.55, arena.sky[1]);
  g.addColorStop(1, arena.sky[2]);
  return g;
}

export function drawArena(c, arena, t, bellWave) {
  c.fillStyle = skyGradient(c, arena);
  c.fillRect(0, 0, W, FLOOR_Y + 40);
  // Sun / moon.
  c.fillStyle = arena.sun;
  c.beginPath(); c.arc(arena.sunX * W, arena.sunY * H, 46, 0, Math.PI * 2); c.fill();
  c.globalAlpha = 0.25;
  c.beginPath(); c.arc(arena.sunX * W, arena.sunY * H, 70, 0, Math.PI * 2); c.fill();
  c.globalAlpha = 1;
  if (arena.id === 'docks') {
    // Distant ships and masts.
    c.fillStyle = '#1d2f45';
    for (const [sx, sh] of [[120, 70], [980, 90], [1120, 60]]) {
      c.fillRect(sx, 330 - sh, 130, sh);
      c.fillRect(sx + 60, 330 - sh - 70, 6, 70);
      c.beginPath(); c.moveTo(sx + 66, 330 - sh - 70); c.lineTo(sx + 110, 330 - sh - 20); c.lineTo(sx + 66, 330 - sh - 20); c.closePath(); c.fill();
    }
    // Sea with moving glints.
    c.fillStyle = arena.sea;
    c.fillRect(0, 380, W, 90);
    c.fillStyle = arena.seaLight;
    for (let i = 0; i < 26; i++) {
      const gx = ((i * 137 + t * 12) % (W + 120)) - 60;
      c.globalAlpha = 0.35;
      c.fillRect(gx, 395 + (i % 5) * 14, 46, 3);
    }
    c.globalAlpha = 1;
    // Gulls.
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const gx = ((i * 311 + t * 22) % (W + 80)) - 40;
      const gy = 90 + i * 26 + Math.sin(t / 30 + i) * 8;
      c.beginPath(); c.moveTo(gx - 10, gy); c.quadraticCurveTo(gx, gy - 7, gx + 10, gy); c.stroke();
    }
  } else {
    // Lantern market: hanging paper lanterns and rooftops.
    c.fillStyle = '#101830';
    for (const [rx, rw, rh] of [[0, 220, 130], [300, 260, 100], [760, 240, 120], [1080, 200, 90]]) {
      c.fillRect(rx, 470 - rh, rw, rh);
      c.beginPath(); c.moveTo(rx - 10, 470 - rh); c.lineTo(rx + rw / 2, 470 - rh - 34); c.lineTo(rx + rw + 10, 470 - rh); c.closePath(); c.fill();
    }
    for (let i = 0; i < 9; i++) {
      const lx = 90 + i * 140;
      const ly = 120 + (i % 3) * 34 + Math.sin(t / 40 + i) * 4;
      const col = ['#ff5e7a', '#ffb347', '#ff8a5c'][i % 3];
      c.strokeStyle = 'rgba(0,0,0,0.6)'; c.beginPath(); c.moveTo(lx, 60); c.lineTo(lx, ly - 22); c.stroke();
      c.fillStyle = col;
      c.beginPath(); c.ellipse(lx, ly, 20, 26, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.85)';
      c.fillRect(lx - 2, ly - 30, 4, 60);
    }
    // Rain streaks.
    c.strokeStyle = 'rgba(180,200,255,0.35)'; c.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      const rx = (i * 97 + t * 9) % W;
      const ry = (i * 53 + t * 17) % 480;
      c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 6, ry + 18); c.stroke();
    }
  }
  // Tide wave wash when the bell's wave hits.
  if (bellWave > 0) {
    c.fillStyle = 'rgba(140,220,255,0.35)';
    c.fillRect(0, FLOOR_Y - 60 - (45 - bellWave), W, 60 + (45 - bellWave));
  }
  // Wooden dock / wet stone floor.
  c.fillStyle = arena.floorTop; c.fillRect(0, FLOOR_Y, W, 14);
  c.fillStyle = arena.floor; c.fillRect(0, FLOOR_Y + 14, W, H - FLOOR_Y - 14);
  c.fillStyle = arena.plank;
  for (let x = 0; x < W; x += 86) c.fillRect(x, FLOOR_Y + 2, 3, 118);
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, FLOOR_Y + 14, W, 4);
  // Bell tower on the docks arena.
  if (arena.id === 'docks') {
    c.fillStyle = '#3a2c22'; c.fillRect(60, 300, 54, 300);
    c.fillStyle = '#2a1f18'; c.beginPath(); c.moveTo(48, 300); c.lineTo(87, 258); c.lineTo(126, 300); c.closePath(); c.fill();
    c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(87, 330, 16, 0, Math.PI * 2); c.fill();
  }
}

// --- Fighter silhouettes: each one a distinct shape and colour. ---
export function drawFighter(c, f, t) {
  const d = f.def;
  const x = f.x, y = f.y;
  const flash = f.flash > 0;
  const crouch = f.crouching || (f.state === 'attack' && f.attack && f.attack.mv.low);
  const hScale = crouch ? 0.72 : 1;
  const h = d.height * 1.3 * hScale;
  const w = d.width * 1.3;
  const dir = f.facing;
  const bob = f.state === 'idle' ? Math.sin(t / 24 + x) * 2 : 0;
  const walkSwing = f.state === 'walk' ? Math.sin(t / 6) * 6 : 0;

  c.save();
  c.translate(x, y);
  // Shadow.
  c.fillStyle = 'rgba(0,0,0,0.35)';
  c.beginPath(); c.ellipse(0, 4, w * 0.75, 7, 0, 0, Math.PI * 2); c.fill();
  if (flash) { c.globalAlpha = 0.85; c.fillStyle = '#ffffff'; }
  // Legs.
  c.fillStyle = flash ? '#fff' : d.dark;
  const legSpread = f.state === 'walk' ? walkSwing : 4;
  c.fillRect(-w * 0.28 - legSpread * 0.4, -h * 0.28, w * 0.2, h * 0.28);
  c.fillRect(w * 0.08 + legSpread * 0.4, -h * 0.28, w * 0.2, h * 0.28);
  // Torso.
  c.fillStyle = flash ? '#fff' : d.color;
  rr(c, -w / 2, -h * 0.78 + bob, w, h * 0.52, 10); c.fill();
  // Belt / sash.
  c.fillStyle = flash ? '#fff' : d.accent;
  c.fillRect(-w / 2, -h * 0.34 + bob, w, 7);
  // Head.
  c.fillStyle = flash ? '#fff' : d.light;
  c.beginPath(); c.arc(0, -h * 0.86 + bob, w * 0.32, 0, Math.PI * 2); c.fill();
  // Eyes (facing direction).
  c.fillStyle = '#14100c';
  c.fillRect(dir * w * 0.08, -h * 0.88 + bob, 5, 5);
  // Fighter-specific silhouette pieces.
  c.fillStyle = flash ? '#fff' : d.dark;
  if (d.id === 'marin') {
    // Wave crest hair + trident held forward.
    c.beginPath(); c.moveTo(-w * 0.3, -h * 0.95 + bob); c.quadraticCurveTo(0, -h * 1.12 + bob, w * 0.32, -h * 0.94 + bob); c.quadraticCurveTo(0, -h * 0.98 + bob, -w * 0.3, -h * 0.95 + bob); c.fill();
    c.fillStyle = flash ? '#fff' : '#dfe9f2';
    c.fillRect(dir * w * 0.3, -h * 0.7 + bob, 5, h * 0.42);
    c.beginPath(); c.moveTo(dir * w * 0.3, -h * 0.72 + bob); c.lineTo(dir * w * 0.3 + dir * 16, -h * 0.86 + bob); c.lineTo(dir * w * 0.3 + dir * 6, -h * 0.66 + bob); c.closePath(); c.fill();
  } else if (d.id === 'kip') {
    // Spiky lightning hair + scarf trailing behind.
    c.fillStyle = flash ? '#fff' : d.accent;
    for (let i = -1; i <= 1; i++) {
      c.beginPath(); c.moveTo(i * 10 - 6, -h * 0.92 + bob); c.lineTo(i * 10, -h * 1.14 + bob); c.lineTo(i * 10 + 7, -h * 0.92 + bob); c.closePath(); c.fill();
    }
    c.fillStyle = flash ? '#fff' : '#ff5e3a';
    c.beginPath(); c.moveTo(-dir * w * 0.4, -h * 0.8 + bob); c.lineTo(-dir * (w * 0.4 + 26), -h * 0.72 + bob + Math.sin(t / 5) * 4); c.lineTo(-dir * w * 0.4, -h * 0.68 + bob); c.closePath(); c.fill();
  } else if (d.id === 'fern') {
    // Leaf crown + wide skirt.
    c.fillStyle = flash ? '#fff' : d.dark;
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.ellipse(i * 8, -h * 0.98 + bob, 6, 12, i * 0.35, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = flash ? '#fff' : d.color;
    c.beginPath(); c.moveTo(-w * 0.5, -h * 0.3 + bob); c.lineTo(w * 0.5, -h * 0.3 + bob); c.lineTo(w * 0.72, 0); c.lineTo(-w * 0.72, 0); c.closePath(); c.fill();
  } else {
    // Grit: broad shoulders, anchor on the back, beard.
    c.fillStyle = flash ? '#fff' : d.dark;
    rr(c, -w * 0.72, -h * 0.82 + bob, w * 1.44, h * 0.3, 12); c.fill();
    c.fillStyle = flash ? '#fff' : '#8a97a3';
    c.fillRect(-dir * w * 0.55, -h * 0.95 + bob, 8, h * 0.5);
    c.beginPath(); c.arc(-dir * w * 0.55 + 4, -h * 0.42 + bob, 12, 0, Math.PI * 2); c.fill();
    c.fillStyle = flash ? '#fff' : '#e8e0d0';
    c.beginPath(); c.arc(dir * w * 0.1, -h * 0.72 + bob, w * 0.26, 0, Math.PI); c.fill();
  }
  // Attack arm / weapon swing.
  if (f.state === 'attack' && f.attack) {
    const mv = f.attack.mv;
    const prog = Math.min(1, f.stateT / (mv.startup + mv.active));
    const reach = Math.min(mv.range, 170) * (0.4 + 0.6 * prog);
    const ay = -h * (mv.low ? 0.35 : 0.62) + bob;
    c.strokeStyle = flash ? '#fff' : d.accent;
    c.lineWidth = mv.dmg >= 12 ? 9 : 6;
    c.beginPath(); c.moveTo(dir * w * 0.3, ay); c.lineTo(dir * (w * 0.3 + reach), ay - (mv.low ? 0 : 6)); c.stroke();
    // Weapon tip.
    c.fillStyle = flash ? '#fff' : d.light;
    c.beginPath(); c.arc(dir * (w * 0.3 + reach), ay - (mv.low ? 0 : 6), 7, 0, Math.PI * 2); c.fill();
  }
  // Block shield.
  if (f.state === 'block' || f.state === 'blockstun') {
    c.strokeStyle = 'rgba(180,230,255,0.9)'; c.lineWidth = 4;
    c.beginPath(); c.arc(dir * w * 0.62, -h * 0.5 + bob, 26, -Math.PI / 2.4, Math.PI / 2.4); c.stroke();
    c.fillStyle = 'rgba(140,210,255,0.18)';
    c.beginPath(); c.arc(dir * w * 0.62, -h * 0.5 + bob, 26, -Math.PI / 2.4, Math.PI / 2.4); c.lineTo(dir * w * 0.62, -h * 0.5 + bob); c.closePath(); c.fill();
  }
  // Super aura.
  if (f.meter >= 50 && f.state !== 'ko') {
    c.globalAlpha = 0.35 + 0.15 * Math.sin(t / 8);
    c.strokeStyle = d.light; c.lineWidth = 3;
    c.beginPath(); c.ellipse(0, -h * 0.5 + bob, w * 0.85, h * 0.62, 0, 0, Math.PI * 2); c.stroke();
    c.globalAlpha = 1;
  }
  c.restore();

  // Hit sparks above the fighter.
  if (f.flash > 0 && f.state === 'hitstun') {
    c.fillStyle = '#ffe66d';
    for (let i = 0; i < 3; i++) {
      c.beginPath(); c.arc(x + (i - 1) * 14, y - h - 8 + Math.sin(t / 3 + i) * 3, 3, 0, Math.PI * 2); c.fill();
    }
  }
}

export function drawSparks(c, sparks) {
  for (const s of sparks) {
    const p = s.t / 14;
    const col = s.kind === 'block' ? '#9fd8ff' : '#ffd23a';
    c.globalAlpha = 1 - p;
    c.fillStyle = col;
    for (let i = 0; i < s.n; i++) {
      const a = (i / s.n) * Math.PI * 2;
      const r = 10 + p * 44;
      c.beginPath(); c.arc(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r * 0.7, 4.5 - p * 2, 0, Math.PI * 2); c.fill();
    }
    // Star burst core.
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(s.x, s.y, 9 - p * 6, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
}

export function drawProjectiles(c, projectiles) {
  for (const p of projectiles) {
    const col = p.owner.def.color;
    c.globalAlpha = 0.3;
    c.fillStyle = col;
    c.beginPath(); c.arc(p.x, p.y, 26, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
    c.fillStyle = col;
    c.beginPath(); c.arc(p.x, p.y, 17, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(p.x, p.y, 8, 0, Math.PI * 2); c.fill();
    c.strokeStyle = col; c.lineWidth = 4;
    c.beginPath(); c.moveTo(p.x - p.vx * 2.5, p.y); c.lineTo(p.x, p.y); c.stroke();
  }
}

function healthBar(c, x, y, w, frac, color, flip) {
  c.fillStyle = 'rgba(0,0,0,0.55)';
  rr(c, x, y, w, 26, 6); c.fill();
  const fw = (w - 6) * Math.max(0, frac);
  c.fillStyle = frac > 0.5 ? color : frac > 0.25 ? '#ffb347' : '#ff4d4d';
  if (flip) rr(c, x + 3 + (w - 6 - fw), y + 3, fw, 20, 4);
  else rr(c, x + 3, y + 3, fw, 20, 4);
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2;
  rr(c, x, y, w, 26, 6); c.stroke();
}

function meterBar(c, x, y, w, frac, color, flip) {
  c.fillStyle = 'rgba(0,0,0,0.55)';
  rr(c, x, y, w, 12, 6); c.fill();
  const fw = (w - 4) * Math.max(0, Math.min(1, frac));
  c.fillStyle = frac >= 0.5 ? '#ffe66d' : color;
  if (flip) rr(c, x + 2 + (w - 4 - fw), y + 2, fw, 8, 4);
  else rr(c, x + 2, y + 2, fw, 8, 4);
  c.fill();
}

export function drawHud(c, m, modeLabel) {
  const p1 = m.p1, p2 = m.p2;
  c.textBaseline = 'alphabetic';
  // Names + health.
  c.font = 'bold 26px system-ui, sans-serif';
  c.fillStyle = '#ffffff';
  c.textAlign = 'left';
  c.fillText(p1.def.name, 40, 44);
  c.textAlign = 'right';
  c.fillText(p2.def.name, 1240, 44);
  healthBar(c, 40, 54, 500, p1.hp / p1.maxHp, p1.def.color, false);
  healthBar(c, 740, 54, 500, p2.hp / p2.maxHp, p2.def.color, true);
  // Timer.
  c.fillStyle = '#0d0d1a';
  c.beginPath(); c.arc(640, 66, 34, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#ffd76a'; c.lineWidth = 3; c.stroke();
  c.fillStyle = m.timer <= 10 ? '#ff5e5e' : '#ffffff';
  c.font = 'bold 30px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText(String(Math.max(0, m.timer)), 640, 77);
  // Round pips beside the timer.
  for (let i = 0; i < 2; i++) {
    c.fillStyle = i < p1.wins ? '#ffd76a' : 'rgba(255,255,255,0.25)';
    c.beginPath(); c.arc(552 + i * 26, 66, 8, 0, Math.PI * 2); c.fill();
    c.fillStyle = i < p2.wins ? '#ffd76a' : 'rgba(255,255,255,0.25)';
    c.beginPath(); c.arc(702 + i * 26, 66, 8, 0, Math.PI * 2); c.fill();
  }
  c.font = 'bold 15px system-ui, sans-serif';
  c.fillStyle = '#ffffff';
  c.textAlign = 'center';
  c.fillText('ROUND ' + m.round + '  ·  ' + modeLabel, 640, 128);
  // Meters under the health bars, labels to their right.
  meterBar(c, 40, 88, 200, p1.meter / 100, p1.def.color, false);
  meterBar(c, 1040, 88, 200, p2.meter / 100, p2.def.color, true);
  c.font = 'bold 13px system-ui, sans-serif';
  c.textAlign = 'left';
  c.fillStyle = p1.meter >= 50 ? '#ffe66d' : 'rgba(255,255,255,0.7)';
  c.fillText(p1.meter >= 50 ? 'SUPER READY — J' : 'TIDE ' + Math.floor(p1.meter) + '%', 248, 100);
  c.textAlign = 'right';
  c.fillStyle = p2.meter >= 50 ? '#ffe66d' : 'rgba(255,255,255,0.7)';
  c.fillText(p2.meter >= 50 ? 'SUPER READY — ;' : 'TIDE ' + Math.floor(p2.meter) + '%', 1032, 100);
  // Combo counter.
  if (p1.combo >= 2) {
    c.font = 'bold 30px system-ui, sans-serif'; c.textAlign = 'left';
    c.fillStyle = '#ffe66d'; c.fillText(p1.combo + ' HITS!', 40, 180);
  }
  if (p2.combo >= 2) {
    c.font = 'bold 30px system-ui, sans-serif'; c.textAlign = 'right';
    c.fillStyle = '#ffe66d'; c.fillText(p2.combo + ' HITS!', 1240, 180);
  }
}

export function drawCenterText(c, text, y, size, color) {
  c.font = 'bold ' + size + 'px system-ui, sans-serif';
  c.textAlign = 'center';
  c.lineWidth = 8; c.strokeStyle = 'rgba(0,0,0,0.6)';
  c.strokeText(text, 640, y);
  c.fillStyle = color || '#ffffff';
  c.fillText(text, 640, y);
}

export function drawMenu(c, t, sel) {
  c.fillStyle = '#0c1226'; c.fillRect(0, 0, W, H);
  // Animated tide stripes.
  for (let i = 0; i < 5; i++) {
    c.fillStyle = ['#123a5c', '#0f2c4a', '#173f66', '#0e2a46', '#123a5c'][i];
    const yy = 120 + i * 110 + Math.sin(t / 40 + i) * 8;
    c.beginPath(); c.moveTo(0, yy);
    for (let x = 0; x <= W; x += 80) c.lineTo(x, yy + Math.sin(x / 160 + t / 30 + i) * 14);
    c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  }
  drawCenterText(c, 'TIDEBOUND CLASH', 170, 84, '#ffe66d');
  drawCenterText(c, 'A two-player fighting game on the harbour docks', 215, 26, '#bfe9ff');
  const items = ['VS CPU', '2 PLAYERS — ONE KEYBOARD', 'TRAINING MODE'];
  items.forEach((it, i) => {
    const y = 320 + i * 64;
    if (sel === i) {
      c.fillStyle = 'rgba(255,214,106,0.2)';
      rr(c, 390, y - 34, 500, 52, 10); c.fill();
      c.fillStyle = '#ffe66d';
    } else c.fillStyle = '#ffffff';
    c.font = 'bold 30px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText((sel === i ? '▸ ' : '') + it, 640, y);
  });
  drawCenterText(c, 'P1: A/D move · W jump · S block · F light · G heavy · H special · J super', 560, 20, '#cfe8ff');
  drawCenterText(c, 'P2: ←/→ move · ↑ jump · ↓ block · , light · . heavy · / special · ; super', 592, 20, '#cfe8ff');
  drawCenterText(c, 'First to win 2 rounds takes the match · The Harbour Bell rings every 20s', 640, 20, '#8fb8d8');
  drawCenterText(c, '↑ ↓ to choose · ENTER to start · M mute', 682, 18, '#8fb8d8');
}

export function drawSelect(c, t, fighters, p1i, p2i, arenaI, step, modeLabel) {
  c.fillStyle = '#0c1226'; c.fillRect(0, 0, W, H);
  drawCenterText(c, step === 2 ? 'CHOOSE YOUR ARENA' : 'CHOOSE YOUR FIGHTER', 110, 54, '#ffe66d');
  c.font = 'bold 20px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillStyle = '#bfe9ff';
  c.fillText(modeLabel + (step === 2 ? ' · P1 picks the arena' : ' · P1 picks first, then P2'), 640, 150);
  if (step < 2) {
    fighters.forEach((f, i) => {
      const x = 130 + i * 290, y = 200, w = 250, h = 300;
      const picked = (step === 0 && p1i === i) || (step === 1 && p2i === i);
      const dim = (step === 1 && p1i === i);
      c.globalAlpha = dim ? 0.45 : 1;
      c.fillStyle = picked ? f.color : '#16233d';
      rr(c, x, y, w, h, 16); c.fill();
      c.strokeStyle = picked ? '#ffe66d' : 'rgba(255,255,255,0.3)';
      c.lineWidth = picked ? 4 : 2; rr(c, x, y, w, h, 16); c.stroke();
      // Mini silhouette.
      c.fillStyle = f.dark;
      c.beginPath(); c.arc(x + w / 2, y + 110, 44, 0, Math.PI * 2); c.fill();
      c.fillStyle = f.color;
      rr(c, x + w / 2 - 34, y + 150, 68, 90, 12); c.fill();
      c.fillStyle = f.light;
      c.beginPath(); c.arc(x + w / 2, y + 96, 26, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 1;
      c.font = 'bold 30px system-ui, sans-serif';
      c.fillText(f.name, x + w / 2, y + 268);
      c.font = '18px system-ui, sans-serif'; c.fillStyle = '#cfe8ff';
      c.fillText(f.title, x + w / 2, y + 292);
      // Wrapped blurb below the card, two lines max, inside the card width.
      c.font = '14px system-ui, sans-serif'; c.fillStyle = '#9db8d0';
      const words = f.blurb.split(' ');
      const lines = [];
      let line = '';
      for (const wd of words) {
        const test = line ? line + ' ' + wd : wd;
        if (c.measureText(test).width > w - 8 && line) { lines.push(line); line = wd; }
        else line = test;
      }
      if (line) lines.push(line);
      lines.slice(0, 2).forEach((ln, li) => c.fillText(ln, x + w / 2, y + 316 + li * 18));
      if (step === 0 && p1i === i) { c.fillStyle = '#ffe66d'; c.font = 'bold 20px system-ui, sans-serif'; c.fillText('P1 ▸', x + w / 2, y - 14); }
      if (step === 1 && p2i === i) { c.fillStyle = '#ffe66d'; c.font = 'bold 20px system-ui, sans-serif'; c.fillText('P2 ▸', x + w / 2, y - 14); }
      if (step === 1 && p1i === i) { c.fillStyle = '#8fb8d8'; c.font = 'bold 20px system-ui, sans-serif'; c.fillText('P1 ✓', x + w / 2, y - 14); }
    });
    drawCenterText(c, step === 0 ? 'P1: A/D choose · F confirm' : 'P2: ←/→ choose · , confirm', 620, 22, '#cfe8ff');
    drawCenterText(c, 'Each fighter: light · heavy · low sweep · special · super (50% tide meter)', 662, 20, '#8fb8d8');
  } else {
    ARENAS.forEach((a, i) => {
      const x = 190 + i * 480, y = 200, w = 420, h = 260;
      const picked = arenaI === i;
      const g = c.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, a.sky[0]); g.addColorStop(1, a.sky[2]);
      c.fillStyle = g; rr(c, x, y, w, h, 16); c.fill();
      c.strokeStyle = picked ? '#ffe66d' : 'rgba(255,255,255,0.3)';
      c.lineWidth = picked ? 4 : 2; rr(c, x, y, w, h, 16); c.stroke();
      c.fillStyle = a.sun; c.beginPath(); c.arc(x + w * 0.75, y + 60, 30, 0, Math.PI * 2); c.fill();
      c.fillStyle = a.floor; c.fillRect(x, y + h - 40, w, 40);
      c.fillStyle = '#ffffff'; c.font = 'bold 28px system-ui, sans-serif';
      c.fillText(a.name, x + w / 2, y + h - 52);
      c.font = '17px system-ui, sans-serif'; c.fillStyle = '#dfe9f2';
      c.fillText(a.sub, x + w / 2, y + h - 22);
      if (picked) { c.fillStyle = '#ffe66d'; c.font = 'bold 20px system-ui, sans-serif'; c.fillText('▸ SELECTED', x + w / 2, y - 14); }
    });
    drawCenterText(c, 'A/D choose · F confirm', 540, 22, '#cfe8ff');
  }
}

export function drawKoScreen(c, m) {
  c.fillStyle = 'rgba(5,5,16,0.55)';
  c.fillRect(0, 0, W, H);
  drawCenterText(c, 'K.O.!', 300, 120, '#ff5e5e');
  const w = m.p1.hp > 0 ? m.p1 : m.p2;
  const l = w === m.p1 ? m.p2 : m.p1;
  drawCenterText(c, w.def.name + ' TAKES THE ROUND', 380, 40, '#ffe66d');
  c.font = '24px system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffffff';
  c.fillText(w.def.name + ' ' + w.wins + ' — ' + l.wins + ' ' + l.def.name + '  ·  Round ' + m.round + ' of 3', 640, 430);
}

export function drawWinnerScreen(c, m) {
  c.fillStyle = 'rgba(8,10,26,0.88)';
  c.fillRect(0, 0, W, H);
  const w = m.winner;
  drawCenterText(c, w.def.name + ' WINS!', 260, 96, '#ffe66d');
  c.font = 'bold 30px system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffffff';
  c.fillText(w.def.name + ' the ' + w.def.title + ' takes the match ' + w.wins + ' — ' + (w === m.p1 ? m.p2.wins : m.p1.wins), 640, 330);
  c.font = '22px system-ui, sans-serif'; c.fillStyle = '#cfe8ff';
  c.fillText('Rounds fought: ' + (m.round) + '  ·  Total hits landed: ' + m.totalHits, 640, 380);
  drawCenterText(c, 'Press ENTER for a rematch · ESC for the menu', 470, 24, '#8fb8d8');
  drawCenterText(c, 'TIDEBOUND CLASH · make.fun', 520, 20, '#8fb8d8');
}
