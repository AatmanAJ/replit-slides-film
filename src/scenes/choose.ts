/** 575-690: a sun fades, "choose from pre-designed templates" is typed and tumbles in, and the first two templates push the words apart. */
import type { Stage, TextStyle } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { DIGITS_CARD, drawImperialAge } from "./carousel/cards.ts";
import { drawSun } from "./choose/sun.ts";
import { drawTyping } from "./choose/typing.ts";
import { drawCard } from "../slides/template-card.ts";
import data from "../tracks/choose.json" with { type: "json" };

const track = new Tracks(data);

/** The words jump from very large to a small line in the middle. */
const JUMP = 626;

interface Word {
  readonly name: string;
  readonly text: string;
  readonly color: string;
  /** Size of the word next to the first line's. */
  readonly size: number;
  readonly tracking: number;
}

const ORANGE = "#ff3b02";
const WORDS: readonly Word[] = [
  { name: "pre", text: "pre-designed", color: ORANGE, size: 0.982, tracking: -0.0572 },
  { name: "templates", text: "templates", color: ORANGE, size: 0.9782, tracking: -0.055 },
  { name: "choose", text: "choose", color: "#000000", size: 1, tracking: -0.0578 },
  { name: "from", text: "from", color: "#000000", size: 0.9837, tracking: -0.0473 },
];

export function draw(stage: Stage, frame: number): void {
  stage.background(C.cream);
  if (frame < JUMP) {
    drawSun(stage, frame);
    drawTyping(stage, track, frame);
    return;
  }
  const size = track.at("type.size", frame);
  for (const { name, text, color, size: share, tracking } of WORDS) {
    if (frame < track.start(`${name}.y`)) continue;
    const style: TextStyle = { font: "deck", size: size * share, tracking, color };
    stage.text(text, track.at(`${name}.x`, frame), track.at(`${name}.y`, frame), style);
  }
  if (frame >= track.start("imperial.x")) stage.within(track.group("imperial", ["x", "y", "scale"], frame), () => drawImperialAge(stage));
  if (frame >= track.start("digits.x")) stage.within(track.group("digits", ["x", "y", "scale"], frame), () => drawCard(stage, DIGITS_CARD));
}
