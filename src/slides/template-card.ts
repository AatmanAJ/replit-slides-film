/** A white card of the template carousel: the name of a style, the slide that shows it and a line about it. */
import { C } from "../palette.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import type { Slide } from "./slide.ts";

/** One line on the card: text, x, baseline, size and tracking, from the slide's top left corner. */
export interface CardLine {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly tracking: number;
}

export interface TemplateCard {
  readonly slide: Slide;
  /** Corner radius of the slide. */
  readonly radius: number;
  /** The white card around the slide, from the slide's top left corner. */
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly name: CardLine;
  readonly note: CardLine;
}

const CARD_RADIUS = 26;
const style = ({ size, tracking }: CardLine): TextStyle => ({ font: "deck", size, tracking, color: "#000000" });

/** Draws the card with the top left corner of its slide at the origin. */
export function drawCard(stage: Stage, { slide, radius, left, top, width, height, name, note }: TemplateCard): void {
  stage.card(left, top, width, height, CARD_RADIUS, C.white);
  for (const line of [name, note]) stage.text(line.text, line.x, line.y, style(line));
  drawBare(stage, slide, radius);
}

/** A slide without a card around it. */
export function drawBare(stage: Stage, slide: Slide, radius: number): void {
  stage.clipped(0, 0, slide.width, slide.height, radius, () => slide.draw(stage));
}
