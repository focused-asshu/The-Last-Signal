# Stage 4 · Electrical instruments

## Access and controls

Run `npm.cmd ci` on a clean checkout, then `npm.cmd run dev`. Choose Free Laboratory for unrestricted experiments or New Journey to explore. E at the selected equipment opens the same instrument. Escape or the upper-right button goes back to the room or rack. In Free Laboratory a second Escape returns to the title.

| Unit | World location | Use |
| --- | --- | --- |
| AC-01 Generator Diagnostic Unit | Hydro control room, left meter console | RMS supply, sine factors, period and half-cycle versus full-cycle means |
| CA-02 Circuit Analyzer | Workshop, right workbench | Choose R, L, C, RL, RC or RLC. Only the chosen components are active |
| PG-03 Grid Diagnostic Console | Distribution control room, left of the paired consoles | Enter line-to-line RMS voltage and load per phase. Use zero for absent components |
| RF-04 Resonance Tuner | Underground laboratory, central console | Enter the hatch beside the abandoned building. The field notebook is on the nearby crate |
| OS-05 Signal Observatory | Observatory control room, console right of the photo | Choose single or balanced three-phase signals, cycle-locked or fixed timebase, power and hold |

Type values directly or drag the dials horizontally. Tab and arrow keys also operate the dials. Frequency and amplitude dials provide convenient limited ranges. Numeric fields support values beyond those ranges. The RF fine slider covers ±5% of the computed resonant frequency. Its center sets f₀. The near indicator reflects the engine's ±0.1% band.

Changing a value hides stale readings and schedules a new calculation. Calculate measures immediately and Reset restores the unit preset. Formula notes expand below the displays. The oscilloscope's pause control freezes the trace highlight. Settings can still be edited while held.

## Design and electrical contract

- src/instruments/model.ts defines the registry, typed inputs, active components, presets, validation, calculation dispatch, measurement type and frequency sweep. The prepared input contains engineering units. The existing src/electrical/engine.ts is the only mH and µF conversion boundary. Absent components are zeroed. CA requires positive selected values. PG allows zeros for omitted components and rejects a wholly empty load. RF permits R = 0 but requires L and C. Scope current may be zero and phase is limited to ±90°.
- The unchanged Wasm exports call calculateAC, calculateCircuit, calculateThreePhase and calculateResonance. The AC waveform routine also supplies sinusoidal current peaks. Extremely large magnitudes use its peak-to-peak result for half the magnitude to avoid unnecessary overflow. Unsupported peaks are marked. Full-cycle average zero describes the symmetric sine, distinct from the native positive half-cycle average. No alternate circuit solver exists.
- src/instruments/plots.ts renders SVGs. Traces use 801 samples and phase offsets from validated data. The time axis is stationary. A moving phosphor highlight is decorative and respects reduced motion. Voltage and current are independently peak-normalized with their magnitudes listed separately. Negative φ advances the current. Star uses RN, YN, BN. Delta uses RY, YB, BR. Each balanced set has 120° spacing.
- Triangle coordinates scale native P and Q by S with the screen Y sign inverted. The dashed resultant overlays the surviving leg for pure reactive or unity loads. The RF chart uses 257 logarithmically spaced samples plus the operating frequency and f₀, deduplicated. Each finite current comes from engine.single. Undefined samples break the path. The ideal zero-R peak is explicitly excluded with a four-SVG-unit gap on either side to avoid drawing a finite apex. No solver calls run in animation frames.
- src/instruments/display.ts assembles readings, diagrams and formulas. bench.ts owns the shared controls, rack and cleanup. panel.css supplies the engraved casing, inset displays, knobs, scanlines and small-screen layouts. The same keyboard and pointer controls work in both contexts. Narrow screens stack panels with vertical scrolling and compact graph ticks.
- Subscribe to the exported signals EventTarget in bench.ts. The measurement event has CustomEvent detail of type Measurement with instrument, frozen input, result, success and source ('world' or 'free'). Only successful measurements emit. Opening a unit, choosing a mode and resetting also measure. Stage 5 must filter for world events and the active mission and should distinguish intentional submission from automatic measurement if required. The mechanical event is a future audio hook. No quest or persistence code runs.
- World mode suspends movement and interactions, disables Phaser keyboard processing while typing, and resets held keys on exit. Free Laboratory runs on the title scene without starting World.

## Files and assets

