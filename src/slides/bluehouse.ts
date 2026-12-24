import type { Stage, Stop, TextStyle } from "../engine/stage.ts";
import { type Line, typeset } from "../scenes/decks/typeset.ts";
import { mirrored } from "./mirror.ts";
import type { Slide } from "./slide.ts";

const NIGHT = "#0b1525";
const NAVY = "#18335c";
const PALE = "#cbe9ff";
const BLUSH = "#fad5cc";

const bold = (size: number, tracking: number, color: string): TextStyle => ({ font: "inter700", size, tracking, color });
const semi = (size: number, tracking: number, color: string): TextStyle => ({ font: "inter600", size, tracking, color });
const medium = (size: number, tracking: number, color: string): TextStyle => ({ font: "inter500", size, tracking, color });
const TITLE = bold(50, -0.0425, "#f5f7f7");
const CREAM = "#ffe7d8";

const HEADLINE: readonly Line[] = [
  ["Bluehouse", 61.5, 36.2, bold(11.11, -0.0236, "#f1f5f9")],
  ["Driving real estate", 34.7, 114.6, TITLE],
  ["with prime properties", 35, 166.9, TITLE],
  ["ROI", 462.4, 114.6, bold(51, -0.0458, NAVY)],
];
const FIGURES: readonly Line[] = [
  ["$2.4M", 49.2, 465.7, bold(40.07, -0.0389, NAVY)],
  ["asking price", 48.8, 485.3, medium(10.3, -0.044, "#5d5562")],
  ["Sunset Ridge", 49.2, 497.7, medium(9.7, -0.018, "#5d5562")],
  ["+12 properties", 401.9, 242.9, semi(8.89, -0.0263, CREAM)],
  ["+47%", 311.6, 460.7, bold(54.26, -0.0481, "#fffffc")],
  ["5-year appreciation", 311.7, 482.7, semi(10.71, -0.0233, CREAM)],
  ["vs. acquisition price", 311.7, 496.6, semi(10.96, -0.0335, CREAM)],
  ["6.2%", 657.8, 316.8, bold(34.58, -0.0409, "#0f2c4f")],
  ["net rental yield", 657.7, 334.2, medium(9.75, -0.038, "#405c7c")],
  ["per annum", 657.6, 346, medium(9.75, -0.038, "#405c7c")],
  ["4", 657.9, 495.1, bold(38.33, 0, "#ffffff")],
  ["step payment plan", 691.8, 482.9, semi(9.75, -0.0191, "#ddf1ff")],
  ["handover Q2 2027", 691.8, 495.2, semi(9.19, 0.0085, "#a9c2e3")],
];

/** A coloured tile; its colour runs from the top left corner to the bottom right one. */
interface Tile {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly colors: readonly Stop[];
}

const TILE_RADIUS = 12;
const PRICE: Tile = {
  x: 34.7, y: 215.4, width: 246.7, height: 296.1,
  colors: [[0, "#e6cdc0"], [0.32, "#e0bea8"], [0.54, "#e0b29b"], [0.77, "#dea894"], [1, "#dd9f8c"]],
};
const GROWTH: Tile = {
  x: 294.9, y: 215.4, width: 334.4, height: 296.1,
  colors: [
    [0, "#ffad84"], [0.078, "#ffa47c"], [0.27, "#ff8e65"], [0.34, "#ff855e"], [0.444, "#fe7454"], [0.53, "#fc6c59"], [0.6, "#fe665c"],
    [0.75, "#f85966"], [0.9, "#f34f6d"], [1, "#f04775"],
  ],
};
const YIELD: Tile = {
  x: 642.8, y: 215.4, width: 272.2, height: 144.4,
  colors: [[0, "#b6d0df"], [0.25, "#abc8e1"], [0.36, "#a6c3e1"], [0.5, "#9fbee1"], [0.64, "#a6b9e0"], [0.8, "#b1b1df"], [1, "#b9ade0"]],
};
const PLAN: Tile = {
  x: 642.8, y: 367.1, width: 272.2, height: 144.4,
  colors: [[0, "#264a7b"], [0.19, "#1e4070"], [0.4, "#163961"], [0.53, "#13345c"], [0.68, "#1b305b"], [0.85, "#1e2757"], [1, "#241f57"]],
};

/** The faint contour lines of a map behind everything: left, top, right and bottom of each ring, and where its top lies. */
const CONTOURS: readonly (readonly [left: number, top: number, right: number, bottom: number, summit: number])[] = [
  [647, 43.4, 908, 300, 741], [676, 69.4, 884, 280, 752], [705, 96.4, 862, 250, 762], [726, 119.4, 845.5, 222, 775],
  [751, 142.4, 830, 207.5, 789], [773, 159.4, 819, 199.5, 792],
  [195, 183, 400, 540, 293], [240, 203.4, 360, 500, 298], [463, 519, 660, 620, 535],
];

