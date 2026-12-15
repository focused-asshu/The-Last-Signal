# Stage 2 review · Frostpeak Valley

Implementation complete for independent review. Stage 1 was approved. Stage 3 has not begun. No public deployment.

## Play and navigate

From the project root run `npm.cmd ci` on a clean checkout, then `npm.cmd run dev`. Open the printed URL. New Journey starts at the station door. Use WASD or arrows, hold Shift to run and press E when prompted. M opens the map and Escape closes it or toggles pause. The development pause menu retains electrical diagnostics.

```text
Station — Village — Forest — Mirror Lake — Research — Observatory
             |         |
        Distribution — Hydro
```

Follow paths to their end signs. Press E there to travel. Mid-route signposts open the illustrated map. Locations below use the filenames in the separate screenshot archive. The map screenshot is map.png.

| Region | What to look for |
| --- | --- |
| station | Platform, train, crossing, luggage, waiting room and eastern village trail |
| village | Cottage northwest, café and market at the central square, community hall, store and mechanical workshop to the southeast of the square |
| forest | Two river crossings, high clearing off the northwest path, southern path to Hydro |
| lake | Southern shoreline route, pier, bench and reflected peaks |
| hydro | Waterfall channel, intake wheel, pipes, pedestrian crossing and service yard |
| grid | Transmission poles, fenced transformer banks and control building |
| research | Overgrown boarded facility and sealed hatch for the future laboratory |
| summit | Snow terrace, cliffs, telescope dome, auxiliary buildings and overlook |
| waiting | Ticket counter, benches, baggage and stove |
| cottage | Bed, work desk, bookshelf, plants and stove |
| workshop | Tool boards, service pad, bench, parts and equipment |

All eight outdoor maps have 50 × 30 ground tiles of 16 × 16 pixels, or 800 × 480 pixels. The three interiors are 480 × 270 pixel rooms matching the logical viewport. They use pixel-aligned floorboards and props rather than a forced fractional tile row. Actors use 24 × 32 frames.

## Architecture

- The Phaser scene sequence is Boot, Preload, Title, World. Title retains its original artwork with a bounded ridge index. The original initialized Engine passes into World. There is one active region. Each change destroys the previous display list, replaces the ground texture and collision mask, and resets the per-region effects list. The small shared atlas stays resident.
- maps.ts is a typed custom map format. Coordinates are native pixels at the feet of props. Polylines describe trails, polygons define water, and rectangles define paving, bridge decking and groves. Layouts and connections are authored. Seeded scattering is limited to terrain variation, boundaries and designated vegetation. ground.ts bakes the ground, terrain transitions, shadows and static decorations. Buildings and tall foreground objects sort by foot Y. Overlapping tall objects fade when the player is behind them.
- Canvas is retained for compatibility and consistent integer-pixel rendering. The current effects use atlas sprites, lightweight particles and a cached canvas, with no shader requirement. AUTO could switch to WebGL and add texture uploads for regenerated canvases. Reassess WebGL when lighting or shader effects are needed. No GPU comparison benchmark was run. Phaser Scale.FIT and CSS container units fit the 480 × 270 view. Camera scroll is bounded, rounded and exponentially damped with a 65 ms time constant. Upper terraces expose more sky.
- The movement solver normalizes input, takes at most one pixel per axis per substep and resolves X then Y for sliding. Speed is 86 px/s walking or 145 px/s running. A 60 ms delta cap limits jumps after stalls. The engineer has two idle, four walk and four run frames per direction.
- layout.ts generates a byte collision mask with scanline water fills, deck cutouts and solid prop footprints. Nine samples cover the 11 × 7 foot area. Map limits and room exit walls constrain travel. Gate actions resolve the reverse link's arrival point and validate it before play. Input uses key-down events for short interactions and held keys for movement.
- interactions.ts exposes nearest-action selection, labels and callbacks. Maps include NPC, mission and optional instrument anchors. Session state tracks visited regions on the map. Future features can register actions without modifying the movement solver. There is no persistence, dialogue or quest simulation.

## Assets and credits

All Stage 2 world, engineer and travel-map art was authored for this project using the pixel routines in scripts/art and scripts/art.mjs. No external game art or audio was used. Run `npm.cmd run art` with installed Edge to regenerate public/art/valley.png and valley.json. The repeat generation test produced the same PNG hash here. The 1024 × 663 atlas holds 148 frames. Jersey 10 from Fontsource remains the UI typeface under the SIL Open Font License. Its notice and the existing Phaser, EventEmitter3 and musl notices are in public/licenses. No new runtime dependencies.

