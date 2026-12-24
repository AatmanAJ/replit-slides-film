/** A heading between two upright orange bars. It comes in all orange and turns black letter by letter. */
import type { Stage } from "../../engine/stage.ts";
import { sweeping } from "../../parts/sweep.ts";

export interface Heading {
  readonly text: string;
  readonly size: number;
  /** Left edge of the first letter. */
  readonly x: number;
  /** Centres of the two bars. */
  readonly bars: readonly [number, number];
  /** Frame on which the first letter starts to darken. */
  readonly turns: number;
}

const BAR = { width: 6, height: 87.2, color: "#fe3102" } as const;
/** From the top of the bars down to the baseline. */
const BASELINE = 72.8;

/** What a letter goes through: the orange it arrives in, then black. */
export const HOT = { from: "#ec4d28", to: "#050001" } as const;
/** Frames one letter takes. */
export const LETTER = 10.4;
/** The letters start one after another, evenly over this many frames, so a long heading runs through them faster. */
const SPREAD = 10.95;
/** The change stops this long after its start, with the last letter a shade short of black. */
const RUN = 19.4;

export function drawHeading(stage: Stage, { text, size, x, bars, turns }: Heading, top: number, frame: number): void {
  for (const centre of bars) stage.rect(centre - BAR.width / 2, top, BAR.width, BAR.height, BAR.color);
  const sweep = { start: turns, stagger: SPREAD / text.length, duration: LETTER, ...HOT };
  const style = { font: "deck", size, tracking: -0.0435, color: HOT.to } as const;
  stage.letters(text, x, top + BASELINE, style, sweeping(sweep, Math.min(frame, turns + RUN)));
}
