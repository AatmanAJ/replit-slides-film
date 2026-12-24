import type { PromptCard } from "../../parts/prompt-card.ts";

/** The first prompt card of the film. */
export const CARD: PromptCard = {
  width: 1426, height: 300, radius: 32,
  plus: { x: -645.3, y: 88.5, size: 23 },
  send: { x: 620.9, y: 85.6, size: 57 },
};
export const [LEFT, TOP] = [-CARD.width / 2, -CARD.height / 2];
