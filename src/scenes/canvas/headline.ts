/** The travel slide's headline while people select it, delete it and type it anew. */
import type { Stage, TextStyle } from "../../engine/stage.ts";
import { hold } from "../../engine/track.ts";
import { TRAVEL } from "../../slides/travel.ts";

interface State {
  readonly lines: readonly [string, string];
  /** The line the caret stands at the end of. */
  readonly caret?: 0 | 1;
  /** The lighter boxes over what is selected. */
  readonly selected?: readonly Box[];
}
interface Box {
  readonly right: number;
  readonly top: number;
}

const FIRST: State["lines"] = ["Discover Your", "Next Adventure"];
const FIRST_BOX: Box = { right: 353.4, top: 45.7 };
const SECOND_BOX: Box = { right: 400.7, top: 99.7 };
const OR_EDIT_BOX: Box = { right: 215.4, top: 42.7 };

/** The headline from each frame on. */
const STATES: ReadonlyArray<readonly [frame: number, state: State]> = [
  [0, { lines: FIRST }],
  [1888, { lines: FIRST, selected: [FIRST_BOX] }],
  [1889, { lines: FIRST, selected: [FIRST_BOX, SECOND_BOX] }],
  [1904, { lines: ["", ""] }],
  [1909, { lines: ["", ""], caret: 0 }],
  [1917, { lines: ["", ""] }],
  [1924, { lines: ["", ""], caret: 0 }],
  ...typing(["", ""], 0, [[1926, "O"], [1927, "Or"], [1929, "Or "], [1930, "Or E"], [1932, "Or Ed"], [1933, "Or Edi"], [1935, "Or Edit"]]),
  ...typing(["Or Edit", ""], 1, [
    [1936, ""], [1938, "Y"], [1939, "Yo"], [1941, "You"], [1942, "Your"], [1944, "Yours"], [1945, "Yourse"], [1947, "Yoursel"], [1948, "Yourself"],
  ]),
  [1956, { lines: ["Or Edit", "Yourself"] }],
  [1994, { lines: ["Or Edit", "Yourself"], selected: [OR_EDIT_BOX] }],
  [2009, { lines: ["", "Yourself"], caret: 0 }],
  [2015, { lines: ["", "Yourself"] }],
  ...typing(["", "Yourself"], 0, [
    [2023, ""], [2025, "E"], [2026, "Ex"], [2028, "Exp"], [2030, "Expe"], [2032, "Exper"], [2034, "Experi"], [2035, "Experie"], [2037, "Experien"],
    [2039, "Experienc"], [2041, "Experience"],
  ]),
  [2043, { lines: ["Experience", "Yourself"] }],
];

function typing(lines: State["lines"], caret: 0 | 1, steps: ReadonlyArray<readonly [number, string]>): (readonly [number, State])[] {
  return steps.map(([frame, text]) => [frame, { lines: caret ? [lines[0], text] : [text, lines[1]], caret }]);
}

const STYLE: TextStyle = { font: "serif", size: 53.33, tracking: -0.045, color: TRAVEL.paper };
const LEFT = 48;
const BASELINES = [90.1, 143.4] as const;
/** The first headline's second line sits tighter under the other. */
const TIGHT_BASELINE = 141.2;
const SELECTION = { left: 46, height: 52.2, color: "#d0dde1", alpha: 0.29 };
/** The caret keeps closer to a letter than to the left end of an empty line. */
const CARET = { gap: 2.4, indent: 4.8, above: 45.7, width: 2.17, height: 56 };

export function drawHeadline(stage: Stage, frame: number): void {
  const { lines, caret, selected = [] } = hold(STATES, frame);
  for (const [i, line] of lines.entries()) {
    const baseline = line === FIRST[1] ? TIGHT_BASELINE : BASELINES[i];
    const width = stage.text(line, LEFT, baseline, STYLE);
    if (i === caret) stage.rect(LEFT + width + (line ? CARET.gap : CARET.indent), baseline - CARET.above, CARET.width, CARET.height, TRAVEL.paper);
  }
  for (const { right, top } of selected) stage.rect(SELECTION.left, top, right - SELECTION.left, SELECTION.height, SELECTION.color, SELECTION.alpha);
}

/** The finished headline as it stands on the slide in the opening shot: set a little wider and lower. */
export function drawSettledHeadline(stage: Stage): void {
  stage.text("Experience", 48.1, 96.7, { ...STYLE, size: 53.1, tracking: -0.0223 });
  stage.text("Yourself", 47.7, 149.9, { ...STYLE, size: 53.7, tracking: -0.028 });
}
