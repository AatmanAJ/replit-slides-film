import type { Paint, Stage, Stop, TextStyle } from "../engine/stage.ts";
import { type Line, typeset } from "../scenes/decks/typeset.ts";
import type { Slide } from "./slide.ts";

const INK = "#140c1c";
const RED = "#ef5a65";

const headline = (color: Paint): TextStyle => ({ font: "bricolage72", size: 53.2, tracking: -0.0465, color });
const title = (color: string): TextStyle => ({ font: "bricolageText", size: 25.2, tracking: -0.034, color });
const body = (color: string): TextStyle => ({ font: "jakarta600", size: 11.05, tracking: -0.0092, color });
const footer = (color: string): TextStyle => ({ font: "jakarta700", size: 8.4, tracking: 0.212, color });
const tag = (color: string): TextStyle => ({ font: "jakarta700", size: 7.7, tracking: 0.2, color, align: "center" });
const numeral = (color: string): TextStyle => ({ font: "bricolageText", size: 15.5, tracking: -0.004, color, align: "center" });

const LINES: readonly Line[] = [
  ["studio.warmth", 77.6, 51, { font: "bricolageText", size: 13.25, tracking: -0.0259, color: INK }],
  ["BUILT AROUND THREE IDEAS", 91.8, 94.6, { font: "jakarta600", size: 9.34, tracking: 0.323, color: RED }],
  ["OUR PRINCIPLES", 779.7, 47.8, { font: "jakarta700", size: 9.71, tracking: 0.2625, color: "#e2535f" }],
  ["Serious work, served", 56.2, 152.1, headline(INK)],
  ["with", 522.2, 152.1, headline(INK)],
  ["THREE PRINCIPLES, EVERY PAGE", 56, 511.2, { font: "jakarta600", size: 9.68, tracking: 0.2838, color: "#666b6d" }],
  ["02 / 03", 853.4, 508.6, { font: "bricolageText", size: 13.31, tracking: -0.02, color: "#4c4542" }],
];

/** One of the three principles, as a card of its own colour. */
interface Principle {
  readonly number: string;
  readonly tag: string;
  readonly title: string;
  readonly body: readonly string[];
  readonly footer: string;
  readonly ground: readonly Stop[];
  readonly shade: string;
  readonly ink: { readonly title: string; readonly body: string; readonly footer: string; readonly number: string; readonly tag: string };
  /** Two colours of the disc behind the number, from its top left to its bottom right. */
  readonly disc: readonly [string, string];
  /** Colour of the pill behind the tag and its distance from the left edge of the card. */
  readonly pill: { readonly color: string; readonly x: number; readonly width: number };
}

const PRINCIPLES: readonly Principle[] = [
  {
    number: "01", tag: "THINK", title: "Clarity", footer: "— DECISIONS, NOT DECORATION",
    body: ["One idea per slide. One color doing the", "heavy lifting. Less to read, more to feel."],
    ground: [[0, "#fff9ea"], [0.25, "#fff5df"], [0.46, "#fef3da"], [0.68, "#feefce"], [1, "#fde8ba"]],
    shade: "#f4ca74",
    ink: { title: INK, body: "#5f5242", footer: "#8f8260", number: "#ffffff", tag: "#7e7857" },
    disc: ["#f8bc45", "#fe8b9a"],
    pill: { color: "#fffcf5", x: 199.4, width: 46.3 },
  },
  {
    number: "02", tag: "FEEL", title: "Warmth", footer: "— TONE IS HALF THE MESSAGE",
    body: ["Friendly without being soft. Confident", "without being cold. The room should lean in,", "not check the clock."],
    ground: [[0, "#ff8fae"], [0.17, "#ff829a"], [0.36, "#fe707e"], [0.54, "#ff5f66"], [0.71, "#f0525d"], [0.94, "#df4052"], [1, "#db3d4f"]],
    shade: "#f2707e",
    ink: { title: "#ffffff", body: "#ffe4e5", footer: "#ffcbca", number: "#d6444f", tag: "#ffede9" },
    disc: ["#fff5ee", "#fff5ee"],
    pill: { color: "#ff858f", x: 208, width: 38.5 },
  },
  {
    number: "03", tag: "MAKE", title: "Craft", footer: "— POLISH IS A FEATURE",
    body: ["Type set with care. Color used on purpose.", "The small details people never name but", "always notice."],
    ground: [[0, "#e5fafc"], [0.17, "#ddf6fa"], [0.37, "#d0f4f7"], [0.54, "#c2f0f4"], [0.68, "#bbeaf2"], [0.82, "#b4e6ef"], [1, "#a8e0ed"]],
    shade: "#8fd5e3",
    ink: { title: INK, body: "#34565e", footer: "#55828a", number: "#ffffff", tag: "#5e7677" },
    disc: ["#48a7b8", "#7a71b6"],
    pill: { color: "#f6fdff", x: 203.1, width: 43.7 },
  },
];

const CARD = { x: 57.6, y: 193.6, width: 263.2, height: 186.1, radius: 18, pitch: 287.35 };
/** Text inside a card starts here; first baselines of its title, body and footer, from the card's top left corner. */
const INSET = { x: 14.3, title: 79, body: 104.2, leading: 16, footer: 165.8 };
const DISC = { x: 28.2, y: 28.7, radius: 13.9 };
const PILL = { y: 19.6, height: 18.4, baseline: 31.5 };

