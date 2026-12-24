/** "Brand Guide.": the palette of the deck, two large swatches over five neutrals. */
import type { Stage } from "../../engine/stage.ts";
import type { Slide } from "../slide.ts";
import {
  AXIS, bold, code, dash, divider, dots, FOOT_RULE_Y, label, LEFT, light, masthead, PAGE, regular, rule, typeset,
} from "./chrome.ts";

interface Swatch {
  readonly x: number;
  readonly right: number;
  readonly color: string;
  readonly name: string;
  readonly hex: string;
}

const LEADS = { top: 93.3, bottom: 482.1 } as const;
const LEAD_SWATCHES: readonly (Swatch & { readonly number: string; readonly role: string; readonly rgb: string; readonly rgbX: number })[] = [
  { x: 477.6, right: 906, color: "#70202b", name: "Burgundy", hex: "#6E1F2A", number: "01", role: "PRIMARY", rgb: "R110 G31 B42", rgbX: 568.1 },
  { x: 918.5, right: 1228.8, color: "#6b7381", name: "Steel", hex: "#6B7280", number: "02", role: "SECONDARY", rgb: "R107 G114 B128", rgbX: 1009.2 },
];

const NEUTRALS = { top: 518.3, bottom: 663.1 } as const;
const NEUTRAL_SWATCHES: readonly (Swatch & { readonly edge?: string; readonly dark?: boolean })[] = [
  { x: 477.6, right: 621.6, color: "#f6f2ee", name: "Bone", hex: "#F5F2ED", edge: "#e7e2df" },
  { x: 630, right: 774.2, color: "#e9e9eb", name: "Cloud", hex: "#E8E8EA", edge: "#dcdcde" },
  { x: 782.3, right: 926.7, color: "#c9cdd3", name: "Mist", hex: "#C9CDD2", edge: "#bfc3c7" },
  { x: 935.1, right: 1077.6, color: "#4b4e56", name: "Graphite", hex: "#4B4E56", dark: true },
  { x: 1086.5, right: 1228.8, color: "#1b1f23", name: "Ink", hex: "#1A1D22", dark: true },
];

function draw(stage: Stage): void {
  masthead(stage, { markX: 53.3, markY: 29.2, nameX: 77.1, fieldX: 145.2, field: label(10.05, 0.15, AXIS.faint), baseline: 39.9 });
  const head = label(10.6, 0.217);
  typeset(stage, [
    ["COLOR", 1031, 40.2, head],
    ["02 / 06", 1103.8, 40.2, { ...head, color: AXIS.mid }],
    ["2026", 1226.6, 40.4, { ...head, color: AXIS.mid, align: "right" }],
    ["COLOR SYSTEM", 76.5, 103.6, label(9.75, 0.231, AXIS.burgundy)],
    ["Brand", 51.2, 169.5, bold(61.4, -0.039)],
    ["Guide.", 51, 227.7, light(61.7, -0.041)],
    ["A quiet palette built for plans, sections and", 51.2, 272.8, regular(13.3, 0.005)],
    ["the spaces between.", 51.2, 293.5, regular(13.3, 0.005)],
    ["07 TONES", 50.8, 659.1, label(9.7, 0.18, AXIS.pale)],
    ["PRINT + SCREEN", 155.4, 659.1, label(9.8, 0.168, AXIS.pale)],
    ["03 — NEUTRALS", 477.6, 505.1, label(9.75, 0.173, AXIS.pale)],
    ["05 SURFACES", 1227, 505.2, label(9.8, 0.168, AXIS.pale, "right")],
    ["AXIS-ARCHITECTURE.CO", 51, 692.9, label(9.6, 0.182)],
    ["BRAND BOOK / 02 OF 06", 247.3, 692.8, label(9.3, 0.2085, "#a9a9a9")],
    ["PG 24", 1226.9, 693.7, label(10.8, 0.15, "#7b7b7b", "right")],
  ]);
  dots(stage, 40.2, 10.6, AXIS.pale, [1088.3, 1178]);
  dash(stage, 100.3, 69, 1);
  divider(stage, 133.2, 650.6, 660.2, "#e7e7e7");
  divider(stage, 224.8, 685.5, 695.5, AXIS.innerRule);

  // The two swatches lift off the page by a faint shadow below them.
  stage.rect(LEADS_LEFT, LEADS.bottom, LEADS_RIGHT - LEADS_LEFT, 14, stage.linear(0, LEADS.bottom, 0, LEADS.bottom + 14, [[0, "#eef3f0"], [1, "#ffffff"]]));
  for (const { x, right, color, name, hex, number, role, rgb, rgbX } of LEAD_SWATCHES) {
    stage.card(x, LEADS.top, right - x, LEADS.bottom - LEADS.top, 3, color);
    typeset(stage, [
      [number, x + 15.5, 116.7, label(9.4, 0.22, "rgba(255, 255, 255, 0.45)")],
      [role, right - 17.5, 116.8, label(9.55, 0.21, "rgba(255, 255, 255, 0.45)", "right")],
      [name, x + 15.7, 444, bold(30.8, -0.026, "#ffffff")],
      [hex, x + 15.4, 466.8, code(10, 0.043, "rgba(255, 255, 255, 0.72)")],
      [rgb, rgbX, 466.8, code(10, 0.04, "rgba(255, 255, 255, 0.72)")],
    ]);
    stage.text("·", (x + 15.4 + 46 + rgbX) / 2, 466.8, { ...code(10, 0, "rgba(255, 255, 255, 0.4)"), align: "center" });
  }
  for (const { x, right, color, name, hex, edge, dark } of NEUTRAL_SWATCHES) {
    stage.card(x, NEUTRALS.top, right - x, NEUTRALS.bottom - NEUTRALS.top, 2.5, color);
    if (edge) stage.frame(x + 0.5, NEUTRALS.top + 0.5, right - x - 1, NEUTRALS.bottom - NEUTRALS.top - 1, 2, 1, edge);
    typeset(stage, [
      [name, x + 11.4, dark ? 635.4 : 634.7, bold(12.8, -0.006, dark ? "#ffffff" : AXIS.ink)],
      [hex, x + 11.1, dark ? 651.6 : 650.8, code(9.8, -0.016, dark ? "rgba(255, 255, 255, 0.62)" : "rgba(26, 29, 34, 0.5)")],
    ]);
  }
  rule(stage, FOOT_RULE_Y, AXIS.footRule, LEFT);
}

const LEADS_LEFT = LEAD_SWATCHES[0].x;
const LEADS_RIGHT = LEAD_SWATCHES[1].right;

export const BRAND_GUIDE: Slide = { ...PAGE, draw };
