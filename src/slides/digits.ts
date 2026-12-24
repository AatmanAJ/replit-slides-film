import type { Stage, TextStyle } from "../engine/stage.ts";
import { type Line, typeset } from "../scenes/decks/typeset.ts";
import type { Slide } from "./slide.ts";

const PAPER = "#f7f7f5";
const WHITE = "#ffffff";
const LIME = "#e6ff39";
const YELLOW = "#f0ff40";
const INK = "#0a0a0a";

const heavy = (size: number, tracking: number): TextStyle => ({ font: "archivo", size, tracking, color: INK });
const label = (size: number, tracking: number, color = INK): TextStyle => ({ font: "space700", size, tracking, color });
const QUIET = "#8d8f8b";
const BODY: TextStyle = { font: "space500", size: 14.15, tracking: -0.0155, color: INK };

const LINES: readonly Line[] = [
  ["DIGITS", 50.3, 30.3, heavy(14.5, -0.003)],
  ["DATA INTELLIGENCE BRIEF — 2026", 128, 28.8, label(8.8, 0.305, QUIET)],
  ["SECTION 02", 747.6, 28.8, label(8.8, 0.305, QUIET)],
  ["06 / 09", 832.1, 30.4, heavy(14.5, -0.005)],
];
/** The lime panel on the left. */
const PANEL_LINES: readonly Line[] = [
  ["DIGITS", 46.2, 154.8, heavy(42.86, -0.0351)],
  ["IN", 46.2, 192.7, heavy(42.86, -0.0324)],
  ["NUMBERS.", 46.5, 230.1, heavy(42.08, -0.0255)],
  ["Empowering businesses with", 46.3, 264.9, BODY],
  ["data-driven financial insights.", 46.3, 284.1, BODY],
  ["With over 10 million users and 75", 46.3, 303.1, BODY],
  ["million data points analyzed,", 46.3, 322.5, BODY],
  ["Digits is revolutionizing real-time", 46.3, 341.7, BODY],
  ["decision-making.", 46.3, 360.8, BODY],
  ["© 2026 DIGITS", 46.4, 465.5, label(7.73, 0.2867)],
  ["ALL RIGHTS RESERVED.", 46.6, 479.1, label(8.4, 0.2163, "#97a836")],
  ["06", 324.3, 479, heavy(24.29, -0.0258)],
];
/** The boxes on the right. */
const BOX_LINES: readonly Line[] = [
  ["12.8M", 402, 108.9, heavy(49.7, -0.0293)],
  ["TRANSACTIONS PROCESSED", 402.1, 131.1, label(9.07, 0.185)],
  ["41M", 655.2, 108.9, heavy(49.7, -0.0293)],
  ["TOTAL REVENUE IMPACTED ($)", 655.3, 131.2, label(9.03, 0.1885)],
  ["15.4M", 401.8, 196, heavy(33.37, -0.0287)],
  ["USERS ENGAGED", 519.2, 195.9, label(9.43, 0.1957)],
  ["+98.7% YOY", 777, 188.1, label(9.6, 0.21, QUIET)],
  ["THE HEADLINE NUMBER", 405.6, 244.2, label(8.75, 0.3135)],
  ["85.6M", 406.2, 449.8, heavy(100.04, -0.0385)],
  ["DATA POINTS ANALYZED", 405.5, 479.3, label(13.18, 0.1595)],
];

type Box = readonly [left: number, top: number, right: number, bottom: number];
const PANEL: Box = [25.2, 55.8, 378, 498.2];
const HEADLINE: Box = [386.75, 222.4, 883.35, 497.6];
const FIGURES: readonly Box[] = [
  [386.75, 56.5, 630.25, 147.8],
  [640.1, 56.5, 883.25, 147.8],
  [386.75, 157.9, 883.25, 212.3],
];
/** Thickness of the outlines, and of the lines of the faint grids. */
const HAIRLINE = 1;
const GRID_ALPHA = 0.035;

/** The logo: four squares in a zigzag, as left, top and side. */
const LOGO: readonly (readonly [x: number, y: number, side: number])[] = [
  [0, 0, 12.3], [14.6, 4.1, 10.2], [6.1, 16.4, 10.2], [20.6, 18.5, 12.4],
];
const LOGOS: readonly (readonly [x: number, y: number, scale: number])[] = [
  [24.5, 18.3, 0.4515], [46.5, 71.3, 1], [847.9, 235.1, 0.506],
];

/** A lime field with a faint grid over it. */
function field(stage: Stage, [left, top, right, bottom]: Box, columns: number, rows: number): void {
  stage.rect(left, top, right - left, bottom - top, LIME);
  for (let i = 1; i < columns; i++) {
    const x = left + ((right - left) * i) / columns;
    stage.line(x, top, x, bottom, HAIRLINE, INK, GRID_ALPHA);
  }
  for (let i = 1; i < rows; i++) {
    const y = top + ((bottom - top) * i) / rows;
    stage.line(left, y, right, y, HAIRLINE, INK, GRID_ALPHA);
  }
}

const outline = (stage: Stage, [left, top, right, bottom]: Box): void =>
  stage.frame(left, top, right - left, bottom - top, 0, HAIRLINE, INK);

function arrow(stage: Stage): void {
  stage.polyline([[816.2, 474.6], [861.4, 474.6]], 2.1, INK);
  stage.polyline([[851.9, 466.9], [861.4, 474.6], [851.9, 482.4]], 2.1, INK);
}

/** "Digits in numbers.": black type on lime and white boxes. */
export const DIGITS: Slide = {
  width: 910.6,
  height: 510.2,
  draw(stage) {
    stage.rect(0, 0, this.width, this.height, PAPER);
    stage.line(24.2, 44.1, 883.4, 44.1, HAIRLINE, INK, 0.5);
    stage.line(116.9, 19, 116.9, 33, HAIRLINE, INK, 0.07);
    typeset(stage, LINES);

    field(stage, PANEL, 6, 6);
    stage.line(46.3, 449.9, 354.5, 449.9, HAIRLINE, INK, 0.18);
    typeset(stage, PANEL_LINES);

    for (const [left, top, right, bottom] of FIGURES) stage.rect(left, top, right - left, bottom - top, WHITE);
    field(stage, HEADLINE, 12, 4);
    for (const box of [...FIGURES, HEADLINE]) outline(stage, box);
    for (const x of [613.2, 866.3]) stage.rect(x, 62.9, 8.4, 8.4, YELLOW);
    stage.rect(857.7, 180.2, 9.9, 9.9, LIME);
    outline(stage, [857.7, 180.2, 867.6, 190.1]);
    typeset(stage, BOX_LINES);
    arrow(stage);
    for (const [x, y, scale] of LOGOS)
      for (const [dx, dy, side] of LOGO) stage.rect(x + dx * scale, y + dy * scale, side * scale, side * scale, INK);
  },
};
