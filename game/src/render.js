// Lantern Tide — painting the lake.
//
// A cross-section of one lantern-lit lake at 1280×720: sky and pier above
// the waterline, the whole underwater world below it — weed beds, light
// rays, drifting fish, your bobber, your line, and whatever has taken the
// bait. The clock paints dawn, noon, dusk and night; weather lays rain or
// fog over it all. Everything is canvas paths; there are no image files.

import {
  ANGLER, BAITS, H, PIER_X, SPECIES, SPOTS, UPGRADES, W, WATER_Y, WEATHERS,
  clockText, daypart, rarityStars,
} from './config.js';
import { baitCountText, journalProgress } from './world.js';

const INK = '#12242e';
const PAPER = '#fdf6e3';
const GOLD = '#ffb85c';

function lerp(a, b, t) { return a + (b - a) * t; }
function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function mix(c1, c2, t) {
  const a = hexRgb(c1), b = hexRgb(c2);
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}

// Sky palettes keyed by hour: [top, horizon, sunGlow]
const SKY = [
  [6, '#33477d', '#f2a56b', '#ffd9a0'],
  [9, '#4a90c2', '#bfe3ef', '#fff3c9'],
  [15, '#3f83b8', '#a8d8e8', '#fff0b8'],
  [18.5, '#4a3a6e', '#f28a5a', '#ffb85c'],
  [20.5, '#141c3d', '#3a4470', '#e8ecff'],
  [22, '#0d1430', '#28335c', '#e8ecff'],
];
function skyAt(clock) {
  for (let i = 0; i < SKY.length - 1; i++) {
    if (clock <= SKY[i + 1][0]) {
      const t = (clock - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]);
      return [mix(SKY[i][1], SKY[i + 1][1], t), mix(SKY[i][2], SKY[i + 1][2], t), mix(SKY[i][3], SKY[i + 1][3], t)];
    }
  }
  return [SKY.at(-1)[1], SKY.at(-1)[2], SKY.at(-1)[3]];
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, alpha = 0.92) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#10222e';
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,184,92,0.65)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.restore();
}
function text(ctx, str, x, y, size = 16, color = PAPER, align = 'left', weight = 600) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function button(g, ctx, id, x, y, w, h, label, opts = {}) {
  g.buttons.push({ id, x, y, w, h });
  ctx.save();
  ctx.fillStyle = opts.active ? GOLD : 'rgba(16,34,46,0.88)';
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = opts.active ? '#ffe3b3' : 'rgba(255,184,92,0.55)';
  ctx.lineWidth = 1.6;
  rr(ctx, x, y, w, h, 10); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 15, opts.active ? INK : PAPER, 'center', 700);
  ctx.restore();
}

