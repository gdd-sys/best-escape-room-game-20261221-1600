// Close-up panels: the safe keypad, the door dials and crank, the torn log
// page and the lamplit tide chart. Each exports its button rectangles so
// input.js hit-tests exactly what is drawn.

import { drawSymbolGlyph } from './symbols.js';
import { DIAL_SYMBOLS } from './state.js';
import { W, H } from './room.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(6,10,14,0.62)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; rr(ctx, x + 8, y + 12, w, h, 16); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#2c383e'); g.addColorStop(1, '#1d282e');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 2.5; rr(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.fillStyle = '#f2e2bc'; ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(title, x + w / 2, y + 38);
}
function button(ctx, b, opts = {}) {
  const { fill = '#3d4c53', text = '#eef3f0', font = 'bold 19px Georgia, serif', stroke = '#141c20' } = opts;
  ctx.fillStyle = fill; rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2; rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.stroke();
  ctx.fillStyle = text; ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

// --- Keypad -------------------------------------------------------------
const KEYPAD = { x: 450, y: 86, w: 380, h: 536 };
export function keypadButtons() {
  const btns = [];
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  labels.forEach((label, i) => {
    btns.push({
      id: label === 'C' ? 'keypadClear' : label === '⏎' ? 'keypadEnter' : `keypad:${label}`,
      label,
      x: KEYPAD.x + 52 + (i % 3) * 98, y: KEYPAD.y + 190 + Math.floor(i / 3) * 68,
      w: 84, h: 58,
    });
  });
  btns.push({ id: 'close', label: 'Step back  (Esc)', x: KEYPAD.x + 90, y: KEYPAD.y + 478, w: 200, h: 42 });
  return btns;
}
function drawKeypad(ctx, state, hoverBtn) {
  const p = KEYPAD;
  panel(ctx, p.x, p.y, p.w, p.h, 'HARBOUR SAFE');
  ctx.fillStyle = '#b9c9c2'; ctx.font = 'italic 15.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Four digits. The log page said:', p.x + p.w / 2, p.y + 68);
  ctx.fillText('“the hour the light died.”', p.x + p.w / 2, p.y + 90);
  // Display.
  ctx.fillStyle = '#0f2417'; rr(ctx, p.x + 52, p.y + 108, p.w - 104, 62, 9); ctx.fill();
  ctx.strokeStyle = '#3f6b4e'; ctx.lineWidth = 2.5; rr(ctx, p.x + 52, p.y + 108, p.w - 104, 62, 9); ctx.stroke();
  ctx.font = 'bold 40px monospace'; ctx.textAlign = 'center';
  for (let i = 0; i < 4; i++) {
    const ch = state.keypadEntry[i];
    ctx.fillStyle = ch ? '#a8ecbc' : 'rgba(140,200,160,0.35)';
    ctx.fillText(ch || '–', p.x + p.w / 2 - 66 + i * 44, p.y + 152);
  }
  for (const b of keypadButtons()) {
    if (b.id === 'close') { button(ctx, b, { fill: '#263137', font: 'bold 15px Georgia, serif' }); continue; }
    const hot = hoverBtn === b.id;
    button(ctx, b, {
      fill: b.id === 'keypadEnter' ? (hot ? '#3f7a4e' : '#2f5e3c')
        : b.id === 'keypadClear' ? (hot ? '#7a4438' : '#5e352b')
        : hot ? '#556873' : '#3d4c53',
      font: 'bold 24px monospace',
    });
  }
}

