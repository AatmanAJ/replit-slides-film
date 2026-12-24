/**
 * Where every effect sits. Frames are film frames and mark the picture event the sound belongs to; the mixer puts the
 * recording's transient on that exact sample.
 */
import type { SoundName } from "./recordings.ts";

export interface Effect {
  readonly sound: SoundName;
  readonly frame: number;
  /** Peak level before mastering, in dBFS. */
  readonly level: number;
  readonly take?: number;
  /** Semitones, by varispeed. */
  readonly pitch?: number;
  /** Semitones above its pitch (or, negative, below) that it starts, and the seconds it takes to slide there. */
  readonly from?: readonly [semitones: number, seconds: number];
  /** dB it grows by from its start to its end, for a sound that lies under a whole shot. */
  readonly rise?: number;
  /** Seconds to keep, when the recording's own length is too much. */
  readonly length?: number;
  /** A dip or lift, Hz and dB, in place of the recording's own. */
  readonly tone?: readonly [hz: number, db: number];
  /** -1 left to 1 right. */
  readonly pan?: number;
  /** Play it backwards: a tail becomes a rush of air that stops on the frame. */
  readonly reverse?: boolean;
}

const hit = (sound: SoundName, frame: number, level: number, options: Partial<Effect> = {}): Effect => ({
  sound, frame, level, ...options,
});

interface Run {
  readonly level: number;
  /** Level of the last hit, when the run grows or fades. */
  readonly to?: number;
  /** Semitones of the first and last hit. */
  readonly pitch?: readonly [from: number, to: number];
  /** The take of the first hit; the ones after it follow in turn. */
  readonly take?: number;
  readonly pan?: readonly [from: number, to: number];
}

/** A run of the same material: a new take for every hit, so no two neighbours are the same recording. */
const run = (sound: SoundName, frames: readonly number[], { level, to = level, pitch = [0, 0], pan = [0, 0], take = 0 }: Run): Effect[] =>
  frames.map((frame, i) => {
    const u = frames.length > 1 ? i / (frames.length - 1) : 0;
    const between = ([a, b]: readonly [number, number]) => a + (b - a) * u;
    return { sound, frame, take: take + i, level: between([level, to]), pitch: between(pitch), pan: between(pan) };
  });

/** A headline word lands: an index card set down, and the table under it. */
const word = (frame: number, level: number, options: Partial<Effect> = {}): Effect[] => [
  hit("tok", frame, level, options),
  hit("table", frame, level - 6, options),
];

/** The mouse button goes down and, `held` frames later, up. */
const click = (frame: number, level: number, held = 3, options: Partial<Effect> = {}): Effect[] => [
  hit("press", frame, level, options),
  hit("release", frame + held, level - 9, options),
];
/** A click heard from further away: less treble. */
const FAR: Partial<Effect> = { tone: [4500, -1] };

const DECKS: readonly Effect[] = [
  // A projector carries the slides past, and picks up speed as they do.
  hit("motor", 3, -29, { rise: 8, pitch: -2, length: 1.9 }),
  hit("motor", 51, -25, { take: 1, rise: 3, length: 1.9 }),
  hit("motor", 100, -23, { take: 2, rise: 2, pitch: 2, length: 3.2 }),
  hit("page", 3, -22, { take: 3, pitch: 3, pan: 0.2 }),
  hit("knock", 23, -27, { pitch: 3, pan: 0.35 }),
  // Every new slide is a page turned.
  hit("page", 33, -20, { pan: 0.3 }),
  hit("knock", 36, -26, { take: 1, pitch: -2 }),
  hit("card", 51, -20, { pan: -0.25 }),
  hit("page", 71, -19, { take: 1, pitch: 2, pan: 0.2 }),
  hit("card", 89, -18, { take: 1, pan: -0.2 }),
  hit("page", 106, -18, { take: 2, pan: 0.25 }),
  // The first headline settles.
  ...word(109, -7, { pan: -0.2 }),
];

