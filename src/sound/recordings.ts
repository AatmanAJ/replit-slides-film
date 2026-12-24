/**
 * The recordings behind every effect. All of them are real, all are CC0 (see audio/CREDITS.md), and nothing is
 * synthesised. `takes` are the source seconds of clean single hits; an effect picks one of them.
 */
export interface Recording {
  readonly file: string;
  readonly takes: readonly number[];
  /** Seconds kept after the start of a take. */
  readonly length: number;
  readonly fadeOut?: number;
  /** What lands on the frame: the first transient (default) or the loudest moment, for cloth and air. */
  readonly align?: "attack" | "swell";
  /** Semitones the recording is tuned by before an effect adds its own. */
  readonly pitch?: number;
  /** A dip or lift in the recording: Hz and dB. */
  readonly tone?: readonly [hz: number, db: number];
  readonly highpass?: number;
  readonly lowpass?: number;
}

export const RECORDINGS = {
  /** The soft falling knock under every headline: an index card set down, slowed to two thirds. */
  tok: { file: "index-card.ogg", takes: [15.357], length: 0.045, fadeOut: 0.03, pitch: -6.25, highpass: 250 },
  /** And the table it lands on. */
  table: { file: "wood-hitting-blocks.ogg", takes: [30.606, 31.486, 16.372], length: 0.05, fadeOut: 0.04, pitch: -1, highpass: 320, lowpass: 900 },
  /** Its neighbours when knocks come close together: the lid of a ring box. */
  tap: { file: "ring-box.ogg", takes: [3.065, 1.064, 4.076, 5.17], length: 0.04, fadeOut: 0.025, pitch: -7, highpass: 250 },
  /** A page of a heavy sketchbook flicked over: the decks and the cards. */
  page: { file: "sketchbook.ogg", takes: [3.026, 7.259, 8.17, 4.976, 7.485], length: 0.13, highpass: 500 },
  card: { file: "cards.ogg", takes: [19.505, 19.558, 19.328, 15.356], length: 0.12, highpass: 400 },
  riffle: { file: "card-riffle.ogg", takes: [0.6, 1.103], length: 0.36, fadeOut: 0.12, highpass: 500 },
  /** Typing. */
  key: { file: "laptop-keys.ogg", takes: [1.37, 0.286, 3.489, 2.738, 0.828, 3.769, 2.158], length: 0.075, highpass: 180 },
  space: { file: "laptop-keys.ogg", takes: [1.904], length: 0.1, highpass: 120 },
  /** The mouse: one microswitch, pressed and let go. */
  press: { file: "mouse-click.ogg", takes: [0.166], length: 0.035, fadeOut: 0.02, pitch: -4, tone: [3950, 4], highpass: 500, lowpass: 8000 },
  release: { file: "mouse-click.ogg", takes: [0.029], length: 0.03, fadeOut: 0.02, pitch: -4, highpass: 900, lowpass: 9000 },
  /** Water, from a single drop to a gulp. */
  drop: { file: "tongue-clicks.ogg", takes: [4.632, 10.233, 0.565], length: 0.07, pitch: 5, tone: [600, 3], highpass: 300 },
  bubble: { file: "bubbles-popping.ogg", takes: [2.54, 4.116, 7.272, 0.261, 8.549], length: 0.1, highpass: 250 },
  bloop: { file: "water-bloop.ogg", takes: [0.103], length: 0.16, highpass: 200 },
  plop: { file: "plop.ogg", takes: [0.087], length: 0.14, highpass: 200 },
  gulp: { file: "bottle-pour.ogg", takes: [6.204, 6.565, 6.148, 5.12], length: 0.16, fadeOut: 0.06, highpass: 200 },
  dive: { file: "liquid-drop.ogg", takes: [0.391], length: 0.2, fadeOut: 0.08, highpass: 60 },
  pop: { file: "mouth-pop.ogg", takes: [1.177], length: 0.09, highpass: 200 },
  suction: { file: "suction-pop.ogg", takes: [0.001], length: 0.1, tone: [300, 3], highpass: 150 },
  /** Small solid things. */
  knock: { file: "wood-hitting-blocks.ogg", takes: [30.606, 31.486, 16.372], length: 0.1, highpass: 200 },
  bead: { file: "glass-beads.ogg", takes: [22.185, 21.734, 27.296, 28.176], length: 0.17, highpass: 600 },
  rattle: { file: "rolling-bead.ogg", takes: [0.19, 0.397, 0.624], length: 0.42, fadeOut: 0.15, highpass: 400 },
  ratchet: { file: "ratchet.ogg", takes: [0.16, 1.29, 2.3], length: 0.1, highpass: 600 },
  lever: { file: "film-advance.ogg", takes: [3.793, 8.479, 16.251], length: 0.2, fadeOut: 0.08, highpass: 500 },
  shutter: { file: "camera-shutter.ogg", takes: [0.713, 1.155], length: 0.16, fadeOut: 0.06, highpass: 300 },
  tape: { file: "scotch-tape.ogg", takes: [2.263, 2.601, 2.38], length: 0.11, highpass: 500 },
  zip: { file: "zipper.ogg", takes: [0.28], length: 0.2, fadeOut: 0.06, highpass: 600 },
  latch: { file: "suitcase-lock.ogg", takes: [11.308, 16.562, 8.32], length: 0.14, highpass: 200 },
  /** Weight and air. */
  weight: { file: "book-drop.ogg", takes: [0.273], length: 0.35, fadeOut: 0.2, pitch: -4, lowpass: 150 },
  book: { file: "book-drop.ogg", takes: [0.273], length: 0.4, fadeOut: 0.2 },
  slam: { file: "closing-suitcase.ogg", takes: [0.56], length: 0.4, fadeOut: 0.2, align: "swell" },
  thud: { file: "soft-hit.ogg", takes: [0.009], length: 0.2 },
  flap: { file: "cloth-flap.ogg", takes: [0.15], length: 0.45, fadeOut: 0.2, align: "swell", highpass: 90 },
  cloth: { file: "shirt-whoosh.ogg", takes: [6.65, 6.95], length: 0.7, fadeOut: 0.3, align: "swell", highpass: 90 },
  /** The motor of a film projector, running. */
  motor: { file: "projector.ogg", takes: [2, 4, 6], length: 7.6, fadeOut: 0.3, highpass: 250, lowpass: 2500 },
} as const satisfies Record<string, Recording>;

export type SoundName = keyof typeof RECORDINGS;
