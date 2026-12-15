# Single-Phase and Three-Phase AC Circuit Analyzer Using C

**The Last Signal — Every light has a story.**

## What the project demonstrates

A student can enter a supply and an ideal load, predict the current and power, then compare that prediction with a C calculation and a plotted waveform. This connects Basic Electronics Technology (BET) to C functions, structures, input validation and numerical testing. Free Laboratory on the title screen uses the same five instruments as the story without writing story progress.

In Frostpeak Valley a storm has interrupted power and communications. An engineer answers Mira’s letter, checks the generator, investigates a mill motor, compares grid connections, tunes a receiver and helps Iris recover Evelyn’s final recording. The lights return as the player finishes each conversation. The repairs are fictional teaching devices. They give no instructions for operating electrical equipment.

## From the keyboard to the graph

User Input → TypeScript Validation → WebAssembly Bridge → Original C Functions → Calculated Results → Scientific Visualisation

1. Phaser manages the world, camera, keyboard and scenes. HTML forms provide the instrument controls. The instrument model parses finite numbers, checks the selected mode and requires appropriate positive or nonnegative values.
2. The TypeScript engine converts millihenries to henries by dividing by 1,000 and microfarads to farads by dividing by 1,000,000. These are SI inputs to C. Supply voltage and current are RMS unless marked otherwise.
3. Run `npm.cmd run build:wasm` to reproduce the supplied module. In scripts/compile.mjs Zig acts as a C compiler with target wasm32-wasi, reactor execution model, optimisation -O2 and stripped debug information. It links single_phase.c, three_phase.c and native/wasm_bridge.c without the terminal main. A reactor exposes functions for repeated calls.
4. src/electrical/engine.ts fetches public/wasm/circuits.wasm from the site's wasm directory, instantiates it with a WASI random_get import, checks exports and calls _initialize. The bridge stores the last C structures. runAC, runSingle, runThree and runResonance return validity. Named getters immediately copy numeric fields out, avoiding assumptions about structure padding. currentDefined protects I0 and PF0. Invalid results raise an error instead of reusing an old measurement.
5. TypeScript chooses scales, converts radians to degrees, samples sinusoidal traces and draws SVG paths. It passes each ordinary frequency sample of the resonance curve through the C series solver. OS-05 takes amplitude and phase from the student and uses calculateAC for peak conversions. It does not infer a physical load from those inputs. The story compares results with target readings to award progress. Those targets never calculate the laboratory output.

## Original C program

| File | Responsibility |
| --- | --- |
| circuits.h | PI, STAR = 1, DELTA = 2, structures and function declarations |
| single_phase.c | calculateAC(V,f), calculateCircuit(V,f,R,L,C), calculateResonance(V,f,R,L,C) |
| three_phase.c | calculateThreePhase(Vline,f,R,L,C,connection) calls the series solver for a winding and scales to totals |
| main.c | Console menus, input checks and unit conversions |
| display.c and waveform.c | Console tables, triangle and character plots |
| test_circuits.c | Standalone regression runner |

Each result is a C struct returned by value. Numerical fields are double. Each has an integer valid flag. Check it before reading any result.

| Type | Members besides valid |
| --- | --- |
| ACResult | Vm, Vpp, T, omega, Vavg, formFactor, peakFactor |
| CircuitResult | XL, XC, X, Z, I, phi, pf, P, Q, S |
| ResonanceResult | f0, omega0, XL0, XC0, Z0, I0, PF0, XL, XC and integer position and currentDefined |
| ThreePhaseResult | Vline, Vphase, Iline, nested CircuitResult phase, Ptotal, Qtotal, Stotal |

## Working through the readings

### AC-01 · AC fundamentals

Frequency f in hertz counts cycles per second. Period T = 1/f seconds. Angular frequency ω = 2πf rad/s. RMS means root mean square. An RMS voltage produces the same average heating in a resistor as that amount of DC voltage.

For a sine at 230 V RMS and 50 Hz, T = 0.020 s and ω ≈ 314.159 rad/s. Peak Vm = √2 V ≈ 325.269 V and Vpp = 2Vm ≈ 650.538 V. Positive half-cycle average = 2Vm/π ≈ 207.073 V. The full-cycle signed average is zero. Form factor = RMS / rectified mean ≈ 1.11072. Peak factor = peak / RMS ≈ 1.41421.