// --- Door dials ---------------------------------------------------------
const DIALS = { x: 330, y: 92, w: 620, h: 520 };
export function dialButtons(state) {
  const btns = state.dials.map((_, i) => ({
    id: `dial:${i}`, label: '',
    x: DIALS.x + 78 + i * 168, y: DIALS.y + 128, w: 132, h: 150,
  }));
  btns.push({ id: 'fitCrank', label: state.flags.crankFitted ? 'Crank fitted ✓' : 'Fit the crank', x: DIALS.x + 70, y: DIALS.y + 408, w: 210, h: 54 });
  btns.push({ id: 'turnCrank', label: 'Turn the crank', x: DIALS.x + 340, y: DIALS.y + 408, w: 210, h: 54 });
  btns.push({ id: 'close', label: 'Step back  (Esc)', x: DIALS.x + 210, y: DIALS.y + 474, w: 200, h: 40 });
  return btns;
}
function drawDials(ctx, state, hoverBtn) {
  const p = DIALS, f = state.flags;
  panel(ctx, p.x, p.y, p.w, p.h, 'LAMP-STAIR DOOR');
  ctx.fillStyle = '#b9c9c2'; ctx.font = 'italic 15.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Three harbour marks, in the tide chart’s order. Click a dial to turn it.', p.x + p.w / 2, p.y + 68);
  state.dials.forEach((dial, i) => {
    const cx = p.x + 144 + i * 168, cy = p.y + 196;
    const hot = hoverBtn === `dial:${i}`;
    ctx.fillStyle = hot ? '#f4ecd2' : '#e8dfc8';
    ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#5d6d74'; ctx.lineWidth = 3;
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 67, cy + Math.sin(a) * 67);
      ctx.lineTo(cx + Math.cos(a) * 74, cy + Math.sin(a) * 74);
      ctx.stroke();
    }
    drawSymbolGlyph(ctx, DIAL_SYMBOLS[dial], cx, cy, 36, '#33302a');
    ctx.fillStyle = '#8c3b2e';
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 92); ctx.lineTo(cx + 10, cy - 92); ctx.lineTo(cx, cy - 78);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2e2bc'; ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(DIAL_SYMBOLS[dial].toUpperCase(), cx, cy + 96);
  });
  // Crank and socket, drawn large between dials and buttons, offset so
  // the grip never covers a dial's name.
  const sx = p.x + p.w / 2, sy = p.y + 352;
  if (f.crankFitted) {
    ctx.strokeStyle = '#aebfc7'; ctx.lineWidth = 15; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx - 150, sy); ctx.lineTo(sx - 52, sy); ctx.lineTo(sx - 52, sy - 40);
    ctx.stroke();
    ctx.fillStyle = '#7a4a2b'; rr(ctx, sx - 66, sy - 88, 28, 54, 8); ctx.fill();
    ctx.fillStyle = '#c9a24d';
    ctx.beginPath(); ctx.arc(sx - 150, sy, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b9c9c2'; ctx.font = 'italic 14.5px Georgia, serif';
    ctx.fillText('crank seated — set the marks, then turn', sx + 66, sy + 6);
  } else {
    ctx.fillStyle = '#141c20'; rr(ctx, sx - 26, sy - 26, 52, 52, 8); ctx.fill();
    ctx.strokeStyle = '#93a5ad'; ctx.lineWidth = 4; rr(ctx, sx - 26, sy - 26, 52, 52, 8); ctx.stroke();
    ctx.fillStyle = '#b9c9c2'; ctx.font = 'italic 14.5px Georgia, serif';
    ctx.fillText(state.inventory.includes('crank')
      ? 'the iron crank in your hand fits this socket'
      : 'an empty square socket — it wants a crank handle', sx, sy + 48);
  }
  for (const b of dialButtons(state)) {
    if (b.id.startsWith('dial:')) continue;
    const hot = hoverBtn === b.id;
    button(ctx, b, {
      fill: b.id === 'turnCrank' ? (hot ? '#8a5a30' : '#6e4525')
        : b.id === 'close' ? '#263137' : hot ? '#556873' : '#3d4c53',
      font: b.id === 'close' ? 'bold 15px Georgia, serif' : 'bold 18px Georgia, serif',
    });
  }
}

