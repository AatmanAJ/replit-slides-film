import type { Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawLockup } from "../parts/lockup.ts";
import { drawLiquidMark, drawMark, isLiquid } from "../parts/mark.ts";
import logo from "../tracks/logo.json" with { type: "json" };

const track = new Tracks(logo);

/** Frame on which the big mark is swapped for the lockup. */
const LOCKUP = 267;

/** A drop splits into the three squares of the mark, which becomes the "Replit Slides" lockup. */
export function draw(stage: Stage, frame: number): void {
  stage.background(C.cream);
  if (isLiquid(frame)) drawLiquidMark(stage, frame, C.orange);
  else if (frame < LOCKUP) drawMark(stage, track.at("mark.x", frame), track.at("mark.y", frame), track.at("mark.height", frame), C.orange);
  else drawLockup(stage, frame - LOCKUP, { name: track.at("lift", frame), product: track.at("slides.lift", frame) });
}
