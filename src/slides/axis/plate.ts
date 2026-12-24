/** The white card a slide of the Axis deck is shown on. Its corners and edge change from shot to shot, so the scenes pass them in. */
import type { Placement, Stage } from "../../engine/stage.ts";
import type { Slide } from "../slide.ts";

export interface Plate {
  /** In page units, like everything on the slide. */
  readonly radius: number;
  /** How far the edge of the card lies inside the page, on every side. */
  readonly inset?: number;
  /** The line round the card, centred on its edge. */
  readonly edge?: { readonly width: number; readonly color: string };
  /** On some cards the line only shows where it bends: the colour of those four short arcs. */
  readonly corners?: string;
}

/** The four quarter circles of a rounded box, without its straight sides. */
function cornerArcs(inset: number, width: number, height: number, r: number): Path2D {
  const arcs = new Path2D();
  const quarter = Math.PI / 2;
  const corners = [[r, r, 2], [width - r, r, 3], [width - r, height - r, 0], [r, height - r, 1]] as const;
  for (const [fromLeft, fromTop, turn] of corners) {
    const [x, y] = [inset + fromLeft, inset + fromTop];
    arcs.moveTo(x + r * Math.cos(turn * quarter), y + r * Math.sin(turn * quarter));
    arcs.arc(x, y, r, turn * quarter, (turn + 1) * quarter);
  }
  return arcs;
}

/** Puts a slide on its card. */
export function place(stage: Stage, slide: Slide, at: Placement, { radius, inset = 0, edge, corners }: Plate): void {
  const [width, height] = [slide.width - 2 * inset, slide.height - 2 * inset];
  stage.within(at, () => {
    stage.card(inset, inset, width, height, radius, "#ffffff");
    slide.draw(stage);
    if (edge) stage.frame(inset, inset, width, height, radius, edge.width, edge.color);
    if (corners) stage.stroke(cornerArcs(inset, width, height, radius), 1, corners);
  });
}
