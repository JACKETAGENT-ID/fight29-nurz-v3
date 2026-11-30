// engine.js — the Tidebound Clash combat simulation: movement, attacks,
// blocking, hitstop, meter, rounds, the Harbour Bell, CPU AI and training.
// Pure logic: no drawing here. Runs at a fixed 60 ticks per second.
import { fighterById, arenaById } from './fighters.js';
import { sfxHit, sfxBlock, sfxWhiff, sfxJump, sfxSuper, sfxBell, sfxKo, sfxRound } from './audio.js';

export const FLOOR_Y = 600;
export const ARENA_LEFT = 70;
export const ARENA_RIGHT = 1210;
export const ROUND_TIME = 60;

export function makeFighterState(def, x, facing) {
  return {
    def, x, y: FLOOR_Y, vx: 0, vy: 0, facing,
    hp: def.hp, maxHp: def.hp, meter: 0,
    state: 'idle', stateT: 0, attack: null, attackHit: false,
    hitstun: 0, blockstun: 0, wins: 0,
    blocking: false, crouching: false, airborne: false,
    combo: 0, lastDamage: 0, flash: 0, ko: false,
  };
}

export function newMatch(p1id, p2id, arenaId, mode) {
  return {
    mode, // 'cpu' | 'versus' | 'training'
    arena: arenaById(arenaId),
    p1: makeFighterState(fighterById(p1id), 380, 1),
    p2: makeFighterState(fighterById(p2id), 900, -1),
    timer: ROUND_TIME, round: 1, phase: 'intro', phaseT: 0,
    hitstop: 0, shake: 0, sparks: [], projectiles: [],
    bellIn: 20 * 60, bellWarn: 0, bellWave: 0,
    message: '', messageT: 0, winner: null, slowmo: 0,
    totalHits: 0,
  };
}

function startAttack(f, kind) {
  const mv = f.def.moves[kind];
  if (!mv) return false;
  if (kind === 'super' && f.meter < 50) return false;
  if (kind === 'super') { f.meter -= 50; sfxSuper(); }
  f.state = 'attack';
  f.stateT = 0;
  f.attack = { kind, mv, hitDone: false };
  f.attackHit = false;
  if (mv.dash) { f.vx = f.facing * 13; f.airborne = false; }
  return true;
}

function applyHit(m, atk, def, mv, isProjectile) {
  const blocked = def.blocking && !mv.low && def.state !== 'attack';
  const chip = Math.max(1, Math.floor(mv.dmg * 0.15));
  const dmg = blocked ? chip : mv.dmg;
  def.hp = Math.max(0, def.hp - dmg);
  def.lastDamage = dmg;
  def.flash = 6;
  def.combo = 0; // getting hit breaks your combo
  // A super already paid its 50 meter in startAttack; a super hit only banks a little back.
  const gain = mv.meter < 0 ? 4 : mv.meter + (blocked ? 2 : 4);
  atk.meter = Math.max(0, Math.min(100, atk.meter + gain));
  def.meter = Math.min(100, def.meter + (blocked ? 5 : 3));
  m.totalHits++;
  if (blocked) {
    def.state = 'blockstun';
    def.stateT = 0;
    def.blockstun = 10;
    def.vx = atk.facing * 2;
    sfxBlock();
    m.sparks.push({ x: def.x + def.facing * -def.def.width / 2, y: def.y - def.def.height * 0.6, t: 0, kind: 'block', n: 6 });
    m.hitstop = 3;
  } else {
    def.state = 'hitstun';
    def.stateT = 0;
    def.hitstun = mv.dmg >= 12 ? 22 : 14;
    def.vx = atk.facing * mv.knock;
    def.vy = mv.dmg >= 15 ? -4 : 0;
    if (def.vy < 0) def.airborne = true;
    atk.combo++;
    sfxHit(mv.dmg >= 12);
    m.sparks.push({ x: def.x - def.facing * def.def.width / 2, y: def.y - def.def.height * 0.65, t: 0, kind: 'hit', n: mv.dmg >= 12 ? 14 : 9 });
    m.hitstop = mv.dmg >= 12 ? 6 : 4;
    m.shake = mv.dmg >= 12 ? 9 : 5;
    if (def.hp <= 0) {
      def.ko = true;
      def.state = 'ko';
      def.stateT = 0;
      m.phase = 'ko';
      m.phaseT = 0;
      m.slowmo = 40;
      sfxKo();
    }
  }
  if (isProjectile) return true;
  return true;
}

