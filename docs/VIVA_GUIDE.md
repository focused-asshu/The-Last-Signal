# Viva practice

Try answering aloud first. Use Free Laboratory to demonstrate the numerical answers.

## Basic Electronics Technology

1. **What problem does this project solve?** It calculates ideal AC quantities in C and lets students see what changes when they change a supply or load.
2. **What does 50 Hz mean?** Fifty cycles per second. One cycle takes 20 ms.
3. **What is RMS?** The square root of the mean of the squared instantaneous values over a cycle.
4. **Why use RMS?** It gives the equivalent DC heating effect for a resistor.
5. **What is the peak of a 230 V RMS sine?** Multiply by √2 to get about 325.27 V.
6. **What is peak-to-peak voltage?** The difference between maximum and minimum. It is twice the peak for a centred sine.
7. **Why is the full-cycle average zero?** Equal positive and negative halves cancel. The positive half alone averages 2Vm/π.
8. **How do form and peak factor differ?** Both are ratios. Form factor is RMS divided by rectified mean. Peak factor is peak divided by RMS.
9. **What is angular frequency?** The rate of phase change in rad/s, equal to 2πf.
10. **How does frequency affect reactance?** Inductive reactance rises with frequency. Capacitive reactance falls.
11. **Why subtract XC from XL?** Their voltage contributions have opposite phase relative to the same series current.
12. **What is impedance?** Opposition to AC including resistance and reactance. Its series magnitude is √(R² + X²) Ω.
13. **How does phase change in a pure load?** Current is in phase for R, lags by 90° for L and leads by 90° for C.
14. **Why does a 30 Ω resistor with 40 Ω inductive reactance draw 2 A at 100 V?** The magnitude is 50 Ω. Divide 100 V by 50 Ω.
15. **Why is the power factor 0.6 there?** For this series load, cos φ = R/|Z| = 30/50.
16. **What do P, Q and S represent?** Average active power in W, reactive power in var and apparent power in VA.
17. **Can Q be negative?** Yes. A capacitive load gives negative Q and a downward triangle.
18. **Does a pure inductor consume average power?** An ideal one returns the energy it stores, so P is zero even when current flows.
19. **Why does resonance occur?** Equal inductive and capacitive reactances cancel. The series impedance then equals R.
20. **What determines f₀?** L and C through 1/(2π√(LC)). Increasing either lowers f₀.
21. **What happens with zero resistance at resonance?** The ideal model has zero impedance. It cannot give a finite current or a defined power factor there.
22. **What makes a three-phase load balanced?** Equal winding impedances on equal-amplitude supplies spaced 120° apart.
23. **What changes between star and delta?** Star gives each winding line voltage divided by √3. Delta gives each winding the full line voltage.
24. **Why does delta take three times the power in the demo?** Each identical resistor sees √3 times the star voltage, and its power is proportional to voltage squared.
25. **How far apart are the 50 Hz phase peaks?** One third of 20 ms, about 6.67 ms.
26. **What is the delay at +30° and 50 Hz?** The current lags by 30/360 of 20 ms, about 1.67 ms.

## C and the browser

27. **Why use structures?** A function can return related fields such as current, phase and power together with a validity flag.
28. **What belongs in circuits.h?** Shared constants, structure definitions and function declarations.
29. **Why double?** It provides more precision than float for small components and nearly cancelling reactances. Rounding still occurs.
30. **Why use hypot and atan2?** hypot computes magnitude without directly squaring extreme inputs. atan2 preserves sign and handles zero resistance.
31. **How is invalid input handled?** The form model checks the mode and values. C checks its own ranges and validity. The interface clears stale readings on errors.
32. **Where are mH and µF converted?** At the browser engine boundary or in the terminal input code. Divide by 1,000 or 1,000,000 respectively.
33. **What is WebAssembly?** A binary instruction format that lets the browser execute compiled functions in a module.
34. **What is Zig doing here?** Its C compiler builds the original calculation files and bridge into a WebAssembly reactor.
35. **Why does the bridge have getters?** TypeScript can read fields by name without depending on memory layout. It reads them before the next call changes the stored result.
36. **What does TypeScript calculate?** It prepares units, axes, sample coordinates and display formatting. The electrical solver runs in C.
37. **What is Phaser’s role?** It runs scenes, input, camera movement and sprite rendering. The scientific charts use SVG.
38. **What tests could catch an incorrect Q sign?** Compare RL and RC by hand, check C and Wasm numbers, then inspect the triangle direction and waveform lag.
39. **Why keep both native and browser tests?** The native test isolates the maths. The browser adds conversions, exports, validation and rendering.
40. **How is a saved reading checked?** The loader verifies story order and inputs, calls the engine again and compares the result before enabling Continue.
41. **Can the game run without internet?** Yes. Serve the prepared static build locally. Its font, art and Wasm are local and Web Audio synthesises the score.
42. **What is outside this model?** Unbalanced networks, transients, non-sinusoidal supplies, real instruments and real repair procedures.
