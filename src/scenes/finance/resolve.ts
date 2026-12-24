/**
 * How the finance report appears: every part of it runs through the same burn, from the cream of the page over orange
 * and blue to its own colour, the top of the slide first and the band of figures last. The colours were read off the
 * film frame by frame; `resolve.json` holds them as small grids (ground, band, picture panels) and as one colour a
 * frame (words and rules).
 */
import { withAlpha } from "../../engine/color.ts";
import type { Stage, Stop } from "../../engine/stage.ts";
import { sample, type Keys } from "../../engine/track.ts";
import {
  BAND, BAND_GREEN, BAND_LINE, BAND_SQUARE, bandRules, dot, FINANCE_REPORT, type Ink, INKS, PICTURE, PICTURE_SQUARE, PICTURES, PILL, PILLS, pictures, pills,
  TITLE_SQUARE, trace, UPRIGHTS, WORDS,
} from "../../slides/finance-report.ts";
import { F, SQUARE, squares } from "../../slides/finance-house.ts";
import { C } from "../../palette.ts";
import { type Grid, paintGrid } from "./grid.ts";
import data from "./resolve.json" with { type: "json" };

/** First frame of the burn, and the first on which nothing of it is left. */
export const BURN = { from: 500, to: 526 };
const { width: WIDTH, height: HEIGHT } = FINANCE_REPORT;

/** A grid with its colours frame by frame. */
interface BurningGrid extends Omit<Grid, "rows"> {
  readonly frames: readonly Grid["rows"][];
}
const at = ({ x, y, frames }: BurningGrid, frame: number): Grid => ({ x, y, rows: frames[frame - BURN.from] });

/** One colour per frame from `from` on, and the colour of the glow around it. */
interface Fuse {
  readonly from: number;
  readonly core: string;
  readonly halo?: string;
}
const INK_FUSES: Partial<Record<Ink, Fuse>> = { ...data.inks, pillInk: data.shapes.pillInk };

const colorAt = (colors: string, from: number, frame: number, final: string): string => {
  const color = colors.split(" ")[Math.max(0, frame - from)];
  return color ? `#${color}` : final;
};
/** The title and the paragraph under it slide in from the left; the paragraph is one frame behind. Offsets in slide units. */
const TITLE_SHIFT: Keys = [
  [501, -185.7], [502, -122.2], [503, -97.8], [504, -78.9], [505, -63.9], [506, -51.8], [507, -41.9], [508, -33.6], [509, -26.5],
  [510, -20.7], [511, -15.7], [512, -11.6], [513, -8.1], [514, -5.5], [515, -3.6], [516, -1.8], [517, -0.8], [518, -0.3], [519, 0],
];
const PARAGRAPH_SHIFT: Keys = [
  [502, -178], [503, -121.6], [504, -98.5], [505, -79.1], [506, -64.2], [507, -52], [508, -42], [509, -33.6], [510, -26.6],
  [511, -20.6], [512, -15.7], [513, -11.4], [514, -8.2], [515, -5.6], [516, -3.4], [517, -1.9], [518, -0.9], [519, -0.3], [520, 0],
];
const shiftOf = (ink: Ink, frame: number): number =>
  ink === "title" ? sample(TITLE_SHIFT, frame) : ink === "paragraph" ? sample(PARAGRAPH_SHIFT, frame) : 0;

