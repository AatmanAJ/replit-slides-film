/** The wide window between two hairlines across the frame. What drops in from above comes out from behind the upper line. */
import type { Stage } from "../../engine/stage.ts";

const LINE = { width: 1, color: "rgba(20, 16, 10, 0.43)" } as const;

/** Where the two lines come to rest. */
export const WINDOW = { top: 89.25, bottom: 991.35 } as const;

export interface Opening {
  readonly top: number;
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
}

export function throughWindow(stage: Stage, { top, bottom, left, right }: Opening, draw: () => void): void {
  stage.clipped(left, top, right - left, bottom - top, 0, draw);
  for (const y of [top, bottom]) stage.line(left, y, right, y, LINE.width, LINE.color);
}
