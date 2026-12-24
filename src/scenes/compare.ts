/** 1233-1290. The slide that was given and the slide that was made, side by side, each under its name. */
import { WIDTH, type Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { AXIS_COVER } from "../slides/axis/axis-cover.ts";
import { place, type Plate } from "../slides/axis/plate.ts";
import { PLURIBUS } from "../slides/axis/pluribus.ts";
import type { Slide } from "../slides/slide.ts";
import data from "../tracks/compare.json" with { type: "json" };
import { throughWindow, WINDOW } from "./compare/window.ts";

const tracks = new Tracks(data);

interface Side {
  /** Prefix of its two tracks: `y`, the top of the slide, and `baseline`, that of the name over it. */
  readonly track: string;
  readonly slide: Slide;
  readonly plate: Plate;
  readonly x: number;
  readonly scale: number;
  readonly name: { readonly text: string; readonly x: number; readonly size: number; readonly color: string };
}

const SIDES: readonly Side[] = [
  {
    track: "reference", slide: PLURIBUS, plate: { radius: 16, corners: "#d3cfc9" }, x: 143.19, scale: 0.61641,
    name: { text: "Reference style", x: 376.05, size: 49.11, color: "#040100" },
  },
  {
    track: "generated", slide: AXIS_COVER, plate: { radius: 16, edge: { width: 1.5, color: "rgba(70, 62, 52, 0.17)" } }, x: 990.28, scale: 0.61822,
    name: { text: "Generated slide", x: 1217.02, size: 48.78, color: "#fa3c05" },
  },
];

export function draw(stage: Stage, frame: number): void {
  stage.background(C.shell);
  throughWindow(stage, { ...WINDOW, left: 0, right: WIDTH }, () => {
    for (const { track, slide, plate, x, scale, name } of SIDES) {
      if (frame < tracks.start(`${track}.y`)) continue;
      place(stage, slide, { x, y: tracks.at(`${track}.y`, frame), scale }, plate);
      const { text, size, color } = name;
      stage.text(text, name.x, tracks.at(`${track}.baseline`, frame), { font: "deck", size, tracking: -0.0435, color });
    }
  });
}
