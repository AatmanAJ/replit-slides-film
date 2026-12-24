import { withAlpha } from "../engine/color.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import { type Line, typeset } from "../scenes/decks/typeset.ts";
import type { Slide } from "./slide.ts";

const PAPER = "#f3ede1";
const PANEL = "#fcf6ec";
const INK = "#19140c";
const CLAY = "#ce795d";
/** The one word of the title that is set in a deeper clay. */
const BRICK = "#a45c4a";
/** Clay for small type. */
const RUST = "#c46c50";
const DEEP_RUST = "#b9644a";
const PEACH = "#e7b59a";
const SMOKE = "#7c766c";
/** Small type, from firm to faint. */
const FIRM = "#484235";
const SOFT = "#605c51";
const PALE = "#736e64";
const FAINT = "#9f998d";

/** One pixel of the 1920 wide page this slide was laid out on. */
const HAIR = 0.82;

const type = (font: TextStyle["font"]) => (size: number, tracking: number, color = INK): TextStyle => ({ font, size, tracking, color });
const mono = type("mono400");
const text = type("frauncesText500");
const title = type("fraunces400");
const sans = type("inter400");

const KPI_LABEL = mono(13.55, 0.172, FIRM);
const KPI_VALUE = text(50.6, -0.04);
const KPI_UNIT = text(24.7, 0, "#504a3d");
const KPI_DELTA = mono(13.5, 0.035, RUST);
const BODY = sans(18.2, -0.0017, "#605a4e");
const SHARE = text(22.9, -0.007);
const AMOUNT = mono(12.4, 0.05, DEEP_RUST);
const SEGMENT = sans(14.6, -0.0035, "#635f53");

const LINES: readonly Line[] = [
  ["ANNUAL LETTER", 61.13, 50.79, mono(15.18, 0.17, FIRM)],
  ["FY 2026", 246.25, 51.02, mono(15.2, 0.155, FIRM)],
  ["SECTION 03", 61.23, 113.46, mono(15.36, 0.2, RUST)],
  ["THE YEAR IN NUMBERS", 248.15, 113.21, mono(14.96, 0.221, RUST)],
  ["A year of", 61.45, 217.07, title(100.74, -0.0234)],
  ["compound", 388.22, 217.2, { ...title(101.05, -0.0247, BRICK), font: "frauncesItalic" }],
  ["growth.", 61.31, 312.98, title(101.19, -0.025)],
  ["FY 2026 closed at record run-rate revenue,", 1133.48, 223.58, BODY],
  ["with the customer base expanding across", 1133.48, 251.92, BODY],
  ["every segment we serve — from individual", 1133.48, 280.16, BODY],
  ["researchers to global enterprise.", 1133.48, 308.53, BODY],
  ["Annualized revenue", 87.14, 439.03, text(26.95, -0.017)],
  ["Q1 '25 → Q4 '26", 343.31, 439.11, mono(14.14, 0.062, SOFT)],
  ["ARR", 779, 442.75, mono(14.24, 0.034, SOFT)],
  ["New ARR", 846.08, 442.89, mono(14.34, 0.034, SOFT)],
  ["Source: Internal finance · run-rate basis", 86.95, 665.14, mono(14.4, 0.0312, SOFT)],
  ["+187 % YoY", 818.6, 664.83, mono(13.96, 0.05, DEEP_RUST)],
  ["Revenue mix", 997.65, 438.92, text(26.89, -0.0167)],
  ["By segment", 1396.42, 439.16, mono(14.36, 0.033, SOFT)],
  ["Trailing twelve months", 997.75, 664.95, mono(14.25, 0.0375, SOFT)],
  ["3 segments", 1396.21, 665.1, mono(14.6, 0.024, RUST)],
  ["$310M", 1048.07, 557.03, text(23.77, -0.019)],
  ["FY26 ARR", 1057.54, 574.72, mono(9.5, 0.093, "#807d72")],
  ["Pg 17", 1464.38, 868.07, mono(14.36, 0.048, FAINT)],
  ["58%", 1210.7, 496.86, SHARE], ["$180M", 1260.8, 496.88, AMOUNT], ["Enterprise", 1210.58, 518.95, SEGMENT],
  ["28%", 1210.71, 557.16, SHARE], ["$87M", 1261.78, 557.05, AMOUNT], ["API platform", 1210.8, 579.69, SEGMENT],
  ["14%", 1210.82, 616.98, SHARE], ["$43M", 1258.14, 617.22, AMOUNT], ["Research access", 1210.51, 639.94, SEGMENT],
];

