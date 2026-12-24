/** The little signal processing a mix needs. Nothing here makes sound; it only shapes recordings. */
import { channels, decibels, RATE, silence, type Clip } from "./clip.ts";

type Coefficients = readonly [b0: number, b1: number, b2: number, a1: number, a2: number];

function filter(x: Float32Array, [b0, b1, b2, a1, a2]: Coefficients): void {
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const input = x[i];
    const output = b0 * input + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = input;
    y2 = y1;
    y1 = output;
    x[i] = output;
  }
}

function biquad(clip: Clip, coefficients: Coefficients): void {
  for (const x of channels(clip)) filter(x, coefficients);
}

/** Second-order Butterworth filters (Robert Bristow-Johnson's cookbook). */
export function highpass(clip: Clip, hz: number): void {
  const { cos, alpha } = pole(hz);
  biquad(clip, normalise((1 + cos) / 2, -(1 + cos), (1 + cos) / 2, 1 + alpha, -2 * cos, 1 - alpha));
}

export function lowpass(clip: Clip, hz: number): void {
  const { cos, alpha } = pole(hz);
  biquad(clip, normalise((1 - cos) / 2, 1 - cos, (1 - cos) / 2, 1 + alpha, -2 * cos, 1 - alpha));
}

/** A bell curve: `db` more or less around `hz`. */
export function bell(clip: Clip, hz: number, db: number, q: number): void {
  biquad(clip, bellCurve(hz, db, q));
}

/** The same on the difference between left and right alone: how wide the mix is around `hz`. */
export function widen(clip: Clip, hz: number, db: number, q: number): void {
  const side = clip.left.map((left, i) => (left - clip.right[i]) / 2);
  const shaped = side.slice();
  filter(shaped, bellCurve(hz, db, q));
  for (let i = 0; i < side.length; i++) {
    clip.left[i] += shaped[i] - side[i];
    clip.right[i] -= shaped[i] - side[i];
  }
}

function bellCurve(hz: number, db: number, q: number): Coefficients {
  const a = 10 ** (db / 40);
  const w = (2 * Math.PI * hz) / RATE;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / (2 * q);
  return normalise(1 + alpha * a, -2 * cos, 1 - alpha * a, 1 + alpha / a, -2 * cos, 1 - alpha / a);
}

const pole = (hz: number) => {
  const w = (2 * Math.PI * hz) / RATE;
  return { cos: Math.cos(w), alpha: Math.sin(w) / Math.SQRT2 };
};

const normalise = (b0: number, b1: number, b2: number, a0: number, a1: number, a2: number): Coefficients => [
  b0 / a0,
  b1 / a0,
  b2 / a0,
  a1 / a0,
  a2 / a0,
];

/** Semitones a note is off its pitch at each moment, in seconds from its start. */
export type Bend = (seconds: number) => number;

/** Varispeed, like tape: pitch and length change together. `bend` moves the speed while the clip plays. */
export function repitch(clip: Clip, semitones: number, bend?: Bend): Clip {
  if (semitones === 0 && !bend) return clip;
  const steady = 2 ** (semitones / 12);
  const last = clip.left.length - 3;
  const positions: number[] = [];
  for (let at = 1; at < last;) {
    positions.push(at);
    at += bend ? steady * 2 ** (bend(positions.length / RATE) / 12) : steady;
  }
  const out = silence(positions.length);
  for (const [c, x] of channels(clip).entries()) {
    const y = channels(out)[c];
    for (let i = 0; i < y.length; i++) y[i] = hermite(x, positions[i]);
  }
  return out;
}

/** Reads between the samples with a smooth curve through the four nearest. */
function hermite(x: Float32Array, at: number): number {
  const k = Math.floor(at);
  const u = at - k;
  const [a, b, c, d] = [x[k - 1], x[k], x[k + 1], x[k + 2]];
  const slope = (c - a) / 2;
  const bend = a - 2.5 * b + 2 * c - d / 2;
  const rest = (d - a) / 2 + 1.5 * (b - c);
  return ((rest * u + bend) * u + slope) * u + b;
}

/** Raised-cosine fades at both ends, in seconds. */
export function fade(clip: Clip, into: number, out: number): void {
  const head = Math.min(clip.left.length, Math.round(into * RATE));
  const tail = Math.min(clip.left.length, Math.round(out * RATE));
  for (const x of channels(clip)) {
    for (let i = 0; i < head; i++) x[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / head);
    for (let i = 0; i < tail; i++) x[x.length - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / tail);
  }
}