// --- the fish ---------------------------------------------------------------
export function drawFish(ctx, sp, x, y, scale, dir, wag, alpha = 1, silhouette = false) {
  const L = 74 * sp.size * scale;
  const Hh = L * (sp.id === 'eel' ? 0.2 : sp.id === 'ray' ? 0.34 : 0.42);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  const tailSwing = Math.sin(wag) * L * 0.16;
  // tail
  ctx.fillStyle = silhouette ? '#0a1c26' : sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.72, -Hh * 0.72 + tailSwing);
  ctx.lineTo(-L * 0.62, tailSwing * 0.6);
  ctx.lineTo(-L * 0.72, Hh * 0.72 + tailSwing);
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -Hh / 2, 0, Hh / 2);
  if (silhouette) { grad.addColorStop(0, '#0a1c26'); grad.addColorStop(1, '#0a1c26'); }
  else { grad.addColorStop(0, sp.body); grad.addColorStop(0.62, sp.body); grad.addColorStop(1, sp.belly); }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-L * 0.5, 0);
  ctx.bezierCurveTo(-L * 0.2, -Hh * 0.62, L * 0.28, -Hh * 0.55, L * 0.52, -Hh * 0.08);
  ctx.bezierCurveTo(L * 0.56, 0, L * 0.52, Hh * 0.1, L * 0.3, Hh * 0.42);
  ctx.bezierCurveTo(-L * 0.05, Hh * 0.62, -L * 0.34, Hh * 0.4, -L * 0.5, 0);
  ctx.fill();
  if (!silhouette) {
    ctx.save();
    ctx.clip();
    if (sp.pattern === 'stripe' || sp.pattern === 'band') {
      ctx.fillStyle = sp.fin;
      const n = sp.pattern === 'band' ? 3 : 5;
      for (let i = 0; i < n; i++) {
        const sx = -L * 0.3 + i * L * 0.17;
        ctx.globalAlpha = alpha * 0.55;
        ctx.fillRect(sx, -Hh / 2, L * 0.07, Hh);
      }
      ctx.globalAlpha = alpha;
    } else if (sp.pattern === 'spots') {
      ctx.fillStyle = sp.fin;
      for (let i = 0; i < 14; i++) {
        const sx = -L * 0.38 + ((i * 37) % 70) / 70 * L * 0.78;
        const sy = -Hh * 0.32 + ((i * 53) % 60) / 60 * Hh * 0.6;
        ctx.beginPath(); ctx.arc(sx, sy, L * 0.035, 0, 6.29); ctx.fill();
      }
    } else if (sp.pattern === 'glow') {
      ctx.fillStyle = '#ffe9a8';
      ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 12;
      for (let i = 0; i < 7; i++) {
        const sx = -L * 0.36 + i * L * 0.13;
        ctx.beginPath(); ctx.arc(sx, Math.sin(i * 1.7) * Hh * 0.16, L * 0.032, 0, 6.29); ctx.fill();
      }
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }
  // dorsal + pectoral fins
  ctx.fillStyle = silhouette ? '#0a1c26' : sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.12, -Hh * 0.44);
  ctx.quadraticCurveTo(L * 0.05, -Hh * 0.85, L * 0.24, -Hh * 0.42);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.08, Hh * 0.22);
  ctx.quadraticCurveTo(-L * 0.05, Hh * 0.62, -L * 0.18, Hh * 0.3);
  ctx.closePath(); ctx.fill();
  // gill + eye + mouth
  if (!silhouette) {
    ctx.strokeStyle = 'rgba(18,36,46,0.35)';
    ctx.lineWidth = Math.max(1.4, L * 0.02);
    ctx.beginPath();
    ctx.arc(L * 0.3, 0, Hh * 0.34, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(L * 0.4, -Hh * 0.14, L * 0.055, 0, 6.29); ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(L * 0.42, -Hh * 0.14, L * 0.03, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(18,36,46,0.6)';
    ctx.beginPath();
    ctx.arc(L * 0.5, Hh * 0.08, L * 0.05, 0.4, 2.4);
    ctx.stroke();
    if (sp.id === 'catfish') {
      ctx.strokeStyle = sp.belly; ctx.lineWidth = 2;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(L * 0.5, Hh * 0.12);
        ctx.quadraticCurveTo(L * 0.72, Hh * 0.12 + s * Hh * 0.3, L * 0.62, Hh * 0.12 + s * Hh * 0.55);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

// --- scenery ------------------------------------------------------------------
function drawSky(g, ctx) {
  const [top, horizon, glow] = skyAt(g.clock);
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, top); grad.addColorStop(1, horizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y);
  const part = daypart(g.clock);
  const night = part === 'night' || g.clock > 19.8;
  // stars
  if (g.clock > 18.8) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90; i++) {
      const sx = (i * 149) % W, sy = (i * 83) % 210;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(g.time * 1.3 + i));
      ctx.globalAlpha = tw * Math.min(1, (g.clock - 18.8) / 1.4);
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // sun / moon travelling the day arc
  const arc = (g.clock - 6) / 16;
  const sx = 180 + arc * 920;
  const sy = WATER_Y - 36 - Math.sin(Math.max(0, Math.min(1, arc)) * Math.PI) * 185;
  const halo = ctx.createRadialGradient(sx, sy, 4, sx, sy, 120);
  halo.addColorStop(0, glow); halo.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.globalAlpha = night ? 0.35 : 0.75;
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(sx, sy, 120, 0, 6.29); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = night ? '#eef1ff' : '#ffe9b0';
  ctx.beginPath(); ctx.arc(sx, sy, night ? 24 : 30, 0, 6.29); ctx.fill();
  if (night) {
    ctx.fillStyle = top;
    ctx.beginPath(); ctx.arc(sx + 11, sy - 6, 21, 0, 6.29); ctx.fill();
  }
  // clouds
  ctx.fillStyle = night ? 'rgba(30,40,80,0.75)' : 'rgba(255,250,240,0.82)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 271 + g.time * (4 + i)) % (W + 260)) - 130;
    const cy = 44 + (i % 3) * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 17, 0, 0, 6.29);
    ctx.ellipse(cx + 44, cy + 5, 52, 13, 0, 0, 6.29);
    ctx.ellipse(cx - 48, cy + 6, 46, 12, 0, 0, 6.29);
    ctx.fill();
  }
  // hills + treeline
  const spot = SPOTS[g.spot];
  ctx.fillStyle = mix(spot.hill, '#0d1c28', night ? 0.55 : 0.1);
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) {
    ctx.lineTo(x, WATER_Y - 52 - Math.sin(x * 0.004 + g.spot * 2.1) * 34 - Math.sin(x * 0.013) * 12);
  }
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mix(spot.hill, '#08141e', night ? 0.7 : 0.35);
  for (let i = 0; i < 34; i++) {
    const tx = (i * 97 + g.spot * 53) % W;
    const th = 34 + ((i * 41) % 38);
    const base = WATER_Y - 26 - Math.sin(tx * 0.004 + g.spot * 2.1) * 30;
    ctx.beginPath();
    ctx.moveTo(tx, base - th);
    ctx.lineTo(tx - 13, base); ctx.lineTo(tx + 13, base);
    ctx.closePath(); ctx.fill();
  }
}

