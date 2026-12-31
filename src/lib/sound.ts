/* Generative music engine — pure WebAudio, no audio files.
   Three presets: dreamy girly-pop (about), upbeat Y2K pop (index),
   late-night lofi (contact). Chords + bass + drums + arp + pad,
   all synthesized. ~100-122 BPM depending on preset. */

/* kill any ghost engine from a previous hot-reload */
const G = globalThis as {
  __chiptuneAc?: AudioContext | null;
  __chiptuneTimer?: ReturnType<typeof setInterval> | null;
};
if (G.__chiptuneTimer) {
  clearInterval(G.__chiptuneTimer);
  G.__chiptuneTimer = null;
}
if (G.__chiptuneAc) {
  try {
    void G.__chiptuneAc.suspend();
    void G.__chiptuneAc.close();
  } catch {}
  G.__chiptuneAc = null;
}

export type MusicPreset = "about" | "work" | "contact";

type Preset = {
  bpm: number;
  swing: number;                    // seconds added to off-8th steps
  chords: number[][];               // 4 bars of midi chord tones
  kick: number[];                   // 16-step hit map
  clap: number[];
  hat: number[];                    // closed hats (16 steps)
  openHat: number[];
  bass: (number | null)[];          // 16 steps, semitone offset vs root-12
  arp: number[];                    // 16 steps where pluck fires
  arpOct: number;
  arpVel?: number;                  // pluck loudness 0-1
  bright?: boolean;                 // extra square shimmer on plucks
  pad: boolean;
  master: number;
};

const PRESETS: Record<MusicPreset, Preset> = {
  /* high-energy girly pop-punk — C G Am F, four-floor, busy 16th
     plucks, driving 8th bass, no pad: bright and chirpy */
  about: {
    bpm: 124,
    swing: 0,
    chords: [
      [60, 64, 67], // C
      [59, 62, 67], // G
      [57, 60, 64], // Am
      [65, 69, 72], // F
    ],
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    clap: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hat: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    openHat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    bass: [0, null, 0, null, 12, null, 0, null, 0, null, 12, null, 0, null, 10, null],
    arp: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    arpOct: 12,
    bright: true,
    pad: false,
    master: 0.54,
  },
  /* mid-tempo chill pop — same progression, half-time drums, dreamy */
  work: {
    bpm: 96,
    swing: 0.012,
    chords: [
      [60, 64, 67], // C
      [59, 62, 67], // G
      [57, 60, 64], // Am
      [65, 69, 72], // F
    ],
    kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    clap: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    hat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
    openHat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    bass: [0, null, null, null, null, null, 12, null, 0, null, null, null, 7, null, null, null],
    arp: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
    arpOct: 12,
    pad: true,
    master: 0.5,
  },
  /* cheerful lo-fi — Fmaj7 Em7 Dm7 Cmaj7, boom-bap kick, swung hats,
     head-nodding groove: calming but happy, not dragging */
  contact: {
    bpm: 82,
    swing: 0.03,
    chords: [
      [65, 69, 72, 76], // Fmaj7
      [64, 67, 71, 74], // Em7
      [62, 65, 69, 72], // Dm7
      [60, 64, 67, 71], // Cmaj7
    ],
    kick: [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
    clap: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
    openHat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    bass: [0, null, null, null, null, null, null, null, 7, null, null, null, null, null, null, null],
    arp: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    arpOct: 12,
    arpVel: 0.6,
    pad: true,
    master: 0.42,
  },
};

let ac: AudioContext | null = null;
let master: GainNode | null = null;
let bassBus: GainNode | null = null;
let drumBus: GainNode | null = null;
let leadBus: GainNode | null = null;
let padBus: GainNode | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let step = 0;
let nextTime = 0;
let playing = false;
let preset: Preset = PRESETS.about;
let presetName: MusicPreset = "about";
let switchTimer: ReturnType<typeof setTimeout> | null = null;

const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

const noiseBufCache = new Map<number, AudioBuffer>();
function noiseBuffer(dur: number): AudioBuffer | null {
  const key = Math.round(dur * 1000);
  let buf = noiseBufCache.get(key);
  if (!buf && ac) {
    const len = Math.floor(ac.sampleRate * dur);
    buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    noiseBufCache.set(key, buf);
  }
  return buf ?? null;
}

/* four-on-the-floor style kick — sine pitch drop */
function kick(t: number, vel = 0.5) {
  if (!ac || !drumBus) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.11);
  g.gain.setValueAtTime(vel, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
  o.connect(g).connect(drumBus);
  o.start(t);
  o.stop(t + 0.26);
}

function hat(t: number, open = false) {
  if (!ac || !drumBus) return;
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer(open ? 0.22 : 0.035);
  const f = ac.createBiquadFilter();
  f.type = "highpass";
  f.frequency.value = open ? 5500 : 7500;
  const g = ac.createGain();
  g.gain.setValueAtTime(open ? 0.05 : 0.028, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + (open ? 0.22 : 0.035));
  src.connect(f).connect(g).connect(drumBus);
  src.start(t);
}

/* snare/clap — bandpassed noise snap */
function clap(t: number) {
  if (!ac || !drumBus) return;
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer(0.09);
  const f = ac.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 1900;
  f.Q.value = 1.1;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.14, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  src.connect(f).connect(g).connect(drumBus);
  src.start(t);
}

/* bass — filtered saw/square with quick decay */
function bassN(freq: number, t: number, dur: number, wave: OscillatorType = "sawtooth") {
  if (!ac || !bassBus) return;
  const o = ac.createOscillator();
  o.type = wave;
  o.frequency.value = freq;
  const f = ac.createBiquadFilter();
  f.type = "lowpass";
  f.Q.value = 5;
  f.frequency.setValueAtTime(1200, t);
  f.frequency.exponentialRampToValueAtTime(200, t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.22, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f).connect(g).connect(bassBus);
  o.start(t);
  o.stop(t + dur + 0.03);
}

/* vinyl crackle — tiny random pops for the lofi preset */
function crackle(t: number) {
  if (!ac || !drumBus) return;
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer(0.014);
  const f = ac.createBiquadFilter();
  f.type = "highpass";
  f.frequency.value = 3200;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.015 + Math.random() * 0.025, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.014);
  src.connect(f).connect(g).connect(drumBus);
  src.start(t);
}

