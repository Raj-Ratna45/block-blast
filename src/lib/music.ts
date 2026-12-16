/**
 * "8-Bit Jungle": an original chiptune loop for Block Blast. Square lead,
 * fast arpeggio, triangle bass and noise drums, with the odd jungle chirp.
 * Generated with WebAudio, so no audio files ship with the game.
 */
type Bar = {
  bass: number;
  arp: readonly number[];
};

const BPM = 120;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const STEPS = 16;
const STEP = BAR / STEPS;

/** Music sits under the effects; the landing "tock" stays clearly on top. */
const VOLUME = 0.45;
const DUCKED_VOLUME = 0.16;

// C â†’ Am â†’ F â†’ G, then a variation of the same eight bars.
const BARS: Bar[] = [
  { bass: 130.81, arp: [261.63, 329.63, 392, 523.25] },
  { bass: 110, arp: [220, 261.63, 329.63, 440] },
  { bass: 87.31, arp: [174.61, 220, 261.63, 349.23] },
  { bass: 98, arp: [196, 246.94, 293.66, 392] },
  { bass: 130.81, arp: [261.63, 329.63, 392, 523.25] },
  { bass: 110, arp: [220, 261.63, 329.63, 440] },
  { bass: 87.31, arp: [174.61, 220, 261.63, 349.23] },
  { bass: 98, arp: [196, 246.94, 293.66, 392] },
];

const NOTE_FREQ: Record<string, number> = {
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
};

/** Original melody, one eighth note per step, eight steps per bar. */
const MELODY: ReadonlyArray<ReadonlyArray<string | null>> = [
  ["E5", "G5", "C6", "G5", "E5", "G5", "A5", "G5"],
  ["A4", "C5", "E5", "C5", "A4", "C5", "D5", "C5"],
  ["F5", "A5", "C6", "A5", "F5", "A5", "G5", "F5"],
  ["G5", "B5", "D6", "B5", "G5", "B5", "A5", "G5"],
  ["C6", "B5", "G5", "E5", "G5", "A5", "B5", "G5"],
  ["A5", "G5", "E5", "C5", "E5", "G5", "A5", "E5"],
  ["F5", "E5", "D5", "C5", "D5", "F5", "A5", "F5"],
  ["G5", "F5", "E5", "D5", "B4", "D5", "G5", null],
];

const ARP_ORDER = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 2, 3] as const;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let nextAt = 0;
let bar = 0;
let muted = false;
let ducked = false;

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) {
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = ducked ? DUCKED_VOLUME : VOLUME;
    master.connect(ctx.destination);

    noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.4), ctx.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Short square or triangle blip, the bread and butter of the chip sound. */
function blip(
  at: number,
  freq: number,
  duration: number,
  peak: number,
  type: OscillatorType = "square",
) {
  if (!ctx || !master) return;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(peak, at + 0.005);
  gain.gain.setValueAtTime(peak, at + duration * 0.65);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);

  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + duration + 0.03);
}

function noiseHit(
  at: number,
  duration: number,
  peak: number,
  frequency: number,
  type: BiquadFilterType,
) {
  if (!ctx || !master || !noiseBuffer) return;
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(peak, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  source.connect(filter).connect(gain).connect(master);
  source.start(at);
  source.stop(at + duration + 0.02);
}

function kick(at: number) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(160, at);
  osc.frequency.exponentialRampToValueAtTime(48, at + 0.12);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(0.065, at + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + 0.24);
}

function snare(at: number) {
  noiseHit(at, 0.14, 0.04, 1800, "bandpass");
}

function hat(at: number) {
  noiseHit(at, 0.045, 0.016, 7200, "highpass");
}

function tom(at: number) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(220, at);
  osc.frequency.exponentialRampToValueAtTime(110, at + 0.14);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(0.03, at + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.18);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + 0.22);
}

/** A bright little bird call for the jungle flavour. */
function chirp(at: number) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(1400, at);
  osc.frequency.exponentialRampToValueAtTime(2300, at + 0.06);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(0.012, at + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.1);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + 0.12);
}

function scheduleBar(index: number, at: number) {
  const barData = BARS[index % BARS.length]!;
  const phrase = MELODY[index % MELODY.length]!;

  // Melody: one note every two sixteenths, short and bouncy.
  for (let step = 0; step < 8; step += 1) {
    const name = phrase[step];
    const freq = name ? NOTE_FREQ[name] : undefined;
    if (!freq) continue;
    const last = step === 7;
    blip(at + step * 2 * STEP, freq, last ? 0.34 : 0.16, 0.022);
  }

  // Harmony: 16th-note arpeggio through the chord.
  for (let step = 0; step < STEPS; step += 1) {
    const tone = barData.arp[ARP_ORDER[step]! % barData.arp.length]!;
    blip(at + step * STEP, tone, 0.09, 0.0075);
  }

  // Bass on the half notes.
  blip(at, barData.bass, 0.34, 0.045, "triangle");
  blip(at + 8 * STEP, barData.bass, 0.34, 0.045, "triangle");

  // Drums.
  kick(at);
  kick(at + 8 * STEP);
  snare(at + 4 * STEP);
  snare(at + 12 * STEP);
  for (let step = 0; step < STEPS; step += 2) hat(at + step * STEP);

  // Jungle garnish.
  if (index % 4 === 2) tom(at + 14 * STEP);
  if (index % 8 === 6) chirp(at + 15 * STEP);
}

function schedule() {
  if (!ctx || !master) return;
  const horizon = ctx.currentTime + 0.8;
  while (nextAt < horizon) {
    scheduleBar(bar, nextAt);
    bar += 1;
    nextAt += BAR;
  }
}

export function startMusic() {
  if (muted) return;
  const audio = context();
  if (!audio || !master) return;
  if (timer === null) {
    nextAt = audio.currentTime + 0.08;
    bar = 0;
    timer = setInterval(schedule, 200);
    schedule();
  }
  master.gain.cancelScheduledValues(audio.currentTime);
  master.gain.setTargetAtTime(ducked ? DUCKED_VOLUME : VOLUME, audio.currentTime, 0.08);
}

export function stopMusic() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
  if (ctx && master) {
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
  }
}

export function resumeMusic() {
  if (ctx && ctx.state === "suspended") void ctx.resume();
}

export function setMusicMuted(next: boolean) {
  muted = next;
  if (next) stopMusic();
}

export function setMusicDucked(next: boolean) {
  ducked = next;
  if (master && ctx && timer !== null) {
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(next ? DUCKED_VOLUME : VOLUME, ctx.currentTime, 0.18);
  }
}
