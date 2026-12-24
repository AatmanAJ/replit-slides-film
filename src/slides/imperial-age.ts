import type { Stage, TextStyle } from "../engine/stage.ts";
import { type Line, typeset } from "../scenes/decks/typeset.ts";
import type { Slide } from "./slide.ts";

const NIGHT = "#0d0d0d";
const RED = "#f6405c";
const BRIGHT = "#ffffff";
const SOFT = "#969696";

const TITLE: TextStyle = { font: "inter700", size: 50.5, tracking: -0.039, color: BRIGHT };
const BODY: TextStyle = { font: "inter400", size: 8.72, tracking: -0.028, color: SOFT };
const NOTE: TextStyle = { font: "inter400", size: 6.6, tracking: -0.046, color: SOFT };
const figure = (color: string): TextStyle => ({ font: "inter700", size: 17.2, tracking: -0.028, color });
/** The small capitals. */
const mono = (size: number, tracking: number, color: string): TextStyle => ({ font: "mono700", size, tracking, color });
const HEADING = mono(6, 0.13, "#4d4d4d");

const LINES: readonly Line[] = [
  ["THE ATLAS QUARTERLY · CHAPTER 01", 25.4, 16.4, mono(6.13, 0.2145, "#808080")],
  ["04 / 24", 600.9, 16.2, mono(5.83, 0.2563, "#7d7d7d")],
  ["CHAPTER ONE — A CENTURY OF EMPIRES", 38.4, 53.5, mono(6.16, 0.2312, "#c13f51")],
  ["The Imperial", 16.4, 107.8, TITLE],
  ["Age", 16.4, 156.2, TITLE],
  ["Between the Congress of Vienna and the guns of", 16.2, 183.6, BODY],
  ["August, the world was redrawn in the language of", 16.2, 196.8, BODY],
  ["empire — charted, claimed, and catalogued by", 16.2, 210, BODY],
  ["a", 199.2, 210, { ...BODY, color: "#caa3a3" }],
  ["handful of capitals that believed history belonged to", 16.2, 223.3, BODY],
  ["them.", 16.2, 236.5, BODY],
  ["PERIOD", 16.2, 298.9, HEADING],
  ["1815–1914", 16.5, 319.1, figure(BRIGHT)],
  ["Vienna to Sarajevo — the long peace", 16.2, 330.3, NOTE],
  ["of empire.", 16.2, 339, NOTE],
  ["REACH", 136.4, 298.9, HEADING],
  ["84%", 136.6, 319.1, figure(RED)],
  ["of the globe under colonial or", 136.6, 330.3, NOTE],
  ["imperial rule by 1914.", 136.4, 339, NOTE],
  ["CAPITALS", 256.2, 298.9, HEADING],
  ["Six", 256.6, 319.1, figure(BRIGHT)],
  ["London · Paris · Berlin · Vienna ·", 256.4, 330.3, NOTE],
  ["St Petersburg · Constantinople.", 256.6, 339, NOTE],
  ["THE IMPERIAL AGE · SECTION 01", 16.4, 357.4, mono(6.02, 0.1375, "#505050")],
  ["04 / 24", 605.4, 357.5, mono(5.26, 0.2285, "#777777")],
];
/** Set over the photograph. */
const PLATE_LINES: readonly Line[] = [
  ["PLATE I", 393, 52.4, mono(4.82, 0.2252, "#aaa9a4")],
  ["EXHIBIT 04 B", 573.8, 55.3, mono(5.55, 0.1264, "#c1c0c0")],
  ["The west colonnade at first light.", 393.6, 321.8, { font: "inter500", size: 6.84, tracking: 0, color: "#dbdbd7" }],
  ["PHOTOGRAPHED C. 1887 · ARCHIVE 0341 B", 392.8, 332.4, mono(5.5, 0.0945, "#747474")],
];

/** The photograph's frame, and how far the picture is moved up inside it. */
const PLATE = { x: 385.3, y: 39.5, width: 251, height: 302, radius: 5, lift: 27 } as const;

function plate(stage: Stage): void {
  const { x, y, width, height, radius, lift } = PLATE;
  stage.clipped(x, y, width, height, radius, () => {
    stage.rect(x, y, width, height, "#1b1b19");
    stage.photo("palace", x, y - lift, width, height, {});
    // A pale morning sky over our darker one, then the shade that carries the captions.
    stage.rect(x, y, width, height, stage.linear(0, y, 0, y + height, [
      [0, "#c9c2bb00"], [0.12, "#c9c2bb60"], [0.26, "#c9c2bb66"], [0.36, "#c9c2bb18"], [0.8, "#c9c2bb18"], [0.86, "#c9c2bb00"],
    ]));
    stage.rect(x, y, width, height, stage.linear(0, y, 0, y + height, [
      [0, "#1a1a18b0"], [0.2, "#1a1a1830"], [0.3, "#1a1a1800"], [0.55, "#1a1a1800"], [0.78, "#1a1a18a0"], [0.86, "#1a1a18ff"], [1, "#161616ff"],
    ]));
  });
  stage.card(562, 46.5, 67.3, 13.3, 2.2, "#242122");
  stage.disc(569.3, 53.4, 1.35, RED);
}

/** "The Imperial Age.": white type on black beside an old photograph. */
export const IMPERIAL_AGE: Slide = {
  width: 653.5,
  height: 367.9,
  draw(stage) {
    stage.rect(0, 0, this.width, this.height, NIGHT);
    stage.disc(18.5, 14.1, 2.1, RED);
    stage.line(16.2, 26.6, 636.3, 26.6, 0.6, BRIGHT, 0.06);
    stage.line(16.2, 51.2, 32.2, 51.2, 0.9, RED, 0.75);
    stage.line(16.2, 283.1, 361.7, 283.1, 0.6, BRIGHT, 0.08);
    stage.line(16.2, 346.4, 636.3, 346.4, 0.6, BRIGHT, 0.05);
    stage.disc(117.2, 152.6, 5, RED);
    typeset(stage, LINES);

    plate(stage);
    typeset(stage, PLATE_LINES);

    stage.line(513.6, 355.3, 599.5, 355.3, 1.2, "#262626");
    stage.line(513.6, 355.3, 527.6, 355.3, 1.8, "#c43b51");
  },
};
