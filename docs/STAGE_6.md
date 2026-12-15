# Stage 6 • Frostpeak visual review

## Audit and priority order

Before editing the game, tests/visual.mjs captured all 17 focus views, the five units and interface screens. The baseline includes the ending, archive, restored village and portrait sheet from the Stage 5 suite. Same focus coordinates and viewport sizes are used for comparison.

1. Make power state legible. Bright meters and uniform midday light hide progress. Separate working lamps from dormant machines and give each district its own ambient colour.
2. Improve place recognition. Identical gables, square tile seams, crowded tree lines, straight banks and vacant industrial paving compete with small path signs. Preserve footprints and gates. Use architecture, verge planting, cable runs and water details to ground buildings.
3. Break up the repeated timber rooms, diamond rugs and warehouse floors. Give workspaces specific equipment and personal objects. Keep the walking plane readable.
4. Refine the broad, similarly proportioned faces and stiff silhouettes at their existing native resolutions. Keep fine details on portraits and strong shapes on 24 × 32 actors.
5. Unify the plain letter form, heavy HUD, menus and muted equipment panels. Improve focus feedback and mission confirmation. Verify keyboard play, narrow layouts, motion preferences and cost before packaging.

## Changes and comparison guide

The visual packages contain paired browser screenshots at the same map focus. The saved mission differs where an area is story locked. Original PNG captures remain in build/before6 and build/after6. For upload, tests/gallery.mjs encodes full-size WebP copies at quality 0.96 and embeds them in standalone local HTML pages. Extract and open a page, then select any frame to enlarge it. The gallery is independent of the game and makes no network requests.

| Location | Before | Stage 6 |
| --- | --- | --- |
| Pinehaven Railway | Repeated timber and dark lower windows | Lit station, dormers, platform trusses, festival flags, ballast trim, steam and drifted snow |
| Village | Similar gables, open verges | Shutters, café cup sign, window boxes, chimney stacks, planting beds, pennants, warm daylight after distribution |
| Forest | Uniform cones and stark river outline | Asymmetrical crowns, deeper shade, log undergrowth, scattered flowering clearings and stream eddies |
| Mirror Lake | Straight bands on water | Morning haze, gradient depth over the reflected peaks, bank glints, ripple rings, shore pads and dock throws |
| Hydro | Static falling water, empty paving | Moving streaks and foam, powerhouse windows, channels, vents and a powered wheel |
| Distribution | Flat yard and repeated transformer fronts | Cable trenches, grilles, copper fins, working indicators and live equipment light |
| Research | Anonymous closed factory | Crooked receiving aerial, cracks, weathered signal plaque, brush and cooler shadows |
| Summit | Daylight dome with glowing windows | Twilight ridges, frosted viewpoint rail, dark glass before calibration, beacon, aurora and window light afterwards |

The four domestic and public rooms use separate finishes. The station waiting room has a departure board and safety stripe. The cottage has tied curtains and woven trim. The shop has stock bins and price boards. The café has chequered tile, pendant lights and a paper garland. Workshop gauges, oil marks, cold conduits and three-colour routing distinguish the workshop, turbine hall and dispatch room. Personal prints, scattered papers, creeping growth and a faded survey circle tie the laboratory to the observatory’s brass celestial rug.

Portraits use a cool background, clearer eye highlights and cheek shading, freckles, work stains and matching star jewellery for Iris and Evelyn. The original two expressions per character remain. Small sprites have coat seams, badges, scarves, brighter eyes and backpack details. The cat has a curling white-tipped tail, markings and a bell. The world uses the original directional frame cadence, with the engineer’s idle bob suppressed under reduced motion.

Brass borders, enamel buttons and railway stationery unify the title, confirmation letter, dialogue, journal, map, pause and ending. Continue identifies the saved engineer and region. The objective is a journal shortcut. A compass and separated goal marker leave the map footer legible. All units share dark housings, bevelled knobs, amber input wells and a green verification strip. Pressing Calculate lights the pilot. Mission feedback is also announced via a polite live region. No formulas, waveform parameters or acceptance fixtures changed.

## Rendering and sources

The renderer remains Phaser Canvas at 480 × 270. The seeded art pipeline draws original shapes into public/art/valley.png. scripts/art/detail.mjs uses clipped local coordinates to paint existing frames. Atlas layout and metadata remain byte-identical. No external art or new dependency was added. Existing license files in public/licenses cover the bundled font and software. No reference-game sprites, samples or recordings were used.

Static props, flooring, planting, contact shadows and water colour are baked by ground.ts and scenery.ts when the area opens. atmosphere.ts creates one transparent area-sized canvas with a regional colour wash, cuts out soft pools with destination-out, then adds coloured spill and a restored summit sky. It sits above scenery and actors but below snow. lights.ts handles local occlusion of dead meters and unlit glass, live bars, wheels and lamps. Both read the same Journey milestones. The old ground and ambience textures are released on each transition and shutdown. Effects use elapsed time during walking. The browser’s reduced-motion setting freezes the scenery clock and suppresses decorative CSS movement and the submit pulse. Walking and resident patrols remain functional.

