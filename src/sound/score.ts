/**
 * The score, written out: bars of 4/4 in A minor at 90 BPM, so a beat is a shade under 20 frames. Beat 0 falls at
 * 0.976 s; beat 12 is the first full downbeat, where "Replit" writes itself on, and beat 76 the return of the drums.
 *
 * A line is a row of sixteenths. For an instrument with notes they are separated by spaces:
 *
 *   bb1       a note            .    nothing (a held note stops here)
 *   =         hold it on        g2+d3  a chord
 *
 * For one without, each character is a step: X loud, x normal, o soft, a digit that recorded stroke, anything else but
 * a space nothing.
 */
import type { Line } from "./dsp.ts";
import type { InstrumentName } from "./instruments.ts";

export const FIRST_DOWNBEAT = 0.976;
export const BEAT = 60 / 90;
export const STEPS_PER_BEAT = 4;

export interface Echo {
  /** Beats between repeats, how many, and how much each one loses in dB. */
  readonly every: number;
  readonly times: number;
  readonly fall: number;
  /** How far the repeats swing from side to side, 0 to 1. */
  readonly swing?: number;
}

export interface Part {
  readonly instrument: InstrumentName;
  /** Beats counted from beat 0. */
  readonly beat: number;
  readonly line: string;
  readonly level: number;
  readonly echo?: Echo;
}

/** `line` may be a list of bars or phrases, played one after the other. */
const play = (instrument: InstrumentName, beat: number, line: string | readonly string[], level = 0, echo?: Echo): Part =>
  ({ instrument, beat, line: [line].flat().join(" "), level, echo });

/** So many bars, going through `lines` and starting again. */
const loop = (bars: number, ...lines: readonly string[]): readonly string[] =>
  Array.from({ length: bars }, (_, bar) => lines[bar % lines.length]);

/** A chord held for so many beats. */
const hold = (chord: string, beats = 4): string => `${chord}${" =".repeat(beats * STEPS_PER_BEAT - 1)}`;

/** Two answers from the other side of the room. */
const CALL_ECHO: Echo = { every: 0.75, times: 2, fall: 8, swing: 1 };
const TIGHT_ECHO: Echo = { every: 0.75, times: 2, fall: 8, swing: 0.6 };
const LONG_ECHO: Echo = { every: 0.75, times: 5, fall: 4.5, swing: 1 };

/** The bass, and its upper half spread to the sides. */
const bass = (beat: number, line: string | readonly string[], level = 0): Part[] => [
  play("bass", beat, line, level),
  play("edge", beat, line, level),
];

/** A bass bar leaves every beat to the kick and answers it three times, with one hop to the octave and a way out. */
const pulse = (root: string, octave: string, [a, b, c]: readonly [string, string, string]): string =>
  `. ${root} ${root} ${root} . ${root} ${root} ${octave} . ${root} ${root} ${root} . ${a} ${b} ${c}`;
const BASS = [pulse("a1", "a2", ["a1", "g1", "a1"]), pulse("a1", "a2", ["c2", "d2", "e2"])];
const BASS_INTRO = ". a1 a1 a2 . a1 a1 a2 . a1 a1 a2 . a1 a1 a2";
const BASS_PEDAL = [pulse("a1", "a2", ["a1", "a1", "a1"]), pulse("a1", "a2", ["e2", "g2", "a2"])];
const BASS_FALL = [
  pulse("f1", "f2", ["f1", "f1", "f1"]),
  pulse("e1", "e2", ["e1", "e1", "e1"]),
  pulse("d1", "d2", ["d1", "d1", "d1"]),
];
const BASS_LIFT = [
  pulse("f1", "f2", ["f1", "f1", "gb1"]),
  pulse("g1", "g2", ["g1", "g1", "f1"]),
  pulse("e1", "e2", ["e1", "g1", "ab1"]),
  pulse("a1", "a2", ["a1", "g1", "e1"]),
];

