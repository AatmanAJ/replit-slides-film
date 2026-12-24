/**
 * The band. Every instrument is a handful of short recordings in `audio/instruments/<name>/`: hardware synthesisers
 * and drum machines sampled note by note, violins and percussion from an orchestral library, all CC0 (see
 * audio/CREDITS.md). They are trimmed to the attack, tuned and matched in level, so a file is its note.
 */

/** Where an instrument goes on the mixing desk. */
export type Group = "drums" | "bass" | "chords" | "lead" | "air";

export interface Instrument {
  readonly group: Group;
  /** The instrument whose recordings it borrows, when it has none of its own. */
  readonly from?: InstrumentName;
  /** The recorded notes, one file each. A note in between is played from the nearest one. */
  readonly notes?: readonly string[];
  /** Or, for an instrument without pitch, how many recorded strokes there are. They are used in turn. */
  readonly strokes?: number;
  /** dB. With these, a part at level 0 sits where it should in the band. */
  readonly level: number;
  readonly pan?: number;
  readonly highpass?: number;
  readonly lowpass?: number;
  /** A dip or lift in the recording: Hz and dB. */
  readonly tone?: readonly [hz: number, db: number];
  /** Seconds a note takes to come in, when the recording's own attack is too hard. */
  readonly attack?: number;
  /** The same for a note that follows straight on another, as if under one bow. */
  readonly slur?: number;
  /** Seconds a note takes to fade once its written length is over. */
  readonly release?: number;
  /** How much of its last sixteenth a note sounds, 0 to 1, for a line that should stay short. */
  readonly gate?: number;
  /** Two players, left and right: one this many cents flat, one as many sharp and a moment late. */
  readonly spread?: number;
  /** What falls on the beat: the first transient (default) or the loudest moment, for a stroke that swells. */
  readonly align?: "attack" | "swell";
  /** Seconds it plays behind the beat. */
  readonly late?: number;
  /** Semitones below the note that a phrase starts, sliding up into it over about so many seconds. */
  readonly scoop?: readonly [semitones: number, seconds: number];
  /** Semitones it has climbed above the note by its end, most of them in about the last so many seconds. */
  readonly climb?: readonly [semitones: number, seconds: number];
  /** dB a long note opens up by towards its middle, and falls away again, like a bow leaning in. */
  readonly hairpin?: number;
  /** The hand trembling on the string: how far, how fast, and how long into the note it starts. */
  readonly vibrato?: { readonly cents: number; readonly hertz: number; readonly after: number };
}

export type InstrumentName =
  | "bass" | "edge" | "pluck" | "voice" | "keys" | "poly" | "pad" | "ensemble" | "violins" | "solo" | "slide" | "rise"
  | "kick" | "clap" | "slap" | "snare" | "hat" | "hihat" | "tick" | "shaker" | "wood" | "tom" | "cymbal";

const BASS = ["d1", "e1", "gb1", "a1", "c2", "eb2", "gb2", "a2", "c3"];
const KEYS = ["a2", "d3", "g3", "c4", "f4", "bb4", "eb5", "ab5"];
const ENSEMBLE = ["g3", "c4", "f4", "bb4", "d5", "g5", "b5"];
const VIOLINS = ["g3", "b3", "d4", "gb4", "a4", "c5", "e5", "g5", "b5", "d6"];

export const INSTRUMENTS: Readonly<Record<InstrumentName, Instrument>> = {
  bass: { group: "bass", notes: BASS, level: 0, lowpass: 560, tone: [100, 2.5], release: 0.07 },
  /** The top of the same bass, out to the sides, while the bottom stays in the middle. */
  edge: { group: "bass", from: "bass", notes: BASS, level: -6, highpass: 130, lowpass: 1500, gate: 0.8, release: 0.05, spread: 9 },
  pluck: { group: "chords", notes: ["e3", "a3", "d4", "g4", "c5", "e5", "a5", "d6", "g6"], level: -12, release: 0.12, spread: 6 },
  /** A singer's clipped "ah", an octave up like a tape played too fast. */
  voice: { group: "chords", notes: ["a4", "c5", "d5", "e5"], level: -1.5, highpass: 350, lowpass: 6500, tone: [1350, -14], attack: 0.003, gate: 1.15, release: 0.04, spread: 5, scoop: [0.3, 0.03] },
  keys: { group: "chords", notes: KEYS, level: -14, highpass: 180, gate: 0.7, release: 0.1, spread: 7 },
  /** The same synthesiser with a slower hand and a wider detune, leaning up into every chord. */
  poly: { group: "chords", from: "keys", notes: KEYS, level: -14, highpass: 180, tone: [2700, -3], attack: 0.055, release: 0.2, spread: 12, scoop: [0.25, 0.09] },
  pad: { group: "chords", notes: ["a2", "d3", "g3", "c4", "f4", "bb4", "eb5"], level: -16, highpass: 180, attack: 0.08, release: 0.5, spread: 8, late: 0.02 },
  ensemble: { group: "lead", notes: ENSEMBLE, level: -12, highpass: 250, attack: 0.09, release: 0.15, spread: 9, late: 0.035 },
  violins: { group: "lead", notes: VIOLINS, level: -9, highpass: 250, tone: [2300, -2], slur: 0.05, release: 0.13, spread: 6, scoop: [0.6, 0.035], late: 0.02 },
  /** One player in front of the section, who sings. */
  solo: { group: "lead", notes: ["g4", "a4", "c5", "e5", "g5", "a5", "c6"], level: -9, highpass: 300, tone: [2800, -3.5], attack: 0.02, slur: 0.05, release: 0.16, scoop: [0.8, 0.04], hairpin: 5, vibrato: { cents: 16, hertz: 5.6, after: 0.25 } },
  /** One note pulled up over most of an octave: the squeak before a new round. */
  slide: { group: "lead", from: "ensemble", notes: ENSEMBLE, level: -13, highpass: 500, tone: [2300, -3], attack: 0.05, gate: 0.2, release: 0.08, spread: 5, scoop: [9, 0.07] },
  /** The section swelling out of nothing, leaning sharp as it gets there. */
  rise: { group: "lead", from: "violins", notes: VIOLINS, level: -9, highpass: 250, tone: [3500, -6], attack: 2, release: 0.03, climb: [2, 0.1] },
  kick: { group: "drums", strokes: 1, level: -2, tone: [120, -5] },
  clap: { group: "drums", strokes: 1, level: -9, spread: 0 },
  /** A bare palm, left and then right: the crack in front of the clap. */
  slap: { group: "drums", strokes: 1, level: -9, spread: 0 },
  snare: { group: "drums", strokes: 1, level: -13 },
  hat: { group: "drums", strokes: 1, level: -15, pan: 0.12, highpass: 4500 },
  hihat: { group: "drums", strokes: 2, level: -19, pan: 0.35, tone: [5500, -2] },
  tick: { group: "drums", strokes: 1, level: -24, pan: -0.7 },
  shaker: { group: "drums", strokes: 4, level: -23, pan: 0.75 },
  wood: { group: "drums", strokes: 3, level: -24, pan: -0.2 },
  tom: { group: "drums", strokes: 1, level: -8 },
  /** The strokes of a cymbal are different swells, so parts ask for one by name: see `cymbal` in score.ts. */
  cymbal: { group: "air", strokes: 4, level: -14, highpass: 300, align: "swell" },
};
