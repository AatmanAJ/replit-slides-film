import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { FPS, FRAMES } from "../film.ts";
import { decibels, decode, excerpt, FILM_SAMPLES, RATE, sampleAt, silence, writeWav, type Clip } from "./clip.ts";
import { attack, limit, loudness, peak, pump, repitch, sweep } from "./dsp.ts";
import { EFFECTS } from "./effects.ts";
import { INSTRUMENTS } from "./instruments.ts";
import { RECORDINGS } from "./recordings.ts";
import { midi, read } from "./sampler.ts";
import { BEAT, FIRST_DOWNBEAT, SCORE, STEPS_PER_BEAT } from "./score.ts";
import { reverberate } from "./space.ts";

const tone = (hz: number, amplitude: number, seconds: number): Clip => {
  const clip = silence(seconds * RATE);
  for (let i = 0; i < clip.left.length; i++) {
    clip.left[i] = clip.right[i] = amplitude * Math.sin((2 * Math.PI * hz * i) / RATE);
  }
  return clip;
};

test("the soundtrack is as long as the picture, and never drifts from it", () => {
  assert.equal(FILM_SAMPLES, 3_872_669);
  for (const frame of [0, 1, 999, FRAMES - 1]) {
    assert.ok(Math.abs(sampleAt(frame) / RATE - frame / FPS) <= 0.5 / RATE, `frame ${frame}`);
  }
});

test("a clip survives being written and read back", () => {
  const folder = mkdtempSync(join(tmpdir(), "replit-slides-film-"));
  try {
    const clip = tone(440, 0.5, 0.1);
    clip.right.fill(-1);
    writeWav(join(folder, "tone.wav"), clip);
    const back = decode(join(folder, "tone.wav"));
    assert.equal(back.left.length, clip.left.length);
    for (let i = 0; i < clip.left.length; i++) {
      assert.ok(Math.abs(back.left[i] - clip.left[i]) < 1e-6 && Math.abs(back.right[i] - clip.right[i]) < 1e-6, `sample ${i}`);
    }
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test("the loudness meter reads the BS.1770 reference tone", () => {
  assert.ok(Math.abs(loudness(tone(997, decibels(-20), 3)) - -20) < 0.1);
});

test("the limiter holds its ceiling", () => {
  const clip = tone(220, 1.6, 1);
  limit(clip, decibels(-2));
  assert.ok(peak(clip) <= decibels(-2) * 1.0001);
});

test("repitching up an octave halves the length", () => {
  assert.ok(Math.abs(repitch(tone(440, 0.5, 1), 12).left.length - RATE / 2) <= 3);
});

test("the attack is the transient, not the start of the file", () => {
  const clip = silence(RATE);
  clip.right[1200] = 0.5;
  assert.equal(attack(clip), 1200);
});

test("the pump ducks after the kick and is gone when it has recovered", () => {
  const clip = silence(RATE);
  clip.left.fill(1);
  pump(clip, [24_000], 12, 0.2);
  assert.equal(clip.left[24_000], 1);
  assert.ok(Math.min(...clip.left) < decibels(-9));
  assert.equal(clip.left[24_000 + 0.2 * RATE], 1);
});

test("a closed filter holds back the treble, an open one lets it through", () => {
  const clip = tone(4000, 0.5, 2);
  sweep(clip, [[0, 300], [0.9, 300], [1, 18_000]]);
  assert.ok(peak(excerpt(clip, 0.2 * RATE, 0.8 * RATE)) < 0.01);
  assert.ok(peak(excerpt(clip, 1.5 * RATE, 2 * RATE)) > 0.49);
});

test("a click in a room gives back the room", () => {
  const click = silence(RATE);
  click.left[100] = 1;
  const room = tone(300, 0.5, 0.05);
  const wet = reverberate(click, room);
  for (const i of [0, 7, 1234]) assert.ok(Math.abs(wet.left[100 + i] - room.left[i]) < 1e-5, `sample ${i}`);
  assert.equal(wet.right[100], 0);
});

test("every cue is inside the film and points at a file in the repository", () => {
  for (const { sound, frame } of EFFECTS) assert.ok(frame >= 0 && frame < FRAMES, `${sound} at ${frame}`);
  for (const { file } of Object.values(RECORDINGS)) assert.ok(existsSync(`audio/effects/${file}`), file);
});

test("the notation reads the way score.ts describes it", () => {
  assert.equal(midi("bb1"), 34);
  assert.equal(midi("a4"), 69);
  assert.throws(() => midi("h2"));
  assert.deepEqual(read({ instrument: "keys", line: "d4 = e4 . g2+d3" }), [
    { step: 0, steps: 2, pitch: 62, slurred: false, accent: 0 },
    { step: 2, steps: 1, pitch: 64, slurred: true, accent: 0 },
    { step: 4, steps: 1, pitch: 43, slurred: false, accent: 0 },
    { step: 4, steps: 1, pitch: 50, slurred: false, accent: 0 },
  ]);
  assert.deepEqual(read({ instrument: "kick", line: "X..x o" }).map(({ step, accent }) => [step, accent]), [[0, 3], [3, 0], [4, -6]]);
  assert.deepEqual(read({ instrument: "cymbal", line: ". 3" }), [{ step: 1, steps: 1, accent: 0, stroke: 3 }]);
});

test("every instrument's recordings are in the repository", () => {
  for (const [name, { notes, strokes = 0, from = name }] of Object.entries(INSTRUMENTS)) {
    const files = notes ?? Array.from({ length: strokes }, (_, i) => String(i + 1));
    assert.ok(files.length > 0, name);
    for (const file of files) assert.ok(existsSync(`audio/instruments/${from}/${file}.ogg`), `${name}: ${from}/${file}`);
  }
});

test("every part starts inside the film and stays close to a recorded note", () => {
  for (const { instrument, beat, line } of SCORE) {
    const roots = INSTRUMENTS[instrument].notes?.map(midi);
    const events = read({ instrument, line });
    assert.ok(events.length > 0, `${instrument} at beat ${beat} plays nothing`);
    assert.ok(FIRST_DOWNBEAT + beat * BEAT < FRAMES / FPS, `${instrument} at beat ${beat}`);
    for (const { step, pitch } of events) {
      const at = beat + step / STEPS_PER_BEAT;
      if (pitch === undefined || !roots) continue;
      const shift = Math.min(...roots.map((root) => Math.abs(root - pitch)));
      assert.ok(shift <= 4, `${instrument} at beat ${at} is ${shift} semitones from the nearest recording`);
    }
  }
});
