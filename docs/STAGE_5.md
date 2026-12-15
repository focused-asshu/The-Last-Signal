# Stage 5 review • The Last Signal

Mira’s letter draws a visiting engineer into the storm recovery. As the valley lights return, Nora hears a repeating call. Iris finds proof that her mother’s experimental link reached a father waiting for news of his daughter. Pinehaven opens its own listening post.

## Route and objectives

The sequence has 23 steps. A measurement step requires Calculate. A restoration step requires a fresh valid reading, the action button and completion of the following conversation. Escape during that conversation leaves the action available to retry.

| Chapter | Objectives in order | Visible result |
| --- | --- | --- |
| Prologue · A Letter from the Mountains | Sign the letter with a chosen name or Alex. 1. Finish Mira’s greeting. | The journal marks Hydro and records the outage. |
| I · A Village Without Light | 2. Meet Rowan outside Hydro. 3. Test AC-01 inside at 230 V RMS and 50 Hz. 4. Restore the generator. | Rotating wheel, live meters, railway and village lamps. |
| II · The Silent Machines | 5. Meet Elias at the southeast mill in Pinehaven. 6. Check CA-02 in RL at 100 V RMS, 50 Hz, 30 Ω, 127.323954 mH. 7. Repair the motor. | Workshop wheel and indicators operate. Mill, store and café windows light up. |
| III · Power Across the Valley | 8. Meet Finn in Pine Forest. 9. Find Arthur outside Distribution. 10. Measure Star. 11. Measure Delta. Use 400 V line RMS, 50 Hz, 20 Ω per phase and zero L and C for both. 12. Recheck and confirm Star. | Transformer lights and dispatch indicators activate. More lamps and windows glow. Nora calls. |
| IV · The Forgotten Frequency | 13. Meet Nora past Mirror Lake. 14. Inspect the field notebook east of the hatch. 15. Find Evelyn’s print on the back right desk downstairs. 16. Run RF-04 at 40 Hz with 100 V RMS, 10 Ω, 100 mH and 100 µF. 17. Adjust to the peak. 18. Lock the signal. | Laboratory displays and radio indicators activate. The call is recorded in Notes. Finn clears the summit trail. |
| V · The Last Signal | 19. Meet Iris inside the observatory. 20. Check Single at 230 V RMS, 5 A RMS, 50 Hz and +30°. 21. Check Three at 230 V phase RMS and 50 Hz. 22. Retrieve the archive and hear Evelyn’s account through dialogue. | Observatory console and radio activate. Visit again to see them after the automatic return to Pinehaven. |
| Epilogue · Every Light Has a Story | 23. Join Sol in the square and finish the conversation. | Closing line, credits and free exploration. The completion save resumes exploration. |

Use J for the latest task, past readings, optional concepts, places, notes and contacts. M marks the target region even when the destination is indoors. The small HUD uses a shortest path through the map gates. Both approaches to Hydro work. The summit sign explains the sole story lock.

## Logic and numerical checks

- src/story/chapters.ts defines ordered missions, IDs, dialogue, directions, step types, specifications and hints. Each chapter requires the preceding prefix. Journey in src/story/progress.ts owns the cursor and eight keyed readings. The next step alone accepts an interaction at its specified place. Completed steps, restored systems, the unlocked trail and ending are derived from the cursor. The journal is rebuilt from this record and exploration flags. Repetition cannot grant a second completion.
- World mounts a scoped listener through the assigned bench. The existing measurement event retains its source, success, unit, input and result fields. Only synchronous Calculate or confirmation dispatches are eligible. Previews and unrelated instruments cannot populate history. Closing removes the listener. Edits hide the action immediately and confirmation runs the engine again. Previously recorded samples remain in the notebook. Free Laboratory has no Journey.
- The original C routines compiled to WebAssembly still produce all electrical results. Target constants are acceptance fixtures. Each numeric field allows absolute error 1e−8 plus 1e−5 times the magnitude of its target. The tuned check uses C position 0 within ±0.1% of f₀, accepting 50.33 Hz. The baseline requires 40 Hz below resonance. The monitoring traces reuse C peak and timing with the original validated display phases. The educational tuner models a series circuit. Calibration enables playback of a stored recording.
- AC checks include 325.269 V peak, 650.538 V peak-to-peak, 20 ms and 314.159 rad/s. The RL check includes 40 Ω inductive reactance, 50 Ω impedance, 2 A, 0.6 lagging, 120 W, +160 var and 200 VA. At equal line voltage and phase impedance the Star and Delta results are respectively 230.94 and 400 V phase, 11.547 and 34.641 A line, 8 and 24 kW total. The threefold ratio is specific to this comparison. Star is the fictional equipment rating. Single compares lagging current to voltage. Three compares phase voltages separated by 120°.

## Storage and recovery

