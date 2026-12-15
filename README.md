# THE LAST SIGNAL

Every light has a story.

Stage 8 release candidate for a top-down pixel-art adventure in Frostpeak Valley. Meet 14 residents, explore eight connected regions and nine interiors, and collect observations in your journal.

## Classroom presentation

Prepare once with Node and npm using the quick start below, then run `npm.cmd run build`. Double-click **Present.cmd** in this folder and open [the local production preview](http://127.0.0.1:4173/). Keep the window open, then press Ctrl+C when finished. The generated dist folder, installed dependencies and Node are sufficient offline. The static files need HTTP. For a subfolder, use a URL ending in a slash.

Choose **Project Information** for the academic overview or **Free Laboratory** for immediate access. Each instrument has a **Demo preset** button. Reset on the tuner returns to 40 Hz. Adventure travel needs a desktop keyboard. There is no touch movement.

[Five-minute demonstration and terminal fallback](docs/DEMO_GUIDE.md) · [Project explanation](docs/PROJECT_EXPLANATION.md) · [Viva practice](docs/VIVA_GUIDE.md) · [Human playtest](docs/PLAYTEST.md) · [Release report](docs/STAGE_8.md)

## Windows quick start

Use Node 20.18+ (tested with 20.18.0 and npm 10.8.2) and a modern WebAssembly browser. In PowerShell at the repository root run

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the local URL printed by Vite. Choose Free Laboratory to use any of the five electrical instruments directly, or click New Journey or press Enter to explore. Sign Mira’s letter with a name or use Alex. Continue returns to a safe point in the saved region. Starting over requires explicit confirmation when a saved slot exists. E, Space or Enter reveals and advances dialogue. Choose replies with arrows and Enter or click. Escape leaves a conversation. J opens the journal. Move with WASD or arrows. Hold Shift to run. Press E at doors and trail signs, M for the map and Escape to pause. Follow the path east from the station to Pinehaven. In development, pause and choose Electrical diagnostics to open the Stage 1 bench. PG-03 takes line RMS voltage and per-phase components. OS-05 in three-phase mode takes phase RMS voltage. See [instrument locations, controls and verification](docs/STAGE_4.md).

## Stage 7 audio and cinematics

Audio starts after your first key or pointer interaction. Open Settings from the title or pause menu to adjust five levels, mute, instant text, reduced motion, automatic scene skipping and the optional RF tuning sound. Preferences are separate from the journey slot. No microphone or remote media is used. The game can be completed silently.

Press Escape or choose Skip during a film. Dialogue remains under your control. Complete the conversation following a repair to save its effects. The archive is presented in text with portraits and an original score. Expand Credits & licenses at the ending or continue exploring.

Run `npm.cmd test` for the suite, including the complete timed playthrough and the sound checks. Run `npm.cmd run test:sound` after `npm.cmd run test:journey` to repeat the checkpoint tests. `npm.cmd run samples` and `node scripts/soundscape.mjs` generate review-only audio in build/stage7/audio. The static build plays the original score directly from code. See the [Stage 7 report](docs/STAGE_7.md) and [art and sound notices](docs/ART_AUDIO_LICENSES.md).

## Stage 6 visual review

See the [art and performance report](docs/STAGE_6.md). The game follows the operating system’s reduced-motion preference for scenery and instrument effects. Click the objective tracker or press J to find mission settings. Continue shows the saved name and region.

Run `npm.cmd test` before `node tests/visual.mjs`. The visual check uses saves produced by the keyboard playthrough to capture both stages of restoration and measure frame intervals. Rebuild the original artwork with `npm.cmd run art`. It requires installed Edge or a configured browser channel. No remote art service is needed.

## Story and saves

Follow the HUD and the goal on the map. The journal opens on the current objective and lists your successful tests. At the assigned instrument, use the settings on the work order, press Calculate and follow the prompt above the panel. You can experiment freely. Finish each confirmation conversation to commit the restoration. Escape cancels it and you can repeat the check. After the credits, continue exploring.

One automatic save lives in this browser on this origin. Keep the same host and port when returning. Storage blocked or full? You can still play for this session. Free Laboratory is separate. All repairs are fictional educational simulations using ideal models.

See the [Stage 5 review](docs/STAGE_5.md) for objectives, validation, save recovery, pacing and verification. Run `npm.cmd run test:journey` for the control-driven story test and screenshots in build/journey.

## Build and verify

```powershell
npm.cmd run check
npm.cmd run test:native
npm.cmd run build:wasm
npm.cmd run build
npm.cmd run preview
```

- Native tests require GCC on PATH (tested with MSYS2 UCRT64 GCC 16.2). CC can name another compatible compiler.
- Windows x64 installs Zig 0.13.0 as an optional package. Elsewhere install Zig 0.13.0 on PATH or set ZIG to the executable path. The initial compilation builds libc and may take a minute.
- Run `npm.cmd test` for native tests, a fresh Wasm build, type checking, production build and browser checks. It starts and closes both Vite servers, regenerates screenshots and uses installed Microsoft Edge. Set BROWSER_CHANNEL to chrome for installed Chrome.
- Rebuild Wasm after changing the header, engine or bridge. Keep public/wasm/circuits.wasm under version control. Ordinary dev and production builds use this binary directly. The static output is dist/ with relative asset paths. No server runtime or compiler is needed there. Serve over HTTP, not file URLs.

Run `npm.cmd run test:instruments` after building to check both the development server and the static preview. Images are generated in build/instruments.

## Architecture

- src/instruments contains the shared instrument registry, controls, scientific plots, event contract and display panels.
- src/main.ts configures a responsive 480 × 270 Phaser canvas. src/game/scenes controls boot, preload, title and the world scene. src/game/landscape.ts draws the original static backdrop.
- src/ui and src/styles handle the development form and overlays. Vite removes the diagnostic form from production.
- The supplied C files remain at the root. Only single_phase.c and three_phase.c link with native/wasm_bridge.c. The original console main.c and test executable remain separate.
- scripts/compile.mjs produces a WASI reactor. src/electrical/engine.ts supplies browser randomness, checks exports and initializes it. Named scalar getters copy each valid result synchronously without reading struct memory. No JS electrical fallback exists.
- The API accepts RMS volts, Hz, Ω, mH and µF. TypeScript converts mH and µF to H and F once. Outputs follow circuits.h in SI units, including radians for phi. Positive phi indicates lag. Three-phase results nest phase values. Resonance uses operatingXL and operatingXC for operating reactances, position −1/0/1 for below/near/above, and null for undefined I0 and PF0. Invalid values throw RangeError.
- tests/reference.c provides native comparison values for tests/browser.mjs. The original regression suite is separate.

- src/game/world holds map data, terrain rendering, collision and interaction logic. src/ui/travel.ts renders the illustrated map.
- src/game/people contains cast, behavior, conversations and journal state. Run `npm.cmd run test:story` to test residents and discoveries and generate build/story screenshots.
- Run `npm.cmd run test:world` for the exploration checks and screenshots in build/screens. Run `npm.cmd run art` only to regenerate the shared atlas from the pixel drawing scripts. Both commands use Playwright with installed Edge or the browser named by BROWSER_CHANNEL.

See [design](docs/GAME_DESIGN.md), [progress](docs/DEVELOPMENT_STATUS.md), [Stage 1](docs/STAGE_1.md), [Stage 2](docs/STAGE_2.md) and [Stage 3](docs/STAGE_3.md). Gameplay requires a keyboard.


