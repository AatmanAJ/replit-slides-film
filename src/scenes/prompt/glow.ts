import { withAlpha } from "../../engine/color.ts";
import type { Stage, Stop } from "../../engine/stage.ts";
import { Tracks } from "../../engine/track.ts";
import { cardEdge, cardFill, insideCard } from "../../parts/prompt-card.ts";
import data from "../../tracks/prompt.json" with { type: "json" };
import { CARD, LEFT } from "./card.ts";

const track = new Tracks(data);

/** Reach of the glow's gradients, in radii of its ellipse. */
const REACH = 1.45;
const mask = (stops: readonly (readonly [radius: number, alpha: number])[]): Stop[] =>
  stops.map(([radius, alpha]) => [radius / REACH, withAlpha("#000000", alpha)]);

/** How much of the new card covers the old picture, from the middle of the glow outwards. */
const COVER = mask([
  [0, 1], [0.76, 0.992], [0.836, 0.966], [0.912, 0.87], [0.988, 0.692], [1.064, 0.473], [1.14, 0.267], [1.216, 0.118],
  [1.292, 0.037], [1.368, 0.007], [REACH, 0],
]);
/** How orange it is there. */
const HEAT = mask([
  [0, 0], [0.456, 0.005], [0.532, 0.025], [0.608, 0.062], [0.684, 0.145], [0.76, 0.291], [0.836, 0.467], [0.912, 0.631],
  [0.988, 0.767], [1.064, 0.873], [1.14, 0.958], [1.2, 1], [REACH, 1],
]);
/** The orange deepens from the left of the card to its right: place in card units, colour. */
const ORANGE = [
  [-710, "#fd9e82"], [-430, "#fd845e"], [-150, "#fc6f41"], [130, "#fe5d2b"], [410, "#fd4911"], [690, "#fc3c00"],
] as const;

/** The card as the glow uncovers it: white in the middle, orange towards the rim, nothing beyond. */
export function orangeGlow(stage: Stage, frame: number): void {
  const { x, y, rx, ry } = track.group("glow", ["x", "y", "rx", "ry"], frame);
  /** Paints an ellipse of `stops` over the card. */
  const ellipse = (layer: Stage, stops: readonly Stop[]) =>
    layer.within({ x, y }, () => {
      layer.ctx.scale(rx, ry);
      layer.disc(0, 0, 4, layer.radial(0, 0, REACH, stops));
    });
  const [left, right] = [ORANGE[0][0], ORANGE[ORANGE.length - 1][0]];
  const orange = stage.linear(left, 0, right, 0, ORANGE.map(([at, color]) => [(at - left) / (right - left), color]));
  stage.masked(
    (card) => {
      cardFill(card, CARD);
      card.masked(
        (heat) => insideCard(heat, CARD, () => heat.rect(LEFT, -500, -LEFT * 2, 1000, orange)),
        (rim) => ellipse(rim, HEAT),
      );
      cardEdge(card, CARD);
    },
    (cover) => ellipse(cover, COVER),
  );
}
