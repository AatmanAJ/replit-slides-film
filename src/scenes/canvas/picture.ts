/** The first trip's picture: selected, washed over, and replaced by another one. */
import type { Stage } from "../../engine/stage.ts";
import type { Tracks } from "../../engine/track.ts";
import { C } from "../../palette.ts";
import { drawDotScreen, type DotScreen } from "../../parts/dot-grid.ts";
import { COLUMNS, drawPicture, HIKER, LAYOUT, OPENING_LAYOUT, PICTURE, TRAVEL, type Picture } from "../../slides/travel.ts";
import rows from "./screen.json" with { type: "json" };

const BOULDER: Picture = { name: "boulder" };

/** Frames on which the out-of-focus picture changes, and on which it comes into focus. */
const REPLACED = 1829;
const SHARP = 1836;
const BLUR = 6;

const SCREEN: DotScreen = { left: 66.57, top: 279.56, pitch: 12.67, radius: 0.76, start: 1817, rows };

/** A soft band of paper that crosses the picture from its top right to its bottom left. */
interface Wash {
  /** Where the band points, in degrees. */
  readonly angle: number;
  /** From its middle to where it has faded out. */
  readonly reach: number;
  readonly alpha: number;
}

const FIRST_WASH: Wash = { angle: 131, reach: 150, alpha: 0.94 };
const SECOND_WASH: Wash = { angle: 126, reach: 95, alpha: 0.82 };

/** The picture as somebody has it selected. */
export function drawBoulder(stage: Stage, track: Tracks, frame: number): void {
  const top = OPENING_LAYOUT.pictureTop;
  inPicture(stage, top, () => {
    drawPicture(stage, 0, BOULDER, top);
    drawWash(stage, FIRST_WASH, track.at("boulder.wash", frame));
  });
}

/** The old picture out of focus under a screen of dots, then the new one, which comes into focus behind the wash. */
export function drawReplacement(stage: Stage, track: Tracks, frame: number): void {
  if (frame >= 1850) return drawPicture(stage, 0, HIKER);
  inPicture(stage, TOP, () => {
    const picture = frame < REPLACED ? BOULDER : HIKER;
    if (frame < SHARP) {
      stage.blurred(BLUR, (soft) => drawSpread(soft, picture));
    } else {
      drawPicture(stage, 0, picture);
    }
    drawWash(stage, SECOND_WASH, track.at("hiker.wash", frame));
    if (frame < SHARP) drawDotScreen(stage, SCREEN, frame);
  });
}

const [LEFT] = COLUMNS;
const TOP = LAYOUT.pictureTop;
const RIGHT = LEFT + PICTURE.width;

function inPicture(stage: Stage, top: number, draw: () => void): void {
  stage.clipped(LEFT, top, PICTURE.width, PICTURE.bottom - top, 0, draw);
}

/** The picture with its mirror image beyond every edge, so that a blur has something to reach for there. */
function drawSpread(stage: Stage, picture: Picture): void {
  const { ctx } = stage;
  for (const [flipX, flipY] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    for (const x of flipX > 0 ? [0] : [LEFT * 2, RIGHT * 2]) {
      for (const y of flipY > 0 ? [0] : [TOP * 2, PICTURE.bottom * 2]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(flipX, flipY);
        drawPicture(stage, 0, picture);
        ctx.restore();
      }
    }
  }
}

const STEPS = 12;

function drawWash(stage: Stage, { angle, reach, alpha }: Wash, middle: number): void {
  const [dx, dy] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
  const at = (distance: number) => [LEFT + dx * distance, TOP + dy * distance] as const;
  const stops = Array.from({ length: STEPS + 1 }, (_, i) => {
    const offset = i / STEPS;
    const strength = alpha * Math.sin(offset * Math.PI) ** 2;
    return [offset, `rgb(241 237 225 / ${strength.toFixed(3)})`] as const;
  });
  stage.rect(LEFT, OPENING_LAYOUT.pictureTop, PICTURE.width, PICTURE.bottom - OPENING_LAYOUT.pictureTop, stage.linear(...at(middle - reach), ...at(middle + reach), stops));
}

/** The outline and the tag of a selected picture. */
export function drawSelection(stage: Stage): void {
  const top = 265.35;
  stage.frame(LEFT - 0.2, top, PICTURE.width, PICTURE.bottom - top, 0, 1.4, C.orange);
  stage.card(LEFT - 0.2, 238.6, 35, 22.3, 3, C.orange);
  stage.text("img", 68.9, 253, { font: "inter400", size: 12.85, color: TRAVEL.paper });
}