const INTRODUCING: readonly Effect[] = [
  hit("bloop", 138, -14, { from: [-9, 0.04] }),
  ...word(139, -9),
  ...word(166, -9, { pan: -0.15 }),
  ...word(189, -7, { pan: -0.2 }),
  hit("card", 189, -24, { take: 2, pan: 0.2 }),
  hit("cloth", 200, -24, { pitch: 7, length: 0.2 }),
  ...word(202, -6, { pan: -0.15 }),
  // The word shrinks away with a squeal that is cut off.
  hit("tape", 226, -17, { take: 2, pitch: -1, length: 0.4, reverse: true }),
];

const LOGO: readonly Effect[] = [
  hit("ratchet", 227, -18),
  hit("slam", 230, -13, { pitch: -3, length: 0.12, pan: 0.25 }),
  hit("tape", 230, -11, { take: 1, pitch: -3, length: 0.2, pan: 0.2 }),
  hit("weight", 230, -13),
  hit("pop", 246, -10, { pitch: 6 }),
  hit("drop", 247, -18, { pitch: 1 }),
  hit("press", 248, -18),
  // The mark glides left on a rush of air that ends as "Replit" writes itself on.
  hit("cloth", 268, -13, { take: 1, pitch: -5, length: 0.35, reverse: true }),
  ...run("bubble", [270, 271, 272, 274], { level: -17, to: -20, pitch: [2, 5] }),
  hit("press", 302, -25, { pan: 0.3 }),
];

const PROMPT: readonly Effect[] = [
  hit("tape", 338, -14, { pitch: -2 }),
  hit("tap", 339, -14),
  ...word(342, -9),
  hit("cloth", 374, -25, { pitch: 2 }),
  // "generate a slide deck on world finance"
  hit("space", 383, -9, { pitch: -2 }),
  ...run("key", [388, 390], { level: -10 }),
  hit("space", 391, -9, { pitch: 1 }),
  ...run("key", [398, 402], { level: -11, take: 2 }),
  hit("cloth", 424, -23, { pitch: 1 }),
  ...click(448, -6, 4),
  // Dots run off the button and across the field.
  hit("drop", 465, -19),
  hit("rattle", 468, -11, { pan: -0.25 }),
];

const FINANCE: readonly Effect[] = [
  ...run("card", [502, 505, 507], { level: -14, to: -7, pan: [-0.2, 0.2] }),
  hit("riffle", 507, -13, { take: 1, pitch: -2, length: 0.2 }),
  // One slide becomes four.
  hit("gulp", 541, -9, { take: 1, pitch: -4, from: [9, 0.09], length: 0.3 }),
  hit("dive", 542, -15, { pitch: -7 }),
  hit("thud", 572, -16),
];

const CHOOSE: readonly Effect[] = [
  hit("shutter", 575, -9, { pitch: -2 }),
  hit("thud", 575, -12, { pitch: 3 }),
  hit("cloth", 576, -18, { pitch: 4, length: 0.25 }),
  hit("key", 599, -17),
  hit("press", 603, -13),
  hit("space", 606, -11, { pitch: 1 }),
  hit("release", 610, -18),
  hit("suction", 614, -8, { pitch: -3 }),
  hit("press", 614, -14),
  hit("knock", 630, -16, { pitch: 4 }),
  ...run("drop", [643, 647], { level: -17, to: -18, pitch: [0, 1] }),
  hit("release", 659, -16),
  hit("suction", 676, -10, { pitch: 5 }),
];

const CAROUSEL: readonly Effect[] = [
  ...word(697, -7),
  ...word(720, -12, { pitch: -0.7 }),
  ...word(741, -10),
  ...run("press", [762, 763], { level: -14, pitch: [0, 1] }),
  ...run("bubble", [766, 769], { level: -17, pitch: [0, 4] }),
];

