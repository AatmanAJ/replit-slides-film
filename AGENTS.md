# Working on this film

An 81-second film drawn by TypeScript on Canvas 2D: 2,418 frames, 1920x1080, 30000/1001 fps. `README.md` explains how it
works. This file is what you need to change it safely.

## Set up

Fork and clone the repository, then:

```sh
npm install          # Node 22.18+; ffmpeg with libx264 on PATH
npm run build        # out/replit-slides-film.mp4
```

Node runs the TypeScript directly, so there is no compile step. Run everything from the repository root.

## Look at what you change

You cannot judge a frame from its code. Render it and open the image.

```sh
npm run still -- 262 1015 1965               # out/stills/00262.png ...
npm run still -- 690:760:5 --scale 0.5       # every 5th frame from 690 up to 760
npm run render -- --from 988 --to 1053       # out/picture.mp4 with only those frames
npm run build && npm run sheet               # the whole film, then one frame a second on out/contact-sheet.jpg
```

Check both sides of every cut: the last frame of one scene and the first of the next. Several scenes hand a moving
headline or card over to the next one, so a jump there is a mistake.

Sound is the same. `npm run sound -- --stems` writes the mix and each stem to `out/audio/` and prints their loudness.
Listen to them, or give them to a model that can hear; do not describe a sound you have not checked.

Before you call a change done: `npm run typecheck`, `npm test`, `npm run build`. CI runs the same three.

## Where things are

| To change | Go to |
| --- | --- |
| Which scene owns which frames, the film's length | `src/film.ts` |
| Words, timing and layout of a shot | the scene in `src/scenes/`, as data near the top of the file |
| What a slide says and looks like | `src/slides/` |
| An animated position, size or corner | `src/tracks/<scene>.json`: `[frame, value]` pairs per channel |
| Colours | `src/palette.ts` |
| Fonts | `src/engine/fonts.ts`, `assets/fonts/` and `tools/build_fonts.py` |
| Pictures | `src/engine/photos.ts` and `assets/photos/` |
| Logo shapes | `src/parts/mark.ts`, `wordmark.ts`, `lockup.ts`, `app-icons.ts` |
| Headline colour sweeps | `src/parts/sweep.ts` |
| Sound effects | `src/sound/effects.ts` (cues, by frame) and `recordings.ts` (files and takes) |
| The music's notes | `src/sound/score.ts`: parts by film beat, lines in sixteenths; the notation is at the top |
| The band: levels, panning, samples | `src/sound/instruments.ts` and `audio/instruments/` |
| The mix | `src/sound/buses.ts` |

A scene can be one file or a file with a folder of the same name; the file holds `draw(stage, frame)`.

## Rules the code depends on

- **A frame depends on its number only.** `draw` gets the absolute film frame. No clock, no `Math.random` (use
  `src/engine/random.ts` with a fixed seed), and nothing remembered from the last frame: workers paint out of order.
- **Everything is absolute frames.** Moving a scene in `film.ts` does not move the numbers inside it, its track or its
  sound cues. Shift all of them together.
- **The frame rate is 30000/1001**, not 30. Use `FPS` or `sampleAt(frame)`, or the sound drifts by 80 ms over the film.
- **Music is beats**: beat `b` falls at `0.976 + b * 2 / 3` seconds, about frame `29.3 + 19.98 * b`. Move a scene and its
  music moves in `score.ts`, by hand.
- **Draw through `Stage`.** Coordinates are 1920x1080 pixels whatever the scale.
- Scenes run in Node and in the browser: no Node imports outside `src/cli`, `src/sound` and `src/engine/node.ts`.
- `out/` is generated. Do not commit it.

## Make it your own film

1. Replace the brand first. "Replit", its logo and the other products' names are not covered by the licence:
   `grep -rniE "replit|google|powerpoint" src/scenes src/parts src/slides` finds the words, and the logo shapes are in
   the files named above.
2. Set your colours in `src/palette.ts`.
3. Keep, cut or reorder scenes in `src/film.ts`, then update `FRAMES`.
4. Write your slides in `src/slides/` and put your own pictures in `assets/photos/`.
5. Rewrite the score in `src/sound/score.ts`, or bring a track: `npm run sound -- --music track.mp3 && npm run mux`.
6. Credit any recording, picture or font you add, with its licence. Do not add one you may not redistribute.
