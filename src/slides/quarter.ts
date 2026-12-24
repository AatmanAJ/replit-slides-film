/** A slide that only ever shows as a thumbnail: a quarter in review, with a chart of readers and a row of figures. */
import type { Stage, TextStyle } from "../engine/stage.ts";

const SIZE = { width: 960, height: 540, radius: 12 };
const PAPER = "#f1ecd9";
const GREEN = "#1c3a26";
const CREAM = "#efecdb";
const INK = "#1d2b23";
const LEFT = 30;

const BODY: TextStyle = { font: "inter400", size: 11, color: "#707568" };
const FAINT: TextStyle = { font: "inter400", size: 8.5, tracking: 0.12, color: "#a49f8b" };
const HEADING: TextStyle = { font: "serif", size: 44.5, tracking: -0.02, color: INK };

const FIRST = ["Readers came back more often than in", "any quarter before. Weekend editions", "grew fastest, and time on page rose in", "all four of our markets."];
const SECOND = ["The letters page doubled its post, and", "events sold out in every city that", "hosted one this spring."];

/** The chart's box on its white panel, and the values of its two lines from left to right, as heights on the slide. */
const PANEL = { x: 337.5, y: 55, w: 587, h: 322, color: "#fcfaf4" };
const CHART = { left: 396, right: 914, bottom: 317 };
const ALL_READERS = [221.6, 216, 209, 203, 197, 190, 178, 165, 152.6];
const SUBSCRIBERS = [290.6, 286, 282, 278, 274, 270, 263, 255, 246.5];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"];
const LEGEND = [[822, "All", INK], [853, "Subscribers", "#a59568"]] as const;
const SCALE = ["20M", "15M", "10M", "5M", "0"];

const FIGURES = [
  { x: 30, label: "NEW SUBSCRIBERS", value: "1,247", note: "up from the last quarter", bars: 188 },
  { x: 269, label: "MONTHLY READERS", value: "1.2M", note: "in all four markets", bars: 414 },
  { x: 494, label: "TIME ON PAGE", value: "4:32", note: "minutes on average", bars: 638 },
  { x: 714, label: "RENEWALS", value: "94%", note: "of yearly plans" },
];
const BARS = [6, 7.5, 9, 9.5, 12, 15, 18];

export function drawQuarterSlide(stage: Stage): void {
  const { width, height, radius } = SIZE;
  stage.card(0, 0, width, height, radius, PAPER);
  stage.card(0, 399, width, height - 399, [0, 0, radius, radius], GREEN);
  stage.text("meridian Review", LEFT, 31, { font: "inter600", size: 11, color: INK });
  stage.text("Q3 report", 119, 31, { font: "inter500", size: 11, color: "#4c584d" });
  stage.text("meridian", 930, 31, { font: "inter600", size: 11, color: INK, align: "right" });
  stage.text("READERSHIP   Q3", LEFT, 65, FAINT);
  stage.text("The Quarter", LEFT, 114, HEADING);
  stage.text("in Review", LEFT, 152.6, HEADING);
  for (const [i, line] of FIRST.entries()) stage.text(line, LEFT, 184 + i * 17.8, BODY);
  for (const [i, line] of SECOND.entries()) stage.text(line, LEFT, 263 + i * 18, BODY);
  stage.line(LEFT, 371, 230, 371, 0.6, "#cac2ad");
  drawChart(stage);
  for (const figure of FIGURES) drawFigure(stage, figure);
  stage.ring(904, 521, 9, 1.6, "#8ca28f");
}

function drawChart(stage: Stage): void {
  const { x, y, w, h, color } = PANEL;
  const { left, right, bottom } = CHART;
  stage.rect(x, y, w, h, color);
  stage.text("Monthly readers", 354, 90, { font: "serif", size: 18, color: INK });
  stage.text("JAN – SEP", 492, 90, FAINT);
  for (const [x, label, dot] of LEGEND) {
    stage.disc(x, 87, 3, dot);
    stage.text(label, x + 7, 90, { ...FAINT, tracking: 0.02 });
  }
  stage.text("Peak in September", 852, 118, { font: "inter600", size: 10, color: INK, align: "right" });
  stage.fill(under(ALL_READERS), stage.linear(0, 153, 0, bottom, [[0, "#c1c6c9"], [0.75, "#dddfdc"], [1, "#edebe5"]]));
  stage.fill(under(SUBSCRIBERS), stage.linear(0, 246, 0, bottom, [[0, "#dac68a"], [1, "#fcfaf4"]]));
  stage.stroke(through(ALL_READERS), 2.4, INK);
  stage.stroke(through(SUBSCRIBERS), 1.6, "#a59568");
  stage.disc(right, ALL_READERS[ALL_READERS.length - 1], 4.6, INK);
  for (const [i, label] of SCALE.entries()) stage.text(label, 388, 150 + i * 42.5, { ...FAINT, tracking: 0, align: "right" });
  for (const [i, month] of MONTHS.entries()) stage.text(month, left + (i * (right - left)) / 8, 337, { ...FAINT, tracking: 0, align: "center" });
  stage.text("Readers with at least one visit a month", 354, 366, { ...FAINT, tracking: 0 });
}

function through(heights: readonly number[]): Path2D {
  const { left, right } = CHART;
  const path = new Path2D();
  for (const [i, y] of heights.entries()) path.lineTo(left + (i * (right - left)) / (heights.length - 1), y);
  return path;
}

function under(heights: readonly number[]): Path2D {
  const path = through(heights);
  path.lineTo(CHART.right, CHART.bottom);
  path.lineTo(CHART.left, CHART.bottom);
  path.closePath();
  return path;
}

function drawFigure(stage: Stage, { x, label, value, note, bars }: (typeof FIGURES)[number]): void {
  stage.text(label, x, 427, { ...FAINT, color: "#9eb2a2" });
  stage.text(value, x, 513, { font: "serif", size: 32, color: CREAM });
  stage.text(note, x, 527, { font: "inter400", size: 8, color: "#7e9685" });
  if (bars === undefined) return;
  for (const [i, height] of BARS.entries()) stage.rect(bars + i * 6.2, 527 - height, 4.4, height, "#bac5b6");
}
