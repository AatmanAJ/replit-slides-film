/** The editor's toolbar, sliding in from the left: a white card with Markup and Edit on it. */
import type { Stage, TextStyle } from "../../engine/stage.ts";
import type { Tracks } from "../../engine/track.ts";

const INK = "#000000";
const ICON = "#151732";
const ICON_STROKE = 11.5;

/** Everything on the toolbar is placed from its right edge, `x`, which is the only thing that moves. */
const CARD = { width: 2000, top: 295.85, height: 482.6, radius: 70, line: 2.7, edge: "#998b7a" };
const MARKUP: TextStyle & { x: number; y: number } = { x: -1453.7, y: 575.65, font: "deckBook", size: 153.33, tracking: -0.0304, color: INK };
const EDIT: TextStyle & { x: number; y: number } = { x: -435.96, y: 588.78, font: "deckBook", size: 150.69, tracking: -0.0234, color: INK };
const WITH_AI: TextStyle = { font: "deckBook", size: 151.97, tracking: -0.029, color: INK };

/** What the pointer presses: a chip around the layout icon and "Edit", there from the moment it is pushed in. */
const HOVER = { x: -436.95, y: 537.2, width: 623.4, height: 281.2, radius: 32.5, color: "#faf6f3", from: 1633 };

export function drawToolbar(stage: Stage, track: Tracks, frame: number): void {
  stage.within({ x: track.at("toolbar.right", frame), y: track.at("toolbar.y", frame) }, () => {
    const { width, top, height, radius, line, edge } = CARD;
    stage.card(-width, top, width, height, radius, "#ffffff");
    stage.frame(-width, top, width, height, radius, line, edge);
    drawFileIcon(stage);
    stage.text("Markup", MARKUP.x, MARKUP.y, MARKUP);
    stage.within({ x: HOVER.x, y: HOVER.y, scale: track.at("press", frame) }, () => drawEdit(stage, frame >= HOVER.from));
  });
}

/** The Edit button, from the middle of its chip. */
function drawEdit(stage: Stage, hovered: boolean): void {
  const { x, y, width, height, radius, color } = HOVER;
  if (hovered) stage.card(-width / 2, -height / 2, width, height, radius, color);
  drawLayoutIcon(stage, -675.75 - x, 467.9 - y);
  stage.text("Edit", EDIT.x - x, EDIT.y - y, EDIT);
}

export function drawWithAI(stage: Stage, x: number): void {
  stage.text("with AI", x, 598.75, WITH_AI);
}

/** A window with a bar across the top and a column down the left. */
function drawLayoutIcon(stage: Stage, x: number, y: number): void {
  const size = 139;
  const bar = 46;
  stage.frame(x, y, size, size, 15, ICON_STROKE, ICON);
  stage.line(x, y + bar, x + size, y + bar, ICON_STROKE, ICON);
  stage.line(x + bar, y + bar, x + bar, y + size, ICON_STROKE, ICON);
}

/** A sheet of paper with its corner folded; only its right-hand side is ever in the picture. */
function drawFileIcon(stage: Stage): void {
  const [left, right, top, bottom, fold, round] = [-1680.4, -1565.6, 470.6, 614.2, 43.1, 14.4];
  const sheet = new Path2D();
  sheet.moveTo(right - fold, top);
  sheet.arcTo(left, top, left, bottom, round);
  sheet.arcTo(left, bottom, right, bottom, round);
  sheet.arcTo(right, bottom, right, top + fold, round);
  sheet.lineTo(right, top + fold);
  sheet.closePath();
  sheet.moveTo(right - fold, top);
  sheet.arcTo(right - fold, top + fold, right, top + fold, round / 2);
  sheet.lineTo(right, top + fold);
  stage.stroke(sheet, ICON_STROKE, ICON);
}
