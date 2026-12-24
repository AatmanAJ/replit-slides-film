/** A slide that only ever shows as a thumbnail: a newspaper's team, with a dark column of figures on its left. */
import type { Stage, TextStyle } from "../engine/stage.ts";

const SIZE = { width: 960, height: 540, radius: 12 };
const PAPER = "#f1ecd9";
const GREEN = "#0f291c";
const CREAM = "#f4f0e1";
const GOLD = "#b8953f";
const INK = "#1d2b23";
const DARK = 325;

const SMALL: TextStyle = { font: "inter400", size: 8.5, tracking: 0.12, color: "#93a296" };
const FAINT: TextStyle = { ...SMALL, color: "#a49f8b" };

const ABOUT = [
  "Editors, reporters, designers and data",
  "people across four bureaus, organised in",
  "three teams that plan, make and look after",
  "every edition.",
];
const PRINCIPLES = ["Independent", "Considered", "Cultural"];

interface Team {
  readonly x: number;
  readonly initials: string;
  readonly disc: string;
  readonly letters: string;
  readonly name: string;
  readonly duties: readonly string[];
  readonly label: string;
  readonly count: string;
}
const TEAMS: readonly Team[] = [
  {
    x: 354, initials: "LB", disc: "#e9e1d1", letters: INK, name: "Lena Bauer", label: "Editorial", count: "84 journalists",
    duties: ["Front page and daily edition", "Politics, business, culture", "Long reads and essays"],
  },
  {
    x: 555, initials: "AO", disc: "#c8a13a", letters: "#5d4a17", name: "Adam Okonkwo", label: "Research & Data", count: "26 specialists",
    duties: ["Market figures and open data", "Fact checks and sources", "Charts and archives"],
  },
  {
    x: 756, initials: "JB", disc: "#4c5d4e", letters: CREAM, name: "Jonas Beyer", label: "Audience & Product", count: "120 makers",
    duties: ["Subscriptions and growth", "Web, mobile, app", "Letters, events, community"],
  },
];

export function drawNewsroomSlide(stage: Stage): void {
  const { width, height, radius } = SIZE;
  stage.card(0, 0, width, height, radius, PAPER);
  stage.card(0, 0, DARK, height, [radius, 0, 0, radius], GREEN);
  drawFigures(stage);
  stage.text("LEADERSHIP & TEAMS", 354, 33, FAINT);
  stage.text("meridian", 932, 34, { font: "inter600", size: 12, color: INK, align: "right" });
  stage.line(354, 46, 932, 46, 0.6, "#cac2ad");
  for (const team of TEAMS) stage.within({ x: team.x, y: 0 }, () => drawTeam(stage, team));
}

function drawFigures(stage: Stage): void {
  const left = 23.5;
  stage.text("MASTHEAD    SPRING ISSUE", left, 31, SMALL);
  const heading = { font: "serif", size: 44.8, tracking: -0.034, color: CREAM } as const;
  stage.text("The newsroom", left, 94, heading);
  const its = stage.text("& its ", left, 132, heading);
  stage.text("stewards.", left + its, 132, { ...heading, font: "serifItalic", color: GOLD });
  for (const [i, line] of ABOUT.entries()) stage.text(line, left, 160 + i * 16.4, { font: "inter400", size: 11, color: "#a0aca0" });
  stage.text("STAFF      BUREAUS", left, 249, SMALL);
  stage.text("412", left, 298, { ...heading, size: 45 });
  stage.text("24", 105.5, 298, { ...heading, size: 45 });
  stage.text("cities", 158, 298, { font: "inter400", size: 9, color: "#a0aca0" });
  stage.line(left, 400, 302, 400, 0.6, "#475a4c");
  stage.text("WHAT WE HOLD TO", left, 423, SMALL);
  for (const [i, line] of PRINCIPLES.entries()) {
    const baseline = 454 + i * 27.6;
    stage.text("–", left, baseline, { font: "inter400", size: 11, color: GOLD });
    stage.text(line, 42.6, baseline, { font: "serif", size: 16.5, color: CREAM });
  }
}

function drawTeam(stage: Stage, { initials, disc, letters, name, duties, label, count }: Team): void {
  stage.text("TEAM LEAD", 0, 75, FAINT);
  stage.disc(26, 120.5, 25, disc);
  stage.text(initials, 26, 126.5, { font: "serif", size: 17, color: letters, align: "center" });
  stage.text(name, 0, 175, { font: "serifItalic", size: 18.5, color: INK });
  stage.text("HEAD OF DESK", 0, 189, FAINT);
  stage.text("LOOKS AFTER", 0, 220, FAINT);
  for (const [i, duty] of duties.entries()) {
    stage.text("–", 0, 241 + i * 23, { font: "inter400", size: 10, color: GOLD });
    stage.text(duty, 20, 241 + i * 23, { font: "inter500", size: 10.8, color: INK });
  }
  stage.text(label, 0, 466, { font: "inter600", size: 9.5, color: INK });
  stage.text(count, 0, 487, { font: "serif", size: 15.5, color: INK });
  stage.line(0, 516, 176, 516, 0.6, "#cac2ad");
}
