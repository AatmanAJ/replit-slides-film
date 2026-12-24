/** A rounded box drawn as one thin line, of which only some stretches show. Moving those stretches makes the line travel round the box. */
import type { Stage } from "../engine/stage.ts";

/**
 * A lit stretch of the outline, in turns: 0 is where the top side begins (after the top left corner), 0..1 runs once
 * round clockwise. `to` is always past `from`; both may run over 1.
 */
export interface Stretch {
  readonly from: number;
  readonly to: number;
}

export interface TravellingFrame {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** Top left, top right, bottom right, bottom left. */
  readonly radii: readonly [number, number, number, number];
  readonly thickness: number;
  readonly color: string;
  readonly lit: readonly Stretch[];
  /** Length over which each end of a stretch fades out, in turns. 0 cuts it off square. */
  readonly soft?: number;
}

/** A soft end is built from this many strokes, each a little longer and fainter than the one before. */
const SOFT_STEPS = 24;

/** Length of the outline, in the box's own units. */
export function outlineLength({ width, height, radii }: Pick<TravellingFrame, "width" | "height" | "radii">): number {
  const corners = radii.reduce((sum, r) => sum + r, 0);
  return 2 * (width + height) - corners * (2 - Math.PI / 2);
}

/** The outline as one closed path, clockwise from the start of the top side. */
function outline({ x, y, width, height, radii: [tl, tr, br, bl] }: TravellingFrame): Path2D {
  const [right, bottom] = [x + width, y + height];
  const path = new Path2D();
  path.moveTo(x + tl, y);
  path.lineTo(right - tr, y);
  path.arcTo(right, y, right, y + tr, tr);
  path.lineTo(right, bottom - br);
  path.arcTo(right, bottom, right - br, bottom, br);
  path.lineTo(x + bl, bottom);
  path.arcTo(x, bottom, x, bottom - bl, bl);
  path.lineTo(x, y + tl);
  path.arcTo(x, y, x + tl, y, tl);
  path.closePath();
  return path;
}

export function travellingFrame(stage: Stage, frame: TravellingFrame, alpha = 1): void {
  const { thickness, color, lit, soft = 0 } = frame;
  const path = outline(frame);
  const total = outlineLength(frame);
  const { ctx } = stage;
  /** Shows the outline from `from` to `to` turns and nothing else. */
  const stretch = (from: number, to: number, opacity: number): void => {
    if (to <= from) return;
    const length = Math.min(1, to - from) * total;
    ctx.setLineDash([length, total - length]);
    ctx.lineDashOffset = -(((from % 1) + 1) % 1) * total;
    stage.stroke(path, thickness, color, opacity);
  };
  ctx.save();
  for (const { from, to } of lit) {
    if (!soft) {
      stretch(from, to, alpha);
      continue;
    }
    // Strokes that shrink from both ends pile up to a straight fade: after the nth, the line stands at n / SOFT_STEPS.
    for (let step = 1; step <= SOFT_STEPS; step++) {
      const inset = ((step - 0.5) / SOFT_STEPS) * soft;
      const [before, after] = [((step - 1) / SOFT_STEPS) * alpha, (step / SOFT_STEPS) * alpha];
      stretch(from + inset, to - inset, (after - before) / (1 - before));
    }
  }
  ctx.restore();
}
