import type { Stage } from "../../engine/stage.ts";
import { Tracks } from "../../engine/track.ts";
import { measure } from "../../engine/type.ts";
import { pageIcon } from "../../parts/app-icons.ts";
import data from "../../tracks/attach.json" with { type: "json" };

const track = new Tracks(data);

const PLACEHOLDER = {
  text: "Make, test, iterate...", x: -700.2, until: 883,
  style: { font: "deckBook", size: 46.83, tracking: -0.0449, color: "#a1a1a1" },
} as const;
const PROMPT = "Make a deck based on this template with content from ";
const TYPE = { font: "deckBook", size: 48.09, tracking: -0.0516, color: "#060606" } as const;
const [X, BASELINE] = [-698.8, -115.25];

/** The empty line's caret is on for the first `on` of every `period` frames; then the typing starts. */
const BLINK = { from: 888, period: 10, on: 5 };
/** The first letter is typed after `from`; letters per frame. */
const TYPING = { from: 907, speed: 53 / 25 };
/** The attached page takes the caret's place, and slides up to the text while the camera dives past it. */
const PAGE_FROM = 935;
const CARET = { gap: 2.8, width: 3.7, top: -150, height: 40.9, color: "#de4d27" };

const PAGE = {
  x: 375.6, y: -150, width: 156.3, height: 41.3, radius: 5.5,
  icon: { x: 383.1, y: -140.5, size: 24.5 },
  label: { x: 420.9, baseline: -118.64, style: { font: "deckBook", size: 27.98, tracking: -0.0413, color: "#1b1b1b" } },
} as const;

/** The prompt's line: a grey placeholder, then the typed words with a page attached at their end. */
export function drawPromptText(stage: Stage, frame: number): void {
  if (frame <= PLACEHOLDER.until) {
    stage.text(PLACEHOLDER.text, PLACEHOLDER.x, BASELINE, PLACEHOLDER.style);
    return;
  }
  const typed = PROMPT.slice(0, Math.max(0, Math.floor((frame - TYPING.from) * TYPING.speed + 1e-6)));
  if (typed) stage.text(typed, X, BASELINE, TYPE);
  if (frame >= PAGE_FROM) stage.within({ x: track.at("page.x", frame), y: 0 }, () => drawPage(stage));
  else if (isCaretOn(frame)) {
    const x = X + measure(TYPE.font, typed, TYPE.tracking) * TYPE.size + CARET.gap;
    stage.rect(x, CARET.top, CARET.width, CARET.height, CARET.color);
  }
}

const isCaretOn = (frame: number): boolean =>
  frame >= TYPING.from || (frame >= BLINK.from && (frame - BLINK.from) % BLINK.period < BLINK.on);

function drawPage(stage: Stage): void {
  const { x, y, width, height, radius, icon, label } = PAGE;
  stage.card(x, y, width, height, radius, "#e9e9e9");
  pageIcon(stage, icon.x, icon.y, icon.size);
  stage.text("PRD doc", label.x, label.baseline, label.style);
}
