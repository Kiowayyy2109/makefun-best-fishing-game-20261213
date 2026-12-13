// Keyboard, mouse and touch. Hold Space (or press-and-hold anywhere on the
// water) to charge and reel; release to cast and to ease the tension.
// Buttons drawn by the renderer register their rectangles on the game
// state, and a click that lands on one wins over the cast/reel press.
import {
  closeOverlay, cycleBait, openOverlay, pressAction, releaseAction, selectSpot,
} from './world.js';
import { ensureAudio } from './audio.js';

export function createInput(canvas, g, onButton) {
  const input = { reeling: false, steer: 0, holding: false };
  const keys = new Set();

  function toGame(ev) {
    const rect = canvas.getBoundingClientRect();
    const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
    const cy = ev.touches ? ev.touches[0].clientY : ev.clientY;
    return {
      x: (cx - rect.left) * (canvas.width / rect.width),
      y: (cy - rect.top) * (canvas.height / rect.height),
    };
  }

  function buttonAt(p) {
    for (let i = g.buttons.length - 1; i >= 0; i--) {
      const b = g.buttons[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return b;
    }
    return null;
  }

  function press(p) {
    ensureAudio();
    const b = p ? buttonAt(p) : null;
    if (b) { onButton(b.id); return; }
    input.holding = true;
    input.reeling = true;
    pressAction(g);
  }

  function release() {
    if (!input.holding) return;
    input.holding = false;
    input.reeling = false;
    releaseAction(g);
  }

  window.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) ev.preventDefault();
    if (ev.repeat) return;
    keys.add(k);
    ensureAudio();
    if (k === ' ' || k === 'enter') press(null);
    else if (k === '1' || k === '2' || k === '3') selectSpot(g, Number(k) - 1);
    else if (k === 'q') cycleBait(g, -1);
    else if (k === 'e') cycleBait(g, 1);
    else if (k === 'j') openOverlay(g, 'journal');
    else if (k === 'b') openOverlay(g, 'shop');
    else if (k === 'escape') closeOverlay(g);
    else if (k === 'm') g.muted = !g.muted;
    else if (k === 'p') g.paused = !g.paused;
    syncSteer();
  });

  window.addEventListener('keyup', (ev) => {
    const k = ev.key.toLowerCase();
    keys.delete(k);
    if (k === ' ' || k === 'enter') release();
    syncSteer();
  });

  function syncSteer() {
    const left = keys.has('a') || keys.has('arrowleft');
    const right = keys.has('d') || keys.has('arrowright');
    input.steer = left && !right ? -1 : right && !left ? 1 : 0;
  }

  canvas.addEventListener('mousedown', (ev) => press(toGame(ev)));
  window.addEventListener('mouseup', release);
  canvas.addEventListener('touchstart', (ev) => { ev.preventDefault(); press(toGame(ev)); }, { passive: false });
  canvas.addEventListener('touchend', (ev) => { ev.preventDefault(); release(); }, { passive: false });
  canvas.addEventListener('mousemove', (ev) => {
    const p = toGame(ev);
    g.aim = Math.max(0, Math.min(1, (p.x - 420) / 800));
  });

  return input;
}