function attackHitbox(f) {
  const mv = f.attack.mv;
  const reach = mv.range;
  const x0 = f.facing > 0 ? f.x : f.x - reach;
  const x1 = f.facing > 0 ? f.x + reach : f.x;
  const top = mv.low ? f.y - 40 : f.y - f.def.height;
  return { x0, x1, top, bottom: f.y };
}

function updateFighter(m, f, foe, input) {
  if (f.ko) { f.stateT++; return; }
  if (f.flash > 0) f.flash--;
  const onGround = f.y >= FLOOR_Y;
  if (!onGround) f.airborne = true; else if (f.vy >= 0) { f.airborne = false; f.y = FLOOR_Y; f.vy = 0; }

  // Facing: always turn toward the foe while free.
  if (f.state === 'idle' || f.state === 'walk') f.facing = foe.x >= f.x ? 1 : -1;

  if (f.state === 'hitstun') {
    f.stateT++;
    if (f.stateT >= f.hitstun) { f.state = 'idle'; f.stateT = 0; }
  } else if (f.state === 'blockstun') {
    f.stateT++;
    if (f.stateT >= f.blockstun) { f.state = 'idle'; f.stateT = 0; }
  } else if (f.state === 'attack') {
    f.stateT++;
    const { mv } = f.attack;
    const t = f.stateT;
    if (!f.attack.hitDone && t >= mv.startup && t < mv.startup + mv.active) {
      if (mv.projectile) {
        if (t === mv.startup) {
          m.projectiles.push({ x: f.x + f.facing * 40, y: f.y - f.def.height * 0.6, vx: f.facing * 9, owner: f, mv, t: 0, kind: f.attack.kind });
          sfxWhiff();
        }
        f.attack.hitDone = true;
      } else {
        const hb = attackHitbox(f);
        const foeL = foe.x - foe.def.width / 2, foeR = foe.x + foe.def.width / 2;
        const overlap = hb.x1 > foeL && hb.x0 < foeR && foe.y > hb.top - 10 && foe.y - foe.def.height < hb.bottom;
        if (overlap && !foe.ko) { applyHit(m, f, foe, mv, false); f.attack.hitDone = true; }
      }
    }
    if (t >= mv.startup + mv.active + mv.recover) {
      f.state = 'idle'; f.stateT = 0; f.attack = null;
      if (f.attack && f.attack.mv.dash) f.vx = 0;
    }
    if (f.attack && f.attack.mv.dash && t < mv.startup + mv.active) f.vx = f.facing * 13;
    else if (!(f.attack && f.attack.mv.dash)) f.vx *= 0.6;
  } else {
    // Free: read input.
    f.blocking = false;
    f.crouching = false;
    const away = f.facing > 0 ? input.left : input.right;
    if (input.block || (away && input.move !== 0 && onGround)) f.blocking = true;
    if (input.block && onGround) f.crouching = true;
    if (input.jump && onGround && !f.blocking) {
      f.vy = -f.def.jump; f.airborne = true; sfxJump();
    } else if (input.move !== 0 && !f.blocking && onGround) {
      f.state = 'walk';
      f.vx = input.move * f.def.speed;
    } else {
      f.state = f.blocking ? 'block' : 'idle';
      f.vx *= 0.6;
    }
    if (input.super) startAttack(f, 'super');
    else if (input.special) startAttack(f, 'special');
    else if (input.sweep) startAttack(f, 'sweep');
    else if (input.heavy) startAttack(f, 'heavy');
    else if (input.light) startAttack(f, 'light');
    if (f.state === 'attack' && !f.attackHit) { sfxWhiff(); f.attackHit = true; }
  }

  // Physics.
  f.vy += 0.7;
  f.x += f.vx;
  f.y += f.vy;
  if (f.y > FLOOR_Y) { f.y = FLOOR_Y; f.vy = 0; }
  if (f.x < ARENA_LEFT) f.x = ARENA_LEFT;
  if (f.x > ARENA_RIGHT) f.x = ARENA_RIGHT;
  // Body push: fighters never overlap.
  const gap = (f.def.width + foe.def.width) / 2 + 4;
  if (Math.abs(f.x - foe.x) < gap && Math.abs(f.y - foe.y) < 120 && !foe.ko) {
    const push = (gap - Math.abs(f.x - foe.x)) / 2;
    if (f.x < foe.x) { f.x -= push; } else { f.x += push; }
  }
}