interface Kpi {
  readonly x: number;
  readonly label: string;
  readonly value: string;
  readonly unit?: readonly [text: string, x: number];
  readonly delta: string;
}

/** The four figures along the bottom. */
const KPIS: readonly Kpi[] = [
  { x: 61.18, label: "RUN-RATE REVENUE", value: "$310", unit: ["M", 168.66], delta: "187 % YoY" },
  { x: 449.08, label: "PAID CUSTOMERS", value: "14.2", unit: ["K", 539.21], delta: "212 % YoY" },
  { x: 811.68, label: "NET REVENUE RETENTION", value: "162", unit: ["%", 891.06], delta: "24 pts vs FY25" },
  { x: 1174.38, label: "MARKETS SERVED", value: "47", delta: "19 added" },
];
const KPI_BASELINE = { label: 763.12, value: 820.47, delta: 845.22 };

const PANELS = [{ x: 61.98, w: 874.6 }, { x: 975.18, w: 536.6 }] as const;
const PANEL_Y = { y: 389.92, h: 291.4 };

/** The revenue chart was stretched sideways by this much to fill its panel, lettering and dots included. */
const STRETCH = 1.75;
const CHART = { left: 169.98, right: 914.68, base: 619.92 };
/** Quarter, middle of its column, height of the curve and top of the bar. */
const QUARTERS: ReadonlyArray<readonly [label: string, x: number, curve: number, bar: number]> = [
  ["Q1'25", 193.48, 610.42, 611.02],
  ["Q2'25", 297.68, 607.22, 605.02],
  ["Q3'25", 403.58, 602.22, 598.02],
  ["Q4'25", 509.08, 594.12, 587.72],
  ["Q1'26", 613.18, 581.42, 574.22],
  ["Q2'26", 719.08, 564.22, 556.52],
  ["Q3'26", 824.58, 540.22, 533.42],
  ["Q4'26", 892.98, 510.82, 507.22],
];
const SCALE_LINES = [["$320M", 485.52], ["$240M", 523.92], ["$160M", 561.92], ["$80M", 600.52], ["$0", 619.92]] as const;
const BAR_WIDTH = 14;

const DONUT = { x: 1084.98, y: 561.42, radius: 62.7, thickness: 19.4 };
const SHARES = [[0, 0.58, CLAY], [0.58, 0.86, PEACH], [0.86, 1, SMOKE]] as const;
const SWATCHES = [[481.82, CLAY], [542.02, PEACH], [602.22, SMOKE]] as const;
/** The little bars under "Markets served": tops, from left to right. */
const MARKETS = [843.52, 840.82, 838.12, 835.82, 831.32, 828.12, 823.22];

const rule = (stage: Stage, x: number, y: number, w: number, alpha: number): void => stage.rect(x, y, w, HAIR, INK, alpha);

function chart(stage: Stage): void {
  const { left, right, base } = CHART;
  const top = QUARTERS[QUARTERS.length - 1][2];
  const at = (x: number) => x / STRETCH;
  stage.ctx.save();
  stage.ctx.scale(STRETCH, 1);
  for (const [label, y] of SCALE_LINES) {
    rule(stage, at(left), y - HAIR / 2, at(right - left), label === "$0" ? 0.14 : 0.05);
    stage.text(label, at(158.88), y + 3.65, { ...mono(8.35, 0, PALE), align: "right" });
  }
  for (const [, x, , bar] of QUARTERS) stage.rect(at(x - BAR_WIDTH / 2), bar, at(BAR_WIDTH), base - bar, SMOKE, 0.3);
  const curve = QUARTERS.map(([, x, y]) => `${at(x)} ${y}`).join("L");
  const area = new Path2D(`M${at(QUARTERS[0][1])} ${base}L${curve}V${base}Z`);
  stage.fill(area, stage.linear(0, top, 0, base, [[0, withAlpha(CLAY, 0.38)], [1, withAlpha(CLAY, 0.03)]]));
  stage.stroke(new Path2D(`M${curve}`), 1.6, CLAY);
  for (const [label, x, y] of QUARTERS) {
    const last = y === top;
    stage.disc(at(x), y, last ? 4.1 : 2.4, last ? CLAY : PANEL);
    if (!last) stage.ring(at(x), y, 2.4, 1.3, CLAY);
    stage.text(label, at(x), 637.62, { ...mono(8.4, -0.004, PALE), align: "center" });
  }
  stage.text("Q4 ’26 — $310M", at(679.88), 474.62, { font: "inter600", size: 8.62, color: INK });
  stage.ctx.restore();
  stage.ctx.setLineDash([2.6, 3.4]);
  stage.line(811.88, 479.52, 889.78, 509.52, 0.9, SMOKE);
  stage.ctx.setLineDash([]);
}

