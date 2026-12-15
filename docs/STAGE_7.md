# The Last Signal • Stage 7 review

## Audio design

The three notes A4, E5 and D5 are Evelyn’s call. The first melody leaves a gap after D. The observatory answers it with a lower phrase. Pinehaven’s closing variation carries the tune upward and cadences on D. The score uses a layered keyboard with stretched partials, a slower detuned pad, stereo placement and filtered delay. Rhythmic themes add a low mechanical pulse. Each theme has eight bars followed by a second pass with changed accompaniment and octave doubling.

| Original theme | BPM | Use |
| --- | ---: | --- |
| A Letter from the Mountains | 68 | Title, letter, arrival, station and waiting room |
| Welcome to Pinehaven | 86 | Village, cottage, café and shop |
| Beyond the Pines | 94 | Forest and lake |
| Machines and Memories | 78 | Workshop, Hydro, Distribution, control rooms and Free Laboratory |
| The Forgotten Frequency | 58 | Research building, underground laboratory and receiver |
| Above the Clouds | 66 | Mountain and observatory exploration |
| The Last Signal | 60 | Archive retrieval and Evelyn’s text transmission |
| Every Light Has a Story | 80 | Ending and completed village |

Phaser renders the game. The dedicated Web Audio graph in src/audio/sound.ts runs independently of Phaser’s disabled sound manager. A trusted pointer or keyboard event creates one context. Master, music, environment, effects and instrument gains use smoothed changes, with a master compressor. A shared three-second seeded noise buffer feeds filtered sounds. A scheduler looks ahead 420 ms and schedules one score bar at a time. Changing theme retires its timer and fades its output. Entering another room with the same theme leaves the music clock running. Regional loops use separate fade envelopes. Oscillators have stop times, old layers disconnect after their tails and visibility changes suspend and resume audio. A missing Web Audio implementation leaves gameplay intact. No external audio asset needs fetching or decoding.

The versioned frostpeak.settings.1 preference key is independent of frostpeak.journey. Numeric values are restricted to 0–100. Title and pause settings support mute, the five levels, optional tuning, instant dialogue, reduced motion and automatic film skipping. Browser reduced motion also takes priority. Storage failure leaves working session controls. Settings do not gate any story information.

## Sound inventory

| Place | Palette |
| --- | --- |
| Station and waiting room | Wind, distant pitched whistle, carriage rhythm and escaping steam |
| Pinehaven and shops | Bird calls outside, muted work taps, wind and restored hum |
| Forest | Filtered wind, high foliage rustle and varying birds |
| Mirror Lake | Soft wave wash, short water drops and wind |
| Hydro | Water roar, smaller channel sounds and powered low tones |
| Distribution and workshop | Air and paired machinery tones after repair |
| Research | Low room noise, band-limited radio static and activation cue |
| Summit and observatory | Wind, snow hiss, powered electronics and archive cue |

Walking uses varied grass, snow and indoor or deck taps. Running shortens the cadence. Other cues cover doors, menu buttons, confirmation, dialogue, cancellation, journal and map paper, notes, relays and milestone chords. The five instruments use different hum pitches and short completion tones, with detents, switch and push-button sounds. The scope sweeps higher at power-up. Closing or switching off retires the hum. The optional RF pair illustrates distance from the C-returned f₀ by reducing audible beating as tuning converges. It is a listening aid only. No electrical calculation depends on audio.

## Cinematic controller

src/cinema/director.ts sequences Phaser camera framing, interpolated pans and zooms, timed cuts under a dark fade, moving sprites, portraits, captions and audio changes. The world suspends regular controls. Escape and the visible Skip button share a guarded finish path with natural completion. Reduced motion uses fixed shots, no moving train or camera interpolation and no fades. Automatic skipping bypasses the whole film. The following story dialogue is player-paced.

