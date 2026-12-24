import type { Stage, Stop } from "../../engine/stage.ts";
import { C } from "../../palette.ts";
import data from "./sun.json" with { type: "json" };

/** The colour of the glow at these distances from the middle, frame by frame. */
const RADII: readonly number[] = data.radii;
const FRAMES: Readonly<Record<string, readonly string[]>> = data.frames;
const REACH = 1000;

/** What is left of the collapsed slides: a yellow and orange sun that sinks into the paper within a second. */
export function drawSun(stage: Stage, frame: number): void {
  const colors = FRAMES[frame];
  if (!colors) return;
  const stops: Stop[] = RADII.map((radius, i) => [radius / REACH, colors[i]]);
  stage.rect(0, 0, 1920, 1080, stage.radial(960, 540, REACH, [...stops, [1, C.cream]]));
}
