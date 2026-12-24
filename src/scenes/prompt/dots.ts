import { withAlpha } from "../../engine/color.ts";
import type { Paint, Stage, Stop } from "../../engine/stage.ts";
import { hold, Tracks } from "../../engine/track.ts";
import { C } from "../../palette.ts";
import { shine } from "../../parts/light.ts";
import data from "../../tracks/prompt.json" with { type: "json" };

const track = new Tracks(data);

/** The dots stand in cells; the width of a cell, which is also a dot's diameter, is the unit of everything below. */
const [COLUMNS, ROWS] = [18, 10];
/** Reaches past every dot, from either wave's origin. */
const FIELD = 40;
/** Dots that have run together: column, row, columns, rows. */
const PILLS = [[1, 1, 2, 1], [7, 4, 2, 1], [3, 6, 1, 2], [14, 6, 1, 2], [0, 9, 2, 1], [10, 0, 1, 2]] as const;

/** Column `c` slides in from the right on frame FIRST_COLUMN + c; how far it still is from its place, by age. */
const FIRST_COLUMN = 459;
const SLIDE_IN = [0.755, 0.435, 0.3, 0.215, 0.14, 0.09, 0.05, 0.03, 0.01];

/** The dots turn from cyan to the next slide's green. */
const COLORS: readonly (readonly [frame: number, color: string])[] = [
  [468, "#30f5ff"], [469, "#2ad2d4"], [470, "#25b5b4"], [471, "#1f9d98"], [472, "#1b887f"], [473, "#18766a"], [474, "#136658"],
  [475, "#105949"], [476, "#0f5041"], [477, "#0c4737"], [478, "#0b412f"], [479, "#0a402d"], [480, "#093d2d"],
];

/** Two waves of colour cross the field, one after the other; the dots show only where a wave stands. Opacity by place. */
const WAVE = { angle: -59.2, reach: 8, crest: [
  [-6.86, 0], [-5.71, 0.12], [-4.57, 0.265], [-3.43, 0.475], [-2.29, 0.687], [-1.14, 0.834], [0, 0.861], [1.14, 0.771], [2.29, 0.586],
  [3.43, 0.374], [4.57, 0.19], [5.71, 0.075], [6.86, 0.019], [8, 0],
] } as const;
/** The second wave is a ripple that spreads from above the upper right corner: its middle, and its flattening. */
const RIPPLE = { x: 18.1, y: -2.31, stretch: 1.489, edge: [
  [-9, 0.995], [-7.96, 0.986], [-6.93, 0.968], [-5.89, 0.938], [-4.86, 0.883], [-3.82, 0.802], [-2.79, 0.691], [-1.75, 0.547],
  [-0.71, 0.405], [0.32, 0.27], [1.36, 0.156], [2.39, 0.082], [3.43, 0.035], [4.46, 0.011], [5.5, 0],
] } as const;

const PANEL = { x: 965.9, y: 531.2, aspect: 1.7248, corner: 0.0455 };

/** Light shines from behind the dots while they are small: a wide blue glow, a tight cyan one, and blue in the dots themselves. */
const HALO = [
  { color: "#077bff", blur: 4.4, share: 1 },
  { color: "#07ffff", blur: 0.5, share: 0.2 },
  { color: "#3088dd", blur: 0, share: 0.18 },
] as const;

/** The next slide's ground: a round-cornered panel that opens until it fills the frame. */
export function drawPanel(stage: Stage, frame: number): void {
  if (frame < track.start("panel.width")) return;
  const width = track.at("panel.width", frame);
  const height = width / PANEL.aspect;
  stage.card(PANEL.x - width / 2, PANEL.y - height / 2, width, height, width * PANEL.corner, C.cream);
}

export function drawDots(stage: Stage, frame: number): void {
  const { x, y, width } = track.group("dots", ["x", "y", "width"], frame);
  stage.within({ x, y, scale: width }, () => {
    shine(stage, HALO, track.at("halo", frame), (light, { color }) => paintDots(light, color, frame));
    paintDots(stage, hold(COLORS, frame), frame);
  });
}

function paintDots(stage: Stage, color: string, frame: number): void {
  stage.masked((layer) => paintWaves(layer, color, frame), (mask) => dotsAt(mask, frame));
}

function dotsAt(stage: Stage, frame: number): void {
  const { width, height } = track.group("dots", ["width", "height"], frame);
  const rowHeight = height / width;
  const add = (column: number, row: number, columns: number, rows: number): void => {
    const age = frame - FIRST_COLUMN - column - columns + 1;
    if (age < 0) return;
    const [left, right] = [leftOf(column, frame), leftOf(column + columns - 1, frame) + 1];
    stage.card(left, (row + 0.5) * rowHeight - 0.5, right - left, (rows - 1) * rowHeight + 1, 0.5, "#000000");
  };
  for (let row = 0; row < ROWS; row++) for (let column = 0; column < COLUMNS; column++) add(column, row, 1, 1);
  for (const [column, row, columns, rows] of PILLS) add(column, row, columns, rows);
}

const leftOf = (column: number, frame: number): number => column + (SLIDE_IN[frame - FIRST_COLUMN - column] ?? 0);

function paintWaves(stage: Stage, color: string, frame: number): void {
  const crest = track.at("wave", frame);
  stage.within({ x: 0, y: 0, rotate: WAVE.angle }, () => {
    const across = WAVE.crest.map(([at, alpha]): Stop => [(at + WAVE.reach) / (2 * WAVE.reach), withAlpha(color, alpha)]);
    paintAll(stage, stage.linear(crest - WAVE.reach, 0, crest + WAVE.reach, 0, across));
  });
  const front = track.at("ripple", frame);
  stage.within({ x: RIPPLE.x, y: RIPPLE.y }, () => {
    stage.ctx.scale(1, 1 / RIPPLE.stretch);
    const outer = front + RIPPLE.edge[RIPPLE.edge.length - 1][0];
    const outward = RIPPLE.edge.filter(([at]) => front + at > 0).map(([at, alpha]): Stop => [(front + at) / outer, withAlpha(color, alpha)]);
    if (outward.length > 1) paintAll(stage, stage.radial(0, 0, outer, outward));
  });
}

const paintAll = (stage: Stage, paint: Paint): void => stage.rect(-FIELD, -FIELD, FIELD * 2, FIELD * 2, paint);
