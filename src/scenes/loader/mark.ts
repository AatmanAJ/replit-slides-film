/** The nine dots as they first come together: eight fly in on a spiral, the send button is the ninth, and five of them run together. */
import { withAlpha } from "../../engine/color.ts";
import { bezier, lerp, progress, tween } from "../../engine/ease.ts";
import type { Stage } from "../../engine/stage.ts";
import type { Tracks } from "../../engine/track.ts";
import { drawDot, gridDots, LIT, neck, type Dot, type NeckShape } from "../../parts/nine-dots.ts";

/** From this frame on the eight dots keep their places and only shrink. */
const SETTLED = 1030;
/** Dot radius as a share of the step between columns. */
const RADIUS = 0.3228;
const MIDDLE = 4;
const LIT_DOTS: readonly number[] = [0, 2, 4, 5, 6];
/** The four other dots pale while the necks grow. */
const PALING = { from: 1004, to: 1023.5, alpha: 0.505, ease: bezier(0.33, 0.17, 0.67, 0.83) } as const;

/** The dot the button has become sits a little off the middle of the nine (in its radii) and is a shade lighter than they are. */
const BUTTON = { x: 0.086, y: 0.043, r: 1.01, color: "#a69bfa" } as const;
/** The body of the mark, as soon as it has necks: a soft square in the middle of the nine. */
const BODY = { from: 1004, half: 0.745, corner: 0.2 } as const;

interface Neck {
  readonly from: number;
  readonly to: number;
  /** Until the two halves have met: how far each reaches, as a share of the way between the dots. */
  readonly halves: readonly (readonly [frame: number, near: number, far: number])[];
  readonly growth: readonly (readonly [frame: number, shape: NeckShape])[];
}

/** How soft the ends of two halves are that have not met yet. */
const SOFT_END = 0.06;

const NECKS: readonly Neck[] = [
  {
    from: 0, to: MIDDLE,
    halves: [[1004, 0.22, 0.31], [1005, 0.26, 0.335], [1007, 0.31, 0.38], [1008, 0.38, 0.48]],
    growth: [
      [1004, [1.5, -8, 0.05, 1.3, 7, 9.5, 0.05, 0.5, 0.012, -0.035, 0.56, 3]],
      [1006, [7, -8, 0.05, 1.3, 15, 9.5, 0.05, 0.6, 0.03, -0.04, 0.56, 3]],
      [1008, [14.2, -7.4, 0.1, 1.254, 20.3, 9.7, 0.1, 0.566, 0.054, -0.045, 0.557, 3.2]],
      [1010, [17.7, -6.2, 0.2, 1.145, 23, 7.8, 0.2, 0.609, 0.084, -0.06, 0.546, 3.1]],
      [1012, [23.8, -5.1, 0.3, 0.977, 27.9, 5.9, 0.3, 0.582, 0.102, -0.066, 0.535, 0.7]],
      [1014, [28.8, -3.1, 0.454, 0.684, 31.7, 2.7, 0.47, 0.284, 0.119, -0.066, 0.537, 0.2]],
      [1016, [31.7, -1.5, 0.496, 0.646, 33.7, 1.4, 0.498, 0.314, 0.129, -0.061, 0.531, -1.3]],
      [1019, [34.2, 1, 0.522, 0.607, 35.8, -0.2, 0.538, 0.349, 0.139, -0.047, 0.526, -1.2]],
      [1022, [36.9, 3.2, 0.572, 0.578, 36.4, -1.3, 0.558, 0.399, 0.144, -0.036, 0.517, -0.1]],
      [1026, [37.5, 3.1, 0.585, 0.569, 36.7, -1.3, 0.568, 0.411, 0.146, -0.033, 0.516, -1.2]],
    ],
  },
  {
    from: 6, to: MIDDLE,
    halves: [[1004, 0.24, 0.28], [1005, 0.27, 0.324], [1007, 0.385, 0.43], [1008, 0.47, 0.5], [1009, 0.47, 0.53]],
    growth: [
      [1004, [1.5, -6, 0.05, 1.4, 6, 9, 0.05, 0.7, 0.012, -0.04, 0.566, 2.8]],
      [1006, [9, -6, 0.05, 1.4, 11, 9, 0.05, 0.7, 0.03, -0.045, 0.566, 2.8]],
      [1008, [16.4, -5.7, 0.1, 1.449, 17.2, 8.9, 0.1, 0.718, 0.052, -0.047, 0.566, 2.8]],
      [1010, [19.4, -4.9, 0.2, 1.17, 20.8, 6.4, 0.2, 0.731, 0.077, -0.063, 0.557, 2.4]],
      [1012, [25.6, -4.2, 0.3, 1.045, 26.2, 5, 0.3, 0.75, 0.096, -0.073, 0.542, 0.8]],
      [1014, [30.7, -3, 0.489, 0.613, 29.2, 1.2, 0.474, 0.381, 0.115, -0.082, 0.524, -0.8]],
      [1016, [33.5, -1.6, 0.537, 0.576, 32.4, -0.3, 0.538, 0.427, 0.126, -0.078, 0.516, -1.4]],
      [1019, [35, 0.5, 0.535, 0.549, 34.9, -1.4, 0.568, 0.438, 0.135, -0.07, 0.513, -1.7]],
      [1022, [37.5, 2.5, 0.591, 0.552, 36.5, -2, 0.615, 0.474, 0.141, -0.061, 0.509, -1.8]],
      [1026, [37.5, 2.5, 0.589, 0.545, 36.5, -2, 0.614, 0.473, 0.142, -0.057, 0.508, -1.8]],
    ],
  },
  {
    from: 2, to: 5,
    halves: [[1004, 0.33, 0.3], [1005, 0.39, 0.36], [1007, 0.435, 0.424], [1008, 0.49, 0.51]],
    growth: [
      [1004, [6, -21, 0.05, 1, 4, -12, 0.05, 0.5, 0.012, -0.28, 0.57, 6]],
      [1006, [12, -19.5, 0.05, 1, 8, -11, 0.05, 0.5, 0.035, -0.255, 0.563, 5.6]],
      [1008, [17.9, -17.5, 0.1, 0.989, 13.9, -9.4, 0.1, 0.463, 0.061, -0.224, 0.56, 4.9]],
      [1010, [20.6, -13, 0.08, 0.852, 16.1, -6.8, 0.08, 0.335, 0.082, -0.178, 0.552, 4.6]],
      [1012, [21.3, -11.5, 0.02, 0.796, 16.7, -4.8, 0.02, 0.358, 0.096, -0.141, 0.54, 2.5]],
      [1014, [26.1, -7.6, 0.02, 0.728, 22.5, -2.7, 0.02, 0.412, 0.11, -0.107, 0.526, 2.8]],
      [1016, [29.4, -4.7, 0.201, 0.502, 32.9, -1.4, 0.339, 0.281, 0.12, -0.076, 0.515, 2.3]],
      [1019, [31.1, -0.5, 0.209, 0.414, 40.1, 1.2, 0.492, 0.22, 0.127, -0.037, 0.506, 1.1]],
      [1022, [31.7, 2.2, 0.215, 0.36, 42.7, 4, 0.48, 0.184, 0.131, -0.013, 0.502, 0.2]],
      [1026, [34.1, 2.7, 0.29, 0.363, 44, 3.9, 0.524, 0.199, 0.134, -0.006, 0.502, 0.6]],
    ],
  },
];

