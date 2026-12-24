/** The white sheet the dots are on. It starts wider than the frame and shrinks to a small tile with round corners. */
import type { Paint, Stage } from "../../engine/stage.ts";
import type { Tracks } from "../../engine/track.ts";

/** The line round it grows and shrinks with it: a share of the side, and a little more. */
const LINE = { color: "#9f907e", share: 0.0026, least: 0.1 } as const;
/** Corner radius as a share of the side. */
const CORNER = 0.218;

export function drawTile(stage: Stage, tracks: Tracks, frame: number, paper: Paint = "#ffffff"): void {
  const { x, y, size } = tracks.group("tile", ["x", "y", "size"], frame);
  const box = [x - size / 2, y - size / 2, size, size, size * CORNER] as const;
  stage.card(...box, paper);
  stage.frame(...box, size * LINE.share + LINE.least, LINE.color);
}
