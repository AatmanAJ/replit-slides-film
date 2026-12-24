/** Fonts and lines of type. A line is laid out once, kerned, and kept as one path in em units. */
import opentype from "opentype.js";
import { FONT_FILES, type FontName } from "./fonts.ts";

export { FONT_FILES, type FontName };

/** A laid-out line: one path at a font size of 1, baseline at y = 0, plus the pen position before every character. */
export interface Line {
  readonly path: Path2D;
  /** Pen position before each character, and after the last, in em. */
  readonly pens: readonly number[];
  readonly width: number;
}

const fonts = new Map<FontName, opentype.Font>();
const lines = new Map<string, Line>();

export function registerFont(name: FontName, file: ArrayBuffer): void {
  fonts.set(name, opentype.parse(file));
}

function trace(path: Path2D, glyph: opentype.Glyph, x: number): void {
  for (const c of glyph.getPath(x, 0, 1).commands) {
    switch (c.type) {
      case "M": path.moveTo(c.x, c.y); break;
      case "L": path.lineTo(c.x, c.y); break;
      case "Q": path.quadraticCurveTo(c.x1, c.y1, c.x, c.y); break;
      case "C": path.bezierCurveTo(c.x1, c.y1, c.x2, c.y2, c.x, c.y); break;
      default: path.closePath();
    }
  }
}

/** Lays out one line. `tracking` is extra space per glyph, in em. */
export function layout(font: FontName, text: string, tracking = 0): Line {
  const key = `${font}|${tracking}|${text}`;
  const cached = lines.get(key);
  if (cached) return cached;
  const face = fonts.get(font);
  if (!face) throw new Error(`font "${font}" is not registered`);
  const path = new Path2D();
  const pens: number[] = [];
  let pen = 0;
  let before: opentype.Glyph | undefined;
  for (const char of text) {
    const glyph = face.charToGlyph(char);
    if (glyph.index === 0) throw new Error(`font "${font}" has no "${char}"`);
    if (before) pen += tracking + face.getKerningValue(before, glyph) / face.unitsPerEm;
    pens.push(pen);
    trace(path, glyph, pen);
    pen += (glyph.advanceWidth ?? 0) / face.unitsPerEm;
    before = glyph;
  }
  pens.push(pen);
  const line: Line = { path, pens, width: pen };
  lines.set(key, line);
  return line;
}

/** Width of a line in units of its font size. */
export const measure = (font: FontName, text: string, tracking = 0): number => layout(font, text, tracking).width;
