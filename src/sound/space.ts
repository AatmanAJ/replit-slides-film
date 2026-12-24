/** Puts a clip into a room that was recorded: every sample sets off the room's own echo (convolution by FFT). */
import { channels, silence, type Clip } from "./clip.ts";

/** In-place radix-2 FFT. `inverse` runs it backwards, without the division by the length. */
function fft(re: Float64Array, im: Float64Array, inverse = false): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let size = 2; size <= n; size *= 2) {
    const angle = ((inverse ? 2 : -2) * Math.PI) / size;
    const half = size / 2;
    for (let k = 0; k < half; k++) {
      const c = Math.cos(angle * k);
      const s = Math.sin(angle * k);
      for (let a = k; a < n; a += size) {
        const b = a + half;
        const x = re[b] * c - im[b] * s;
        const y = re[b] * s + im[b] * c;
        re[b] = re[a] - x;
        im[b] = im[a] - y;
        re[a] += x;
        im[a] += y;
      }
    }
  }
}

/** The clip as heard in `room` (an impulse response), without the clip itself. The tail is cut at the clip's end. */
export function reverberate(clip: Clip, room: Clip): Clip {
  const wet = silence(clip.left.length);
  const size = 2 ** Math.ceil(Math.log2(room.left.length * 2));
  const block = size - room.left.length;
  for (const [c, response] of channels(room).entries()) {
    const [x, y] = [channels(clip)[c], channels(wet)[c]];
    const [hr, hi] = [new Float64Array(size), new Float64Array(size)];
    hr.set(response);
    fft(hr, hi);
    for (let start = 0; start < x.length; start += block) {
      const [re, im] = [new Float64Array(size), new Float64Array(size)];
      re.set(x.subarray(start, start + block));
      fft(re, im);
      for (let i = 0; i < size; i++) [re[i], im[i]] = [re[i] * hr[i] - im[i] * hi[i], re[i] * hi[i] + im[i] * hr[i]];
      fft(re, im, true);
      const last = Math.min(size, x.length - start);
      for (let i = 0; i < last; i++) y[start + i] += re[i] / size;
    }
  }
  return wet;
}
