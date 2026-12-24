# replit-slides-film

[![Nine frames from the film](docs/preview.png)](docs/film.mp4)

An 81-second product film rendered entirely from TypeScript: 2,418 frames at 1920x1080 and 29.97 fps, plus its
soundtrack, from one command. No video footage, screen recording or After Effects project went into it. Every frame is a
pure function of its number. [Watch the film](docs/film.mp4), sound on.

https://github.com/user-attachments/assets/744d4a68-d24d-4541-a11e-553c81a7c8b6

Fork it and make it yours. If you are a coding agent, start with [AGENTS.md](AGENTS.md).

It is a study: a shot-for-shot recreation in code of the launch film for Replit Slides, made to learn how that film
moves. It is unofficial, and not affiliated with or endorsed by Replit. The names, logos and design that appear in it
belong to their owners. If you build on it, swap in your own brand (see [Licences](#licences)).

## Build it

You need Node 22.18 or newer and `ffmpeg` with libx264 on your `PATH`.

```sh
npm install
npm run build        # picture + sound -> out/replit-slides-film.mp4
```

Rendering uses every core but one and no GPU. On 16 vCPUs the whole film, sound included, takes two to three minutes.

You get exactly the film above: picture, effects and music. The score is written in code and played on CC0 recordings of
real synthesisers, drum machines, violins and one singer, so you can keep it, change it, or replace it with
`npm run sound -- --music track.mp3 && npm run mux`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Plays the film live in the browser, with a scrubber. Space plays, the arrow keys step a frame. |
| `npm run still -- 262 1015 1965` | Renders single frames to PNG. |
| `npm run render -- --from 988 --to 1053` | Renders a range. |
| `npm run sound -- --stems` | Mixes the soundtrack, and writes music and effects separately. |
| `npm run mux` | Joins the picture and the soundtrack again, without rendering. |
| `npm run sheet` | Makes a timecoded contact sheet from the finished MP4. |
| `npm run fonts` | Rebuilds `assets/fonts` from their open sources (needs [uv](https://docs.astral.sh/uv/)). |
| `npm test` and `npm run typecheck` | The checks. |

## How it works

```
src/film.ts        the running order: which scene owns which frames
src/scenes/        one module per scene, each exporting draw(stage, frame)
src/slides/        every slide the film shows, each a real layout at its own size
src/parts/         things more than one scene uses: the mark, the prompt card, cursors, the colour sweep
src/tracks/        keyframes as JSON: positions, sizes, corners
src/engine/        the renderer: stage, easing, type, photos, tracks
src/sound/         the soundtrack as data, and the mixer that plays it
src/cli/           render, sound, mux, still, sheet, compare
web/               the browser player
```

**Picture.** `Stage` is a thin layer over Canvas 2D. Type is drawn as glyph outlines from the font files, placed by
subpixel, so a headline can grow for two seconds without a letter ever snapping. A slide is a module that lays itself out
once at its natural size; scenes place it, scale it, tilt it and crop it. The gooey logo, the loader's dots and the
pointers are polygons with rounded corners whose corners are keyed. The same code paints to Skia in Node and to a
`<canvas>` in the browser.

**Time.** A scene gets the absolute frame number and nothing else. There is no clock, no state carried between frames,
and every random choice comes from a fixed seed. Workers can therefore paint frames in any order, and a frame rendered
alone is identical to the same frame in the full film. `npm test` checks that.

**Sound.** The soundtrack is two tables:

- [`src/sound/effects.ts`](src/sound/effects.ts): every effect, by frame. The mixer finds the transient in the recording
  and puts that sample on the frame, not the start of the file.
- [`src/sound/score.ts`](src/sound/score.ts): the music, written as rows of sixteenths (`"a1 = = . e2 . a1"`) and placed
  by beat, 90 to the minute. A small sampler plays it on the instruments in
  [`src/sound/instruments.ts`](src/sound/instruments.ts).

[`src/sound/buses.ts`](src/sound/buses.ts) is the mixing desk: it drives, pumps and sends the groups to a recorded hall.
`npm run sound` masters the result to -14 LUFS with 2 dB of headroom for AAC. No sound is synthesised in code: every one
starts as a recording.

**Encoding.** RGB is converted to limited-range BT.709 and tagged as such, and a failed or short encode stops the build.

## Change it

- **Words and timing** live in the scene modules, as plain data near the top of each file.
- **Slides** are in `src/slides/`, one file each. Put your own in the same shape and hand it to a scene.
- **Colours** are in [`src/palette.ts`](src/palette.ts); a slide's own colours live with the slide.
- **Music** is in [`src/sound/score.ts`](src/sound/score.ts), in a notation explained at the top of the file.
- **Moves** are in `src/tracks/*.json`, as `[frame, value]` pairs per channel.
- **A new scene** is a module with `draw(stage, frame)` and one line in [`src/film.ts`](src/film.ts).

`src/cli/compare.ts` puts any frame next to a reference frame with an amplified difference and a mean error, which is
how the positions here were checked. It needs a folder of reference frames that you supply; none are included.

## Licences

| What | Licence |
| --- | --- |
| Code, and the score in `src/sound/score.ts` | [MIT](LICENSE) |
| Fonts in `assets/fonts` | SIL Open Font License 1.1, texts alongside; see [`assets/CREDITS.md`](assets/CREDITS.md) |
| Pictures in `assets/photos` | Generated for this film, not photographs of real people or places; see [`assets/CREDITS.md`](assets/CREDITS.md) |
| Sound effects, instruments and hall in `audio` | CC0 1.0, credited one by one in [`audio/CREDITS.md`](audio/CREDITS.md) |
| `docs/film.mp4` and `docs/preview.png` | Here to show the film, not MIT: they carry the names and design described below |

The MIT licence covers the code. It does not cover the Replit name and logo, the other product names and logos on screen,
or the design of the original film, whose layout, timing and colours were measured from it.
