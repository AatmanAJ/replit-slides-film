/** 2192-2417: where the slides can go, the promise, and the lockup once more. */
import { HEIGHT, WIDTH, type Stage } from "../engine/stage.ts";
import { Tracks } from "../engine/track.ts";
import { C } from "../palette.ts";
import { drawLockup } from "../parts/lockup.ts";
import ending from "../tracks/ending.json" with { type: "json" };
import { drawExports } from "./ending/exports.ts";
import { drawPromise } from "./ending/promise.ts";

const PROMISE = 2238;
const LOCKUP = 2295;

const track = new Tracks(ending);

export function draw(stage: Stage, frame: number): void {
  stage.background(C.shell);
  if (frame < PROMISE) drawExports(stage, track, frame);
  else if (frame < LOCKUP) drawPromise(stage, track, frame);
  else drawClosing(stage, frame);
}

/** The lockup shrinks a little further than the first time, then slowly comes closer until the last frames. */
function drawClosing(stage: Stage, frame: number): void {
  const [cx, cy] = [WIDTH / 2, HEIGHT / 2];
  stage.within({ x: cx, y: cy, scale: track.at("zoom", frame) }, () => {
    stage.within({ x: -cx, y: -cy }, () => drawLockup(stage, frame - LOCKUP));
  });
}
