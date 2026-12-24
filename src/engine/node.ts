/** Node-only plumbing: a Skia-backed canvas, and fonts and photographs from disk. */
import { readFileSync } from "node:fs";
import { createCanvas, loadImage, Path2D as SkiaPath, type Canvas } from "@napi-rs/canvas";
import { PHOTOS, registerPhoto } from "./photos.ts";
import { HEIGHT, Stage, WIDTH } from "./stage.ts";
import { FONT_FILES, registerFont, type FontName } from "./type.ts";

const asset = (path: string): URL => new URL(`../../assets/${path}`, import.meta.url);

/** Must run once before anything is drawn. */
export async function loadAssets(): Promise<void> {
  globalThis.Path2D = SkiaPath as unknown as typeof Path2D;
  for (const [name, file] of Object.entries(FONT_FILES)) {
    const bytes = readFileSync(asset(`fonts/${file}`));
    registerFont(name as FontName, bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) as ArrayBuffer);
  }
  await Promise.all(PHOTOS.map(async (name) => registerPhoto(name, await loadImage(readFileSync(asset(`photos/${name}.jpg`))))));
}

/** A stage in film coordinates (1920x1080), rasterised at `scale`. */
export function openStage(scale = 1): { canvas: Canvas; stage: Stage } {
  const canvas = createCanvas(Math.round(WIDTH * scale), Math.round(HEIGHT * scale));
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  const makeLayer = (width: number, height: number) =>
    createCanvas(width, height).getContext("2d") as unknown as CanvasRenderingContext2D;
  return { canvas, stage: new Stage(ctx as unknown as CanvasRenderingContext2D, makeLayer) };
}
