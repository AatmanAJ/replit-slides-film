# Your own music goes here

The film has a score already: [`src/sound/score.ts`](../../src/sound/score.ts), played on the CC0 recordings in
[`audio/instruments`](../instruments). To use a finished track in its place, point the mixer at any file ffmpeg can read:

```sh
npm run sound -- --music audio/music/track.mp3
npm run mux
```

The track starts with the film and is faded in and out by `FADER` in `score.ts`, which also drops it for the half second
before the logo locks. The film runs at 90 BPM with a downbeat at 8.98 s, so a 90 BPM track lands on the cuts. Git
ignores everything in this folder but this file, so nothing you may not share is committed by accident.
