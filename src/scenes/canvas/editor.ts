/** 2111-2191: the editor closes in around the slide: a bar from above, a panel of thumbnails from the left. In the slide's units. */
import type { Point, Stage, TextStyle } from "../../engine/stage.ts";
import type { Tracks } from "../../engine/track.ts";
import { roundedPolygon, type Corner } from "../../parts/rounded-polygon.ts";
import { drawNewsroomSlide } from "../../slides/newsroom.ts";
import { drawQuarterSlide } from "../../slides/quarter.ts";
import { drawTravelSlide, THUMBNAIL_LAYOUT, TRAVEL } from "../../slides/travel.ts";
import { drawSettledHeadline } from "./headline.ts";

export const EDITOR_FROM = 2111;
/** Paul presses Export: the button turns black. */
const PRESSED = 2177;

const PAPER = "#fdfbf7";
const EDGE = { color: "#908677", thickness: 0.8 };
const BAR = { left: -900, right: 2000, top: -500, bottom: -75.2 };
const PANEL = { left: -305.9, right: -33.1, bottom: 1200 };

const INK = "#000000";
const ICON = "#18152b";

interface Button {
  readonly x: number;
  readonly w: number;
  readonly label: string;
  /** Where the label starts, and its baseline. */
  readonly text: Point;
  readonly icon: (stage: Stage, color: string) => void;
}
const BUTTON = { y: -139.2, h: 44.1, radius: 4.8, color: "#eee6da" };
const LABEL = { font: "deckBook", size: 23.9, tracking: -0.0257 } as const;

const CANVAS: Button = { x: -286.7, w: 141.4, label: "Canvas", text: [-234.1, -108.7], icon: drawPalette };
const EXPORT: Button = { x: 935.9, w: 133.4, label: "Export", text: [989.2, -111.4], icon: drawDownload };
const PRESENT: Button = { x: 1079.1, w: 144.9, label: "Present", text: [1132.4, -109], icon: drawPlay };

interface Thumbnail {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  /** Where its number stands. */
  readonly number: Point;
  readonly draw: (stage: Stage) => void;
}
const THUMBNAILS: readonly Thumbnail[] = [
  { x: -242, y: -42.4, width: 163.8, number: [-281.7, 6.5], draw: drawNewsroomSlide },
  { x: -243, y: 87.4, width: 163.9, number: [-281.1, 133.7], draw: drawTravelThumbnail },
  { x: -246, y: 214.8, width: 170.9, number: [-281.9, 261.4], draw: drawNewsroomSlide },
  { x: -248.2, y: 340.8, width: 168.3, number: [-284.1, 388.6], draw: drawQuarterSlide },
];
const NUMBER: TextStyle = { font: "inter400", size: 25.5, color: INK };

export function drawEditor(stage: Stage, track: Tracks, frame: number): void {
  stage.within(track.group("editor", ["x", "y", "scale"], frame), () => {
    const scale = track.at("editor.scale", frame);
    stage.within({ x: track.at("panel.x", frame) / scale, y: 0 }, () => drawPanel(stage));
    drawThumbnails(stage, (n) => track.at(`thumb${n}.x`, frame) / scale);
    stage.within({ x: 0, y: track.at("bar.y", frame) / scale }, () => drawBar(stage, frame >= PRESSED, track.at("export.scale", frame)));
  });
}

function drawPanel(stage: Stage): void {
  const { left, right, bottom } = PANEL;
  stage.rect(left, BAR.bottom, right - left, bottom - BAR.bottom, PAPER);
  for (const x of [left, right]) stage.line(x, BAR.bottom, x, bottom, EDGE.thickness, EDGE.color);
}

/** They come in after the panel, one behind the other: `offset` says how far each still has to go. */
function drawThumbnails(stage: Stage, offset: (n: number) => number): void {
  for (const [index, { x, y, width, number, draw }] of THUMBNAILS.entries()) {
    stage.within({ x: offset(index + 1), y: 0 }, () => {
      stage.text(String(index + 1), ...number, NUMBER);
      stage.within({ x, y, scale: width / TRAVEL.width }, () => draw(stage));
    });
  }
}

function drawTravelThumbnail(stage: Stage): void {
  drawTravelSlide(stage, THUMBNAIL_LAYOUT);
  drawSettledHeadline(stage);
}

function drawBar(stage: Stage, pressed: boolean, scale: number): void {
  const { left, right, top, bottom } = BAR;
  stage.rect(left, top, right - left, bottom - top, PAPER);
  stage.line(left, bottom, right, bottom, EDGE.thickness, EDGE.color);
  drawButton(stage, CANVAS);
  drawButton(stage, EXPORT, pressed, scale);
  drawButton(stage, PRESENT);
}

function drawButton(stage: Stage, { x, w, label, text, icon }: Button, pressed = false, scale = 1): void {
  const { y, h, radius, color } = BUTTON;
  const [cx, cy] = [x + w / 2, y + h / 2];
  stage.within({ x: cx, y: cy, scale }, () => {
    stage.within({ x: -cx, y: -cy }, () => {
      stage.card(x, y, w, h, radius, pressed ? INK : color);
      icon(stage, pressed ? "#ffffff" : ICON);
      stage.text(label, ...text, { ...LABEL, color: pressed ? "#ffffff" : INK });
    });
  });
}

const ICON_LINE = 1.7;

/** An arrow into a tray. */
function drawDownload(stage: Stage, color: string): void {
  const [x, tip] = [962.4, -112.2];
  stage.polyline([[x, -128.1], [x, tip]], ICON_LINE, color);
  stage.polyline([[x - 5.6, tip - 5.6], [x, tip], [x + 5.6, tip - 5.6]], ICON_LINE, color);
  const [left, right, top, bottom, radius] = [951.4, 973.4, -110.5, -106.2, 1.8];
  const tray = new Path2D();
  tray.moveTo(left, top);
  tray.arcTo(left, bottom, x, bottom, radius);
  tray.arcTo(right, bottom, right, top, radius);
  tray.lineTo(right, top);
  stage.roundStroke(tray, ICON_LINE, color);
}

const PLAY: readonly Corner[] = [[1099.1, -126.8, 1.9], [1114.6, -117.2, 1.9], [1099.1, -107.6, 1.9]];

function drawPlay(stage: Stage, color: string): void {
  stage.stroke(roundedPolygon(PLAY), ICON_LINE, color);
}

/** A painter's palette with two wells and a dab of paint, around its middle. */
function drawPalette(stage: Stage, color: string): void {
  stage.within({ x: -259.9, y: -116.9 }, () => {
    const radius = 12.3;
    const outline = new Path2D();
    outline.arc(0, 0, radius, 0.1, Math.PI * 0.44, true);
    outline.quadraticCurveTo(3.7, 11, 2.9, 9.3);
    outline.bezierCurveTo(1.6, 6.6, 2.4, 4.4, 5, 4.3);
    outline.lineTo(9.6, 4.2);
    outline.quadraticCurveTo(12, 4, 12.2, 1.2);
    outline.closePath();
    stage.fill(outline, "#eae8e4");
    stage.roundStroke(outline, 1.4, color);
    stage.ring(-3.2, -4, 2, 1.4, color);
    stage.ring(5.3, -3.1, 2, 1.4, color);
    stage.disc(-6.1, 3.7, 1.25, color);
  });
}
