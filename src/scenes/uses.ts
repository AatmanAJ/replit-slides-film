/**
 * 1291-1517. What the slides are for: three decks drop in one after another, each followed by its heading, between two
 * hairlines that run the height of the frame. Then "Whatever you need" in its box, and the first frame of "Finetune".
 */
import { HEIGHT, type Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { place, type Plate } from "../slides/axis/plate.ts";
import { PROPERTIES } from "../slides/axis/properties.ts";
import { RAISING } from "../slides/axis/raising.ts";
import { STUDIO_REPORT } from "../slides/axis/studio-report.ts";
import type { Slide } from "../slides/slide.ts";
import data from "../tracks/uses.json" with { type: "json" };
import { throughWindow, WINDOW } from "./compare/window.ts";
import { drawHeading, type Heading } from "./uses/heading.ts";
import { drawWhatever } from "./uses/whatever.ts";

const tracks = new Tracks(data);

interface Shot {
  readonly from: number;
  readonly slide: Slide;
  readonly plate: Plate;
  readonly x: number;
  readonly scale: number;
  /** Track with the top of the slide. */
  readonly y: string;
  readonly heading: Heading;
  /** Track with the top of the heading's bars; its first key is the frame the heading comes in on. */
  readonly headingY: string;
}

const SHOTS: readonly Shot[] = [
  {
    from: 1291, slide: STUDIO_REPORT, plate: { radius: 18, edge: { width: 1.2, color: "rgba(70, 62, 52, 0.24)" } },
    x: 340.02, scale: 0.96863, y: "studio.y",
    heading: { text: "Internal presentations", size: 81.41, x: 584.97, bars: [558.65, 1371.65], turns: 1322 }, headingY: "internal.top",
  },
  {
    from: 1351, slide: RAISING, plate: { radius: 18, edge: { width: 1.25, color: "#605a57" } },
    x: 319.38, scale: 1.00715, y: "raising.y",
    heading: { text: "Pitch decks", size: 81.95, x: 761.25, bars: [716.4, 1199.1], turns: 1382.1 }, headingY: "pitch.top",
  },
  {
    from: 1411, slide: PROPERTIES, plate: { radius: 16, corners: "#d8d3cc" },
    x: 332.56, scale: 0.9834, y: "properties.y",
    heading: { text: "Portfolios", size: 81.95, x: 795.77, bars: [747.8, 1167.65], turns: 1441.3 }, headingY: "portfolios.top",
  },
];
const WHATEVER_FROM = 1470;
const FINETUNE_FROM = 1517;

/** The two uprights. On the first frame the two level lines of the shot before still cross them. */
const RAIL = { width: 2, color: "rgba(24, 24, 20, 0.39)" } as const;
const WINDOW_UNTIL = 1291;

function drawShot(stage: Stage, shot: Shot, frame: number): void {
  const { slide, plate, x, scale, y, heading, headingY } = shot;
  place(stage, slide, { x, y: tracks.at(y, frame), scale }, plate);
  if (frame >= tracks.start(headingY)) drawHeading(stage, heading, tracks.at(headingY, frame), frame);
}

export function draw(stage: Stage, frame: number): void {
  if (frame >= FINETUNE_FROM) {
    stage.background(C.white);
    stage.text("Finetune", 473.2, 605.5, { font: "deckBook", size: 257.8, tracking: -0.022, color: "#1b1b1b" });
    return;
  }
  stage.background(C.shell);
  const [left, right] = [tracks.at("rail.left", frame), tracks.at("rail.right", frame)];
  const shot = SHOTS.findLast(({ from }) => frame >= from);
  if (frame >= WHATEVER_FROM) drawWhatever(stage, tracks, frame);
  else if (shot && frame <= WINDOW_UNTIL) throughWindow(stage, { ...WINDOW, left, right }, () => drawShot(stage, shot, frame));
  else if (shot) drawShot(stage, shot, frame);
  for (const x of [left, right]) stage.line(x, 0, x, HEIGHT, RAIL.width, RAIL.color);
}
