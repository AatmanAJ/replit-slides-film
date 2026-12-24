/** The templates of the carousel, each measured from the top left corner of its slide. */
import type { Stage } from "../../engine/stage.ts";
import { ADVENTURE_BLUE } from "../../slides/adventure-blue.ts";
import { BLUEHOUSE } from "../../slides/bluehouse.ts";
import { DIGITS } from "../../slides/digits.ts";
import { IMPERIAL_AGE } from "../../slides/imperial-age.ts";
import { SERIOUS_WORK } from "../../slides/serious-work.ts";
import { drawBare, type TemplateCard } from "../../slides/template-card.ts";

export const DIGITS_CARD: TemplateCard = {
  slide: DIGITS,
  radius: 6,
  left: -22.3,
  top: -97.3,
  width: 952.4,
  height: 665.5,
  name: { text: "Bold brutalist", x: 9.5, y: -23.62, size: 46.12, tracking: -0.047 },
  note: { text: "Bright and structured", x: 1.85, y: 547.97, size: 28.98, tracking: -0.0387 },
};

export const ARCHITECTURE_CARD: TemplateCard = {
  slide: BLUEHOUSE,
  radius: 14,
  left: -24.5,
  top: -91.6,
  width: 999.7,
  height: 698.5,
  name: { text: "Architecture", x: 4.53, y: -22.48, size: 50.33, tracking: -0.0476 },
  note: { text: "Modern and balanced theme", x: 3.48, y: 577.39, size: 31.59, tracking: -0.0465 },
};

export const PLAYFUL_CARD: TemplateCard = {
  slide: SERIOUS_WORK,
  radius: 0,
  left: -23,
  top: -96.6,
  width: 996.4,
  height: 698.1,
  name: { text: "Welcoming and playful", x: 11.07, y: -17.9, size: 48.3, tracking: -0.0484 },
  note: { text: "Subtle gradient with fun typography", x: 0.87, y: 577.12, size: 29.65, tracking: -0.0322 },
};

export const drawImperialAge = (stage: Stage): void => drawBare(stage, IMPERIAL_AGE, 0);

export const drawAdventure = (stage: Stage): void => drawBare(stage, ADVENTURE_BLUE, 6);
