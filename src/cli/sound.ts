/** Mixes the soundtrack from the recordings in `audio/`: `npm run sound [-- --music track.mp3 --stems --out out/audio]` */
import { mkdirSync } from "node:fs";
import { parseArgs } from "node:util";
import { effectsBus, musicBus } from "../sound/buses.ts";
import { decibels, FILM_SAMPLES, silence, writeWav, type Clip } from "../sound/clip.ts";
import { fade, limit, loudness, mix, peak, scale } from "../sound/dsp.ts";

/** Web delivery loudness. The ceiling leaves headroom for what AAC adds between samples. */
const TARGET_LUFS = -14;
const CEILING_DB = -2;

/** The band's loudness before mastering. The effects sit at the peak levels written in effects.ts, which assume it. */
const MUSIC_LUFS = -14.5;

const { values } = parseArgs({
  options: {
    out: { type: "string", default: "out/audio" },
    music: { type: "string" },
    stems: { type: "boolean", default: false },
  },
});
mkdirSync(values.out, { recursive: true });

const music = musicBus(values.music);
level(music, MUSIC_LUFS);
const effects = effectsBus();

const master = silence(FILM_SAMPLES);
for (const stem of [music, effects]) mix(master, stem, 0);
// The limiter takes a little loudness away, so aim twice.
for (let pass = 0; pass < 2; pass++) {
  level(master, TARGET_LUFS);
  limit(master, decibels(CEILING_DB));
}
fade(master, 0, 0.05);

writeWav(`${values.out}/soundtrack.wav`, master);
if (values.stems) for (const [name, stem] of Object.entries({ music, effects })) writeWav(`${values.out}/${name}.wav`, stem);
report("music", music);
report("effects", effects);
report("master", master);

function level(clip: Clip, lufs: number): void {
  scale(clip, decibels(lufs - loudness(clip)));
}

function report(name: string, clip: Clip): void {
  console.log(`${name.padEnd(8)} ${loudness(clip).toFixed(1)} LUFS, peak ${(20 * Math.log10(peak(clip))).toFixed(1)} dBFS`);
}
