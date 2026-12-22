// Boot and frame loop: wires state, room drawing, close-ups, HUD, input
// and sound together; advances the clock, shake and stall timer; and sets
// up the ?shot= states the screenshots are taken from.

import { createState } from './state.js';
import { drawRoom, W, H } from './room.js';
import { drawOverlay } from './closeups.js';
import { drawTopBar, drawMessageLine, drawInventoryBar, drawWinScreen } from './hud.js';
import { attachInput } from './input.js';
import { createAudio } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');

const game = {
  state: createState(),
  audio: createAudio(),
  hoverHotspot: null, hoverBtn: null, hoverItem: null,
  restart() {
    game.state = createState();
    game.hoverHotspot = game.hoverBtn = game.hoverItem = null;
  },
};
attachInput(canvas, game);

// Screenshot states (?shot=cover|keypad|dials|win): real mid-game states,
// reached by playing the chain, frozen at a flattering moment.
function applyShot(name) {
  const s = game.state, f = s.flags;
  const found = () => { // rug key, drawer, lamp — the first three links
    f.keyTaken = true; f.drawerOpen = true; f.lampLit = true;
    s.inventory = ['brassKey', 'matches', 'logPage'];
  };
  if (name === 'cover') {
    found();
    s.elapsed = 184; s.lastProgressAt = 184; s.clicks = 11;
    s.message = 'Lamplight on the tide chart, the clock stopped at 7:24 — and the safe wants “the hour the light died.”';
    game.hoverHotspot = 'clock';
  } else if (name === 'keypad') {
    found();
    s.elapsed = 231; s.lastProgressAt = 231; s.clicks = 14;
    s.overlay = 'keypad'; s.keypadEntry = '072';
    s.message = 'A harbour-master’s safe. Four digits, the log page said: the hour the light died.';
  } else if (name === 'dials') {
    found();
    f.safeOpen = true; f.crankTaken = true; f.crankFitted = true;
    s.dials = [0, 1, 3]; // gull, wave, star — one mark still wrong
    s.elapsed = 342; s.lastProgressAt = 342; s.clicks = 23;
    s.overlay = 'dials';
    s.message = 'Three symbol dials and the fitted crank. The chart’s order, then turn.';
  } else if (name === 'log' || name === 'chart') {
    found();
    s.elapsed = 96; s.lastProgressAt = 96; s.clicks = 6;
    s.overlay = name;
  } else if (name === 'win') {
    found();
    f.safeOpen = true; f.crankTaken = true; f.crankFitted = true; f.doorOpen = true;
    s.dials = [0, 1, 2];
    s.won = true; s.elapsed = 372; s.hintsUsed = 1; s.clicks = 31;
    s.message = 'Gull, wave, anchor. The bar slides, the door swings — dawn, salt air, and the stairs up to a lamp that needs you.';
  }
  return name;
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const s = game.state;
  if (!shot && !s.won) s.elapsed += dt;
  if (s.shake > 0) s.shake = Math.max(0, s.shake - dt);
  const t = shot ? 18.8 : now / 1000; // frozen light for screenshots, beam mid-sweep
  ctx.save();
  if (s.shake > 0) {
    const amp = s.shake * 14;
    ctx.translate((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp * 0.6);
  }
  drawRoom(ctx, s, t, game.hoverHotspot);
  drawMessageLine(ctx, s);
  drawInventoryBar(ctx, s, game.hoverItem);
  drawTopBar(ctx, s, game.hoverBtn, game.audio.muted);
  if (s.overlay) drawOverlay(ctx, s, game.hoverBtn);
  if (s.won) drawWinScreen(ctx, s);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for the logic test and curious keepers.
window.__keepersWatch = game;