// --- CPU brain: reads positions only, never the player's inputs. ---
function cpuInput(m, me, foe) {
  const dist = Math.abs(foe.x - me.x);
  const dir = foe.x > me.x ? 1 : -1;
  const inp = { left: false, right: false, jump: false, block: false, light: false, heavy: false, special: false, super: false, move: 0, sweep: false };
  const r = Math.random();
  const aggressive = 0.55 + (me.hp < 35 ? 0.2 : 0);
  if (me.state === 'hitstun' || me.state === 'blockstun' || me.state === 'attack') return inp;
  // Block a telegraphed heavy/special sometimes.
  if (foe.state === 'attack' && foe.attack && (foe.attack.kind === 'heavy' || foe.attack.kind === 'special') && dist < 160 && r < 0.45) {
    inp.block = true; return inp;
  }
  if (foe.state === 'attack' && foe.attack && foe.attack.kind === 'super' && dist < 220 && r < 0.8) {
    inp.block = true; return inp;
  }
  if (dist > 130) {
    inp.move = dir;
    if (dir > 0) inp.right = true; else inp.left = true;
    if (r < 0.08) inp.jump = true;
    if (dist > 320 && r < 0.05) inp.special = true;
  } else if (dist > 70) {
    inp.move = dir;
    if (dir > 0) inp.right = true; else inp.left = true;
    if (r < aggressive * 0.3) inp.heavy = true;
    else if (r < aggressive * 0.55) inp.light = true;
  } else {
    if (r < 0.12) inp.sweep = true;
    else if (r < 0.45) inp.light = true;
    else if (r < 0.6) inp.heavy = true;
    if (me.meter >= 50 && r < 0.25) inp.super = true;
    if (r > 0.9) { inp.move = -dir; if (dir > 0) inp.left = true; else inp.right = true; }
  }
  if (me.meter >= 50 && dist < 140 && r < 0.1) inp.super = true;
  return inp;
}

function dummyInput() {
  return { left: false, right: false, jump: false, block: false, light: false, heavy: false, special: false, super: false, move: 0, sweep: false };
}