- **Opening, 25 seconds.** After signing Mira’s letter, an excerpt appears over the valley. The camera reveals the mountains, the passenger coaches roll in, and the title frames the engineer and Mira. A new save already points to the station. Continue goes directly to Mira if the prologue is incomplete.
- **Chapter I, 5.7 seconds.** The control room comes alive and the first lights shine in the square.
- **Chapter II, 4.2 seconds.** The workshop wheel turns behind Elias.
- **Chapter III, 5.8 seconds.** The camera travels over active transformers and illuminated houses.
- **Chapter IV, 4.8 seconds.** The RF bench lights and the call leads into Evelyn’s fragment.
- **Chapter V, 7 seconds plus dialogue.** A static cue, live console, archive portrait and recurring call introduce recording 47. The existing text, expressive portraits and Iris’s response carry the scene without voice acting.
- **Ending, 48 seconds.** The restored summit and aurora lead to the lake, river, workshop, station and villagers in the square. Iris reflects on the quiet. The closing title leads to the requested quotation, expandable credits and continued exploration.

Chapter shots render the next power state on a temporary Journey. Camera-only visits never write locations, introduce residents or advance objectives. The restored display stays visible through the follow-up conversation. Completing that conversation commits the original single progression step. Cancelling reverts the preview. A refresh before completion retains the verified readings and lets the player reconfirm. Sol’s last interaction commits completion before the ending montage, so refreshing the ending returns to free exploration.

## Test scope and review material

The complete regression run passed in headless Microsoft Edge on Windows. Native C reported 43 passes and zero failures. WebAssembly matched the native reference values including the two undefined cases. Development and static preview, 68 gate transitions, collision and resident tests, all five benches including narrow layouts and Free Laboratory passed. The full development playthrough used keyboard movement and instrument controls with a running audio context, instant dialogue and no film skips. The first run took 199.736 seconds. After the final lighting and crowd changes, the complete story replay took 206.194 seconds. The browser comparison tests, production build and dedicated audio checks were repeated successfully. This scripted duration includes reloads and screenshots. It does not predict first-time human pacing.

The dedicated audio test checked a silent initial state, live audio via an analyser, independent gains, mute, saved settings, RF tuning, 15 bench sessions, 24 regional transitions and shared theme continuity. It exercised reduced motion, opening skip, unavailable Web Audio with media requests blocked and automatic skip. It reloaded a real saved measurement during restoration, checked cancellation, retried successfully and verified both refresh and skip at the ending. The fixture tests use direct scene placement to isolate checkpoints. The full journey test uses normal controls. The production preview covers startup and instrument flows rather than a second complete production story run.

Eight review-only 13-second PCM excerpts were rendered from the score at 22,050 Hz mono. Peaks ranged from 0.1766 to 0.2306 full scale and RMS from 0.0288 to 0.0343. No excerpt clipped. Field-demo.webm records the game’s own master bus before the final compressor, with the RF aid enabled, oscilloscope controls and a transition to the station. It contains no microphone input. The excerpts and demo are outside dist. See [licensing and artwork inventory](ART_AUDIO_LICENSES.md).

Listening review was limited to the rendered village, transmission and ending excerpts and the instrument-to-station demo. The attack sounds like a rounded electric keyboard, the archive has more breathing room and the recurring call is distinct in the finale. The tuning effect is restrained behind the keyboard. There was no human listening panel, hardware speaker or headphone comparison, or full real-time listening pass. The score uses synthetic timbres and repeating arrangements. No human or synthetic narration was added.

## Build and file inventory

Production output totals 2,044,469 bytes, an increase of 23,463 bytes over Stage 6. The minified application chunk is 1,605.92 kB, 391.68 kB gzip. Vite still reports the large chunk warning. There are no new runtime dependencies or prerecorded media in the build. The atlas, C sources, bridge, WebAssembly binary, electrical engine, story definitions and mission validation match Stage 6.

Added src/audio/{score,settings,sound}.ts, src/cinema/{director,credits}.ts, src/cinema/stage.css, scripts/{listen,soundscape}.mjs, tests/sound.mjs, docs/ART_AUDIO_LICENSES.md and docs/STAGE_7.md.

Changed package.json, README.md, docs/DEVELOPMENT_STATUS.md, src/main.ts, src/game/scenes/{index,World}.ts, src/instruments/bench.ts, src/ui/dialogue.ts and tests/{browser,instruments,journey,story,visual,world}.mjs. Credits use editable placeholders pending confirmed names.

## Suggested Stage 8 priorities

After approval, test the mix on inexpensive speakers and headphones, review the score’s repetition with first-time players, and check mobile browser unlock and background recovery. Profile long sessions for Web Audio nodes, transition hitches and hidden-tab behaviour. Review subtitle sizing and the scrollable credits on small screens. No physical device matrix, extended leak profile or public deployment was performed.
