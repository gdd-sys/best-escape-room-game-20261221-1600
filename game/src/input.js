// Mouse and keyboard: hotspot hit-testing, overlay buttons, inventory
// clicks, keypad digits, hint and mute keys. Every action lands in
// state.js; this file only translates pointing into intentions.

import { LAYOUT } from './room.js';
import { overlayButtons } from './closeups.js';
import { HINT_BUTTON, MUTE_BUTTON, inventorySlotRect } from './hud.js';
import {
  clickHotspot, clickItem, keypadDigit, keypadClear, keypadEnter,
  turnDial, fitCrank, turnCrank, useHint,
} from './state.js';

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

// Smaller hotspots win over the furniture behind them.
const HOTSPOT_ORDER = ['lamp', 'drawer', 'clock', 'chart', 'safe', 'door', 'rug', 'window', 'shelf', 'stove', 'coat'];

export function hotspotAt(x, y) {
  for (const id of HOTSPOT_ORDER) if (inRect(x, y, LAYOUT[id])) return id;
  return null;
}
export function inventoryItemAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    if (inRect(x, y, inventorySlotRect(i))) return state.inventory[i];
  }
  return null;
}
export function overlayButtonAt(state, x, y) {
  for (const b of overlayButtons(state)) if (inRect(x, y, b)) return b.id;
  return null;
}

/** game: {state, audio, restart()} — hover is written back for the renderer. */
export function attachInput(canvas, game) {
  const toGameCoords = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toGameCoords(event);
    const s = game.state;
    game.hoverBtn = overlayButtonAt(s, x, y)
      || (inRect(x, y, HINT_BUTTON) ? 'hint' : inRect(x, y, MUTE_BUTTON) ? 'mute' : null);
    game.hoverItem = inventoryItemAt(s, x, y);
    game.hoverHotspot = s.overlay || s.won ? null : hotspotAt(x, y);
    canvas.style.cursor = (game.hoverBtn || game.hoverItem || game.hoverHotspot) ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = toGameCoords(event);
    const s = game.state;
    if (s.won) { game.restart(); return; }
    if (inRect(x, y, MUTE_BUTTON)) { game.audio.toggleMute(); game.audio.play('click'); return; }
    if (inRect(x, y, HINT_BUTTON)) {
      const sound = useHint(s);
      game.audio.play(sound || 'thunk');
      return;
    }
    const btn = overlayButtonAt(s, x, y);
    if (btn) { game.audio.play(pressOverlayButton(s, btn)); return; }
    if (s.overlay) return; // clicks outside a close-up do nothing
    const item = inventoryItemAt(s, x, y);
    if (item) { game.audio.play(clickItem(s, item)); return; }
    const spot = hotspotAt(x, y);
    if (spot) game.audio.play(clickHotspot(s, spot));
  });

  window.addEventListener('keydown', (event) => {
    const s = game.state;
    const key = event.key;
    if (key === 'm' || key === 'M') { game.audio.toggleMute(); return; }
    if (s.won) { if (key === 'r' || key === 'R' || key === 'Enter') game.restart(); return; }
    if (key === 'Escape' && s.overlay) { s.overlay = null; game.audio.play('click'); return; }
    if ((key === 'h' || key === 'H') && !s.overlay) {
      game.audio.play(useHint(s) || 'thunk');
      return;
    }
    if (s.overlay === 'keypad') {
      if (/^[0-9]$/.test(key)) game.audio.play(keypadDigit(s, key));
      else if (key === 'Backspace' || key === 'c' || key === 'C') game.audio.play(keypadClear(s));
      else if (key === 'Enter') game.audio.play(keypadEnter(s));
      return;
    }
    if (s.overlay === 'dials' && /^[1-3]$/.test(key)) {
      game.audio.play(turnDial(s, Number(key) - 1));
    }
  });
}

export function pressOverlayButton(state, id) {
  if (id === 'close') { state.overlay = null; return 'click'; }
  if (id.startsWith('keypad:')) return keypadDigit(state, id.slice(7));
  if (id === 'keypadClear') return keypadClear(state);
  if (id === 'keypadEnter') return keypadEnter(state);
  if (id.startsWith('dial:')) return turnDial(state, Number(id.slice(5)));
  if (id === 'fitCrank') return fitCrank(state);
  if (id === 'turnCrank') return turnCrank(state);
  return 'click';
}
