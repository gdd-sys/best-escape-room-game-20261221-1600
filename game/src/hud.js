// The frame around the room: title and objective bar, the message line,
// the inventory of found items, the stall-only hint, and the dawn ending.

import { ITEMS, drawItemIcon } from './items.js';
import { objectiveOf, hintReady, hintWaitSeconds, formatTime } from './state.js';
import { W, H, ROOM_BOTTOM } from './room.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export const HINT_BUTTON = { x: W - 196, y: 7, w: 128, h: 36 };
export const MUTE_BUTTON = { x: W - 58, y: 7, w: 48, h: 36 };
export const INVENTORY_Y = 648;
export function inventorySlotRect(i) {
  return { x: 196 + i * 118, y: INVENTORY_Y + 8, w: 106, h: 56 };
}

export function drawTopBar(ctx, state, hoverBtn, muted) {
  ctx.fillStyle = '#10181d'; ctx.fillRect(0, 0, W, 50);
  ctx.fillStyle = '#c9a24d'; ctx.fillRect(0, 49, W, 2);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f2e2bc'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('THE KEEPER’S LAST WATCH', 18, 19);
  ctx.fillStyle = '#9db3ac'; ctx.font = 'italic 13.5px Georgia, serif';
  ctx.fillText('an escape room in one storm-lit study', 18, 39);
  // Objective, centred.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7d948c'; ctx.font = 'bold 10.5px Georgia, serif';
  ctx.fillText('O B J E C T I V E', 640, 13);
  ctx.fillStyle = '#e8e2cc'; ctx.font = '16.5px Georgia, serif';
  ctx.fillText(objectiveOf(state), 640, 34);
  // Timer.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e8e2cc'; ctx.font = 'bold 19px monospace';
  ctx.fillText(formatTime(state.elapsed), HINT_BUTTON.x - 16, 26);
  // Hint button: locked until the room has stalled.
  const ready = hintReady(state);
  const b = HINT_BUTTON;
  ctx.fillStyle = ready ? (hoverBtn === 'hint' ? '#8a5a30' : '#6e4525') : '#232f35';
  rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
  ctx.strokeStyle = ready ? '#c9a24d' : '#3d4c53'; ctx.lineWidth = 1.8;
  rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.stroke();
  ctx.fillStyle = ready ? '#ffe9bd' : '#7d8f96';
  ctx.font = 'bold 14.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(state.won ? 'Escaped ✓' : ready ? 'Hint ready (H)' : `Hint in ${hintWaitSeconds(state)}s`, b.x + b.w / 2, b.y + b.h / 2 + 1);
  // Mute.
  const m = MUTE_BUTTON;
  ctx.fillStyle = hoverBtn === 'mute' ? '#2c383e' : '#1b262c';
  rr(ctx, m.x, m.y, m.w, m.h, 8); ctx.fill();
  ctx.strokeStyle = '#3d4c53'; rr(ctx, m.x, m.y, m.w, m.h, 8); ctx.stroke();
  ctx.fillStyle = '#c9d6d2'; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(muted ? '♪̸' : '♪', m.x + m.w / 2, m.y + m.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

export function drawMessageLine(ctx, state) {
  const y = ROOM_BOTTOM;
  ctx.fillStyle = '#131d22'; ctx.fillRect(0, y, W, INVENTORY_Y - y);
  const flash = state.flash && state.elapsed < state.flash.until ? state.flash.kind : null;
  ctx.fillStyle = flash === 'good' ? '#7fc98a' : flash === 'bad' ? '#d9705a' : '#c9a24d';
  ctx.fillRect(0, y, 5, INVENTORY_Y - y);
  ctx.fillStyle = '#eef0e2'; ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  // Wrap to at most two lines.
  const words = state.message.split(' ');
  const lines = [''];
  for (const word of words) {
    const trial = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
    if (ctx.measureText(trial).width > W - 56 && lines.length < 2) lines.push(word);
    else lines[lines.length - 1] = trial;
  }
  lines.forEach((line, i) => {
    ctx.fillText(line, 22, y + (lines.length === 1 ? 21 : 12 + i * 19));
  });
  ctx.textBaseline = 'alphabetic';
}

export function drawInventoryBar(ctx, state, hoverItem) {
  ctx.fillStyle = '#10181d'; ctx.fillRect(0, INVENTORY_Y, W, H - INVENTORY_Y);
  ctx.fillStyle = '#c9a24d'; ctx.fillRect(0, INVENTORY_Y, W, 2);
  ctx.fillStyle = '#7d948c'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('I N V E N T O R Y', 18, INVENTORY_Y + 24);
  ctx.fillStyle = '#9db3ac'; ctx.font = 'italic 12.5px Georgia, serif';
  ctx.fillText(state.inventory.length ? 'click an item to examine it' : 'nothing found yet', 18, INVENTORY_Y + 46);
  for (let i = 0; i < 5; i++) {
    const r = inventorySlotRect(i);
    const item = state.inventory[i];
    ctx.fillStyle = item ? '#1d2a30' : 'rgba(29,42,48,0.45)';
    rr(ctx, r.x, r.y, r.w, r.h, 9); ctx.fill();
    const selected = item && state.selectedItem === item;
    ctx.strokeStyle = selected ? '#ffd682' : hoverItem === item && item ? '#8aa39a' : '#33424a';
    ctx.lineWidth = selected ? 2.6 : 1.6;
    rr(ctx, r.x, r.y, r.w, r.h, 9); ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, r.x + 27, r.y + r.h / 2, 20);
      ctx.fillStyle = '#e8e2cc'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'left';
      const name = ITEMS[item].name;
      const parts = name.split(' ');
      if (parts.length > 1 && ctx.measureText(name).width > 50) {
        ctx.fillText(parts.slice(0, -1).join(' '), r.x + 52, r.y + 25);
        ctx.fillText(parts[parts.length - 1], r.x + 52, r.y + 43);
      } else {
        ctx.fillText(name, r.x + 52, r.y + 34);
      }
    }
  }
  // Lock progress, right side: the three locks and their state.
  const f = state.flags;
  const locks = [
    ['Drawer', f.drawerOpen], ['Safe', f.safeOpen], ['Door', f.doorOpen],
  ];
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7d948c'; ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('L O C K S', 828, INVENTORY_Y + 24);
  locks.forEach(([name, open], i) => {
    const x = 828 + i * 142, y = INVENTORY_Y + 34;
    ctx.fillStyle = open ? '#2f5e3c' : '#3a2c22';
    rr(ctx, x, y, 130, 30, 7); ctx.fill();
    ctx.strokeStyle = open ? '#7fc98a' : '#8a6a4a'; ctx.lineWidth = 1.6;
    rr(ctx, x, y, 130, 30, 7); ctx.stroke();
    ctx.fillStyle = open ? '#c9f0d2' : '#e2c9a3';
    ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(`${name} · ${open ? 'OPEN' : 'LOCKED'}`, x + 65, y + 20);
  });
}

