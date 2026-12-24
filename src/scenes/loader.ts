/**
 * 988-1052: the prompt that was sent dissolves. Its button turns into a violet dot, eight more dots fly in and together they
 * become the sign for "working on it", between the two halves of the film's promise. At the end the paper shrinks to a sheet.
 */
import type { Stage } from "../engine/stage.ts";
import { HEIGHT, WIDTH } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import analyzeData from "../tracks/analyze.json" with { type: "json" };
import data from "../tracks/loader.json" with { type: "json" };
import { drawTile } from "./analyze/tile.ts";
import { groundLight } from "./loader/ground.ts";
import { drawHeadline } from "./loader/headline.ts";
import { drawMark } from "./loader/mark.ts";
import { drawFlyingHand, drawSend } from "./loader/send.ts";

const tracks = new Tracks(data);
const sheet = new Tracks(analyzeData);

/** The dots come in over the edge of the frame. */
const DOTS = 989;
/** The paper's edges come into view: from here on it is a sheet on the cream ground. */
const SHEET = sheet.start("tile.size");

export function draw(stage: Stage, frame: number): void {
  const paper = groundLight(stage, frame);
  if (frame < SHEET) stage.rect(0, 0, WIDTH, HEIGHT, paper);
  else {
    stage.background(C.cream);
    drawTile(stage, sheet, frame, paper);
  }
  drawSend(stage, frame);
  if (frame >= DOTS) drawMark(stage, tracks, frame);
  drawFlyingHand(stage, frame);
  drawHeadline(stage, tracks, frame);
}
