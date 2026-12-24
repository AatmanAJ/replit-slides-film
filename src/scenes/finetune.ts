/**
 * 1518-1671: "Finetune your Slides" in a row of chips; a pointer comes out of the last one, crosses to an
 * editor's toolbar and presses Edit, and the line ends "with AI".
 */
import type { Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawFlatPointer } from "../parts/pointer.ts";
import data from "../tracks/finetune.json" with { type: "json" };
import { drawFinetuneChip, drawSlidesChip, drawYour } from "./finetune/row.ts";
import { drawToolbar, drawWithAI } from "./finetune/toolbar.ts";

const track = new Tracks(data);

/** The camera cuts in on the last chip, and then across to the toolbar. */
const CLOSE_UP = 1582;
const TOOLBAR = 1609;
/** What is left of "with AI" comes out from behind the toolbar. */
const WITH_AI = 1645;

/** The pointer, once it is out of the disc. */
const POINTER = "#ff3b00";

export function draw(stage: Stage, frame: number): void {
  stage.background(C.sand);
  if (frame < CLOSE_UP) {
    drawFinetuneChip(stage, track, frame);
    if (frame >= track.start("your.x")) drawYour(stage, track.at("your.x", frame));
  }
  if (frame >= TOOLBAR) {
    if (frame >= WITH_AI) drawWithAI(stage, track.at("ai.x", frame));
    drawToolbar(stage, track, frame);
  }
  const pointer = track.spans("pointer.x", frame)
    ? track.group("pointer", ["x", "y", "turn", "scale"], frame)
    : undefined;
  if (pointer) drawFlatPointer(stage, POINTER, pointer);
  if (frame >= track.start("slides.right") && frame < TOOLBAR) drawSlidesChip(stage, track, frame, pointer);
}
