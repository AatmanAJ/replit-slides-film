import { withAlpha } from "../engine/color.ts";
import type { Stop } from "../engine/stage.ts";
import type { Slide } from "./slide.ts";

const FRAME_COLOR = "#ff5d37";

/** The photograph with its thick orange frame. It starts above the screen, so only its lower part is ever seen. */
const FRAME = { x: 830.35, y: 90.5, w: 682.65, h: 704.3, radius: 5, thickness: 21.1 };
/** The orange band along the bottom of the card. */
const BAND = { y: 888.5, h: 10.5 };

/** A greenish haze over the upper floors. */
const HAZE: readonly Stop[] = [
  [0.2, withAlpha("#92977a", 0.35)], [0.45, withAlpha("#727864", 0.35)], [0.56, withAlpha("#3b4333", 0.3)], [0.65, withAlpha("#1e1e0e", 0.35)],
  [0.75, withAlpha("#2d2c18", 0.3)], [1, withAlpha("#2d2c18", 0.3)],
];

/** The black slide that is leaving when the film cuts to the decks: a building at dusk in an orange frame. */
export const TOWER: Slide = {
  width: 1598.3,
  height: 899,
  draw(stage) {
    stage.rect(0, 0, this.width, this.height, "#000000");
    stage.rect(0, 794.3, FRAME.x, 0.85, FRAME_COLOR);
    stage.rect(0, BAND.y, this.width, BAND.h, FRAME_COLOR);
    const { x, y, w, h, radius, thickness } = FRAME;
    stage.card(x, y, w, h, radius, FRAME_COLOR);
    const [left, top, width, height] = [x + thickness, y + thickness, w - 2 * thickness, h - 2 * thickness];
    stage.photo("tower", left, top, width, height, { radius, zoom: 1.2, focus: [0.6, 0.6] });
    stage.card(left, top, width, height, radius, stage.linear(0, top, 0, top + height, HAZE));
  },
};
