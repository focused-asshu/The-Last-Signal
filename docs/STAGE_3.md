# Stage 3 · People of Frostpeak Valley

## Play

From a clean checkout, run `npm.cmd ci` and `npm.cmd run dev`. Select New Journey. Mira meets the visiting engineer on the platform. An initial press of E, Space or Enter finishes a partially revealed line. A second press advances. Choose with arrows and Enter or click an answer. Escape leaves a conversation without recording completion. The Instant text toggle lasts for the current browser session while the scene is reused and defaults to the browser's reduced-motion preference.

Walk with WASD or arrows and hold Shift to run. Face a person or object and check the E prompt. J opens the journal. Select a section and scroll the entries. M opens the illustrated map. Escape closes an overlay or pauses walking. All routes are open. To visit the café, enter the red-roofed building at the village square. The general store is southwest of the square. The main hydro building, the grid control building and the observatory dome have new entrances.

## Cast

| Character | Where | Detail |
| --- | --- | --- |
| Mira | Station platform | Stationmaster, red cap and gold scarf |
| Professor Rowan | Hydro plant exterior | Grey-haired engineer listening to the generator |
| Elias | Mechanical workshop | Mechanic with overalls and work gloves |
| Finn | Forest west of the upper bridge, also by the lake dock approach | Adventurer with a backpack |
| Luna | Café | Apron, rolled hair, warm rolls and village stories |
| Arthur | Distribution yard | Technician in a yellow safety helmet |
| Nora | Outside the abandoned building | Headphones and portable radio |
| Iris | Observatory control room | Astronomer with a braid and notebook |
| Dr. Evelyn | Field notebook near the sealed hatch and photo on the observatory desk | Archival speaker only |
| Pip | Station waiting room | Passenger with a concertina |
| Tess | General store | Shopkeeper who extends credit |
| Sol | Village square | Retired postmaster |
| Kit | Forest near the western fork | Forester checking on owlets |
| Ren | Hydro control room | Plant attendant on lunch duty |
| Bea | Mountain terrace | Traveller waiting for the fog to lift |

Finn shares a single character identity at both stops. Cats blink and flick their tails in the waiting room, square and café.

## Dialogue samples

**Elias** — “If you’ve brought another dead motor, it can take a number.”

**You** — “I came to borrow a pair of gloves.”

**Elias** — “Top drawer. The lined ones. And take the hand warmers before I change my mind.”

**Nora** — “Shh. Three ticks, a long breath, then three more. My radio only does it near this wall.”

**You** — “Could it be interference from the grid?”

**Nora** — “I thought so too. Then the whole valley went dark and the ticks kept coming.”

## Architecture and file inventory

### New files

- src/game/people/cast.ts holds character identities, titles, journal descriptions, per-region spawn points, facing, patrol endpoints, interaction ranges, dialogue keys and optional flag requirements. behavior.ts spawns active residents, updates depth, faces the player and resolves collisions using the shared movement solver. Motion pauses in overlays and resumes in exploration.
- src/game/people/lines.ts contains original first meetings, revisits, conditional lines, multiple speakers and choices. conversation.ts manages reveal progress, selected response, branch insertion and a single completion or cancellation callback. journal.ts holds deduplicated session entries.
- src/game/world/discoveries.ts defines 19 optional objects. These include the railway schedule, village notices, mechanics’ tools, letter, register, log, radio, field notes, photo and star chart. Seven are filed as notes. Other finds go to observations.
- src/ui/dialogue.ts paints atlas portraits and renders the dialogue and inspection panels. src/ui/journal.ts builds the notebook. src/styles/story.css supplies parchment, wood borders, choice highlights and narrow-screen adjustments.
- scripts/art/people.mjs and scripts/art/rooms.mjs contain original pixel drawing routines. tests/story.mjs covers character interactions, reachability and UI, and generates the portrait sheet from the live atlas. docs/STAGE_3.md records this stage.

### Updated files

