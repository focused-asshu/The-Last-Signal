# Stage 8 · Release candidate review

16 December 2026 · Desktop keyboard · Local review only

## Decision

Ready for classroom rehearsal and independent review. No known critical or important issue remains from the checks below. Public release is on hold for independent review, owner playtesting, listening and visual approval, and confirmed contributor names. There has been no deployment.

## Findings and disposition

| Severity | Finding | Action |
| --- | --- | --- |
| Critical | No reproducible progression blocker or incorrect reference result found | Keep the original solver, objectives and restoration rules |
| Important | main.c could not link locally because the terminal display and waveform functions were missing | Recovered display.c and waveform.c unchanged from the original sibling Circuit Analyzer project. Compiled with strict warnings and ran the 230 V, 50 Hz terminal example to normal exit |
| Important | Unreadable saves showed a replacement label but skipped the confirmation checkbox | Require explicit confirmation for both valid and unreadable slots. Test cancellation, blocked submission and replacement |
| Important | Returning to a recent region rebuilt deterministic terrain and baked scenery every time | Cache five recent backgrounds, give Phaser its own canvas and clear the cache on scene shutdown. The maximum additional raw RGBA storage for five outdoor backgrounds is about 7.7 MB. Lighting, actors, collision and story state still refresh |
| Minor | The gate test read a fixed sorted element as the median | Compute the middle value or average the middle pair |
| Minor | Root-relative production paths, missing icon and limited academic context | Use relative asset paths, a local SVG favicon, the full page title, Project Information and five lab-only demo controls |
| Optional | Vite warns about the main chunk above 500 kB | Retain the warning. Phaser is needed immediately. Defer a split until measurements on the intended deployment justify it |

## Electrical verification

The Stage 1 archive supplied byte-identical single_phase.c, three_phase.c, circuits.h, test_circuits.c, native/wasm_bridge.c, tests/reference.c and public/wasm/circuits.wasm. The separately available original terminal project matches main.c and circuits.h byte for byte. The calculation and regression files there differ in line endings only. No edits to the calculation engine or bridge. Rebuilt Wasm is 18,243 bytes with SHA-256 B6F018C884549F874DFA3E97BD91760848C86BCC3B3CE8E53E2F5BE0F6781610.

GCC C11 with -Wall -Wextra -Wpedantic -Werror and -O2 produced 43 PASS entries, including 13 rejected inputs, and zero failures. The native reference and browser compared 15 numbers and two undefined fields. Browser rejection tests include missing supply, nonfinite, negative, zero, overflow and conversion underflow. See [hand calculations and implementation](PROJECT_EXPLANATION.md).

| Instrument | Independent targets checked |
| --- | --- |
| AC-01 | 230 V, 50 Hz → 325.269 V peak, 650.538 V pp, 20 ms and 314.159 rad/s |
| CA-02 | Pure R, L, C at magnitude 20 Ω → 5 A. RL, RC and RLC at magnitude 50 Ω → 2 A. The reactive signs are +160, −160 and +160 var. SVG current displacement and triangle orientation agree |
| PG-03 | 400 V, 20 Ω → 8 kW star and 24 kW delta. Star RL → 1920 W, +2560 var. Delta RC → 5760 W, −7680 var. Three traces separated by 120° |
| RF-04 | 100 mH and 100 µF → 50.329212 Hz. With 10 Ω, 10 A at resonance. Ideal R = 0 → undefined I₀ and PF₀ |
| OS-05 | 230 V, 5 A, +30° → 325.269 V and 7.07107 A peaks. Current starts at −0.5 of peak. The downwards SVG axis puts it at 152 instead of centre 111. Also checked −90°, invalid +91° and three phases |

The production instrument path uses the same C exports through the WebAssembly bridge for previews, presets, submissions and save verification. Mission constants are acceptance criteria. TypeScript samples and renders waveforms and converts units. It has no second circuit solver.

## Gameplay and persistence

Edge Playwright used normal keyboard and form controls for two full runs. The harness reads scene data for routing, waits and assertions. It runs with Shift, knows the route, enters values automatically, captures screenshots and reloads at checkpoints. These durations are not estimates of first-time human play.

