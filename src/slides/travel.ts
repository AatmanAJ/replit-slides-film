/** The travel slide two people work on: a dark panel with a headline over three trips, on a grid of hairlines. */
import type { PhotoOptions, Stage } from "../engine/stage.ts";
import type { PhotoName } from "../engine/photos.ts";
import { roundedPolygon, type Corner } from "../parts/rounded-polygon.ts";

export const TRAVEL = { width: 960, height: 540.55, paper: "#f2efe2", panel: "#0f291c" } as const;

const INK = "#151309";
const TYPE = "#151b19";
const HAIRLINE = 0.3;
const OUTLINE = { color: "#908677", thickness: 0.6, radius: 14.6 };

/** Where the hairlines run, besides the one along the top of the pictures. */
const ACROSS = [215.87, 452.7, 492.2] as const;
const DOWN = [62.6, 309, 356.7, 603.2, 650.8, 897.4] as const;

/** What stands elsewhere in the opening shot. */
interface Layout {
  readonly panelTop: number;
  readonly pictureTop: number;
  readonly tile: Tile;
  readonly trips: readonly Trip[];
}
/** The light square with an arrow, on the crossing of the panel's own lines. */
interface Tile {
  readonly x: number;
  readonly y: number;
  readonly size: number;
}
const PANEL_BOX = { x: 5.97, w: 948.03, h: 185.1, radius: 9 };
/** Every trip's picture ends on the same line. */
export const PICTURE = { width: 246.5, bottom: 452.7 };
/** The left edges of the three columns. */
export const COLUMNS = [62.6, 356.7, 650.8] as const;

export interface Picture extends PhotoOptions {
  readonly name: PhotoName;
}

interface Trip {
  readonly title: string;
  readonly distance: string;
  readonly hours: string;
  /** Where the clock and the star stand, from the left edge of the column. */
  readonly clock: number;
  readonly star: number;
  /** What fills its box, unless something else draws it there. */
  readonly picture?: Picture;
}

const BEACH: Picture = { name: "beach" };
const BIRCHES: Picture = { name: "birches" };
export const HIKER: Picture = { name: "hiker" };

const TRIPS: readonly Trip[] = [
  { title: "Mountain Hike", distance: "12", hours: "4", clock: 114.9, star: 206.8 },
  { title: "Tropical", distance: "2.5", hours: "All", clock: 113.4, star: 206.9, picture: BEACH },
  { title: "Forest", distance: "8 km", hours: "3", clock: 113.3, star: 207.5, picture: BIRCHES },
];
const THUMBNAIL_TRIPS: readonly Trip[] = [
  { title: "Desert Safari", distance: "4 km", hours: "3 h", clock: 113, star: 207, picture: HIKER },
  { title: "Ocean Escape", distance: "5 km", hours: "2 h", clock: 113, star: 207, picture: BIRCHES },
  { title: "Cultural Voyage", distance: "3 km", hours: "4 h", clock: 113, star: 207, picture: BEACH },
];

export const LAYOUT: Layout = { panelTop: 6.1, pictureTop: 268.06, tile: { x: 419.25, y: 108.95, size: 47.7 }, trips: TRIPS };
/** The panel and the pictures start a little higher here, and the square stands further to the left. */
export const OPENING_LAYOUT: Layout = { panelTop: 5.1, pictureTop: 267.05, tile: { x: 341.8, y: 108.4, size: 46.7 }, trips: TRIPS };
/** The same slide as it lies in the editor's panel, with other trips on it. */
export const THUMBNAIL_LAYOUT: Layout = { ...OPENING_LAYOUT, pictureTop: 263, trips: THUMBNAIL_TRIPS };

const TITLE = { font: "arimo", size: 17.8, tracking: 0.0064, color: "#101319" } as const;
const FACT = { font: "arimo", size: 10.4, color: TYPE } as const;
const FACTS = { middle: 472.3, baseline: 475.4, pin: 19.5, gap: 10.35 };

