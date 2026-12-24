/** The two stems, effects and music, each rendered onto its own film-length clip. */
import { attack, bell, compress, drive, fade, highpass, lowpass, mix, peak, pump, repitch, ride, scale, sweep, swell, widen, type Bend } from "./dsp.ts";
import { decibels, decode, excerpt, FILM_SAMPLES, RATE, sampleAt, silence, type Clip } from "./clip.ts";
import { EFFECTS, type Effect } from "./effects.ts";
import type { Group } from "./instruments.ts";
import { RECORDINGS, type Recording } from "./recordings.ts";
import { perform, type Performance } from "./sampler.ts";
import { FADER, OPENING } from "./score.ts";
import { reverberate } from "./space.ts";

/** Kept before a take so its attack is never clipped. */
const PRE_ROLL = 0.004;

function take({ sound, take: index = 0, length, tone, reverse }: Effect): Clip {
  const recording: Recording = RECORDINGS[sound];
  const seconds = length ?? recording.length;
  const from = Math.max(0, recording.takes[index % recording.takes.length] - PRE_ROLL);
  const clip = decode(`audio/effects/${recording.file}`, { from, to: from + seconds + PRE_ROLL });
  if (recording.highpass) highpass(clip, recording.highpass);
  if (recording.lowpass) lowpass(clip, recording.lowpass);
  const shape = tone ?? recording.tone;
  if (shape) bell(clip, ...shape, 1);
  fade(clip, 0.002, Math.min(recording.fadeOut ?? 1, seconds / 3));
  return reverse ? { left: clip.left.reverse(), right: clip.right.reverse() } : clip;
}

/** The sample of a clip that lands on the frame: its attack, its loudest moment, or, backwards, its end. */
function landing(clip: Clip, { sound, reverse }: Effect): number {
  if (reverse) return clip.left.length;
  return (RECORDINGS[sound] as Recording).align === "swell" ? swell(clip) : attack(clip);
}

/** The slide into pitch of an effect that starts off it. */
const slide = ([semitones, seconds]: readonly [number, number]): Bend => (t) => semitones * Math.exp(-t / seconds);

export function effectsBus(): Clip {
  const bus = silence(FILM_SAMPLES);
  for (const effect of EFFECTS) {
    const { sound, frame, level, pitch = 0, from, rise, pan = 0 } = effect;
    const clip = repitch(take(effect), pitch + ((RECORDINGS[sound] as Recording).pitch ?? 0), from && slide(from));
    if (rise) ride(clip, [[0, -rise], [clip.left.length / RATE, 0]]);
    mix(bus, clip, sampleAt(frame) - landing(clip, effect), decibels(level) / peak(clip), pan);
  }
  return bus;
}

/** One channel strip of the desk. */
interface Strip {
  /** dB in the mix. */
  readonly level: number;
  /** How hard it is driven, in dB. */
  readonly drive?: number;
  /** How far it steps back under the kick, in dB, and the seconds it takes to swell back. */
  readonly pump?: readonly [db: number, seconds: number];
  /** dB sent to the hall. */
  readonly hall?: number;
  /** A dip or lift in dB around `BODY`, where a mix turns to mud. */
  readonly body?: number;
}

const DESK: Readonly<Record<Group, Strip>> = {
  drums: { level: 1, drive: 3, hall: -30 },
  bass: { level: 0.5, drive: 3, pump: [11, 0.24], body: -10 },
  chords: { level: -1, pump: [7, 0.23], hall: -15, body: -6 },
  lead: { level: -1, pump: [4, 0.23], hall: -13 },
  air: { level: 0, hall: -14 },
};
const BODY = 290;
/** The treble is pulled in from the sides, so that the claps and hats stand in the middle: Hz, dB and Q. */
const TREBLE_WIDTH = [4000, -5, 0.5] as const;
/** Seconds of the recorded hall that are used. */
const HALL_LENGTH = 1.8;

function desk({ groups, kicks }: Performance): Clip {
  const bus = silence(FILM_SAMPLES);
  const send = silence(FILM_SAMPLES);
  for (const [group, strip] of Object.entries(DESK) as [Group, Strip][]) {
    const clip = groups[group];
    if (strip.drive) drive(clip, strip.drive);
    if (strip.body) bell(clip, BODY, strip.body, 0.8);
    if (strip.pump) pump(clip, kicks, ...strip.pump);
    mix(bus, clip, 0, decibels(strip.level));
    if (strip.hall !== undefined) mix(send, clip, 0, decibels(strip.level + strip.hall));
  }
  highpass(send, 250);
  const hall = excerpt(decode("audio/space/hall.ogg"), 0, Math.round(HALL_LENGTH * RATE));
  fade(hall, 0, HALL_LENGTH / 2);
  mix(bus, reverberate(send, hall), 0);
  widen(bus, ...TREBLE_WIDTH);
  return bus;
}

/** The score, or `track` in its place: a finished piece of music that starts with the film. */
export function musicBus(track?: string): Clip {
  const bus = track ? silence(FILM_SAMPLES) : desk(perform());
  if (track) mix(bus, decode(track), 0);
  else sweep(bus, OPENING);
  ride(bus, FADER);
  compress(bus, { threshold: -12, ratio: 2, attack: 0.02, release: 0.15 });
  scale(bus, decibels(-3) / peak(bus));
  return bus;
}
