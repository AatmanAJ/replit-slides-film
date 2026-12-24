/**
 * 1053-1232: the dots work, on a tile that sits on the edge of the slide they read. "Analyzing reference…", "Extracting
 * brand…"; then two of them jump onto a blank slide, flood it with violet, and it opens as the finished one: "Applied your style".
 */
import { WIDTH, type Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawDotScreen, type DotScreen } from "../parts/dot-grid.ts";
import { drawDot, gridDots, LIT, neck, type Dot, type NeckShape } from "../parts/nine-dots.ts";
import { AXIS_COVER } from "../slides/axis/axis-cover.ts";
import { BRAND_GUIDE } from "../slides/axis/brand-guide.ts";
import { place, type Plate } from "../slides/axis/plate.ts";
import { PLURIBUS } from "../slides/axis/pluribus.ts";
import type { Slide } from "../slides/slide.ts";
import data from "../tracks/analyze.json" with { type: "json" };
import loaderData from "../tracks/loader.json" with { type: "json" };
import dots from "./analyze/dots.json" with { type: "json" };
import { drawEscape, drawRunaway } from "./analyze/escape.ts";
import { drawBlank, drawFlood, drawWash } from "./analyze/light.ts";
import { drawStatus, type Status } from "./analyze/status.ts";
import { drawTile } from "./analyze/tile.ts";
import { throughWindow } from "./compare/window.ts";
import { groundLight } from "./loader/ground.ts";
import { drawHeadline } from "./loader/headline.ts";
import { drawMark } from "./loader/mark.ts";

const tracks = new Tracks(data);
const loader = new Tracks(loaderData);

/** The slide being read, from the frame it is there. */
interface Reading {
  readonly from: number;
  readonly track: string;
  readonly slide: Slide;
  readonly plate: Plate;
}

const READINGS: readonly Reading[] = [
  { from: 1103, track: "brand", slide: BRAND_GUIDE, plate: { radius: 9, inset: 1, edge: { width: 2, color: "#dad9d4" } } },
  { from: 1054, track: "pluribus", slide: PLURIBUS, plate: { radius: 10, inset: 0.3, edge: { width: 1.6, color: "#b3c1a9" } } },
];

/** The white dots over the slide. They reach a little over its edge, where the outer rows are cut in half. */
const SCREEN_REACH = 16;
const SCREEN: DotScreen = { left: -3.61, top: -17.11, pitch: 44.39, radius: 3.25, start: 1054, rows: dots };

type Line = Status & { readonly from: number; readonly to: number; readonly track: string };
const LINES: readonly Line[] = [
  { from: 1072, to: 1103, track: "analyzing", text: "Analyzing reference…", shimmers: [1079.1] },
  { from: 1103, to: 1131, track: "extracting", text: "Extracting brand…", shimmers: [1079.1, 1119.2] },
  { from: 1202, to: 1233, track: "applied", text: "Applied your style", shimmers: [1209.1] },
];

/** Frame from which the headlines of the shot before are gone. */
const HEADLINE_GONE = 1054;
/** The first mark stays until the tile has stopped rising; the next one comes in under it a few frames earlier. */
const FIRST_MARK_GONE = 1077;
const PATTERNS_FROM = 1072;
/** The two dots start to pull away. */
const ESCAPE = 1129;
/** The slide that was read has left, and a blank one comes in from the right. */
const RESULT = 1157;
const TEXT_IN_WINDOW = 1200;

export function draw(stage: Stage, frame: number): void {
  stage.background(C.cream);
  if (frame < RESULT) drawReading(stage, frame);
  else if (frame < TEXT_IN_WINDOW) drawResult(stage, frame);
  else drawInWindow(stage, frame);
}

function drawReading(stage: Stage, frame: number): void {
  const reading = READINGS.find(({ from }) => frame >= from);
  if (reading) {
    const { track, slide, plate } = reading;
    const at = tracks.group(track, ["x", "y", "scale"], frame);
    place(stage, slide, at, plate);
    stage.within(at, () => {
      const reach = 2 * SCREEN_REACH;
      stage.clipped(-SCREEN_REACH, -SCREEN_REACH, slide.width + reach, slide.height + reach, 0, () => drawDotScreen(stage, SCREEN, frame));
      stage.clipped(0, 0, slide.width, slide.height, plate.radius, () => drawWash(stage, frame));
    });
  }
  drawLine(stage, frame);
  drawTile(stage, tracks, frame, groundLight(stage, frame));
  if (frame >= ESCAPE) drawBreakingUp(stage, frame);
  else {
    if (frame >= PATTERNS_FROM) drawPattern(stage, frame);
    if (frame < FIRST_MARK_GONE) drawMark(stage, loader, frame);
  }
  if (frame < HEADLINE_GONE) drawHeadline(stage, loader, frame);
}

