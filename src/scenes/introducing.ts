/**
 * 137-225: "in AI-powered", then "slides" shoots in from the right in orange and both shrink together;
 * "Introducing" slides past far too large, then stands small in the middle while its last letters cool from orange to black.
 */
import type { Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { type Sweep, sweepColor } from "../parts/sweep.ts";
import { IN_AI_POWERED, INTRODUCING, letter, SLIDES } from "./decks/lettering.ts";
import data from "../tracks/introducing.json" with { type: "json" };

const track = new Tracks(data);

/** "slides" comes in; the giant "Introducing" cuts in; it cuts to its small size. */
const SLIDES_FROM = 163;
const GIANT_FROM = 187;
const SMALL_FROM = 200;

const INK = "#181818";
const SLIDES_SWEEP: Sweep = { start: 164.05, stagger: 1.79, duration: 10.7, from: "#fe3c01", to: "#1c1917" };
/** One sweep that runs on through the cut from giant to small. */
const INTRODUCING_SWEEP: Sweep = { start: 188.75, stagger: 1, duration: 10.9, from: "#ec4d26", to: "#191816" };

const GIANT = { y: 824.44, size: 901 };
/** "Introducing" leans back a little, anticlockwise, in degrees. */
const LEAN = -0.17;

function powered(stage: Stage, frame: number): void {
  letter(stage, IN_AI_POWERED, track.group("powered", ["x", "y", "size"], frame), () => INK);
  if (frame < SLIDES_FROM) return;
  const clock = track.at("slides.clock", frame);
  letter(stage, SLIDES, track.group("slides", ["x", "y", "size"], frame), (index) => sweepColor(SLIDES_SWEEP, index, clock));
}

function introducing(stage: Stage, frame: number): void {
  const place = frame < SMALL_FROM ? { ...GIANT, x: track.at("giant.x", frame) } : track.group("introducing", ["x", "y", "size"], frame);
  const clock = track.at("introducing.clock", frame);
  letter(stage, INTRODUCING, { ...place, lean: LEAN }, (index) => sweepColor(INTRODUCING_SWEEP, index, clock));
}

export function draw(stage: Stage, frame: number): void {
  stage.background(C.paper);
  if (frame < GIANT_FROM) powered(stage, frame);
  else introducing(stage, frame);
}
