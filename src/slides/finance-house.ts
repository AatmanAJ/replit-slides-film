/** What the four finance slides share: colours, the header line, type sizes and the small yellow squares. */
import type { Paint, Stage, TextStyle } from "../engine/stage.ts";

export const F = {
  pine: "#0a3d2c",
  mint: "#bbd5cd",
  yellow: "#f0fd02",
  white: "#f8fffe",
} as const;

/** Side of the yellow squares that sit on the rules. */
export const SQUARE = 33;
export const RULE = 2;

/** One line of type: text, x, baseline. */
export type Row = readonly [text: string, x: number, y: number];

export const TITLE = { font: "display500", size: 101.7, tracking: -0.0285 } as const;
export const LABEL = { font: "display500", size: 42.8, tracking: -0.0255 } as const;
export const FIGURE = { font: "display400", size: 96, tracking: -0.03 } as const;
export const BODY = { font: "display400", size: 38.4, tracking: -0.0305 } as const;

/** Left edge of the text and, mirrored, its right edge. */
export const MARGIN = 60;
export const RIGHT = 1861;

export function rows(stage: Stage, lines: readonly Row[], style: TextStyle): void {
  for (const [text, x, y] of lines) stage.text(text, x, y, style);
}

/** How far a plus sign is lifted to sit in the middle of the figures next to it, in em. */
export const PLUS_LIFT = 0.077;

/** A figure that starts with a plus sign, such as "+ 12%". */
export function change(stage: Stage, text: string, x: number, y: number, style: TextStyle, alpha = 1): void {
  stage.letters(text, x, y, style, (_, char) => ({ dy: char === "+" ? -PLUS_LIFT * style.size : 0, alpha }));
}

export function squares(stage: Stage, corners: readonly (readonly [x: number, y: number])[], color: Paint = F.yellow): void {
  for (const [x, y] of corners) stage.rect(x, y, SQUARE, SQUARE, color);
}

/** "Report • 2026" on the left, "world.com" on the right. */
export function header(stage: Stage, strong: Paint, quiet: Paint, baseline = 66.3): void {
  stage.text("Report", MARGIN, baseline, { font: "display500", size: 16.2, tracking: 0, color: quiet });
  stage.disc(117.3, baseline - 5.6, 2.3, strong);
  stage.text("2026", 129.9, baseline, { font: "inter600", size: 16, color: strong });
  stage.text("world.com", 1859.3, baseline, { font: "inter600", size: 15.9, tracking: -0.065, align: "right", color: strong });
}
