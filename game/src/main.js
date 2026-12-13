// Lantern Tide — wiring: canvas, fixed-step loop, buttons, sound events.
import { createGame, update, buyBait, buyUpgrade, selectSpot, cycleBait, openOverlay, closeOverlay, pressAction } from './world.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { playEvent, ensureAudio } from './audio.js';
import { stageShot } from './shots.js';
import { seedFromText } from './random.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = params.has('seed') ? Number(params.get('seed')) || 7 : seedFromText('lantern-tide');
const g = createGame(seed);
if (params.has('shot')) stageShot(g, params.get('shot'));

function onButton(id) {
  ensureAudio();
  if (id.startsWith('spot')) selectSpot(g, Number(id.slice(4)));
  else if (id === 'bait') cycleBait(g, 1);
  else if (id === 'journal') openOverlay(g, 'journal');
  else if (id === 'shop') openOverlay(g, 'shop');
  else if (id === 'close') closeOverlay(g);
  else if (id.startsWith('buy-bait')) buyBait(g, Number(id.slice(8)));
  else if (id.startsWith('use-bait')) { g.bait = Number(id.slice(8)); }
  else if (id.startsWith('buy-up-')) buyUpgrade(g, id.slice(7));
  else if (id === 'start' || id === 'keep' || id === 'nextday') pressAction(g);
}

const input = createInput(canvas, g, onButton);

let last = performance.now();
let acc = 0;
const STEP = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    update(g, STEP, input);
    acc -= STEP;
  }
  for (const ev of g.events.splice(0)) playEvent(ev, g.muted);
  render(g, ctx);
}
requestAnimationFrame(frame);

// A handle for play-tests and screenshot staging; harmless in play.
window.__lanternTide = g;