export const peak = (clip: Clip): number =>
  channels(clip).reduce((most, x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), most), 0);

export function scale(clip: Clip, gain: number): void {
  for (const x of channels(clip)) for (let i = 0; i < x.length; i++) x[i] *= gain;
}

/** Index of the transient: the first sample within 20 dB of the peak. This is what lands on the frame. */
export function attack(clip: Clip): number {
  const threshold = peak(clip) * decibels(-20);
  return clip.left.findIndex((v, i) => Math.abs(v) >= threshold || Math.abs(clip.right[i]) >= threshold);
}

/** Index of the loudest 10 ms: where a swish passes the listener. */
export function swell(clip: Clip): number {
  const window = 0.01 * RATE;
  let best = 0;
  let loudest = 0;
  let energy = 0;
  for (let i = 0; i < clip.left.length; i++) {
    energy += clip.left[i] ** 2 + clip.right[i] ** 2;
    if (i >= window) energy -= clip.left[i - window] ** 2 + clip.right[i - window] ** 2;
    if (energy > loudest) {
      loudest = energy;
      best = i - window / 2;
    }
  }
  return Math.max(0, best);
}

/** Adds `clip` into `bus`, starting at sample `at`. `pan` runs from -1 (left) to 1 (right). */
export function mix(bus: Clip, clip: Clip, at: number, gain = 1, pan = 0): void {
  const gains = [gain * Math.min(1, 1 - pan), gain * Math.min(1, 1 + pan)];
  for (const [c, x] of channels(clip).entries()) {
    const y = channels(bus)[c];
    const last = Math.min(x.length, y.length - at);
    for (let i = Math.max(0, -at); i < last; i++) y[at + i] += x[i] * gains[c];
  }
}

/** Values at rising times, joined by straight lines. Before the first and after the last the value holds. */
export type Line = readonly (readonly [seconds: number, value: number])[];

function follow(line: Line): (seconds: number) => number {
  let k = 0;
  return (t) => {
    while (k < line.length - 2 && t >= line[k + 1][0]) k++;
    const [t0, v0] = line[k];
    const [t1, v1] = line[Math.min(k + 1, line.length - 1)];
    const u = t1 > t0 ? Math.min(1, Math.max(0, (t - t0) / (t1 - t0))) : 1;
    return v0 + (v1 - v0) * u;
  };
}

/** A fader move, in decibels. */
export function ride(clip: Clip, decibelsAt: Line): void {
  const level = follow(decibelsAt);
  for (let i = 0; i < clip.left.length; i++) {
    const gain = decibels(level(i / RATE));
    clip.left[i] *= gain;
    clip.right[i] *= gain;
  }
}

/** Moves the cut-off of a steep low-pass filter, octave by octave between the points (in Hz), and lets go after the last. */
export function sweep(clip: Clip, hertzAt: Line): void {
  const octaves = hertzAt.map(([t, hz]) => [t, Math.log2(hz)] as const);
  const end = Math.min(clip.left.length, Math.round(hertzAt[hertzAt.length - 1][0] * RATE));
  for (const x of channels(clip)) {
    for (let stage = 0; stage < 2; stage++) {
      const cutoff = follow(octaves);
      lowpassMoving(x, end, (i) => 2 ** cutoff(i / RATE));
    }
  }
}

/** A state-variable low-pass, which stays calm while its cut-off moves. */
function lowpassMoving(x: Float32Array, end: number, hzAt: (sample: number) => number): void {
  const UPDATE = 32;
  let [a1, a2, a3] = [0, 0, 0];
  let [band, low] = [0, 0];
  for (let i = 0; i < end; i++) {
    if (i % UPDATE === 0) {
      const g = Math.tan((Math.PI * Math.min(hzAt(i), RATE * 0.45)) / RATE);
      a1 = 1 / (1 + g * (g + Math.SQRT2));
      a2 = g * a1;
      a3 = g * a2;
    }
    const high = x[i] - low;
    const v1 = a1 * band + a2 * high;
    const v2 = low + a2 * band + a3 * high;
    band = 2 * v1 - band;
    low = 2 * v2 - low;
    x[i] = v2;
  }
}

/** Soft saturation, like a preamp pushed `db` harder: peaks round off and the note gains harmonics. */
export function drive(clip: Clip, db: number): void {
  const push = decibels(db);
  for (const x of channels(clip)) for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * push) / push;
}