/** The row of a keyed table at `frame`, each number blended between the keys on either side. */
function blended(rows: readonly (readonly [frame: number, values: readonly number[]])[], frame: number): readonly number[] {
  const next = rows.findIndex(([f]) => f >= frame);
  if (next === 0) return rows[0][1];
  if (next < 0) return rows[rows.length - 1][1];
  const [[f0, before], [f1, after]] = [rows[next - 1], rows[next]];
  return before.map((v, i) => lerp(v, after[i], progress(frame, f0, f1)));
}

/** The nine dots of the mark; the middle one is the former button. */
function dotsAt(tracks: Tracks, frame: number): Dot[] {
  if (frame >= SETTLED) {
    const { x, y, pitch } = tracks.group("grid", ["x", "y", "pitch"], frame);
    const radius = pitch * RADIUS;
    const dots = gridDots({ x, y, pitch, radius });
    dots[MIDDLE] = { x: x + BUTTON.x * radius, y: y + BUTTON.y * radius, r: radius * BUTTON.r };
    return dots;
  }
  const r = tracks.at("dots.radius", frame);
  return Array.from({ length: 9 }, (_, i) =>
    i === MIDDLE ? { x: 959.8, y: 540.1, r: tracks.at("centre.radius", frame) } : { ...tracks.group(`dot${i}`, ["x", "y"], frame), r },
  );
}

export function drawMark(stage: Stage, tracks: Tracks, frame: number): void {
  const dots = dotsAt(tracks, frame);
  const pale = tween(frame, PALING.from, PALING.to, 1, PALING.alpha, PALING.ease);
  for (const [i, dot] of dots.entries()) {
    if (i !== MIDDLE) drawDot(stage, dot, LIT, LIT_DOTS.includes(i) ? 1 : pale);
  }
  if (frame < BODY.from) return;
  const middle = dots[MIDDLE];
  drawDot(stage, middle, BUTTON.color);
  const half = BODY.half * middle.r;
  const [left, top] = [middle.x - BUTTON.x * middle.r - half, middle.y - BUTTON.y * middle.r - half];
  stage.card(left, top, half * 2, half * 2, BODY.corner * middle.r, LIT);
  for (const joint of NECKS) drawNeck(stage, dots[joint.from], dots[joint.to], joint, frame);
}

function drawNeck(stage: Stage, a: Dot, b: Dot, { halves, growth }: Neck, frame: number): void {
  const shape = blended(growth, frame) as NeckShape;
  if (frame > halves[halves.length - 1][0]) return stage.fill(neck(a, b, shape), LIT);
  const [near, far] = blended(halves.map(([f, ...reach]) => [f, reach]), frame);
  const none = withAlpha(LIT, 0);
  stage.fill(neck(a, b, shape), stage.linear(a.x, a.y, b.x, b.y, [
    [near - SOFT_END, LIT], [near, none], [1 - far, none], [1 - far + SOFT_END, LIT],
  ]));
}
