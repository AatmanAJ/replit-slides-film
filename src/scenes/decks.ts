/**
 * 0-136: the name flashes up, then five slides fly through on white, each pushed out to the top left by the next.
 * The last one to land is an empty card; its orange title shrinks and cools to black while the card grows past the screen.
 */
import type { Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { type Sweep, sweepColor } from "../parts/sweep.ts";
import { ANNUAL } from "../slides/annual.ts";
import { GROVE } from "../slides/grove.ts";
import { INTERIORS } from "../slides/interiors.ts";
import { ramp } from "../slides/ramp.ts";
import { TOWER } from "../slides/tower.ts";
import { WARMTH } from "../slides/warmth.ts";
import { drawFlash } from "./decks/flash.ts";
import { letter, THE_BIGGEST_LEAP_YET } from "./decks/lettering.ts";
import data from "../tracks/decks.json" with { type: "json" };

const track = new Tracks(data);

const FLASH_END = 3;

/** A slide on its way through the picture. */
interface Flight {
  readonly name: string;
  /** First and last frame it can be seen; after that it is outside the picture or covered. */
  readonly from: number;
  readonly to: number;
  readonly draw: (stage: Stage, frame: number) => void;
}

/** In the order they come, so each one lies on top of the one before. */
const FLIGHTS: readonly Flight[] = [
  { name: "tower", from: 3, to: 29, draw: (stage) => TOWER.draw(stage) },
  { name: "ramp", from: 3, to: 49, draw: (stage, frame) => ramp(stage, { x: track.at("light.x", frame), y: track.at("light.y", frame) }) },
  { name: "annual", from: 32, to: 69, draw: (stage) => ANNUAL.draw(stage) },
  { name: "interiors", from: 52, to: 85, draw: (stage) => INTERIORS.draw(stage) },
  { name: "warmth", from: 71, to: 103, draw: (stage) => WARMTH.draw(stage) },
  { name: "grove", from: 88, to: 136, draw: (stage) => GROVE.draw(stage) },
];

/** The title card at its first size, in film pixels. It leans over a little, clockwise, in degrees. */
const CARD = { from: 105, width: 1596.5, height: 898.7, radius: 20, lean: 0.17 };

const TITLE_FROM = 108;
const TITLE_SWEEP: Sweep = { start: 110.4, stagger: 0.54, duration: 10.7, from: "#ff3b00", to: "#1b1a15" };

function titleCard(stage: Stage, frame: number): void {
  const { width, height, radius, lean } = CARD;
  const place = { x: track.at("card.x", frame), y: track.at("card.y", frame), scale: track.at("card.width", frame) / width, rotate: lean };
  stage.within(place, () => {
    stage.card(-width / 2, -height / 2, width, height, radius, C.paper);
    stage.frame(-width / 2 + 0.5, -height / 2 + 0.5, width - 1, height - 1, radius - 0.5, 1, "#000000", 0.09);
  });
}

function title(stage: Stage, frame: number): void {
  const clock = track.at("title.clock", frame);
  letter(stage, THE_BIGGEST_LEAP_YET, track.group("title", ["x", "y", "size"], frame), (index) => sweepColor(TITLE_SWEEP, index, clock));
}

export function draw(stage: Stage, frame: number): void {
  if (frame < FLASH_END) return drawFlash(stage);
  for (const { name, from, to, draw: paint } of FLIGHTS) {
    if (frame < from || frame > to) continue;
    stage.within(track.group(name, ["x", "y", "scale"], frame), () => paint(stage, frame));
  }
  if (frame >= CARD.from) titleCard(stage, frame);
  if (frame >= TITLE_FROM) title(stage, frame);
}
