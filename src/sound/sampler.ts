/** Plays the score: finds the recording for each note, tunes it, shapes it and lays it on the beat. */
import { seeded } from "../engine/random.ts";
import { decibels, decode, excerpt, FILM_SAMPLES, RATE, silence, type Clip } from "./clip.ts";
import { attack, bell, fade, highpass, lowpass, mix, repitch, ride, swell, type Bend } from "./dsp.ts";
import { INSTRUMENTS, type Group, type Instrument, type InstrumentName } from "./instruments.ts";
import { BEAT, FIRST_DOWNBEAT, SCORE, STEPS_PER_BEAT, type Part } from "./score.ts";

/** One note or stroke of a line, before it is given a sound. */
export interface Event {
  /** Sixteenths from the start of the line, and how many it lasts. */
  readonly step: number;
  readonly steps: number;
  /** MIDI number; strokes have none. */
  readonly pitch?: number;
  /** True for a note that follows straight on another. */
  readonly slurred?: boolean;
  /** The recorded stroke to use, when the line names one. */
  readonly stroke?: number;
  /** dB against the rest of the line. */
  readonly accent: number;
}

/** What the desk gets: a film-length clip for every group, and the sample of every kick. */
export interface Performance {
  readonly groups: Readonly<Record<Group, Clip>>;
  readonly kicks: readonly number[];
}

const STEP = BEAT / STEPS_PER_BEAT;
const ACCENTS: Readonly<Record<string, number>> = { X: 3, x: 0, o: -6 };
const SEMITONES: Readonly<Record<string, number>> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const NOTE = /^([a-g])(b?)(\d)$/;

/** "bb1" is 34, "a4" is 69. */
export function midi(note: string): number {
  const [, letter, flat, octave] = NOTE.exec(note) ?? [];
  if (!letter) throw new Error(`"${note}" is not a note`);
  return 12 * (Number(octave) + 1) + SEMITONES[letter] - flat.length;
}

/** Reads a line in the notation of score.ts. */
export function read({ instrument, line }: Pick<Part, "instrument" | "line">): Event[] {
  if (INSTRUMENTS[instrument].strokes) {
    return [...line.replace(/\s/g, "")].flatMap((mark, step) => {
      if (/\d/.test(mark)) return [{ step, steps: 1, accent: 0, stroke: Number(mark) }];
      return mark in ACCENTS ? [{ step, steps: 1, accent: ACCENTS[mark] }] : [];
    });
  }
  const cells = line.trim().split(/\s+/);
  return cells.flatMap((cell, step) => {
    if (cell === "." || cell === "=") return [];
    let steps = 1;
    while (cells[step + steps] === "=") steps++;
    const slurred = step > 0 && cells[step - 1] !== ".";
    return cell.split("+").map((note) => ({ step, steps, pitch: midi(note), slurred, accent: 0 }));
  });
}

/** Nobody plays like a machine: each note strays by up to this much. The kick is the clock and does not. */
const LOOSE = { seconds: 0.003, db: 0.8 };
/** How late the second of two players comes in, in seconds. */
const SECOND_PLAYER = 0.012;

/** How wide an instrument's `tone` reaches: about an octave and a half. */
const TONE_Q = 1;

const recordings = new Map<string, Clip>();

/** One file of an instrument, through its filters. */
function recording(name: InstrumentName, file: string): Clip {
  const key = `${name}/${file}`;
  let clip = recordings.get(key);
  if (!clip) {
    const { from = name, lowpass: top, highpass: bottom, tone } = INSTRUMENTS[name];
    clip = decode(`audio/instruments/${from}/${file}.ogg`);
    if (top) lowpass(clip, top);
    if (bottom) highpass(clip, bottom);
    if (tone) bell(clip, ...tone, TONE_Q);
    recordings.set(key, clip);
  }
  return clip;
}

const nearest = (notes: readonly string[], pitch: number): string =>
  notes.reduce((best, note) => (Math.abs(midi(note) - pitch) < Math.abs(midi(best) - pitch) ? note : best));

