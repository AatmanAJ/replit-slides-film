/** Icons of the programs a deck comes from or goes to. */
import type { Stage } from "../engine/stage.ts";
import { roundedPolygon } from "./rounded-polygon.ts";

/** The front leaf of the slide-deck icon, in units of the disc's radius. */
const LEAF =
  "M-0.42,-0.9C-0.2,-0.93 -0.02,-0.72 -0.02,-0.5L-0.02,-0.24C-0.02,-0.06 0.08,0.03 0.26,0.03L0.5,0.03" +
  "C0.76,0.03 0.93,0.2 0.89,0.46C0.7,0.9 0.3,1.05 0,1.05C-0.7,1.05 -1.05,0.5 -1.05,0C-1.05,-0.4 -0.8,-0.8 -0.42,-0.9Z";
const CREASE = "M-0.3,-1C-0.1,-0.85 -0.02,-0.68 -0.02,-0.5L-0.02,-0.24C-0.02,-0.06 0.08,0.03 0.26,0.03L0.5,0.03C0.7,0.03 0.84,0.13 0.92,0.32";
const BADGE = { x: -1.075, y: -0.035, size: 0.855, radius: 0.15 };

/** The PPTX icon: a disc of two overlapping leaves with a lettered badge. `x` and `y` are the middle of the disc. */
export function pptxIcon(stage: Stage, x: number, y: number, radius: number): void {
  const disc = new Path2D();
  disc.arc(0, 0, 1, 0, Math.PI * 2);
  stage.within({ x, y, scale: radius }, () => {
    stage.clippedTo(disc, () => {
      stage.rect(-1, -1, 2, 2, stage.linear(-0.15, -0.8, 1, 0.1, [[0, "#ff901c"], [0.55, "#ffa448"], [1, "#ffc376"]]));
      stage.disc(0.16, -0.12, 0.62, stage.radial(0.16, -0.12, 0.62, [[0, "rgba(247, 118, 190, 1)"], [0.3, "rgba(248, 125, 170, 0.8)"], [1, "rgba(255, 160, 90, 0)"]]));
      const leaf = new Path2D(LEAF);
      stage.clippedTo(leaf, () => {
        stage.rect(-1.1, -1.1, 2.2, 2.2, stage.linear(-0.75, 0.75, 0.55, 0.1, [[0, "#f852aa"], [0.45, "#f04f5d"], [1, "#f05337"]]));
        stage.rect(-1.1, -1.1, 2.2, 1.2, stage.linear(-0.9, 0.05, -0.35, -0.75, [[0, "rgba(243, 80, 130, 0.9)"], [1, "rgba(244, 98, 58, 0.9)"]]), 0.8);
        // The fold: the leaf darkens along the edge that lies over the other one.
        stage.blurred(0.13, (shade) => shade.stroke(new Path2D(CREASE), 0.34, "#ae2522", 0.72));
      });
    });
    const { x: left, y: top, size, radius: corner } = BADGE;
    stage.card(left, top, size, size, corner, stage.linear(left, top + size * 0.35, left + size, top + size * 0.65, [[0, "#ec4c63"], [0.4, "#d01338"], [1, "#a5081a"]]));
    stage.text("P", -0.835, 0.625, { font: "inter800", size: 0.655, color: "#ffffff" });
  });
}

/** The document icon's outlines, in units of its width. */
const PAGE = {
  box: "M0.03,0.07L0.69,0Q0.74,0 0.78,0.03L0.97,0.16Q1,0.19 1,0.23L1,0.93Q1,0.98 0.95,0.985L0.25,1.035Q0.2,1.035 0.17,1L0.02,0.8Q0,0.77 0,0.73L0,0.11Q0,0.08 0.03,0.07Z",
  top: "M0.1,0.11L0.69,0.07Q0.72,0.07 0.75,0.09L0.84,0.155L0.24,0.205Q0.21,0.205 0.19,0.19Z",
  front: "M0.24,0.285L0.89,0.24Q0.92,0.24 0.92,0.27L0.92,0.9Q0.92,0.93 0.89,0.935L0.24,0.957Q0.205,0.957 0.205,0.92L0.205,0.32Q0.205,0.29 0.24,0.285Z",
  letter: "M0.31,0.385L0.513,0.369L0.72,0.68L0.72,0.385L0.661,0.385L0.665,0.349L0.834,0.345L0.834,0.381L0.779,0.394L0.779,0.799Q0.769,0.862 0.716,0.862Q0.677,0.862 0.653,0.83L0.448,0.533L0.448,0.828L0.493,0.838L0.487,0.874L0.321,0.878L0.321,0.848L0.365,0.828L0.365,0.434L0.31,0.42Z",
};

/** The document icon in front of an attached page: a white box in slight perspective with a serif N on its front. */
export function pageIcon(stage: Stage, x: number, y: number, size: number): void {
  stage.within({ x, y, scale: size }, () => {
    stage.fill(new Path2D(PAGE.box), "#070707");
    for (const face of [PAGE.top, PAGE.front]) stage.fill(new Path2D(face), "#fdfdfd");
    stage.fill(new Path2D(PAGE.letter), "#070707");
  });
}

