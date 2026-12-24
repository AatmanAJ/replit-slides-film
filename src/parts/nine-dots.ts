/** The sign for "working on it": nine violet dots, three by three, that run together and come apart again. */
import type { Paint, Stage } from "../engine/stage.ts";

export const LIT = "#a294f7";

export interface Dot {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** Where the nine stand: the centre of the middle one, the step from column to column, and the radius of a dot. */
export interface NineDots {
  readonly x: number;
  readonly y: number;
  readonly pitch: number;
  readonly radius: number;
}

/** The rows stand a little closer together than the columns. */
const ROW_PITCH = 0.9604;

/** The nine dots, row by row from the top left. */
export function gridDots({ x, y, pitch, radius }: NineDots): Dot[] {
  return Array.from({ length: 9 }, (_, i) => ({
    x: x + ((i % 3) - 1) * pitch,
    y: y + (Math.floor(i / 3) - 1) * pitch * ROW_PITCH,
    r: radius,
  }));
}

/**
 * How two dots have run together. Angles are in degrees and lengths in radii of the first dot, measured along the line
 * from the first dot to the second; "across" is to its right.
 *
 * At either dot: half the angle the neck takes up on its edge, how far that stretch is turned, how far the edge runs on
 * from the dot before it bends, and how long it stays narrow by the waist. Then the waist: half its width, how far it
 * lies to the side, where along the line it is (0..1), and how far it is turned.
 */
export type NeckShape = readonly [
  spreadA: number, turnA: number, gripA: number, slackA: number,
  spreadB: number, turnB: number, gripB: number, slackB: number,
  waist: number, bow: number, place: number, lean: number,
];

type Point = readonly [x: number, y: number];

const polar = (degrees: number): Point => [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];

/** The outline of the neck between two dots. Its ends lie inside the dots. */
export function neck(a: Dot, b: Dot, shape: NeckShape): Path2D {
  const [spreadA, turnA, gripA, slackA, spreadB, turnB, gripB, slackB, waist, bow, place, lean] = shape;
  const [dx, dy] = [(b.x - a.x) / a.r, (b.y - a.y) / a.r];
  const length = Math.hypot(dx, dy);
  const at = (along: number, across: number): Point => [
    a.x + ((along * dx - across * dy) / length) * a.r,
    a.y + ((along * dy + across * dx) / length) * a.r,
  ];
  const [leanX, leanY] = polar(lean);
  const ratio = b.r / a.r;

  /** One of the two long edges, as two curves that meet at the waist. */
  const edge = (side: 1 | -1): Point[] => {
    const [ax, ay] = polar(side * spreadA + turnA);
    const [bx, by] = polar(side * spreadB + turnB);
    const [waistX, waistY] = [length * place - side * waist * leanY, bow + side * waist * leanX];
    return [
      at(ax, ay),
      at(ax + gripA * side * ay, ay - gripA * side * ax),
      at(waistX - slackA * leanX, waistY - slackA * leanY),
      at(waistX, waistY),
      at(waistX + slackB * leanX, waistY + slackB * leanY),
      at(length - ratio * bx - gripB * side * by, ratio * by - gripB * side * bx),
      at(length - ratio * bx, ratio * by),
    ];
  };
  const path = new Path2D();
  trace(path, edge(1), false);
  trace(path, edge(-1).reverse(), true);
  path.closePath();
  return path;
}

/** Adds a chain of cubic curves: a point, then two handles and a point for every curve. */
function trace(path: Path2D, points: readonly Point[], joined: boolean): void {
  const [start, ...rest] = points;
  if (joined) path.lineTo(...start);
  else path.moveTo(...start);
  for (let i = 0; i < rest.length; i += 3) path.bezierCurveTo(...rest[i], ...rest[i + 1], ...rest[i + 2]);
}

/**
 * What is left on a dot when a neck has snapped: a spike, in degrees and radii of the dot. Where on the dot it sits and
 * half the angle it takes up; the handles of its two edges at the dot; its tip; and the way the tip points, with the
 * handles of the two edges there.
 */
export type SpikeShape = readonly [
  side: number, spread: number, gripA: number, gripB: number,
  tipX: number, tipY: number, points: number, slackA: number, slackB: number,
];

export function spike({ x, y, r }: Dot, shape: SpikeShape): Path2D {
  const [side, spread, gripA, gripB, tipX, tipY, points, slackA, slackB] = shape;
  const at = (px: number, py: number): Point => [x + px * r, y + py * r];
  const [aimX, aimY] = polar(points);
  const [ax, ay] = polar(side - spread);
  const [bx, by] = polar(side + spread);
  const path = new Path2D();
  trace(path, [
    at(ax, ay), at(ax - gripA * ay, ay + gripA * ax), at(tipX - slackA * aimX, tipY - slackA * aimY), at(tipX, tipY),
    at(tipX - slackB * aimX, tipY - slackB * aimY), at(bx + gripB * by, by - gripB * bx), at(bx, by),
  ], false);
  path.closePath();
  return path;
}

export function drawDot(stage: Stage, { x, y, r }: Dot, color: Paint = LIT, alpha = 1): void {
  stage.disc(x, y, r, color, alpha);
}