- Default text with all films enabled, waiting through each page reveal and a 650 ms pause before advancing, reached the ending in **343.554 s** and finished the post-ending railway and village trip in **347.259 s** from New Journey.
- Instant dialogue with all films enabled reached the ending in **192.874 s** and completed the same trip in **196.025 s**.

Both routes sign as River and check all 23 objectives and eight readings across the five instruments. They include incorrect measurements, repeated and out-of-order submissions, invalidated confirmations, the closed trail, restoration films, Evelyn’s recording, Sol, the ending, expanded credits and continued exploration. Separate automated scene checks cover 68 gate traversals, eight outdoor maps, nine interiors, 14 distinct residents and all 20 discoveries. These additional checks use scene methods and include optional areas outside the timed route.

Continue and refresh were checked during exploration and in each chapter, including after accepted Star, baseline and scope readings. During generator restoration the prior checkpoint survives refresh or dialogue cancellation. The ending commits before the film and refresh resumes free exploration. New Journey confirmation, cancellation, completed saves, altered numbers, invalid JSON, null, wrong version, invalid cursor, missing readings, blocked storage and Free Laboratory isolation were exercised. Storage failure leaves session-only play. Continue resumes at a safe point in the region. There is one local slot per browser origin, without cloud backup. No irreversible softlock reproduced.

## Desktop preview and performance

Production preview blocked requests outside the local origin. Each browser passed the title, project diagram, rack, all five presets after invalid input, small-window horizontal overflow checks, opening skip, keyboard movement input, journal shortcut, reload, Continue and corrupt-slot replacement. No unexpected page or console errors or failed HTTP responses were recorded in these runs. Full adventure automation was on Edge only.

| Browser, headless on Windows | 1366×768 | 1920×1080 | 960×540 | 720×480 |
| --- | ---: | ---: | ---: | ---: |
| Edge 159.0.4402.55 | 2124 | 615 | 860 | 652 |
| Chrome 159.0.8154.59 | 2420 | 768 | 716 | 514 |
| Playwright Firefox 159.0 | 2323 | 1050 | 953 | 860 |

Values are single navigation-to-title-and-font-ready measurements in ms, with the first viewport in a fresh page and other test workloads running. Across 60 opens, automated click-to-visible-readout times ranged from 89 to 1197 ms including automation and scheduling. Tall panels scroll. Safari was unavailable. These were browser viewports, without physical device or projector testing. Travel requires a keyboard. No touch movement.

- The world test timed 34 outbound gate activations with a median of 110.4 ms and maximum 331.2 ms. A separate all-map run made 51 setup calls with median 41.6 ms, p95 163 ms and maximum 217.3 ms. Cold setup can still cause a visible hitch.
- In the controlled Hydro/Forest comparison, 56 forced misses measured 131.7 ms at the middle sample and 181.2 ms p95. The 48 warm entries measured 37.7 and 65.5 ms. Four Phaser textures stayed active. Across four batches of 26 changes, forced-GC snapshots showed one document, 97 DOM nodes, 82 event listeners and 8.98–9.44 MB JS heap. The terrain cache cleared on exit. This bounded check cannot rule out long-session or native audio memory leaks.
- The synchronous stress batch blocked rendering for a 5678.2 ms outlier. That batch forces 84 scene setups without yielding. A separate settled 180-frame Hydro sample measured 16.7 ms at the middle, 16.8 ms p95 and 17.5 ms maximum. Headless requestAnimationFrame timing does not measure physical display performance.

## Sound and film

Re-rendered all eight 13-second review excerpts with the score code. Linear sample peak and RMS were measured before PCM encoding, with the excerpt gain and fade. These are signal checks only.

| Theme | Peak | RMS |
| --- | ---: | ---: |
| A Letter from the Mountains | .1934 | .0309 |
| Welcome to Pinehaven | .1831 | .0313 |
| Beyond the Pines | .2152 | .0322 |
| Machines and Memories | .1835 | .0292 |
| The Forgotten Frequency | .2306 | .0288 |
| Above the Clouds | .2069 | .0334 |
| The Last Signal | .1766 | .0343 |
| Every Light Has a Story | .1955 | .0319 |

