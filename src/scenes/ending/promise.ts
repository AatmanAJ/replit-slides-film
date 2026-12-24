/** 2238-2294: "Making stunning slides was never this easy" drifts to the left; a fade runs through it once, then wipes it away. */
import { mixColor, withAlpha } from "../../engine/color.ts";
import { clamp } from "../../engine/ease.ts";
import type { Stage, Stop } from "../../engine/stage.ts";
import type { Tracks } from "../../engine/track.ts";
import { layout } from "../../engine/type.ts";

interface Line {
  /** Its place in the track file: `first` is where the line starts, `first.gone` how far it has been wiped away. */
  readonly channel: "first" | "second";
  readonly text: string;
  readonly baseline: number;
  readonly size: number;
  readonly tracking: number;
  /** Softness of the closing wipe on frame 2290 in film pixels, and how much softer it gets with every frame. */
  readonly wipe: { readonly softness: number; readonly growth: number };
}
const FIRST: Line = {
  channel: "first", text: "Making stunning slides", baseline: 514.79, size: 99.24, tracking: -0.057, wipe: { softness: 240, growth: 25.6 },
};
const SECOND: Line = {
  channel: "second", text: "was never this easy", baseline: 609.47, size: 97.95, tracking: -0.0541, wipe: { softness: 134.5, growth: 16.1 },
};

const ORANGE = "#eb4b1f";
/** The first line turns from orange to black from left to right. */
const TURN = { start: 2239.2, spread: 11, duration: 10.4, to: "#181613" };

/** A soft gap that runs through both lines from the right end to the left. */
const GAP = { softness: 112.5, depth: 0.955 };
/** The right end of the first line is still coming up as the line enters. */
const ENTRY_SOFTNESS = 75;
const WIPE_FROM = 2284;

/** Colour and opacity change smoothly along a line; this many steps are enough to not see them. */
const STEPS = 48;

export function drawPromise(stage: Stage, track: Tracks, frame: number): void {
  const turning = (along: number) => mixColor(ORANGE, TURN.to, clamp((frame - TURN.start - along * TURN.spread) / TURN.duration));
  drawLine(stage, track, frame, FIRST, turning);
  if (frame >= track.start(SECOND.channel)) drawLine(stage, track, frame, SECOND, () => ORANGE);
}

/** `colorAt` gives the colour at a place along the line, from 0 to 1. */
function drawLine(stage: Stage, track: Tracks, frame: number, line: Line, colorAt: (along: number) => string): void {
  const left = track.at(line.channel, frame);
  const { text, baseline, size, tracking } = line;
  const width = layout("deck", text, tracking).width * size;
  const stops = Array.from({ length: STEPS + 1 }, (_, i): Stop => {
    const along = i / STEPS;
    return [along, withAlpha(colorAt(along), opacity(track, frame, line, along * width))];
  });
  stage.text(text, left, baseline, { font: "deck", size, tracking, color: stage.linear(left, 0, left + width, 0, stops) });
}

/** How much of the line shows at `x` film pixels from its start. */
function opacity(track: Tracks, frame: number, { channel, wipe }: Line, x: number): number {
  const gap = GAP.depth * Math.exp(-(((x - track.at("gap", frame)) / GAP.softness) ** 2) / 2);
  const entered = softStep((track.at("entry", frame) - x) / ENTRY_SOFTNESS);
  const softness = wipe.softness + (frame - 2290) * wipe.growth;
  const left = frame < WIPE_FROM ? 1 : softStep((track.at(`${channel}.gone`, frame) - x) / softness);
  return (1 - gap) * entered * left;
}

/** From 0 to 1 around 0, close to the integral of a bell curve of width 1. */
const softStep = (x: number): number => 1 / (1 + Math.exp(-1.7 * x));
