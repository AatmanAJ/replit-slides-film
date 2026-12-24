/** The two hand cursors: one points, the other holds on to something. White, with a heavy outline. */
import type { Stage } from "../engine/stage.ts";
import type { PointerPose } from "./pointer.ts";

interface Hand {
  /** The outline of palm and knuckles, along the middle of the line; its white fill is the whole hand. */
  readonly outline: string;
  /** The gaps between the fingers: x, and from where to where. */
  readonly gaps: readonly (readonly [x: number, top: number, bottom: number])[];
  /** Where the line between thumb and index finger ends: x, y. */
  readonly thumb: readonly [x: number, y: number];
  readonly thickness: number;
  readonly color: string;
}

/** Fingers up, in pixels from the middle of the hand. */
const HANDS = {
  point: {
    outline:
      "M-36.7,-36.5C-52,-31.5 -64.3,-20 -64.5,-5C-64.6,24 -45,56 -19,79.3L36.2,79.3C52,64 64,33 64,6L64,-27" +
      "C64,-36.5 57.5,-41.5 50,-41.5C45,-41.5 41,-39.5 40,-37.5C39.5,-46.5 33.5,-52.4 25.5,-52.4C20,-52.4 16.5,-50.5 14.9,-48" +
      "C14,-55.5 8,-60.3 1,-60.3C-4.5,-60.3 -9,-58.5 -10.9,-55.5L-10.9,-99.8A12.9,12.9 0 0 0 -36.7,-99.8Z",
    gaps: [[-10.9, -60, -15.2], [14.9, -50, -14.6], [40, -40, -9.2]],
    thumb: [-36.7, 0.5],
    thickness: 9.4,
    color: "#171717",
  },
  grab: {
    outline:
      "M-40.6,-44.5C-56,-39.5 -69,-27 -69.3,-11C-69.4,18 -49,50 -20.5,75.1L36.6,75.1C53,60 64.6,30 64.6,3L64.6,-36" +
      "C64.6,-46.5 57.5,-51.8 50.5,-51.8C45.5,-51.8 41,-50 39.5,-47.5C38.6,-57 32.5,-62.5 25.5,-62.5C19.5,-62.5 15.4,-60 13.3,-57" +
      "C12,-66 5,-70.9 -1,-70.9C-6.5,-70.9 -11.5,-69 -14,-65.5L-14,-72A13.3,13.3 0 0 0 -40.6,-72Z",
    gaps: [[-14, -70, -23.2], [13.3, -58, -22.8], [39.5, -50, -17.5]],
    thumb: [-40.6, -8],
    thickness: 9.9,
    color: "#000000",
  },
} as const satisfies Record<string, Hand>;

export function drawHand(stage: Stage, name: keyof typeof HANDS, { x, y, turn = 0, scale = 1 }: PointerPose): void {
  const { outline, gaps, thumb, thickness, color }: Hand = HANDS[name];
  stage.within({ x, y, scale, rotate: turn }, () => {
    const hand = new Path2D(outline);
    stage.fill(hand, "#ffffff");
    stage.stroke(hand, thickness, color);
    for (const [gapX, top, bottom] of gaps) stage.line(gapX, top, gapX, bottom, thickness, color);
    stage.line(thumb[0], -60, ...thumb, thickness, color);
    stage.disc(...thumb, thickness / 2, color);
  });
}
