import type { PhotoName } from "../engine/photos.ts";
import type { Stage } from "../engine/stage.ts";
import { type FontName, layout } from "../engine/type.ts";
import { F, MARGIN, PLUS_LIFT, squares } from "./finance-house.ts";
import type { Slide } from "./slide.ts";

const WIDTH = 1920;
const HEIGHT = 1080;

/** Everything below this line belongs to the lighter band of figures. */
export const BAND = 779.6;
/** The band's upright rules. */
export const UPRIGHTS = [386.8, 838.9, 1656.1];
export const BAND_LINE = "#709f8e";
export const BAND_GREEN = "#1d4d3a";

/** The kinds of words on the page: words of one kind share a colour. */
export type Ink = "quiet" | "strong" | "title" | "paragraph" | "label" | "figure" | "country" | "pillInk" | "page";

export const INKS: Readonly<Record<Ink, string>> = {
  quiet: "#588678",
  strong: F.white,
  title: F.white,
  paragraph: "#709e94",
  label: F.yellow,
  figure: "#fcfffd",
  country: "#fcfffd",
  pillInk: "#303d32",
  page: "#5e8877",
};

interface Face {
  readonly font: FontName;
  readonly size: number;
  readonly tracking: number;
}
export interface Word extends Face {
  readonly ink: Ink;
  readonly text: string;
  readonly x: number;
  readonly y: number;
}

const set = (ink: Ink, face: Face, rows: readonly (readonly [text: string, x: number, y: number])[]): Word[] =>
  rows.map(([text, x, y]) => ({ ink, ...face, text, x, y }));
const display = (size: number, tracking = -0.031): Face => ({ font: "display400", size, tracking });

const PARAGRAPH = [
  "World finance refers to the global system",
  "that manages money, investments, trade,",
  "and economic activity across countries.",
  "",
  "It includes institutions like the",
  "International Monetary Fund and World",
  "Bank, international markets, banks, and",
  "governments working together.",
];

export const WORDS: readonly Word[] = [
  ...set("quiet", { font: "display500", size: 16.2, tracking: 0 }, [["Report", MARGIN, 65.3]]),
  ...set("strong", { font: "inter600", size: 16, tracking: 0 }, [["2026", 129.9, 65.3]]),
  ...set("strong", { font: "inter600", size: 15.9, tracking: -0.065 }, [["world.com", 1787.6, 65.3]]),
  ...set("title", display(80), [["World Finance", MARGIN, 200.4], ["Report", MARGIN, 280.6]]),
  ...set("paragraph", display(28.95), PARAGRAPH.map((line, i) => [line, MARGIN, 393.3 + i * 34.76])),
  ...set("label", display(43.2), [["Total debt", 47.2, 876.8], ["S&P 500", 434.3, 876.8], ["Top conuntries", 886.5, 876.8]]),
  ...set("figure", display(96, -0.03), [["$19.2 B", 47.3, 993], ["+ 6.23 %", 435.2, 993]]),
  ...set("country", display(52.7), [["USA", 886.9, 977.5], ["China", 1311.6, 977.5]]),
  ...set("pillInk", { font: "display500", size: 33, tracking: -0.03 }, [["+ 4.22 %", 1028.5, 970], ["+ 4.12 %", 1479.8, 970]]),
  ...set("page", { font: "display500", size: 24, tracking: -0.03 }, [["Pg 02", 1814, 1017]]),
];

/** The outlines of a line of type: usually one, and two when it starts with a plus sign, which is lifted to the middle of the figures. */
export function trace({ text, x, y, font, size, tracking }: Word, shift = 0): Path2D[] {
  const outline = (part: string, left: number, baseline: number): Path2D => {
    const path = new Path2D();
    path.addPath(layout(font, part, tracking).path, { a: size, b: 0, c: 0, d: size, e: left, f: baseline });
    return path;
  };
  if (!text.startsWith("+")) return [outline(text, x + shift, y)];
  const { pens } = layout(font, text, tracking);
  return [outline("+", x + shift, y - PLUS_LIFT * size), outline(text.slice(1), x + shift + pens[1] * size, y)];
}

export function write(stage: Stage, word: Word, color: string): void {
  for (const path of trace(word)) stage.fill(path, color);
}

interface Picture {
  readonly name: PhotoName;
  readonly x: number;
  readonly focus: readonly [number, number];
  readonly zoom?: number;
  readonly caption: string;
  readonly figure: string;
}
export const PICTURE = { y: 116, w: 319.4, h: 583.3 };
export const PICTURES: readonly Picture[] = [
  { name: "runners", x: 838.9, focus: [0.46, 0.6], zoom: 1.7, caption: "Health prices", figure: "+ 12.5%" },
  { name: "city", x: 1189.4, focus: [0.57, 0.2], zoom: 1.4, caption: "Housing prices", figure: "+ 24%" },
  { name: "cafe", x: 1541.7, focus: [0.58, 0.6], zoom: 1.9, caption: "Food prices", figure: "+ 18%" },
];

export function pictures(stage: Stage): void {
  for (const { name, x, focus, zoom, caption, figure } of PICTURES) {
    stage.photo(name, x, PICTURE.y, PICTURE.w, PICTURE.h, { focus, zoom });
    const words = [
      ...set("title", display(35, -0.046), [[caption, x + 23, 602.3]]),
      ...set("title", display(43.2), [[figure, x + 22.8, 655.9]]),
    ];
    for (const word of words) write(stage, word, "#ffffff");
  }
}

/** The small yellow squares: after the title, on the corner of the first picture, and on the band's edge. */
export const TITLE_SQUARE = [294.8, 247.6] as const;
export const PICTURE_SQUARE = [839.2, 98.2] as const;
export const BAND_SQUARE = [0, 747] as const;

export const PILL = { y: 927, h: 62.8, radius: 7 };
export const PILLS = [{ x: 1016.4, w: 151.2 }, { x: 1467.8, w: 140.4 }];

/** The two white pills and the short bar between the countries. */
export function pills(stage: Stage, color: string, bar: string): void {
  stage.rect(1238.6, 942.7, 2.6, 31, bar);
  for (const { x, w } of PILLS) stage.card(x, PILL.y, w, PILL.h, PILL.radius, color);
}

/** The rule on top of the band and its uprights; `swell` makes them thicker. */
export function bandRules(stage: Stage, across: string, uprights: string, swell = 0): void {
  stage.line(0, BAND, WIDTH, BAND, 2 + swell, across);
  for (const x of UPRIGHTS) stage.line(x, BAND, x, HEIGHT, 2.4 + swell, uprights);
}

/** The dot between "Report" and "2026". */
export const dot = (stage: Stage, color: string): void => stage.disc(117.3, 59.7, 2.3, color);

export const FINANCE_REPORT: Slide = {
  width: WIDTH,
  height: HEIGHT,
  draw(stage) {
    stage.rect(0, 0, WIDTH, HEIGHT, F.pine);
    stage.rect(0, BAND, WIDTH, HEIGHT - BAND, BAND_GREEN);
    bandRules(stage, BAND_LINE, BAND_LINE);
    pictures(stage);
    pills(stage, "#f4f2f2", "#d0efe3");
    dot(stage, INKS.strong);
    for (const word of WORDS) write(stage, word, INKS[word.ink]);
    squares(stage, [TITLE_SQUARE, PICTURE_SQUARE, BAND_SQUARE]);
  },
};
