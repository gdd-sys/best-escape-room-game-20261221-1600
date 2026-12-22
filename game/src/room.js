// Drawing the keeper's study: one room, one frame. Stone walls, a storm
// window, the stopped clock, the tide chart, desk, safe and the dial door —
// every lock and clue visible at once, lit by the oil lamp once it burns.

import { drawSymbolGlyph } from './symbols.js';
import { DIAL_SYMBOLS } from './state.js';

export const W = 1280, H = 720;
export const ROOM_TOP = 50, ROOM_BOTTOM = 606;

// Hotspot rectangles, shared with input.js.
export const LAYOUT = {
  window: { x: 66, y: 80, w: 238, h: 306, label: 'Storm window' },
  clock: { x: 368, y: 88, w: 124, h: 150, label: 'Stopped clock — 7:24' },
  chart: { x: 516, y: 92, w: 192, h: 214, label: 'Tide chart' },
  shelf: { x: 732, y: 104, w: 232, h: 116, label: 'Shelf of signal flags' },
  stove: { x: 52, y: 424, w: 146, h: 164, label: 'Cold stove' },
  lamp: { x: 288, y: 282, w: 92, h: 128, label: 'Oil lamp' },
  drawer: { x: 424, y: 428, w: 196, h: 104, label: 'Desk drawer' },
  rug: { x: 308, y: 540, w: 638, h: 66, label: 'Worn rug' },
  safe: { x: 716, y: 344, w: 242, h: 238, label: 'Harbour safe — keypad' },
  coat: { x: 962, y: 140, w: 48, h: 230, label: "Keeper's oilskin coat" },
  door: { x: 1016, y: 88, w: 212, h: 498, label: 'Lamp-stair door — symbol dials' },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

function drawWallsAndFloor(ctx, lampLit) {
  ctx.fillStyle = grad(ctx, 0, ROOM_TOP, 0, 510, [[0, '#2b3a40'], [0.6, '#22313a'], [1, '#1a2831']]);
  ctx.fillRect(0, ROOM_TOP, W, 460);
  // Stone courses, slightly irregular.
  ctx.strokeStyle = 'rgba(10,16,20,0.35)'; ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = ROOM_TOP + 18 + row * 52;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = (row % 2) * 90; x < W; x += 180) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 52); ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(190,215,205,0.05)';
  for (let i = 0; i < 26; i++) { // damp sheen patches, fixed pseudo-random
    const x = (i * 173) % W, y = ROOM_TOP + ((i * 97) % 420);
    ctx.beginPath(); ctx.ellipse(x, y, 60 + (i % 5) * 22, 16 + (i % 3) * 8, 0.2, 0, Math.PI * 2); ctx.fill();
  }
  // Floorboards in perspective.
  ctx.fillStyle = grad(ctx, 0, 500, 0, ROOM_BOTTOM, [[0, '#3a2d20'], [1, '#241a10']]);
  ctx.fillRect(0, 500, W, ROOM_BOTTOM - 500);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath(); ctx.moveTo(640 + i * 62, 500); ctx.lineTo(640 + i * 118, ROOM_BOTTOM); ctx.stroke();
  }
  for (const y of [522, 552, 582]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 496, W, 8); // skirting shadow
  if (!lampLit) { ctx.fillStyle = 'rgba(16,30,48,0.34)'; ctx.fillRect(0, ROOM_TOP, W, ROOM_BOTTOM - ROOM_TOP); }
}