/** The words of the band burn thick: extra width of their strokes and of the glow around them, and its softness. */
const SWELL: Keys = [[500, 4], [504, 5], [507, 3.5], [510, 0]];
const GLOW: Keys = [[500, 9], [505, 11], [509, 5], [512, 0]];
/** The big figures keep theirs for longer, and whiten from the inside: first where strokes meet, then along them. */
const FIGURE_GLOW: Keys = [[500, 9], [505, 11], [509, 7], [514, 6], [517, 0]];
const WHITE_HOT = "#fdeedb";
/** Units at the edge of a stroke that are not white yet. */
const STILL_GREEN: Keys = [[507, 6.4], [508, 5], [509, 4.4], [510, 3.4], [511, 2.5], [512, 1.5], [514, 0.9], [516, 0]];
/** Where the first white shows, as small diamonds: middle, width and height. They grow until the strokes have caught up. */
const SPARKS = [
  [76.0, 926.3, 15.5, 12.9], [75.7, 956.9, 14.2, 12.9], [76.0, 989.1, 14.2, 11.6], [123.7, 930.9, 7.7, 9.0],
  [179.6, 955.6, 9.0, 16.8], [217.3, 985.6, 9.0, 7.7], [288.8, 929.2, 5.2, 7.7], [289.0, 956.9, 6.5, 14.2],
  [288.4, 984.9, 3.9, 6.5], [463.8, 958.0, 11.6, 11.6], [522.8, 959.3, 9.0, 16.8], [595.2, 985.6, 9.0, 7.7],
  [669.8, 956.4, 6.5, 3.9],
] as const;
const SPARK_SIZE: Keys = [[506, 0], [507, 0.65], [508, 0.9], [509, 1.15], [510, 1.35], [511, 1.35], [514, 1], [515, 0]];
/** The rules of the band are thicker too. */
const RULE_SWELL: Keys = [[500, 3.5], [507, 3], [510, 1], [512, 0]];
const SOFTNESS: Keys = [[500, 2.4], [503, 2.8], [506, 1.8], [509, 0.7], [511, 0]];
const THICK: readonly Ink[] = ["figure", "country", "pillInk"];

function diamond(x: number, y: number, right: number, down: number): Path2D {
  const path = new Path2D();
  path.moveTo(x - right, y);
  path.lineTo(x, y - down);
  path.lineTo(x + right, y);
  path.lineTo(x, y + down);
  path.closePath();
  return path;
}

function words(stage: Stage, frame: number): void {
  const burning = WORDS.flatMap((word) => {
    const fuse = INK_FUSES[word.ink];
    if (!fuse || frame < fuse.from) return [];
    return trace(word, shiftOf(word.ink, frame)).map((path) => ({
      path,
      core: colorAt(fuse.core, fuse.from, frame, INKS[word.ink]),
      halo: fuse.halo && colorAt(fuse.halo, fuse.from, frame, ""),
      swell: THICK.includes(word.ink) ? sample(SWELL, frame) : 0,
      glow: sample(word.ink === "figure" ? FIGURE_GLOW : GLOW, frame),
      whitens: word.ink === "figure",
      upper: word.y < BAND,
    }));
  });
  const softness = sample(SOFTNESS, frame);
  stage.blurred(softness, (soft) => {
    soft.ctx.lineJoin = "round";
    for (const { path, halo, swell, glow } of burning) if (halo && glow > 0) soft.stroke(path, swell + glow, halo, 0.8);
    for (const { path, core, swell } of burning) {
      if (swell > 0) soft.stroke(path, swell, core);
      soft.fill(path, core);
    }
  });
  const green = sample(STILL_GREEN, frame);
  if (green > 0 && frame >= STILL_GREEN[0][0]) {
    for (const { path, core, whitens } of burning) {
      if (!whitens) continue;
      stage.clippedTo(path, () => {
        stage.fill(path, WHITE_HOT);
        stage.stroke(path, 2 * green, core);
      });
    }
  }
  const size = sample(SPARK_SIZE, frame) / 2;
  if (size > 0) for (const [x, y, w, h] of SPARKS) stage.fill(diamond(x, y, w * size, h * size), WHITE_HOT);
  // The words above the band are sharp again two frames in.
  if (softness > 0 && frame >= BURN.from + 2) for (const { path, core, upper } of burning) if (upper) stage.fill(path, core, 0.7);
}

/** How much of the glowing red still lies over the photographs, at four heights from their top to their bottom. */
const RED = "#fe3300";
const RED_ROWS = [0.13, 0.37, 0.61, 0.86];
const RED_LEFT: readonly (readonly [frame: number, rows: readonly number[]])[] = [
  [508, [0.745, 0.807, 0.863, 0.929]], [509, [0.71, 0.762, 0.806, 0.869]], [510, [0.667, 0.708, 0.742, 0.797]],
  [511, [0.62, 0.652, 0.678, 0.719]], [512, [0.573, 0.597, 0.614, 0.648]], [513, [0.522, 0.544, 0.556, 0.581]],
  [514, [0.469, 0.487, 0.492, 0.493]], [515, [0.416, 0.433, 0.434, 0.419]], [516, [0.365, 0.378, 0.376, 0.365]],
  [517, [0.309, 0.322, 0.317, 0.312]], [518, [0.259, 0.269, 0.264, 0.264]], [519, [0.207, 0.217, 0.213, 0.213]],
  [520, [0.156, 0.166, 0.16, 0.163]], [521, [0.105, 0.113, 0.109, 0.114]], [522, [0.063, 0.063, 0.062, 0.07]],
  [523, [0.017, 0.012, 0.013, 0.02]],
];
/** The red still turns to blue near the bottom of the pictures when they come through. */
const COLD: Keys = [[508, 0.42], [509, 0.3], [510, 0.2], [511, 0.13], [512, 0.07], [513, 0]];