/** A note must last this many sixteenths before the bow leans into it. */
const LONG_NOTE = 4;
/** Seconds a vibrato takes to open up once it has begun. */
const VIBRATO_OPENS = 0.2;

/** How the pitch of a note of `seconds` moves: up into it, around it, and away at the end. */
function bend({ scoop, vibrato, climb }: Instrument, seconds: number, slurred = false): Bend | undefined {
  const into = slurred ? undefined : scoop;
  if (!into && !vibrato && !climb) return undefined;
  return (t) => {
    let semitones = 0;
    if (into) semitones -= into[0] * Math.exp(-t / into[1]);
    if (climb) semitones += climb[0] * Math.exp((Math.min(t, seconds) - seconds) / climb[1]);
    if (vibrato) {
      const { cents, hertz, after } = vibrato;
      const depth = Math.min(1, Math.max(0, (t - after) / VIBRATO_OPENS));
      semitones += (depth * cents * Math.sin(2 * Math.PI * hertz * (t - after))) / 100;
    }
    return semitones;
  };
}

/** The sound of one event at its written length, `cents` out of tune. A stroke rings as long as it likes. */
function sound(name: InstrumentName, event: Event, turn: number, cents: number): Clip {
  const instrument: Instrument = INSTRUMENTS[name];
  const { notes, strokes = 1, attack: into = 0, slur = into, release = 0.05, gate = 1, hairpin } = instrument;
  if (event.pitch === undefined || !notes) return recording(name, String(event.stroke ?? 1 + (turn % strokes)));
  const root = nearest(notes, event.pitch);
  const seconds = (event.steps - 1 + gate) * STEP + release;
  const clip = repitch(recording(name, root), event.pitch - midi(root) + cents / 100, bend(instrument, seconds, event.slurred));
  const note = excerpt(clip, 0, Math.min(clip.left.length, Math.round(seconds * RATE)));
  if (hairpin && event.steps >= LONG_NOTE) ride(note, [[0, -hairpin], [seconds * 0.45, 0], [seconds, -hairpin]]);
  fade(note, event.slurred ? slur : into, release);
  return note;
}

export function perform(score: readonly Part[] = SCORE): Performance {
  const random = seeded(1990);
  const stray = (most: number) => (2 * random() - 1) * most;
  const empty = (): Clip => silence(FILM_SAMPLES);
  const groups: Record<Group, Clip> = { drums: empty(), bass: empty(), chords: empty(), lead: empty(), air: empty() };
  const kicks: number[] = [];
  const turns = new Map<InstrumentName, number>();
  for (const part of score) {
    const { instrument: name, echo } = part;
    const { group, level, pan = 0, spread, late: behind = 0, align } = INSTRUMENTS[name];
    const players = spread !== undefined ? [{ cents: -spread, late: 0, side: -1 }, { cents: spread, late: SECOND_PLAYER, side: 1 }] : [{ cents: 0, late: 0, side: 0 }];
    for (const event of read(part)) {
      const turn = turns.get(name) ?? 0;
      turns.set(name, turn + 1);
      const at = FIRST_DOWNBEAT + part.beat * BEAT + event.step * STEP + behind + (name === "kick" ? 0 : stray(LOOSE.seconds));
      const gain = decibels(part.level + level + event.accent + stray(LOOSE.db));
      if (name === "kick") kicks.push(Math.round(at * RATE));
      for (const { cents, late, side } of players) {
        const clip = sound(name, event, turn, cents);
        const lead = align === "swell" ? swell(clip) : attack(clip);
        for (let repeat = 0; repeat <= (echo?.times ?? 0); repeat++) {
          const start = Math.round((at + late + repeat * (echo?.every ?? 0) * BEAT) * RATE) - lead;
          const swing = repeat === 0 ? 0 : (echo?.swing ?? 0) * (repeat % 2 === 0 ? -1 : 1);
          const loss = decibels(-repeat * (echo?.fall ?? 0));
          mix(groups[group], clip, start, gain * loss, Math.max(-1, Math.min(1, pan + side + swing)));
        }
      }
    }
  }
  return { groups, kicks };
}
