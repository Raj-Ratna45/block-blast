/**
 * Tiny WebAudio sound effects: no assets, no dependencies, and silent when the
 * browser has no AudioContext (e.g. jsdom in tests).
 */
type Note = {
  freq: number;
  start?: number;
  duration?: number;
  type?: OscillatorType;
  gain?: number;
};

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let air: AudioBuffer | null = null;
let out: GainNode | null = null;
let muted = false;

type SoundClip = {
  url: string;
  buffer: AudioBuffer | null;
  gain: number;
  loading: boolean;
  failed: boolean;
  /** Where the usable meme starts inside the file, in seconds. */
  start: number;
  /** How much of it to play; omit to play to the end. */
  length?: number;
};

/**
 * One meme per size of clear: "fahh" for a single line, "juice pilado
 * mosambi ka" for two, and "tung tung tung sahur" for three or more.
 */
const CLEAR_CLIPS: SoundClip[] = [
  {
    url: import.meta.env.BASE_URL + "audio/block-blast-fahh.mp3",
    buffer: null,
    gain: 1,
    loading: false,
    failed: false,
    start: 0,
    length: 1.2,
  },
  {
    url: import.meta.env.BASE_URL + "audio/block-blast-mosambi.mp3",
    buffer: null,
    gain: 1,
    loading: false,
    failed: false,
    start: 1.75,
    length: 1.55,
  },
  {
    url: import.meta.env.BASE_URL + "audio/block-blast-sahur.mp3",
    buffer: null,
    gain: 1,
    loading: false,
    failed: false,
    start: 0.2,
    length: 1.5,
  },
];

/** Game over: the "moye moye" meme. */
const GAME_OVER_CLIP: SoundClip = {
  url: import.meta.env.BASE_URL + "audio/block-blast-moye.mp3",
  buffer: null,
  gain: 1,
  loading: false,
  failed: false,
  start: 1,
  length: 2.6,
};

/** Peak each clip lands on, before the shared output gain. */
const CLEAR_PEAK = 0.34;
let clipSource: AudioBufferSourceNode | null = null;

/** Extra headroom so effects feel loud on phone speakers without clipping. */
const OUTPUT_GAIN = 3;

export function setSfxMuted(next: boolean) {
  muted = next;
}

