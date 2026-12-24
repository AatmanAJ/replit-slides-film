/** Two of the nine dots get away: they stretch the necks that hold them until these snap, fly off, and land on the next slide. */
import { hold, type Tracks } from "../../engine/track.ts";
import type { Stage } from "../../engine/stage.ts";
import { drawDot, LIT, neck, spike, type Dot, type NeckShape, type SpikeShape } from "../../parts/nine-dots.ts";

interface Runaway {
  /** Prefix of its two tracks. */
  readonly track: "low" | "high";
  /** From here on it is so fast that it draws out into a streak. */
  readonly streaks: number;
  /** The neck to the middle dot, up to the frame on which it snaps. */
  readonly necks: readonly (readonly [frame: number, shape: NeckShape])[];
  /** What stays behind on the middle dot, and the frame on which that is gone too. */
  readonly spikes: readonly (readonly [frame: number, shape: SpikeShape])[];
  readonly smooth: number;
}

const RUNAWAYS: readonly Runaway[] = [
  {
    track: "low", streaks: 1141, smooth: 1155,
    necks: [
      [1129, [40.2, -0.6, 0.521, 0.477, 46.3, -4.6, 0.664, 0.466, 0.201, 0.038, 0.501, 0.2]],
      [1130, [43.2, 0.6, 0.534, 0.48, 44.5, -4.7, 0.587, 0.447, 0.197, 0.051, 0.503, 1.6]],
      [1131, [42.6, 0.8, 0.406, 0.347, 44.2, -4.8, 0.605, 0.468, 0.208, 0.062, 0.506, 3.1]],
      [1132, [47.6, 7.4, 0.206, 0.53, 47.2, -4.7, 0.661, 0.399, 0.206, 0.085, 0.517, 6.9]],
      [1133, [46.6, 5.5, 0.196, 0.553, 50.2, -5.4, 0.693, 0.422, 0.212, 0.102, 0.52, 8.8]],
      [1134, [49.5, 3.3, 0.329, 0.624, 54.2, -4.1, 0.739, 0.399, 0.205, 0.103, 0.524, 9.6]],
      [1135, [50.2, 1.6, 0.331, 0.682, 55.4, -2.3, 0.646, 0.314, 0.188, 0.09, 0.532, 10.3]],
      [1136, [53.7, -1.9, 0.323, 0.864, 57.7, 0, 0.583, 0.286, 0.164, 0.071, 0.549, 10.3]],
      [1137, [60.1, -14.6, 0.301, 1.28, 61.1, 1.3, 0.606, 0.28, 0.149, 0.002, 0.566, 9.9]],
    ],
    spikes: [
      [1138, [138.5, 34.9, 0.487, 0.944, -2.521, 2.402, 113.8, 0.043, 1.273]],
      [1139, [137.9, 38.1, 0.454, 0.997, -2.129, 2.038, 112.5, 0.164, 1.18]],
      [1140, [138.8, 38.9, 0.368, 0.98, -1.893, 1.739, 120.6, 0.02, 1.531]],
      [1141, [140.3, 40.3, 0.304, 0.906, -1.785, 1.603, 123.8, 0.026, 1.741]],
      [1142, [142.7, 44.2, 0.308, 1.018, -1.72, 1.521, 125.3, 0.03, 1.955]],
      [1143, [137, 39.5, 0.381, 0.922, -1.607, 1.474, 104.9, 0.03, 0.676]],
      [1144, [130.9, 33.8, 0.321, 0.404, -1.52, 1.387, 99.3, 0.02, 0.477]],
      [1145, [126.9, 30.6, 0.445, 0.031, -1.601, 1.358, 173.1, 0.373, 0.059]],
      [1146, [127.1, 30.2, 0.638, 0.031, -1.525, 1.269, 180.8, 0.739, 0.05]],
      [1147, [126.6, 30.9, 0.821, 0.027, -1.554, 1.268, 173.8, 1.326, 0.095]],
    ],
  },
  {
    track: "high", streaks: 1144, smooth: 1157,
    necks: [
      [1129, [40.8, 1.6, 0.537, 0.494, 42.8, 1.9, 0.56, 0.394, 0.201, 0.087, 0.503, 0.7]],
      [1130, [40.3, 2.1, 0.517, 0.503, 42.2, 1.9, 0.542, 0.369, 0.2, 0.079, 0.506, 0.5]],
      [1131, [39, 2.3, 0.472, 0.48, 43.1, 1.6, 0.553, 0.385, 0.199, 0.083, 0.507, 1.4]],
      [1132, [37, 1.8, 0.4, 0.49, 41.5, 1.6, 0.51, 0.367, 0.197, 0.09, 0.509, 1.3]],
      [1133, [34.7, 0.2, 0.328, 0.509, 42.3, 0.6, 0.535, 0.386, 0.198, 0.052, 0.512, 2.8]],
      [1134, [32.6, -7.1, 0.17, 0.616, 44, -1.8, 0.616, 0.37, 0.2, -0.058, 0.515, 6.3]],
      [1135, [39.9, -18.1, 0.021, 0.866, 45, -6.8, 0.725, 0.459, 0.206, -0.24, 0.518, 11.2]],
      [1136, [37.1, -13.8, 0.037, 0.807, 42, -12, 0.69, 0.418, 0.206, -0.47, 0.539, 12.3]],
      [1137, [43.8, -18.6, 0.023, 0.832, 41.4, -18.1, 0.679, 0.435, 0.201, -0.72, 0.596, 15.8]],
      [1138, [43.2, -16.8, 0.065, 0.746, 37.5, -24.4, 0.596, 0.231, 0.195, -1.024, 0.623, 5.6]],
    ],
    spikes: [
      [1139, [216.2, 51.1, 1.152, 0.952, -3.662, -1.38, 162.4, 1.479, 2.29]],
      [1140, [208.7, 45.5, 1.688, 0.02, -2.89, -1.83, 227.7, 1.847, 0.02]],
      [1141, [206.9, 43.8, 1.603, 0.022, -2.353, -1.696, 236.3, 1.943, 0.02]],
      [1142, [207, 40.6, 1.376, 0.02, -2.075, -1.634, 241.7, 1.986, 0.02]],
      [1143, [207.1, 39.4, 1.263, 0.034, -1.89, -1.582, 244.5, 2.045, 0.021]],
      [1144, [209.7, 38.6, 1.113, 0.133, -1.756, -1.57, 249, 1.962, 0.037]],
      [1145, [210, 37.3, 1.128, 0.138, -1.669, -1.549, 251.1, 2.021, 0.02]],
      [1146, [210.4, 36.4, 1.059, 0.153, -1.606, -1.535, 252, 2.054, 0.021]],
      [1147, [212.4, 35.2, 1.032, 0.199, -1.559, -1.522, 251.6, 2.402, 0.026]],
    ],
  },
];

