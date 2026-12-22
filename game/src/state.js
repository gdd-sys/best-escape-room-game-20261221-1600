// Pure escape-room logic: the room's state, the chained locks, and every
// action a click or key can take. No drawing, no DOM — node can test it.

export const SAFE_CODE = '0724'; // the hour the light died, on the stopped clock
export const DIAL_SYMBOLS = ['gull', 'wave', 'anchor', 'star', 'shell', 'moon'];
export const DIAL_TARGET = ['gull', 'wave', 'anchor']; // the tide chart's order
export const HINT_STALL_SECONDS = 40;

export function createState() {
  return {
    flags: {
      keyTaken: false, drawerOpen: false, lampLit: false,
      safeOpen: false, crankTaken: false, crankFitted: false, doorOpen: false,
    },
    inventory: [],            // item ids, in the order found
    selectedItem: null,
    overlay: null,            // 'keypad' | 'dials' | 'log' | 'chart' | null
    keypadEntry: '',
    dials: [3, 4, 5],         // star, shell, moon — deliberately not the answer
    message: 'Storm outside, door locked from the other side. The keeper left in a hurry — find his way out.',
    log: [],
    elapsed: 0,               // seconds, advanced by the main loop
    lastProgressAt: 0,        // elapsed when the chain last moved forward
    hintsUsed: 0,
    clicks: 0,
    won: false,
    shake: 0,                 // seconds of screen shake left (wrong code, grinding crank)
    flash: null,              // {kind:'good'|'bad', until:elapsed}
  };
}

function say(state, text) {
  state.message = text;
  state.log.push(text);
  if (state.log.length > 30) state.log.shift();
}
function progress(state, text, sound) {
  say(state, text);
  state.lastProgressAt = state.elapsed;
  state.flash = { kind: 'good', until: state.elapsed + 0.6 };
  return sound;
}
function refuse(state, text, sound = 'thunk') {
  say(state, text);
  state.flash = { kind: 'bad', until: state.elapsed + 0.45 };
  return sound;
}
const has = (state, item) => state.inventory.includes(item);
function give(state, item) { if (!has(state, item)) state.inventory.push(item); }
function take(state, item) { state.inventory = state.inventory.filter((i) => i !== item); }

/** The current objective, derived from how far the chain has got. */
export function objectiveOf(state) {
  const f = state.flags;
  if (state.won) return 'Out. Dawn over the water.';
  if (!f.keyTaken) return 'Search the room for a way into the desk.';
  if (!f.drawerOpen) return 'The brass key should fit the desk drawer.';
  if (!f.lampLit) return 'Light the oil lamp — the room is hiding things in the dark.';
  if (!f.safeOpen) return 'Read the room: the safe wants four digits.';
  if (!f.crankTaken) return 'Take what the safe was guarding.';
  if (!f.crankFitted) return 'Fit the crank to the door mechanism.';
  return 'Set the door dials as the tide chart orders, then turn the crank.';
}

/** The next-step hint, only offered once the room has stalled. */
export function hintOf(state) {
  const f = state.flags;
  if (!f.keyTaken) return 'Hint: the rug\'s near corner is turned up, as if something was slid beneath it.';
  if (!f.drawerOpen) return 'Hint: click the desk drawer — the brass key is already in your hand.';
  if (!f.lampLit) return 'Hint: the matches from the drawer will light the oil lamp on the desk.';
  if (!f.safeOpen) return 'Hint: the log page says the safe is set to the hour the light died. Look at the clock.';
  if (!f.crankTaken) return 'Hint: the open safe is not empty.';
  if (!f.crankFitted) return 'Hint: open the door dials and fit the crank into its socket.';
  return 'Hint: the lit tide chart names the dial order — gull, then wave, then anchor.';
}
export function hintReady(state) {
  return !state.won && state.elapsed - state.lastProgressAt >= HINT_STALL_SECONDS;
}
export function hintWaitSeconds(state) {
  return Math.max(0, Math.ceil(HINT_STALL_SECONDS - (state.elapsed - state.lastProgressAt)));
}

