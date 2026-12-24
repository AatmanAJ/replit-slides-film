import type { Stage } from "../engine/stage.ts";

/** A slide of a deck, drawn from its own top left corner in its own units. A scene decides where it lands and how large. */
export interface Slide {
  readonly width: number;
  readonly height: number;
  readonly draw: (stage: Stage) => void;
}
