/** "Studio Report.": a year in four figures, a photograph and a bar chart. */
import type { Stage } from "../../engine/stage.ts";
import type { Slide } from "../slide.ts";
import {
  AXIS, bold, chip, dash, divider, dots, FOOT_RULE_Y, label, light, masthead, PAGE, picture, regular, rule, typeset,
} from "./chrome.ts";

const EDGE = "#ececec";

interface Tile {
  readonly x: number;
  readonly y: number;
  readonly title: string;
  readonly value: string;
  readonly note: string;
  readonly filled?: boolean;
}
const TILE = { width: 284.4, height: 127.6 } as const;
const TILES: readonly Tile[] = [
  { x: 51.5, y: 398.2, title: "01 — REVENUE", value: "€8.4M", note: "FY 2025", filled: true },
  { x: 353.5, y: 398.2, title: "02 — COMPLETED", value: "24", note: "BUILT · 2025" },
  { x: 51.5, y: 535.2, title: "03 — GROWTH", value: "+18", note: "YOY · REVENUE" },
  { x: 353.5, y: 535.2, title: "04 — PENDING", value: "11", note: "IN DESIGN" },
];

const CHART = { x: 671, y: 402, right: 1228.4, bottom: 662.6, foot: 629.4, barWidth: 77.4, pitch: 88.62, firstBar: 689.5 } as const;
const BARS: readonly { readonly year: string; readonly count: string; readonly top: number }[] = [
  { year: "'21", count: "14", top: 519.9 },
  { year: "'22", count: "16", top: 503.4 },
  { year: "'23", count: "19", top: 479.5 },
  { year: "'24", count: "21", top: 476.2 },
  { year: "'25", count: "23", top: 476.2 },
  { year: "'26", count: "24", top: 476.2 },
];

function drawTile(stage: Stage, { x, y, title, value, note, filled }: Tile): void {
  if (filled) stage.card(x, y, TILE.width, TILE.height, 2.5, AXIS.bone);
  stage.frame(x, y, TILE.width, TILE.height, 2.5, 1, filled ? "#eae6e2" : EDGE);
  typeset(stage, [
    [title, x + 18.3, y + 26.1, label(10.65, 0.204, AXIS.soft)],
    [value, x + 18.5, y + 83.7, bold(53.8, -0.042)],
    [note, x + 18.4, y + 110.1, label(10.45, 0.162, AXIS.mid)],
  ]);
}

function drawChart(stage: Stage): void {
  stage.frame(CHART.x, CHART.y, CHART.right - CHART.x, CHART.bottom - CHART.y, 2.5, 1, EDGE);
  typeset(stage, [
    ["05 — BUILT / YEAR", 689.3, 428, label(10, 0.257, AXIS.soft)],
    ["2021 — 2026", 1208.5, 428.4, label(10.7, 0.145, "#787878", "right")],
  ]);
  rule(stage, 440.3, AXIS.innerRule, 689.6, 1210);
  for (const [i, { year, count, top }] of BARS.entries()) {
    const last = i === BARS.length - 1;
    const x = CHART.firstBar + i * CHART.pitch;
    const centre = x + CHART.barWidth / 2;
    stage.card(x, top, CHART.barWidth, CHART.foot - top, [2, 2, 0, 0], last ? AXIS.burgundy : AXIS.graphite);
    stage.text(count, centre - 0.2, top - 11.5, bold(17.9, -0.014, last ? AXIS.burgundy : AXIS.ink, "center"));
    stage.text(year, centre - 1.1, 646.7, label(10.2, 0.15, last ? AXIS.burgundy : AXIS.soft, "center"));
  }
}

function draw(stage: Stage): void {
  masthead(stage, { markX: 53.3, markY: 29.4, nameX: 77.2, fieldX: 146.5, field: label(11.1, 0.135, AXIS.faint), baseline: 40.5 });
  const head = label(10.8, 0.265);
  const foot = label(10.7, 0.242);
  typeset(stage, [
    ["STUDIO REPORT", 912.9, 40.5, head],
    ["04 / 06", 1066, 40.4, { ...head, color: AXIS.mid }],
    ["FY 2025", 1226.1, 40.5, { ...head, color: AXIS.mid, align: "right" }],
    ["ANNUAL REPORT", 85.8, 99.2, label(11.1, 0.302, AXIS.burgundy)],
    ["INTERNAL · CONFIDENTIAL", 1226.1, 98.9, label(10.55, 0.231, AXIS.soft, "right")],
    ["Studio", 51.3, 196.4, bold(97.4, -0.046)],
    ["Report.", 51.1, 282.4, light(98, -0.049)],
    ["A calm year of measured growth across three studios", 51.4, 325.5, regular(15.9, 0.003)],
    ["— civic, cultural and residential work in concrete,", 51.4, 349.5, regular(15.85, 0.004)],
    ["steel and timber.", 51.4, 373.5, regular(15.9, 0.003)],
    ["STUDIO REPORT", 51.3, 693, foot],
    ["FY 2025 · Q4", 210.1, 693, { ...foot, color: AXIS.soft }],
    ["287 BUILT SINCE 2009", 370, 693, foot],
    ["AXIS-ARCHITECTURE.CO", 981.4, 693, label(10.7, 0.203)],
    ["PG 27", 1226.5, 693, label(10.7, 0.2, "#787878", "right")],
  ]);
  dots(stage, 40.5, 10.8, AXIS.pale, [1050, 1146]);
  dots(stage, 693, 10.7, AXIS.pale, [189, 1169.5]);
  divider(stage, 343.6, 683.5, 694.7, "#e9e9e9");
  dash(stage, 94.9);
  rule(stage, FOOT_RULE_Y, AXIS.footRule);

  picture(stage, "studio", 670.6, 117.9, 558.2, 271, { zoom: 1.02, focus: [0.4, 0.6] });
  chip(stage, 683.1, 128.8, 157.2, 20.6, "#f3f4f1", 0.93);
  stage.text("OSLO STUDIO · 2026", 693.4, 142.4, label(8.9, 0.24));
  stage.card(1062.7, 337.4, 154, 40, 2.5, "#ffffff", 0.95);
  typeset(stage, [
    ["24 staff", 1074.1, 354.2, bold(14.36, -0.019)],
    ["ACROSS · 03 CITIES", 1074, 369.8, label(9.75, 0.133, AXIS.soft)],
  ]);

  for (const tile of TILES) drawTile(stage, tile);
  stage.text("%", 159.7, 618.6, bold(25, 0, AXIS.burgundy));
  drawChart(stage);
}

export const STUDIO_REPORT: Slide = { ...PAGE, draw };