/** Clicking a named part of the room. Returns a sound name to play. */
export function clickHotspot(state, id) {
  const f = state.flags;
  state.clicks++;
  switch (id) {
    case 'rug':
      if (f.keyTaken) { say(state, 'Bare boards under the rug now. The keeper hid things like a sailor.'); return 'cloth'; }
      f.keyTaken = true; give(state, 'brassKey');
      return progress(state, 'Under the turned-up rug corner: a small brass key, still warm from the floorboards.', 'pickup');
    case 'drawer':
      if (f.drawerOpen) { say(state, 'The drawer holds pencil stubs, twine, and the smell of paraffin. Nothing else.'); return 'wood'; }
      if (!has(state, 'brassKey')) return refuse(state, 'The desk drawer is locked. A small brass lock, recently oiled.');
      f.drawerOpen = true; give(state, 'matches'); give(state, 'logPage');
      return progress(state, 'The brass key turns sweetly. Inside: a box of matches and a torn-out log page.', 'unlock');
    case 'lamp':
      if (f.lampLit) { say(state, 'The lamp burns steady. In its light the whole room seems to lean closer.'); return 'glass'; }
      if (!has(state, 'matches')) return refuse(state, 'An oil lamp, trimmed and full — but nothing to light it with.');
      f.lampLit = true;
      return progress(state, 'The wick catches. Amber light spills across the desk — and the tide chart on the wall can finally be read.', 'match');
    case 'clock':
      say(state, 'The wall clock stopped at 7:24, its pendulum still. Someone wound it every night for thirty years. Not last night.');
      return 'tick';
    case 'chart':
      if (!f.lampLit) return refuse(state, 'A tide chart, ink faded to ghosts. Too dim to read by storm-light.');
      state.overlay = 'chart'; say(state, 'By lamplight the chart is clear: three harbour marks, in order.');
      return 'paper';
    case 'window':
      say(state, 'Rain needling the glass, the sea standing up in the dark. The great lamp above is out — that is the real emergency.');
      return 'rain';
    case 'stove':
      say(state, 'The stove is cold, kettle empty. Whoever left, left between one cup and the next.');
      return 'iron';
    case 'shelf':
      say(state, 'Signal flags folded like letters, a shell the size of a fist, books swollen with salt air.');
      return 'wood';
    case 'coat':
      say(state, 'The keeper\'s oilskin coat, pockets empty but for a fishhook and lint. He did not dress for the weather he walked into.');
      return 'cloth';
    case 'safe':
      if (f.safeOpen && !f.crankTaken) {
        f.crankTaken = true; give(state, 'crank');
        return progress(state, 'Inside the safe, on a folded cloth: a heavy iron crank handle.', 'pickup');
      }
      if (f.safeOpen) { say(state, 'The safe stands open and empty, smelling of machine oil.'); return 'iron'; }
      state.overlay = 'keypad'; state.keypadEntry = '';
      say(state, 'A harbour-master\'s safe. Four digits, the log page said: the hour the light died.');
      return 'beep';
    case 'door':
      if (state.won) { say(state, 'Open. Salt air, wet stone, first light.'); return 'creak'; }
      state.overlay = 'dials';
      say(state, f.crankFitted
        ? 'Three symbol dials and the fitted crank. The chart\'s order, then turn.'
        : 'The door is barred by a dial mechanism: three symbol wheels and an empty crank socket.');
      return 'iron';
    default:
      return 'click';
  }
}

/** Clicking an inventory item: read it, or select it. */
export function clickItem(state, item) {
  state.clicks++;
  if (item === 'logPage') { state.overlay = 'log'; say(state, 'The torn log page, in a careful hand.'); return 'paper'; }
  state.selectedItem = state.selectedItem === item ? null : item;
  const lines = {
    brassKey: 'A small brass key, teeth bright from use.',
    matches: 'A box of storm matches. A few left — enough.',
    crank: 'A heavy iron crank. Its square shaft matches the door socket.',
  };
  say(state, lines[item] || item);
  return 'click';
}

export function keypadDigit(state, digit) {
  if (state.keypadEntry.length >= 4) return 'beep';
  state.keypadEntry += digit;
  return 'beep';
}
export function keypadClear(state) { state.keypadEntry = ''; return 'beep'; }
export function keypadEnter(state) {
  state.clicks++;
  if (state.keypadEntry === SAFE_CODE) {
    state.flags.safeOpen = true; state.overlay = null; state.keypadEntry = '';
    return progress(state, '0724 — the hour the light died. Bolts draw back with a deep, satisfied clunk. The safe is open.', 'safeOpen');
  }
  state.keypadEntry = ''; state.shake = 0.35;
  return refuse(state, 'A harsh buzz. Wrong digits — the safe keeps its secret.', 'buzz');
}

export function turnDial(state, index) {
  state.clicks++;
  state.dials[index] = (state.dials[index] + 1) % DIAL_SYMBOLS.length;
  return 'dialTick';
}
export function dialsCorrect(state) {
  return state.dials.every((d, i) => DIAL_SYMBOLS[d] === DIAL_TARGET[i]);
}
export function fitCrank(state) {
  state.clicks++;
  if (state.flags.crankFitted) { say(state, 'The crank is already seated in its socket.'); return 'iron'; }
  if (!has(state, 'crank')) return refuse(state, 'An empty square socket. It wants a crank handle — heavy iron, by the wear marks.');
  state.flags.crankFitted = true; take(state, 'crank'); state.selectedItem = null;
  return progress(state, 'The crank seats into the socket with a clank that rings through the door.', 'clank');
}
export function turnCrank(state) {
  state.clicks++;
  if (!state.flags.crankFitted) return refuse(state, 'Nothing to turn. The mechanism wants its crank first.');
  if (!dialsCorrect(state)) {
    state.shake = 0.4;
    return refuse(state, 'The crank grinds a quarter-turn and locks hard. The dials are not in the chart\'s order.', 'grind');
  }
  state.flags.doorOpen = true; state.won = true; state.overlay = null;
  return progress(state, 'Gull, wave, anchor. The bar slides, the door swings — dawn, salt air, and the stairs up to a lamp that needs you.', 'doorOpen');
}

export function useHint(state) {
  if (!hintReady(state)) return null;
  state.hintsUsed++;
  state.lastProgressAt = state.elapsed; // the next hint must also be earned by a stall
  say(state, hintOf(state));
  return 'chime';
}

export function formatTime(seconds) {
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