const KICK = "x...x...x...x...";
const KICK_PUSH = "x...x...x...x..o";
const CLAP = "....x.......x...";
const HAT = "..x...x...x...x.";
const HIHAT = "o.ooo.ooo.ooo.oo";
const TICK = ".x.x.x.x.x.x.x.x";
const SHAKER = "oxoXoxoXoxoXoxoX";
const WOOD = "...x..x....x..x.";
const WOOD_REPLY = "...x..x...x..x.x";

/** The kit, `bars` long. */
const kit = (beat: number, bars: number, level = 0): Part[] => [
  play("kick", beat, loop(bars, KICK, KICK, KICK, KICK_PUSH), level),
  play("clap", beat, loop(bars, CLAP), level),
  play("slap", beat, loop(bars, CLAP), level),
  play("snare", beat, loop(bars, CLAP), level),
  play("hat", beat, loop(bars, HAT), level),
  play("hihat", beat, loop(bars, HIHAT), level),
  play("wood", beat, loop(bars, WOOD, WOOD_REPLY), level),
];
const sixteenths = (beat: number, bars: number, level = 0): Part[] => [
  play("tick", beat, loop(bars, TICK), level),
  play("shaker", beat, loop(bars, SHAKER), level),
];

// A question over two bars, and three ways to answer it. Each call comes a sixteenth after the clap.
const CALL = ". . . . . e5 . . . . . . . g5 e5 .";
const CALL_LATE = ". . . . . . . . e5 . . . . g5 e5 .";
const REPLY = ". . . . . d5 . . . . . . . . . .";
const REPLY_HIGH = ". . . . . g5 . . . . . . . e5 . .";
const REPLY_LAST = ". . . . . d5 . . . . . . . a4 c5 d5";

// Threes against the four of the drums.
const WEAVE = "a4 . . e4 . . g4 . . a4 . . c5 . a4 .";
const WEAVE_D = "a4 . . gb4 . . e4 . . a4 . . d5 . a4 .";
const WEAVE_F = "a4 . . f4 . . e4 . . a4 . . c5 . a4 .";
const WEAVE_G = "b4 . . g4 . . e4 . . b4 . . d5 . b4 .";
const WEAVE_E = "b4 . . g4 . . e4 . . b4 . . e5 . d5 .";

const A_MINOR = "a3+c4+e4+g4";
const D_NINE = "a3+c4+e4+gb4";
const F_MAJOR = "a3+c4+e4+f4";
const G_SIX = "b3+d4+e4+g4";
const E_MINOR = "g3+b3+d4+e4";
const D_MINOR = "a3+c4+d4+f4";
const E_OPEN = "a3+b3+d4+e4";
const E_SEVEN = "ab3+b3+d4+e4";
/** One beat of the opening: a chord chopped into sixteenths, idling like an engine. */
const ENGINE = "a3+e4 a3+e4+g4 a3+e4 a3+e4+g4";
/** A chord that breathes: a beat of it, half a beat of nothing, and again. */
const breathe = (chord: string): string => `${chord} = = = . . ${chord} = = = . . ${chord} = . .`;
/** A chord as two pushes, off the beat, for the hands. */
const push = (chord: string): string => `. . . ${chord} = . . . . . ${chord} = = . . .`;

// The tune of the lift, eight bars: the first four ask, the second four climb over them. Every phrase breathes.
const TUNE = [
  "e5 = = = = g5 = . a5 = = = = . . .",
  "g5 = = = = e5 = = . . d5 = = . . .",
  "b4 = = = d5 = e5 = = = = = g5 = = .",
  ". . e5 = = = = . c5 = d5 = e5 = . .",
];
const TUNE_HIGH = [
  "a5 = = = = g5 = . c6 = = = = . . .",
  "b5 = = = = a5 = = . . g5 = = . . .",
  "e5 = = = g5 = b5 = = . . . . g5 = =",
  ". . a5 = = = = . e5 = g5 = a5 = . .",
];
// Its last answer, over the name.
const TUNE_LAST = ["a5 = = = = g5 = . e5 = = = = = . .", "g5 = = = = = . . . . . . . . . ."];
// Under it one long note a bar, a third or a sixth below, that breathes with it.
const under = (note: string): string => `${hold(note, 3.25)} . . .`;
const UNDER = ["c5", "b4", "g4", "a4"].map(under);
const UNDER_HIGH = [under("f5"), under("d5"), `${hold("e5", 2.25)} . . . . . . .`, under("c5")];