function drawUnderwater(g, ctx) {
  const spot = SPOTS[g.spot];
  const night = g.clock > 19.8;
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, mix(spot.deep[0], '#0a2438', night ? 0.45 : 0));
  grad.addColorStop(1, spot.deep[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // light rays
  ctx.save();
  ctx.globalAlpha = night ? 0.07 : 0.16;
  ctx.fillStyle = '#fff3c9';
  for (let i = 0; i < 5; i++) {
    const rx = 470 + i * 180 + Math.sin(g.time * 0.4 + i * 2) * 22;
    ctx.beginPath();
    ctx.moveTo(rx, WATER_Y);
    ctx.lineTo(rx + 54, WATER_Y);
    ctx.lineTo(rx + 150, H);
    ctx.lineTo(rx + 30, H);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // depth zone markers
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.setLineDash([6, 9]);
  ctx.lineWidth = 1.4;
  for (const [zx, label] of [[640, 'shallows'], [900, 'reed edge'], [1120, 'the deep']]) {
    ctx.beginPath(); ctx.moveTo(zx, WATER_Y + 14); ctx.lineTo(zx, H - 46); ctx.stroke();
    text(ctx, label, zx, H - 30, 13, 'rgba(253,246,227,0.55)', 'center', 600);
  }
  ctx.restore();
  // lake bed, rocks, weed
  ctx.fillStyle = mix(spot.deep[1], '#000000', 0.35);
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, H - 26 - Math.sin(x * 0.01 + 2) * 10);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 16; i++) {
    const rx = 380 + ((i * 173 + g.spot * 71) % 880);
    const ry = H - 30 - ((i * 29) % 16);
    ctx.fillStyle = 'rgba(90,110,120,0.85)';
    ctx.beginPath(); ctx.ellipse(rx, ry, 20 + (i % 4) * 7, 10 + (i % 3) * 4, 0, 0, 6.29); ctx.fill();
  }
  const weedN = g.spot === 1 ? 46 : 28;
  for (let i = 0; i < weedN; i++) {
    const wx = 360 + ((i * 131 + g.spot * 97) % 900);
    const wh = 52 + ((i * 47) % 95);
    const sway = Math.sin(g.time * 1.2 + i * 1.7) * 9;
    ctx.strokeStyle = i % 3 ? 'rgba(46,160,110,0.8)' : 'rgba(120,200,140,0.8)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(wx, H - 24);
    ctx.quadraticCurveTo(wx + sway * 0.4, H - 24 - wh * 0.6, wx + sway, H - 24 - wh);
    ctx.stroke();
    if (g.spot === 1 && i % 5 === 0) {
      ctx.strokeStyle = 'rgba(90,150,90,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(wx, WATER_Y + 60);
      ctx.quadraticCurveTo(wx + sway * 0.3, WATER_Y - 30, wx + sway * 0.6, WATER_Y - 74);
      ctx.stroke();
      ctx.fillStyle = '#7a5230';
      ctx.beginPath(); ctx.ellipse(wx + sway * 0.6, WATER_Y - 80, 5, 15, 0, 0, 6.29); ctx.fill();
    }
  }
  // bubbles
  ctx.strokeStyle = 'rgba(220,245,255,0.75)';
  ctx.lineWidth = 1.4;
  for (const b of g.bubbles) {
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.29); ctx.stroke();
  }
}

