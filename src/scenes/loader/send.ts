/** What is left of the prompt: its card dissolves outwards from the send button, the button becomes the middle dot, the hand flies off. */
import type { Stage } from "../../engine/stage.ts";
import { hold } from "../../engine/track.ts";
import { drawHand } from "../../parts/hand.ts";
import { upArrow } from "../../parts/prompt-card.ts";

/** Frame from which the card, the button and the hand are gone. */
const CARD_GONE = 994;
const BUTTON_GONE = 1004;
const HAND_GONE = 1005;

const LINE = { width: 2.4, color: "#9f907e" } as const;

/**
 * The card's right and bottom edge, and the hole that opens in it: an ellipse with a soft rim, given by its centre, how much
 * wider than high it is, half its height, the softness of the rim, and how white the card still is outside.
 */
type Corner = readonly [
  right: number, bottom: number, x: number, y: number, stretch: number, radius: number, soft: number, white: number,
];
const CARD: readonly (readonly [frame: number, corner: Corner])[] = [
  [988, [1146.5, 712.5, 1021, 800, 1.15, 415.5, 60.7, 1]],
  [989, [1143.5, 709.5, 960, 732, 1.28, 439, 55.9, 1]],
  [990, [1139.5, 706.5, 884, 700, 1.29, 514, 56.7, 1]],
  [991, [1135.5, 703.5, 799, 611, 1.42, 537.6, 58.6, 1]],
  [992, [1131.5, 699.5, 715, 546, 1.58, 556.6, 43.1, 0.8]],
  [993, [1127.5, 696.5, 700, 450.6, 2.02, 554.6, 33.2, 0.75]],
];
/** Reach of the rim on either side of the ellipse, in units of its softness. */
const RIM = 5;

function drawCard(stage: Stage, frame: number): void {
  const [right, bottom, x, y, stretch, radius, soft, white] = hold(CARD, frame);
  const reach = radius + RIM * soft;
  const rim = Array.from({ length: 2 * RIM + 1 }, (_, i) => i - RIM);
  stage.masked(
    (card) => {
      card.rect(0, 0, right, bottom, "#ffffff");
      card.line(right, 0, right, bottom, LINE.width, LINE.color);
      card.line(0, bottom, right, bottom, LINE.width, LINE.color);
    },
    (hole) => {
      hole.ctx.translate(x, y);
      hole.ctx.scale(stretch, 1);
      const stops = rim.map((t) => [(radius + t * soft) / reach, `rgba(0, 0, 0, ${white / (1 + Math.exp(-t))})`] as const);
      hole.rect(-x / stretch, -y, (right + 1) / stretch, bottom + 1, hole.radial(0, 0, reach, stops));
    },
  );
}

/** The button: its colour, side and corner radius, then the middle of its arrow and the arrow's scale (the side of the button it fits). */
type Button = readonly [color: string, side: number, corner: number, arrowY: number, arrow: number];
const BUTTON: readonly (readonly [frame: number, button: Button])[] = [
  [988, ["#3492ff", 161, 40, 550.7, 161]],
  [989, ["#4293fe", 117, 36, 551, 119]],
  [990, ["#4e94fd", 115.7, 41, 553.7, 117]],
  [991, ["#5d95fd", 112.7, 45, 557.2, 115.5]],
  [992, ["#6896fc", 111.6, 51, 561, 114]],
  [993, ["#7597fc", 110.6, 55.3, 566, 113.5]],
  [994, ["#8498fb", 109.7, 54.8, 571.7, 113]],
  [995, ["#9099fa", 109, 54.5, 579.8, 113]],
  [996, ["#9a9afa", 108.4, 54.2, 589.9, 113]],
  [997, ["#a39af8", 107.8, 53.9, 606.8, 113]],
  [998, ["#a69bfa", 107.4, 53.7, 700, 113]],
  [1000, ["#a69bfa", 106.8, 53.4, 700, 113]],
  [1003, ["#a69bfa", 106.3, 53.15, 700, 113]],
];
const MIDDLE = { x: 959.8, y: 540.1 } as const;
const ARROW_THICKNESS = 0.057;

/** The arrow sinks through the button and out at its lower edge. */
function drawButton(stage: Stage, frame: number): void {
  const [color, side, corner, arrowY, arrow] = hold(BUTTON, frame);
  const { x, y } = MIDDLE;
  const box = [x - side / 2, y - side / 2, side, side, corner] as const;
  stage.card(...box, color);
  stage.clipped(...box, () => {
    stage.within({ x, y: arrowY, scale: arrow }, () => upArrow(stage, "#ffffff", ARROW_THICKNESS));
  });
}

/** The hand, frame by frame: x, y, scale. */
const HAND: readonly (readonly [frame: number, pose: readonly [x: number, y: number, scale: number]])[] = [
  [988, [895.8, 538.5, 0.659]], [989, [878.3, 517.9, 0.516]], [990, [856.3, 493.5, 0.35]], [991, [828.3, 469.6, 0.25]],
  [992, [791, 441, 0.188]], [993, [738.4, 404.2, 0.146]], [994, [663.8, 353.6, 0.117]], [995, [581.5, 298.4, 0.096]],
  [996, [518.7, 256.6, 0.08]], [997, [475.4, 227.3, 0.068]], [998, [443.9, 206.4, 0.06]], [999, [420.1, 190.3, 0.052]],
  [1000, [401.5, 178, 0.049]], [1001, [386.7, 168, 0.046]], [1002, [374.6, 160.3, 0.044]], [1003, [364.7, 153.7, 0.044]],
  [1004, [356.6, 148.3, 0.043]],
];
const HAND_TURN = 2.4;

export function drawSend(stage: Stage, frame: number): void {
  if (frame < CARD_GONE) drawCard(stage, frame);
  if (frame < BUTTON_GONE) drawButton(stage, frame);
}

export function drawFlyingHand(stage: Stage, frame: number): void {
  if (frame >= HAND_GONE) return;
  const [x, y, scale] = hold(HAND, frame);
  drawHand(stage, "point", { x, y, scale, turn: HAND_TURN });
}
