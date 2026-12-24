import { withAlpha } from "../../engine/color.ts";
import { rounded, type Stage, type Stop, type TextStyle } from "../../engine/stage.ts";
import { type Line, typeset } from "./typeset.ts";

/** Every phone is drawn from its own top left corner at the size of the one in the middle. */
export const PHONE = { width: 253.2, height: 548, radius: 43.5 };

const INK = "#0b1119";
const NAVY = "#0c2337";
const GREY = "#788089";
const SLATE = "#454c58";
const MIST = "#f3f8fc";

const inter = (weight: 400 | 500 | 600 | 700) => (size: number, tracking: number, color: string): TextStyle =>
  ({ font: `inter${weight}`, size, tracking, color });
const [body, medium, semi, bold] = [inter(400), inter(500), inter(600), inter(700)];
const roman = (size: number, tracking = 0, color = INK): TextStyle => ({ font: "frauncesText500", size, tracking, color });
const italic = (size: number, tracking = 0, color = INK): TextStyle => ({ font: "frauncesTextItalic500", size, tracking, color });

/** The metal around the screen catches light at the top left and a little at the bottom right. */
const BEZEL: readonly Stop[] = [
  [0, "#3c424a"], [0.1, "#282e36"], [0.2, "#191f27"], [0.3, "#131921"], [0.4, "#0f151c"], [0.75, "#0b141d"], [0.87, "#1c242d"], [1, "#242d32"],
];

/** The soft shadow a phone throws: a tight one and a wide one. Offset down, blur, opacity. */
const SHADOWS = [{ dy: 12, blur: 9, alpha: 0.3 }, { dy: 28, blur: 28, alpha: 0.26 }] as const;

interface StatusBar {
  /** The clock: left edge, baseline and size. */
  readonly clock: readonly [x: number, y: number, size: number];
  readonly island: readonly [x: number, y: number, w: number, h: number];
  /** Signal, wireless and battery sit on this line; the first dot, the step to the next, their radius. */
  readonly middle: number;
  readonly dots: readonly [x: number, step: number, radius: number];
  readonly wedge: number;
  readonly battery: readonly [x: number, w: number, h: number];
}

function phone(stage: Stage, bezel: number, screen: (stage: Stage) => void): void {
  const { width, height, radius } = PHONE;
  for (const { dy, blur, alpha } of SHADOWS) {
    stage.blurred(blur, (layer) => layer.card(0, dy, width, height, radius, NAVY, alpha));
  }
  stage.card(0, 0, width, height, radius, stage.linear(-43.9, 30.8, 297.1, 517.2, BEZEL));
  stage.clipped(bezel, bezel, width - 2 * bezel, height - 2 * bezel, radius - bezel, () => screen(stage));
}

function statusBar(stage: Stage, bar: StatusBar, color: string): void {
  const { clock: [x, y, size], island: [left, top, w, h], middle, dots: [first, step, radius], wedge, battery } = bar;
  stage.text("9:41", x, y, semi(size, -0.01, color));
  for (let i = 0; i < 3; i++) stage.disc(first + i * step, middle, radius, color);
  const half = new Path2D();
  half.arc(wedge, middle, radius * 0.9, -Math.PI / 2, Math.PI / 2);
  stage.fill(half, color);
  const [bx, bw, bh] = battery;
  stage.frame(bx, middle - bh / 2, bw, bh, bh / 2.4, 0.8, color, 0.7);
  stage.card(bx + 1.3, middle - bh / 2 + 1.3, bw * 0.66, bh - 2.6, 1.2, color);
  stage.card(left, top, w, h, h / 2, "#070a0f");
}

/** A white card with a barely visible shadow. */
function tile(stage: Stage, x: number, y: number, w: number, h: number, radius: number): void {
  stage.card(x, y + 1.6, w, h, radius, NAVY, 0.025);
  stage.card(x - 0.8, y, w + 1.6, h + 3.4, radius + 1, NAVY, 0.012);
  stage.card(x, y, w, h, radius, "#feffff");
}

// ---------------------------------------------------------------- "Find your quiet trail."

interface Ridge {
  readonly outline: string;
  /** Colours down the slope, by height on the screen. */
  readonly slope: readonly (readonly [y: number, color: string])[];
}

