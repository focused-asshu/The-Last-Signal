# Art, music and sound provenance

All creative material added for Stage 7 was authored for The Last Signal. The project owner has not supplied a public redistribution license for the original game assets. The source audit is for review. Third-party notices below apply only to their respective components.

## Sound

All eight scores are original MIDI-pitch arrangements written directly into src/audio/score.ts. No MIDI files, sample packs, sound fonts, pre-existing arrangements, film dialogue, voice clones, recordings, external audio services or copyrighted reference melodies were imported. Web Audio generates the pitched layers, echoes, tuned noise and all gameplay and equipment sounds. src/audio/sound.ts contains the effects and environments. scripts/listen.mjs renders review excerpts from the same score. Those WAV files are not runtime assets.

## Artwork and text

The original seeded drawing programs in scripts/art.mjs and scripts/art/*.mjs generate the valley atlas and portraits. src/game/landscape.ts paints the panorama. Ground, scenery and ambient lighting use project code under src/game/world and src/story. Instrument plots use project SVG drawing routines. Cinematic compositions in src/cinema use those same sprites, effects, original story dialogue and captions. No third-party character art, stock footage or external image downloads were added.

## Third-party notices

| Component | Use | License and local notice |
| --- | --- | --- |
| Jersey 10, The Soft Type Project Authors | Display font supplied by @fontsource/jersey-10 | SIL Open Font License 1.1, [notice](../public/licenses/jersey-10.txt) |
| Phaser | Canvas rendering, camera, input and scenes | MIT, [notice](../public/licenses/phaser.txt) |
| EventEmitter3 | Events included with Phaser | MIT, [notice](../public/licenses/eventemitter3.txt) |
| musl and included code | C runtime components used by the Zig build | [Full notices and exceptions](../public/licenses/musl.txt) |

System fallback faces such as Georgia, Arial and monospace are selected by browser CSS. The project does not bundle copies of these fonts. TypeScript, Vite, Zig and Playwright are development tools. No new audio or cinematic runtime dependency was installed. Replace the bracketed credit fields in src/cinema/credits.ts with confirmed names before release.