// --- Paper close-ups ------------------------------------------------------
const PAPER = { x: 370, y: 84, w: 540, h: 540 };
export function paperButtons() {
  return [{ id: 'close', label: 'Put it down  (Esc)', x: PAPER.x + 160, y: PAPER.y + 482, w: 220, h: 42 }];
}
function paperSheet(ctx, title) {
  const p = PAPER;
  ctx.fillStyle = 'rgba(6,10,14,0.62)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; rr(ctx, p.x + 8, p.y + 12, p.w, p.h, 8); ctx.fill();
  const g = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
  g.addColorStop(0, '#eadcb4'); g.addColorStop(1, '#d9c69a');
  ctx.fillStyle = g; rr(ctx, p.x, p.y, p.w, p.h, 8); ctx.fill();
  ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 2.5; rr(ctx, p.x, p.y, p.w, p.h, 8); ctx.stroke();
  ctx.strokeStyle = 'rgba(122,103,66,0.6)'; ctx.lineWidth = 1.5;
  rr(ctx, p.x + 16, p.y + 16, p.w - 32, p.h - 32, 5); ctx.stroke();
  ctx.fillStyle = '#4d3d22'; ctx.font = 'bold 23px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(title, p.x + p.w / 2, p.y + 58);
  return p;
}
function drawLogPage(ctx, hoverBtn) {
  const p = paperSheet(ctx, 'KEEPER’S LOG — torn page');
  ctx.fillStyle = '#3d3122'; ctx.textAlign = 'left';
  const lines = [
    ['21 Nov.  Wind NW, sea moderate. Lamp lit at dusk.', false],
    ['Oil for nine nights. Gulls settling on the rail', false],
    ['again — they know the weather before I do.', false],
    ['', false],
    ['If the light ever dies on my watch, the safe', true],
    ['keeps the crank. I set its digits to the hour', true],
    ['the light died, so I cannot forget them:', true],
    ['whatever the clock says when it stops.', true],
    ['', false],
    ['Door marks as always — the tide chart order.', false],
    ['Gull over wave, and anchor last, or the bar', false],
    ['will not draw. Do not force the crank.', false],
    ['', false],
    ['— E. Marlow, keeper', false],
  ];
  let y = p.y + 104;
  for (const [line, strong] of lines) {
    ctx.font = strong ? 'bold italic 19.5px Georgia, serif' : 'italic 19px Georgia, serif';
    ctx.fillStyle = strong ? '#5e2f1e' : '#3d3122';
    ctx.fillText(line, p.x + 52, y);
    y += 28.5;
  }
  ctx.fillStyle = '#8c3b2e';
  ctx.beginPath(); ctx.arc(p.x + p.w - 78, p.y + p.h - 96, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eadcb4'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('EM', p.x + p.w - 78, p.y + p.h - 90);
  for (const b of paperButtons()) button(ctx, b, { fill: hoverBtn === 'close' ? '#6e5a34' : '#54452a', font: 'bold 15px Georgia, serif' });
}
function drawChartCloseup(ctx, hoverBtn) {
  const p = paperSheet(ctx, 'TIDE CHART — harbour marks');
  ctx.strokeStyle = 'rgba(70,95,105,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p.x + 50, p.y + 150);
  ctx.bezierCurveTo(p.x + 170, p.y + 104, p.x + 240, p.y + 190, p.x + 360, p.y + 146);
  ctx.bezierCurveTo(p.x + 430, p.y + 122, p.x + 460, p.y + 160, p.x + p.w - 46, p.y + 138);
  ctx.stroke();
  ctx.fillStyle = 'rgba(70,95,105,0.9)'; ctx.font = '15px Georgia, serif'; ctx.textAlign = 'center';
  for (const [dx, dy, s] of [[110, 196, '7'], [220, 208, '12'], [330, 196, '4'], [430, 210, '9']]) {
    ctx.fillText(s, p.x + dx, p.y + dy);
  }
  ctx.fillStyle = '#4d3d22'; ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('the door dials take the marks in this order:', p.x + p.w / 2, p.y + 262);
  const marks = ['gull', 'wave', 'anchor'];
  marks.forEach((m, i) => {
    const cx = p.x + 118 + i * 152, cy = p.y + 336;
    ctx.fillStyle = '#f4e9c8';
    ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8c3b2e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2); ctx.stroke();
    drawSymbolGlyph(ctx, m, cx, cy, 33, '#33302a');
    ctx.fillStyle = '#4d3d22'; ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(`${i + 1} · ${m.toUpperCase()}`, cx, cy + 88);
    if (i < 2) {
      ctx.strokeStyle = '#8c3b2e'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx + 62, cy); ctx.lineTo(cx + 90, cy);
      ctx.lineTo(cx + 78, cy - 8); ctx.moveTo(cx + 90, cy); ctx.lineTo(cx + 78, cy + 8);
      ctx.stroke();
    }
  });
  ctx.fillStyle = '#5e2f1e'; ctx.font = 'bold italic 20px Georgia, serif';
  ctx.fillText('“Gull over wave, and anchor last.”', p.x + p.w / 2, p.y + 462);
  for (const b of paperButtons()) button(ctx, b, { fill: hoverBtn === 'close' ? '#6e5a34' : '#54452a', font: 'bold 15px Georgia, serif' });
}

/** Buttons for whichever overlay is open (empty when none). */
export function overlayButtons(state) {
  if (state.overlay === 'keypad') return keypadButtons();
  if (state.overlay === 'dials') return dialButtons(state);
  if (state.overlay === 'log' || state.overlay === 'chart') return paperButtons();
  return [];
}

export function drawOverlay(ctx, state, hoverBtn) {
  if (state.overlay === 'keypad') drawKeypad(ctx, state, hoverBtn);
  else if (state.overlay === 'dials') drawDials(ctx, state, hoverBtn);
  else if (state.overlay === 'log') drawLogPage(ctx, hoverBtn);
  else if (state.overlay === 'chart') drawChartCloseup(ctx, hoverBtn);
}