function context(): AudioContext | null {
  if (muted || typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Everything the effects play goes through this loud, limiter-protected bus. */
function output(audio: AudioContext): AudioNode {
  if (!out) {
    out = audio.createGain();
    out.gain.value = OUTPUT_GAIN;

    const limiter = audio.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.14;

    out.connect(limiter).connect(audio.destination);
  }
  return out;
}

/** Fetch and decode one clip, normalising it to a safe peak. */
function loadClip(audio: AudioContext, clip: SoundClip) {
  if (clip.buffer || clip.loading || clip.failed) return;
  clip.loading = true;
  fetch(clip.url)
    .then((response) => {
      if (!response.ok) throw new Error(`clear sound ${response.status}`);
      return response.arrayBuffer();
    })
    .then((data) => audio.decodeAudioData(data))
    .then((buffer) => {
      let peak = 0;
      for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
        for (const sample of buffer.getChannelData(channel)) {
          peak = Math.max(peak, Math.abs(sample));
        }
      }
      clip.buffer = buffer;
      clip.gain = peak > 1e-4 ? CLEAR_PEAK / peak : 1;
    })
    .catch(() => {
      clip.failed = true;
    })
    .finally(() => {
      clip.loading = false;
    });
}

/** Warm all the meme clips up so they play instantly. */
export function preloadClearSound() {
  const audio = context();
  if (!audio) return;
  for (const clip of CLEAR_CLIPS) loadClip(audio, clip);
  loadClip(audio, GAME_OVER_CLIP);
}

function play(notes: Note[]) {
  const audio = context();
  if (!audio) return;
  const now = audio.currentTime;

  for (const note of notes) {
    const start = now + (note.start ?? 0);
    const duration = note.duration ?? 0.12;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = note.type ?? "triangle";
    osc.frequency.setValueAtTime(note.freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(note.gain ?? 0.05, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain).connect(output(audio));
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }
}

/** A short band-passed noise knock: the "wooden" part of a Ludo-style tap. */
function knock(at: number, freq: number, peak: number, q = 1.4) {
  const audio = context();
  if (!audio) return;
  if (!noise) {
    const length = Math.floor(audio.sampleRate * 0.035);
    noise = audio.createBuffer(1, length, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      const fade = 1 - i / length;
      data[i] = (Math.random() * 2 - 1) * fade * fade;
    }
  }
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = noise;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(freq, at);
  filter.Q.value = q;
  gain.gain.setValueAtTime(peak, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.04);
  source.connect(filter).connect(gain).connect(output(audio));
  source.start(at);
  source.stop(at + 0.05);
}

/** The low body of the tap, with a small downward pitch drop. */
function drop(at: number, from: number, to: number, duration: number, peak: number) {
  const audio = context();
  if (!audio) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + duration);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(gain).connect(output(audio));
  osc.start(at);
  osc.stop(at + duration + 0.03);
}

export function playPlace(weight = 1) {
  const audio = context();
  if (!audio) return;
  const now = audio.currentTime;
  // Heavier pieces land with a slightly deeper, fuller "tock".
  const heft = (Math.min(6, Math.max(1, weight)) - 1) / 5;
  const body = 265 - heft * 45;
  // Landing is the loudest sound in the mix: it must sit clearly above the tune.
  knock(now, 1550 - heft * 180, 0.16 + heft * 0.05, 1.4);
  drop(now, body, body * 0.58, 0.075 + heft * 0.025, 0.15 + heft * 0.05);
  knock(now + 0.032, 2600 - heft * 300, 0.05 - heft * 0.014, 1.8);
}

/** A soft click when a tap turns a tray piece, quieter than a real landing. */
export function playRotate() {
  const audio = context();
  if (!audio) return;
  const now = audio.currentTime;
  knock(now, 2100, 0.055, 2.2);
  drop(now, 430, 330, 0.05, 0.028);
}

/** A breathy "fahh": noise through a filter that sweeps down as it fades. */
function fahh(at: number, duration: number, peak: number, from = 2200, to = 320) {
  const audio = context();
  if (!audio) return;
  if (!air) {
    const length = Math.floor(audio.sampleRate * 0.6);
    air = audio.createBuffer(1, length, audio.sampleRate);
    const data = air.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  const source = audio.createBufferSource();
  source.buffer = air;
  const filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + duration);
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  source.connect(filter).connect(gain).connect(output(audio));
  source.start(at);
  source.stop(at + duration + 0.05);
}

function playClip(audio: AudioContext, clip: SoundClip, levelScale = 1): boolean {
  if (!clip.buffer) return false;
  if (clipSource) {
    try {
      clipSource.stop();
    } catch {
      /* already finished */
    }
    clipSource = null;
  }
  const now = audio.currentTime;
  const source = audio.createBufferSource();
  const gain = audio.createGain();
  source.buffer = clip.buffer;
  const level = clip.gain * levelScale;
  const length = Math.min(
    clip.length ?? clip.buffer.duration - clip.start,
    clip.buffer.duration - clip.start,
  );
  const end = now + length;
  // Quick attack, then a 50 ms fade so the cut never clicks.
  gain.gain.setValueAtTime(level, now);
  gain.gain.setValueAtTime(level, Math.max(now, end - 0.05));
  gain.gain.linearRampToValueAtTime(0.0001, end);
  source.connect(gain).connect(output(audio));
  source.start(now, clip.start, length);
  source.onended = () => {
    if (clipSource === source) clipSource = null;
  };
  clipSource = source;
  return true;
}

export function playClear(lines = 1) {
  const audio = context();
  if (!audio) return;
  const now = audio.currentTime;
  const heat = Math.min(4, Math.max(1, lines));
  const clip = CLEAR_CLIPS[heat >= 3 ? 2 : heat === 2 ? 1 : 0]!;
  loadClip(audio, clip);

  if (playClip(audio, clip, heat === 4 ? 1.06 : 1)) {
    // A four-line clear gets a little extra sparkle on top.
    if (heat === 4) {
      const scale = [523.25, 659.25, 783.99, 1046.5];
      play(
        scale.map((freq, i) => ({
          freq,
          start: 0.45 + i * 0.06,
          duration: 0.22,
          type: "sine",
          gain: 0.05,
        })),
      );
    }
    return;
  }

  // The line bursts with an airy "fahh", then a low thump and a rising chime.
  fahh(now + 0.025, 0.3 + heat * 0.06, 0.11 + heat * 0.02, 2400 - heat * 150, 300);
  drop(now + 0.03, 170 - heat * 12, 80, 0.24, 0.1 + heat * 0.01);
  const scale = [523.25, 659.25, 783.99, 1046.5];
  play(
    scale.slice(0, Math.min(scale.length, lines + 1)).map((freq, i) => ({
      freq,
      start: 0.09 + i * 0.06,
      duration: 0.2,
      type: "sine",
      gain: 0.045 + heat * 0.006,
    })),
  );
}

export function playGameOver() {
  const audio = context();
  if (!audio) return;
  loadClip(audio, GAME_OVER_CLIP);
  if (playClip(audio, GAME_OVER_CLIP)) return;

  // Fallback if the meme cannot be fetched.
  play([
    { freq: 392, duration: 0.18, type: "sine", gain: 0.05 },
    { freq: 311.13, start: 0.16, duration: 0.22, type: "sine", gain: 0.05 },
    { freq: 233.08, start: 0.34, duration: 0.36, type: "sine", gain: 0.05 },
  ]);
}
