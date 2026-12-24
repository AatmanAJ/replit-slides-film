import type { PhotoOptions, Stage, TextStyle } from "../engine/stage.ts";
import type { PhotoName } from "../engine/photos.ts";
import { type Line, typeset } from "../scenes/decks/typeset.ts";
import type { Slide } from "./slide.ts";

const SAGE = "#e6ede6";
const INK = "#0b120e";
const VERDE = "#1f3b2e";
const GOLD = "#b99d73";
const PAPER = "#f7faf8";

/** One pixel of the 1920 wide page this slide was laid out on. */
const HAIR = 0.83;

const type = (font: TextStyle["font"]) => (size: number, tracking: number, color: string): TextStyle => ({ font, size, tracking, color });
const code = type("mono700");
const serif = type("serifItalic");

const LINES: readonly Line[] = [
  ["AXIS", 112.88, 56.75, type("inter700")(16.4, 0.2325, INK)],
  ["/", 181.29, 54.75, type("mono400")(12.81, 0, "#abb2a9")],
  ["INTERIORS", 201.21, 54.75, type("mono400")(12.81, 0.19, "#99a197")],
  ["INTERIORS · 2026", 1314.32, 54.76, code(12.61, 0.35, "#626a61")],
  ["VERDE COLLECTION", 127.28, 115.76, code(12.38, 0.384, GOLD)],
  ["Quiet", 536.84, 255.41, type("inter300")(82.41, -0.0447, INK)],
  ["interiors", 536.83, 346.37, serif(88.14, -0.0217, VERDE)],
  ["AXIS-ARCHITECTURE.CO", 79.5, 855.34, code(12.72, 0.295, "#6c736a")],
  ["PG 30", 1450.59, 855.25, code(13.03, 0.27, "#717973")],
];

const SWATCH_LINES: readonly Line[] = [
  ["TONE · VERDE", 592.28, 654.51, code(12.01, 0.273, GOLD)],
  ["#1E3A2E", 963.42, 655.26, code(11.71, 0.228, "#95aa9f")],
  ["One hue. Four rooms.", 555.89, 790.78, serif(23.45, -0.003, PAPER)],
];

interface Room {
  readonly photo: PhotoName;
  readonly crop?: PhotoOptions;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  /** The numeral on its white pill, and where they stand. */
  readonly number: readonly [text: string, x: number, baseline: number, size: number];
  readonly pill: readonly [x: number, y: number, w: number, h: number];
  readonly name: readonly [text: string, x: number, baseline: number, size: number];
}

const ROOMS: readonly Room[] = [
  {
    photo: "living", crop: { zoom: 1.08, focus: [0.6, 0.6] }, x: 79.89, y: 141.82, w: 427.8, h: 669.6,
    number: ["i", 108.98, 177.98, 15.9], pill: [94.89, 156.72, 33, 30.4], name: ["Living", 94.78, 785.85, 25.1],
  },
  {
    photo: "library", crop: { zoom: 1.1, focus: [0.55, 0.7] }, x: 1080.49, y: 141.82, w: 428, h: 669.4,
    number: ["iv", 1109.04, 177.98, 15.45], pill: [1095.29, 156.72, 41.8, 30.4], name: ["Library", 1094.72, 786.22, 25.1],
  },
  {
    photo: "kitchen", crop: { zoom: 1.04, focus: [0.5, 0.5] }, x: 530.29, y: 410.22, w: 253.4, h: 203.4,
    number: ["ii", 553.48, 439.74, 14.48], pill: [542.49, 420.72, 31, 26.6], name: ["Kitchen", 542.32, 595.39, 18.25],
  },
  {
    photo: "bedroom", crop: { zoom: 1.3, focus: [0.5, 0.15] }, x: 804.39, y: 410.22, w: 253.4, h: 203.4,
    number: ["iii", 826.53, 439.46, 14.46], pill: [815.29, 420.72, 35, 26.6], name: ["Bedroom", 815.57, 595.3, 17.95],
  },
];
const CORNER = 4;

function room(stage: Stage, { photo, crop, x, y, w, h, number, pill, name }: Room): void {
  stage.photo(photo, x, y, w, h, { ...crop, radius: CORNER });
  // Dark towards the floor, so the name can be read.
  stage.clipped(x, y, w, h, CORNER, () =>
    stage.rect(x, y + h * 0.6, w, h * 0.4, stage.linear(0, y + h * 0.6, 0, y + h, [[0, "rgba(10, 20, 15, 0)"], [1, "rgba(10, 20, 15, 0.45)"]])));
  stage.frame(x, y, w, h, CORNER, 1, "#141d18");
  const [px, py, pw, ph] = pill;
  stage.card(px, py, pw, ph, ph / 2, PAPER);
  stage.text(number[0], number[1], number[2], serif(number[3], 0, INK));
  stage.text(name[0], name[1], name[2], serif(name[3], -0.005, PAPER));
}

/** "Quiet interiors.": four rooms and the green they share. */
export const INTERIORS: Slide = {
  width: 1588,
  height: 890.7,
  draw(stage) {
    stage.clipped(0, 0, this.width, this.height, 22, () => {
      stage.rect(0, 0, this.width, this.height, SAGE);
      for (const y of [83.42, 828.42]) stage.rect(80.09, y, 1429.7, HAIR, VERDE, 0.18);
      stage.stroke(new Path2D("M82.09 59.22L89.89 41.32L97.89 59.22M84.49 53.82H95.49"), 1.25, INK);
      stage.rect(79.49, 111.12, 35.3, HAIR, GOLD);
      typeset(stage, LINES);
      stage.disc(848.49, 341.52, 5.4, GOLD);
      for (const each of ROOMS) room(stage, each);
      stage.card(529.89, 626.12, 527.7, 185.2, CORNER, VERDE);
      stage.rect(554.79, 650.32, 27.6, HAIR, GOLD, 0.8);
      typeset(stage, SWATCH_LINES);
    });
  },
};
