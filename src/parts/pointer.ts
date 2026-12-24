/** The film's two mouse pointers. */
import type { Paint, Stage } from "../engine/stage.ts";
import { roundedPolygon, type Corner } from "./rounded-polygon.ts";

/** The outlined one: corners of the outline's centre line, clockwise from the tip, from the middle of the pointer. */
const OUTLINED: readonly Corner[] = [[-23.4, -49.2, 8.4], [51.9, 15, 7.4], [7.5, 15, 11.3], [-20.4, 50.7, 7.5]];
const OUTLINE = 6.2;

/** The flat one, drawn large: the same arrow without a tail. */
const FLAT: readonly Corner[] = [[-118, -153.05, 24.6], [189.5, 10.6, 24.6], [43.2, 55.3, 2.8], [-38.2, 182.8, 24.6]];

export interface PointerPose {
  readonly x: number;
  readonly y: number;
  /** Clockwise, in degrees. */
  readonly turn?: number;
  readonly scale?: number;
}

let outlined: Path2D | undefined;
let flat: Path2D | undefined;

/** White with a heavy black outline. */
export function drawPointer(stage: Stage, { x, y, turn = 0, scale = 1 }: PointerPose): void {
  const path = (outlined ??= roundedPolygon(OUTLINED));
  stage.within({ x, y, scale, rotate: turn }, () => {
    stage.fill(path, "#ffffff");
    stage.stroke(path, OUTLINE, "#000000");
  });
}

/** One flat colour. At scale 1 it is 336 units tall. */
export function drawFlatPointer(stage: Stage, color: Paint, { x, y, turn = 0, scale = 1 }: PointerPose): void {
  const path = (flat ??= roundedPolygon(FLAT));
  stage.within({ x, y, scale, rotate: turn }, () => stage.fill(path, color));
}