function drawPierAndAngler(g, ctx) {
  const t = g.time;
  // pier posts + deck
  ctx.fillStyle = '#5a4030';
  for (const px of [36, 128, 220, 300]) ctx.fillRect(px, WATER_Y - 8, 15, 150);
  ctx.fillStyle = '#7a5a3d';
  ctx.fillRect(0, WATER_Y - 16, PIER_X + 26, 15);
  ctx.fillStyle = '#8f6b48';
  for (let x = 4; x < PIER_X + 20; x += 44) ctx.fillRect(x, WATER_Y - 16, 38, 6);
  // tackle box + bucket of the day's catch
  ctx.fillStyle = '#b5453a';
  rr(ctx, 96, WATER_Y - 48, 62, 32, 5); ctx.fill();
  ctx.fillStyle = '#8f332b'; ctx.fillRect(96, WATER_Y - 48, 62, 9);
  ctx.fillStyle = '#d9d9d9';
  ctx.beginPath();
  ctx.moveTo(282, WATER_Y - 52); ctx.lineTo(326, WATER_Y - 52);
  ctx.lineTo(320, WATER_Y - 16); ctx.lineTo(288, WATER_Y - 16);
  ctx.closePath(); ctx.fill();
  if (g.catches > 0) {
    const sp = SPECIES[g.catches % SPECIES.length];
    drawFish(ctx, sp, 304, WATER_Y - 56, 0.42, 1, t * 9);
  }
  text(ctx, '×' + g.catches, 304, WATER_Y - 30, 15, INK, 'center', 800);
  // lantern posts
  for (const lx of [52, 318]) {
    ctx.strokeStyle = '#3a2c20'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(lx, WATER_Y - 14); ctx.lineTo(lx, WATER_Y - 118); ctx.stroke();
    const flicker = 0.85 + Math.sin(t * 9 + lx) * 0.1;
    const halo = ctx.createRadialGradient(lx, WATER_Y - 130, 2, lx, WATER_Y - 130, 74 * flicker);
    halo.addColorStop(0, 'rgba(255,196,96,0.85)');
    halo.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(lx, WATER_Y - 130, 74 * flicker, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    rr(ctx, lx - 10, WATER_Y - 146, 20, 30, 6); ctx.fill();
    ctx.strokeStyle = '#3a2c20'; ctx.lineWidth = 2.4;
    rr(ctx, lx - 10, WATER_Y - 146, 20, 30, 6); ctx.stroke();
  }
  // angler
  const ax = ANGLER.x, ay = ANGLER.y;
  const lean = g.mode === 'fight' ? -8 - g.hooked.tension * 0.06 : g.mode === 'charging' ? -10 : 0;
  ctx.strokeStyle = '#2e3a4a'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, ay - 52); ctx.lineTo(ax - 14, ay); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax, ay - 52); ctx.lineTo(ax + 18, ay); ctx.stroke();
  ctx.strokeStyle = '#c95f3d'; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(ax, ay - 54); ctx.lineTo(ax + lean, ay - 104); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(ax + lean + 3, ay - 120, 15, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e8b84a';
  ctx.beginPath(); ctx.ellipse(ax + lean + 3, ay - 130, 27, 7, -0.08, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + lean + 3, ay - 136, 15, 10, 0, Math.PI, 6.29); ctx.fill();
  // rod, bending under load
  const bend = g.mode === 'fight' ? g.hooked.tension / 100 : g.mode === 'charging' ? g.power * 0.55 : 0.12;
  const handX = ax + lean + 26, handY = ay - 92;
  const tipX = handX + 118 - bend * 34, tipY = handY - 96 + bend * 58;
  ctx.strokeStyle = '#4a3421'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(handX - 22, handY + 16);
  ctx.quadraticCurveTo(handX + 62, handY - 74 + bend * 30, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#d9c9a8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(handX + 8, handY + 12, 9, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = '#f2c49b'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(ax + lean, ay - 96); ctx.lineTo(handX, handY); ctx.stroke();
  return { tipX, tipY };
}

function drawLineAndBobber(g, ctx, tip) {
  const inWater = ['waiting', 'bite', 'fight'].includes(g.mode);
  let bx = g.bobber.x, by = g.bobber.y;
  if (g.mode === 'idle' || g.mode === 'title' || g.mode === 'charging') { bx = tip.tipX + 6; by = tip.tipY + 26 + Math.sin(g.time * 2) * 3; }
  if (g.mode === 'bite') by = WATER_Y + 9 + Math.sin(g.time * 26) * 3;
  else if (g.mode === 'waiting') by = WATER_Y + Math.sin(g.time * 2.4) * 3;
  if (g.mode === 'fight') { bx = g.hooked.x + 30 * g.hooked.sp.size; by = g.hooked.y - 6; }
  if (g.mode === 'catch' || g.mode === 'journal' || g.mode === 'shop' || g.mode === 'dayend') {
    bx = tip.tipX + 6; by = tip.tipY + 26;
  }
  ctx.strokeStyle = 'rgba(253,246,227,0.92)';
  ctx.lineWidth = g.mode === 'fight' ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  const sag = g.mode === 'fight' ? 6 : 44;
  ctx.quadraticCurveTo((tip.tipX + bx) / 2, Math.max(tip.tipY, by) + sag, bx, by);
  ctx.stroke();
  if (inWater && g.mode !== 'fight') {
    ctx.strokeStyle = 'rgba(253,246,227,0.55)';
    ctx.beginPath();
    ctx.moveTo(bx, by + 6);
    ctx.quadraticCurveTo(bx + Math.sin(g.time * 1.8) * 9, by + g.hookDepth * 0.55, bx + Math.sin(g.time * 1.3) * 14, by + g.hookDepth);
    ctx.stroke();
    // hook + bait glow
    const hx = bx + Math.sin(g.time * 1.3) * 14, hy = by + g.hookDepth;
    if (g.bait > 0) {
      const halo = ctx.createRadialGradient(hx, hy, 1, hx, hy, 30);
      halo.addColorStop(0, 'rgba(255,233,168,0.8)'); halo.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(hx, hy, 30, 0, 6.29); ctx.fill();
    }
    ctx.strokeStyle = '#e8ecf2'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(hx, hy, 7, 0.6, 4.6); ctx.stroke();
  }
  if (g.mode !== 'fight') {
    // bobber: red over white
    ctx.fillStyle = '#e8452e';
    ctx.beginPath(); ctx.arc(bx, by, 10, Math.PI, 6.29); ctx.fill();
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(bx, by, 10, 0, 6.29); ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.fillRect(bx - 2, by - 19, 4, 10);
  }
  if (g.mode === 'bite') {
    const pop = 1 + Math.sin(g.time * 14) * 0.14;
    ctx.save();
    ctx.translate(bx, by - 58); ctx.scale(pop, pop);
    ctx.fillStyle = '#e8452e';
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, 6.29); ctx.fill();
    ctx.strokeStyle = PAPER; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, '!', 0, 2, 34, PAPER, 'center', 900);
    ctx.restore();
  }
}

