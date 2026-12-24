/** A pointer with its owner's name in a pill beside it. Each is outlined in white. */
import type { Stage } from "../engine/stage.ts";
import { roundedPolygon, type Corner } from "./rounded-polygon.ts";

export interface CursorOwner {
  readonly name: string;
  readonly color: string;
  /** The pointer points to the top right instead, and the pill hangs to its left. */
  readonly mirrored?: boolean;
}

/** Where the tip is, at what size, and how far the pointer has turned clockwise, in degrees. */
export interface CursorPose {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly turn?: number;
  /** How far the pill leans, in degrees. */
  readonly lean?: number;
}

/** The pointer's corners, clockwise from its tip, and those of the white shape that shows around it. */
const POINTER: readonly Corner[] = [[0, 0, 0.2], [66.25, 42.7, 0.2], [32.4, 50.4, 8], [11.6, 78, 0.2]];
const POINTER_EDGE: readonly Corner[] = [[-4.86, -7.54, 2.8], [75.65, 44.36, 2.8], [34.54, 53.71, 4.3], [9.24, 87.28, 2.8]];
const PILL = { w: 214.8, h: 130.8 };
/** The pill swings round this point as the pointer turns, and stands here from it while the pointer is straight. */
const HINGE = { x: 73.8, y: 42.2 };
const FROM_HINGE = { x: 66.3, y: 90.3 };
const PILL_EDGE = 3.7;
const LABEL = { font: "inter500", size: 53.4, color: "#ffffff", align: "center" } as const;
const LABEL_BASELINE = 18.4;

let shapes: { readonly pointer: Path2D; readonly edge: Path2D } | undefined;

export function drawNamedCursor(stage: Stage, owner: CursorOwner, { x, y, scale, turn = 0, lean = 0 }: CursorPose): void {
  const { pointer, edge } = (shapes ??= { pointer: roundedPolygon(POINTER), edge: roundedPolygon(POINTER_EDGE) });
  const side = owner.mirrored ? -1 : 1;
  const angle = (turn * Math.PI) / 180;
  const pillX = HINGE.x + FROM_HINGE.x * Math.cos(angle) - FROM_HINGE.y * Math.sin(angle);
  const pillY = HINGE.y + FROM_HINGE.x * Math.sin(angle) + FROM_HINGE.y * Math.cos(angle);
  stage.within({ x, y, scale }, () => {
    stage.within({ x: 0, y: 0, rotate: turn + (owner.mirrored ? MIRRORED_TURN : 0) }, () => {
      stage.ctx.scale(side, 1);
      stage.fill(edge, "#ffffff");
      stage.fill(pointer, owner.color);
    });
    stage.within({ x: pillX * side, y: pillY, rotate: lean }, () => {
      drawPill(stage, PILL.w + PILL_EDGE * 2, PILL.h + PILL_EDGE * 2, "#ffffff");
      drawPill(stage, PILL.w, PILL.h, owner.color);
      stage.text(owner.name, 0, LABEL_BASELINE, LABEL);
    });
  });
}

/** The mirrored pointer does not lie quite as the other one's mirror image. */
const MIRRORED_TURN = 5.4;

function drawPill(stage: Stage, width: number, height: number, color: string): void {
  stage.card(-width / 2, -height / 2, width, height, height / 2, color);
}
