import { withAlpha } from "../engine/color.ts";
import type { Stage, Stop, TextStyle } from "../engine/stage.ts";
import { type Line, typeset } from "../scenes/decks/typeset.ts";

const RAMP_SIZE = { width: 1598.3, height: 899.1, radius: 22 };

const NIGHT = "#0a0a0a";
const PANEL = "#141414";
const LIME = "#e6ff33";
const CHALK = "#f6f4f0";
const GREY = "#979593";
const EDGE = "#585452";

/** One pixel of the 1920 wide page this slide was laid out on. */
const HAIR = 0.83;
const BORDER = 1.66;

const black = (size: number, tracking: number, color = CHALK): TextStyle => ({ font: "archivo", size, tracking, color });
const tag = (size: number, tracking: number, color = "#ffffff"): TextStyle => ({ font: "space700", size, tracking, color });

const LINES: readonly Line[] = [
  ["RAMP", 81.72, 51.79, black(26.7, -0.033)],
  ["STREET INDEX — 2026", 204.31, 48.46, tag(15.68, 0.3045, GREY)],
  ["SECTION 03", 1318.93, 48.4, tag(15.57, 0.31, GREY)],
  ["07 / 09", 1468.68, 51.77, black(26.9, -0.026)],
  ["SPOT 0341 / LISBON", 416.09, 137.91, tag(13.64, 0.288, NIGHT)],
  ["THE MANIFESTO", 70.56, 556.05, tag(15.66, 0.3066, LIME)],
  ["PUSH", 70.46, 634.23, black(75.08, -0.0286)],
  ["OR", 70.46, 701.23, black(75.08, -0.0286, LIME)],
  ["PERISH.", 70.46, 768.24, black(75.08, -0.0286)],
  ["© 2026 RAMP", 70.74, 827.03, tag(13.8, 0.279)],
  ["BUILT BY SKATERS.", 70.58, 851.57, tag(13.88, 0.2734, GREY)],
  ["07", 573.6, 850.45, black(42.11, -0.019)],
  ["12.4K", 705.99, 190.43, black(87.96, -0.0275)],
  ["SPOTS MAPPED", 706.01, 230.24, tag(16.32, 0.175)],
  ["64", 1155.51, 190.33, black(87.67, -0.0263)],
  ["CITIES LOGGED", 1155.53, 230.44, tag(16.61, 0.163)],
  ["2.1M", 705.9, 344.76, black(58.69, -0.0228)],
  ["ACTIVE SKATERS", 876.44, 344.9, tag(16.42, 0.2116)],
  ["+18.4% YOY", 1373.06, 330.93, tag(15.95, 0.2553, "#a6a8a9")],
  ["THE HEADLINE NUMBER", 712.54, 430.97, tag(15.58, 0.31, LIME)],
  ["9.6", 712.62, 796.06, black(178.25, -0.0398)],
  ["M", 988.44, 796.04, black(178.46, 0, LIME)],
  ["TRICKS FILMED", 712.38, 847.94, tag(22.98, 0.173)],
];

interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** The two photographs. */
const SKATER: Box = { x: 37.33, y: 97.43, w: 624.6, h: 781.9 };
const BOWLS: Box = { x: 679.73, y: 392.63, w: 880.6, h: 486.6 };
/** The three small panels of figures. */
const FIGURES: readonly Box[] = [
  { x: 679.73, y: 97.53, w: 431.2, h: 161.4 },
  { x: 1128.73, y: 97.53, w: 431.6, h: 161.4 },
  { x: 679.73, y: 277.63, w: 880.6, h: 95.9 },
];

/** Lime squares in the corners of the figures: x, y, side. */
const SQUARES = [[1079.03, 108.93, 16.7], [1528.13, 108.93, 16.7], [1513.63, 316.33, 19.2]] as const;
/** The mark: four squares, on a tile of 48 units. */
const MARK = [[0, 0, 18], [21, 5.4, 15], [9.2, 23.8, 14.6], [30.2, 26.8, 18]] as const;

/** Faint uprights behind everything. */
const GRID = { x: 124.03, step: 135.05, count: 11 };