function drawSurface(g, ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(220,245,255,0.75)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 330; x <= W; x += 14) {
    const y = WATER_Y + Math.sin(x * 0.045 + g.time * 2.6) * 3 + Math.sin(x * 0.013 + g.time * 1.2) * 2;
    if (x === 330) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,214,140,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = 360 + ((i * 167 + Math.floor(g.time * 22)) % 900);
    const y = WATER_Y + 9 + (i % 4) * 8;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 22 + (i % 3) * 9, y); ctx.stroke();
  }
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(220,245,255,${Math.max(0, r.life) * 0.55})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.24, 0, 0, 6.29); ctx.stroke();
  }
  ctx.restore();
}

function drawWeather(g, ctx) {
  if (g.weather === 'rain') {
    ctx.strokeStyle = 'rgba(190,220,245,0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const x = (i * 113 + g.time * 340) % (W + 60) - 30;
      const y = (i * 197 + g.time * 620) % WATER_Y;
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17);
    }
    ctx.stroke();
    if (Math.floor(g.time * 7) % 3 === 0) {
      g.ripples.push({ x: 400 + ((g.time * 977) % 850), y: WATER_Y + 4, r: 4, life: 0.7 });
    }
  } else if (g.weather === 'fog') {
    for (let i = 0; i < 5; i++) {
      const fy = 120 + i * 52;
      const fx = ((g.time * (9 + i * 3) + i * 320) % (W + 500)) - 250;
      const grad = ctx.createRadialGradient(fx, fy, 10, fx, fy, 300);
      grad.addColorStop(0, 'rgba(235,242,248,0.34)');
      grad.addColorStop(1, 'rgba(235,242,248,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.ellipse(fx, fy, 300, 44, 0, 0, 6.29); ctx.fill();
    }
  } else if (g.weather === 'breeze') {
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const x = ((g.time * 190 + i * 230) % (W + 200)) - 100;
      const y = 70 + i * 30 + Math.sin(g.time * 2 + i) * 8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 42, y - 9, x + 88, y);
      ctx.stroke();
    }
  }
}

// --- HUD ----------------------------------------------------------------------
function meter(ctx, x, y, w, frac, color, label, valueText) {
  ctx.fillStyle = 'rgba(10,24,34,0.78)';
  rr(ctx, x - 8, y - 17, w + 16, 44, 10); ctx.fill();
  text(ctx, label, x, y - 2, 13, 'rgba(253,246,227,0.85)', 'left', 700);
  if (valueText) text(ctx, valueText, x + w, y - 2, 13, GOLD, 'right', 800);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(ctx, x, y + 8, w, 11, 5); ctx.fill();
  ctx.fillStyle = color;
  rr(ctx, x, y + 8, Math.max(4, w * Math.max(0, Math.min(1, frac))), 11, 5); ctx.fill();
}