export function drawWinScreen(ctx, state) {
  // A dawn card over the open door, the room still visible around it.
  const x = 356, y = 148, w = 568, h = 330;
  ctx.fillStyle = 'rgba(20,16,10,0.45)'; ctx.fillRect(0, 50, W, ROOM_BOTTOM - 50);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; rr(ctx, x + 8, y + 12, w, h, 16); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#f6e3ba'); g.addColorStop(1, '#e3c491');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8c5a2b'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('T H E   D O O R   I S   O P E N', x + w / 2, y + 46);
  ctx.fillStyle = '#3d2b16'; ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('Dawn Watch', x + w / 2, y + 94);
  ctx.fillStyle = '#5d4a2e'; ctx.font = 'italic 17.5px Georgia, serif';
  ctx.fillText('Gull, wave, anchor — the bar drew back, and the stairs', x + w / 2, y + 130);
  ctx.fillText('climb to a lamp that has waited all night for you.', x + w / 2, y + 154);
  const stats = [
    ['Time', formatTime(state.elapsed)],
    ['Hints used', String(state.hintsUsed)],
    ['Clicks', String(state.clicks)],
  ];
  stats.forEach(([label, value], i) => {
    const cx = x + 118 + i * 166;
    ctx.fillStyle = 'rgba(255,250,235,0.65)'; rr(ctx, cx - 72, y + 182, 144, 74, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(138,109,47,0.6)'; ctx.lineWidth = 1.6; rr(ctx, cx - 72, y + 182, 144, 74, 10); ctx.stroke();
    ctx.fillStyle = '#8c5a2b'; ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(label.toUpperCase(), cx, y + 206);
    ctx.fillStyle = '#3d2b16'; ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText(value, cx, y + 240);
  });
  ctx.fillStyle = '#5d4a2e'; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(state.hintsUsed === 0 ? 'No hints — the room never stalled you. Keeper material.' : 'The light will burn tonight because of you.', x + w / 2, y + h - 56);
  ctx.fillText('Press R or click to play again', x + w / 2, y + h - 26);
}
