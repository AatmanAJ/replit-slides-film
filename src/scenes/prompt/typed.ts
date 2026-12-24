import type { Stage } from "../../engine/stage.ts";
import { Tracks } from "../../engine/track.ts";
import { measure } from "../../engine/type.ts";
import data from "../../tracks/prompt.json" with { type: "json" };
import { LEFT, TOP } from "./card.ts";

const track = new Tracks(data);

const PROMPT = "generate a slide deck on world finance";
const TYPE = { font: "deckLight", size: 51.75, tracking: -0.0386, color: "#0d0c0b" } as const;
const X = LEFT + 52.7;
const BASELINE = TOP + 85.7;

/** Typing: first frame, and letters per frame. */
const TYPING = { from: 376, speed: 38 / 24 };

const CARET = { gap: 2.2, width: 4.2, top: TOP + 47.8, height: 44.8 };
/** Once the text stands, the caret is on for the first `on` of every `period` frames. */
const BLINK = { from: 400, period: 15, on: 8 };

/** From here the card grows but its text does not: `scale` is the card's, on the last frame before. */
const HELD = { from: 458, scale: 1.778 };
/** The point the held text keeps on the card: the end of the line, halfway down. */
const ANCHOR = { x: LEFT + 873, y: 0 };

export function drawTyped(stage: Stage, frame: number): void {
  const scale = frame > HELD.from ? HELD.scale / track.at("card.scale", frame) : 1;
  stage.within({ ...ANCHOR, scale }, () => {
    const text = PROMPT.slice(0, Math.floor((frame - TYPING.from) * TYPING.speed + 1e-6));
    const [x, y] = [X - ANCHOR.x, BASELINE - ANCHOR.y];
    if (text) stage.text(text, x, y, TYPE);
    const width = measure(TYPE.font, text, TYPE.tracking) * TYPE.size;
    if (isCaretOn(frame)) stage.rect(x + width + CARET.gap, CARET.top - ANCHOR.y, CARET.width, CARET.height, TYPE.color);
  });
}

const isCaretOn = (frame: number): boolean => frame < BLINK.from || (frame - BLINK.from) % BLINK.period < BLINK.on;
