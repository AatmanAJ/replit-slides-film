/** A screen of small white dots over a picture that is being looked at. Every dot switches between off, faint and lit in its own time. */
import type { Stage } from "../engine/stage.ts";

export interface DotScreen {
  /** Where the first dot of the first row stands, and the step to the next one, across as well as down. */
  readonly left: number;
  readonly top: number;
  readonly pitch: number;
  readonly radius: number;
  /** Frame the histories start on. */
  readonly start: number;
  /** One history per dot, row by row: a letter for the level and for how many frames it holds, then the next. Empty: never on. */
  readonly rows: readonly (readonly string[])[];
}

/** Opacity of a dot that is off, faint and lit. */
const LEVELS: Readonly<Record<string, number>> = { a: 0, b: 0.18, c: 0.97 };

function levelAt(history: string, age: number): number {
  let end = 0;
  for (const [, level, frames] of history.matchAll(/([abc])(\d+)/g)) {
    end += Number(frames);
    if (age < end) return LEVELS[level];
  }
  return 0;
}

export function drawDotScreen(stage: Stage, { left, top, pitch, radius, start, rows }: DotScreen, frame: number): void {
  for (const [row, cells] of rows.entries()) {
    for (const [column, history] of cells.entries()) {
      stage.disc(left + column * pitch, top + row * pitch, radius, "#ffffff", levelAt(history, frame - start));
    }
  }
}