function drawHud(g, ctx) {
  // top ledger bar
  panel(ctx, 14, 12, 1252, 54, 0.86);
  text(ctx, '🏮 Lantern Tide', 32, 40, 24, GOLD, 'left', 900);
  text(ctx, 'Day ' + g.day, 248, 40, 17, PAPER, 'left', 700);
  const wx = WEATHERS[g.weather];
  text(ctx, '🕐 ' + clockText(g.clock) + '  ' + wx.icon + ' ' + wx.name, 330, 40, 17, PAPER, 'left', 700);
  text(ctx, '🪙 ' + g.coins, 560, 40, 19, '#ffd76a', 'left', 900);
  text(ctx, '🐟 ' + g.catches + ' caught · ' + g.totalWeight.toFixed(1) + ' kg', 680, 40, 17, PAPER, 'left', 700);
  text(ctx, '🏆 ' + g.score, 960, 40, 17, PAPER, 'left', 700);
  const prog = journalProgress(g);
  text(ctx, '📖 ' + prog.found + '/' + prog.total, 1062, 40, 17, PAPER, 'left', 700);
  button(g, ctx, 'journal', 1140, 21, 54, 36, 'Log J', { size: 14 });
  button(g, ctx, 'shop', 1200, 21, 54, 36, 'Shop B', { size: 14 });

  // spot tabs + bait
  SPOTS.forEach((s, i) => {
    button(g, ctx, 'spot' + i, 16 + i * 172, 76, 162, 38, (i + 1) + ' ' + s.name, { active: g.spot === i, size: 15 });
  });
  button(g, ctx, 'bait', 1010, 76, 254, 38,
    'Bait: ' + BAITS[g.bait].name + ' ×' + baitCountText(g, g.bait) + '  (Q/E)', { size: 15 });

  // context prompt
  const prompts = {
    idle: 'HOLD Space / mouse to charge your cast — release in the gold to reach deep water',
    charging: 'Release to cast! Gold band = the deep, where the big shadows live',
    flying: 'Away it goes…',
    waiting: 'Watch the bobber… nibbles mean something is tasting the bait',
    bite: 'STRIKE NOW — Space / click!',
    fight: 'HOLD to reel · RELEASE on runs & surges · A/D lean against darts',
    catch: 'Space / click to keep fishing · J journal · B shop',
  };
  if (prompts[g.mode]) {
    panel(ctx, 290, 664, 700, 42, 0.82);
    text(ctx, prompts[g.mode], 640, 686, 16.5, PAPER, 'center', 700);
  }
  if (g.messageT > 0 && g.message) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, g.messageT);
    panel(ctx, 340, 122, 600, 40, 0.8);
    text(ctx, g.message, 640, 143, 16.5, '#ffe9a8', 'center', 700);
    ctx.restore();
  }
  if (g.combo > 1) text(ctx, '🔥 combo ×' + g.combo, 640, 182, 19, '#ffb85c', 'center', 900);

  if (g.mode === 'charging') {
    const x = 440, y = 596, w = 400;
    panel(ctx, x - 16, y - 34, w + 32, 74, 0.88);
    text(ctx, 'CAST POWER', x, y - 14, 14, PAPER, 'left', 800);
    text(ctx, g.power < 0.38 ? 'shallows' : g.power < 0.72 ? 'reed edge' : 'THE DEEP', x + w, y - 14, 14, GOLD, 'right', 900);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    rr(ctx, x, y, w, 20, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,184,92,0.5)';
    ctx.fillRect(x + w * 0.72, y, w * 0.28, 20);
    ctx.fillStyle = g.power > 0.72 ? GOLD : '#7ad9c2';
    rr(ctx, x, y, Math.max(6, w * g.power), 20, 8); ctx.fill();
  }
  if (g.mode === 'fight') {
    const f = g.hooked;
    const tColor = f.tension > 82 ? '#e8452e' : f.tension > 55 ? '#ffb85c' : '#7ad9c2';
    meter(ctx, 420, 578, 440, f.tension / 100, tColor, 'LINE TENSION', Math.round(f.tension) + '%');
    // danger tick
    ctx.fillStyle = '#e8452e';
    ctx.fillRect(420 + 440 * 0.92, 584, 3, 14);
    meter(ctx, 420, 628, 208, 1 - f.dist / f.startDist, '#7ab8d9', 'DISTANCE', f.dist.toFixed(1) + ' m');
    meter(ctx, 652, 628, 208, Math.max(0, f.stamina / f.maxStamina), '#b8e986', 'FISH STAMINA',
      f.phase === 'surge' ? 'SURGING!' : f.phase === 'run' ? 'running…' : 'resting');
    if (f.dartT > 0) {
      text(ctx, f.dart < 0 ? '◀◀ it darts left — lean D!' : 'it darts right — lean A! ▶▶',
        640, 540, 19, '#ffd76a', 'center', 900);
    }
    panel(ctx, 1012, 150, 252, 86, 0.86);
    text(ctx, 'ON THE LINE', 1028, 170, 13, 'rgba(253,246,227,0.75)', 'left', 800);
    text(ctx, f.sp.name, 1028, 194, 20, PAPER, 'left', 900);
    text(ctx, rarityStars(f.sp.rarity) + '  ~' + f.weight.toFixed(1) + ' kg', 1028, 218, 15, GOLD, 'left', 700);
  }
  if (g.paused) {
    panel(ctx, 490, 320, 300, 70, 0.9);
    text(ctx, 'Paused — P to resume', 640, 356, 20, PAPER, 'center', 800);
  }
}

// --- overlays -------------------------------------------------------------------
function drawTitle(g, ctx) {
  panel(ctx, 330, 128, 620, 408, 0.9);
  text(ctx, '🏮 LANTERN TIDE 🏮', 640, 178, 44, GOLD, 'center', 900);
  text(ctx, 'the night angler’s ledger', 640, 216, 19, PAPER, 'center', 600);
  const lines = [
    'One lake, three lantern-lit spots, twelve species —',
    'from ember minnows to the Lantern Leviathan that',
    'only rises on rainy nights in the deep.',
    '',
    'HOLD Space to charge a cast, release in the gold.',
    'Strike when the bobber dips. Reel while the fish',
    'rests, ease off when it runs, lean against its darts.',
    'Sell the day’s catch, buy bait & tackle, fill the journal.',
  ];
  lines.forEach((l, i) => text(ctx, l, 640, 258 + i * 27, 17.5, PAPER, 'center', 600));
  button(g, ctx, 'start', 520, 466, 240, 48, '🎣  Cast off (Space)', { active: true, size: 18 });
}

function drawCatch(g, ctx) {
  const c = g.lastCatch;
  if (!c) return;
  const pop = Math.min(1, g.catchT * 3.2);
  const w = 560 * (0.85 + pop * 0.15), h = 372;
  const x = 640 - w / 2, y = 158;
  panel(ctx, x, y, w, h, 0.94);
  text(ctx, c.isNew ? '✦ NEW SPECIES! ✦' : 'CAUGHT!', 640, y + 38, 30, GOLD, 'center', 900);
  drawFish(ctx, c.sp, 640, y + 128, 1.55, 1, g.time * 7);
  text(ctx, c.sp.name, 640, y + 202, 30, PAPER, 'center', 900);
  text(ctx, rarityStars(c.sp.rarity) + (c.trophy ? '   🏆 TROPHY SIZE' : ''), 640, y + 234, 17, GOLD, 'center', 800);
  text(ctx, c.weight.toFixed(2) + ' kg   ·   sold for ' + c.total + ' coins' +
    (c.comboBonus ? ' (incl. +' + c.comboBonus + ' combo)' : '') + (c.perfect ? ' · perfect hook +8' : ''),
    640, y + 266, 17.5, PAPER, 'center', 700);
  const prog = journalProgress(g);
  text(ctx, 'Day ' + g.day + ': ' + g.dayCatches + ' fish · ' + g.dayCoins + ' coins · journal ' +
    prog.found + '/' + prog.total + ' species · best ' + g.best.toFixed(1) + ' kg',
    640, y + 298, 15.5, 'rgba(253,246,227,0.85)', 'center', 600);
  button(g, ctx, 'keep', 520, y + 318, 240, 42, 'Keep fishing →', { active: true, size: 17 });
}

