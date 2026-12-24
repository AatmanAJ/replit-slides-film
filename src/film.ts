/** The running order. A film frame is a pure function of its number: scene lookup, then paint. */
import type { Stage } from "./engine/stage.ts";

/** NTSC video rate, as the exact fraction players and encoders use. */
export const FRAME_RATE = "30000/1001";
export const FPS = 30000 / 1001;
export const FRAMES = 2418;

export interface SceneModule {
  /** Paints one frame. `frame` is the absolute film frame and the only input. */
  readonly draw: (stage: Stage, frame: number) => void;
}

export interface Scene {
  readonly name: string;
  /** First frame, and the frame after the last. */
  readonly from: number;
  readonly to: number;
  readonly load: () => Promise<SceneModule>;
}

export const SCENES: readonly Scene[] = [
  { name: "decks", from: 0, to: 137, load: () => import("./scenes/decks.ts") },
  { name: "introducing", from: 137, to: 226, load: () => import("./scenes/introducing.ts") },
  { name: "logo", from: 226, to: 337, load: () => import("./scenes/logo.ts") },
  { name: "prompt", from: 337, to: 499, load: () => import("./scenes/prompt.ts") },
  { name: "finance", from: 499, to: 575, load: () => import("./scenes/finance.ts") },
  { name: "choose", from: 575, to: 691, load: () => import("./scenes/choose.ts") },
  { name: "carousel", from: 691, to: 758, load: () => import("./scenes/carousel.ts") },
  { name: "brand", from: 758, to: 850, load: () => import("./scenes/brand.ts") },
  { name: "attach", from: 850, to: 988, load: () => import("./scenes/attach.ts") },
  { name: "loader", from: 988, to: 1053, load: () => import("./scenes/loader.ts") },
  { name: "analyze", from: 1053, to: 1233, load: () => import("./scenes/analyze.ts") },
  { name: "compare", from: 1233, to: 1291, load: () => import("./scenes/compare.ts") },
  { name: "uses", from: 1291, to: 1518, load: () => import("./scenes/uses.ts") },
  { name: "finetune", from: 1518, to: 1672, load: () => import("./scenes/finetune.ts") },
  { name: "canvas", from: 1672, to: 2192, load: () => import("./scenes/canvas.ts") },
  { name: "ending", from: 2192, to: 2418, load: () => import("./scenes/ending.ts") },
];

export const sceneAt = (frame: number): Scene => {
  const scene = SCENES.find((s) => frame >= s.from && frame < s.to);
  if (!scene) throw new RangeError(`frame ${frame} is outside the film (0-${FRAMES - 1})`);
  return scene;
};

/** Loads the scenes that hold `frames` (all of them by default) and returns the frame painter. */
export async function openFilm(frames?: readonly number[]): Promise<(stage: Stage, frame: number) => void> {
  const wanted = frames ? new Set(frames.map(sceneAt)) : new Set(SCENES);
  const loaded = new Map(await Promise.all([...wanted].map(async (s) => [s, await s.load()] as const)));
  return (stage, frame) => {
    const scene = loaded.get(sceneAt(frame));
    if (!scene) throw new Error(`the scene for frame ${frame} was not loaded`);
    stage.background("#ffffff");
    scene.draw(stage, frame);
  };
}
