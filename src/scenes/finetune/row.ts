/** The row "Finetune", "your", "Slides": a white chip, a bare word and an orange chip with a disc budding off it. */
import type { Stage } from "../../engine/stage.ts";
import type { Tracks } from "../../engine/track.ts";
import { drawFlatPointer, type PointerPose } from "../../parts/pointer.ts";

const INK = "#181818";
const ORANGE = "#ff3300";

export function drawFinetuneChip(stage: Stage, track: Tracks, frame: number): void {
  const { left, top, right, bottom, radius } = track.group("chip", ["left", "top", "right", "bottom", "radius"], frame);
  stage.card(left, top, right - left, bottom - top, radius, "#ffffff");
  const { x, y, size } = track.group("word", ["x", "y", "size"], frame);
  stage.text("Finetune", x, y, { font: "deckBook", size, tracking: -0.0235, color: INK });
}

export function drawYour(stage: Stage, x: number): void {
  stage.text("your", x, 564.09, { font: "deckBook", size: 136.94, tracking: -0.0218, color: INK });
}

/** The orange chip, measured from the middle of its right edge. */
const SLIDES = { width: 458.1, height: 222.32, radius: 45.5 };
/** Where the row's middle line lies on screen, wide and close up, and how the word sits on the chip. */
const WIDE = { y: 532.84, scale: 1, disc: 0.65, word: { x: -406.14, y: 48.3, tracking: -0.0177 } };
const CLOSE = { y: 540.77, scale: 3.8946, disc: 0, word: { x: -403.98, y: 47.15, tracking: -0.0254 } };

/** The arrow inside the disc, seen through it as it grows. */
const HIDDEN_POINTER: PointerPose = { x: 122.5, y: -0.25, turn: -2.6, scale: 0.2064 };

/** The bridge between chip and disc at its full thickness, from the chip's edge and the bridge's middle line. */
const BRIDGE =
  "M0,-20.6C0.2,-10.5 5.8,-6.46 12.6,-6.46C19.5,-6.46 25,-11.5 25.1,-22.8L30,-4L37.5,18L27.1,22.1" +
  "C24.8,11.5 20,6.46 14.3,6.46C7,6.46 0,11 0,21.2L-1,21.2L-1,-20.6Z";
const BRIDGE_THICKNESS = 12.92;
/** The bridge is two halves that do not quite meet. */
const SEAM = { color: "#ff5119", length: 24, thickness: 0.26 };

export function drawSlidesChip(stage: Stage, track: Tracks, frame: number, pointer?: PointerPose): void {
  const { y, scale, word, disc: discY } = pointer ? CLOSE : WIDE;
  const x = track.at("slides.right", frame);
  const { width, height, radius } = SLIDES;
  const disc = { x: track.at("disc.x", frame), y: discY, radius: track.at("disc.radius", frame) };
  stage.within({ x, y, scale }, () => {
    stage.card(-width, -height / 2, width, height, radius, ORANGE);
    stage.text("Slides", word.x, word.y, { font: "deckBook", size: 135.1, tracking: word.tracking, color: "#ffffff" });
    stage.disc(disc.x, disc.y, disc.radius, ORANGE);
    drawBridge(stage, disc.y, track.at("bridge.thickness", frame) / BRIDGE_THICKNESS);
    // Orange outside the disc, the pointer is white within it.
    stage.clipped(disc.x - disc.radius, disc.y - disc.radius, disc.radius * 2, disc.radius * 2, disc.radius, () => {
      drawFlatPointer(stage, "#ffffff", pointer ? fromScreen(pointer, x, y, scale) : HIDDEN_POINTER);
    });
  });
}

const fromScreen = (pose: PointerPose, x: number, y: number, scale: number): PointerPose =>
  ({ x: (pose.x - x) / scale, y: (pose.y - y) / scale, turn: pose.turn, scale: (pose.scale ?? 1) / scale });

/** `y` is the disc's middle; the bridge thickens about a line a little below it. */
function drawBridge(stage: Stage, y: number, thickness: number): void {
  const middle = y + 5.1 + 1.8 * (1 - thickness);
  stage.within({ x: 0, y: middle }, () => {
    stage.ctx.scale(1, thickness);
    stage.fill(new Path2D(BRIDGE), ORANGE);
  });
  stage.line(0, middle, SEAM.length, middle, SEAM.thickness, SEAM.color);
}