/** Misty mountains, the far ones first. */
const RIDGES: readonly Ridge[] = [
  {
    outline: "M10 68.7L26.7 67.3L56.7 71.3L86.7 68.7L103.3 64.3L123.3 62.7L150 67.3L176.7 66.3L186.7 63.3L203.3 70L243.3 73.3L243.3 90L10 90Z",
    slope: [[62.67, "#cad6dc"], [77.33, "#d6dce1"], [90, "#dddfe3"]],
  },
  {
    outline: "M56.7 118.3L68.3 112.7L83.3 105L96.7 97.7L106.7 96L113.3 95.7L123.3 98.7L140 102.7L150 105L163.3 112L176.7 116.7L193.3 121L210 124L223.3 128.3L243.3 132.7L243.3 203.3L56.7 203.3Z",
    slope: [[96.67, "#a3bcd1"], [120, "#aec3d5"], [133.33, "#b9cad6"], [170, "#ccd7de"]],
  },
  {
    outline: "M10 102.3L20 104L33.3 107.7L46.7 110.7L58.3 112L70 118.7L83.3 127.3L96.7 137.3L110 146.7L123.3 155L136.7 163.3L150 168.3L160 169L170 165.7L181.7 164.7L196.7 167.3L216.7 173.3L243.3 180L243.3 310L10 310Z",
    slope: [
      [103.33, "#6a95b4"], [133.33, "#759ebb"], [160, "#86a8c1"], [186.67, "#9cb6c8"], [213.33, "#a3bbca"], [240, "#afc2cc"], [273.33, "#b9c5ce"],
    ],
  },
  {
    outline: "M10 203.3L23.3 202.3L36.7 203.3L51.7 206.7L63.3 213.3L76.7 219.3L90 224L103.3 230L116.7 236.7L130 245L143.3 252.3L156.7 260.7L170 265L183.3 270L196.7 277.3L210 283.3L223.3 286.3L243.3 286.7L243.3 423.3L10 423.3Z",
    slope: [
      [203.33, "#5c87a6"], [243.33, "#668fac"], [280, "#7f9db4"], [306.67, "#88a2b7"], [333.33, "#8098a9"], [360, "#7a8f9f"], [390, "#708192"],
    ],
  },
  {
    outline: "M10 323.3L23.3 320.7L40 320L56.7 322.7L73.3 330L86.7 336.7L100 344L113.3 351L126.7 356.7L140 363.3L150 371.7L163.3 378.3L176.7 385L190 390L210 391.7L223.3 394L243.3 399.3L243.3 543.3L10 543.3Z",
    slope: [
      [323.33, "#2b4f6b"], [373.33, "#2a4c66"], [413.33, "#28465e"], [453.33, "#233d52"], [493.33, "#1b3548"], [536.67, "#142a3e"],
    ],
  },
];
const SKY: readonly (readonly [y: number, color: string])[] = [
  [10, "#c0d4dd"], [33.33, "#c4d6dd"], [53.33, "#d2dde3"], [73.33, "#d8dde1"], [106.67, "#e0e2e4"], [130, "#dde2e3"],
];

/** A gradient that runs down the screen, its stops given as heights. */
function downward(stage: Stage, stops: readonly (readonly [y: number, color: string])[]): CanvasGradient {
  const [top, bottom] = [stops[0][0], stops[stops.length - 1][0]];
  return stage.linear(0, top, 0, bottom, stops.map(([y, color]) => [(y - top) / (bottom - top), color]));
}

const PALE = "#dcebf7";
const TRAIL_LINES: readonly Line[] = [
  ["GROVE", 102.67, 287.83, semi(13.4, 0.3, "#f6fdff")],
  ["Find your", 27.13, 330.73, roman(29.4, -0.0178, "#ffffff")],
  ["quiet", 162.03, 330.8, italic(28.97, -0.0206, "#ffffff")],
  ["trail.", 95, 361.5, roman(29.32, -0.014, "#ffffff")],
  ["A pocket companion for slower", 27.27, 389.97, body(13.47, -0.0025, PALE)],
  ["walks", 108.63, 409, body(13.27, 0.002, PALE)],
  ["and longer breaths.", 64.57, 428.13, body(13.33, 0.003, PALE)],
];
const SIDE_BEZEL = 9.75;

export function trailPhone(stage: Stage): void {
  phone(stage, SIDE_BEZEL, () => {
    stage.rect(0, 0, PHONE.width, 140, downward(stage, SKY));
    for (const { outline, slope } of RIDGES) stage.fill(new Path2D(outline), downward(stage, slope));
    statusBar(stage, {
      clock: [21.83, 31.47, 14.67], island: [96.33, 18, 60.67, 17], middle: 26,
      dots: [158.67, 10.33, 4.83], wedge: 193.17, battery: [205, 25.33, 8.33],
    }, "#f4fdff");
    stage.disc(89.67, 283.67, 5.67, "#ddeaf0");
    typeset(stage, TRAIL_LINES);
    stage.card(75.33, 454, 102.67, 47.33, 23.67, "#fdffff");
    stage.text("Begin", 105.73, 483.07, semi(15.02, 0.0062, INK));
  });
}

// ---------------------------------------------------------------- "Good morning, Sam."

