import type { Stage } from "../../engine/stage.ts";
import { pptxIcon } from "../../parts/app-icons.ts";
import type { PointerPose } from "../../parts/pointer.ts";

/** The dragged file, in its own units from its middle. */
const FILE = {
  width: 254, height: 306.3, radius: 27.2,
  icon: { x: 2.9, y: -49.7, radius: 72.4 },
  name: [{ text: "Brand", x: -45.5, baseline: 86.8 }, { text: "template.pptx", x: -109.9, baseline: 124.3 }],
  type: { font: "deckLight", size: 38, tracking: -0.04, color: "#0d0c0b" },
} as const;

/** The chip it becomes, in card units. */
const CHIP = {
  x: -712.5, y: -6.9, width: 425.6, height: 105.7, radius: 7,
  icon: { x: -656, y: 45, radius: 33.9 },
  label: { x: -602, baseline: 53, style: { font: "deckBook", size: 36, tracking: -0.0473, color: "#131211" } },
  close: { x: -323.1, y: 45.6, half: 8.8, thickness: 1.4 },
} as const;

export function drawFileCard(stage: Stage, { x, y, turn, scale }: PointerPose): void {
  const { width, height, radius, icon, name, type } = FILE;
  stage.within({ x, y, scale, rotate: turn }, () => {
    stage.card(-width / 2, -height / 2, width, height, radius, "#ffffff");
    stage.frame(-width / 2, -height / 2, width, height, radius, 1.3, "#978d7d");
    pptxIcon(stage, icon.x, icon.y, icon.radius);
    for (const { text, x: left, baseline } of name) stage.text(text, left, baseline, type);
  });
}

/** `lift` is how far above its place in the card the chip still hangs. */
export function drawTemplateChip(stage: Stage, lift: number): void {
  const { x, y, width, height, radius, icon, label, close } = CHIP;
  stage.within({ x: 0, y: -lift }, () => {
    stage.card(x, y, width, height, radius, "#f9f7f3");
    pptxIcon(stage, icon.x, icon.y, icon.radius);
    stage.text("Brand template", label.x, label.baseline, label.style);
    for (const slope of [1, -1]) {
      stage.line(close.x - close.half, close.y - close.half * slope, close.x + close.half, close.y + close.half * slope, close.thickness, "#bebab2");
    }
  });
}