function panels(stage: Stage, frame: number): void {
  if (frame < RED_LEFT[0][0]) {
    PICTURES.forEach(({ x }, i) => paintGrid(stage, at(data.panels[i], frame), x, PICTURE.y, PICTURE.w, PICTURE.h));
    return;
  }
  pictures(stage);
  const red = RED_LEFT.find(([at]) => at === frame)?.[1];
  if (!red) return;
  const height = (share: number) => PICTURE.y + PICTURE.h * share;
  const veil = stage.linear(0, PICTURE.y, 0, height(1), RED_ROWS.map((share, i): Stop => [share, withAlpha(RED, red[i])]));
  const cold = stage.linear(0, height(0.4), 0, height(1), [[0, "rgba(82, 82, 130, 0)"], [1, `rgba(82, 82, 130, ${sample(COLD, frame)})`]]);
  for (const { x } of PICTURES) {
    stage.rect(x, PICTURE.y, PICTURE.w, PICTURE.h, veil);
    stage.rect(x, height(0.4), PICTURE.w, PICTURE.h * 0.6, cold);
  }
}

const shape = (name: keyof typeof data.shapes, frame: number, final: string): string =>
  colorAt(data.shapes[name].core, data.shapes[name].from, frame, final);

const RIM: Keys = [[500, 4], [505, 6], [508, 9]];

/** The band stands out from the card by a few units while it burns: a pale rim, and a rule under the first three columns. */
export function burningRim(stage: Stage, frame: number, corner: number): void {
  const rim = sample(RIM, frame);
  stage.card(-rim, BAND, WIDTH + 2 * rim, HEIGHT + rim - BAND, [0, 0, corner + rim, corner + rim], shape("halo", frame, C.cream));
  const footer = data.shapes.footer.core.split(" ")[frame - BURN.from];
  if (footer) stage.line(16, HEIGHT + 4, UPRIGHTS[2], HEIGHT + 4, 6, `#${footer}`);
}

/** The report in the middle of its burn. */
export function burningReport(stage: Stage, frame: number): void {
  stage.rect(0, 0, WIDTH, BAND, F.pine);
  stage.rect(0, BAND, WIDTH, HEIGHT - BAND, BAND_GREEN);
  if (frame < BURN.from + data.ground.frames.length) paintGrid(stage, at(data.ground, frame), 0, 0, WIDTH, BAND);
  if (frame < BURN.from + data.band.frames.length) paintGrid(stage, at(data.band, frame), 0, BAND, WIDTH, HEIGHT - BAND);
  bandRules(stage, shape("rule", frame, BAND_LINE), shape("uprights", frame, BAND_LINE), sample(RULE_SWELL, frame));
  panels(stage, frame);
  pills(stage, shape("pill", frame, "#f4f2f2"), shape("tick", frame, "#d0efe3"));
  const edge = shape("pillEdge", frame, "");
  if (edge) for (const { x, w } of PILLS) stage.frame(x, PILL.y, w, PILL.h, PILL.radius, 5, edge);
  if (frame > BURN.from) dot(stage, colorAt(data.inks.strong.core, BURN.from, frame, INKS.strong));
  words(stage, frame);
  if (frame >= data.shapes.titleSquare.from) {
    const [x, y] = TITLE_SQUARE;
    stage.rect(x + sample(TITLE_SHIFT, frame), y, SQUARE, SQUARE, shape("titleSquare", frame, F.yellow));
  }
  if (frame >= RED_LEFT[0][0]) squares(stage, [PICTURE_SQUARE]);
  squares(stage, [BAND_SQUARE], shape("bandSquare", frame, F.yellow));
}
