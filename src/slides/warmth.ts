import type { Stage, Stop, TextStyle } from "../engine/stage.ts";
import { type Line, typeset } from "../scenes/decks/typeset.ts";
import type { Slide } from "./slide.ts";

const PLUM = "#201b3c";
const CORAL = "#ff5f6d";
const TEAL = "#41c3d3";
const PLUM_SMALL = "#100a2e";
const GREY = "#5d555a";

const type = (font: TextStyle["font"]) => (size: number, tracking: number, color: string): TextStyle => ({ font, size, tracking, color });
const round = type("bricolageText");
const medium = type("jakarta500");
const semi = type("jakarta600");

const LINES: readonly Line[] = [
  ["studio.warmth", 130.27, 76.91, round(22, -0.0338, PLUM)],
  ["HELLO, FRIEND", 186.1, 191.9, round(21.79, 0.2248, CORAL)],
  ["Hello,", 94.18, 360.1, type("bricolage")(166.44, -0.05, PLUM)],
  ["A warmer, more colorful kind of conversation —", 93.94, 600.06, medium(27.33, -0.0064, "#3a3852")],
  ["where serious ideas still get to feel a little joyful.", 93.8, 636.23, medium(27.14, -0.0029, "#3a3852")],
  ["Crafted in Lisbon", 115.71, 716.94, semi(17.32, 0.003, PLUM_SMALL)],
  ["Made for humans", 344.38, 716.94, semi(17.32, 0.0035, PLUM_SMALL)],
  ["PRESS → TO BEGIN", 94.09, 841.33, medium(15.67, 0.3236, GREY)],
];
/** Set over the yellow ball. */
const CHAPTER_LINES: readonly Line[] = [
  ["A NEW CHAPTER", 1294.01, 73.83, medium(17.38, 0.2527, "#66594e")],
  ["Volume 01 — Spring ’26", 1298.3, 105.42, medium(17.34, 0.002, "#594038")],
  ["01 / 03", 1426, 837.16, round(22.09, -0.027, "#625e6a")],
];

interface Ball {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  /** The brightest point, as a share of the ball's box from its top left. */
  readonly light: number;
  readonly colors: readonly Stop[];
}

const BALLS: readonly Ball[] = [
  { x: 979.18, y: 204.97, radius: 98.2, light: 0.35, colors: [[0, "#ff96b1"], [1, "#fc5e57"]] },
  { x: 1397.18, y: 152.37, radius: 258.4, light: 0.3, colors: [[0, "#ffcf5f"], [0.35, "#fdc931"], [0.764, "#fe8dae"], [1, "#ff70d1"]] },
  { x: 1230.18, y: 784.97, radius: 196.3, light: 0.4, colors: [[0, "#8168ac"], [0.6, "#4ec3d3"], [1, "#9be2e6"]] },
];

/** "beautiful." runs from coral through pink and violet to teal, slightly downhill. */
const RAINBOW: readonly Stop[] = [
  [0, "#fc6169"], [0.31, "#ff8aa8"], [0.35, "#f98daf"], [0.56, "#ae71ab"], [0.685, "#8361a7"], [0.75, "#726ead"], [1, "#47becf"],
];
/** The little wheel of the logo, clockwise from the top. */
const WHEEL: readonly Stop[] = [
  [0, "#5cc0b4"], [0.08, "#4bc0c8"], [0.17, "#5592c6"], [0.25, "#7673b1"], [0.35, "#8b65aa"], [0.45, "#da617d"], [0.57, "#ff6572"],
  [0.67, "#fa8f4a"], [0.75, "#fca74c"], [0.83, "#edc744"], [0.92, "#a5ca7f"], [1, "#5cc0b4"],
];

function backdrop(stage: Stage, width: number, height: number): void {
  stage.rect(0, 0, width, height, stage.linear(414.58, 631.07, 579.58, 159.07, [
    [0, "#fcebdb"], [0.44, "#fbedde"], [0.65, "#fcf2e5"], [1, "#fdf4ea"],
  ]));
}

function ball(stage: Stage, { x, y, radius, light, colors }: Ball): void {
  const [cx, cy] = [x - radius + 2 * radius * light, y - radius + 2 * radius * light];
  const reach = Math.SQRT2 * 2 * radius * (1 - light);
  stage.disc(x, y, radius, stage.radial(cx, cy, reach, colors));
}

function wheel(stage: Stage, x: number, y: number, radius: number): void {
  const colors = stage.ctx.createConicGradient(-Math.PI / 2, x, y);
  for (const [offset, color] of WHEEL) colors.addColorStop(offset, color);
  stage.disc(x, y, radius, colors);
}

/** "Hello, beautiful.": three glowing balls on a warm ground. */
export const WARMTH: Slide = {
  width: 1583.2,
  height: 891,
  draw(stage) {
    stage.clipped(0, 0, this.width, this.height, 22, () => {
      backdrop(stage, this.width, this.height);
      for (const each of BALLS) ball(stage, each);
      wheel(stage, 106.88, 70.37, 12.9);
      stage.card(94.18, 184.07, 79.2, 3.1, 1.5, CORAL);
      typeset(stage, LINES);
      typeset(stage, CHAPTER_LINES);
      const slant = stage.linear(95.58, 431.57, 650.98, 633.67, RAINBOW);
      stage.text("beautiful.", 94.58, 513.07, { font: "bricolage", size: 165, tracking: -0.05, color: slant });
      stage.disc(100.48, 710.27, 6.3, CORAL);
      stage.disc(329.08, 710.17, 6.3, TEAL);
      stage.rect(290.58, 699.07, 0.83, 25, PLUM, 0.1);
    });
  },
};