const BRAND: readonly Effect[] = [
  // "Or use your own brand template": a knock for every word.
  ...word(782, -9),
  hit("tap", 785, -12, { pitch: 0.4 }),
  ...word(788, -10, { pitch: 0.7 }),
  hit("tap", 791, -7, { take: 1, pitch: -0.5 }),
  ...word(794, -9, { pitch: -0.7 }),
  ...word(812, -8, { pan: -0.15 }),
  hit("key", 815, -20, { take: 1, pan: -0.15 }),
  hit("bead", 830, -28, { pitch: -4 }),
];

const ATTACH: readonly Effect[] = [
  hit("page", 851, -20),
  hit("release", 858, -19),
  hit("suction", 874, -12, { pitch: 1 }),
  hit("latch", 884, -18, { take: 1, pitch: -2, pan: 0.15 }),
  hit("latch", 893, -19, { pitch: -3, pan: -0.15 }),
  // "Make a deck based on this template with content from"
  hit("space", 908, -12),
  ...run("key", [911, 913], { level: -12 }),
  ...run("key", [916, 918, 920], { level: -13, take: 2 }),
  ...run("key", [924, 926, 928, 934], { level: -12, to: -15, take: 5 }),
  ...run("key", [940, 944, 947, 951, 954, 958], { level: -16, take: 1 }),
  hit("zip", 961, -9, { pitch: 3 }),
  hit("press", 979, -10),
  hit("release", 983, -10),
];

const LOADER: readonly Effect[] = [
  hit("bloop", 990, -12, { pitch: -8, from: [5, 0.05], pan: 0.15 }),
  ...word(1007, -8),
  hit("tap", 1017, -12, { take: 2 }),
  ...word(1022, -10, { pitch: 0.6 }),
  hit("tap", 1026, -10, { take: 3 }),
];

const ANALYZE: readonly Effect[] = [
  hit("flap", 1056, -22, { pitch: 3 }),
  ...word(1074, -9),
  ...run("bead", [1100, 1106], { level: -31, pitch: [-3, 0], pan: [-0.2, 0.2] }),
  ...run("drop", [1100, 1106], { level: -18, pitch: [-2, 1] }),
  hit("knock", 1116, -16, { take: 2, pitch: -2 }),
  hit("riffle", 1141, -24, { pitch: 1 }),
  hit("cloth", 1162, -24, { pitch: -1 }),
  hit("suction", 1204, -14, { pitch: -4 }),
  hit("cloth", 1206, -16, { pitch: 3 }),
  ...word(1204, -9),
];

const COMPARE: readonly Effect[] = [
  ...run("lever", [1234, 1236], { level: -22, pan: [-0.4, -0.2] }),
  hit("knock", 1245, -17, { take: 1, pitch: -3 }),
  hit("page", 1274, -23, { take: 4 }),
];

const USES: readonly Effect[] = [
  hit("flap", 1291, -22),
  hit("knock", 1293, -20, { take: 1 }),
  hit("card", 1323, -20, { take: 3 }),
  hit("thud", 1351, -19),
  ...run("shutter", [1382, 1384], { level: -21, to: -20, pitch: [2, 4], pan: [-0.2, 0.2] }),
  hit("page", 1413, -21, { take: 1, pitch: -2 }),
  hit("key", 1442, -22, { take: 3 }),
];

const FINETUNE: readonly Effect[] = [
  // "Whatever", "you", "need": alone in the quiet.
  ...word(1472, -6, { pan: -0.2 }),
  ...word(1485, -6, { take: 1, pitch: 1.6, pan: -0.2 }),
  ...word(1498, -6, { take: 2, pitch: -3.4, length: 0.035, pan: -0.15 }),
  hit("book", 1515, -17, { pitch: 1 }),
  hit("flap", 1519, -8, { pitch: -3, pan: 0.2 }),
  hit("thud", 1519, -13),
  ...word(1546, -8),
  hit("pop", 1567, -6),
  ...run("lever", [1581, 1584], { level: -14, pan: [-0.3, 0.3] }),
  hit("flap", 1605, -22, { pitch: 6, length: 0.25 }),
  ...click(1635, -8),
  hit("cloth", 1648, -21, { pitch: 4, length: 0.3 }),
];

