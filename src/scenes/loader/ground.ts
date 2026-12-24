/** The paper of the loader shot: a faint light around the middle, on a cream that turns white. */
import { mixColor } from "../../engine/color.ts";
import type { Stage } from "../../engine/stage.ts";

const CENTRE = { x: 960, y: 540 } as const;
/** Distances from the middle that the colours below are given at. */
const DISTANCES = [60, 120, 200, 300, 420, 700] as const;

const LIGHT: readonly (readonly [frame: number, ...colors: string[]])[] = [
  [988, "#f1efec", "#f3efec", "#f3efea", "#f4f1eb", "#f6f0e9", "#f7f2e8"],
  [990, "#f6f2ea", "#f6f2ea", "#f6f2ea", "#f6f2ea", "#f8f1ea", "#f8f3eb"],
  [992, "#f6f2ec", "#f6f2ec", "#f6f2ec", "#f7f3ed", "#f7f3eb", "#f7f3eb"],
  [994, "#f4f2ee", "#f6f2ee", "#f8f4ee", "#f8f4ee", "#f9f4ee", "#f9f5ef"],
  [996, "#f4f2f0", "#f8f4f0", "#f9f5ef", "#f9f5ef", "#faf6f0", "#faf6f0"],
  [998, "#f6f4f2", "#f7f6f1", "#f7f6f1", "#faf6f1", "#faf5f2", "#faf5f2"],
  [1000, "#f7f6f1", "#f7f6f1", "#f9f7f4", "#faf8f4", "#faf8f4", "#faf8f4"],
  [1002, "#f9f8f5", "#f9f8f5", "#faf8f6", "#fcfaf6", "#fcfaf6", "#fcfaf6"],
  [1004, "#f8f8f8", "#fbf9f7", "#fcfaf7", "#fcfaf7", "#fdfbf7", "#fdfbf7"],
  [1006, "#f9f9f7", "#f9f9f7", "#fafbf8", "#fdfbf9", "#fdfbf9", "#fdfbf9"],
  [1008, "#f9f9fc", "#fafafa", "#fcfcf9", "#fdfdfb", "#fdfdfb", "#fdfdfb"],
  [1011, "#fcfbfe", "#fcfcfc", "#fdfdfd", "#fdfdfd", "#fefefe", "#fefefe"],
  [1012, "#fdfcff", "#fdfcff", "#fefefe", "#fefefe", "#ffffff", "#ffffff"],
];

/** The light at one frame, to fill the paper or the white card it turns into. */
export function groundLight(stage: Stage, frame: number): CanvasGradient {
  const after = LIGHT.findIndex(([f]) => f >= frame);
  const [end, ...to] = LIGHT[after < 0 ? LIGHT.length - 1 : after];
  const [begin, ...from] = LIGHT[after < 1 ? 0 : after - 1];
  const t = after < 0 || end === begin ? 1 : (frame - begin) / (end - begin);
  const reach = DISTANCES[DISTANCES.length - 1];
  return stage.radial(CENTRE.x, CENTRE.y, reach, DISTANCES.map((d, i) => [d / reach, mixColor(from[i], to[i], t)]));
}
