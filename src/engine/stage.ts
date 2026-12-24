import { clamp } from "./ease.ts";
import { photo, type PhotoName } from "./photos.ts";
import { layout, type FontName } from "./type.ts";

export const WIDTH = 1920;
export const HEIGHT = 1080;

export type Paint = string | CanvasGradient;
export type Point = readonly [x: number, y: number];
export type Stop = readonly [offset: number, color: string];

export interface TextStyle {
  readonly font: FontName;
  readonly size: number;
  readonly color: Paint;
  /** Extra space per glyph, in em. */
  readonly tracking?: number;
  readonly align?: "left" | "center" | "right";
}

/** How one letter differs from the rest of its line. */
export interface LetterLook {
  readonly color?: Paint;
  readonly alpha?: number;
  readonly dx?: number;
  readonly dy?: number;
}

/** Where a drawing's own origin lands, and how large it is drawn there. */
export interface Placement {
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  /** Clockwise, in degrees. */
  readonly rotate?: number;
}

/** Makes an empty drawing surface of the given pixel size. Node and the browser each bring their own. */
export type LayerFactory = (width: number, height: number) => CanvasRenderingContext2D;

const DEGREES = Math.PI / 180;

/** A thin layer over Canvas 2D: shapes, type and photographs in film pixels, plus groups that fade, blur or mask as one. */
export class Stage {
  readonly ctx: CanvasRenderingContext2D;
  readonly #makeLayer: LayerFactory;
  /** Scratch surfaces, one per nesting depth, kept between frames and always cleared before use. */
  readonly #layers: Stage[];
  readonly #depth: number;

  constructor(ctx: CanvasRenderingContext2D, makeLayer: LayerFactory, layers: Stage[] = [], depth = 0) {
    this.ctx = ctx;
    this.#makeLayer = makeLayer;
    this.#layers = layers;
    this.#depth = depth;
  }

  background(color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  /** Runs `draw` in a moved, scaled and turned coordinate system. */
  within({ x, y, scale = 1, rotate = 0 }: Placement, draw: () => void): void {
    this.ctx.save();
    this.ctx.translate(x, y);
    if (rotate) this.ctx.rotate(rotate * DEGREES);
    this.ctx.scale(scale, scale);
    draw();
    this.ctx.restore();
  }

  /** Everything `draw` paints is cut to a rounded rectangle. */
  clipped(x: number, y: number, w: number, h: number, radius: number, draw: () => void): void {
    this.clippedTo(rounded(x, y, w, h, radius), draw);
  }

  clippedTo(shape: Path2D, draw: () => void): void {
    this.ctx.save();
    this.ctx.clip(shape);
    draw();
    this.ctx.restore();
  }

  /** Draws a group and lays it down as one picture at `alpha`, so overlapping parts do not show through each other. */
  faded(alpha: number, draw: (stage: Stage) => void): void {
    if (alpha <= 0) return;
    if (alpha >= 1) draw(this);
    else this.layer(draw, (ctx) => (ctx.globalAlpha *= clamp(alpha)));
  }

  /** Draws a group out of focus. `radius` is the blur's standard deviation, in the current units. */
  blurred(radius: number, draw: (stage: Stage) => void): void {
    const pixels = radius * this.#pixelScale();
    if (pixels < 0.05) draw(this);
    else this.layer(draw, (ctx) => (ctx.filter = `blur(${pixels}px)`));
  }

  /** Draws a group, then keeps only what `mask` covers (by its opacity). */
  masked(draw: (stage: Stage) => void, mask: (stage: Stage) => void): void {
    this.layer(
      (layer) => {
        draw(layer);
        layer.ctx.globalCompositeOperation = "destination-in";
        layer.layer(mask);
        layer.ctx.globalCompositeOperation = "source-over";
      },
    );
  }

  /** Draws a group on its own transparent surface and composites it here, after `setUp` has prepared the context. */
  layer(draw: (stage: Stage) => void, setUp?: (ctx: CanvasRenderingContext2D) => void): void {
    const { ctx } = this;
    const { width, height } = ctx.canvas;
    const layer = (this.#layers[this.#depth] ??= new Stage(
      this.#makeLayer(width, height), this.#makeLayer, this.#layers, this.#depth + 1,
    ));
    layer.ctx.save();
    layer.ctx.setTransform(1, 0, 0, 1, 0, 0);
    layer.ctx.clearRect(0, 0, width, height);
    layer.ctx.setTransform(ctx.getTransform());
    draw(layer);
    layer.ctx.restore();
    ctx.save();
    setUp?.(ctx);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(layer.ctx.canvas, 0, 0);
    ctx.restore();
  }

