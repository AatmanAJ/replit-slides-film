import type { Stage } from "../../engine/stage.ts";
import type { Tracks } from "../../engine/track.ts";
import { C } from "../../palette.ts";

/** The dots pass from right to left as the carousel moves on; nine of them take part. */
const DOTS = Array.from({ length: 9 }, (_, i) => `dot${i}`);
const DOT = "#ff5b2f";
/** Height of the pill as a share of its width. */
const SHAPE = 0.314;

/** The white pill below the slides, with a row of orange dots of which the middle one is the largest. */
export function drawPager(stage: Stage, track: Tracks, frame: number): void {
  const { x, y, width } = track.group("pager", ["x", "y", "width"], frame);
  const height = width * SHAPE;
  stage.card(x - width / 2, y - height / 2, width, height, height / 2, C.white);
  for (const dot of DOTS) {
    if (frame < track.start(`${dot}.alpha`)) continue;
    const place = track.group(dot, ["x", "radius", "alpha"], frame);
    stage.disc(place.x, y, place.radius, DOT, place.alpha);
  }
}