const MORNING_LINES: readonly Line[] = [
  ["TUESDAY · 7:14", 22.73, 49.3, semi(10.27, 0.222, GREY)],
  ["Good morning,", 22.63, 74.03, roman(19.84, -0.0105)],
  ["Sam.", 22.67, 95.93, italic(19.45, -0.0101)],
  ["Light mist · 14", 69.6, 137.2, semi(11.07, 0.0127, INK)],
  ["Soft wind, dry trails", 69.67, 153.23, body(9.33, 0.0071, GREY)],
  ["TODAY'S WALKS", 22.67, 194.53, bold(9.7, 0.2912, SLATE)],
  ["3", 221.27, 194.77, semi(10.13, 0, GREY)],
];
const TABS = [["Walks", 33.1], ["Map", 94.2], ["Field", 146.2], ["You", 201.1]] as const;

interface Walk {
  /** Top of the card. */
  readonly top: number;
  readonly name: string;
  readonly facts: readonly (readonly [text: string, x: number])[];
  readonly sky: readonly Stop[];
  /** Hills in front of the sky, as sheets of mist. */
  readonly hills: readonly (readonly [outline: string, alpha: number])[];
}
const WALK = { x: 23.67, w: 205.67, picture: 49, h: 103.17, radius: 11.33 };
const WALKS: readonly Walk[] = [
  {
    top: 208,
    name: "Cedar Loop",
    facts: [["4.2 mi", 33.83], ["+312 ft", 84.8], ["1h 28m", 138.77]],
    sky: [[0, "#486381"], [0.5, "#a5c0d3"], [0.75, "#cddeea"], [1, "#e4edf4"]],
    hills: [
      ["M23.7 243.7C36.7 237.3 50 231.3 65 231.3C80 231.3 90 237.3 105 237.3C130 237.3 140 221.7 161.7 221.7C180 221.7 186.7 233.7 203.3 233.7C216.7 233.7 223.3 233.3 229.3 233L229.3 257.7L23.7 257.7Z", 0.24],
      ["M23.7 249C33.3 246 46.7 242.7 60 243.3C76.7 244.7 90 246 103.3 245.7C130 244.3 146.7 238.3 170 238C190 238 210 237.3 229.3 236.7L229.3 257.7L23.7 257.7Z", 0.32],
    ],
  },
  {
    top: 322,
    name: "Mist Falls Ridge",
    facts: [["2.1 mi", 33.67], ["+184 ft", 82], ["54m", 136.47]],
    sky: [[0, "#122740"], [0.3, "#2c4762"], [0.47, "#3b607a"], [0.61, "#597790"], [0.76, "#7995ac"], [1, "#a3bbca"]],
    hills: [["M23.7 352L61.7 335.5L93 344.5L130.3 332L168.3 341.7L201.7 329L229.3 337.3L229.3 371.7L23.7 371.7Z", 0.27]],
  },
];

function walkCard(stage: Stage, { top, name, facts, sky, hills }: Walk): void {
  const { x, w, picture, h, radius } = WALK;
  tile(stage, x, top, w, h, radius);
  stage.clippedTo(rounded(x, top, w, picture, [radius, radius, 0, 0]), () => {
    const diagonal = (w + picture) / 2;
    stage.rect(x, top, w, picture, stage.linear(x, top, x + diagonal, top + diagonal, sky));
    for (const [outline, alpha] of hills) stage.fill(new Path2D(outline), "#ffffff", alpha);
  });
  stage.text(name, x + 10.17, top + 72.67, roman(15, 0.0045, "#0e151c"));
  for (const [fact, left] of facts) stage.text(fact, left, top + 89.67, medium(9.6, 0.012, GREY));
}

export function morningPhone(stage: Stage): void {
  phone(stage, 8.35, () => {
    stage.rect(0, 0, PHONE.width, PHONE.height, stage.linear(0, 0, 0, PHONE.height, [
      [0, "#f2f6fd"], [0.12, "#f4f9fc"], [0.35, "#f4f9fa"], [0.65, "#f7f7f7"], [0.8, "#faf9f7"], [1, "#fdfdfd"],
    ]));
    statusBar(stage, {
      clock: [19.87, 26.67, 13.23], island: [95.67, 15.33, 61.67, 14.83], middle: 21.83,
      dots: [170, 9.53, 4.1], wedge: 200.17, battery: [211, 21.67, 6.33],
    }, INK);
    stage.disc(214, 71, 15.67, NAVY, 0.05);
    stage.disc(214.1, 69, 15.5, stage.linear(198.67, 53.33, 229.67, 84.67, [[0, "#bacbd9"], [1, "#496a85"]]));
    tile(stage, 23.67, 115, 205.67, 51, 11.33);
    stage.disc(48.83, 140.83, 12.83, stage.linear(0, 128, 0, 153.67, [[0, "#c6d9e7"], [1, "#e0ebef"]]));
    stage.ring(147.17, 131.67, 1.8, 1, INK);
    stage.stroke(new Path2D("M207.5 139.2L212 134.5L216.5 139.2"), 1.67, "#474f59");
    typeset(stage, MORNING_LINES);
    for (const walk of WALKS) walkCard(stage, walk);
    tile(stage, 23.67, 496.33, 205.67, 30.33, 11);
    for (const [i, [label, x]] of TABS.entries()) {
      stage.text(label, x, 514.37, i === 0 ? bold(9.5, 0.052, "#181c24") : semi(9.57, 0.05, "#8b95a2"));
    }
  });
}