/** The two dots on their way, and what still ties them to `centre`, the middle one of the nine. */
export function drawEscape(stage: Stage, tracks: Tracks, centre: Dot, frame: number): void {
  for (const { track, streaks, necks, spikes, smooth } of RUNAWAYS) {
    if (frame < spikes[0][0]) {
      const dot = { ...tracks.group(track, ["x", "y"], frame), r: centre.r };
      stage.fill(neck(dot, centre, hold(necks, frame)), LIT);
    } else if (frame < smooth) stage.fill(spike(centre, hold(spikes, frame)), LIT);
    drawRunaway(stage, tracks, track, centre.r, frame, frame >= streaks);
  }
}

/** One dot; as a streak it is drawn out along its path since the frame before. */
export function drawRunaway(stage: Stage, tracks: Tracks, track: string, r: number, frame: number, streak: boolean): void {
  const at = (f: number) => tracks.group(track, ["x", "y"], f);
  const [from, to] = [at(frame - 1), at(frame)];
  if (!streak) return drawDot(stage, { ...to, r });
  const [before, after] = [at(frame - 2), at(frame + 1)];
  const path = new Path2D();
  path.moveTo(from.x, from.y);
  path.bezierCurveTo(
    from.x + (to.x - before.x) / 6, from.y + (to.y - before.y) / 6,
    to.x - (after.x - from.x) / 6, to.y - (after.y - from.y) / 6,
    to.x, to.y,
  );
  stage.roundStroke(path, 2 * r, LIT);
}
