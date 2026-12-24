/** 2058-2111: "Export your slides anywhere" comes down above the slide, word by word, and goes up again with the camera. */
import { mixColor } from "../../engine/color.ts";
import { clamp } from "../../engine/ease.ts";
import type { Stage, Stop } from "../../engine/stage.ts";
import { sample, type Keys, type Tracks } from "../../engine/track.ts";
import { layout } from "../../engine/type.ts";

export const EXPORT_LINE = { from: 2058, to: 2112 } as const;

const LINE = "Export your slides anywhere";
/** Every word moves on its own track and is there from its first key on. */
const WORDS = ["Export", "your", "slides", "anywhere"] as const;

/** In the slide's units: the line keeps the slide's scale and hangs above its left edge. */
const TYPE = { left: 3.2, size: 61.91, tracking: -0.051 };

/** How much of a word shows, by the frames since it came in. */
const FADE: Keys = [[0, 0.47], [1.5, 0.66], [3, 0.75], [4.5, 0.82], [6, 0.86], [7.5, 0.91], [9, 0.94], [12, 1]];

/** Rust turns to black from left to right: when the left end starts, how much later the right end does, and how long one spot takes. */
const TURN = { start: 2059, spread: 10.2, duration: 10.5, from: "#cc4522", to: "#060400" };
const STOPS = 16;

export function drawExportLine(stage: Stage, track: Tracks, frame: number): void {
  const { x, scale } = track.group("slide", ["x", "scale"], frame);
  const [left, size] = [x + TYPE.left * scale, TYPE.size * scale];
  const { pens, width } = layout("deck", LINE, TYPE.tracking);
  const color = stage.linear(left, 0, left + width * size, 0, turning(frame));
  for (const word of WORDS) {
    const channel = `${word.toLowerCase()}.y`;
    const age = frame - track.start(channel);
    if (age < 0) continue;
    const pen = pens[LINE.indexOf(word)] * size;
    stage.text(word, left + pen, track.at(channel, frame), { font: "deck", size, tracking: TYPE.tracking, color }, sample(FADE, age));
  }
}

function turning(frame: number): Stop[] {
  const { start, spread, duration, from, to } = TURN;
  return Array.from({ length: STOPS + 1 }, (_, i) => {
    const offset = i / STOPS;
    return [offset, mixColor(from, to, clamp((frame - start - offset * spread) / duration))];
  });
}
