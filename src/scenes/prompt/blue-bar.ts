import { withAlpha } from "../../engine/color.ts";
import type { Stage } from "../../engine/stage.ts";
import { Tracks } from "../../engine/track.ts";
import { insideCard } from "../../parts/prompt-card.ts";
import data from "../../tracks/prompt.json" with { type: "json" };
import { CARD, LEFT, TOP } from "./card.ts";
import sparkle from "./sparkle.json" with { type: "json" };

const track = new Tracks(data);

const BLUE = "#0983ff";
/** A soft bar, half as wide as this, leaning up to the right. Until the click it waits just outside the card's corner. */
const BAR = { half: 73.6, blur: 54.9, lean: -40.2 };
const [FIRST, LAST] = [388, 468];

/** White specks on a square lattice twinkle where the bar passes. */
const SPECKS = { x: LEFT + 12.07, y: TOP + 9.88, pitch: 27.367, radius: 2.45 };
/** For a frame: the first column that has a lit speck, and for every row how bright the specks are, in tenths. */
const TWINKLE: Readonly<Record<string, { readonly column: number; readonly rows: readonly string[] }>> = sparkle;

/** The click sends a blue bar of light across the card, from its lower right corner to the upper left. */
export function drawBlueBar(stage: Stage, frame: number): void {
  if (frame < FIRST || frame >= LAST) return;
  const { x, y, alpha, half } = track.group("bar", ["x", "y", "alpha", "half"], frame);
  insideCard(stage, CARD, () => {
    stage.blurred(BAR.blur, (layer) =>
      layer.within({ x, y, rotate: BAR.lean }, () =>
        layer.rect(-half, -BAR.half, half * 2, BAR.half * 2, withAlpha(BLUE, alpha))));
    drawSpecks(stage, frame);
  });
}

function drawSpecks(stage: Stage, frame: number): void {
  const twinkle = TWINKLE[frame];
  if (!twinkle) return;
  for (const [row, tenths] of twinkle.rows.entries()) {
    for (const [i, digit] of [...tenths].entries()) {
      if (digit === "0") continue;
      stage.disc(SPECKS.x + (twinkle.column + i) * SPECKS.pitch, SPECKS.y + row * SPECKS.pitch, SPECKS.radius, "#ffffff", Number(digit) / 10);
    }
  }
}
