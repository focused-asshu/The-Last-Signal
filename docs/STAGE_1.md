# Stage 1 technical review · 15 December 2026

The project now boots into an original pixel-art title, initializes the supplied C engine and opens a development diagnostic scene. Production exposes a temporary endpoint. Stage 2 is awaiting independent review and owner approval.

## File inventory

All source and documentation entries are new except the six marked originals. No original files were modified. Git was initialized locally without a commit or remote.

```text
The Last Signal/
  circuits.h                  original
  main.c                      original console client
  single_phase.c              original
  three_phase.c               original
  test_circuits.c             original
  test_circuits.exe           original, ignored
  .gitignore
  README.md
  index.html
  package.json
  package-lock.json
  tsconfig.json
  vite.config.ts
  native/wasm_bridge.c
  scripts/compile.mjs
  public/
    wasm/circuits.wasm
    licenses/
      eventemitter3.txt
      jersey-10.txt
      musl.txt
      phaser.txt
  src/
    main.ts
    game/
      landscape.ts
      scenes/index.ts
    electrical/engine.ts
    ui/diagnostics.ts
    styles/game.css
  tests/
    browser.mjs
    reference.c
  docs/
    GAME_DESIGN.md
    DEVELOPMENT_STATUS.md
    STAGE_1.md
    diagnostics.png
    title.png
  build/                      ignored test outputs
  dist/                       ignored static production build
  node_modules/               ignored installed packages
```

## Reproduction

Windows x64, Node 20.18.0, npm 10.8.2, GCC 16.2.0, Zig 0.13.0. Direct npm versions from the lockfile are Phaser 3.90.0, @fontsource/jersey-10 5.3.1, TypeScript 5.9.3, Vite 6.4.6, playwright-core 1.65.1 and optional @ryoppippi/zig-win32-x64 0.13.0.

Use `npm.cmd ci` for a clean installation. Run `npm.cmd run dev` to launch the game. The full `npm.cmd test` sequence runs `npm.cmd run test:native`, `npm.cmd run build:wasm`, `npm.cmd run build` (including `npm.cmd run check`) and `node tests/browser.mjs`. Launch the static build with `npm.cmd run preview`. See [README](../README.md) for prerequisites and architecture.

## Executed checks

Dependency installation via npm install succeeded. The original native suite was freshly compiled and executed with 43 passes and zero failures. The complete npm test command exited 0.

The browser compared 15 numeric outputs against separately compiled direct C calls within 1e-10 times max(1, absolute browser value). It also checked the brief's rounded targets within 0.0005, both phase signs and two explicit nulls. All cases used 50 Hz.

| Input | Browser result rounded for review |
| --- | --- |
| AC 230 V | 325.269119 V peak, 0.02 s |
| 100 V, 20 Ω | 5 A, 500 W |
| 100 V, 30 Ω, 127.323954 mH | 50 Ω, 2 A, 0.6 lagging, 120 W, +160 VAR |
| 100 V, 30 Ω, 79.577472 µF | 2 A, 0.6 leading, −160 VAR |
| Star 400 V, 20 Ω per phase | 8000 W |
| Delta 400 V, 20 Ω per phase | 24000 W |
| 100 V, 10 Ω, 100 mH, 100 µF | 50.329212 Hz |
| Same with 0 Ω | I0 and PF0 both null |

Ten invalid API cases passed, covering missing values, infinity, zero frequency, negative resistance, NaN, conversion underflow, zero impedance, invalid connection, missing resonance components and overflow. Blank voltage was rejected through the form.

Headless Microsoft Edge passed Vite development and production preview via their programmatic server APIs. Verified title, Enter/Escape, production pointer navigation, canvas width at 375 px, byte equality of both served modules, error handling on simulated HTTP 404 and no uncaught page errors. Production also passed a direct Wasm streaming load and peak voltage check. [Title screenshot](title.png) and [diagnostic screenshot](diagnostics.png).

## Issues and limits

- No existing Git repository. Initialized one. Emscripten and Zig were absent from PATH. Used the pinned local Zig package. An early compile while npm was still extracting Zig failed to find its installation directory. It succeeded after installation. No Python dependency was needed.
- The WASI reactor imports random_get. The loader supplies it with browser crypto. Stripping debug sections reduced the module from 658,557 to 18,243 bytes.
- Type checking and static build passed. Vite warns about the Phaser-containing JS bundle at 1,488.32 kB minified, 342.94 kB gzip. Profile loading before release. Fonts and Wasm are local. Refresh the binary explicitly after C changes.
- Only Edge on Windows was exercised. Physical phones, other browsers and Vercel hosting remain untested. No public deployment. The diagnostic form displays raw field names and is excluded from production.
- No outstanding Stage 1 technical blocker. After approval, validate one station map with player scale, collision and camera follow before building more areas.