function tile(stage: Stage, { x, y, width, height, colors }: Tile): void {
  const reach = (width + height) / 2;
  stage.card(x, y, width, height, TILE_RADIUS, stage.linear(x, y, x + reach, y + reach, colors));
}

function contours(stage: Stage): void {
  for (const [left, top, right, bottom, summit] of CONTOURS) {
    const middle = (top + bottom) / 2;
    const ring = new Path2D();
    ring.ellipse(summit, middle, summit - left, middle - top, 0, Math.PI / 2, Math.PI * 1.5);
    ring.ellipse(summit, middle, right - summit, middle - top, 0, -Math.PI / 2, Math.PI / 2);
    stage.stroke(ring, 1, "#ffffff", 0.055);
  }
}

/** The outline of a small house, centred on (x, y). */
function house(stage: Stage, x: number, y: number, size: number, thickness: number, color: string): void {
  const path = new Path2D();
  const at = (dx: number, dy: number): [number, number] => [x + dx * size, y + dy * size];
  path.moveTo(...at(-0.2, 0.5));
  path.lineTo(...at(-0.5, 0.5));
  path.lineTo(...at(-0.5, -0.1));
  path.lineTo(...at(0, -0.5));
  path.lineTo(...at(0.5, -0.1));
  path.lineTo(...at(0.5, 0.5));
  path.lineTo(...at(0.2, 0.5));
  path.lineTo(...at(0.2, 0.18));
  path.arc(...at(0, 0.18), 0.2 * size, 0, Math.PI, true);
  path.closePath();
  stage.stroke(path, thickness, color);
}

/** The owners of the twelve properties. */
const BADGES: readonly (readonly [x: number, ground: string, icon: string])[] = [
  [324.1, "#111e35", "#c5dcf4"], [343.3, "#aacdf1", NAVY], [362.6, "#fffcf1", "#f69e80"], [381.7, "#3e5c83", "#bad5f1"],
];

function badges(stage: Stage): void {
  for (const [x, ground, icon] of BADGES) {
    stage.disc(x, 239.8, 10.9, "#ee7e61");
    stage.disc(x, 239.8, 9.9, ground);
    house(stage, x, 239.7, 8.6, 1.1, icon);
  }
}

/** Five waves, fainter one below the other. */
function waves(stage: Stage): void {
  const [left, top, period, height, gap] = [737.4, 390.9, 178, 18.1, 23.8];
  for (let i = 0; i < 6; i++) {
    const wave = new Path2D();
    for (let x = 0; x <= period; x += 4) wave.lineTo(left + x, top + i * gap + height * Math.sin((2 * Math.PI * x) / period));
    stage.stroke(wave, 1.1, "#90bfe7", 0.33 - i * 0.055);
  }
}

function strokes(stage: Stage, thickness: number, color: string, lines: readonly (readonly [number, number, number, number])[]): void {
  for (const [x1, y1, x2, y2] of lines) stage.line(x1, y1, x2, y2, thickness, color);
}

/** "Driving real estate ROI with prime properties": four bright tiles on midnight blue. */
export const BLUEHOUSE: Slide = {
  width: 949.95,
  height: 534.3,
  draw(stage) {
    stage.rect(0, 0, this.width, this.height, NIGHT);
    contours(stage);
    stage.card(34.7, 21.7, 21.2, 21.1, 3, "#eff1f7");
    house(stage, 45.4, 32.4, 9, 1.2, "#34445c");
    stage.card(449.7, 70.8, 106.6, 52.1, 26, BLUSH);
    typeset(stage, HEADLINE);

    for (const one of [PRICE, GROWTH, YIELD, PLAN]) tile(stage, one);
    mirrored(stage, 158.1, () => stage.photo("villa", 43.4, 224.4, 229.4, 138.6, { radius: 9, focus: [0.5, 0] }));
    stage.disc(253.4, 241.4, 12.2, "#0d2f5a");
    strokes(stage, 1.5, PALE, [[249.7, 242.7, 257.3, 242.7], [253.5, 238.9, 253.5, 246.5]]);
    badges(stage);
    stage.disc(598, 241.3, 14.1, "#fffffd");
    strokes(stage, 1.2, "#2c2d31", [[594.8, 244.4, 600.6, 238.6], [595.8, 238.4, 601.2, 238.4], [600.8, 238.2, 600.8, 243.4]]);
    stage.clipped(PLAN.x, PLAN.y, PLAN.width, PLAN.height, TILE_RADIUS, () => waves(stage));
    typeset(stage, FIGURES);
  },
};
