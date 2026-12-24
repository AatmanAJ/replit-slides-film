/** The last frame of the green dots the prompt has turned into, just before the report bursts out of them. */
import type { Stage } from "../../engine/stage.ts";
import { type Grid, paintGrid } from "./grid.ts";

const LEFT = 506.3;
const TOP = 288;
/** Distance from one dot to the next, which is also the dots' width. */
const PITCH = { x: 50.91, y: 50.13 };
const COLUMNS = 18;
const ROWS = 10;
const WIDTH = COLUMNS * PITCH.x;
const HEIGHT = ROWS * PITCH.y;

/** Dots that have run together: column, row, and how many columns and rows they span. */
const PILLS: readonly (readonly [column: number, row: number, columns: number, rows: number])[] = [
  [10, 0, 1, 2], [7, 4, 2, 1], [14, 6, 1, 2], [0, 9, 2, 1],
];

const centres = (count: number, from: number, pitch: number) => Array.from({ length: count }, (_, i) => from + (i + 0.5) * pitch);

/** The colour at the middle of every dot. */
const COLORS: Grid = {
  x: centres(COLUMNS, LEFT, PITCH.x),
  y: centres(ROWS, TOP, PITCH.y),
  rows: [
    "f4ede6 e9e6df dadad1 bbc5ba 9dab9f 728d80 4e6f5f 305949 1d4b3a 134432 0c3f2f 0a3d2d 0a3d2b 083b29 083b29 083b2b 0a3b2b 083b29",
    "f7f0e9 efeae3 e0e0d7 cbcfc6 adb7ac 879c91 648073 44685a 2d5847 1f4d3c 154534 10412f 103e2f 0b3e2c 0a3d2b 0a3d2b 0a3d2d 0a3d2d",
    "f7f0e9 f1ece5 e6e4dc d6d8cf bfc6bc a2aea3 81968b 5d7d6f 496b5d 335b4b 245242 1e4c3b 174635 134432 10412f 10412f 10412f 0f402e",
    "f7f0e9 f6efe8 eee9e2 e4e2da d3d5cc b8c2b7 9fada1 81968a 658275 517264 3e6656 335b4b 2a5444 214e3d 204d3e 1e4c3b 1e4b3a 1f4d3c",
    "f6efe8 f6efe8 f1ece5 ede8e1 e0e0d8 d0d3c9 bac3b8 a1b1a5 8a9d90 778e81 617f72 537567 456a5b 426557 396151 345e4e 365e4e 365e4d",
    "f0ebe4 f2ede6 f4ede6 f1ece5 e9e7df e0e0d7 d3d5cc c3cac0 b1bbb0 9dada1 889d90 7a9185 6a887b 678376 5d7b6e 5b796c 59796c 597a6c",
    "e6e4dc eee9e2 f1ece5 f1ece5 f1ece5 ede8e1 e6e4dc dcdcd3 ccd0c7 bdc6bc b1bbb0 a6b1a6 97a89c 93a397 889d91 859a8e 84998e 84998e",
    "d1d3ca e1dfd7 e9e5dd eee9e2 efeae3 f0ebe4 efeae3 ebe6df e1e0d7 dadad1 d3d5cc c5ccc2 bec6bb b5c0b5 b3bdb3 b0bbb0 aeb9ae afb9ae",
    "b8c0b7 c8cec3 d7d9d0 e0e0d7 ebe6df efeae3 f1ece5 f0ebe4 efeae3 eae5de e6e4dc e0e0d7 dcdcd3 d5d7ce d5d5cc d3d3ca d0d2c9 d1d3ca",
    "98a69a a8b6ac bcc5ba d0d2c8 dadcd3 e6e4dc ede8e1 efeae3 f1ece5 f4ede6 f0ebe4 efeae3 eae5de e7e5dd e8e6de e6e4dc e6e4dc e6e4dc",
  ],
};

export function drawDots(stage: Stage): void {
  const dots = new Path2D();
  const add = (column: number, row: number, columns: number, rows: number) =>
    dots.roundRect(LEFT + column * PITCH.x, TOP + row * PITCH.y, columns * PITCH.x, rows * PITCH.y, PITCH.y / 2);
  for (let row = 0; row < ROWS; row++) for (let column = 0; column < COLUMNS; column++) add(column, row, 1, 1);
  for (const pill of PILLS) add(...pill);
  // Between the dots the same colours show very faintly.
  stage.ctx.globalAlpha = 0.08;
  paintGrid(stage, COLORS, LEFT, TOP, WIDTH, HEIGHT);
  stage.ctx.globalAlpha = 1;
  stage.clippedTo(dots, () => paintGrid(stage, COLORS, LEFT, TOP, WIDTH, HEIGHT));
}