- src/game/scenes/World.ts coordinates mutually exclusive walk, dialogue, journal, map, pause and diagnostic modes. Held movement uses Phaser keys. Discrete commands use one non-repeating keyboard handler removed on shutdown. The active scene replaces the per-region action list, residents, effects and display objects together. Completion emits conversation-complete or discovery for future integrations.
- src/game/world/maps.ts and ground.ts add five rooms and connections. The café has tea tables and a stove, the store has stocked shelves, the two control rooms have distinct meter and cable arrangements, and the summit room includes a telescope and chart. src/ui/travel.ts resolves interior markers through their exit gates.
- src/game/world/interactions.ts selects in-range actions by distance and facing alignment. A directly faced target receives a ten-pixel advantage. Equal scores retain registration order. The HUD and E use the same selector.
- scripts/art.mjs, public/art/valley.png and public/art/valley.json extend the shared atlas. src/main.ts imports story styles. package.json adds the story test. tests/browser.mjs and tests/world.mjs account for the arrival dialogue and station residents. README.md and docs/DEVELOPMENT_STATUS.md reflect the controls and checkpoint.

## Art, credits and limits

All new portraits, sprites, animals, furniture and equipment were drawn as original pixel art in the project's existing offline atlas compiler. Run `npm.cmd run art` to regenerate. The atlas has 551 frames at 1024 × 1333. The separate sheet shows one expression for each of 16 identities including the player. Two portrait variants per identity are available. Walking characters have four directions, two idle and four walk frames per direction. Evelyn has art frames but no resident definition. No external character assets, new packages or online services were added. The existing Jersey 10 typeface is covered by its bundled SIL Open Font License in public/licenses. Dialogue prose uses the system serif font.

The journal resets on New Journey or reload. Objectives and Reference are empty extension points. Patrols are short and local. Finn can be met in either area without a simulated trip between them. Background characters share some clothing and facial motifs. Rooms reuse the existing footprint. The control panels are scenery. No mission progression, final instruments, recording playback, ending, cinematics or public deployment are included. Keyboard movement remains required. Physical phones, non-Edge browsers and long-session memory use were not tested.

## Verification and production build

The final `npm.cmd test` exited 0 on Windows x64 and headless Microsoft Edge. Local development and Vite production preview both loaded the game and electrical module. Vite compiled the static build after TypeScript checks. The dist tree occupied 1,935,845 bytes. The atlas PNG was 257,861 bytes and its metadata 89,136 bytes. The Phaser-containing JS chunk was 1,531.68 kB (361.15 kB gzip) and still triggers the Vite size warning.

- Native GCC tests produced 43 passes and zero failures. All 15 native/browser values, two explicitly undefined fields and the existing invalid input cases passed. The compiled Wasm SHA-256 remained B6F018C884549F874DFA3E97BD91760848C86BCC3B3CE8E53E2F5BE0F6781610.
- The world suite exercised all 32 directed routes and their returns, totaling 64 transitions. It checked the original movement, collision, bridge, camera, resize, pause, map and anchor cases. Fixed review points and direct callback invocation were used to cover every region.
- The story suite used the running development scene to check action reachability with residents present, sprite and portrait frames, all 15 character placements including Finn twice, all 19 discoveries and all 16 journal locations. It simulated patrol steps and checked walkability. The tests drive some actions directly rather than playing every approach with keys.
- Browser inputs checked initial text reveal, repeated keydown suppression, the player reply, instant text, both branches for Rowan and Luna, arrow and pointer selection, escape, conditional return dialogue, player and NPC movement locks, collision with Mira, station door priority, journal, map, title return and a clean restart. A narrow 390 × 844 viewport was checked. An early test found intermittent rapid-key double advancement. Switching single presses to a scene-scoped DOM handler fixed it.
- Reviewed actual Edge captures of the introduction, response panel, journal, notes, archival portrait, five new interiors and narrow layout. Adjusted the photograph placement, resident accessories and conversation facing. Screenshots are delivered separately. The portrait sheet uses actual atlas frames arranged by the test harness. The production preview test is a smoke test and electrical check. Detailed story checks ran on the development server.
