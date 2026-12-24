import { clamp } from "../../engine/ease.ts";
import type { Stage, Stop } from "../../engine/stage.ts";

/** A coarse picture: colours (hex, one word each) at the crossings of some columns and rows. */
export interface Grid {
  readonly x: readonly number[];
  readonly y: readonly number[];
  readonly rows: readonly string[];
}

const parse = (row: string): number[][] => row.split(" ").map((c) => [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)));

/** Height of the strips a grid is painted in. */
const STRIP = 8;

/** Fills a rectangle with the smooth colours of a grid. */
export function paintGrid(stage: Stage, grid: Grid, x: number, y: number, w: number, h: number): void {
  const rows = grid.rows.map(parse);
  for (let top = y; top < y + h; top += STRIP) {
    const middle = clamp(top + STRIP / 2, grid.y[0], grid.y[grid.y.length - 1]);
    const below = Math.max(1, grid.y.findIndex((v) => v >= middle));
    const t = (middle - grid.y[below - 1]) / (grid.y[below] - grid.y[below - 1]);
    const stops = grid.x.map((at, i): Stop => {
      const mixed = rows[below - 1][i].map((v, k) => Math.round(v + (rows[below][i][k] - v) * t));
      return [(at - x) / w, `rgb(${mixed.join(" ")})`];
    });
    // The strips overlap by a unit so that no seam shows between them.
    stage.rect(x, top, w, Math.min(STRIP + 1, y + h - top), stage.linear(x, 0, x + w, 0, stops));
  }
}