const CANVAS: readonly Effect[] = [
  hit("page", 1672, -21, { take: 2, pitch: -3 }),
  ...click(1701, -8),
  hit("key", 1729, -17, { take: 5 }),
  // "Change to hiking scenario"
  ...run("key", [1742, 1746], { level: -11 }),
  hit("space", 1750, -8, { tone: [5500, 5] }),
  ...run("key", [1753, 1755, 1757], { level: -12, take: 2 }),
  ...run("key", [1761, 1762], { level: -10, take: 5 }),
  hit("space", 1765, -5, { pitch: -1, tone: [5500, 5] }),
  ...click(1803, -6, 3, FAR),
  // The new photograph fizzes in.
  hit("rattle", 1825, -15, { take: 1, pitch: 5 }),
  hit("bubble", 1834, -15, { pitch: -2 }),
  hit("cloth", 1871, -15, { pitch: -4 }),
  hit("flap", 1871, -14, { pitch: -4 }),
  hit("thud", 1871, -13, { pitch: -3 }),
  ...click(1891, -9, 13, FAR),
  ...click(1908, -9, 3, FAR),
  // "Or Edit Yourself"
  ...run("key", [1935, 1938, 1940, 1942, 1945], { level: -12, take: 3 }),
  hit("key", 1961, -20),
  ...click(1999, -8, 12, FAR),
  ...click(2014, -9, 3, FAR),
  hit("page", 2030, -23, { take: 1, length: 0.08 }),
  hit("key", 2039, -19, { take: 2 }),
];

const EXPORT: readonly Effect[] = [
  // "Export your slides anywhere"
  ...word(2062, -6, { pan: -0.15 }),
  hit("tap", 2066, -4, { take: 1, pan: -0.15 }),
  ...word(2070, -6, { pitch: 0.6 }),
  ...word(2074, -6),
  hit("drop", 2114, -21, { pitch: 2 }),
  hit("dive", 2116, -14, { pitch: -3, pan: -0.15 }),
  hit("release", 2167, -18),
  ...click(2183, -9),
  // Three ways out, three pops, each lower and fuller than the one before.
  hit("pop", 2197, -16, { pitch: 7, pan: -0.2 }),
  hit("bubble", 2199, -14, { pitch: 3 }),
  hit("plop", 2201, -9, { pan: 0.2 }),
  ...run("bead", [2203, 2205], { level: -23, to: -25, pitch: [2, 4], pan: [0.1, 0.3] }),
];

const ENDING: readonly Effect[] = [
  ...word(2244, -8),
  hit("knock", 2248, -20, { take: 2, pitch: -3 }),
  ...run("release", [2273, 2274], { level: -21 }),
  // The name writes itself on once more.
  hit("page", 2299, -19, { take: 1 }),
  hit("latch", 2301, -2, { pitch: -1 }),
  hit("latch", 2303, -4, { take: 1, pitch: 1 }),
  hit("plop", 2330, -13, { pitch: -3, length: 0.07, pan: 0.15 }),
  hit("gulp", 2331, -11, { pitch: -2, pan: 0.15 }),
  hit("cloth", 2337, -22, { pitch: 5, pan: 0.2 }),
  hit("riffle", 2332, -26, { pitch: -1, pan: 0.2 }),
];

export const EFFECTS: readonly Effect[] = [
  ...DECKS, ...INTRODUCING, ...LOGO, ...PROMPT, ...FINANCE, ...CHOOSE, ...CAROUSEL, ...BRAND, ...ATTACH, ...LOADER,
  ...ANALYZE, ...COMPARE, ...USES, ...FINETUNE, ...CANVAS, ...EXPORT, ...ENDING,
];
