// Scripted playthrough of the whole lock chain against the pure state
// module: every refusal, every link, the win, and the stall-only hint.
import assert from 'node:assert';
import {
  createState, clickHotspot, clickItem, keypadDigit, keypadEnter,
  turnDial, fitCrank, turnCrank, useHint, hintReady, dialsCorrect,
} from '../game/src/state.js';

const s = createState();
// Locked things refuse before their keys exist.
clickHotspot(s, 'drawer'); assert.equal(s.flags.drawerOpen, false);
clickHotspot(s, 'lamp'); assert.equal(s.flags.lampLit, false);
clickHotspot(s, 'chart'); assert.equal(s.overlay, null, 'chart unreadable in the dark');
// Link 1: rug -> brass key -> drawer -> matches + log page.
clickHotspot(s, 'rug');
assert.deepEqual(s.inventory, ['brassKey']);
clickHotspot(s, 'drawer');
assert.deepEqual(s.inventory, ['brassKey', 'matches', 'logPage']);
clickItem(s, 'logPage'); assert.equal(s.overlay, 'log'); s.overlay = null;
// Link 2: matches -> lamp -> chart readable.
clickHotspot(s, 'lamp'); assert.equal(s.flags.lampLit, true);
clickHotspot(s, 'chart'); assert.equal(s.overlay, 'chart'); s.overlay = null;
// Link 3: clock 7:24 -> keypad 0724 -> safe -> crank.
clickHotspot(s, 'safe'); assert.equal(s.overlay, 'keypad');
for (const d of '1234') keypadDigit(s, d);
keypadEnter(s); assert.equal(s.flags.safeOpen, false, 'wrong code refused');
for (const d of '0724') keypadDigit(s, d);
keypadEnter(s); assert.equal(s.flags.safeOpen, true);
clickHotspot(s, 'safe');
assert.ok(s.inventory.includes('crank'));
// Link 4: fit crank, wrong dials grind, chart order opens the door.
clickHotspot(s, 'door'); assert.equal(s.overlay, 'dials');
turnCrank(s); assert.equal(s.won, false, 'no crank fitted yet');
fitCrank(s); assert.equal(s.flags.crankFitted, true);
assert.ok(!s.inventory.includes('crank'), 'crank leaves inventory when fitted');
turnCrank(s); assert.equal(s.won, false, 'star/shell/moon is not the order');
while (!dialsCorrect(s)) { // turn each dial until it shows its target mark
  const targets = [0, 1, 2];
  s.dials.forEach((d, i) => { if (d !== targets[i]) turnDial(s, i); });
}
turnCrank(s);
assert.equal(s.won, true); assert.equal(s.flags.doorOpen, true);

// Hint only after a stall, and each hint re-arms the stall.
const h = createState();
assert.equal(hintReady(h), false);
assert.equal(useHint(h), null);
h.elapsed = 41;
assert.equal(hintReady(h), true);
assert.ok(useHint(h));
assert.equal(h.hintsUsed, 1);
assert.equal(hintReady(h), false, 'next hint must be earned again');

console.log('test-chain: all lock-chain assertions passed');