// ---------------------------------------------------------------- "Lake Selway"

/** What lies over the photograph: a clear blue morning that turns to mist at the bottom, where the title stands. */
const MORNING_LIGHT: readonly Stop[] = [
  [0, withAlpha("#718091", 0.4)], [0.11, withAlpha("#94a7ba", 0.4)], [0.18, withAlpha("#dbe8ef", 0.5)], [0.25, withAlpha("#d8f1ff", 0.5)],
  [0.32, withAlpha("#6fbcf6", 0.55)], [0.39, withAlpha("#0f7fc5", 0.6)], [0.46, withAlpha("#459fd9", 0.6)], [0.54, withAlpha("#c5f1ff", 0.5)],
  [0.61, withAlpha("#cbf1ff", 0.55)], [0.68, withAlpha("#b1dcfb", 0.6)], [0.75, withAlpha("#cce5fd", 0.7)], [0.82, withAlpha("#e1f3ff", 0.8)],
  [0.89, withAlpha("#e8f0f7", 0.88)], [1, MIST],
];

const LAKE_LINES: readonly Line[] = [
  ["COASTAL · EASY", 24.03, 201.5, semi(11.47, 0.306, SLATE)],
  ["Lake", 24.33, 233.63, roman(24.89)],
  ["Selway", 86.23, 233.7, italic(25.2, -0.02)],
  ["ELEVATION", 23.97, 346.5, bold(10.5, 0.267, SLATE)],
  ["0 / 3.6 MI", 153.07, 346.47, semi(10.27, 0.285, GREY)],
];
/** The three figures: value and its left edge, unit and its left edge. */
const FACTS = [
  ["3.6", 49.6, "MILES", 43.2],
  ["212", 109.67, "FT", 117.6],
  ["1:14", 172.17, "HRS", 175.93],
] as const;
const ELEVATION = "M24.7 399.3C31.7 394.3 45 390 56.7 390C68.3 390 75 392.7 85 392.7C103.3 392 113.3 375 138.3 375C156.7 375 166.7 381 186.7 381C200 381 206.7 374 214 373.7C218.3 373.7 223.3 375.7 228.7 376.7";

export function lakePhone(stage: Stage): void {
  phone(stage, SIDE_BEZEL, () => {
    stage.rect(0, 0, PHONE.width, PHONE.height, MIST);
    const [top, bottom] = [8.67, 223.33];
    stage.photo("lake", SIDE_BEZEL, top, PHONE.width - 2 * SIDE_BEZEL, bottom - top, { focus: [0.5, 0.42] });
    stage.rect(0, top, PHONE.width, bottom + 1 - top, stage.linear(0, top, 0, bottom, MORNING_LIGHT));
    statusBar(stage, {
      clock: [21.83, 31.47, 14.67], island: [96.33, 18, 60.67, 17], middle: 26,
      dots: [158.67, 10.33, 4.83], wedge: 193.17, battery: [205, 25.33, 8.33],
    }, "#f4fdff");
    stage.disc(38.67, 58, 17, "#f6fafc");
    stage.stroke(new Path2D("M40 54.5L37 58L40 61.5"), 1.83, INK);
    typeset(stage, LAKE_LINES);
    tile(stage, 24.67, 256, 204, 64, 11.33);
    for (const [value, x, unit, unitX] of FACTS) {
      stage.text(value, x, 285.17, roman(19.6, 0.005, "#0a0e14"));
      stage.text(unit, unitX, 302.87, semi(10.2, 0.198, GREY));
    }
    for (const x of [95, 157.67]) stage.rect(x, 270, 0.7, 36, NAVY, 0.05);
    const slope = new Path2D(ELEVATION);
    const under = new Path2D(`${ELEVATION}L${228.67} ${423.33}L${24.67} ${423.33}Z`);
    stage.fill(under, stage.linear(0, 373.67, 0, 420, [[0, withAlpha("#617488", 0.32)], [1, withAlpha("#617488", 0)]]));
    stage.stroke(slope, 0.87, "#343e47");
    stage.card(24.33, 427.33, 204.67, 45, 22.5, NAVY);
    stage.text("Begin walk", 88.47, 454.6, semi(13.57, 0.034, "#ffffff"));
  });
}
