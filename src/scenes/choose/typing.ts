import type { Stage, TextStyle } from "../../engine/stage.ts";
import { hold, type Tracks } from "../../engine/track.ts";

/** "choose" is typed very large; every letter lands orange and turns black. */
const BIG: TextStyle = { font: "deck", size: 288.59, tracking: -0.0578, color: "#000000" };
const FROM: TextStyle = { ...BIG, size: 285.5, tracking: -0.0503 };
const BASELINE = 639;
const ORANGE = "#ff3401";

/** The colour of each letter from the frame it is typed on. */
const LETTERS: readonly (readonly (readonly [frame: number, color: string])[])[] = [
  [[598, ORANGE], [601, "#140401"], [602, "#000000"]],
  [[599, ORANGE], [602, "#ac2200"], [603, "#000000"]],
  [[601, ORANGE], [603, "#941d00"], [604, "#1d0600"], [605, "#000000"]],
  [[603, ORANGE], [605, "#000000"]],
  [[605, "#dd2b00"], [606, "#000000"]],
  [[606, "#881a01"], [607, "#060100"], [608, "#000000"]],
];

/** Left edge of the red caret; it is gone once the word is complete. */
const CARET: readonly (readonly [frame: number, x: number])[] = [
  [598, 650.6], [599, 793.7], [600, 786.9], [601, 931.3], [602, 923.6], [603, 1066.9], [604, 1057.5], [605, 1176.5], [606, 1309.3], [607, 1293.1], [608, 1271.8], [609, 1240.8],
];
const CARET_SHAPE = { y: 427.4, width: 29.1, height: 249.2, from: 598, to: 610, color: "#ff0000" } as const;

export function drawTyping(stage: Stage, track: Tracks, frame: number): void {
  if (frame >= LETTERS[0][0][0]) {
    stage.letters("choose", track.at("big.choose.x", frame), BASELINE, BIG, (index) => {
      const colors = LETTERS[index];
      return { alpha: frame < colors[0][0] ? 0 : 1, color: hold(colors, frame) };
    });
  }
  const { y, width, height, from, to, color } = CARET_SHAPE;
  if (frame >= from && frame < to) stage.rect(hold(CARET, frame), y, width, height, color);
  if (frame >= track.start("big.from.x")) stage.text("from", track.at("big.from.x", frame), BASELINE - 0.8, FROM);
}