function drawLine(stage: Stage, frame: number): void {
  const line = LINES.find(({ from, to }) => frame >= from && frame < to);
  if (line) drawStatus(stage, line, tracks.group(line.track, ["middle", "baseline", "size"], frame), frame);
}

/** Opacity of the dots that take a rest. */
const PALE = 0.33;
const MIDDLE = 4;

/** The three ways the dots run together, in turn. */
const PATTERNS: readonly { readonly lit: readonly number[]; readonly necks: readonly (readonly [from: number, to: number, bow: number])[] }[] = [
  { lit: [2, 3, 4, 7, 8], necks: [[3, 7, 0.052], [2, 4, -0.076], [8, 4, 0.02]] },
  { lit: [0, 4, 5, 6, 8], necks: [[0, 4, 0.075], [6, 4, -0.019], [8, 4, 0.094]] },
  { lit: [0, 2, 4, 5, 6], necks: [[0, 4, 0.019], [6, 4, -0.076], [2, 4, -0.094]] },
];
/** Frames a pattern stays, and where the count starts. */
const PATTERN = { from: 1071.55, frames: 5.65 } as const;

/** A neck between two dots of the grid that stand next to each other on a slant. */
const slantNeck = (bow: number): NeckShape => [45, 0, 0.735, 0.56, 45, 0, 0.735, 0.5, 0.163, bow, 0.5, 0];

const gridAt = (frame: number): Dot[] => gridDots(tracks.group("grid", ["x", "y", "pitch", "radius"], frame));

function drawPattern(stage: Stage, frame: number): void {
  const nine = gridAt(frame);
  const { lit, necks } = PATTERNS[Math.floor((frame - PATTERN.from) / PATTERN.frames) % PATTERNS.length];
  for (const [i, dot] of nine.entries()) drawDot(stage, dot, LIT, lit.includes(i) ? 1 : PALE);
  for (const [from, to, bow] of necks) stage.fill(neck(nine[from], nine[to], slantNeck(bow)), LIT);
}

/** The dots of the grid that run away: the one at the upper left and the one at the lower left. */
const RUNAWAYS: readonly number[] = [0, 6];

function drawBreakingUp(stage: Stage, frame: number): void {
  const nine = gridAt(frame);
  for (const [i, dot] of nine.entries()) if (!RUNAWAYS.includes(i)) drawDot(stage, dot);
  stage.fill(neck(nine[8], nine[MIDDLE], slantNeck(0.02)), LIT);
  drawEscape(stage, tracks, nine[MIDDLE], frame);
}

const RESULT_PLATE = { radius: 16, edge: { width: 1.8, color: "rgba(70, 62, 52, 0.22)" } } as const satisfies Plate;
/** While the page is blank it has no line round it. */
const BLANK_PLATE: Plate = { radius: RESULT_PLATE.radius };
const LINE_FROM = 1172;
const RESULT_SCALE = 0.96648;

/** The two dots that land on the page, and the frames on which they are drawn out into streaks. */
const LANDINGS = [
  { track: "low2", from: 1157, streaks: [1157, 1159] },
  { track: "high2", from: 1160, streaks: [1160, 1161, 1162, 1163] },
] as const;
const LANDING = { radius: 22.95, gone: 1168 } as const;

function drawResult(stage: Stage, frame: number): void {
  const at = { ...tracks.group("axis", ["x", "y"], frame), scale: RESULT_SCALE };
  place(stage, AXIS_COVER, at, frame < LINE_FROM ? BLANK_PLATE : RESULT_PLATE);
  stage.within(at, () => {
    stage.clipped(0, 0, AXIS_COVER.width, AXIS_COVER.height, RESULT_PLATE.radius, () => {
      drawBlank(stage, frame);
      drawFlood(stage, frame);
    });
  });
  for (const { track, from, streaks } of LANDINGS) {
    if (frame < from || frame >= LANDING.gone) continue;
    drawRunaway(stage, tracks, track, LANDING.radius, frame, streaks.some((f) => f === frame));
  }
}

function drawInWindow(stage: Stage, frame: number): void {
  stage.background(C.shell);
  const { top, bottom } = tracks.group("window", ["top", "bottom"], frame);
  throughWindow(stage, { top, bottom, left: 0, right: WIDTH }, () => {
    stage.background(C.cream);
    drawResult(stage, frame);
    drawLine(stage, frame);
  });
}
