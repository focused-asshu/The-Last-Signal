export function project(ui: HTMLElement, back: () => void) {
  ui.innerHTML = `<article class="projectInfo" aria-labelledby="academic">
 <header><span>BET &nbsp; / &nbsp; C PROGRAMMING</span><button>Title ×</button></header>
 <h2 id="academic">Single-Phase and Three-Phase AC Circuit Analyzer Using C</h2>
 <strong>The Last Signal — Every light has a story.</strong>
 <p>Explore Basic Electronics Technology by changing a supply or load and seeing how current, phase and power respond. Try all five instruments in Free Laboratory.</p>
 <ol aria-label="Calculation path">${['User Input', 'TypeScript Validation', 'WebAssembly Bridge', 'Original C Functions', 'Calculated Results', 'Scientific Visualisation'].map((x) => '<li>' + x + '</li>').join('')}</ol>
 <section><div><h3>01 &nbsp; Circuit model</h3>Compare RMS and peak values, series RLC resonance, power triangles and balanced star and delta loads. We assume ideal components and sinusoidal steady state.</div>
 <div><h3>02 &nbsp; From C to screen</h3>Zig compiles the original C routines and a small bridge to WebAssembly. C computes electrical results. TypeScript converts units, samples waveforms and draws SVG plots. Phaser runs the adventure.</div>
 <div><h3>03 &nbsp; Verification</h3>Native C tests check known loads and edge cases. Browser tests compare WebAssembly results with native output and check instrument displays.</div></section>
 <footer>Desktop keyboard required for travel. Fictional repairs are for learning only and give no instructions for real equipment.</footer>
 </article>`
  const close = () => {
    window.removeEventListener('keydown', escape)
    back()
    ui.querySelector<HTMLButtonElement>('.project')?.focus()
  }
  function escape(e: KeyboardEvent) {
    if (e.key === 'Escape') close()
  }
  const button = ui.querySelector('button')!
  button.onclick = close
  button.focus()
  window.addEventListener('keydown', escape)
}
