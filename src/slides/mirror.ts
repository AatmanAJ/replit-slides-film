import type { Stage } from "../engine/stage.ts";

/** Draws a group as its mirror image about the vertical line at `x`. */
export function mirrored(stage: Stage, x: number, draw: () => void): void {
  stage.ctx.save();
  stage.ctx.translate(2 * x, 0);
  stage.ctx.scale(-1, 1);
  draw();
  stage.ctx.restore();
}