  rect(x: number, y: number, w: number, h: number, color: Paint, alpha = 1): void {
    this.#withAlpha(alpha, () => {
      this.ctx.fillStyle = color;
      this.ctx.fillRect(x, y, w, h);
    });
  }

  /** A rectangle with round corners: one radius, or four from the top left clockwise. */
  card(x: number, y: number, w: number, h: number, radius: Radii, color: Paint, alpha = 1): void {
    this.fill(rounded(x, y, w, h, radius), color, alpha);
  }

  /** The outline of a rounded rectangle; the line is centred on the edge. */
  frame(x: number, y: number, w: number, h: number, radius: Radii, thickness: number, color: Paint, alpha = 1): void {
    this.stroke(rounded(x, y, w, h, radius), thickness, color, alpha);
  }

  line(x1: number, y1: number, x2: number, y2: number, thickness: number, color: Paint, alpha = 1): void {
    const path = new Path2D();
    path.moveTo(x1, y1);
    path.lineTo(x2, y2);
    this.stroke(path, thickness, color, alpha);
  }

  disc(x: number, y: number, radius: number, color: Paint, alpha = 1): void {
    this.fill(circle(x, y, radius), color, alpha);
  }

  ring(x: number, y: number, radius: number, thickness: number, color: Paint, alpha = 1): void {
    this.stroke(circle(x, y, radius), thickness, color, alpha);
  }

  fill(path: Path2D, color: Paint, alpha = 1): void {
    this.#withAlpha(alpha, () => {
      this.ctx.fillStyle = color;
      this.ctx.fill(path);
    });
  }

  stroke(path: Path2D, thickness: number, color: Paint, alpha = 1): void {
    this.#withAlpha(alpha, () => {
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = thickness;
      this.ctx.stroke(path);
    });
  }

  /** A line whose ends and corners are round. */
  roundStroke(path: Path2D, thickness: number, color: Paint, alpha = 1): void {
    this.ctx.save();
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";
    this.stroke(path, thickness, color, alpha);
    this.ctx.restore();
  }

  /** Straight round-ended lines from point to point. */
  polyline(points: readonly Point[], thickness: number, color: Paint, alpha = 1): void {
    const path = new Path2D();
    for (const [x, y] of points) path.lineTo(x, y);
    this.roundStroke(path, thickness, color, alpha);
  }

  /** One line of type with its baseline at `y`. Returns its width. */
  text(text: string, x: number, y: number, style: TextStyle, alpha = 1): number {
    const { font, size, color, tracking = 0, align = "left" } = style;
    const line = layout(font, text, tracking);
    const width = line.width * size;
    const left = align === "left" ? x : align === "center" ? x - width / 2 : x - width;
    this.#withAlpha(alpha, () => {
      // The fill is set in the caller's units, so a gradient can be given in the same coordinates as the text.
      this.ctx.fillStyle = color;
      const placed = new Path2D();
      placed.addPath(line.path, { a: size, b: 0, c: 0, d: size, e: left, f: y });
      this.ctx.fill(placed);
    });
    return width;
  }

  /** One line of type, letter by letter: `look` gives each letter its own colour, opacity and offset. */
  letters(text: string, x: number, y: number, style: TextStyle, look: (index: number, char: string) => LetterLook): number {
    const { font, size, color, tracking = 0, align = "left" } = style;
    const { pens, width } = layout(font, text, tracking);
    const left = x - (align === "left" ? 0 : align === "center" ? width / 2 : width) * size;
    for (const [index, char] of [...text].entries()) {
      const { color: own = color, alpha = 1, dx = 0, dy = 0 } = look(index, char);
      if (char !== " " && alpha > 0) this.text(char, left + pens[index] * size + dx, y + dy, { font, size, color: own }, alpha);
    }
    return width * size;
  }

  /** A photograph scaled to cover a box, cut to its corners. `focus` picks what stays in view, 0..1 on each axis. */
  photo(name: PhotoName, x: number, y: number, w: number, h: number, options: PhotoOptions = {}): void {
    const { radius = 0, focus = [0.5, 0.5], zoom = 1 } = options;
    const image = photo(name);
    const cover = Math.max(w / image.width, h / image.height) * zoom;
    const [sw, sh] = [w / cover, h / cover];
    const place = () => {
      this.ctx.imageSmoothingEnabled = true;
      // "medium" averages the pixels a shrunken picture leaves out; "high" is the sharper way to enlarge one.
      this.ctx.imageSmoothingQuality = cover * this.#pixelScale() < 0.8 ? "medium" : "high";
      this.ctx.drawImage(
        image as CanvasImageSource, (image.width - sw) * focus[0], (image.height - sh) * focus[1], sw, sh, x, y, w, h,
      );
    };
    if (radius) this.clipped(x, y, w, h, radius, place);
    else place();
  }

  /** A gradient between two points. */
  linear(x1: number, y1: number, x2: number, y2: number, stops: readonly Stop[]): CanvasGradient {
    return withStops(this.ctx.createLinearGradient(x1, y1, x2, y2), stops);
  }

  /** A gradient from the centre of a circle to its edge. */
  radial(x: number, y: number, radius: number, stops: readonly Stop[]): CanvasGradient {
    return withStops(this.ctx.createRadialGradient(x, y, 0, x, y, radius), stops);
  }

  #withAlpha(alpha: number, draw: () => void): void {
    if (alpha <= 0) return;
    const before = this.ctx.globalAlpha;
    this.ctx.globalAlpha = before * clamp(alpha);
    draw();
    this.ctx.globalAlpha = before;
  }

  /** Surface pixels per unit in the current coordinate system. */
  #pixelScale(): number {
    const { a, b } = this.ctx.getTransform();
    return Math.hypot(a, b);
  }
}

export interface PhotoOptions {
  readonly radius?: number;
  readonly focus?: readonly [x: number, y: number];
  /** Magnification beyond the smallest size that covers the box. */
  readonly zoom?: number;
}

export type Radii = number | readonly [topLeft: number, topRight: number, bottomRight: number, bottomLeft: number];

export function rounded(x: number, y: number, w: number, h: number, radius: Radii): Path2D {
  const path = new Path2D();
  path.roundRect(x, y, w, h, typeof radius === "number" ? radius : [...radius]);
  return path;
}

function circle(x: number, y: number, radius: number): Path2D {
  const path = new Path2D();
  path.arc(x, y, Math.max(0, radius), 0, Math.PI * 2);
  return path;
}

function withStops(gradient: CanvasGradient, stops: readonly Stop[]): CanvasGradient {
  for (const [offset, color] of stops) gradient.addColorStop(clamp(offset), color);
  return gradient;
}
