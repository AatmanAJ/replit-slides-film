import type { Stage } from "../engine/stage.ts";

/** One layer of a glow: how far it spreads (the blur's standard deviation), and its share of the strength. */
export interface Glow {
  readonly blur: number;
  readonly share: number;
}

/**
 * Light that shines from behind what `draw` paints. A single blurred copy is too faint for the glows in this film,
 * so copies are added up until each layer has its strength.
 */
export function shine<G extends Glow>(stage: Stage, layers: readonly G[], strength: number, draw: (stage: Stage, glow: G) => void): void {
  if (strength <= 0) return;
  stage.layer((sum) => {
    sum.ctx.globalCompositeOperation = "lighter";
    for (const glow of layers) {
      for (let left = strength * glow.share; left > 0; left--) {
        sum.faded(left, (copy) => copy.blurred(glow.blur, (light) => draw(light, glow)));
      }
    }
  });
}