const SWOOSH: readonly Stop[] = [
  [0, "#fdc945"], [0.032, "#fdc84c"], [0.12, "#ffbe5b"], [0.24, "#feb473"], [0.38, "#ffa78c"], [0.52, "#ff9da5"], [0.6, "#fe95b2"],
  [0.66, "#f390b2"], [0.74, "#e489b0"], [0.81, "#d582b2"], [0.875, "#c27fb4"], [0.945, "#b27baa"], [1, "#a874b2"],
];
const WHEEL: readonly string[] = ["#87ceaf", "#5ca1ba", "#8385b8", "#b969a1", "#e55e76", "#f68d5c", "#f8c45c", "#d0ca84"];

/** A gradient across a box that runs 20 degrees off the vertical, touching the corners. */
function slanted(stage: Stage, width: number, height: number, stops: readonly Stop[]): CanvasGradient {
  const [dx, dy] = [Math.sin(Math.PI / 9), Math.cos(Math.PI / 9)];
  const reach = (width * dx + height * dy) / 2;
  const [x, y] = [width / 2, height / 2];
  return stage.linear(x - dx * reach, y - dy * reach, x + dx * reach, y + dy * reach, stops);
}

/** The broad brush stroke along the top edge, thinner towards the right. */
function swoosh(stage: Stage, width: number): void {
  const path = new Path2D();
  path.moveTo(388, -1);
  path.bezierCurveTo(382, 6, 380, 14, 381.5, 24);
  path.bezierCurveTo(385, 42, 398, 52.6, 412, 53.2);
  path.bezierCurveTo(420, 53.6, 428, 53.1, 436, 52.4);
  path.lineTo(width, 14.2);
  path.lineTo(width, -1);
  path.closePath();
  stage.fill(path, stage.linear(381, 0, width, 0, SWOOSH));
}

/** The studio's mark: a small colour wheel. */
function wheel(stage: Stage, x: number, y: number, radius: number): void {
  const colors = stage.ctx.createConicGradient(-Math.PI / 2, x, y);
  for (const [i, color] of [...WHEEL, WHEEL[0]].entries()) colors.addColorStop(i / WHEEL.length, color);
  stage.disc(x, y, radius, colors);
}

function principle(stage: Stage, { number, tag: name, title: words, body: text, footer: note, ground, ink, disc, pill }: Principle): void {
  const { width, height, radius } = CARD;
  stage.card(0, 0, width, height, radius, slanted(stage, width, height, ground));
  const [x, y, r] = [DISC.x, DISC.y, DISC.radius];
  stage.disc(x, y, r, stage.linear(x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7, [[0, disc[0]], [1, disc[1]]]));
  stage.text(number, x, y + 4.4, numeral(ink.number));
  stage.card(pill.x, PILL.y, pill.width, PILL.height, PILL.height / 2, pill.color);
  stage.text(name, pill.x + pill.width / 2, PILL.baseline, tag(ink.tag));
  stage.text(words, INSET.x, INSET.title, title(ink.title));
  for (const [i, line] of text.entries()) stage.text(line, INSET.x, INSET.body + i * INSET.leading, body(ink.body));
  stage.text(note, INSET.x + 0.2, INSET.footer, footer(ink.footer));
}

/** "Serious work, served with color.": three principles on cards of yellow, red and blue. */
export const SERIOUS_WORK: Slide = {
  width: 951.5,
  height: 536.4,
  draw(stage) {
    stage.rect(0, 0, this.width, this.height, stage.linear(0, 0, -122.6, 323.5, [[0, "#fff8f2"], [0.35, "#fff9ef"], [1, "#fff5e5"]]));
    stage.disc(37, 507.5, 99.5, stage.radial(37, 516, 104, [
      [0, "#a1dadb"], [0.14, "#a8dedd"], [0.35, "#b3e2e1"], [0.62, "#c6e8e6"], [0.9, "#daf0ec"], [1, "#e3f3ec"],
    ]));
    swoosh(stage, this.width);
    wheel(stage, 63, 46.7, 7.8);
    stage.line(56.1, 91.2, 84.2, 91.2, 1.4, "#f06b75");
    typeset(stage, LINES);
    stage.text("color.", 627.7, 151.8, {
      ...headline(stage.linear(630, 0, 748, 0, [[0, "#ff6671"], [0.3, "#ff84a1"], [0.6, "#e087af"], [0.85, "#a97aaf"], [1, "#9c79b1"]])),
      size: 52.1, tracking: -0.0382,
    });
    const at = (i: number): number => CARD.x + i * CARD.pitch;
    stage.blurred(7, (soft) => {
      for (const [i, { shade }] of PRINCIPLES.entries()) soft.card(at(i) + 3, CARD.y + 8, CARD.width - 6, CARD.height - 1, CARD.radius, shade, 0.3);
    });
    for (const [i, one] of PRINCIPLES.entries()) stage.within({ x: at(i), y: CARD.y }, () => principle(stage, one));
    stage.rect(0, this.height - 1, this.width, 1, "#d8d3cb");
  },
};
