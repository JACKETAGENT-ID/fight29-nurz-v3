// input.js — keyboard mapping for both players, plus edge detection
// (pressed-this-frame) so attacks fire exactly when the player means them.
export const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  light: 'KeyF', heavy: 'KeyG', special: 'KeyH', super: 'KeyJ',
};
export const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  light: 'Comma', heavy: 'Period', special: 'Slash', super: 'Semicolon',
};

const held = new Set();
const pressed = new Set();

export function installInput(onAnyKey) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    held.add(e.code);
    if (onAnyKey) onAnyKey(e.code);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => { held.clear(); pressed.clear(); });
}

export function isHeld(code) { return held.has(code); }
export function wasPressed(code) { return pressed.has(code); }
export function endFrame() { pressed.clear(); }

// Read one player's intent from the keyboard this frame.
export function readPlayer(map) {
  const left = held.has(map.left);
  const right = held.has(map.right);
  return {
    left, right,
    jump: pressed.has(map.jump),
    block: held.has(map.block),
    light: pressed.has(map.light),
    heavy: pressed.has(map.heavy),
    special: pressed.has(map.special),
    super: pressed.has(map.super),
    move: (right ? 1 : 0) - (left ? 1 : 0),
    sweep: held.has(map.block) && pressed.has(map.heavy),
  };
}
