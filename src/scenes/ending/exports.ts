/** 2192-2237: "directly to" slides left while a disc for each kind of file pops up beside it. */
import type { Stage, TextStyle } from "../../engine/stage.ts";
import type { Tracks } from "../../engine/track.ts";
import { C } from "../../palette.ts";
import { pdfIcon, pptxIcon, slidesIcon } from "../../parts/app-icons.ts";

const WORDS = { text: "directly to", y: 554.93, style: { font: "deck", size: 99.29, tracking: -0.0439, color: "#000000" } } as const;

const DISC = { y: 539.85, radius: 74.35 };
const EDGE = { thickness: 1.35, color: C.hairline };

/** The white label above or below a disc. Lengths are in film pixels, `dx` from the middle of the disc. */
interface Label {
  readonly text: string;
  readonly top: number;
  readonly dx: number;
  readonly width: number;
  /** Where the text starts, from the middle of the disc, and its baseline. */
  readonly pen: number;
  readonly baseline: number;
  readonly style: TextStyle;
}
const LABEL_HEIGHT = 53.1;
const SHORT: TextStyle = { font: "display400", size: 32.2, tracking: 0.0436, color: "#000000" };

const PPT: Label = { text: "PPT", top: 397, dx: 0.4, width: 105, pen: -32, baseline: 434.9, style: SHORT };
const PDF: Label = { text: "PDF", top: 397, dx: 5.4, width: 106.2, pen: -26.8, baseline: 434.8, style: SHORT };
const GOOGLE: Label = {
  text: "Google slides", top: 630.9, dx: 1.85, width: 238, pen: -92.55, baseline: 665.77,
  style: { font: "inter400", size: 31.29, tracking: -0.0309, color: "#000000" },
};

/** Each disc is there from the first key of its own track on. */
const DISCS: ReadonlyArray<{ channel: string; label: Label; icon: (stage: Stage, x: number) => void }> = [
  { channel: "ppt", label: PPT, icon: (stage, x) => pptxIcon(stage, x + 2.6, 539.3, 51.5) },
  { channel: "google", label: GOOGLE, icon: (stage, x) => slidesIcon(stage, x, DISC.y) },
  { channel: "pdf", label: PDF, icon: (stage, x) => pdfIcon(stage, x, DISC.y, DISC.radius) },
];

export function drawExports(stage: Stage, track: Tracks, frame: number): void {
  stage.text(WORDS.text, track.at("text", frame), WORDS.y, WORDS.style);
  for (const { channel, label, icon } of DISCS) {
    if (frame < track.start(channel)) continue;
    const x = track.at(channel, frame);
    stage.disc(x, DISC.y, DISC.radius, C.white);
    stage.ring(x, DISC.y, DISC.radius, EDGE.thickness, EDGE.color);
    icon(stage, x);
    drawLabel(stage, x, label);
  }
}

function drawLabel(stage: Stage, x: number, { text, top, dx, width, pen, baseline, style }: Label): void {
  const left = x + dx - width / 2;
  const radius = LABEL_HEIGHT / 2;
  stage.card(left, top, width, LABEL_HEIGHT, radius, C.white);
  stage.frame(left, top, width, LABEL_HEIGHT, radius, EDGE.thickness, EDGE.color);
  stage.text(text, x + pen, baseline, style);
}
