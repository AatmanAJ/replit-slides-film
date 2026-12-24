/** What the six slides of the "Axis" architecture deck share: their colours, type styles, header line and footer line. */
import type { PhotoName } from "../../engine/photos.ts";
import { rounded, type Paint, type PhotoOptions, type Stage, type TextStyle } from "../../engine/stage.ts";
import type { FontName } from "../../engine/type.ts";

/** Every slide is laid out on a 1280 x 720 page. */
export const PAGE = { width: 1280, height: 720 } as const;
/** The content column. */
export const LEFT = 51.2;
export const RIGHT = 1228.8;

export const AXIS = {
  ink: "#1b1f23",
  burgundy: "#70202b",
  steel: "#6b7381",
  graphite: "#4b4e56",
  bone: "#f6f2ee",
  /** Large light type. */
  slate: "#6d717a",
  /** Small type, from firm to barely there. */
  body: "#6b6b6b",
  mid: "#717171",
  soft: "#a1a1a1",
  pale: "#aeaeae",
  faint: "#c7c7c7",
  headRule: "#e3e3e3",
  footRule: "#e5e5e5",
  innerRule: "#f1f1f1",
} as const;

type Align = NonNullable<TextStyle["align"]>;
const style = (font: FontName, size: number, tracking: number, color: Paint, align: Align = "left"): TextStyle =>
  ({ font, size, tracking, color, align });

/** Spaced capitals in the typewriter face. */
export const label = (size: number, tracking: number, color: Paint = AXIS.ink, align?: Align): TextStyle =>
  style("mono700", size, tracking, color, align);
export const bold = (size: number, tracking: number, color: Paint = AXIS.ink, align?: Align): TextStyle =>
  style("inter700", size, tracking, color, align);
export const regular = (size: number, tracking: number, color: Paint = AXIS.body, align?: Align): TextStyle =>
  style("inter400", size, tracking, color, align);
export const light = (size: number, tracking: number, color: Paint = AXIS.slate, align?: Align): TextStyle =>
  style("inter300", size, tracking, color, align);
export const code = (size: number, tracking: number, color: Paint): TextStyle => style("mono400", size, tracking, color);

/** One line of type: words, left edge (or centre, or right edge, by the style's alignment), baseline, style. */
export type Row = readonly [text: string, x: number, y: number, style: TextStyle];

export const typeset = (stage: Stage, rows: readonly Row[]): void => {
  for (const [text, x, y, look] of rows) stage.text(text, x, y, look);
};

/** Words that end in a burgundy full stop. */
export function withStop(stage: Stage, words: string, x: number, y: number, look: TextStyle): void {
  const color = (index: number) => (index === words.length ? { color: AXIS.burgundy } : {});
  stage.letters(`${words}.`, x, y, look, color);
}

/** The middle dots that separate the words of a label line. */
export const dots = (stage: Stage, y: number, size: number, color: Paint, centres: readonly number[]): void => {
  for (const x of centres) stage.text("·", x, y, label(size, 0, color, "center"));
};

/** A hairline, one page unit thick. */
export const rule = (stage: Stage, y: number, color: string, from = LEFT, to = RIGHT): void =>
  stage.rect(from, y - 0.5, to - from, 1, color);
export const divider = (stage: Stage, x: number, from: number, to: number, color: string): void =>
  stage.rect(x - 0.5, from, 1, to - from, color);

/** The short burgundy stroke in front of a small heading. */
export const dash = (stage: Stage, y: number, to = 76.8, thickness = 1.4): void =>
  stage.rect(LEFT, y - thickness / 2, to - LEFT, thickness, AXIS.burgundy);

/** How a photograph is cropped, and how much brighter or darker it is shown: a gain for red, green and blue. */
export interface Print extends PhotoOptions {
  readonly gain?: readonly [red: number, green: number, blue: number];
}

const channels = (levels: readonly number[]): string => `rgb(${levels.map((level) => Math.round(level * 255)).join(", ")})`;

/** Multiplies what is already in the box by a gain per channel: a dodge brightens, a multiply darkens. */
function develop(stage: Stage, x: number, y: number, w: number, h: number, gain: NonNullable<Print["gain"]>): void {
  const { ctx } = stage;
  ctx.save();
  ctx.globalCompositeOperation = "color-dodge";
  stage.rect(x, y, w, h, channels(gain.map((g) => Math.max(0, 1 - 1 / g))));
  ctx.globalCompositeOperation = "multiply";
  stage.rect(x, y, w, h, channels(gain.map((g) => Math.min(1, g))));
  ctx.restore();
}

/** A photograph cut to the given shape. */
export function print(stage: Stage, shape: Path2D, name: PhotoName, x: number, y: number, w: number, h: number, { gain, ...crop }: Print = {}): void {
  stage.clippedTo(shape, () => {
    stage.photo(name, x, y, w, h, crop);
    if (gain) develop(stage, x, y, w, h, gain);
  });
}

/** A photograph with small round corners and a thin dark line just inside its edge. */
export function picture(stage: Stage, name: PhotoName, x: number, y: number, w: number, h: number, look?: Print): void {
  print(stage, rounded(x, y, w, h, 3), name, x, y, w, h, look);
  stage.frame(x + 0.5, y + 0.5, w - 1, h - 1, 2.5, 1, "rgba(26, 29, 34, 0.55)");
}

/** A pill with a word in it, on a photograph. */
export const chip = (stage: Stage, x: number, y: number, w: number, h: number, color: string, alpha = 1): void =>
  stage.card(x, y, w, h, h / 2, color, alpha);

/** Where the header's words sit; it varies by a unit or two from slide to slide. */
export interface Masthead {
  readonly markX: number;
  readonly markY: number;
  readonly nameX: number;
  readonly fieldX: number;
  readonly field: TextStyle;
  readonly baseline: number;
}

const HEAD_RULE_Y = 63.4;
export const FOOT_RULE_Y = 674.1;

/** The outline "A", the studio's name and its field, over the rule. The right half of the line belongs to each slide. */
export function masthead(stage: Stage, { markX, markY, nameX, fieldX, field, baseline }: Masthead): void {
  const mark = new Path2D();
  mark.moveTo(markX, markY + 14);
  mark.lineTo(markX + 6.6, markY);
  mark.lineTo(markX + 13.2, markY + 14);
  mark.moveTo(markX + 2.4, markY + 9);
  mark.lineTo(markX + 10.8, markY + 9);
  stage.stroke(mark, 1.1, AXIS.ink);
  typeset(stage, [
    ["AXIS", nameX, baseline + 0.4, bold(13, 0.244)],
    ["/", (nameX + 41 + fieldX) / 2, baseline, label(10.2, 0, AXIS.faint, "center")],
    ["ARCHITECTURE", fieldX, baseline, field],
  ]);
  rule(stage, HEAD_RULE_Y, AXIS.headRule);
}
