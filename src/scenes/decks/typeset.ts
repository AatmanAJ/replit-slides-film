import type { Stage, TextStyle } from "../../engine/stage.ts";

/** One line of type on a slide: the words, the left edge (or the anchor of its alignment), the baseline and the style. */
export type Line = readonly [text: string, x: number, y: number, style: TextStyle];

export function typeset(stage: Stage, lines: readonly Line[]): void {
  for (const [text, x, y, style] of lines) stage.text(text, x, y, style);
}