### CA-02 · Series loads

R is resistance in ohms (Ω). For present components, XL = ωL and XC = 1/(ωC), also in Ω. L is in H and C in F. An omitted component contributes zero reactance in this model. X = XL − XC. Impedance magnitude |Z| = √(R² + X²), implemented with hypot. I = V/|Z| amperes. Phase φ = atan2(X,R) radians. Power factor = cos φ.

The triangle has active power P = VI cos φ in watts horizontally, reactive power Q = VI sin φ in var vertically and apparent power S = VI in VA as its hypotenuse. S² = P² + Q². Up means positive Q and lagging current. Down means negative Q and leading current.

At 100 V and 50 Hz, 127.323954 mH = 0.127323954 H, so XL ≈ 40 Ω. With R = 30 Ω, |Z| ≈ 50 Ω, I ≈ 2 A and φ ≈ 53.13°. PF = 30/50 = 0.6. S = 200 VA, P = 120 W and Q ≈ +160 var. Replace the coil with 79.577472 µF for XC ≈ 40 Ω. Current magnitude stays the same and Q changes to −160 var.

At the same supply, 20 Ω alone draws 5 A and consumes 500 W. A pure 20 Ω reactance draws 5 A with zero active power and Q = +500 var for L or −500 var for C. For RLC, XL = 60 Ω and XC = 20 Ω leave the same +40 Ω as the RL example.

### PG-03 · Three balanced windings

For star, Vphase = Vline/√3 and Iline = Iphase. For delta, Vphase = Vline and Iline = √3 Iphase. Use the winding voltage and impedance in the series equations. Multiply each winding power by three.

At 400 V line-to-line and 20 Ω per phase, star gives 230.94 V per winding and 11.547 A line current. Total P = 3 × (400/√3)² / 20 = 8,000 W. Delta gives 400 V, 20 A per winding, 34.641 A line current and 24,000 W. The factor of three assumes identical winding impedances and the same line supply.

With 30 + j40 Ω per winding in star, total S = 400²/50 = 3,200 VA. P = 1,920 W and Q = +2,560 var. Delta with 30 − j40 Ω gives three times the apparent power, P = 5,760 W and Q = −7,680 var. The symbol j marks the reactive part.

### RF-04 · Series resonance

At f₀ = 1/(2π√(LC)), XL = XC. With L = 100 mH = 0.1 H and C = 100 µF = 0.0001 F, f₀ ≈ 50.329212 Hz. Both reactances are about 31.623 Ω. At 100 V and 10 Ω, Z₀ = R, I₀ = 10 A and PF₀ = 1. At zero resistance the ideal model has no finite steady-state current at resonance. The bridge reports null for both current and PF. The C position flag uses a ±0.1% band, with −1 below, 0 near and +1 above. A near indication allows a small deviation from exact equality.

### OS-05 · Phase and time

For 230 V, 5 A, 50 Hz and +30°, v(t) = 325.269 sin(ωt) V and i(t) ≈ 7.071 sin(ωt − π/6) A. The current reaches its peak (30/360) × 20 = 1.667 ms later. At time zero it is about −3.536 A. Each trace uses its own peak scale. Three mode shows phase voltages separated by 120° or 6.667 ms at 50 Hz.

## Evidence and limits

Run `npm.cmd test` with GCC, Zig and Edge available. The native suite checks expected values and invalid cases. tests/reference.c and tests/browser.mjs compare native output, WebAssembly and independent numerical targets. tests/instruments.mjs checks values, plotted directions, invalid fields and scope controls. tests/release.mjs checks production presets. A repeatable wrong answer could pass parity alone, so compare against the hand calculations above too.

The model assumes ideal components, sinusoidal steady state, a single series path per phase and balanced sources and loads. It omits transients, harmonics, losses outside R, measurement noise, protection and real switching. Very large or small floating-point values may exceed calculation or plotting limits. The tuner sound illustrates proximity. The oscilloscope samples a mathematical trace and has no connection to physical hardware.