function drawJournal(g, ctx) {
  panel(ctx, 90, 92, 1100, 540, 0.95);
  const prog = journalProgress(g);
  text(ctx, '📖 The Angler’s Journal', 128, 130, 30, GOLD, 'left', 900);
  text(ctx, prog.found + ' of ' + prog.total + ' species · ' + g.catches + ' fish · ' +
    g.totalWeight.toFixed(1) + ' kg all-time', 1152, 130, 16, PAPER, 'right', 700);
  SPECIES.forEach((sp, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 122 + col * 196, y = 162 + row * 122;
    const j = g.journal[sp.id];
    const found = j.count > 0;
    ctx.fillStyle = found ? 'rgba(255,184,92,0.13)' : 'rgba(255,255,255,0.05)';
    rr(ctx, x, y, 184, 110, 12); ctx.fill();
    ctx.strokeStyle = found ? 'rgba(255,184,92,0.5)' : 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.4;
    rr(ctx, x, y, 184, 110, 12); ctx.stroke();
    drawFish(ctx, sp, x + 92, y + 38, 0.72, 1, g.time * 4 + i, found ? 1 : 0.9, !found);
    text(ctx, found ? sp.name : '???', x + 92, y + 74, 15.5, found ? PAPER : 'rgba(253,246,227,0.5)', 'center', 800);
    text(ctx, found ? rarityStars(sp.rarity) + '  ×' + j.count + '  best ' + j.best.toFixed(1) + 'kg'
      : rarityStars(sp.rarity) + '  not yet caught',
      x + 92, y + 94, 12.5, found ? GOLD : 'rgba(253,246,227,0.45)', 'center', 700);
  });
  // day ledger column
  const lx = 930;
  text(ctx, '🧾 Day ' + g.day + ' ledger', lx, 176, 19, GOLD, 'left', 900);
  const rows = [
    ['Fish caught', String(g.dayCatches)],
    ['Coins earned', g.dayCoins + ' 🪙'],
    ['Coins in purse', g.coins + ' 🪙'],
    ['Spent on tackle', g.spent + ' 🪙'],
    ['Best today', g.dayBest ? g.dayBest.toFixed(2) + ' kg' : '—'],
    ['Perfect hooks', String(g.perfects)],
    ['Escaped / snapped', g.escaped + ' / ' + g.snapped],
    ['Score', String(g.score)],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, lx, 208 + i * 30, 15, 'rgba(253,246,227,0.85)', 'left', 600);
    text(ctx, v, 1152, 208 + i * 30, 15, PAPER, 'right', 800);
  });
  text(ctx, 'Recent catches', lx, 462, 17, GOLD, 'left', 900);
  if (!g.log.length) text(ctx, 'nothing yet — cast!', lx, 490, 14.5, PAPER, 'left', 600);
  g.log.slice(0, 4).forEach((e, i) => {
    text(ctx, clockText(e.clock) + '  ' + e.name, lx, 490 + i * 27, 14, PAPER, 'left', 600);
    text(ctx, e.weight.toFixed(1) + 'kg · ' + e.value + '🪙', 1152, 490 + i * 27, 14, GOLD, 'right', 700);
  });
  button(g, ctx, 'close', 560, 578, 160, 40, 'Close (J)', { active: true, size: 16 });
}

