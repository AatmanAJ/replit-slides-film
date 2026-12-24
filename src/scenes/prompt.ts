/**
 * 337-499: "Turn your ideas into pixel perfect slides" stands in a travelling frame, an orange glow turns the frame into
 * a prompt card, the prompt is typed and sent, and the first slide grows out of the card as a field of green dots.
 */
import type { Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { buttonRings, cardEdge, cardFill, idleButton, insideCard, plusIcon, sentButton } from "../parts/prompt-card.ts";
import { drawPointer } from "../parts/pointer.ts";
import data from "../tracks/prompt.json" with { type: "json" };
import { drawBlueBar } from "./prompt/blue-bar.ts";
import { CARD } from "./prompt/card.ts";
import { drawDots, drawPanel } from "./prompt/dots.ts";
import { orangeGlow } from "./prompt/glow.ts";
import { drawHeadline, drawHeadlineFrame } from "./prompt/headline.ts";
import { drawTyped } from "./prompt/typed.ts";

const track = new Tracks(data);

/** Vertical middle of the frame and of everything in this shot. */
const MIDDLE = 540;

/** Frame on which the card's own things appear on it. */
const CONTENTS = 376;
/** From here the card is solid: the glow has crossed all of it. */
const SOLID = 384;
/** The travelling line has become the card's edge. */
const FRAME_GONE = 385;
const GLOW_GONE = 392;
const CLICK = 448;
const SENT = "#017bf3";
/** The zoom has taken the button, the pointer and the text out of view. */
const BUTTON_GONE = 469;
const POINTER = { from: 430, to: 470 };
const TEXT_GONE = 470;
const DOTS = 468;
/** The panel that grows out of the card is the next slide's ground; from here it fills the frame. */
const GROUND = 481;

export function draw(stage: Stage, frame: number): void {
  stage.background(C.cream);
  if (frame < SOLID) drawHeadline(stage, frame);
  if (frame < GROUND) drawCard(stage, frame);
  if (frame >= POINTER.from && frame < POINTER.to) drawPointer(stage, pointerAt(frame));
  if (frame < DOTS) return;
  if (frame < GROUND) drawPanel(stage, frame);
  drawDots(stage, frame);
}

function drawCard(stage: Stage, frame: number): void {
  stage.within({ x: track.at("card.x", frame), y: MIDDLE, scale: track.at("card.scale", frame) }, () => {
    if (frame < SOLID) orangeGlow(stage, frame);
    else {
      cardFill(stage, CARD);
      if (frame < GLOW_GONE) insideCard(stage, CARD, () => orangeGlow(stage, frame));
      drawBlueBar(stage, frame);
      cardEdge(stage, CARD);
    }
    if (frame < FRAME_GONE) drawHeadlineFrame(stage, frame);
    if (frame >= CONTENTS) drawContents(stage, frame);
  });
}

function drawContents(stage: Stage, frame: number): void {
  if (frame > CONTENTS) plusIcon(stage, CARD, track.at("plus.scale", frame));
  if (frame < TEXT_GONE) drawTyped(stage, frame);
  const press = track.at("press", frame);
  if (frame < CLICK) idleButton(stage, CARD, press);
  else if (frame < BUTTON_GONE) {
    buttonRings(stage, CARD, press, track.at("rings", frame));
    sentButton(stage, CARD, press, SENT);
  }
}

const pointerAt = (frame: number) => track.group("pointer", ["x", "y", "turn", "scale"], frame);
