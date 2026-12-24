import type { Stage } from "../engine/stage.ts";
import { BODY, F, FIGURE, header, LABEL, MARGIN, type Row, rows, RULE, squares, TITLE } from "./finance-house.ts";
import type { Slide } from "./slide.ts";

const WIDTH = 1920;
const HEIGHT = 1080;
const QUIET = "#66877b";
const LINE = "#558071";

/** Left edge of the second column of text. */
const SECOND = 811.4;

const LABELS: readonly Row[] = [
  ["Expected Rate cuts", MARGIN, 481.7],
  ["New tax laws", SECOND, 481.7],
  ["Key instituitions", MARGIN, 864.7],
  ["Disinflation in Progress", SECOND, 849.2],
];
const FIGURES: readonly Row[] = [
  ["0.25%", MARGIN, 599.5],
  ["12 points", SECOND, 599.5],
];
const LINES: readonly Row[] = [
  ["Federal Reserve", MARGIN, 933],
  ["European Central Bank", MARGIN, 998.7],
  ["Headline inflation is declining,", SECOND, 917.5],
  ["but core inflation remains", SECOND, 955.6],
  ["sticky, especially in services", SECOND, 993.7],
];

/** Two columns of three touching circles; the one in the middle on the right is filled. */
const CIRCLE = { x: 1557.4, y: 518.4, pitch: 201.7, radius: 100.8 };
const ARROW_THICKNESS = 9.5;

function circles(stage: Stage): void {
  for (const column of [0, 1]) {
    for (const row of [0, 1, 2]) {
      const [x, y] = [CIRCLE.x + column * CIRCLE.pitch, CIRCLE.y + row * CIRCLE.pitch];
      if (column === 1 && row === 1) stage.disc(x, y, CIRCLE.radius, F.pine);
      else stage.ring(x, y, CIRCLE.radius, 1.8, LINE);
    }
  }
  stage.polyline([[1557, 465], [1557, 573]], ARROW_THICKNESS, F.pine);
  stage.polyline([[1503.5, 517], [1557, 573.5], [1611.5, 517]], ARROW_THICKNESS, F.pine);
}

export const MONETARY_POLICY: Slide = {
  width: WIDTH,
  height: HEIGHT,
  draw(stage) {
    stage.rect(0, 0, WIDTH, HEIGHT, F.mint);
    header(stage, F.pine, QUIET, 66.9);
    stage.text("Monetary Policy", 960, 224, { ...TITLE, align: "center", color: F.pine });
    stage.line(0, 348, WIDTH, 348, RULE, LINE);
    stage.line(0, 713, 1457, 713, RULE, LINE);
    stage.line(748, 348, 748, HEIGHT, RULE, LINE);
    squares(stage, [[0, 314], [1887, 314]]);
    rows(stage, LABELS, { ...LABEL, color: QUIET });
    rows(stage, FIGURES, { ...FIGURE, color: F.pine });
    rows(stage, LINES, { ...BODY, color: F.pine });
    circles(stage);
  },
};
