# Five minutes in Free Laboratory

## Prepare before class

On the presentation computer use the project folder with Node 20.18 or later already available. For a fresh copy, install dependencies once while connected. On a prepared machine keep node_modules and dist in place.

```powershell
npm.cmd ci
npm.cmd run build
```

The shipped wasm file is sufficient. No Zig, compiler, browser automation or development server is required to present. Double-click **Present.cmd** and open [the local preview](http://127.0.0.1:4173/). Equivalently run the following from the project folder.

```powershell
npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Keep the terminal open. Use Ctrl+C to stop. If the port is occupied by a previous preview, close that preview first. Using a different host or port creates a different browser save location. Opening dist/index.html directly can block module loading. Do a rehearsal with Wi-Fi disconnected. Use a desktop keyboard. Check the projector at 100% zoom, choose a comfortable level in Settings or mute, then return to the title. Do not replace anyone’s journey for the demonstration.

## Speaking plan

| Time | Action and point to explain |
| --- | --- |
| 0:00–0:35 | Open **Project Information**. Introduce “Single-Phase and Three-Phase AC Circuit Analyzer Using C”. Trace the arrows. C returns values in structures, the bridge exposes fields, and TypeScript plots samples. Press Esc and open **Free Laboratory**. |
| 0:35–1:10 | Choose **AC-01** and **Demo preset**. Point to 230 V RMS, 50 Hz, 325.27 V peak and a period of 20 ms. Ask why a full cycle averages to zero. Esc returns to the rack. |
| 1:10–2:05 | Open **CA-02** and choose **Demo preset**. Identify R = 30 Ω and XL ≈ 40 Ω. The 3–4–5 triangle gives 50 Ω, 2 A and PF 0.6. Point out 120 W, +160 var and lagging current. Choose RC to see Q flip. Esc. |
| 2:05–3:00 | In **PG-03**, choose **Demo preset**. Keep 400 V line voltage and 20 Ω per phase. Switch Star to Delta. Explain why 8 kW becomes 24 kW with the same winding impedance. Esc. |
| 3:00–3:45 | Open **RF-04** at 40 Hz. Select **Demo preset** to reach 50.329212 Hz, where the reactances cancel. Point to 10 A. Set R to 0 and click Calculate to explain undefined ideal resonance. Esc. |
| 3:45–4:25 | Open **OS-05** and choose **Demo preset**. At 50 Hz a 30° lag takes 1.67 ms. Compare the 5 A RMS and 7.07 A peak values. Switch to Three for 120° spacing. |
| 4:25–5:00 | Return to the title with Esc twice. Explain how the same instruments restore Frostpeak Valley. Mention native regression, browser comparison and the limitations of ideal balanced loads. Invite questions. |

Changing an input triggers a preview. Calculate explicitly runs the current settings. Demo preset restores and computes the example. Formula notes expand below the graphs. On a small screen, scroll the panel.

## Terminal backup

Prepare this once on a Windows machine with GCC. Keep the resulting executable locally for the presentation. It runs independently of the browser and Node. The source archive omits binaries except the Wasm module.

```powershell
New-Item -ItemType Directory -Force build
gcc -std=c11 -Wall -Wextra -Wpedantic -Werror main.c display.c waveform.c single_phase.c three_phase.c -lm -o build/analyzer.exe
.\build\analyzer.exe
```

Choose 1, then enter 230 and 50 on separate lines. Show the same peak and period. Choose 0 at the main menu to exit. If the room has no compiler, use the executable prepared and tested in advance. The simulation supplies no real equipment instructions.
