import type { Engine } from '../electrical/engine'

export function diagnostics(ui: HTMLElement, engine: Engine, back: () => void) {
  ui.innerHTML = `<form novalidate>
    <header>Development · C / WebAssembly <button type="button">Back</button></header>
    <label>Analysis<select>
      <option value="ac">AC fundamentals</option>
      <option value="single">Single phase</option>
      <option value="star">Three phase · Star</option>
      <option value="delta">Three phase · Delta</option>
      <option value="resonance">Series resonance</option>
    </select></label>
    <div class="row">
      <label>RMS (V)<input name="volts" type="number" step="any" value="230"></label>
      <label>Frequency (Hz)<input name="hz" type="number" step="any" value="50"></label>
    </div>
    <fieldset hidden><legend>Load per phase · zero if absent</legend>
      <div class="row">
        <label>R (Ω)<input name="ohms" type="number" step="any" value="20"></label>
        <label>L (mH)<input name="mH" type="number" step="any" value="0"></label>
        <label>C (µF)<input name="uF" type="number" step="any" value="0"></label>
      </div>
    </fieldset>
    <button>Calculate</button>
    <output></output>
  </form>`
  const form = ui.querySelector('form')!
  const mode = form.querySelector('select')!
  const output = form.querySelector('output')!
  form.querySelector('button')!.onclick = back
  form.oninput = () => {
    output.textContent = ''
    form.querySelector('fieldset')!.hidden = mode.value === 'ac'
  }
  const number = (name: string) => (form.elements.namedItem(name) as HTMLInputElement).valueAsNumber
  form.onsubmit = event => {
    event.preventDefault()
    try {
      const input = { volts: number('volts'), hz: number('hz'), ohms: number('ohms'),
        mH: number('mH'), uF: number('uF') }
      const result = mode.value === 'ac' ? engine.ac(input)
        : mode.value === 'single' ? engine.single(input)
        : mode.value === 'resonance' ? engine.resonance(input)
        : engine.three(input, mode.value === 'star' ? 'star' : 'delta')
      output.textContent = JSON.stringify(result, (_, v) =>
        v === null ? 'undefined' : typeof v === 'number' ? Number(v.toPrecision(10)) : v, 2)
    } catch (error) {
      output.textContent = String(error)
    }
  }
  form.requestSubmit()
}
