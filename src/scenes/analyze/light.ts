/** Soft light that passes over a slide of the Axis deck: the pale wash of the reading shots, the violet flood and the opening of the finished slide. */
import { withAlpha } from "../../engine/color.ts";
import type { Stage, Stop } from "../../engine/stage.ts";
import { hold, sample, type Keys } from "../../engine/track.ts";
import { C } from "../../palette.ts";
import { LIT } from "../../parts/nine-dots.ts";

/** Page size of the deck. */
const PAGE = { width: 1280, height: 720 } as const;
/** Colour stops along one gradient. */
const STOPS = 24;

const stops = (color: string, alphaAt: (share: number) => number): Stop[] =>
  Array.from({ length: STOPS + 1 }, (_, i) => [i / STOPS, withAlpha(color, alphaAt(i / STOPS))]);

/** The wash is a straight band across the page that travels from the lower right to the upper left, twice. */
const WASH = {
  /** The way across the band, in degrees. */
  angle: -41.7,
  /** Frames on which it crosses the middle of the page, and the frames it takes to come and to go. */
  passes: [1103, 1131], half: 14,
  /** Where the middle of the band is along `angle`, by the frames from the crossing: a shade slower in the middle and at the end. */
  middle: [
    [-14, 1730], [-7, 1063], [-5, 872], [-4, 777], [-3, 686], [-2, 597], [-1, 508], [0, 417], [6, -146], [7, -234], [8, -318], [14, -816],
  ] satisfies Keys,
  /** Opacity by distance from the middle of the band. */
  alpha: [
    [0, 0.905], [40, 0.885], [80, 0.828], [120, 0.735], [160, 0.618], [200, 0.486], [240, 0.355], [280, 0.238], [320, 0.144],
    [360, 0.077], [400, 0.035], [440, 0.01], [480, 0],
  ] satisfies Keys,
} as const;

export function drawWash(stage: Stage, frame: number): void {
  const pass = WASH.passes.find((crossing) => Math.abs(frame - crossing) <= WASH.half);
  if (pass === undefined) return;
  const middle = sample(WASH.middle, frame - pass);
  const [alongX, alongY] = [Math.cos((WASH.angle * Math.PI) / 180), Math.sin((WASH.angle * Math.PI) / 180)];
  const reach = WASH.alpha[WASH.alpha.length - 1][0];
  const [from, to] = [middle - reach, middle + reach];
  const band = stage.linear(
    from * alongX, from * alongY, to * alongX, to * alongY,
    stops(C.cream, (share) => sample(WASH.alpha, Math.abs(share * 2 - 1) * reach)),
  );
  stage.rect(0, 0, PAGE.width, PAGE.height, band);
}

/** How light falls off at the rim of a round patch, by the distance from the rim in units of its softness. */
const RIM: Keys = [
  [-1.5, 1], [-1.3, 0.994], [-1.1, 0.975], [-0.9, 0.946], [-0.7, 0.892], [-0.5, 0.813], [-0.3, 0.707], [-0.1, 0.581], [0.1, 0.453],
  [0.3, 0.328], [0.5, 0.214], [0.7, 0.129], [0.9, 0.068], [1.1, 0.035], [1.3, 0.021], [1.5, 0],
];
const RIM_REACH = 1.5;

/** The violet of the two dots spreads over the page from where they went in, then fades. */
const FLOOD = { x: 32, y: 525, soft: 315 } as const;
const FLOOD_RADIUS: Keys = [
  [1162, 224], [1163, 249], [1164, 327], [1165, 425], [1166, 527], [1167, 616], [1168, 698], [1169, 768], [1170, 835], [1171, 891],
  [1172, 943], [1173, 994], [1174, 1038], [1176, 1119], [1178, 1186], [1180, 1240], [1183, 1300], [1186, 1370], [1190, 1440],
];
const FLOOD_ALPHA: Keys = [
  [1161, 0], [1162, 0.176], [1163, 0.669], [1164, 0.941], [1165, 1], [1166, 1], [1167, 0.988], [1168, 0.958], [1170, 0.897],
  [1172, 0.839], [1174, 0.755], [1176, 0.66], [1178, 0.565], [1180, 0.468], [1182, 0.37], [1184, 0.266], [1186, 0.17], [1188, 0.08],
  [1189, 0.04], [1190, 0],
];

export function drawFlood(stage: Stage, frame: number): void {
  const strength = sample(FLOOD_ALPHA, frame);
  if (strength <= 0) return;
  const radius = sample(FLOOD_RADIUS, frame);
  const reach = radius + RIM_REACH * FLOOD.soft;
  const patch = stage.radial(FLOOD.x, FLOOD.y, reach, stops(LIT, (share) => strength * sample(RIM, (share * reach - radius) / FLOOD.soft)));
  stage.rect(0, 0, PAGE.width, PAGE.height, patch);
}

interface Hole {
  readonly x: number;
  readonly y: number;
  /** Where the light at its rim is half gone, up and down; sideways it is `stretch` times that. */
  readonly radius: number;
  readonly soft: number;
  readonly stretch: number;
}

/** The hole in the blank page through which the finished slide shows: a soft ellipse that grows from the upper right corner. */
const HOLE: readonly (readonly [frame: number, hole: Hole])[] = [
  [1167, { x: 1277, y: 15, radius: 118, soft: 189, stretch: 1.22 }],
  [1168, { x: 1279, y: -24, radius: 277, soft: 184, stretch: 1.34 }],
  [1169, { x: 1143, y: 36, radius: 322, soft: 172, stretch: 1.36 }],
  [1170, { x: 1050, y: 93, radius: 373, soft: 168, stretch: 1.47 }],
  [1171, { x: 961, y: 93, radius: 468, soft: 168, stretch: 1.43 }],
  [1172, { x: 878, y: 200, radius: 438, soft: 133, stretch: 1.73 }],
  [1173, { x: 851, y: 235, radius: 450, soft: 123, stretch: 2.02 }],
  [1174, { x: 816, y: 259, radius: 472, soft: 130, stretch: 2.2 }],
  [1175, { x: 861, y: 290, radius: 461, soft: 137, stretch: 2.88 }],
  [1176, { x: 706, y: 264, radius: 562, soft: 145, stretch: 1.93 }],
  [1177, { x: 759, y: 40, radius: 805, soft: 171, stretch: 1.85 }],
  [1178, { x: 750, y: 40, radius: 850, soft: 171, stretch: 1.85 }],
  [1179, { x: 750, y: 40, radius: 900, soft: 171, stretch: 1.85 }],
  [1180, { x: 750, y: 40, radius: 950, soft: 171, stretch: 1.85 }],
];
/** From here on nothing of the blank page is left. */
const OPEN = HOLE[HOLE.length - 1][0] + 1;

/** Covers the slide with white, but for the hole. */
export function drawBlank(stage: Stage, frame: number): void {
  if (frame >= OPEN) return;
  if (frame < HOLE[0][0]) return stage.rect(0, 0, PAGE.width, PAGE.height, "#ffffff");
  const { x, y, radius, soft, stretch } = hold(HOLE, frame);
  const reach = radius + RIM_REACH * soft;
  const { ctx } = stage;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(stretch, 1);
  const cover = stage.radial(0, 0, reach, stops("#ffffff", (share) => 1 - sample(RIM, (share * reach - radius) / soft)));
  stage.rect(-x / stretch, -y, PAGE.width / stretch, PAGE.height, cover);
  ctx.restore();
}