function donut(stage: Stage): void {
  const { x, y, radius, thickness } = DONUT;
  for (const [from, to, color] of SHARES) {
    const arc = new Path2D();
    arc.arc(x, y, radius, (from - 0.25) * 2 * Math.PI, (to - 0.25) * 2 * Math.PI);
    stage.stroke(arc, thickness, color);
  }
  for (const [top, color] of SWATCHES) stage.rect(1190.48, top, 10.9, 10.9, color);
}

/** A small arrow pointing up, before every change. */
function rise(stage: Stage, x: number, baseline: number): void {
  stage.within({ x, y: baseline }, () => stage.stroke(new Path2D("M4 0V-8.4M1.4 -5.6L4 -8.4L6.6 -5.6"), 1, RUST));
}

function kpis(stage: Stage): void {
  for (const { x, label, value, unit, delta } of KPIS) {
    stage.text(label, x, KPI_BASELINE.label, KPI_LABEL);
    stage.text(value, x - 0.6, KPI_BASELINE.value, KPI_VALUE);
    if (unit) stage.text(unit[0], unit[1], KPI_BASELINE.value, KPI_UNIT);
    rise(stage, x, KPI_BASELINE.delta);
    stage.text(delta, x + 17.6, KPI_BASELINE.delta, KPI_DELTA);
  }
  for (const x of [423.98, 786.58, 1148.88]) stage.rect(x, 749.52, HAIR, 100, INK, 0.12);
  stage.stroke(new Path2D("M693.78 845.32C706.18 843.12 717.18 838.52 729.18 833.12C740.18 828.12 748.18 824.52 758.98 821.82"), 1.5, CLAY);
  stage.disc(758.98, 821.82, 1.9, CLAY);
  stage.ring(1096.28, 834.92, 12.2, 2.3, CLAY);
  for (const [i, top] of MARKETS.entries()) {
    const last = i === MARKETS.length - 1;
    stage.rect(1444.38 + i * 9.35, top, 5.7, 849.42 - top, last ? CLAY : SMOKE, last ? 1 : 0.5);
  }
}

/** "A year of compound growth.": a page of an annual letter with a chart, a donut and four figures. */
export const ANNUAL: Slide = {
  width: 1573.3,
  height: 885,
  draw(stage) {
    stage.clipped(0, 0, this.width, this.height, 22, () => {
      stage.rect(0, 0, this.width, this.height, PAPER);
      rule(stage, 61.18, 66.02, 1451, 0.13);
      rule(stage, 61.18, 726.12, 1451, 0.2);
      stage.disc(230.98, 46.22, 2.6, FAINT);
      stage.disc(215.48, 108.12, 1.3, CLAY);
      for (const { x, w } of PANELS) {
        stage.rect(x, PANEL_Y.y, w, PANEL_Y.h, PANEL);
        stage.frame(x, PANEL_Y.y, w, PANEL_Y.h, 0, HAIR, INK, 0.1);
      }
      stage.rect(758.98, 435.32, 14, 3.6, CLAY);
      stage.rect(826.38, 435.32, 13.6, 3.6, SMOKE);
      typeset(stage, LINES);
      chart(stage);
      donut(stage);
      kpis(stage);
    });
  },
};