/** The slides icon, in film pixels around its middle: a yellow page with a folded corner and a white frame on it. */
const SHEET = { left: -24.8, right: 25.1, top: -34.1, bottom: 34.2, radius: 4, fold: 19, dent: 3.6 };
const FRAME = { x: -12.8, y: -3, w: 25.7, h: 25.2, radius: 1.8, edge: 3.3, bar: 7 };

export function slidesIcon(stage: Stage, x: number, y: number): void {
  const { left, right, top, bottom, radius, fold, dent } = SHEET;
  const [cut, crease] = [right - fold, top + fold];
  const body = roundedPolygon([[left, top, radius], [cut, top, 0], [right, crease, 0], [right, bottom, radius], [left, bottom, radius]]);
  stage.within({ x, y }, () => {
    stage.fill(body, stage.linear(0, top, 0, bottom, [[0, "#f4b91a"], [1, "#f4b500"]]));
    stage.clippedTo(body, () => {
      const shade = roundedPolygon([[cut, crease, 0], [right, crease, 0], [right, crease + fold, 0]]);
      stage.fill(shade, stage.linear(cut, crease, right - 4, crease + fold - 4, [[0, "#de9f09"], [1, "rgba(238, 174, 6, 0)"]]));
    });
    stage.fill(roundedPolygon([[cut, top, 0], [right, crease, 0], [cut, crease, dent]]), "#fbda85");
    const { x: at, y: up, w, h, radius: corner, edge, bar } = FRAME;
    stage.card(at, up, w, h, corner, "#f1f1f1");
    stage.rect(at + edge, up + bar, w - 2 * edge, h - 2 * bar, "#f4b607");
  });
}

/** One ribbon that loops three times, in units of the disc it stands on: its outline, then what shows through its loops. */
const RIBBON =
  "M-0.064,-0.59C-0.11,-0.58 -0.12,-0.52 -0.12,-0.46C-0.12,-0.36 -0.1,-0.3 -0.073,-0.222C-0.065,-0.2 -0.068,-0.185 -0.075,-0.165" +
  "C-0.105,-0.085 -0.16,0.045 -0.188,0.111C-0.212,0.172 -0.232,0.205 -0.262,0.219C-0.34,0.255 -0.45,0.31 -0.524,0.379" +
  "C-0.552,0.4 -0.567,0.447 -0.56,0.471C-0.54,0.54 -0.446,0.545 -0.356,0.485C-0.28,0.425 -0.21,0.325 -0.163,0.245" +
  "C-0.145,0.209 -0.142,0.208 -0.077,0.188C0,0.163 0.07,0.145 0.138,0.131C0.167,0.124 0.171,0.126 0.198,0.15" +
  "C0.25,0.195 0.32,0.23 0.39,0.247C0.431,0.258 0.497,0.26 0.516,0.256C0.579,0.241 0.605,0.208 0.591,0.153" +
  "C0.582,0.111 0.525,0.079 0.446,0.071C0.4,0.066 0.33,0.067 0.276,0.076C0.181,0.087 0.178,0.087 0.163,0.068" +
  "C0.12,0.015 0.07,-0.05 0.033,-0.107C0.013,-0.134 0.01,-0.15 0.022,-0.193C0.035,-0.24 0.045,-0.285 0.052,-0.33" +
  "C0.061,-0.39 0.063,-0.45 0.057,-0.493C0.046,-0.56 -0.006,-0.602 -0.064,-0.59Z" +
  "M-0.03,-0.549C-0.002,-0.535 0.009,-0.47 -0.007,-0.408C-0.016,-0.36 -0.03,-0.266 -0.046,-0.266C-0.058,-0.266 -0.078,-0.345 -0.087,-0.414C-0.099,-0.51 -0.075,-0.571 -0.03,-0.549Z" +
  "M0.001,-0.093C0.03,-0.055 0.08,0.01 0.124,0.068C0.139,0.088 0.139,0.095 0.124,0.099C0.07,0.111 -0.01,0.13 -0.054,0.143" +
  "C-0.084,0.153 -0.099,0.155 -0.103,0.153C-0.107,0.149 -0.1,0.124 -0.087,0.098C-0.065,0.045 -0.04,-0.02 -0.024,-0.063C-0.017,-0.089 -0.007,-0.102 0.001,-0.093Z" +
  "M0.416,0.102C0.478,0.108 0.508,0.13 0.508,0.165C0.509,0.215 0.458,0.231 0.385,0.205C0.33,0.187 0.28,0.162 0.232,0.134C0.206,0.119 0.213,0.114 0.262,0.108C0.31,0.1 0.37,0.098 0.416,0.102Z" +
  "M-0.279,0.271C-0.278,0.285 -0.325,0.345 -0.375,0.407C-0.445,0.492 -0.524,0.516 -0.532,0.454C-0.535,0.43 -0.486,0.376 -0.439,0.349C-0.4,0.324 -0.36,0.302 -0.317,0.28C-0.301,0.27 -0.282,0.266 -0.279,0.271Z";

export function pdfIcon(stage: Stage, x: number, y: number, radius: number): void {
  stage.within({ x, y, scale: radius }, () => stage.fill(new Path2D(RIBBON), "#fb2220"));
}
