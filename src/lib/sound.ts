/* Generative techno loop — pure WebAudio, no audio file.
   Four-on-the-floor kick, offbeat open hats, 16th-note acid bass,
   detuned minor stabs. ~126 BPM. */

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

let ac: AudioContext | null = null;
let master: GainNode | null = null;
let bassBus: GainNode | null = null;
let drumBus: GainNode | null = null;
let stabBus: GainNode | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let step = 0;
let nextTime = 0;
let playing = false;

const BPM = 126;
const STEP = 60 / BPM / 4; // 16th notes

const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

// acid bass — one note per 16th, A-minor riff with octave pops
const BAS: (number | 0)[] = [
  45, 0, 45, 45, 48, 0, 45, 0,
  43, 0, 43, 43, 50, 0, 48, 0,
  45, 0, 45, 45, 48, 0, 45, 0,
  41, 0, 43, 0, 45, 48, 50, 0,
];

function noiseBuffer(dur: number) {
  const len = Math.floor(ac!.sampleRate * dur);
  const buf = ac!.createBuffer(1, len, ac!.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

/* four-on-the-floor kick — sine pitch drop */
function kick(t: number) {
  if (!ac || !drumBus) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.11);
  g.gain.setValueAtTime(0.55, t);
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
  g.gain.setValueAtTime(open ? 0.06 : 0.035, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + (open ? 0.22 : 0.035));
  src.connect(f).connect(g).connect(drumBus);
  src.start(t);
}

/* acid bass — saw through a closing lowpass, 16ths */
function bass(freq: number, t: number, dur: number) {
  if (!ac || !bassBus) return;
  const o = ac.createOscillator();
  o.type = "sawtooth";
  o.frequency.value = freq;
  const f = ac.createBiquadFilter();
  f.type = "lowpass";
  f.Q.value = 6;
  f.frequency.setValueAtTime(1400, t);
  f.frequency.exponentialRampToValueAtTime(220, t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.2, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f).connect(g).connect(bassBus);
  o.start(t);
  o.stop(t + dur + 0.03);
}

/* detuned minor stab — the Y2K cherry on top */
function stab(t: number) {
  if (!ac || !stabBus) return;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.07, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  const f = ac.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = 3200;
  for (const [m, det] of [
    [45, -8],
    [48, 7],
    [52, -5],
  ] as const) {
    const o = ac.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = midi(m);
    o.detune.value = det;
    o.connect(f);
    o.start(t);
    o.stop(t + 0.16);
  }
  f.connect(g).connect(stabBus);
}

function schedule() {
  if (!ac) return;
  while (nextTime < ac.currentTime + 0.2) {
    const s = step % 32;
    if (s % 4 === 0) kick(nextTime);
    if (s % 4 === 2) hat(nextTime, true);
    else if (s % 2 === 0) hat(nextTime);
    const b = BAS[s % 16];
    if (b) bass(midi(b), nextTime, STEP * 0.9);
    if (s === 6 || s === 22) stab(nextTime);
    nextTime += STEP;
    step++;
  }
}

export function startSound() {
  if (playing) return;
  playing = true;
  if (!ac) {
    ac = new AudioContext();
    master = ac.createGain();
    master.gain.value = 0.55;
    master.connect(ac.destination);

    bassBus = ac.createGain();
    drumBus = ac.createGain();
    stabBus = ac.createGain();
    bassBus.connect(master);
    drumBus.connect(master);
    stabBus.connect(master);
  }
  ac.resume();
  step = 0;
  nextTime = ac.currentTime + 0.08;
  timer = setInterval(schedule, 25);
  G.__chiptuneAc = ac;
  G.__chiptuneTimer = timer;
}

export function stopSound() {
  playing = false;
  if (timer) clearInterval(timer);
  timer = null;
  G.__chiptuneTimer = null;
  ac?.suspend();
}
