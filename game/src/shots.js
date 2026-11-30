// shots.js — deterministic poses for the entry's screenshots.
// ?shot=cover | ko | arena2 | select builds a frozen, readable frame from
// the real engine and renderer: no compositing, no borrowed images.
import { newMatch } from './engine.js';

export function applyShot(m, shot) {
  if (shot === 'cover') {
    // Mid-fight: Marin vs Kip on the Harbour Docks, a heavy hit landing.
    m.phase = 'fight'; m.phaseT = 30;
    m.p1.x = 520; m.p2.x = 640;
    m.p1.hp = 78; m.p2.hp = 64;
    m.p1.meter = 62; m.p2.meter = 38;
    m.p1.state = 'attack'; m.p1.stateT = 14;
    m.p1.attack = { kind: 'heavy', mv: m.p1.def.moves.heavy, hitDone: true };
    m.p2.state = 'hitstun'; m.p2.stateT = 4; m.p2.hitstun = 22; m.p2.flash = 6;
    m.p1.combo = 3;
    m.sparks.push({ x: 640, y: 440, t: 2, kind: 'hit', n: 14 });
    m.hitstop = 0; m.shake = 6; m.timer = 47; m.round = 2;
    m.p1.wins = 1; m.p2.wins = 0;
    m.message = ''; m.messageT = 0;
  } else if (shot === 'ko') {
    // The KO moment: Grit's anchor slam finishes Marin, round 2.
    m.phase = 'ko'; m.phaseT = 40;
    m.p1.hp = 0; m.p1.ko = true; m.p1.state = 'ko'; m.p1.stateT = 40;
    m.p1.x = 700; m.p2.x = 610;
    m.p2.state = 'attack'; m.p2.stateT = 22;
    m.p2.attack = { kind: 'heavy', mv: m.p2.def.moves.heavy, hitDone: true };
    m.p2.meter = 55; m.p1.meter = 20;
    m.sparks.push({ x: 700, y: 460, t: 1, kind: 'hit', n: 14 });
    m.shake = 8; m.timer = 32; m.round = 2;
    m.p1.wins = 1; m.p2.wins = 1;
    m.message = ''; m.messageT = 0;
  } else if (shot === 'arena2') {
    // Second arena, different pair: Fern vs Grit in the Lantern Market,
    // Fern's Seed Shot flying, Grit blocking.
    m.phase = 'fight'; m.phaseT = 200;
    m.p1.x = 480; m.p2.x = 780;
    m.p1.hp = 90; m.p2.hp = 82;
    m.p1.meter = 44; m.p2.meter = 71;
    m.p1.state = 'attack'; m.p1.stateT = 16;
    m.p1.attack = { kind: 'special', mv: m.p1.def.moves.special, hitDone: true };
    m.projectiles.push({ x: 560, y: 470, vx: 9, owner: m.p1, mv: m.p1.def.moves.special, t: 4, kind: 'special' });
    m.p2.state = 'block'; m.p2.blocking = true;
    m.timer = 52; m.round = 1;
    m.message = ''; m.messageT = 0;
  }
  return m;
}

export function shotMatch(shot) {
  if (shot === 'ko') return newMatch('marin', 'grit', 'docks', 'versus');
  if (shot === 'arena2') return newMatch('fern', 'grit', 'market', 'versus');
  return newMatch('marin', 'kip', 'docks', 'versus');
}