New files are the five instrument modules above, tests/instruments.mjs and this report. Modified files are package.json, README.md, docs/DEVELOPMENT_STATUS.md, src/game/scenes/index.ts and World.ts, src/game/world/maps.ts, ground.ts and discoveries.ts, src/game/people/conversation.ts and tests/story.mjs. Conversation now closes empty scripts defensively, ignores invalid response indices and handles terminal empty branches.

The machine panels and diagrams are original CSS and SVG work. The underground room uses the existing original atlas, with radio receivers, research papers, a chart, shelves and control equipment. Existing font and dependency notices remain under public/licenses. No new packages or external media were introduced.

## Limits and Stage 5 handoff

These are ideal sinusoidal, series and balanced-load models. There is no transient simulation or live acquisition. The sampled RF trace can miss detail around a very narrow high-Q peak. The numerical f₀ and native resonance values remain available. Extreme time spans may exceed plotting range. Fixed sweeps outside 0.001–32 cycles per screen display a range notice to avoid misleading traces. The world still requires a keyboard. No persistent save, final mission progression, cinematics or public deployment were added.

After independent approval, define mission-specific tolerances and explicit completion conditions. Keep free experiments isolated, test repeated completion events for idempotence and version any saved progress. Retain all native, browser and visual tests.


## Reproduction and numerical evidence

Run `npm.cmd test` for the complete sequence, or `npm.cmd run build` and `npm.cmd run test:instruments` for the new instrument checks. The test uses installed Microsoft Edge through Playwright. Instrument images are written into build/instruments. The audit ZIP omits generated test images, local dependency trees and build output.

| Supply and load | Observed reading, rounded |
| --- | --- |
| AC 230 V, 50 Hz | 325.269119 V peak, 0.02 s |
| 100 V, 50 Hz, 20 Ω | 5 A, 500 W |
| 63.661977 mH only | 5 A, +500 var |
| 159.154943 µF only | 5 A, −500 var |
| 30 Ω, 127.323954 mH | 50 Ω, 2 A, 0.6 lagging, 120 W, +160 var |
| 30 Ω, 79.577472 µF | 2 A, 0.6 leading, −160 var |
| 30 Ω, 190.985932 mH, 159.154943 µF | 40 Ω net X, 50 Ω impedance, 2 A |
| 400 V line, 20 Ω per phase | Star 8000 W, delta 24000 W |
| Same line supply, above RL in star | 1920 W, +2560 var |
| Same line supply, above RC in delta | 5760 W, −7680 var |
| 100 V, 10 Ω, 100 mH, 100 µF | 50.329212 Hz |
| Same tank with 0 Ω | I₀ and PF₀ null |

All single-phase loads in the table use 100 V RMS and 50 Hz. Three-phase tests use 50 Hz. Each tested numerical target uses a 0.0005 absolute tolerance. The underlying native/browser parity suite keeps its stricter comparison tolerance. The response consistency test compares each nonideal sweep sample against a direct call to the WebAssembly engine at the same frequency.

The build produced 1,966,541 bytes of static files. The JS chunk is 1,552.03 kB (369.80 kB gzip). Vite retains its large chunk warning. All 43 original native checks passed and the 18,243-byte WebAssembly module retained SHA-256 B6F018C884549F874DFA3E97BD91760848C86BCC3B3CE8E53E2F5BE0F6781610. The existing development and preview tests passed, including the missing-module handling, 15 numerical comparisons and two null checks.

## Final browser results

The complete npm test sequence exited 0. The world test passed 68 directed and reverse transitions. The story suite passed across 17 locations, including reachability checks with the new equipment and hatch. Empty dialogue and invalid choice tests passed.

Headless Microsoft Edge ran all five instruments in Free Laboratory and opened them from their in-world prompts using E after positioning the player in each room. Verified movement lock, scientific notation entry, source context, repeated use, reset, power, pause/resume, timebase, fine tuning, Escape, rack return and return to title. The production preview opened and closed all five rack units. Detailed numerical and plot assertions ran on the development server. The suite checked missing, negative, zero, out-of-range and extreme values, phase signs, signed reactive triangle orientation, balanced waveform starting ordinates, native response samples and the undefined ideal LC case.

Visual inspection covered all five panels, the rack, the underground room and a narrow capture. An initial 390 px horizontal overflow in OS-05 was corrected by fitting plots to the available width and shortening ticks. All five panels passed the 390 px width check on rerun. The ideal LC view now visibly separates the two branches. Other browsers, physical mobile hardware and assistive technology were not tested.
