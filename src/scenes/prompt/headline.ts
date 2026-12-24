import type { Stage } from "../../engine/stage.ts";
import { Tracks } from "../../engine/track.ts";
import { C } from "../../palette.ts";
import { type Stretch, travellingFrame } from "../../parts/travelling-frame.ts";
import data from "../../tracks/prompt.json" with { type: "json" };
import { CARD, LEFT, TOP } from "./card.ts";

const track = new Tracks(data);

/** The lines come up from below one after another, each on the same curve from its own first frame. */
const LINES = [
  { text: "Turn your ideas into pixel", from: 337, x: 453.82, baseline: 516.92, size: 98.95, tracking: -0.043 },
  { text: "perfect slides", from: 340, x: 679.05, baseline: 611.9, size: 98.1, tracking: -0.037 },
] as const;

/** A sliver of the "y" above, cut off by the second line's own box, comes up with that line. */
const SLIVER = { x: 669.6, above: 76.5, width: 10.4, height: 1.4 };

export function drawHeadline(stage: Stage, frame: number): void {
  for (const { text, from, x, baseline, size, tracking } of LINES) {
    if (frame < from) continue;
    const y = baseline + track.at("rise", frame - from);
    stage.text(text, x, y, { font: "deck", size, color: C.ink, tracking });
    if (from === LINES[1].from) stage.rect(SLIVER.x, y - SLIVER.above, SLIVER.width, SLIVER.height, C.ink, 0.55);
  }
}

/** The two lit stretches of the frame run round it clockwise, opposite each other. All lengths in turns of the outline. */
const TRAVEL = { head: 0.0948, perFrame: 0.00677, length: 0.246, soft: 0.068 } as const;
const HAIRLINE = { thickness: 1.78, color: "#99917e" } as const;

export function drawHeadlineFrame(stage: Stage, frame: number): void {
  const head = 1 + TRAVEL.head + (frame - LINES[0].from) * TRAVEL.perFrame + TRAVEL.soft / 2;
  const lit: Stretch[] = [head, head + 0.5].map((to) => ({ from: to - TRAVEL.length, to }));
  const { width, height, radius } = CARD;
  travellingFrame(stage, {
    x: LEFT, y: TOP, width, height, radii: [radius, radius, radius, radius], lit, soft: TRAVEL.soft, ...HAIRLINE,
  });
}
