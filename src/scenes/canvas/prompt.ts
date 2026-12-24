/** 1727-1816: what the picked picture should become is typed into a card, and Paul sends it off. */
import { mixColor } from "../../engine/color.ts";
import type { Point, Stage } from "../../engine/stage.ts";
import { hold, type Tracks } from "../../engine/track.ts";
import { cardEdge, cardFill, sentButton, type PromptCard } from "../../parts/prompt-card.ts";

/** Where the film cuts closer to the button. */
export const CLOSE_UP = 1775;

const CARD: PromptCard = {
  width: 1319, height: 277.35, radius: 10.5,
  plus: { x: -593.7, y: 86, size: 34.8 },
  send: { x: 599.1, y: 86, size: 62.16 },
};
/** The middle of the card in either shot. */
const MIDDLE = { wide: 540.17, close: 495.98 };
/** The card's shadow is as deep and as soft in either shot, in film pixels. */
const SHADOW = { drop: 39, blur: 15.5, alpha: 0.147 };

const INK = "#000000";
const TEXT = { font: "deck", size: 49.6, tracking: -0.0194, color: INK } as const;
const LINE = { left: -429.6, baseline: -58 };

/** What has been typed, from each frame on. */
const TYPED: ReadonlyArray<readonly [frame: number, letters: number]> = [
  [0, 0], [1738, 1], [1739, 2], [1740, 3], [1741, 4], [1743, 5], [1744, 6], [1745, 7], [1746, 8], [1748, 9], [1749, 10], [1750, 11], [1751, 12],
  [1753, 13], [1754, 14], [1755, 15], [1756, 16], [1758, 17], [1759, 18], [1760, 19], [1761, 20], [1763, 21], [1764, 22], [1765, 23], [1766, 24],
  [1767, 25],
];
const SENTENCE = "Change to hiking scenario";

const CARET = { gap: 3.8, top: -94.1, width: 3.85, height: 42, color: "#ec4d26" };
const CARET_SHOWN: ReadonlyArray<readonly [frame: number, shown: boolean]> = [[0, false], [1736, true], [CLOSE_UP, false], [1782, true]];

const CHIP = { x: -613.1, y: -111.6, w: 164.4, h: 74.6, radius: 11.9, color: "#e9f2fc", ink: "#3672de" };

export function drawPrompt(stage: Stage, track: Tracks, frame: number): void {
  const y = frame < CLOSE_UP ? MIDDLE.wide : MIDDLE.close;
  const pose = { x: track.at("card.x", frame), y, scale: track.at("card.scale", frame) };
  stage.blurred(SHADOW.blur, (soft) => soft.within({ ...pose, y: y + SHADOW.drop }, () => drawSilhouette(soft)));
  stage.within(pose, () => {
    cardFill(stage, CARD);
    cardEdge(stage, CARD);
    // The chip and the line slide in a little while the card settles.
    stage.within({ x: track.at("chip.slide", frame), y: 0 }, () => {
      drawChip(stage);
      drawSentence(stage, frame);
    });
    drawPlus(stage);
    drawPickIcon(stage);
    drawSend(stage, track, frame);
  });
}

function drawSilhouette(stage: Stage): void {
  const { width, height, radius } = CARD;
  stage.card(-width / 2, -height / 2, width, height, radius, INK, SHADOW.alpha);
}

/** The picture that is being talked about: "img", and a cross to let go of it. */
function drawChip(stage: Stage): void {
  const { x, y, w, h, radius, color, ink } = CHIP;
  stage.card(x, y, w, h, radius, color);
  stage.text("img", -592.9, -64.4, { font: "deck", size: 43.33, tracking: -0.0104, color: ink });
  const [cx, cy, reach] = [-492.6, -71.1, 13.5];
  stage.polyline([[cx - reach, cy - reach], [cx + reach, cy + reach]], 4, ink);
  stage.polyline([[cx - reach, cy + reach], [cx + reach, cy - reach]], 4, ink);
}

function drawSentence(stage: Stage, frame: number): void {
  const width = stage.text(SENTENCE.slice(0, hold(TYPED, frame)), LINE.left, LINE.baseline, TEXT);
  const { gap, top, height, color } = CARET;
  if (hold(CARET_SHOWN, frame)) stage.rect(LINE.left + width + gap, top, CARET.width, height, color);
}

function drawPlus(stage: Stage): void {
  const { x, y, size } = CARD.plus;
  const reach = size / 2;
  stage.polyline([[x - reach, y], [x + reach, y]], ICON_LINE, INK);
  stage.polyline([[x, y - reach], [x, y + reach]], ICON_LINE, INK);
}

/** The dashed outline and the pointer of the icon next to the plus, in the card's units. */
const DASHES: ReadonlyArray<readonly Point[]> = [
  [[-501.9, 59.1], [-493.7, 59.1]],
  [[-519.1, 76.6], [-519.1, 84.8]],
  [[-476.9, 76], [-476.9, 79]],
  [[-501.9, 101.3], [-498.6, 101.3]],
];
const POINTER: readonly Point[] = [[-495.2, 82.6], [-469, 92.3], [-481, 97.7], [-486.2, 109.2]];
const ICON_LINE = 3.9;

function drawPickIcon(stage: Stage): void {
  for (const dash of DASHES) stage.polyline(dash, ICON_LINE, INK);
  const corners = new Path2D();
  const [left, right, top, bottom] = [-519.1, -476.9, 59.1, 101.3];
  const [arm, radius] = [7.6, 7];
  corners.moveTo(left, top + arm);
  corners.arcTo(left, top, left + arm, top, radius);
  corners.lineTo(left + arm, top);
  corners.moveTo(right - arm, top);
  corners.arcTo(right, top, right, top + arm, radius);
  corners.lineTo(right, top + arm);
  corners.moveTo(left, bottom - arm);
  corners.arcTo(left, bottom, left + arm, bottom, radius);
  corners.lineTo(left + arm, bottom);
  stage.roundStroke(corners, ICON_LINE, INK);
  const pointer = new Path2D();
  for (const [x, y] of POINTER) pointer.lineTo(x, y);
  pointer.closePath();
  stage.fill(pointer, "#ffffff");
  stage.roundStroke(pointer, ICON_LINE, INK);
}

const LIT = "#017af1";
/** The blue comes from the right and slightly below, behind an edge this soft, in sides of the button. */
const FRONT = { x: 0.8, y: 0.6, softness: 0.33 };
const STOPS = 12;

/** The button gives way under the pointer and turns from black to blue, which then darkens. */
function drawSend(stage: Stage, track: Tracks, frame: number): void {
  const front = track.at("send.front", frame);
  const lit = mixColor(INK, LIT, track.at("send.light", frame));
  // The gradient runs over the button of side 1 around its middle; `front` is where it is half way.
  const [from, to] = [front - 3 * FRONT.softness, front + 3 * FRONT.softness];
  const at = (distance: number) => [distance * FRONT.x - 0.5, distance * FRONT.y - 0.5] as const;
  const stops = Array.from({ length: STOPS + 1 }, (_, i) => [i / STOPS, mixColor(INK, lit, softStep(i / STOPS))] as const);
  sentButton(stage, CARD, track.at("send.scale", frame), stage.linear(...at(from), ...at(to), stops));
}

/** An S curve from 0 to 1 like that of a blurred edge. */
const softStep = (t: number): number => 1 / (1 + Math.exp(-10.2 * (t - 0.5)));
