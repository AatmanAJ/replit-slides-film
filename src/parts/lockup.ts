import { withAlpha } from "../engine/color.ts";
import type { Stage, Stop } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import lockup from "../tracks/lockup.json" with { type: "json" };
import { drawMark } from "./mark.ts";
import { sweeping, type Sweep } from "./sweep.ts";
import { drawName } from "./wordmark.ts";

const track = new Tracks(lockup);

/** Height of the mark's middle in the frame; the lockup shrinks around this line. */
const AXIS_Y = 540.07;

/** Where "Replit" stands next to the mark, in mark heights. */
const NAME = { x: 0.881, baseline: 0.1666, size: 0.6575 };
/** "Slides" only appears once the lockup is nearly at its final size, so it is placed in film pixels. */
const PRODUCT = { x: 1054.4, baseline: 564.23, size: 90.38, tracking: -0.0498 };

/** The pieces of the name come up from below one after another: age of the lockup when the first starts, and the gap between them. */
const RISE = { start: -2.36, stagger: 1.45 };

const PRODUCT_SWEEP: Sweep = { start: 35.7, stagger: 1.77, duration: 10, from: "#fd3c00", to: "#181613" };
/** The same word once more underneath, which gives the letters their weight and, once dark, a faintly warm edge. */
const UNDER_SWEEP: Sweep = { ...PRODUCT_SWEEP, to: "#4a2214" };
/** The soft edge that uncovers "Slides" from the right: opacity across its width. */
const WIPE_WIDTH = 56;
const WIPE_EDGE: readonly Stop[] = [0, 0.02, 0.09, 0.26, 0.5, 0.74, 0.91, 0.98, 1]
  .map((alpha, i, all) => [i / (all.length - 1), withAlpha("#000000", alpha)]);

export interface Lifts {
  /** Vertical offsets of the mark with the name, and of the product name, as the lockup leaves. */
  readonly name: number;
  readonly product: number;
}

/** "Replit Slides": the mark glides left as the name rises letter by letter, all of it shrinks, "Slides" is uncovered. */
export function drawLockup(stage: Stage, age: number, lifts: Lifts = { name: 0, product: 0 }): void {
  const height = track.at("height", age);
  const x = track.at("x", age);
  const middle = AXIS_Y + lifts.name;
  drawMark(stage, x, middle - height / 2, height, C.orange);
  drawName(
    stage, x + NAME.x * height, middle + NAME.baseline * height, NAME.size * height, C.ink, (piece) => riseOf(piece, age),
  );
  if (age >= track.start("wipe")) drawProduct(stage, age, lifts.product);
}

/** How far below its place a piece of the name still is, in film pixels, or null if it has not come up yet. */
function riseOf(piece: number, age: number): number | null {
  const own = age - RISE.start - piece * RISE.stagger;
  return own < 0 ? null : track.at("rise", own);
}

function drawProduct(stage: Stage, age: number, lift: number): void {
  const edge = PRODUCT.x + track.at("wipe", age);
  const { x, baseline, size, tracking } = PRODUCT;
  stage.masked(
    (layer) => {
      for (const sweep of [UNDER_SWEEP, PRODUCT_SWEEP]) {
        const style = { font: "deckLogo", size, tracking, color: sweep.to } as const;
        layer.letters("Slides", x + track.at("slides.dx", age), baseline + lift, style, sweeping(sweep, age));
      }
    },
    (mask) => {
      const [left, right] = [edge - WIPE_WIDTH / 2, edge + WIPE_WIDTH / 2];
      mask.rect(left, baseline - size, size * 6, size * 1.4, mask.linear(left, 0, right, 0, WIPE_EDGE));
    },
  );
}