function drawStormWindow(ctx, t, won) {
  const { x, y, w, h } = LAYOUT.window;
  ctx.save();
  // Arched opening.
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 90);
  ctx.lineTo(x + w, y + h); ctx.closePath();
  ctx.clip();
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, won
    ? [[0, '#f2c184'], [0.55, '#d98d63'], [1, '#5d7d84']]
    : [[0, '#101e2c'], [0.55, '#17303f'], [1, '#1d4250']]);
  ctx.fillRect(x, y - 50, w, h + 60);
  // The great lamp's beam, sweeping past — or dawn, once the door is open.
  if (!won) {
    const sweep = Math.sin(t * 0.35) * 0.9;
    ctx.save();
    ctx.translate(x + w * 0.85, y + 40); ctx.rotate(-0.08 + sweep * 0.28);
    const beam = ctx.createLinearGradient(0, 0, -w * 1.6, 0);
    beam.addColorStop(0, 'rgba(255,236,180,0.34)'); beam.addColorStop(1, 'rgba(255,236,180,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-w * 1.6, -46); ctx.lineTo(-w * 1.6, 66); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(255,224,160,0.9)';
    ctx.beginPath(); ctx.arc(x + w * 0.62, y + h * 0.52, 30, 0, Math.PI * 2); ctx.fill();
  }
  // Sea: layered swells with foam crests.
  for (let layer = 0; layer < 4; layer++) {
    const baseY = y + h * (0.58 + layer * 0.11);
    ctx.fillStyle = ['#1c3d4a', '#224a57', '#2a5766', '#336473'][layer];
    ctx.beginPath(); ctx.moveTo(x, y + h);
    for (let px = 0; px <= w; px += 8) {
      ctx.lineTo(x + px, baseY + Math.sin(px * 0.045 + t * (1.1 + layer * 0.3) + layer * 2) * (5 + layer * 2));
    }
    ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(214,238,228,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = baseY + Math.sin(px * 0.045 + t * (1.1 + layer * 0.3) + layer * 2) * (5 + layer * 2);
      if (px === 0) ctx.moveTo(x + px, py); else ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  // Rain needling the glass.
  if (!won) {
    ctx.strokeStyle = 'rgba(190,220,235,0.4)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 46; i++) {
      const rx = x + ((i * 67 + t * 260) % w);
      const ry = y + ((i * 113 + t * 520) % h);
      ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15);
    }
    ctx.stroke();
  }
  ctx.restore();
  // Frame and mullions.
  ctx.strokeStyle = '#141c20'; ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 90);
  ctx.lineTo(x + w, y + h); ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 6); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h * 0.52); ctx.lineTo(x + w, y + h * 0.52);
  ctx.stroke();
  ctx.fillStyle = '#1c262b'; ctx.fillRect(x - 10, y + h, w + 20, 12);
}

function drawStoppedClock(ctx) {
  const cx = 430, cy = 150, r = 56;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(cx + 6, cy + 10, r + 8, r + 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3421';
  ctx.beginPath(); ctx.arc(cx, cy, r + 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8dfc8';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a7a55'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r - 5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#2c2620'; ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
    if (n % 3 === 0) ctx.fillText(String(n), cx + Math.cos(a) * (r - 16), cy + Math.sin(a) * (r - 16));
    else {
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * (r - 11), cy + Math.sin(a) * (r - 11), 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Hands frozen at 7:24 — the hour the light died.
  const hourA = ((7 + 24 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (24 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#1e1a14'; ctx.lineCap = 'round';
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourA) * r * 0.52, cy + Math.sin(hourA) * r * 0.52); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minA) * r * 0.8, cy + Math.sin(minA) * r * 0.8); ctx.stroke();
  ctx.fillStyle = '#8c3b2e';
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  // Pendulum case below, rod still.
  ctx.fillStyle = '#3d2b1a'; rr(ctx, cx - 20, cy + r + 6, 40, 34, 5); ctx.fill();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy + r + 8); ctx.lineTo(cx, cy + r + 30); ctx.stroke();
  ctx.fillStyle = '#c9a24d';
  ctx.beginPath(); ctx.arc(cx, cy + r + 32, 8, 0, Math.PI * 2); ctx.fill();
}

function drawTideChart(ctx, lampLit) {
  const { x, y, w, h } = LAYOUT.chart;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, x + 6, y + 8, w, h, 4); ctx.fill();
  ctx.fillStyle = lampLit ? '#e3d3a8' : '#9a8f74';
  rr(ctx, x, y, w, h, 4); ctx.fill();
  ctx.strokeStyle = '#7a6742'; ctx.lineWidth = 3; rr(ctx, x + 6, y + 6, w - 12, h - 12, 3); ctx.stroke();
  ctx.fillStyle = '#4d3d22'; ctx.textAlign = 'center';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('TIDE CHART', x + w / 2, y + 26);
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillText('harbour marks, in order', x + w / 2, y + 43);
  // Coastline squiggle and soundings.
  ctx.strokeStyle = 'rgba(70,95,105,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 78);
  ctx.bezierCurveTo(x + 60, y + 58, x + 84, y + 96, x + 122, y + 80);
  ctx.bezierCurveTo(x + 148, y + 70, x + 160, y + 88, x + w - 16, y + 76);
  ctx.stroke();
  ctx.fillStyle = 'rgba(70,95,105,0.8)'; ctx.font = '10px Georgia, serif';
  for (const [dx, dy, s] of [[40, 104, '7'], [86, 112, '12'], [132, 104, '4'], [160, 118, '9']]) {
    ctx.fillText(s, x + dx, y + dy);
  }
  // The three marks in order — plain sight, once the lamp is lit.
  const marks = ['gull', 'wave', 'anchor'];
  marks.forEach((m, i) => {
    const cx = x + 38 + i * 58, cy = y + 152;
    ctx.fillStyle = lampLit ? '#f2e6c4' : '#a99c7c';
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8c3b2e'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
    drawSymbolGlyph(ctx, m, cx, cy, 14, lampLit ? '#33302a' : 'rgba(51,48,42,0.45)');
    ctx.fillStyle = '#4d3d22'; ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(String(i + 1), cx, cy + 38);
    if (i < 2) {
      ctx.strokeStyle = '#8c3b2e'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx + 26, cy); ctx.lineTo(cx + 38, cy);
      ctx.lineTo(cx + 32, cy - 5); ctx.moveTo(cx + 38, cy); ctx.lineTo(cx + 32, cy + 5);
      ctx.stroke();
    }
  });
  ctx.fillStyle = '#4d3d22'; ctx.font = 'italic 11.5px Georgia, serif';
  ctx.fillText('gull over wave, anchor last', x + w / 2, y + h - 14);
  if (!lampLit) { ctx.fillStyle = 'rgba(18,32,48,0.45)'; rr(ctx, x, y, w, h, 4); ctx.fill(); }
}