The timeline, dialogue length, landmarks, optional discoveries, coordinates and movement speeds are unchanged. No waiting gates were added. Fifteen minutes remains a first-time play target. An accelerated control test cannot establish human pacing.

## Asset and build measurements

- Atlas image 271,740 bytes, up 13,879 from Stage 5. JSON 89,136 bytes. Dimensions 1024 × 1333 across 551 frames. Two builds generated SHA-256 C5172A19ECA434A6671DF1A7B834ECC2DC24BD4FF5503FF4413E6523994613B3 for the PNG.
- Production output 2,021,006 bytes. JavaScript 1,585.49 kB or 383.61 kB gzip. CSS 22.54 kB or 7.03 kB gzip. Vite still flags the size of the Phaser chunk. Static hosting and the Wasm path are unchanged.
- The world regression recorded an 84.8 ms maximum for its reported gate setup sample. The separate visual benchmark measures all regions over three passes.

## Verification

The full npm.cmd test run passed in Edge on Windows. Native C reported 43 passes and zero failures. WebAssembly matched the 15 native numerical references and two undefined cases. The C sources, bridge, Wasm binary, module bindings, collision layout, map definitions, dialogue scripts and mission targets are unchanged from the Stage 5 archive. Development and production preview startup, Free Laboratory, the five benches, narrow controls, 68 route transitions, collision, resident interactions and journal tests passed.

The end-to-end test completed all 23 objectives in 85.885 seconds with automated running, instant text and form entry. It tested incorrect values, repeat attempts, every chapter reload, the summit lock, the ending, free exploration, damaged saves, blocked storage and laboratory isolation. The full adventure ran in development. Preview checks covered startup, menus, entering the world and the laboratory. Additional 390 × 844 preview checks showed no horizontal overflow on the title, letter, dialogue or journal.

After the complete test run, node tests/visual.mjs restored two real saves exported by tests/journey.mjs. It verified the seven restored scene predicates after Continue, captured the matching camera views and tested a live switch to and from the browser’s reduced-motion preference. The hydro effect sample stayed fixed under reduction and changed again after resuming. Before and after browser frames were visually reviewed, including the restored summit, powered meters, village, menu, narrow views and ending. The earlier visual baseline uses development scene entry to view locked areas, so an Unsaved label can appear in the old summit views. The pause screen includes the development-only diagnostic button.

- 51 consecutive setup calls across the 17 maps measured 17.7 ms median, 119.6 ms at the 95th percentile and 149.1 ms maximum. The Phaser texture registry stayed at four keys. This checks texture replacement, not total heap use.
- The first 90 browser frame intervals after that synchronous stress loop measured 16.7 ms median and 16.9 ms at the 95th percentile. The maximum was 2,714.2 ms across the batch. A separate restored Hydro sample after ten warm-up frames measured 16.6 ms median, 16.9 ms at the 95th percentile and a 133.2 ms maximum over 120 intervals. These are requestAnimationFrame intervals, not GPU timings. Area entry can briefly hitch.
- The review index at build/Stage-6-review.html links 14 standalone visual ZIPs and their local pages. All 82 comparison images decoded and each page opened its enlarged view in Edge. Each ZIP was reopened and hash-checked. The largest visual archive is 903,755 bytes. The galleries require no server.

## Inventory

Added scripts/art/detail.mjs, src/game/world/scenery.ts, src/story/atmosphere.ts, src/styles/finish.css, tests/visual.mjs, tests/gallery.mjs and docs/STAGE_6.md.

Changed scripts/art.mjs, scripts/art/{engineer,outdoors,people}.mjs, public/art/valley.png, src/main.ts, src/game/scenes/{World,index}.ts, src/game/world/ground.ts, src/instruments/bench.ts, src/story/lights.ts, src/ui/travel.ts, tests/journey.mjs, README.md and docs/DEVELOPMENT_STATUS.md. Generated reports, review images, saved test fixtures and packages stay under build.

## Limitations and next stage

No physical phone, cross-browser matrix, long-duration memory profile or human pacing study was run. Movement requires a keyboard. Small portrait displays benefit from landscape orientation. Lighting uses baked spill and simple shadows. It does not simulate ray occlusion. Network-free comparisons are compressed and may soften very fine pixel edges. Timing samples describe this headless environment only.

After approval, Stage 7 could map the three-note call to the archive and closing exchange, use quiet changes in ambience as power returns, and provide independent sound controls and skippable captions. No music, sound design, cinematics or deployment are part of Stage 6.
