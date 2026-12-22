// All sound synthesised with WebAudio: weighty clicks, a safe's clunk,
// dial ticks, storm ambience. No audio files, nothing loaded.

export function createAudio() {
  let ctx = null, master = null, muted = false, ambientStarted = false;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
    return true;
  }
  function tone(freq, dur, type = 'sine', gain = 0.18, slideTo = null, delay = 0) {
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, filterFreq, gain = 0.2, type = 'lowpass', delay = 0, q = 0.8) {
    const t = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = filterFreq; f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(master); src.start(t);
  }
  const clunk = (delay = 0, base = 90) => { tone(base, 0.22, 'sine', 0.5, base * 0.5, delay); noise(0.08, 900, 0.25, 'lowpass', delay); };

  const sounds = {
    click: () => { noise(0.03, 3000, 0.12, 'highpass'); tone(660, 0.05, 'triangle', 0.08); },
    cloth: () => noise(0.18, 700, 0.16),
    paper: () => { noise(0.22, 2400, 0.14, 'bandpass', 0, 0.6); noise(0.15, 1800, 0.1, 'bandpass', 0.09, 0.6); },
    wood: () => { tone(180, 0.1, 'triangle', 0.25, 110); noise(0.05, 1200, 0.15); },
    iron: () => { tone(320, 0.16, 'square', 0.05, 210); tone(1240, 0.1, 'sine', 0.06); noise(0.04, 4000, 0.08, 'highpass'); },
    glass: () => { tone(1900, 0.25, 'sine', 0.07); tone(2600, 0.18, 'sine', 0.04, null, 0.02); },
    tick: () => { tone(1500, 0.03, 'square', 0.06); tone(1100, 0.03, 'square', 0.05, null, 0.16); },
    rain: () => noise(0.7, 1600, 0.1, 'bandpass', 0, 0.4),
    thunk: () => { tone(95, 0.16, 'sine', 0.4, 55); noise(0.06, 500, 0.2); },
    pickup: () => { tone(880, 0.12, 'triangle', 0.16); tone(1318, 0.2, 'triangle', 0.14, null, 0.07); },
    unlock: () => { noise(0.05, 3500, 0.14, 'highpass'); clunk(0.08, 130); tone(1560, 0.14, 'sine', 0.08, null, 0.16); },
    match: () => { noise(0.16, 2600, 0.3, 'bandpass', 0, 1.2); noise(0.5, 900, 0.08, 'lowpass', 0.12); tone(520, 0.3, 'sine', 0.05, 780, 0.15); },
    beep: () => tone(1175, 0.09, 'square', 0.07),
    buzz: () => { tone(160, 0.32, 'sawtooth', 0.16, 130); tone(165, 0.32, 'square', 0.08, 135); },
    safeOpen: () => { clunk(0, 70); clunk(0.22, 60); noise(0.5, 300, 0.22, 'lowpass', 0.3); tone(1046, 0.35, 'triangle', 0.12, null, 0.45); },
    dialTick: () => { noise(0.03, 2800, 0.18, 'highpass'); tone(420, 0.06, 'triangle', 0.14, 300); },
    clank: () => { tone(240, 0.3, 'square', 0.09, 150); tone(980, 0.22, 'sine', 0.1); noise(0.06, 3000, 0.16, 'highpass'); },
    grind: () => { for (let i = 0; i < 5; i++) noise(0.07, 500 + i * 90, 0.22, 'bandpass', i * 0.09, 4); clunk(0.5, 65); },
    creak: () => tone(140, 0.7, 'sawtooth', 0.05, 260),
    chime: () => { tone(784, 0.3, 'sine', 0.12); tone(1175, 0.45, 'sine', 0.1, null, 0.12); },
    doorOpen: () => {
      for (let i = 0; i < 6; i++) noise(0.06, 600 + i * 120, 0.16, 'bandpass', i * 0.11, 4);
      tone(120, 1.1, 'sawtooth', 0.06, 300, 0.5); clunk(1.15, 55);
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 1.4, 'triangle', 0.13, null, 1.25 + i * 0.16));
    },
  };

  function startAmbient() {
    if (ambientStarted || !ctx) return;
    ambientStarted = true;
    // Storm: looped filtered noise, breathing slowly.
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    const g = ctx.createGain(); g.gain.value = 0.055;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain); lfoGain.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(); lfo.start();
    // Rain hiss on the glass.
    const rain = ctx.createBufferSource();
    const rbuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const rd = rbuf.getChannelData(0);
    for (let i = 0; i < len; i++) rd[i] = (Math.random() * 2 - 1) * 0.5;
    rain.buffer = rbuf; rain.loop = true;
    const rf = ctx.createBiquadFilter(); rf.type = 'highpass'; rf.frequency.value = 3500;
    const rg = ctx.createGain(); rg.gain.value = 0.012;
    rain.connect(rf); rf.connect(rg); rg.connect(master);
    rain.start();
  }

  return {
    play(name) {
      if (!name || !ensure()) return;
      startAmbient();
      if (sounds[name]) sounds[name]();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.9;
      return muted;
    },
    get muted() { return muted; },
  };
}
