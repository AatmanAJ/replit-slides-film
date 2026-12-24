/**
 * 850-987: a hand drops a brand template onto the prompt card, the prompt is typed around it, and the camera
 * dives to the send button for the click.
 */
import type { Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawHand } from "../parts/hand.ts";
import { cardEdge, cardFill, plusIcon, type PromptCard } from "../parts/prompt-card.ts";
import data from "../tracks/attach.json" with { type: "json" };
import { drawFileCard, drawTemplateChip } from "./attach/template.ts";
import { drawButton, drawGlow, eraseCard } from "./attach/click.ts";
import { drawPromptText } from "./attach/typed.ts";

const track = new Tracks(data);

const CARD: PromptCard = {
  width: 1498.8, height: 390.2, radius: 28.4,
  plus: { x: -698.4, y: 141.2, size: 24.4 },
  send: { x: 679.1, y: 130.2, size: 61.06 },
};

/** The file is let go of: it turns into a chip on the card, and a frame later the hand opens. */
const DROP = 871;

export function draw(stage: Stage, frame: number): void {
  stage.background(C.cream);
  const onCard = (layer: Stage, paint: () => void) => layer.within(track.group("card", ["x", "y", "scale"], frame), paint);
  eraseCard(stage, frame, (layer) =>
    onCard(layer, () => {
      cardFill(layer, CARD);
      cardEdge(layer, CARD);
      plusIcon(layer, CARD);
      drawPromptText(layer, frame);
      if (frame >= DROP) drawTemplateChip(layer, track.at("chip.lift", frame));
    }));
  // Once clicked, the button drifts off the card towards the middle of the frame.
  onCard(stage, () => stage.within(track.group("button", ["x", "y"], frame), () => {
    drawGlow(stage, CARD, frame);
    drawButton(stage, CARD, frame);
  }));
  if (frame < DROP) drawFileCard(stage, pose("file", frame));
  if (frame <= DROP) drawHand(stage, "grab", pose("grab", frame));
  for (const visit of ["hand", "tap"]) if (track.spans(`${visit}.x`, frame)) drawHand(stage, "point", pose(visit, frame));
}

const pose = (name: string, frame: number) => track.group(name, ["x", "y", "turn", "scale"], frame);
