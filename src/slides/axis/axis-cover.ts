import { cover } from "./cover.ts";

/** "Axis.": the cover of the deck the film generates. */
export const AXIS_COVER = cover({
  count: "01 OF 06",
  eyebrow: "INTRODUCTION",
  section: "SECTION 01",
  kind: "COVER",
  title: { text: "Axis", size: 140.3, tracking: -0.058, x: 51.2, y: 219.4 },
  issue: { heading: "BRAND BOOK", number: "No. 02", y: 213.7 },
  photo: { name: "pavilion", top: 248.4, bottom: 572.2, look: { zoom: 1.04, focus: [0.5, 0.72] } },
  badge: { text: "FEATURED / VALE PAVILION", right: 253.7 },
  place: { name: "Vale Pavilion", detail: "PORTO · 2025", left: 1113.7 },
  tagline: { strong: "Architecture", rest: "for the long quiet.", restX: 248 },
  body: ["A studio of twenty-four working in concrete, steel and timber", "across civic, cultural and residential projects since 2009."],
  figuresFrom: 950.4,
  figures: [
    { x: 973.6, label: "ESTABLISHED", value: "2009" },
    { x: 1085.7, label: "BUILT", value: "24", unit: ["/ yr", 1127.5] },
    { x: 1175.7, label: "STUDIOS", value: "03" },
  ],
  page: "PG 26",
});