The eight-bar score varies the accompaniment on alternate passes. Nearby areas reuse music. A change stops old scheduling, fades the previous gain and disconnects it while the new layer rises. The suite checked trusted-gesture autoplay, signal presence, independent levels, mute, settings persistence, reduced motion, 15 instrument cycles, 24 area changes, unavailable Web Audio, automatic and manual skipping, and repeated restoration and ending playback. Simulated visibility events suspended and resumed a real AudioContext twice without changing the song or context. Edge CDP freeze and activate returned running audio. Neither that operation nor Firefox headless tab switching produced a real hidden event. A physical tab-switch test remains on the owner checklist.

Sampled opening, repair, archive, ending and credits frames showed readable text at desktop capture size. Human judgments about volume comfort, effect balance, repetition, crossfades, pacing and projector legibility remain open. Use the [owner checklist](PLAYTEST.md).

## Distribution and presentation

The production folder has 13 files totalling **2,048,455 bytes**, including 1,608.32 kB JS (392.67 kB gzip) and 26.89 kB CSS. Retain the relative directory tree, a trailing slash on directory URLs and HTTP serving. Present.cmd served the title and application/wasm successfully on loopback port 4173. No external requests were needed. The preview tests used local HTTP with nonlocal requests blocked, without physically disconnecting the machine.

Inspected production files for local account and workspace paths, key and token patterns, source maps, the diagnostics label and development scene access. No project secrets, developer identity or absolute workspace paths were found. Third-party notices remain. Deliberately blocking the Wasm and atlas separately in Firefox produced the respective error messages. Restoring requests and reloading recovered the title. The loading status, error handling, editable credits and [art and audio inventory](ART_AUDIO_LICENSES.md) were reviewed. Runtime packages are Phaser 3.90.0, its EventEmitter3 5.0.4 dependency and @fontsource/jersey-10 5.3.1. Tooling includes TypeScript 5.9.3, Vite 6.4.6, playwright-core 1.65.1 and optional Zig 0.13.0. See package-lock.json for the full dependency tree. No new npm dependency.

See the [five-minute presentation and terminal commands](DEMO_GUIDE.md), [42 viva questions](VIVA_GUIDE.md) and [project explanation](PROJECT_EXPLANATION.md). Project Information stays outside the adventure. All five Free Laboratory presets populate real inputs and rerun the instrument. The story tuner still starts at 40 Hz.

## Reproduction and changes

The full npm test command exited 0 after the game changes, including the rebuilt Wasm, TypeScript check, production build, browser comparisons, world, story, instruments, journey and sound. The additional paced, visual, soak, preview and theme checks also completed. Run from a prepared checkout with GCC, Zig and Edge available. The extra Firefox run uses a Playwright test browser, which is unnecessary for presenting.

```powershell
npm.cmd test
node tests/journey.mjs --paced
node tests/visual.mjs --rc
node tests/soak.mjs
npm.cmd run samples
$env:CHANNELS = "msedge,chrome,firefox"
node tests/release.mjs
```

- Added Present.cmd, display.c, waveform.c, public/signal.svg, src/ui/project.ts, tests/release.mjs, tests/soak.mjs and docs/{STAGE_8,PROJECT_EXPLANATION,VIVA_GUIDE,DEMO_GUIDE,PLAYTEST}.md.
- Modified README.md, docs/DEVELOPMENT_STATUS.md, index.html, vite.config.ts, scripts/compile.mjs, src/game/scenes/{index,World}.ts, src/instruments/bench.ts, src/styles/finish.css and tests/{journey,sound,visual,world}.mjs.
- Generated build/Stage-8-audit.zip separately from the 70 PNG captures in 18 verified ZIPs under build/Stage-8-visuals. Open build/Stage-8-review.html locally to browse them. The review archive excludes build output, screenshots, toolchains, node_modules and executables. The original compiled Wasm remains included.