/** An orange light lies over the panels and slides away to the top left. Its opacity across its radius. */
const GLOW_COLOR = "#ff3401";
const GLOW_REACH = 1700;
const GLOW: readonly Stop[] = Array.from({ length: 31 }, (_, i) => {
  const r = i / 30;
  return [r, withAlpha(GLOW_COLOR, i < 30 ? Math.exp(-(((r * GLOW_REACH) / 978.7) ** 3.417)) : 0)];
});

function mark(stage: Stage, x: number, y: number, scale: number): void {
  for (const [dx, dy, side] of MARK) stage.rect(x + dx * scale, y + dy * scale, side * scale, side * scale, LIME);
}

function header(stage: Stage): void {
  for (let i = 0; i < GRID.count; i++) stage.line(GRID.x + i * GRID.step, 0, GRID.x + i * GRID.step, RAMP_SIZE.height, 1.4, "#ffffff", 0.01);
  mark(stage, 36.23, 29.93, 0.548);
  stage.rect(183.93, 34.83, HAIR, 17, "#333333");
  stage.rect(36.23, 75.08, 1525, HAIR, CHALK);
}

/** Printed twice over itself, a photograph keeps its lights while its greys sink into black. */
function deepened(stage: Stage, print: () => void): void {
  print();
  stage.ctx.save();
  stage.ctx.globalCompositeOperation = "multiply";
  print();
  stage.ctx.restore();
}

/** The skater under the roof: darker towards the top and the bottom, where the type stands. */
function skater(stage: Stage): void {
  const { x, y, w, h } = SKATER;
  deepened(stage, () => stage.photo("skater", x, y, w, h, { zoom: 1.12, focus: [0, 1] }));
  stage.rect(x, y, w, h, stage.linear(0, y, 0, y + h, [
    [0, withAlpha("#000000", 0.45)], [0.15, withAlpha("#000000", 0.3)], [0.3, withAlpha("#000000", 0)], [0.72, withAlpha("#000000", 0)],
    [0.82, withAlpha("#000000", 0.85)], [1, "#000000"],
  ]));
  stage.rect(x, y, w, h, stage.linear(x, 0, x + w, 0, [[0.5, withAlpha("#000000", 0)], [0.8, withAlpha("#000000", 0.75)]]));
  stage.frame(x, y, w, h, 0, BORDER, CHALK);
  mark(stage, 70.63, 119.83, 1.1);
  stage.rect(401.43, 120.13, 226.8, 26.4, LIME);
  stage.rect(70.63, 798.83, 557.6, HAIR, "#6a6866");
}

function bowls(stage: Stage): void {
  const { x, y, w, h } = BOWLS;
  deepened(stage, () => stage.photo("bowls", x, y, w, h));
  stage.rect(x, y, w, h, stage.linear(0, y, 0, y + h, [
    [0, withAlpha("#000000", 0)], [0.5, withAlpha("#000000", 0)], [0.66, withAlpha("#000000", 0.75)], [1, withAlpha("#000000", 0.85)],
  ]));
  stage.frame(x, y, w, h, 0, BORDER, CHALK);
  mark(stage, 1497.73, 414.23, 0.62);
  stage.stroke(new Path2D("M1439.83 839.73H1521.43M1501.43 823.03L1522.03 839.73L1501.43 856.43"), 4, LIME);
}

function figures(stage: Stage): void {
  for (const { x, y, w, h } of FIGURES) {
    stage.rect(x, y, w, h, PANEL);
    stage.frame(x, y, w, h, 0, BORDER, EDGE);
  }
  for (const [x, y, side] of SQUARES) stage.rect(x, y, side, side, LIME);
}

function glow(stage: Stage, x: number, y: number): void {
  const light = stage.radial(x, y, GLOW_REACH, GLOW);
  for (const { x: left, y: top, w, h } of [SKATER, BOWLS, ...FIGURES]) {
    stage.rect(left - BORDER / 2, top - BORDER / 2, w + BORDER, h + BORDER, light);
  }
}

/** "RAMP", a skate index in black and lime. `light` is the middle of the orange light in the slide's own units. */
export function ramp(stage: Stage, light: { readonly x: number; readonly y: number }): void {
  const { width, height, radius } = RAMP_SIZE;
  stage.clipped(0, 0, width, height, radius, () => {
    stage.rect(0, 0, width, height, NIGHT);
    header(stage);
    skater(stage);
    figures(stage);
    bowls(stage);
    typeset(stage, LINES);
    glow(stage, light.x, light.y);
  });
}