export function tick(m, in1, in2) {
  if (m.hitstop > 0) { m.hitstop--; return; }
  if (m.slowmo > 0) { m.slowmo--; if (m.slowmo % 3 !== 0) return; }

  if (m.phase === 'intro') {
    m.phaseT++;
    if (m.phaseT === 1) sfxRound();
    if (m.phaseT > 90) { m.phase = 'fight'; m.phaseT = 0; m.message = 'FIGHT!'; m.messageT = 40; }
    return;
  }
  if (m.phase === 'ko') {
    m.phaseT++;
    updateFighter(m, m.p1, m.p2, dummyInput());
    updateFighter(m, m.p2, m.p1, dummyInput());
    if (m.phaseT > 150) endRound(m);
    return;
  }
  if (m.phase === 'over') { m.phaseT++; return; }

  // Timer.
  m.phaseT++;
  if (m.phaseT % 60 === 0) {
    m.timer--;
    if (m.timer <= 0) { endRoundByTime(m); return; }
  }

  // Harbour Bell: every 20 s the bell rings, then a wave shoves both fighters.
  m.bellIn--;
  if (m.bellIn === 90) { m.bellWarn = 90; m.message = 'THE BELL RINGS…'; m.messageT = 90; sfxBell(); }
  if (m.bellIn <= 0) {
    m.bellWave = 45;
    m.bellIn = 20 * 60;
    m.shake = 8;
    const dir = Math.random() < 0.5 ? 1 : -1;
    for (const f of [m.p1, m.p2]) {
      if (!f.ko) { f.vx = dir * 7; f.vy = -5; f.airborne = true; }
    }
    m.message = 'TIDE WAVE!'; m.messageT = 50;
  }
  if (m.bellWarn > 0) m.bellWarn--;
  if (m.bellWave > 0) m.bellWave--;
  if (m.messageT > 0) m.messageT--;
  if (m.shake > 0) m.shake -= 0.5;

  // Sparks decay.
  for (const s of m.sparks) s.t++;
  m.sparks = m.sparks.filter((s) => s.t < 14);

  // Projectiles.
  for (const p of m.projectiles) {
    p.t++;
    p.x += p.vx;
    const foe = p.owner === m.p1 ? m.p2 : m.p1;
    const hit = !foe.ko && Math.abs(p.x - foe.x) < foe.def.width / 2 + 8 && foe.y - foe.def.height < p.y && p.y < foe.y + 10;
    if (hit) { applyHit(m, p.owner, foe, p.mv, true); p.dead = true; }
    if (p.x < ARENA_LEFT - 40 || p.x > ARENA_RIGHT + 40 || p.t > 120) p.dead = true;
  }
  m.projectiles = m.projectiles.filter((p) => !p.dead);

  const i2 = m.mode === 'cpu' ? cpuInput(m, m.p2, m.p1)
    : m.mode === 'training' ? dummyInput() : in2;
  updateFighter(m, m.p1, m.p2, in1);
  updateFighter(m, m.p2, m.p1, i2);
  // Second pass keeps body push symmetric.
  if (Math.abs(m.p1.x - m.p2.x) < 40 && Math.abs(m.p1.y - m.p2.y) < 120) {
    const mid = (m.p1.x + m.p2.x) / 2;
    m.p1.x = Math.min(m.p1.x, mid - 20);
    m.p2.x = Math.max(m.p2.x, mid + 20);
  }
}

function endRound(m) {
  const w = m.p1.hp > 0 ? m.p1 : m.p2.hp > 0 ? m.p2 : null;
  if (w) w.wins++;
  if (m.mode === 'training') {
    // Training: reset the dummy and keep going.
    m.p1.hp = m.p1.maxHp; m.p2.hp = m.p2.maxHp;
    m.p1.x = 380; m.p2.x = 900; m.p1.ko = false; m.p2.ko = false;
    m.p1.state = 'idle'; m.p2.state = 'idle';
    m.timer = ROUND_TIME; m.phase = 'fight'; m.phaseT = 0;
    m.message = 'DUMMY RESET — KEEP PRACTICING'; m.messageT = 80;
    return;
  }
  if (w && w.wins >= 2) {
    m.phase = 'over';
    m.phaseT = 0;
    m.winner = w;
    m.message = '';
  } else {
    m.round++;
    m.p1.hp = m.p1.maxHp; m.p2.hp = m.p2.maxHp;
    m.p1.meter = 0; m.p2.meter = 0;
    m.p1.combo = 0; m.p2.combo = 0;
    m.p1.x = 380; m.p2.x = 900;
    m.p1.ko = false; m.p2.ko = false;
    m.p1.state = 'idle'; m.p2.state = 'idle';
    m.p1.vx = 0; m.p2.vx = 0; m.p1.vy = 0; m.p2.vy = 0;
    m.timer = ROUND_TIME;
    m.bellIn = 20 * 60;
    m.phase = 'intro'; m.phaseT = 0;
  }
}

function endRoundByTime(m) {
  const w = m.p1.hp === m.p2.hp ? null : (m.p1.hp > m.p2.hp ? m.p1 : m.p2);
  if (w) { w.wins++; }
  m.phase = 'ko';
  m.phaseT = 0;
  m.message = w ? 'TIME!' : 'DRAW!';
  m.messageT = 90;
  if (!w) { // draw: replay the round
    m.p1.hp = m.p1.maxHp; m.p2.hp = m.p2.maxHp;
    m.timer = ROUND_TIME; m.phase = 'intro'; m.phaseT = 0;
  }
}