/** The recorded strokes of the cymbal: two swells, a crash, and a crash played backwards. */
const CYMBAL = { long: 1, quick: 2, crash: 3, reverse: 4 } as const;
/** A cymbal whose loudest moment falls on `beat`. */
const cymbal = (kind: keyof typeof CYMBAL, beat: number, level = 0): Part => play("cymbal", beat, String(CYMBAL[kind]), level);

export const SCORE: readonly Part[] = [
  // 0 s: the whole groove, but from behind a closed door that slowly opens (see OPENING).
  play("kick", -1, ["x...", ...loop(2, KICK), "x...x..."], -19),
  ...bass(-1, [". a1 a1 a2", ...loop(2, BASS_INTRO), BASS_INTRO], -11),
  play("keys", -1, [ENGINE, ...loop(8, ENGINE), ENGINE], 3),
  play("hihat", 0, loop(2, HIHAT), 0),
  play("shaker", 0, [...loop(2, SHAKER), "oxoXoxoX"], 2),
  play("pluck", 0, [WEAVE, WEAVE, "a4 . . e4 . . g4 ."], 6, TIGHT_ECHO),
  play("pad", 0, hold("a3+e4+g4", 9), -2),
  cymbal("long", 9.6, 0),
  // 7.5 s: everything stops for the mark. One clipped chord, a pickup, and in.
  play("keys", 11, `${A_MINOR} . . .`, -4),
  play("voice", 11, "e5+a4 . . .", 0),
  ...bass(11, "a2 = . e2", 3),
  cymbal("quick", 11.95, -6),

  // 9 s: eight bars of groove. The calls come first, the weave joins after four.
  cymbal("crash", 12, -4),
  ...kit(12, 8),
  ...sixteenths(28, 4),
  ...bass(12, loop(8, ...BASS)),
  play("keys", 12, loop(4, push(A_MINOR)), -6),
  play("voice", 12, [CALL, REPLY, CALL, REPLY_HIGH, CALL, REPLY, CALL, REPLY_LAST], 0, CALL_ECHO),
  play("pluck", 28, loop(4, WEAVE), -4, TIGHT_ECHO),
  play("keys", 28, loop(4, push(A_MINOR)), -2),
  play("tom", 42.75, "x.X.", 7),

  // 30.3 s: four bars over the same low A while the chords open up above it.
  ...kit(44, 4),
  ...sixteenths(44, 4),
  ...bass(44, loop(4, ...BASS_PEDAL)),
  play("pad", 44, [hold(A_MINOR), hold(D_NINE), hold(F_MAJOR), hold(G_SIX)], -3),
  play("poly", 44, [A_MINOR, D_NINE, F_MAJOR, G_SIX].map(breathe), 2),
  play("poly", 44, [push("e4+g4+c5"), push("e4+gb4+c5"), push("e4+a4+c5"), push("e4+g4+b4")], 3, TIGHT_ECHO),
  play("pluck", 44, [WEAVE, WEAVE_D, WEAVE_F, WEAVE_G], -4, TIGHT_ECHO),
  play("voice", 44, [CALL_LATE, REPLY, CALL, REPLY_HIGH], -6, CALL_ECHO),

  // 41 s: the bass starts to walk down and the kit thins out bar by bar, to a last clap and a few ticks.
  play("kick", 60, loop(2, KICK), -2),
  play("clap", 60, loop(3, CLAP), -3),
  play("slap", 60, loop(3, CLAP), -3),
  play("clap", 72, "....x...", -7),
  play("slap", 72, "....x...", -9),
  play("hat", 60, loop(2, HAT), -3),
  play("hihat", 60, loop(3, HIHAT), -3),
  play("wood", 60, loop(3, WOOD, WOOD_REPLY)),
  play("shaker", 60, loop(3, SHAKER)),
  play("shaker", 72, "xoxoxoxoxo.o", 2),
  play("tick", 72, "x.x.x.x.x.o.", 1),
  play("kick", 68, "x.......x.......", -7),
  ...bass(60, BASS_FALL.slice(0, 2), -4),
  ...bass(68, BASS_FALL[2], -8),
  ...bass(72, ". e1 e1 e1", -11),
  play("pad", 60, [hold(F_MAJOR), hold(E_MINOR), hold(D_MINOR), hold(E_OPEN, 2), hold(E_SEVEN, 1.5)], 2.5),
  play("pluck", 60, [WEAVE_F, WEAVE_E, "a4 . . f4 . . d4 . . a4 . . c5 . a4 .", "b4 . . . . . e4 . ."], 0, LONG_ECHO),
  // One swell into the lift: the violins lean in, an octave of them joins, and a cymbal is played backwards.
  play("violins", 68, hold("a4"), -8),
  play("rise", 71.9, hold("e4+b4"), -2),
  play("rise", 74.4, hold("e5+b5", 1.5), 1),
  cymbal("reverse", 75.88, -4),

  // 51.6 s: the drums come back with the tune on top.
  cymbal("crash", 76, 0),
  ...kit(76, 8, 0.5),
  ...sixteenths(76, 8, 2),
  ...bass(76, loop(8, ...BASS_LIFT)),
  play("pad", 76, loop(8, hold(F_MAJOR), hold(G_SIX), hold(E_MINOR), hold(A_MINOR)), -4),
  play("pluck", 76, loop(8, WEAVE_F, WEAVE_G, WEAVE_E, WEAVE), -3, TIGHT_ECHO),
  play("solo", 76, [...TUNE, ...TUNE_HIGH], 1),
  play("violins", 76, [...TUNE, ...TUNE_HIGH], -7),
  play("ensemble", 76, [...UNDER, ...UNDER_HIGH], -10),
  play("slide", 91.25, "d6 =", 0, TIGHT_ECHO),
  cymbal("crash", 92, -3),
  play("slide", 107.25, "d6 =", 0, TIGHT_ECHO),

  // 73 s: once more round, and the faders come down under the name.
  ...kit(108, 3, 0.5),
  ...sixteenths(108, 2, 2),
  ...sixteenths(116, 1, 7),
  ...bass(108, [BASS_LIFT[0], BASS_LIFT[1]], 1.5),
  ...bass(116, BASS_LIFT[3], -1),
  play("pad", 108, [hold(F_MAJOR), hold(G_SIX)], -2),
  play("pad", 116, hold(A_MINOR), -5),
  play("keys", 108, [push("e4+a4+c5"), push("e4+g4+b4"), push("e4+g4+c5")], -2),
  play("pluck", 108, [WEAVE_F, WEAVE_G], -3, TIGHT_ECHO),
  play("pluck", 116, WEAVE, 2, TIGHT_ECHO),
  play("solo", 108, TUNE_LAST, 0),
  play("violins", 108, [...TUNE_LAST, hold("a5")], -5),
  play("ensemble", 108, [hold("c5"), hold("b4"), hold("a4")], -8),
];

/** The door opening on the first bars: the cut-off of a low-pass filter, as [film second, Hz]. */
export const OPENING: Line = [[0, 700], [1, 1200], [3.5, 2000], [6.3, 4200], [7.5, 8000], [8.2, 8000], [8.95, 18000]];

/** The hand on the fader, as [film second, dB]. The first bars creep in, the last ones bow out under the name. */
export const FADER: Line = [
  [0, -26], [0.8, -9], [3.5, -6], [7.4, -5], [7.54, -40], [8.2, -40], [8.3, 0], [78, 0], [79, -7], [80, -12.5], [80.5, -25], [80.68, -60],
];
