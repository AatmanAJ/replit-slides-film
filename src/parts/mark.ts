import type { Stage } from "../engine/stage.ts";
import outlines from "../tracks/mark.json" with { type: "json" };

/** A closed curve that runs smoothly through every point (Catmull-Rom). `points` is x, y, x, y… */
function smoothOutline(points: readonly number[]): Path2D {
  const count = points.length / 2;
  const at = (i: number) => {
    const k = ((i + count) % count) * 2;
    return [points[k], points[k + 1]] as const;
  };
  const path = new Path2D();
  path.moveTo(points[0], points[1]);
  for (let i = 0; i < count; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    path.bezierCurveTo(
      p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
      p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6,
      p2[0], p2[1],
    );
  }
  path.closePath();
  return path;
}

/** The mark at rest: three soft squares run together at their corners, one unit high, origin at its top left. */
const MARK = smoothOutline(outlines.rest);
/** While it is still liquid it has a shape of its own on every frame, in film pixels. */
const MORPH: Readonly<Record<string, readonly number[]>> = outlines.morph;

export function drawMark(stage: Stage, x: number, y: number, height: number, color: string): void {
  stage.within({ x, y, scale: height }, () => stage.fill(MARK, color));
}

/** The first drop, and the two that grow out of it. */
export function drawLiquidMark(stage: Stage, frame: number, color: string): void {
  stage.fill(smoothOutline(MORPH[frame]), color);
}

export const isLiquid = (frame: number): boolean => frame in MORPH;
