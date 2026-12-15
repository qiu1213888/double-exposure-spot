// Synthesised sound for Double Exposure — no audio files, no network.
//
// Everything is a few oscillators through one master gain: a glassy
// chime when a difference is found (rising with the combo), a low buzz
// for a mistake, a shimmer for a hint, and a short fanfare per scene.
// The context is created lazily on the first user gesture, as browsers
// require, and M toggles mute at any time.

let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return true;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  // A gentle low-pass keeps the synth chimes warm rather than piercing.
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 5200;
  master.connect(filter);
  filter.connect(ctx.destination);
  return true;
}

// One enveloped tone. type: oscillator waveform; glideTo: optional
// frequency to slide toward (for buzzes and whooshes).
function tone(freq, { type = "sine", dur = 0.25, gain = 0.2, delay = 0, glideTo = null } = {}) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  osc.connect(env);
  env.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sound = {
  // Call from any click/keypress so the context unlocks early.
  unlock() {
    ensure();
  },
  toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  },
  isMuted() {
    return muted;
  },
  click() {
    tone(660, { type: "triangle", dur: 0.08, gain: 0.10 });
  },
  // Found: a two-note glass chime; combo lifts the pitch a step each time.
  found(combo = 0) {
    const base = 784 * Math.pow(2, Math.min(combo, 7) / 12);
    tone(base, { dur: 0.34, gain: 0.20 });
    tone(base * 1.5, { dur: 0.42, gain: 0.16, delay: 0.07 });
    tone(base * 2, { dur: 0.5, gain: 0.07, delay: 0.14 });
  },
  wrong() {
    tone(196, { type: "sawtooth", dur: 0.22, gain: 0.10, glideTo: 147 });
    tone(98, { type: "triangle", dur: 0.24, gain: 0.12 });
  },
  hint() {
    for (let i = 0; i < 4; i++) {
      tone(1175 * Math.pow(2, i / 12), { dur: 0.3, gain: 0.08, delay: i * 0.06 });
    }
  },
  tick() {
    tone(1047, { type: "triangle", dur: 0.06, gain: 0.06 });
  },
  complete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => tone(f, { type: "triangle", dur: 0.55, gain: 0.16, delay: i * 0.11 }));
    tone(1318.5, { dur: 0.8, gain: 0.10, delay: 0.46 });
  },
  fail() {
    tone(392, { type: "triangle", dur: 0.4, gain: 0.14 });
    tone(311, { type: "triangle", dur: 0.55, gain: 0.14, delay: 0.18 });
  },
};