function drawShelf(ctx) {
  const { x, y, w } = LAYOUT.shelf;
  const bookCols = ['#6e3b32', '#33565e', '#77683a', '#4c3a5e', '#5e4a2e', '#39524a', '#7a4a3a'];
  let bx = x + 8;
  bookCols.forEach((c, i) => {
    const bw = 20 + (i % 3) * 5, bh = 62 + (i % 4) * 7;
    ctx.fillStyle = c; ctx.fillRect(bx, y + 86 - bh, bw, bh);
    ctx.fillStyle = 'rgba(232,223,200,0.65)';
    ctx.fillRect(bx + 3, y + 86 - bh + 8, bw - 6, 3);
    ctx.fillRect(bx + 3, y + 86 - bh + bh - 12, bw - 6, 3);
    bx += bw + 4;
  });
  // Folded signal flags and the big shell.
  const flagCols = ['#b8543f', '#d9c9a3', '#33565e'];
  flagCols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(bx + 8, y + 58 - i * 13, 52, 12); });
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
  flagCols.forEach((c, i) => ctx.strokeRect(bx + 8, y + 58 - i * 13, 52, 12));
  drawSymbolGlyph(ctx, 'shell', bx + 34, y + 30, 17, '#d8c8ae');
  ctx.fillStyle = '#3d2b1a'; ctx.fillRect(x - 6, y + 86, w + 12, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x - 6, y + 98, w + 12, 6);
  // Brackets.
  ctx.fillStyle = '#2a1e12';
  ctx.beginPath(); ctx.moveTo(x + 16, y + 104); ctx.lineTo(x + 16, y + 128); ctx.lineTo(x + 40, y + 104); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + w - 16, y + 104); ctx.lineTo(x + w - 16, y + 128); ctx.lineTo(x + w - 40, y + 104); ctx.closePath(); ctx.fill();
}

