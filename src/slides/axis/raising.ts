/** "Raising $5M": the ask, what it pays for, the team and the terms. */
import type { Stage } from "../../engine/stage.ts";
import type { Slide } from "../slide.ts";
import {
  AXIS, bold, chip, dash, divider, dots, FOOT_RULE_Y, label, light, masthead, PAGE, picture, rule, typeset, withStop,
} from "./chrome.ts";

/** One use of the money. The bar runs from `BAR.x`: `filled` in burgundy, the rest of the track up to `track` in pink. */
interface Use {
  readonly baseline: number;
  readonly percent: string;
  readonly signX: number;
  readonly name: string;
  readonly filled: number;
  readonly track: number;
  readonly note: string;
}
const BAR = { x: 304.6, height: 10.1, pink: "#f2e9ec" } as const;
const USES: readonly Use[] = [
  { baseline: 454.2, percent: "40", signX: 88.5, name: "New Studios", filled: 566, track: 601.9, note: "BERLIN · LISBON · 2027" },
  { baseline: 520.1, percent: "30", signX: 87.8, name: "Senior Hires", filled: 478.1, track: 567.7, note: "12 ARCHITECTS · 2 PARTNERS" },
  { baseline: 586, percent: "20", signX: 87.2, name: "Build Tech", filled: 412.7, track: 550.2, note: "BIM · SUSTAINABILITY TOOLING" },
  { baseline: 652, percent: "10", signX: 81.6, name: "Marketing", filled: 368, track: 592.7, note: "BRAND BOOK · PUBLISHING" },
];
const USE_RIGHT = 808.4;
const USE_RULES = [414.5, 480.4, 546, 611.8, 677.5] as const;

const TERMS = { x: 844.6, y: 512.4, width: 384, height: 149 } as const;
const TERM_CELLS: readonly { readonly x: number; readonly y: number; readonly title: string; readonly value: string }[] = [
  { x: 861, y: 561.3, title: "ROUND", value: "Series A" },
  { x: 1043.2, y: 561.3, title: "VALUATION", value: "$22M post" },
  { x: 861, y: 614.6, title: "CLOSING", value: "Q3 2026" },
  { x: 1043.2, y: 614.6, title: "LEAD", value: "Open" },
];

function drawUse(stage: Stage, { baseline, percent, signX, name, filled, track, note }: Use): void {
  const top = baseline - 12.1;
  stage.card(BAR.x, top, track - BAR.x, BAR.height, 2, BAR.pink);
  stage.card(BAR.x, top, filled - BAR.x, BAR.height, [2, 0, 0, 2], AXIS.burgundy);
  typeset(stage, [
    [percent, 51.4, baseline + 3.3, bold(27.5, -0.012)],
    ["%", signX, baseline + 3.3, bold(15.2, 0, AXIS.burgundy)],
    [name, 133.2, baseline, bold(19.1, -0.013)],
    [note, 807, baseline - 3.2, label(10.6, 0.2, AXIS.mid, "right")],
  ]);
}

function draw(stage: Stage): void {
  masthead(stage, { markX: 53.3, markY: 29.4, nameX: 77.1, fieldX: 146.4, field: label(11.1, 0.135, AXIS.faint), baseline: 40.4 });
  const head = label(10.45, 0.294);
  const foot = label(10.55, 0.254);
  typeset(stage, [
    ["INVESTMENT", 969.9, 40, head],
    ["05 / 06", 1094.7, 40, { ...head, color: AXIS.mid }],
    ["2026", 1225.9, 40, { ...head, color: AXIS.mid, align: "right" }],
    ["SERIES A · INVESTMENT ASK", 85.9, 95.4, label(10.45, 0.357, AXIS.burgundy)],
    ["Raising", 51, 151.1, bold(41.6, -0.032)],
    ["$", 51.4, 325, bold(204.4, 0, AXIS.burgundy)],
    ["5M", 170.9, 325.4, bold(204.8, -0.07)],
    ["USE OF FUNDS", 51.3, 401, label(10.7, 0.273, AXIS.soft)],
    ["24 MONTH RUNWAY", 806.9, 401, label(10.35, 0.19, AXIS.mid, "right")],
    ["SERIES A", 51.2, 692.9, foot],
    ["PITCH", 164.3, 692.9, { ...foot, color: AXIS.soft }],
    ["INVEST@AXIS-ARCHITECTURE.CO", 260.2, 692.9, foot],
    ["AXIS-ARCHITECTURE.CO", 981.3, 692.9, label(10.75, 0.199)],
    ["PG 28", 1226.5, 692.9, label(10.65, 0.206, "#767676", "right")],
  ]);
  withStop(stage, "to fuel growth", 97.3, 382.7, light(38.4, -0.025));
  dots(stage, 40, 10.45, AXIS.pale, [1078.8, 1175.2]);
  dots(stage, 692.9, 10.55, AXIS.pale, [143.5, 1169.5]);
  divider(stage, 234, 683.4, 694.6, "#e9e9e9");
  dash(stage, 92);
  dash(stage, 377.9, 82);
  for (const y of USE_RULES) rule(stage, y, "#e7e7e7", undefined, USE_RIGHT);
  rule(stage, FOOT_RULE_Y + 0.2, AXIS.footRule);
  for (const use of USES) drawUse(stage, use);

  picture(stage, "team", 844.2, 83.4, 384.6, 415.8, { zoom: 1.08, focus: [0.55, 0.5] });
  chip(stage, 857, 93.7, 159.2, 21, "#f6f6f4", 0.95);
  stage.text("TEAM · OSLO · 2026", 867.1, 108, label(9.4, 0.2));
  stage.card(856.7, 439.6, 360, 49.6, 2.5, "#ffffff", 0.93);
  stage.text("The people behind the work.", 869.9, 461.3, bold(16.5, -0.007));
  stage.text("24 STAFF · 03 STUDIOS", 869.7, 478.7, label(10.2, 0.181, AXIS.soft));

  stage.card(TERMS.x, TERMS.y, TERMS.width, TERMS.height, 2.5, "#edf2f5");
  stage.frame(TERMS.x, TERMS.y, TERMS.width, TERMS.height, 2.5, 1, "#dfe3e9");
  stage.text("ROUND · TERMS", 860.9, 539, label(11, 0.249, "#999da0"));
  for (const { x, y, title, value } of TERM_CELLS) {
    stage.text(title, x - 0.1, y, label(9.4, 0.18, "#686c6f"));
    stage.text(value, x, y + 26.7, bold(19, -0.01));
  }
}

export const RAISING: Slide = { ...PAGE, draw };
