/** 758-849: the pager opens into a pill that says "Or use your own brand template / and match your style". */
import { mixColor } from "../engine/color.ts";
import { clamp } from "../engine/ease.ts";
import type { LetterLook, Stage, TextStyle } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import data from "../tracks/brand.json" with { type: "json" };

const track = new Tracks(data);

const CENTRE_X = 959.4;
const ORANGE = "#ff5d37";
const INK = "#181614";

/** The seven dots of the pager as they were in the carousel; they stay in place and fade. */
const DOTS: readonly (readonly [x: number, radius: number, alpha: number])[] = [
  [694.6, 13.4, 0.12], [770.55, 16.1, 0.71], [852.35, 19.3, 1], [959.1, 33.05, 1], [1058.6, 16.96, 1], [1139.4, 16.07, 0.68], [1218.3, 13.2, 0.095],
];

/** The first line grows by a word every three frames. */
const FIRST: readonly (readonly [from: number, line: string])[] = [
  [777, "Or"], [780, "Or use"], [783, "Or use your"], [786, "Or use your own"], [789, "Or use your own brand"], [792, "Or use your own brand template"],
];
/** The second line is set a little wider than the first. */
const SECOND = { from: 810, line: "and match your style", tracking: -0.0447 };
const TRACKING = -0.0461;
/** Black runs through the first line from the left; this many letters are on their way from orange to black at a time. */
const SPREAD = 31;

function pill(stage: Stage, frame: number): void {
  const { y, width, height } = track.group("pill", ["y", "width", "height"], frame);
  stage.card(CENTRE_X - width / 2, y - height / 2, width, height, height / 2, C.white);
}

function dots(stage: Stage, frame: number): void {
  const y = track.at("pill.y", frame);
  for (const [x, radius, alpha] of DOTS) stage.disc(x, y, radius, ORANGE, alpha * track.at("dots.alpha", frame));
}

function lines(stage: Stage, frame: number): void {
  const style: TextStyle = { font: "deck", size: track.at("type.size", frame), tracking: TRACKING, color: ORANGE };
  const first = FIRST.findLast(([from]) => frame >= from);
  if (first) {
    const { x, y } = track.group("first", ["x", "y"], frame);
    const head = track.at("sweep.head", frame);
    const look = (i: number): LetterLook => ({ color: mixColor(ORANGE, INK, clamp((head - i) / SPREAD)) });
    stage.letters(first[1], x, y, style, look);
  }
  if (frame >= SECOND.from) {
    const { x, y } = track.group("second", ["x", "y"], frame);
    stage.text(SECOND.line, x, y, { ...style, tracking: SECOND.tracking });
  }
}

export function draw(stage: Stage, frame: number): void {
  stage.background(C.cream);
  pill(stage, frame);
  if (frame < FIRST[0][0]) dots(stage, frame);
  else lines(stage, frame);
}