/** The pump of a dance record: the clip steps back `depth` dB as each kick lands, and swells back over `recover` seconds. */
export function pump(clip: Clip, kicks: readonly number[], depth: number, recover: number): void {
  const down = Math.round(0.02 * RATE);
  const back = Math.round(recover * RATE);
  const amount = new Float32Array(clip.left.length);
  for (const kick of kicks) {
    for (let i = Math.max(0, kick); i < Math.min(amount.length, kick + back); i++) {
      const shape = Math.min((i - kick) / down, (1 - (i - kick) / back) ** 1.5);
      amount[i] = Math.max(amount[i], shape);
    }
  }
  for (const x of channels(clip)) for (let i = 0; i < x.length; i++) x[i] *= decibels(-depth * amount[i]);
}

export interface Compressor {
  /** dBFS above which the level is reduced by `ratio`. */
  readonly threshold: number;
  readonly ratio: number;
  readonly attack: number;
  readonly release: number;
}

/** Evens out a performance: peaks above the threshold come down, quiet notes keep their level. */
export function compress(clip: Clip, { threshold, ratio, attack, release }: Compressor): void {
  const down = 1 - Math.exp(-1 / (attack * RATE));
  const up = 1 - Math.exp(-1 / (release * RATE));
  let reduction = 0;
  for (let i = 0; i < clip.left.length; i++) {
    const level = 20 * Math.log10(Math.max(Math.abs(clip.left[i]), Math.abs(clip.right[i]), 1e-6));
    const target = Math.max(0, level - threshold) * (1 - 1 / ratio);
    reduction += (target - reduction) * (target > reduction ? down : up);
    const gain = decibels(-reduction);
    clip.left[i] *= gain;
    clip.right[i] *= gain;
  }
}

/** Integrated loudness in LUFS (ITU-R BS.1770-4: K-weighting, 400 ms blocks, two gates). */
export function loudness(clip: Clip): number {
  const weighted: Clip = { left: clip.left.slice(), right: clip.right.slice() };
  biquad(weighted, [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585]);
  biquad(weighted, [1, -2, 1, -1.99004745483398, 0.99007225036621]);
  const block = 0.4 * RATE;
  const hop = block / 4;
  const powers: number[] = [];
  for (let start = 0; start + block <= clip.left.length; start += hop) {
    let sum = 0;
    for (const x of channels(weighted)) for (let i = start; i < start + block; i++) sum += x[i] * x[i];
    powers.push(sum / block);
  }
  const lufs = (power: number) => -0.691 + 10 * Math.log10(power);
  const mean = (values: readonly number[]) => values.reduce((a, b) => a + b, 0) / values.length;
  const audible = powers.filter((p) => lufs(p) > -70);
  const gate = lufs(mean(audible)) - 10;
  return lufs(mean(audible.filter((p) => lufs(p) > gate)));
}

/** A look-ahead limiter: the gain is already down when the peak arrives, then recovers over `release`. */
export function limit(clip: Clip, ceiling: number, lookahead = 0.004, release = 0.09): void {
  const ahead = Math.round(lookahead * RATE);
  const n = clip.left.length;
  const needed = new Float32Array(n + ahead).fill(1);
  for (let i = 0; i < n; i++) {
    const v = Math.max(Math.abs(clip.left[i]), Math.abs(clip.right[i]));
    if (v > ceiling) needed[i] = ceiling / v;
  }
  // The lowest gain needed within the look-ahead window, then a moving average of the same length to round the corners.
  const window: number[] = [];
  const held = new Float32Array(n + ahead);
  const recover = Math.exp(-1 / (release * RATE));
  let gain = 1;
  for (let i = n + ahead - 1; i >= 0; i--) {
    while (window.length > 0 && needed[window[window.length - 1]] >= needed[i]) window.pop();
    window.push(i);
    if (window[0] >= i + ahead) window.shift();
    held[i] = needed[window[0]];
  }
  for (let i = 0; i < held.length; i++) {
    gain = Math.min(held[i], 1 - (1 - gain) * recover);
    held[i] = gain;
  }
  let sum = ahead * held[0];
  const history = new Float32Array(ahead).fill(held[0]);
  for (let i = 0; i < n; i++) {
    sum += held[i] - history[i % ahead];
    history[i % ahead] = held[i];
    clip.left[i] *= sum / ahead;
    clip.right[i] *= sum / ahead;
  }
}
