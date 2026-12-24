import type { Stage, TextStyle } from "../engine/stage.ts";
import { change, F, header, MARGIN, type Row, rows, RULE, squares, TITLE } from "./finance-house.ts";
import type { Slide } from "./slide.ts";

const WIDTH = 1920;
const HEIGHT = 1080;
const QUIET = "#66877b";
const LINE = "#558071";

/** Where the page is split: left and right, and the left half again. */
const SPLIT = { x: 959.4, y: 540 };
const PANEL = { x: 60.6, y: 597.6, w: 838.6, h: 423.2, radius: 9 };

const YEARS = ["2002", "2006", "2010", "2016", "2020", "2024", "2028"];
/** First dashed upright, and the distance to the next. */
const GRID = { x: 111.5, step: 120.7, top: 684, bottom: 956 };
/** The curve up to today, then where it is headed. */
const HISTORY = "M108 878.9L232.3 860.9H353L473.8 842.4L594.4 815.6L716 763.4L779.4 717.4";
const FORECAST = "M779.4 717.4L837 680.5";
const TODAY = { x: 779.4, y: 717.4 };

const YEAR: TextStyle = { font: "display400", size: 20, tracking: -0.045, align: "center", color: "#bababa" };
const CAPTION: readonly Row[] = [["Growth history", 89.4, 641.7]];

/** The percentages: right aligned, one below the other. */
const PERCENT = { font: "display500", size: 239.5, tracking: -0.0295, align: "right" } as const;
const PITCH = 240.5;
const PERCENTS = ["+ 10%", "+ 11%", "+ 12%"];
/** Above this line the column has faded out completely; from `clear` down it is fully there. */
const FADE = { gone: 365, clear: 588 };

function dashed(stage: Stage, dash: readonly number[], draw: () => void): void {
  stage.ctx.setLineDash([...dash]);
  draw();
  stage.ctx.setLineDash([]);
}

function chart(stage: Stage): void {
  const { x, y, w, h, radius } = PANEL;
  stage.card(x, y, w, h, radius, "#ffffff");
  rows(stage, CAPTION, { font: "display500", size: 23.7, tracking: -0.0235, color: "#818884" });
  stage.text("2028", 811, 641.8, { font: "display500", size: 25.1, tracking: -0.055, color: "#273230" });
  dashed(stage, [6, 8], () => {
    for (const i of YEARS.keys()) stage.line(GRID.x + i * GRID.step, GRID.top, GRID.x + i * GRID.step, GRID.bottom, 2, "#cfcfcf");
  });
  for (const [i, year] of YEARS.entries()) stage.text(year, GRID.x + i * GRID.step, 995.7, YEAR);
  dashed(stage, [9, 6], () => stage.line(TODAY.x, TODAY.y, TODAY.x, y + h, 2, "#6e5050"));
  stage.stroke(new Path2D(HISTORY), 4.4, "#1e2c29");
  dashed(stage, [8, 6], () => stage.stroke(new Path2D(FORECAST), 4.4, "#1e2c29"));
  stage.disc(TODAY.x, TODAY.y, 9.4, F.pine);
}

/** The percentages of the years before fade away upwards. */
function percentages(stage: Stage): void {
  const past = stage.linear(0, FADE.gone, 0, FADE.clear, [[0, "rgba(134, 164, 155, 0)"], [1, "#86a69c"]]);
  for (const [i, percent] of PERCENTS.entries()) {
    const latest = i === PERCENTS.length - 1;
    change(stage, percent, 1859, 987.7 - (PERCENTS.length - 1 - i) * PITCH, { ...PERCENT, color: latest ? F.pine : past });
  }
}

export const GROWTH_PROJECTIONS: Slide = {
  width: WIDTH,
  height: HEIGHT,
  draw(stage) {
    stage.rect(0, 0, WIDTH, HEIGHT, F.mint);
    header(stage, F.pine, QUIET);
    rows(stage, [["Growth", MARGIN, 195.5], ["Projections", MARGIN, 296.7]], { ...TITLE, color: F.pine });
    stage.line(SPLIT.x, 0, SPLIT.x, HEIGHT, RULE, LINE);
    stage.line(0, SPLIT.y, SPLIT.x, SPLIT.y, RULE, LINE);
    squares(stage, [[960.4, 0], [926.6, 540.6]]);
    chart(stage);
    percentages(stage);
  },
};