function drawShop(g, ctx) {
  panel(ctx, 150, 92, 980, 540, 0.95);
  text(ctx, '🛒 Tackle & Bait', 190, 132, 30, GOLD, 'left', 900);
  text(ctx, 'purse: ' + g.coins + ' 🪙', 1090, 132, 19, '#ffd76a', 'right', 900);
  text(ctx, 'BAIT — click to buy a pack (Q/E to choose what’s on the hook)', 190, 172, 15, PAPER, 'left', 700);
  BAITS.forEach((b, i) => {
    const x = 190 + i * 232, y = 192;
    ctx.fillStyle = g.bait === i ? 'rgba(255,184,92,0.18)' : 'rgba(255,255,255,0.06)';
    rr(ctx, x, y, 216, 128, 12); ctx.fill();
    ctx.strokeStyle = g.bait === i ? GOLD : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.6;
    rr(ctx, x, y, 216, 128, 12); ctx.stroke();
    text(ctx, ['🪱', '✨', '🥄', '🦋'][i] + ' ' + b.name, x + 108, y + 28, 17, PAPER, 'center', 900);
    text(ctx, b.blurb, x + 108, y + 54, 13.5, 'rgba(253,246,227,0.8)', 'center', 600);
    text(ctx, 'in the tin: ×' + baitCountText(g, i), x + 108, y + 78, 14.5, GOLD, 'center', 700);
    if (b.price === 0) button(g, ctx, 'use-bait' + i, x + 38, y + 92, 140, 28, 'Use (free)', { size: 14 });
    else button(g, ctx, 'buy-bait' + i, x + 28, y + 92, 160, 28,
      'Buy ' + b.pack + ' · ' + b.price + '🪙', { size: 14, active: g.coins >= b.price });
  });
  text(ctx, 'TACKLE — permanent upgrades, three levels each', 190, 362, 15, PAPER, 'left', 700);
  UPGRADES.forEach((up, i) => {
    const x = 190 + i * 312, y = 384;
    const lvl = g.upgrades[up.id];
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    rr(ctx, x, y, 296, 140, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    rr(ctx, x, y, 296, 140, 12); ctx.stroke();
    text(ctx, ['🎣', '⚙️', '🧵'][i] + ' ' + up.name, x + 148, y + 30, 18, PAPER, 'center', 900);
    text(ctx, '●'.repeat(lvl) + '○'.repeat(3 - lvl) + '  level ' + lvl + '/3', x + 148, y + 60, 16, GOLD, 'center', 800);
    text(ctx, up.blurb, x + 148, y + 86, 14, 'rgba(253,246,227,0.85)', 'center', 600);
    if (lvl >= 3) text(ctx, 'fully upgraded ✦', x + 148, y + 116, 15, '#b8e986', 'center', 800);
    else button(g, ctx, 'buy-up-' + up.id, x + 68, y + 100, 160, 30,
      'Upgrade · ' + up.prices[lvl] + '🪙', { size: 14, active: g.coins >= up.prices[lvl] });
  });
  button(g, ctx, 'close', 560, 566, 160, 42, 'Close (B)', { active: true, size: 16 });
}

function drawDayEnd(g, ctx) {
  panel(ctx, 340, 150, 600, 400, 0.94);
  text(ctx, '🌙 Day ' + g.day + ' is done', 640, 200, 34, GOLD, 'center', 900);
  const prog = journalProgress(g);
  const lines = [
    'Fish caught today:  ' + g.dayCatches,
    'Coins earned:  ' + g.dayCoins + ' 🪙   (purse ' + g.coins + ')',
    'Best of the day:  ' + (g.dayBest ? g.dayBest.toFixed(2) + ' kg' : 'the one that got away'),
    'Journal:  ' + prog.found + '/' + prog.total + ' species',
    'All-time:  ' + g.catches + ' fish · ' + g.totalWeight.toFixed(1) + ' kg · score ' + g.score,
    '',
    prog.found >= prog.total ? 'Every species in the lake knows your lantern. ✦'
      : 'The leviathan still circles the deep…',
  ];
  lines.forEach((l, i) => text(ctx, l, 640, 252 + i * 32, 18, PAPER, 'center', 700));
  button(g, ctx, 'nextday', 500, 478, 280, 48, '☀  Start day ' + (g.day + 1), { active: true, size: 18 });
}

export function render(g, ctx) {
  g.buttons = [];
  ctx.save();
  if (g.shake > 0) {
    ctx.translate(Math.sin(g.time * 70) * g.shake, Math.cos(g.time * 63) * g.shake * 0.6);
  }
  drawSky(g, ctx);
  drawUnderwater(g, ctx);
  // ambient fish, dimmer with depth
  for (const a of g.ambient) {
    if (g.mode === 'fight' && Math.abs(a.x - g.hooked.x) < 90) continue;
    drawFish(ctx, a.sp, a.x, a.y, a.scale, a.dir, g.time * 5 + a.phase, 0.82);
  }
  // the fish coming for the bait
  if ((g.mode === 'waiting' || g.mode === 'bite') && g.approaching) {
    drawFish(ctx, g.approaching.sp, g.bobber.x - 90, WATER_Y + g.hookDepth, 0.9, 1, g.time * 8);
  } else if (g.mode === 'waiting') {
    const near = SPECIES[(g.casts + g.day) % SPECIES.length];
    const hx = g.bobber.x + Math.sin(g.time * 1.3) * 14;
    drawFish(ctx, near, hx - 120 + Math.sin(g.time * 0.7) * 26, WATER_Y + g.hookDepth + 16, 0.8, 1, g.time * 6, 0.75);
  }
  if (g.mode === 'fight') {
    const f = g.hooked;
    drawFish(ctx, f.sp, f.x, f.y, 1.05, f.phase === 'rest' ? -1 : 1, g.time * (f.phase === 'rest' ? 6 : 13));
  }
  drawSurface(g, ctx);
  const tip = drawPierAndAngler(g, ctx);
  drawLineAndBobber(g, ctx, tip);
  // particles
  for (const p of g.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawWeather(g, ctx);
  ctx.restore();

  drawHud(g, ctx);
  if (g.mode === 'title') drawTitle(g, ctx);
  else if (g.mode === 'catch') drawCatch(g, ctx);
  else if (g.mode === 'journal') drawJournal(g, ctx);
  else if (g.mode === 'shop') drawShop(g, ctx);
  else if (g.mode === 'dayend') drawDayEnd(g, ctx);
}
