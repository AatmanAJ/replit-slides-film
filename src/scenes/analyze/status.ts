/** What is going on, in one line of large type. A pale shimmer runs through it from left to right. */
import { withAlpha } from "../../engine/color.ts";
import type { Stage, Stop } from "../../engine/stage.ts";
import { measure } from "../../engine/type.ts";

const INK = "#070300";
/** In sizes of the type. */
const TRACKING = -0.04;

/** Everything in sizes of the type, from where the baseline starts. */
const SHIMMER = {
  /** Per frame. */
  speed: 0.3695,
  /** The band leans: its middle lies this much further to the right for every step down. */
  lean: 0.79,
  /** From the middle of the band to where the type is black again. */
  half: 3.51,
  /** How much ink is left in the middle. */
  least: 0.014,
} as const;
const STOPS = 24;

export interface Status {
  readonly text: string;
  /** Frames on which the middle of the shimmer passes the start of the line. */
  readonly shimmers: readonly number[];
}

export function drawStatus(
  stage: Stage, { text, shimmers }: Status, at: { readonly middle: number; readonly baseline: number; readonly size: number }, frame: number,
): void {
  const shimmer = shimmers.findLast((start) => frame > start - SHIMMER.half / SHIMMER.speed) ?? shimmers[0];
  const left = at.middle - (measure("deck", text, TRACKING) * at.size) / 2;
  stage.within({ x: left, y: at.baseline, scale: at.size }, () => {
    stage.text(text, 0, 0, { font: "deck", size: 1, tracking: TRACKING, color: band(stage, (frame - shimmer) * SHIMMER.speed) });
  });
}

/** The ink, with the shimmer's middle at `middle` on the baseline. */
function band(stage: Stage, middle: number): CanvasGradient {
  const { lean, half, least } = SHIMMER;
  // Straight across the band, from one edge to the other.
  const across = half / (1 + lean * lean);
  const [dx, dy] = [across, -across * lean];
  const stops = Array.from({ length: STOPS + 1 }, (_, i): Stop => {
    const share = i / STOPS;
    return [share, withAlpha(INK, least + (1 - least) * Math.cos(Math.PI * share) ** 2)];
  });
  return stage.linear(middle - dx, -dy, middle + dx, dy, stops);
}
