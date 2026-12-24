/** "Turn your ideas" over the dots and "into pixel perfect slides" under them. They come in violet and turn black letter by letter. */
import type { Stage } from "../../engine/stage.ts";
import type { Tracks } from "../../engine/track.ts";
import { LIT } from "../../parts/nine-dots.ts";
import { sweeping } from "../../parts/sweep.ts";

const INK = "#1a191b";
const TRACKING = -0.045;
/** Frames one letter takes to turn. */
const LETTER = 10.5;

interface Line {
  /** Prefix of its tracks: left edge, baseline and size. */
  readonly track: string;
  readonly text: string;
  /** Frame on which its words appear, one after another. */
  readonly words: readonly number[];
  readonly sweep: { readonly start: number; readonly stagger: number };
  /** The sweep stops here, with the last letters a shade short of black. */
  readonly stops: number;
}

const LINES: readonly Line[] = [
  { track: "first", text: "Turn your ideas", words: [1004, 1004, 1004], sweep: { start: 1005.74, stagger: 0.707 }, stops: 1026.4 },
  { track: "second", text: "into pixel perfect slides", words: [1014, 1017, 1020, 1023], sweep: { start: 1013.52, stagger: 0.42 }, stops: 1034.2 },
];

export function drawHeadline(stage: Stage, tracks: Tracks, frame: number): void {
  for (const { track, text, words, sweep, stops } of LINES) {
    if (frame < words[0]) continue;
    const { x, baseline, size } = tracks.group(track, ["x", "baseline", "size"], frame);
    const color = sweeping({ ...sweep, duration: LETTER, from: LIT, to: INK }, Math.min(frame, stops));
    const shown = (index: number) => frame >= words[text.slice(0, index).split(" ").length - 1];
    stage.letters(text, x, baseline, { font: "deck", size, tracking: TRACKING, color: INK }, (index) => (shown(index) ? color(index) : { alpha: 0 }));
  }
}