/* plucky lead — triangle + octave shimmer + optional square bite */
function pluck(freq: number, t: number, bright = false, vel = 1) {
  if (!ac || !leadBus) return;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.12 * vel, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  const voices: [OscillatorType, number, number][] = [
    ["triangle", 0, 1],
    ["sine", 1200, 0.4],
  ];
  if (bright) voices.push(["square", -1200, 0.16]);
  for (const [type, det, gv] of voices) {
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.value = type === "sine" ? freq * 2 : freq;
    o.detune.value = det;
    const og = ac.createGain();
    og.gain.value = gv;
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + 0.24);
  }
  g.connect(leadBus);
}

/* warm pad — detuned saws through a soft lowpass, one per bar */
function pad(freqs: number[], t: number, dur: number) {
  if (!ac || !padBus) return;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.05, t + dur * 0.35);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  const f = ac.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = 1100;
  for (const fr of freqs) {
    for (const det of [-7, 7]) {
      const o = ac.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = fr;
      o.detune.value = det;
      o.connect(f);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
  }
  f.connect(g).connect(padBus);
}

function schedule() {
  if (!ac) return;
  const STEP = 60 / preset.bpm / 4;
  while (nextTime < ac.currentTime + 0.2) {
    const s16 = step % 16;
    const bar = Math.floor(step / 16) % 4;
    const chord = preset.chords[bar];
    const t = nextTime + (s16 % 4 === 2 ? preset.swing : 0);

    if (preset.kick[s16]) kick(t, presetName === "contact" ? 0.24 : 0.5);
    if (preset.clap[s16]) clap(t);
    if (preset.hat[s16]) hat(t);
    if (preset.openHat[s16]) hat(t, true);
    if (presetName === "contact" && Math.random() < 0.035) crackle(t);

    const b = preset.bass[s16];
    if (b !== null && b !== undefined) {
      const root = chord[0] - 12;
      bassN(midi(root + b), t, STEP * 1.8, presetName === "contact" ? "triangle" : "sawtooth");
    }

    if (preset.arp[s16]) {
      const tone = chord[(Math.floor(step / 2) + bar) % chord.length] + preset.arpOct;
      pluck(midi(tone), t, preset.bright === true, preset.arpVel ?? 1);
    }

    if (preset.pad && s16 === 0) {
      pad(chord.map((m) => midi(m + 12)), t, STEP * 16);
    }

    nextTime += STEP;
    step++;
  }
}

function ensureCtx() {
  if (ac) return;
  ac = new AudioContext();
  master = ac.createGain();
  master.gain.value = preset.master;
  master.connect(ac.destination);

  bassBus = ac.createGain();
  bassBus.gain.value = 0.9;
  drumBus = ac.createGain();
  drumBus.gain.value = 0.9;
  leadBus = ac.createGain();
  leadBus.gain.value = 0.8;
  padBus = ac.createGain();
  padBus.gain.value = 0.9;
  bassBus.connect(master);
  drumBus.connect(master);
  leadBus.connect(master);
  padBus.connect(master);
}

export function startSound(name: MusicPreset = "about") {
  presetName = name;
  preset = PRESETS[name];
  if (master) master.gain.value = preset.master;
  if (playing) {
    step = 0;
    nextTime = ac ? ac.currentTime + 0.08 : 0;
    return;
  }
  playing = true;
  ensureCtx();
  ac!.resume();
  step = 0;
  nextTime = ac!.currentTime + 0.08;
  timer = setInterval(schedule, 25);
  G.__chiptuneAc = ac;
  G.__chiptuneTimer = timer;
}

/* switch track while playing — fade out, swap, fade back in */
export function switchPreset(name: MusicPreset) {
  if (presetName === name) return;
  const apply = () => {
    presetName = name;
    preset = PRESETS[name];
    if (playing && ac) {
      step = 0;
      nextTime = ac.currentTime + 0.1;
    }
  };
  if (!playing || !ac || !master) {
    apply();
    return;
  }
  const t0 = ac.currentTime;
  master.gain.cancelScheduledValues(t0);
  master.gain.setValueAtTime(master.gain.value, t0);
  master.gain.linearRampToValueAtTime(0.0001, t0 + 0.45);
  if (switchTimer) clearTimeout(switchTimer);
  switchTimer = setTimeout(() => {
    switchTimer = null;
    apply();
    const t = ac!.currentTime;
    master!.gain.cancelScheduledValues(t);
    master!.gain.setValueAtTime(0.0001, t);
    master!.gain.linearRampToValueAtTime(preset.master, t + 1.4);
  }, 480);
}

export function stopSound() {
  playing = false;
  if (timer) clearInterval(timer);
  timer = null;
  if (switchTimer) clearTimeout(switchTimer);
  switchTimer = null;
  G.__chiptuneTimer = null;
  ac?.suspend();
}
