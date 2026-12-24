import { cover } from "./cover.ts";

/** "Pluribus unum.": the slide the film takes the style from. */
export const PLURIBUS = cover({
  count: "03 OF 06",
  eyebrow: "TYPE & SPACE",
  section: "SECTION 03",
  kind: "GUIDE",
  title: { text: "Pluribus unum", size: 102.4, tracking: -0.0497, x: 51.2, y: 189.9 },
  issue: { heading: "STYLING GUIDE", number: "No. 03", y: 181.1 },
  photo: { name: "studio", top: 215.1, bottom: 572.8, look: { zoom: 1.02, focus: [0.5, 0.85], gain: [0.95, 0.98, 1.04] } },
  badge: { text: "FEATURED / OSLO STUDIO", right: 239.7 },
  place: { name: "Oslo Studio", detail: "OSLO · 2026", left: 1120.9 },
  tagline: { strong: "Out of many,", rest: "one quiet system.", restX: 250.8 },
  body: ["One sans family on a quiet 8-point grid — built for plans, sections", "and the long reading."],
  figuresFrom: 1016,
  figures: [
    { x: 1038.8, label: "FAMILY", value: "01" },
    { x: 1112.6, label: "WEIGHTS", value: "06" },
    { x: 1194.4, label: "GRID", value: "8", unit: ["pt", 1216.9] },
  ],
  page: "PG 25",
});