## Executed verification

The final `npm.cmd test` passed on Windows x64 with headless Microsoft Edge. The production preview was started locally via Vite. See README for compiler and browser requirements. `npm.cmd run test:world` reproduces the exploration checks and 12 PNGs in build/screens.

- Native GCC regression suite reported 43 passes, zero failures. The rebuilt Wasm SHA-256 matched Stage 1, B6F018C884549F874DFA3E97BD91760848C86BCC3B3CE8E53E2F5BE0F6781610.
- All 15 numerical outputs matched the direct native reference within the existing tolerance. Both undefined resonance values were null. Invalid API cases, blank UI input, server asset equality, simulated 404 handling and production streaming AC calculation passed. tests/browser.mjs now navigates through pause to the same diagnostic panel.
- New Journey, map, Escape, pause freeze, resume, E entry and exit, four keyboard movement directions, walk/run/idle frame selection, camera follow, right edge clamp and narrow viewport resize were exercised. Equal cardinal and diagonal distances were checked with the actual movement function. Camera coverage was not an exhaustive sweep of all edges.
- In browser, a 4 px flood fill tested reachability from each map focus to all arrivals, interaction ranges and future anchors. All 22 directed links were activated and reversed for 44 changes. These checks drove the actual action callbacks from test positions. They did not use keyboard navigation for the entire route. All three bridges passed. Targeted checks covered the station wall, pine, rock, stream, lake, dock, transformer, fence, cliff and map bounds.
- Screenshots were captured in the running development game at 960 × 540. The test selects review positions for each region. Visual review prompted camera framing, sign direction, interior detailing, foreground fading and snow palette adjustments. A short Escape key press initially failed with frame polling. Key-down events fixed it.
- A first timing run showed approximately 145 ms median region setup. Scanline water fills and a single terrain pixel buffer reduced the final run's median to 52.7 ms, maximum 76.3 ms across 22 timed changes. These are synchronous setup times in development, excluding presentation. No long-session memory profile, sustained FPS test, physical mobile test or cross-browser comparison was run.

## Static production output

Type checking and Vite production build passed. The final dist directory contained 1,719,265 bytes. JS was 1,511,360 bytes (352.70 kB gzip), CSS 2,789, HTML 459, atlas PNG 129,577, frame metadata 23,442, Wasm 18,243, font files 7,320 and 13,276, and license files 12,799 bytes combined. Vite still warns about the large Phaser-containing JS chunk. Static assets are local.

## File tree and change inventory

Plus indicates new, asterisk indicates modified. Unmarked files carry over. Build outputs and dependencies are ignored.

```text
The Last Signal/
  .gitignore  README.md*  index.html  package.json*  package-lock.json
  tsconfig.json  vite.config.ts
  circuits.h  main.c  single_phase.c  three_phase.c  test_circuits.c
  native/wasm_bridge.c
  public/
    art/valley.png+  valley.json+
    licenses/eventemitter3.txt  jersey-10.txt  musl.txt  phaser.txt
    wasm/circuits.wasm
  scripts/
    compile.mjs  art.mjs+
    art/buildings.mjs+  engineer.mjs+  outdoors.mjs+  props.mjs+
  src/
    main.ts*
    electrical/engine.ts
    game/
      landscape.ts*
      scenes/index.ts*  World.ts+
      world/ground.ts+  interactions.ts+  layout.ts+  maps.ts+
    styles/game.css*
    ui/diagnostics.ts  travel.ts+
  tests/browser.mjs*  reference.c  world.mjs+
  docs/
    GAME_DESIGN.md  STAGE_1.md  STAGE_2.md+  DEVELOPMENT_STATUS.md*
    diagnostics.png  title.png
  build/screens/  (12 generated PNGs, supplied separately)
  dist/  node_modules/  (local only)
```

## Limits and recommendation

Some building families share roof, stonework and window motifs. Interiors share a room outline. The panorama is static, water uses a simple reflection and ripples, and lighting is painted. The train is stationary. Only the three listed interiors open. The valley map is schematic and shows regions without fast travel. Keyboard input is required. No final weather, soundtrack, story restrictions or laboratory access.

After owner approval, start Stage 3 with Mira at the station. Validate prompt priority when an NPC is near a door, character depth and movement suspension during conversations. Recheck the existing navigation and electrical suites before expanding the cast.
