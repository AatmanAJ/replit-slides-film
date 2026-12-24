/** "Whatever you need": three words that arrive one by one in a box whose outline has a gap travelling round it. */
import { HEIGHT, type Stage } from "../../engine/stage.ts";
import type { Tracks } from "../../engine/track.ts";
import { sweeping } from "../../parts/sweep.ts";
import { outlineLength, travellingFrame } from "../../parts/travelling-frame.ts";
import { HOT, LETTER } from "./heading.ts";

/** Everything here is measured from the middle of the box, and grows and shrinks with the camera. */
const CENTRE = { x: 960.5, y: HEIGHT / 2 } as const;
const BOX = { x: -494.5, y: -134, width: 989, height: 268 } as const;
/** The outline starts and ends at the top right corner, which is why that one is square. */
const RADII = [12.6, 0, 12.6, 12.6] as const;
const LINE = { width: 1.05, color: "rgba(24, 24, 20, 0.74)" } as const;

/** The gap: its left end on the bottom side when the box appears, how far it runs per frame, how wide it is. */
const GAP = { from: 1470, start: -398.9, speed: 16.2, length: 475.5 } as const;

const word = (size: number) => ({ font: "deck", size, tracking: -0.0435, color: "#040100" }) as const;
const YOU_FROM = 1483;
/** "need" comes in orange and darkens letter by letter. */
const NEED = { from: 1497, x: 182.77, y: 21.68, sweep: { start: 1499.95, stagger: 2.6, duration: LETTER, ...HOT } } as const;

function drawOutline(stage: Stage, frame: number): void {
  const total = outlineLength({ ...BOX, radii: RADII });
  const [topLeft, , bottomRight, bottomLeft] = RADII;
  // Clockwise along the outline: top side, right side, the bottom right bend, then the bottom side from right to left.
  const bottomSide = BOX.width - topLeft + (BOX.height - bottomRight) + (bottomRight * Math.PI) / 2;
  const gapLeft = GAP.start + (frame - GAP.from) * GAP.speed;
  // The line shows from the gap's left end on, all the way round to its right end.
  const from = (bottomSide + BOX.width - bottomRight - bottomLeft - (gapLeft - BOX.x - bottomLeft)) / total;
  const lit = [{ from, to: from + 1 - GAP.length / total }];
  travellingFrame(stage, { ...BOX, radii: RADII, thickness: LINE.width, color: LINE.color, lit });
}

export function drawWhatever(stage: Stage, tracks: Tracks, frame: number): void {
  stage.within({ ...CENTRE, scale: tracks.at("zoom", frame) }, () => {
    drawOutline(stage, frame);
    stage.text("Whatever", tracks.at("whatever.x", frame), tracks.at("whatever.y", frame), word(100));
    if (frame >= YOU_FROM) stage.text("you", tracks.at("you.x", frame), tracks.at("you.y", frame), word(99.64));
    if (frame >= NEED.from) stage.letters("need", NEED.x, NEED.y, word(99.1), sweeping(NEED.sweep, frame));
  });
}
