/** "Our Properties.": three houses side by side, each a photograph over its facts. */
import type { PhotoName } from "../../engine/photos.ts";
import { rounded, type Stage } from "../../engine/stage.ts";
import type { Slide } from "../slide.ts";
import {
  AXIS, bold, chip, dash, divider, dots, FOOT_RULE_Y, label, light, masthead, PAGE, print, regular, rule, typeset, withStop, type Print,
} from "./chrome.ts";

interface Listing {
  readonly photo: PhotoName;
  readonly look: Print;
  readonly badge: string;
  readonly status: { readonly text: string; readonly width: number; readonly fill: string; readonly ink: string };
  readonly name: string;
  readonly price: string;
  readonly place: string;
  readonly area: string;
  readonly layout: string;
  readonly style: readonly [string, string];
}

const CARD = { width: 378.2, pitch: 399.8, left: 51.2, top: 216.3, fold: 505.1, bottom: 654.6 } as const;
const LISTINGS: readonly Listing[] = [
  {
    photo: "larch", look: { zoom: 1.04, focus: [0.5, 0.3] }, badge: "01 / BUILT", status: { text: "FOR SALE", width: 81.6, fill: "#f3f4ef", ink: AXIS.ink },
    name: "Larch House", price: "€1.8M", place: "OSLO · NORWAY", area: "285 m²", layout: "4 Bed", style: ["Timber ·", "Modernist"],
  },
  {
    photo: "atrium", look: { zoom: 1.02, focus: [0.5, 0.6], gain: [1.1, 1.1, 1.1] }, badge: "02 / BUILT", status: { text: "LEASING", width: 73.6, fill: "#1b1f23", ink: "#ffffff" },
    name: "Mori Atrium", price: "€18 / m²", place: "KYOTO · JAPAN", area: "1,840 m²", layout: "12 Units", style: ["Concrete ·", "Atrium"],
  },
  {
    photo: "pool", look: { zoom: 1.02, focus: [0.5, 0.5] }, badge: "03 / BUILT", status: { text: "RESERVED", width: 81.4, fill: "#70202b", ink: "#ffffff" },
    name: "Vale Pavilion", price: "€2.6M", place: "PORTO · PORTUGAL", area: "420 m²", layout: "5 Bed", style: ["Concrete ·", "Cantilever"],
  },
];

/** Draws one listing from its own top left corner; `y` stays in page units. */
function drawListing(stage: Stage, listing: Listing): void {
  const { width, top, fold, bottom } = CARD;
  const { photo, look, badge, status, name, price, place, area, layout, style } = listing;
  stage.frame(0.5, top, width - 1, bottom - top, 2.5, 1, "#eeeeee");
  print(stage, rounded(0, top, width, fold - top, [2.5, 2.5, 0, 0]), photo, 0, top, width, fold - top, look);
  chip(stage, 9, 226.7, 96.6, 20.8, "#f2f2f0", 0.95);
  chip(stage, width - 9.2 - status.width, 226.7, status.width, 20.8, status.fill);
  withStop(stage, name, 14.1, 542.4, bold(26.65, -0.02));
  typeset(stage, [
    [badge, 19.2, 240.4, label(9.1, 0.23)],
    [status.text, width - status.width + 0.8, 240.6, label(9.3, 0.21, status.ink)],
    [price, 364.1, 542.3, bold(19.05, -0.01, AXIS.ink, "right")],
    [place, 14, 564, label(10.7, 0.207, AXIS.mid)],
    ["AREA", 14, 605, label(9.2, 0.2, AXIS.soft)],
    ["LAYOUT", 133.2, 605.4, label(9.4, 0.178, AXIS.soft)],
    ["STYLE", 252.2, 598.2, label(9.6, 0.175, AXIS.soft)],
    [area, 14.1, 629.1, bold(16.65, -0.014)],
    [layout, 133.3, 629.1, bold(16.75, -0.018)],
    [style[0], 252.5, 617.8, bold(13.3, -0.006)],
    [style[1], 252.5, 638, bold(13.3, -0.006)],
  ]);
  rule(stage, 578.8, AXIS.innerRule, 14, 364);
  divider(stage, 119.8, 589, 642, AXIS.innerRule);
  divider(stage, 239.3, 589, 642, "#efefef");
}

function draw(stage: Stage): void {
  masthead(stage, { markX: 53, markY: 29.2, nameX: 76.5, fieldX: 145.9, field: label(10.9, 0.151, AXIS.faint), baseline: 40.2 });
  const head = label(10.75, 0.272);
  const foot = label(10.75, 0.242);
  typeset(stage, [
    ["PORTFOLIO", 979.5, 40.2, head],
    ["06 / 06", 1095.1, 40.1, { ...head, color: AXIS.mid }],
    ["2026", 1226.6, 40.1, { ...head, color: AXIS.mid, align: "right" }],
    ["LISTINGS · 03 OF 11", 85.2, 95.3, label(10.6, 0.347, AXIS.burgundy)],
    ["Our", 50.4, 173.3, bold(79.7, -0.046)],
    ["Properties.", 198.2, 173.1, light(79.2, -0.0437)],
    ["FEATURED · Q4 2026", 1227, 136.2, label(10.75, 0.218, AXIS.soft, "right")],
    ["3 Cities", 1005.6, 164, bold(18.1, -0.012)],
    ["€4.4M total value", 1229.8, 164.1, regular(18.2, -0.016, "#a3a3a3", "right")],
    ["PORTFOLIO", 50.6, 693.4, foot],
    ["Q4 2026", 172.8, 693.4, { ...foot, color: AXIS.soft }],
    ["SALES@AXIS-ARCHITECTURE.CO", 287.1, 693.4, foot],
    ["AXIS-ARCHITECTURE.CO", 981.8, 693.4, label(10.7, 0.206)],
    ["PG 29", 1227.2, 693.4, label(10.65, 0.208, AXIS.mid, "right")],
  ]);
  stage.text("·", 1077.4, 164, { ...regular(18.2, 0, "#a3a3a3"), align: "center" });
  dots(stage, 40.1, 10.75, AXIS.pale, [1080, 1176]);
  dots(stage, 693.4, 10.75, AXIS.pale, [152.8, 1170]);
  divider(stage, 260.3, 683.8, 695.1, "#e9e9e9");
  dash(stage, 91.9);
  rule(stage, FOOT_RULE_Y, AXIS.footRule);
  for (const [i, listing] of LISTINGS.entries()) {
    stage.within({ x: CARD.left + i * CARD.pitch, y: 0 }, () => drawListing(stage, listing));
  }
}

export const PROPERTIES: Slide = { ...PAGE, draw };
