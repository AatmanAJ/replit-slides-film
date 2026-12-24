/** 691-757: a carousel of template cards moves to the left in two snaps, then everything starts to rise. */
import type { Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawCard } from "../slides/template-card.ts";
import { ARCHITECTURE_CARD, DIGITS_CARD, drawAdventure, drawImperialAge, PLAYFUL_CARD } from "./carousel/cards.ts";
import { drawPager } from "./carousel/pager.ts";
import data from "../tracks/carousel.json" with { type: "json" };

const track = new Tracks(data);

/** Every template with the frames it is on screen for. */
const TEMPLATES: readonly (readonly [name: string, from: number, to: number, draw: (stage: Stage) => void])[] = [
  ["imperial", 691, 715, drawImperialAge],
  ["digits", 691, 741, (stage) => drawCard(stage, DIGITS_CARD)],
  ["architecture", 691, 758, (stage) => drawCard(stage, ARCHITECTURE_CARD)],
  ["playful", 715, 758, (stage) => drawCard(stage, PLAYFUL_CARD)],
  ["adventure", 740, 758, drawAdventure],
];

export function draw(stage: Stage, frame: number): void {
  stage.background(C.cream);
  for (const [name, from, to, template] of TEMPLATES)
    if (frame >= from && frame < to) stage.within(track.group(name, ["x", "y", "scale"], frame), () => template(stage));
  drawPager(stage, track, frame);
}