/** Everything but the headline, which people are editing, and the first trip's picture, which gets replaced. */
export function drawTravelSlide(stage: Stage, layout = LAYOUT): void {
  const { width, height, paper } = TRAVEL;
  const { panelTop, pictureTop, trips } = layout;
  stage.card(0, 0, width, height, OUTLINE.radius, paper);
  for (const [i, { picture }] of trips.entries()) if (picture) drawPicture(stage, i, picture, pictureTop);
  for (const y of [...ACROSS, pictureTop]) stage.line(0, y, width, y, HAIRLINE, INK);
  for (const x of DOWN) stage.line(x, panelTop + PANEL_BOX.h, x, height, HAIRLINE, INK);
  drawPanel(stage, layout);
  for (const [i, trip] of trips.entries()) stage.within({ x: COLUMNS[i], y: 0 }, () => drawTrip(stage, trip));
  stage.frame(0, 0, width, height, OUTLINE.radius, OUTLINE.thickness, OUTLINE.color);
}

/** One of the three pictures. */
export function drawPicture(stage: Stage, column: number, { name, ...options }: Picture, top = LAYOUT.pictureTop): void {
  stage.photo(name, COLUMNS[column], top, PICTURE.width, PICTURE.bottom - top, options);
}

function drawPanel(stage: Stage, { panelTop: y, tile }: Layout): void {
  const { x, w, h, radius } = PANEL_BOX;
  const { x: left, y: top, size } = tile;
  stage.card(x, y, w, h, radius, TRAVEL.panel);
  const [right, bottom] = [left + size, top + size];
  for (const at of [left, right]) stage.line(at, y, at, y + h, HAIRLINE, "#ffffff", 0.43);
  for (const at of [top, bottom]) stage.line(right, at, x + w, at, HAIRLINE, "#ffffff", 0.43);
  stage.rect(left, top, size, size, TRAVEL.paper);
  // The shaft and the head of the arrow.
  const [cx, cy] = [left + size / 2, top + size / 2];
  stage.polyline([[cx - 8.6, cy], [cx + 8.6, cy]], 1.84, TRAVEL.panel);
  stage.polyline([[cx, cy - 8.6], [cx + 8.6, cy], [cx, cy + 8.6]], 1.84, TRAVEL.panel);
}

function drawTrip(stage: Stage, { title, distance, hours, clock, star }: Trip): void {
  stage.text(title, 13.4, 244.5, TITLE);
  drawCornerArrow(stage, 219.6, 243.4);
  const { middle, baseline, pin, gap } = FACTS;
  drawPin(stage, pin, middle);
  stage.text(distance, pin + gap, baseline, FACT);
  drawClock(stage, clock, middle);
  stage.text(hours, clock + gap, baseline, FACT);
  drawStar(stage, star, middle);
  stage.text("4.", star + gap, baseline, FACT);
}

/** A small grey arrow to the top right: this trip opens. */
function drawCornerArrow(stage: Stage, x: number, y: number): void {
  const reach = 3.6;
  const grey = "#9c9ba0";
  stage.polyline([[x - reach, y + reach], [x + reach, y - reach]], 1.4, grey);
  stage.polyline([[x - reach, y - reach], [x + reach, y - reach], [x + reach, y + reach]], 1.4, grey);
}

const ICON_LINE = 0.95;

function drawPin(stage: Stage, x: number, y: number): void {
  const path = new Path2D();
  // A round head whose sides run down to a blunt point.
  path.arc(x, y - 1, 4, Math.PI, 0);
  path.bezierCurveTo(x + 4, y + 1.5, x + 1.2, y + 4.1, x + 0.6, y + 4.7);
  path.quadraticCurveTo(x, y + 5.1, x - 0.6, y + 4.7);
  path.bezierCurveTo(x - 1.2, y + 4.1, x - 4, y + 1.5, x - 4, y - 1);
  path.closePath();
  stage.stroke(path, ICON_LINE, TYPE);
  stage.ring(x, y - 1, 1.5, ICON_LINE, TYPE);
}

function drawClock(stage: Stage, x: number, y: number): void {
  stage.ring(x, y, 5, ICON_LINE, TYPE);
  stage.polyline([[x, y - 3], [x, y], [x + 2, y + 1]], ICON_LINE, TYPE);
}

const STAR: readonly Corner[] = Array.from({ length: 10 }, (_, i) => {
  const [reach, radius] = i % 2 ? [2.6, 0.5] : [6.25, 0.5];
  const angle = (i * Math.PI) / 5 - Math.PI / 2;
  return [Math.cos(angle) * reach, Math.sin(angle) * reach, radius];
});

function drawStar(stage: Stage, x: number, y: number): void {
  stage.within({ x, y: y + 0.45 }, () => stage.fill(roundedPolygon(STAR), "#122c1f"));
}
