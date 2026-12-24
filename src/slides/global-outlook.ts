import type { Stage } from "../engine/stage.ts";
import { BODY, F, header, LABEL, MARGIN, RIGHT, type Row, rows, RULE, squares, TITLE } from "./finance-house.ts";
import type { Slide } from "./slide.ts";

const WIDTH = 1920;
const HEIGHT = 1080;
const QUIET = "#83ad9e";
const LINE = "#609685";

const CENTRE = { x: 960, y: 540.4 };
const RING = 310.8;
const SUN = 287.7;

const LEFT_LABELS: readonly Row[] = [["Moderate Global Growth", MARGIN, 239.5], ["Disinflation Trend", MARGIN, 769.4]];
const RIGHT_LABELS: readonly Row[] = [["Divergence Across Regions", RIGHT, 239.5], ["Trade & Investment Recovery", RIGHT, 769.4]];
const LEFT_LINES: readonly Row[] = [
  ["GDP expansion expected", MARGIN, 307.8],
  ["around 2.8%–3.2%, driven by", MARGIN, 346.1],
  ["services and resilient demand", MARGIN, 384.3],
  ["Inflation easing globally,", MARGIN, 837.7],
  ["though uneven across regions", MARGIN, 876],
  ["and sectors", MARGIN, 914.4],
];
const RIGHT_LINES: readonly Row[] = [
  ["Advanced economies slowing;", RIGHT, 307.8],
  ["emerging markets leading", RIGHT, 346.1],
  ["growth momentum", RIGHT, 384.3],
  ["Gradual rebound in global", RIGHT, 837.7],
  ["trade flows, but below pre-", RIGHT, 876],
  ["pandemic pace", RIGHT, 914.4],
];

function cross(stage: Stage): void {
  const { x, y } = CENTRE;
  stage.line(x, 0, x, y - RING, RULE, LINE);
  stage.line(x, y + RING, x, HEIGHT, RULE, LINE);
  stage.line(0, y, x - RING, y, RULE, LINE);
  stage.line(x + RING, y, WIDTH, y, RULE, LINE);
  stage.ring(x, y, RING, 1.8, LINE);
}

export const GLOBAL_OUTLOOK: Slide = {
  width: WIDTH,
  height: HEIGHT,
  draw(stage) {
    stage.rect(0, 0, WIDTH, HEIGHT, F.pine);
    header(stage, F.white, "#608d7d");
    cross(stage);
    squares(stage, [[927, 0], [0, 540], [1887, 507.4], [960.4, 1047.4]]);
    stage.disc(CENTRE.x, CENTRE.y, SUN, F.yellow);
    const title = { ...TITLE, align: "center", color: "#0c3c25" } as const;
    stage.text("Global", 960.8, 527.8, title);
    stage.text("Outlook", 960.8, 631.5, title);
    rows(stage, LEFT_LABELS, { ...LABEL, color: QUIET });
    rows(stage, RIGHT_LABELS, { ...LABEL, align: "right", color: QUIET });
    rows(stage, LEFT_LINES, { ...BODY, color: F.white });
    rows(stage, RIGHT_LINES, { ...BODY, align: "right", color: F.white });
  },
};
