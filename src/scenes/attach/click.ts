import type { Stage, Stop } from "../../engine/stage.ts";
import { hold, Tracks } from "../../engine/track.ts";
import { shine } from "../../parts/light.ts";
import { idleButton, type PromptCard, sentButton } from "../../parts/prompt-card.ts";
import data from "../../tracks/attach.json" with { type: "json" };

const track = new Tracks(data);

const CLICK = 980;
/** The button flashes cyan and cools down to blue. */
const COLORS: readonly (readonly [frame: number, color: string])[] = [
  [980, "#00c0fa"], [981, "#05b4fb"], [982, "#0eaefc"], [983, "#13a9fd"], [984, "#19a6ff"], [985, "#1ca1ff"], [986, "#239cfe"], [987, "#2a97fe"],
];

/** The flash lights up the card and the ground around it: blur in card units, and share of the strength. */
const GLOW = {
  color: "#0284fa",
  layers: [{ blur: 9, share: 0.16 }, { blur: 18, share: 0.43 }, { blur: 28, share: 0.15 }, { blur: 60, share: 2.17 }, { blur: 82, share: 1.5 }],
} as const;

/** After the click the card dissolves from its lower right corner: which way the edge faces, and half its softness. */
const ERASE = { from: 983, angle: 54.5, soft: 125 };
const FADE: readonly Stop[] = [[0, "rgba(0, 0, 0, 1)"], [0.17, "rgba(0, 0, 0, 0.91)"], [0.5, "rgba(0, 0, 0, 0.5)"], [0.8, "rgba(0, 0, 0, 0.12)"], [1, "rgba(0, 0, 0, 0)"]];
/** Larger than the frame, whichever way it is turned. */
const REACH = 3000;

export function drawButton(stage: Stage, card: PromptCard, frame: number): void {
  const press = track.at("press", frame);
  if (frame < CLICK) idleButton(stage, card, press);
  else sentButton(stage, card, press, hold(COLORS, frame));
}

export function drawGlow(stage: Stage, { send }: PromptCard, frame: number): void {
  const side = send.size * track.at("press", frame);
  shine(stage, GLOW.layers, track.at("glow", frame), (light) =>
    light.rect(send.x - side / 2, send.y - side / 2, side, side, GLOW.color));
}

/** Paints the card, without the part that has already dissolved. */
export function eraseCard(stage: Stage, frame: number, paint: (stage: Stage) => void): void {
  if (frame < ERASE.from) return paint(stage);
  const edge = track.at("erase", frame);
  stage.masked(paint, (mask) =>
    mask.within({ x: 0, y: 0, rotate: ERASE.angle }, () =>
      mask.rect(-REACH, -REACH, REACH * 2, REACH * 2, mask.linear(edge - ERASE.soft, 0, edge + ERASE.soft, 0, FADE))));
}
