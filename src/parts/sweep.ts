import { mixColor } from "../engine/color.ts";
import { progress } from "../engine/ease.ts";
import type { LetterLook } from "../engine/stage.ts";

/** A colour change that runs through a line of type, one letter after another, each at a steady rate. */
export interface Sweep {
  /** Frame on which the first letter starts to change. */
  readonly start: number;
  /** Frames between one letter and the next. */
  readonly stagger: number;
  /** Frames one letter takes. */
  readonly duration: number;
  readonly from: string;
  readonly to: string;
}

export const sweepColor = ({ start, stagger, duration, from, to }: Sweep, index: number, frame: number): string =>
  mixColor(from, to, progress(frame, start + index * stagger, start + index * stagger + duration));

/** The per-letter look of a sweep, for `Stage.letters`. */
export const sweeping = (sweep: Sweep, frame: number) => (index: number): LetterLook => ({
  color: sweepColor(sweep, index, frame),
});