One LocalStorage key, frostpeak.journey, uses schema version 1. It holds name, place, instant text preference, cursor, visited/met/read flags and ordered measurement pairs. Each region has one safe map focus spawn. Continue uses this spawn instead of saving moving actors or exact coordinates. Checkpoints occur on region entry, conversations, discoveries, logged samples, changes to instant text and completion. No per-frame writes occur.

Loading checks version, types, allowed flags, visits, prerequisites, ordered readings and locks. Each saved input is normalized again and every result is reproduced through the engine before continuing. The current schema requires identical serialized inputs and outputs. A future change to field ordering, calculation outputs or step order requires an explicit migration and version bump. Unknown and damaged records stay untouched until the user elects replacement. A valid save requires a checked replacement box. Each write validates a complete snapshot before one setItem call. Storage errors allow session play with an unsaved warning. Clearing site data removes the save. There is no cloud synchronization or cross-tab conflict resolution.

## Testing and pacing

Run npm.cmd test with the Windows prerequisites in README. Tests use installed Edge through Playwright. The Stage 5 path test reads collision geometry and nearby actions from the development scene to select keys. Playwright drives movement, interaction, dialogue, fields and buttons. It never sets story progress or teleports the player. The separate geometry test isolates the gate predicate while the story test checks the actual summit closure and opening.

The design target is about 15 minutes. The first timed run took 87.551 seconds from New Journey through the completion screen including reloads. It used Shift, instant text, known inputs and fast form entry. This measures a scripted route. A first-time human pacing study remains outstanding. Travel joins the eight outdoor regions by their existing paths. The trip from Pinehaven to Hydro needs two outdoor transitions, as does the return. Finn’s south route takes two transitions to Distribution. Distribution to the ruins takes four. The ending skips retracing the entire summit route. No regions were removed.

A separate route check used the collision masks on a four-pixel cardinal grid, stopping within 26 pixels of each target and ignoring moving residents. The route via Distribution to Hydro and back, then Finn, Arthur, Nora and Iris covered approximately 8,372 world pixels through OS-05. This corresponds to 97 seconds of walking or 58 seconds of running before interaction time, player detours or the epilogue. The movement speeds remain unchanged.

## Regression results and build

- Native C passed all 43 checks with zero failures. WebAssembly passed 15 native numerical comparisons and two undefined-value checks. The rebuilt circuits.wasm is 18,243 bytes with SHA-256 B6F018C884549F874DFA3E97BD91760848C86BCC3B3CE8E53E2F5BE0F6781610.
- Type checking, Vite production build, development browser checks, static preview and production instrument rack passed. The dist tree totals 1,989,545 bytes. Minified JS is about 1,574 kB and 378.69 kB gzipped.
- World geometry passed 68 trips. Resident and journal tests covered 17 locations and eight discoverable notes. The instrument suite passed the five benches, circuit modes, range errors, RF plots, phase controls and narrow browser viewport.
- The final complete npm.cmd test run exited 0. The journey test reached the ending in 85.712 seconds with the same accelerated controls, including a refresh in every chapter. It passed naming, all 23 objectives, out-of-order and incorrect measurements, source and result rejection, tolerance checks, stale edits, repeated Star, separate Delta, near resonance, both scope modes, the trail lock, research journal restoration, title return, overwrite protection, Free Laboratory isolation, six damaged or incompatible records, unavailable storage and post-ending travel. The recorded map and west entrance screenshots were also visually checked for the destination label and restoration effects. The full route ran on the development server. Production preview covered startup, title, world entry and the laboratory rack.
- Screenshots are separate from the source audit. The chapters set contains I through V and Archive. The story set contains Letter, Map, Journal, Continue, Before, After, Generator, Signal, Village and Ending. Before and After show the west entrance of Pinehaven.

## Review files

Created src/story/chapters.ts, src/story/progress.ts, src/story/lights.ts, tests/journey.mjs and docs/STAGE_5.md.

Modified package.json, README.md, docs/DEVELOPMENT_STATUS.md, src/game/people/journal.ts, src/game/people/lines.ts, src/game/scenes/index.ts, src/game/scenes/World.ts, src/game/world/discoveries.ts, src/game/world/maps.ts, src/instruments/bench.ts, src/styles/game.css, src/ui/journal.ts, src/ui/travel.ts and tests/{browser,instruments,story,world}.mjs. The C files, bridge, engine, lockfile, atlas and compiled module match Stage 4.

## Limits and Stage 6 recommendations

Keyboard exploration is required. The archive is presented as text. There is no audio, cinematic sequence or public release. Testing did not include physical phones, other browsers, multiple concurrent tabs or human accessibility and pacing studies. Vite still warns about the large Phaser bundle. For Stage 6, review lamp contrast, layer occlusion, dial readability and animation under reduced motion. Keep the mission and numerical contracts stable. Independent review and owner approval are required before proceeding.
