/**
 * 1672-2191: two people work on one slide. Paul picks a picture and has it replaced, retypes the headline, Maria
 * retypes half of it again, and the slide ends up in the editor, where Paul presses Export.
 */
import type { Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawNamedCursor, type CursorOwner } from "../parts/named-cursor.ts";
import { drawTravelSlide, OPENING_LAYOUT, TRAVEL } from "../slides/travel.ts";
import data from "../tracks/canvas.json" with { type: "json" };
import { drawEditor, EDITOR_FROM } from "./canvas/editor.ts";
import { drawExportLine, EXPORT_LINE } from "./canvas/export.ts";
import { drawHeadline, drawSettledHeadline } from "./canvas/headline.ts";
import { drawBoulder, drawReplacement, drawSelection } from "./canvas/picture.ts";
import { drawPrompt } from "./canvas/prompt.ts";

const track = new Tracks(data);

/** Where the film cuts to the prompt, and back to the slide. */
const PROMPT = 1727;
const SLIDE_AGAIN = 1817;
/** The frame on which the first picture is selected. */
const PICKED = 1698;

const PAUL: CursorOwner = { name: "Paul", color: "#ff3b00" };
const MARIA: CursorOwner = { name: "Maria", color: "#44a62f", mirrored: true };

/** While Paul is on screen, and Maria. */
const PAUL_ON: readonly (readonly [from: number, to: number])[] = [[1672, 1727], [1775, 1817], [1869, 2058], [2158, 2192]];
const MARIA_ON = { from: 1970, to: 2058 };

/** Faint dots on the ground behind the slide. */
const GROUND = { left: 43.8, top: 76.9, pitch: 79.94, radius: 3.5, color: "#eae7e2", columns: 24, rows: 13 };

export function draw(stage: Stage, frame: number): void {
  stage.background(C.shell);
  if (frame < PROMPT) {
    drawGround(stage, 1);
    onSlide(stage, frame, () => drawPicking(stage, frame));
  } else if (frame < SLIDE_AGAIN) {
    drawPrompt(stage, track, frame);
  } else {
    drawGround(stage, track.at("dots", frame));
    onSlide(stage, frame, () => {
      drawTravelSlide(stage);
      drawReplacement(stage, track, frame);
      drawHeadline(stage, frame);
    });
    if (frame >= EXPORT_LINE.from && frame < EXPORT_LINE.to) drawExportLine(stage, track, frame);
    if (frame >= EDITOR_FROM) drawEditor(stage, track, frame);
  }
  drawCursors(stage, frame);
}

function onSlide(stage: Stage, frame: number, draw: () => void): void {
  stage.within(track.group("slide", ["x", "y", "scale"], frame), draw);
}

/** Once a picture is picked, paper veils everything else on the slide. */
function drawPicking(stage: Stage, frame: number): void {
  drawTravelSlide(stage, OPENING_LAYOUT);
  drawSettledHeadline(stage);
  const veil = track.at("rest.veil", frame);
  stage.card(0, 0, TRAVEL.width, TRAVEL.height, 14.6, TRAVEL.paper, veil);
  drawBoulder(stage, track, frame);
  if (frame >= PICKED) drawSelection(stage);
}

function drawGround(stage: Stage, alpha: number): void {
  if (alpha <= 0) return;
  const { left, top, pitch, radius, color, columns, rows } = GROUND;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) stage.disc(left + column * pitch, top + row * pitch, radius, color, alpha);
  }
}

function drawCursors(stage: Stage, frame: number): void {
  if (frame >= MARIA_ON.from && frame < MARIA_ON.to) drawNamedCursor(stage, MARIA, track.group("maria", ["x", "y", "scale"], frame));
  if (PAUL_ON.some(([from, to]) => frame >= from && frame < to)) {
    const pose = track.group("paul", ["x", "y", "scale", "turn"], frame);
    // In the first shot the pill leans with the pointer.
    const lean = frame < PROMPT ? 0.094 * (pose.turn + 7.4) : 0;
    drawNamedCursor(stage, PAUL, { ...pose, lean });
  }
}
