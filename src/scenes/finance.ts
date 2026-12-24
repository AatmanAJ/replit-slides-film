/** 499-574: a report resolves out of the prompt's green dots, shrinks among its sister slides, and all of them glow orange and fall together. */
import type { Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { FINANCE_REPORT } from "../slides/finance-report.ts";
import { GLOBAL_OUTLOOK } from "../slides/global-outlook.ts";
import { GROWTH_PROJECTIONS } from "../slides/growth-projections.ts";
import { MONETARY_POLICY } from "../slides/monetary-policy.ts";
import type { Slide } from "../slides/slide.ts";
import { drawDots } from "./finance/dots.ts";
import { BURN, burningReport, burningRim } from "./finance/resolve.ts";
import data from "../tracks/finance.json" with { type: "json" };

const track = new Tracks(data);

/** Corner radius of the cards, in slide units. */
const CORNER = 26;
/** What the cards turn into as they collapse. */
const GLOW = "#fe3300";

/** The three slides that fly out from behind the report, the lowest first. */
const COMPANIONS: readonly (readonly [name: string, slide: Slide])[] = [
  ["outlook", GLOBAL_OUTLOOK],
  ["monetary", MONETARY_POLICY],
  ["growth", GROWTH_PROJECTIONS],
];

function card(stage: Stage, frame: number, name: string, width: number, slide: Slide): void {
  const glow = track.at("tint", frame);
  stage.within({ x: track.at(`${name}.x`, frame), y: track.at(`${name}.y`, frame), scale: width / slide.width }, () =>
    stage.clipped(0, 0, slide.width, slide.height, CORNER, () => {
      slide.draw(stage);
      stage.rect(0, 0, slide.width, slide.height, GLOW, glow);
    }));
}

export function draw(stage: Stage, frame: number): void {
  stage.background(C.cream);
  if (frame < BURN.from) return drawDots(stage);
  if (frame < BURN.to) {
    const { width, height } = FINANCE_REPORT;
    stage.within({ x: track.at("report.x", frame), y: track.at("report.y", frame), scale: track.at("report.width", frame) / width }, () => {
      burningRim(stage, frame, CORNER);
      stage.clipped(0, 0, width, height, CORNER, () => burningReport(stage, frame));
    });
    return;
  }
  card(stage, frame, "report", track.at("report.width", frame), FINANCE_REPORT);
  if (frame < track.start("cards.width")) return;
  for (const [name, slide] of COMPANIONS) card(stage, frame, name, track.at("cards.width", frame), slide);
}
