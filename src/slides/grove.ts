import { withAlpha } from "../engine/color.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import { lakePhone, morningPhone, PHONE, trailPhone } from "../scenes/decks/phones.ts";
import { type Line, typeset } from "../scenes/decks/typeset.ts";
import type { Slide } from "./slide.ts";

const INK = "#0c1624";
const DUSK = "#39546d";
const SLATE = "#3e4e5d";
const GREY = "#71787f";

/** One pixel of the 1920 wide page this slide was laid out on. */
const HAIR = 0.83;

const type = (font: TextStyle["font"]) => (size: number, tracking: number, color: string): TextStyle => ({ font, size, tracking, color });
const caps = type("inter600");
const body = type("inter400");

interface Feature {
  readonly number: string;
  readonly name: string;
  readonly detail: string;
  readonly y: number;
}
const FEATURES: readonly Feature[] = [
  { number: "01", name: "Offline maps", detail: "Topographic detail, ready before you go.", y: 469.59 },
  { number: "02", name: "Field weather", detail: "Hour-by-hour, written for the route.", y: 524.79 },
  { number: "03", name: "Quiet routes", detail: "Trails ranked by stillness and traffic.", y: 579.79 },
];

const PARAGRAPH = body(16.68, -0.0013, "#323c44");
const LINES: readonly Line[] = [
  ["Grove", 101.27, 58.02, type("frauncesTextItalic500")(20.86, -0.0188, INK)],
  ["FIELD COMPANION", 177.68, 55.31, caps(12.42, 0.315, SLATE)],
  ["ISSUE 05", 1095.57, 55.24, caps(12.52, 0.29, GREY)],
  ["MOBILE", 1232, 55.41, caps(12.55, 0.287, GREY)],
  ["SPRING EDITION", 1353.21, 55.42, caps(12.62, 0.282, GREY)],
  ["ON THE TRAIL", 129.65, 121.74, type("inter700")(13.55, 0.395, SLATE)],
  ["The wild,", 79.06, 221.88, type("fraunces500")(86.23, -0.0244, INK)],
  ["on hand.", 78.99, 303.97, type("frauncesItalic")(86.13, -0.0238, DUSK)],
  ["Grove is a quiet, premium companion for the trails you", 79.08, 359.57, PARAGRAPH],
  ["love — and the ones you have not yet found. Beautifully", 79.08, 385.65, PARAGRAPH],
  ["restrained, built for the long walk.", 79.08, 410.76, PARAGRAPH],
  ["GROVE — FIELD COMPANION", 79.07, 854.24, caps(13.14, 0.309, "#5d6a72")],
  ["available everywhere good walks begin", 783.26, 855.48, type("frauncesSmallItalic")(16.64, -0.0012, "#4c5b65")],
  ["V", 1490.74, 856.22, type("frauncesText600")(18.26, 0, INK)],
];

function features(stage: Stage): void {
  for (const { number, name, detail, y } of FEATURES) {
    stage.text(number, 79.31, y + 1.8, type("frauncesTextItalic")(14.95, 0.0055, "#1e3448"));
    stage.text(name, 115.58, y, caps(14.57, -0.005, INK));
    stage.text(detail, 115.48, y + 22, body(12.74, -0.0022, "#5f6871"));
  }
}

function backdrop(stage: Stage, width: number, height: number): void {
  stage.rect(0, 0, width, height, stage.linear(0, 0, 0, height, [
    [0, "#f3f8f9"], [0.11, "#f2f6fb"], [0.26, "#eef5f8"], [0.48, "#e9f0f6"], [0.7, "#e0ebf2"], [0.82, "#d9e6ef"], [0.97, "#d2e1eb"], [1, "#d2e1eb"],
  ]));
  // A bluish haze behind the phones.
  const haze = { x: 1289.38, y: 279.09, radius: 335 };
  stage.disc(haze.x, haze.y, haze.radius, stage.radial(haze.x, haze.y, haze.radius, [
    [0, withAlpha("#a7c3d8", 0.38)], [1, withAlpha("#a7c3d8", 0)],
  ]));
}

/** Lays a phone down by its middle. */
function place(stage: Stage, x: number, y: number, rotate: number, scale: number, draw: (stage: Stage) => void): void {
  stage.within({ x, y, rotate, scale }, () =>
    stage.within({ x: -PHONE.width / 2, y: -PHONE.height / 2 }, () => draw(stage)));
}

/** "The wild, on hand.": a walking app shown on three phones. */
export const GROVE: Slide = {
  width: 1584.3,
  height: 890,
  draw(stage) {
    stage.clipped(0, 0, this.width, this.height, 22, () => {
      backdrop(stage, this.width, this.height);
      for (const y of [79.09, 824.09]) stage.rect(79.38, y, 1426, HAIR, INK, 0.17);
      stage.rect(79.38, 116.29, 37.7, HAIR, INK, 0.5);
      stage.disc(84.48, 50.69, 5.65, stage.linear(79.38, 45.09, 89.38, 56.09, [[0, "#9eb5c4"], [1, "#5d768a"]]));
      for (const x of [1204.38, 1325.58]) stage.disc(x, 51.09, 0.9, GREY);
      typeset(stage, LINES);
      features(stage);
      place(stage, 852.18, 483.09, -9, 0.8425, trailPhone);
      place(stage, 1338.48, 483.09, 9, 0.8425, lakePhone);
      place(stage, 1095.58, 449.99, 0, 1, morningPhone);
    });
  },
};
