/** The white card a prompt is typed into. Everything is in the card's own units, from its middle. */
import type { Paint, Stage } from "../engine/stage.ts";

/** Something on the card that is as wide as it is high: its middle and its side. */
interface Spot {
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

/** The film shows two of these cards, laid out alike but not in the same proportions. */
export interface PromptCard {
  readonly width: number;
  readonly height: number;
  readonly radius: number;
  readonly plus: Spot;
  readonly send: Spot;
}

const LINE = "#a09482";
const TAUPE = "#9d907e";
const PLUS_THICKNESS = 0.135;
/** Shares of the button's side: its corners' radius, and how much it has grown once it is filled. */
const BUTTON = { corner: 0.158, outline: 0.0158, filled: 1.0175 };
const RING = { color: "#6ba1cc", thickness: 0.0105 };

export function cardFill(stage: Stage, card: PromptCard): void {
  stage.card(-card.width / 2, -card.height / 2, card.width, card.height, card.radius, "#ffffff");
}

export function cardEdge(stage: Stage, card: PromptCard): void {
  stage.frame(-card.width / 2, -card.height / 2, card.width, card.height, card.radius, 1, LINE);
}

/** Everything `draw` paints is cut to the card. */
export function insideCard(stage: Stage, card: PromptCard, draw: () => void): void {
  stage.clipped(-card.width / 2, -card.height / 2, card.width, card.height, card.radius, draw);
}

export function plusIcon(stage: Stage, { plus }: PromptCard, scale = 1): void {
  stage.within({ x: plus.x, y: plus.y, scale: plus.size * scale }, () => {
    stage.polyline([[-0.5, 0], [0.5, 0]], PLUS_THICKNESS, TAUPE);
    stage.polyline([[0, -0.5], [0, 0.5]], PLUS_THICKNESS, TAUPE);
  });
}

/** The button before anyone has clicked: a thin outline round an arrow. */
export function idleButton(stage: Stage, { send }: PromptCard, scale = 1): void {
  stage.within({ x: send.x, y: send.y, scale: send.size * scale }, () => {
    stage.frame(-0.5, -0.5, 1, 1, BUTTON.corner, BUTTON.outline, LINE);
    upArrow(stage, TAUPE);
  });
}

/** The button once it has been clicked: filled. */
export function sentButton(stage: Stage, { send }: PromptCard, scale: number, color: Paint): void {
  stage.within({ x: send.x, y: send.y, scale: send.size * BUTTON.filled * scale }, () => {
    stage.card(-0.5, -0.5, 1, 1, BUTTON.corner, color);
    upArrow(stage, "#ffffff");
  });
}

/** Two thin rings around a clicked button; the outer one stands `gap` away from it, as a share of its side. */
export function buttonRings(stage: Stage, { send }: PromptCard, scale: number, gap: number): void {
  stage.within({ x: send.x, y: send.y, scale: send.size * BUTTON.filled * scale }, () => {
    for (const distance of [gap, gap * 0.55]) {
      const half = 0.5 + distance;
      stage.frame(-half, -half, half * 2, half * 2, BUTTON.corner + distance * 0.7, RING.thickness, RING.color);
    }
  });
}

/** The arrow of a send button of side 1, from the button's middle. */
export function upArrow(stage: Stage, color: string, thickness = 0.054): void {
  stage.polyline([[0, 0.189], [0, -0.189]], thickness, color);
  stage.polyline([[-0.196, 0.004], [0, -0.189], [0.196, 0.004]], thickness, color);
}