function drawStove(ctx) {
  const { x, y, w, h } = LAYOUT.stove;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h - 2, w * 0.55, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#22282c'; rr(ctx, x + 12, y + 46, w - 24, h - 66, 14); ctx.fill();
  ctx.fillStyle = '#2e363c'; rr(ctx, x + 12, y + 46, w - 24, 26, 12); ctx.fill();
  ctx.fillStyle = '#161b1e'; rr(ctx, x + 34, y + 84, w - 68, 52, 8); ctx.fill(); // fire door, cold
  ctx.strokeStyle = '#454f55'; ctx.lineWidth = 3; rr(ctx, x + 34, y + 84, w - 68, 52, 8); ctx.stroke();
  ctx.fillStyle = '#6b767d';
  ctx.beginPath(); ctx.arc(x + w - 44, y + 110, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#22282c'; ctx.fillRect(x + w / 2 - 11, y - 6, 22, 56); // flue
  // Kettle on top.
  ctx.fillStyle = '#3c464d';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 40, 30, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#59656d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 34, 20, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w / 2 + 24, y + 38); ctx.lineTo(x + w / 2 + 40, y + 24); ctx.stroke();
  ctx.fillStyle = '#161b1e';
  ctx.fillRect(x + 22, y + h - 24, 12, 22); ctx.fillRect(x + w - 34, y + h - 24, 12, 22);
}

function drawDeskAndLamp(ctx, state, t) {
  const f = state.flags;
  // Desk body and top.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(440, 588, 230, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3421'; ctx.fillRect(238, 408, 408, 168);
  ctx.fillStyle = grad(ctx, 0, 392, 0, 416, [[0, '#6b4c2c'], [1, '#503822']]);
  ctx.fillRect(224, 392, 436, 24);
  ctx.fillStyle = 'rgba(255,220,170,0.14)'; ctx.fillRect(224, 392, 436, 4);
  // Kneehole and legs.
  ctx.fillStyle = '#2e2013'; ctx.fillRect(258, 440, 150, 118);
  ctx.fillStyle = '#3d2b1a'; ctx.fillRect(238, 540, 20, 44); ctx.fillRect(626, 540, 20, 44);
  // Papers, mug, spectacles on the desktop.
  ctx.fillStyle = '#e0d2ac';
  ctx.save(); ctx.translate(508, 388); ctx.rotate(-0.06); ctx.fillRect(-52, -8, 104, 12); ctx.restore();
  ctx.fillStyle = '#cdbb8e';
  ctx.save(); ctx.translate(520, 384); ctx.rotate(0.09); ctx.fillRect(-46, -6, 92, 10); ctx.restore();
  ctx.fillStyle = '#33565e'; rr(ctx, 592, 366, 30, 28, 5); ctx.fill();
  ctx.strokeStyle = '#33565e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(628, 380, 9, -1.2, 1.2); ctx.stroke();
  ctx.strokeStyle = 'rgba(220,225,220,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(452, 386, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(478, 386, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(463, 386); ctx.lineTo(467, 386); ctx.stroke();
  // The drawer: brass lock, or pulled open.
  const d = LAYOUT.drawer;
  if (f.drawerOpen) {
    ctx.fillStyle = '#241708'; ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.fillStyle = '#5d4126'; rr(ctx, d.x - 14, d.y + 16, d.w + 28, d.h - 6, 6); ctx.fill();
    ctx.fillStyle = '#6e4f2e'; rr(ctx, d.x - 6, d.y + 24, d.w + 12, d.h - 30, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; rr(ctx, d.x - 6, d.y + 24, d.w + 12, d.h - 30, 4); ctx.stroke();
    ctx.fillStyle = '#c9a24d';
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + d.h - 22, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8cf9a'; ctx.font = 'italic 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('drawer open — matches & log page taken', d.x + d.w / 2, d.y + 48);
  } else {
    ctx.fillStyle = '#543c22'; rr(ctx, d.x, d.y, d.w, d.h, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3; rr(ctx, d.x + 10, d.y + 10, d.w - 20, d.h - 20, 4); ctx.stroke();
    ctx.fillStyle = '#c9a24d';
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 42, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e2013';
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 38, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(d.x + d.w / 2 - 3, d.y + 38, 6, 13);
    ctx.strokeStyle = '#a8843a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 74, 16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  // Oil lamp on the desk.
  const lx = 334, ly = 392;
  ctx.fillStyle = '#7a5a28';
  ctx.beginPath(); ctx.ellipse(lx, ly - 4, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = grad(ctx, lx - 24, 0, lx + 24, 0, [[0, '#8a6a30'], [0.5, '#d9ae55'], [1, '#7a5a28']]);
  ctx.beginPath(); ctx.ellipse(lx, ly - 26, 25, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4420'; ctx.fillRect(lx - 7, ly - 52, 14, 12);
  // Glass chimney.
  ctx.fillStyle = f.lampLit ? 'rgba(255,214,140,0.28)' : 'rgba(190,215,225,0.16)';
  ctx.beginPath();
  ctx.moveTo(lx - 13, ly - 50);
  ctx.quadraticCurveTo(lx - 20, ly - 82, lx - 10, ly - 104);
  ctx.lineTo(lx + 10, ly - 104);
  ctx.quadraticCurveTo(lx + 20, ly - 82, lx + 13, ly - 50);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(230,240,240,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (f.lampLit) {
    const flick = Math.sin(t * 11) * 1.6 + Math.sin(t * 23 + 1) * 1.1;
    const flame = ctx.createRadialGradient(lx, ly - 68, 2, lx, ly - 68, 30);
    flame.addColorStop(0, 'rgba(255,246,210,0.95)');
    flame.addColorStop(0.4, 'rgba(255,190,90,0.75)');
    flame.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = flame;
    ctx.beginPath(); ctx.ellipse(lx + flick * 0.4, ly - 68, 17, 27 + flick, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.ellipse(lx + flick * 0.4, ly - 64, 5, 11, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawRug(ctx, state, t) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(348, 556); ctx.lineTo(906, 556); ctx.lineTo(946, 605); ctx.lineTo(308, 605);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#5e3230'; ctx.fillRect(300, 548, 660, 64);
  ctx.strokeStyle = '#c8a86a'; ctx.lineWidth = 3;
  ctx.strokeRect(356, 561, 544, 40);
  ctx.strokeStyle = 'rgba(200,168,106,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const cx = 410 + i * 64;
    ctx.beginPath();
    ctx.moveTo(cx, 564); ctx.lineTo(cx + 20, 581); ctx.lineTo(cx, 598); ctx.lineTo(cx - 20, 581);
    ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
  if (!state.flags.keyTaken) {
    // Turned-up corner with a brass glint — the clue in plain sight,
    // clear of the desk so a first look catches it.
    ctx.fillStyle = '#7a4440';
    ctx.beginPath();
    ctx.moveTo(308, 605); ctx.lineTo(398, 605); ctx.lineTo(348, 556);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c8a86a'; ctx.lineWidth = 2; ctx.stroke();
    const glint = 0.55 + 0.45 * Math.sin(t * 2.6);
    ctx.fillStyle = `rgba(255,214,110,${glint})`;
    ctx.beginPath(); ctx.arc(356, 594, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(255,230,160,${glint * 0.8})`; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(356, 582); ctx.lineTo(356, 605);
    ctx.moveTo(344, 594); ctx.lineTo(368, 594);
    ctx.stroke();
  }
}

function drawSafe(ctx, state) {
  const s = LAYOUT.safe, f = state.flags;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath(); ctx.ellipse(s.x + s.w / 2, s.y + s.h - 2, s.w * 0.58, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = grad(ctx, s.x, 0, s.x + s.w, 0, [[0, '#2c383e'], [0.5, '#3d4c53'], [1, '#263137']]);
  rr(ctx, s.x, s.y, s.w, s.h, 16); ctx.fill();
  ctx.strokeStyle = '#141c20'; ctx.lineWidth = 4; rr(ctx, s.x, s.y, s.w, s.h, 16); ctx.stroke();
  // Rivets.
  ctx.fillStyle = '#6b7a81';
  for (const [dx, dy] of [[18, 18], [s.w - 18, 18], [18, s.h - 18], [s.w - 18, s.h - 18]]) {
    ctx.beginPath(); ctx.arc(s.x + dx, s.y + dy, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#c8b98a'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('H A R B O U R   S A F E', s.x + s.w / 2, s.y + 34);
  if (f.safeOpen) {
    // Door swung open: dark interior, crank inside until taken.
    ctx.fillStyle = '#0d1214'; rr(ctx, s.x + 22, s.y + 48, s.w - 96, s.h - 76, 10); ctx.fill();
    ctx.strokeStyle = '#55646b'; ctx.lineWidth = 3; rr(ctx, s.x + 22, s.y + 48, s.w - 96, s.h - 76, 10); ctx.stroke();
    if (!f.crankTaken) {
      ctx.strokeStyle = '#aebfc7'; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x + 62, s.y + 168); ctx.lineTo(s.x + 62, s.y + 104); ctx.lineTo(s.x + 128, s.y + 104);
      ctx.stroke();
      ctx.fillStyle = '#7a4a2b'; ctx.fillRect(s.x + 118, s.y + 72, 20, 42);
      ctx.fillStyle = '#d9e4e8'; ctx.font = 'italic 13px Georgia, serif';
      ctx.fillText('an iron crank', s.x + 92, s.y + 196);
    } else {
      ctx.fillStyle = '#7d8f96'; ctx.font = 'italic 13px Georgia, serif';
      ctx.fillText('open — and empty', s.x + 92, s.y + 130);
    }
    // The swung door panel with its keypad, edge-on at the right.
    ctx.fillStyle = '#33424a';
    ctx.beginPath();
    ctx.moveTo(s.x + s.w - 62, s.y + 48); ctx.lineTo(s.x + s.w - 14, s.y + 70);
    ctx.lineTo(s.x + s.w - 14, s.y + s.h - 52); ctx.lineTo(s.x + s.w - 62, s.y + s.h - 28);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#141c20'; ctx.lineWidth = 3; ctx.stroke();
  } else {
    // Closed door: keypad panel and wheel handle, plainly visible.
    ctx.strokeStyle = '#1b252b'; ctx.lineWidth = 3;
    rr(ctx, s.x + 18, s.y + 48, s.w - 36, s.h - 68, 12); ctx.stroke();
    // Wheel.
    const wx = s.x + 66, wy = s.y + 140;
    ctx.strokeStyle = '#93a5ad'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(wx, wy, 40, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 6;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      ctx.beginPath(); ctx.moveTo(wx, wy);
      ctx.lineTo(wx + Math.cos(a) * 40, wy + Math.sin(a) * 40); ctx.stroke();
    }
    ctx.fillStyle = '#c9a24d';
    ctx.beginPath(); ctx.arc(wx, wy, 11, 0, Math.PI * 2); ctx.fill();
    // Keypad.
    const kx = s.x + 128, ky = s.y + 62, kw = 92, kh = 150;
    ctx.fillStyle = '#182126'; rr(ctx, kx, ky, kw, kh, 10); ctx.fill();
    ctx.strokeStyle = '#55646b'; ctx.lineWidth = 2.5; rr(ctx, kx, ky, kw, kh, 10); ctx.stroke();
    ctx.fillStyle = '#9fd8b4'; rr(ctx, kx + 10, ky + 10, kw - 20, 26, 4); ctx.fill();
    ctx.fillStyle = '#12301e'; ctx.font = 'bold 17px monospace'; ctx.textAlign = 'center';
    ctx.fillText('• • • •', kx + kw / 2, ky + 29);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const bx = kx + 12 + c * 26, by = ky + 48 + r * 25;
      ctx.fillStyle = '#3d4c53'; rr(ctx, bx, by, 20, 19, 4); ctx.fill();
      ctx.fillStyle = '#d9e4e8'; ctx.font = 'bold 11px monospace';
      ctx.fillText(String(r * 3 + c + 1 > 9 ? (r === 3 && c === 1 ? '0' : '·') : r * 3 + c + 1), bx + 10, by + 14);
    }
    ctx.fillStyle = '#c8b98a'; ctx.font = 'italic 12.5px Georgia, serif';
    ctx.fillText('four digits', s.x + s.w / 2, s.y + s.h - 34);
  }
}

function drawCoat(ctx) {
  const { x, y } = LAYOUT.coat;
  ctx.fillStyle = '#141c20';
  ctx.beginPath(); ctx.arc(x + 24, y, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6a20'; // oilskin yellow, dulled by lamplight
  ctx.beginPath();
  ctx.moveTo(x + 24, y + 6);
  ctx.quadraticCurveTo(x - 6, y + 30, x, y + 96);   // left shoulder and sleeve
  ctx.lineTo(x + 4, y + 150); ctx.lineTo(x + 12, y + 150);
  ctx.lineTo(x + 10, y + 224); ctx.lineTo(x + 38, y + 224);
  ctx.lineTo(x + 36, y + 150); ctx.lineTo(x + 44, y + 150);
  ctx.lineTo(x + 48, y + 96);
  ctx.quadraticCurveTo(x + 54, y + 30, x + 24, y + 6);
  ctx.closePath(); ctx.fill();
  // Collar, button placket, belt and pockets say "coat", not "board".
  ctx.fillStyle = '#6e5416';
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 14); ctx.lineTo(x + 24, y + 34); ctx.lineTo(x + 36, y + 14);
  ctx.lineTo(x + 30, y + 8); ctx.lineTo(x + 18, y + 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,44,8,0.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 24, y + 34); ctx.lineTo(x + 24, y + 220); ctx.stroke();
  ctx.fillStyle = '#3d2c08';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + 24, y + 58 + i * 34, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = 'rgba(60,44,8,0.55)';
  ctx.fillRect(x + 9, y + 128, 30, 9);
  ctx.fillRect(x + 8, y + 168, 13, 18); ctx.fillRect(x + 28, y + 168, 13, 18);
  // Boots beneath.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x + 4, y + 238, 16, 34); ctx.fillRect(x + 4, y + 262, 26, 10);
  ctx.fillRect(x + 28, y + 238, 16, 34); ctx.fillRect(x + 28, y + 262, 26, 10);
}

function drawDoor(ctx, state, t) {
  const d = LAYOUT.door, f = state.flags;
  // Stone architrave and plate.
  ctx.fillStyle = '#1b262c'; rr(ctx, d.x - 12, d.y - 14, d.w + 24, d.h + 14, 8); ctx.fill();
  ctx.fillStyle = '#c8b98a'; rr(ctx, d.x + 36, d.y - 34, d.w - 72, 26, 5); ctx.fill();
  ctx.fillStyle = '#33302a'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('LAMP STAIR', d.x + d.w / 2, d.y - 16);
  if (f.doorOpen) {
    // Dawn beyond: light spill, wet steps going up.
    const glow = grad(ctx, d.x, d.y, d.x, d.y + d.h, [[0, '#f9dcab'], [0.5, '#eeb27c'], [1, '#a87a56']]);
    ctx.fillStyle = glow; ctx.fillRect(d.x, d.y, d.w, d.h);
    const sun = ctx.createRadialGradient(d.x + d.w * 0.66, d.y + 128, 6, d.x + d.w * 0.66, d.y + 128, 96);
    sun.addColorStop(0, 'rgba(255,248,220,0.95)');
    sun.addColorStop(0.35, 'rgba(255,226,170,0.75)');
    sun.addColorStop(1, 'rgba(255,210,150,0)');
    ctx.fillStyle = sun; ctx.fillRect(d.x, d.y, d.w, 280);
    ctx.fillStyle = '#fff3d4';
    ctx.beginPath(); ctx.arc(d.x + d.w * 0.66, d.y + 128, 30, 0, Math.PI * 2); ctx.fill();
    // Wet stone steps climbing to the lamp room, in profile.
    ctx.fillStyle = 'rgba(74,62,54,0.92)';
    ctx.beginPath();
    const steps = 7, sw = d.w / steps, sh = 34;
    ctx.moveTo(d.x, d.y + d.h);
    for (let i = 0; i < steps; i++) {
      ctx.lineTo(d.x + i * sw, d.y + d.h - i * sh);
      ctx.lineTo(d.x + (i + 1) * sw, d.y + d.h - i * sh);
    }
    ctx.lineTo(d.x + d.w, d.y + d.h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,190,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < steps; i++) {
      ctx.moveTo(d.x + i * sw, d.y + d.h - i * sh);
      ctx.lineTo(d.x + (i + 1) * sw, d.y + d.h - i * sh);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,160,0.20)';
    ctx.beginPath();
    ctx.moveTo(d.x, d.y + d.h); ctx.lineTo(d.x + d.w, d.y + d.h);
    ctx.lineTo(d.x + d.w + 90, ROOM_BOTTOM); ctx.lineTo(d.x - 130, ROOM_BOTTOM);
    ctx.closePath(); ctx.fill();
    // The door itself, swung toward us at the left.
    ctx.fillStyle = '#5e2f28';
    ctx.beginPath();
    ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 64, d.y + 44);
    ctx.lineTo(d.x - 64, d.y + d.h - 20); ctx.lineTo(d.x, d.y + d.h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3; ctx.stroke();
    return;
  }
  // Closed door: oxblood planks, iron bands, dial mechanism.
  ctx.fillStyle = grad(ctx, d.x, 0, d.x + d.w, 0, [[0, '#6e3830'], [0.5, '#7d4238'], [1, '#5e2f28']]);
  ctx.fillRect(d.x, d.y, d.w, d.h);
  ctx.strokeStyle = 'rgba(30,12,8,0.55)'; ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(d.x + (d.w / 4) * i, d.y); ctx.lineTo(d.x + (d.w / 4) * i, d.y + d.h); ctx.stroke();
  }
  ctx.fillStyle = '#22282c';
  ctx.fillRect(d.x, d.y + 52, d.w, 20); ctx.fillRect(d.x, d.y + d.h - 76, d.w, 20);
  ctx.fillStyle = '#6b767d';
  for (const by of [d.y + 62, d.y + d.h - 66]) {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(d.x + 24 + i * 42, by, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // The barring mechanism plate with three symbol dials.
  const px = d.x + 16, py = d.y + 150, pw = d.w - 32, ph = 168;
  ctx.fillStyle = grad(ctx, px, py, px, py + ph, [[0, '#3d4c53'], [1, '#2a363d']]);
  rr(ctx, px, py, pw, ph, 12); ctx.fill();
  ctx.strokeStyle = '#141c20'; ctx.lineWidth = 3.5; rr(ctx, px, py, pw, ph, 12); ctx.stroke();
  ctx.fillStyle = '#c8b98a'; ctx.font = 'bold 12.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('HARBOUR MARKS', d.x + d.w / 2, py + 24);
  state.dials.forEach((dial, i) => {
    const cx = px + 38 + i * 52, cy = py + 66;
    ctx.fillStyle = '#e8dfc8';
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
    // Knurl ticks.
    ctx.strokeStyle = '#5d6d74'; ctx.lineWidth = 2;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26);
      ctx.lineTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30);
      ctx.stroke();
    }
    drawSymbolGlyph(ctx, DIAL_SYMBOLS[dial], cx, cy, 14, '#33302a');
    ctx.fillStyle = '#8c3b2e';
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 36); ctx.lineTo(cx + 6, cy - 36); ctx.lineTo(cx, cy - 28);
    ctx.closePath(); ctx.fill();
  });
  // Crank socket, or the fitted crank.
  const sx = d.x + d.w / 2, sy = py + 132;
  if (f.crankFitted) {
    ctx.strokeStyle = '#aebfc7'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(sx + 44, sy); ctx.lineTo(sx + 44, sy - 40);
    ctx.stroke();
    ctx.fillStyle = '#7a4a2b'; rr(ctx, sx + 34, sy - 76, 20, 42, 6); ctx.fill();
    ctx.fillStyle = '#c9a24d';
    ctx.beginPath(); ctx.arc(sx, sy, 12, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#141c20'; rr(ctx, sx - 17, sy - 17, 34, 34, 6); ctx.fill();
    ctx.strokeStyle = '#93a5ad'; ctx.lineWidth = 3.5; rr(ctx, sx - 17, sy - 17, 34, 34, 6); ctx.stroke();
    ctx.fillStyle = '#9fb4bd'; ctx.font = 'italic 12px Georgia, serif';
    ctx.fillText('crank socket — empty', sx, sy + 34);
  }
  // Ring handle.
  ctx.strokeStyle = '#22282c'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(d.x + 34, d.y + 392, 20, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#22282c';
  ctx.beginPath(); ctx.arc(d.x + 34, d.y + 368, 9, 0, Math.PI * 2); ctx.fill();
}

function drawLampGlowAndVignette(ctx, state, t) {
  if (state.flags.lampLit) {
    const flick = 1 + Math.sin(t * 9) * 0.02 + Math.sin(t * 17 + 2) * 0.015;
    const glow = ctx.createRadialGradient(334, 322, 30, 334, 322, 620 * flick);
    glow.addColorStop(0, 'rgba(255,196,110,0.34)');
    glow.addColorStop(0.45, 'rgba(255,170,80,0.13)');
    glow.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, ROOM_TOP, W, ROOM_BOTTOM - ROOM_TOP);
    // Dust motes drifting in the light.
    ctx.fillStyle = 'rgba(255,226,170,0.5)';
    for (let i = 0; i < 22; i++) {
      const mx = 200 + ((i * 89 + t * 12) % 420);
      const my = 180 + ((i * 61 + Math.sin(t * 0.7 + i) * 16 + 300) % 300);
      ctx.beginPath(); ctx.arc(mx, my, 1.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  const vig = ctx.createRadialGradient(W / 2, 330, 380, W / 2, 330, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4,8,12,0.52)');
  ctx.fillStyle = vig; ctx.fillRect(0, ROOM_TOP, W, ROOM_BOTTOM - ROOM_TOP);
}

function drawHoverTag(ctx, hoverId) {
  if (!hoverId || !LAYOUT[hoverId]) return;
  const r = LAYOUT[hoverId];
  ctx.save();
  ctx.strokeStyle = 'rgba(255,214,130,0.9)'; ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 5]);
  rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10); ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = 'bold 15px Georgia, serif';
  const tw = ctx.measureText(r.label).width + 22;
  const tx = Math.min(Math.max(r.x + r.w / 2 - tw / 2, 8), W - tw - 8);
  const ty = Math.max(r.y - 40, ROOM_TOP + 6);
  ctx.fillStyle = 'rgba(16,22,26,0.92)'; rr(ctx, tx, ty, tw, 30, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,130,0.7)'; ctx.lineWidth = 1.5; rr(ctx, tx, ty, tw, 30, 7); ctx.stroke();
  ctx.fillStyle = '#f2e2bc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(r.label, tx + tw / 2, ty + 16);
  ctx.restore();
}

/** The whole room in one frame. */
export function drawRoom(ctx, state, t, hoverId) {
  drawWallsAndFloor(ctx, state.flags.lampLit);
  drawStormWindow(ctx, t, state.won);
  drawStoppedClock(ctx);
  drawTideChart(ctx, state.flags.lampLit);
  drawShelf(ctx);
  drawStove(ctx);
  drawRug(ctx, state, t);
  drawDeskAndLamp(ctx, state, t);
  drawSafe(ctx, state);
  drawCoat(ctx);
  drawDoor(ctx, state, t);
  drawLampGlowAndVignette(ctx, state, t);
  drawHoverTag(ctx, hoverId);
}
