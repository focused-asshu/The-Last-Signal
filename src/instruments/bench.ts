import { sound, reduced } from '../audio/sound'
import type { Journey } from '../story/progress'
import './panel.css'
import { accepts } from '../story/progress'
import type { Engine } from '../electrical/engine'
import {
  calculate,
  validate,
  units,
  ids,
  defaults,
  fields,
  labels,
  type Id,
  type Field,
  type Values,
  type Source,
  type Measurement,
} from './model'
import { display } from './display'
import { circuit } from './plots'

const screws = '<i class="rivet"></i>'.repeat(4)
export const signals = new EventTarget()
function clickSound(id: Id, control: string) {
  signals.dispatchEvent(new CustomEvent('mechanical', { detail: { id, control } }))
}
function shell(ui: HTMLElement, title: string, code: string, close: string) {
  ui.className = 'bench'
  ui.innerHTML = `<section class="chassis">${screws}<header><div><b>${code}</b><h2>${title}</h2></div><button class="leave">${close} ×</button></header><main></main></section>`
  return ui.querySelector('main')!
}
export function laboratory(ui: HTMLElement, engine: Engine, exit: () => void) {
  const rack = shell(ui, 'Free Laboratory', 'FP / 05', 'Title')
  rack.className = 'rack'
  rack.innerHTML =
    '<p>Frostpeak Valley &nbsp; / &nbsp; Field equipment &nbsp; • &nbsp; Select a unit</p>' +
    ids
      .map((id, j) => {
        const u = units[id]
        const icon =
          j === 1
            ? circuit('RLC')
            : j === 2
              ? circuit('Star')
              : j === 3
                ? '<svg viewBox="0 0 200 90" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 77 C92 76 76 9 100 9 S108 76 195 77"/><path stroke-dasharray="4 4" d="M100 0V88"/></svg>'
                : `<svg viewBox="0 0 200 90" fill="none" stroke="currentColor" stroke-width="2">${Array.from({ length: j === 4 ? 3 : 1 }, (_, k) => '<polyline points="' + Array.from({ length: 181 }, (_, x) => [x + 10, 45 - 30 * Math.sin(x * 0.068 - (k * 2 * Math.PI) / 3)].join(',')).join(' ') + '"/>').join('')}</svg>`
        return `<button data-id="${id}"><span class="tube">${icon}</span><span><b>${id}</b><strong>${u.title}</strong><small>${u.description}</small></span><i></i></button>`
      })
      .join('')
  const back = () => {
    window.removeEventListener('keydown', escape)
    ui.className = ''
    exit()
  }
  function escape(e: KeyboardEvent) {
    if (e.key === 'Escape' && !e.repeat) back()
  }
  window.addEventListener('keydown', escape)
  ui.querySelector<HTMLButtonElement>('.leave')!.onclick = back
  for (const button of rack.querySelectorAll('button')) {
    button.onclick = () => {
      window.removeEventListener('keydown', escape)
      openInstrument(ui, button.dataset.id as Id, engine, 'free', () => laboratory(ui, engine, exit))
    }
  }
}

function dial(key: Field, value: number) {
  const phase = key === 'degrees'
  const min = phase ? -90 : key === 'hz' ? 0.01 : 1,
    max = phase ? 90 : key === 'hz' ? 150 : 500
  return `<label class="dial"><span>${phase ? 'Phase' : key === 'hz' ? 'Frequency' : 'Amplitude'}</span>
 <i><input type="range" data-adjust="${key}" aria-label="Adjust ${labels[key]}" min="${min}" max="${max}" step="${phase ? 1 : 0.01}" value="${value}"></i></label>`
}
export function openInstrument(
  ui: HTMLElement,
  id: Id,
  engine: Engine,
  source: Source,
  exit: () => void,
  mission?: { journey: Journey; checkpoint: () => void; finish: () => void },
) {
  const u = units[id],
    main = shell(ui, u.title, id, source === 'free' ? 'Rack' : 'Close')
  sound.instrument(id)
  let powered = true,
    paused = false,
    timebase = '2',
    mode: string = u.modes[0]
  let values: Values = { ...defaults, ...u.preset }

  const story = mission?.journey.active?.step.instrument === id && source === 'world' ? mission : undefined
  const ticket = document.createElement('div')
  ticket.className = 'ticket'
  ticket.setAttribute('aria-live', 'polite')
  const apply = document.createElement('button')
  const info = document.createElement('span')
  if (story) {
    values.volts = 120
    if (id === 'AC-01') values.hz = 60
    if (id === 'CA-02') {
      mode = 'R'
      values.ohms = 10
      values.mH = 50
    }
    if (id === 'OS-05') {
      values.amps = 1
      values.degrees = 0
    }
    main.before(ticket)
    ticket.append(info, apply)
    apply.onclick = () => measure('confirm')
  }
  function show(message = '', ready = false) {
    if (!story) return
    const a = story.journey.active!
    info.textContent =
      a.step.task + '  /  ' + a.mission.specs + '  •  ' + (message || 'Set values and press Calculate.')
    ticket.classList.toggle('verified', ready)
    apply.hidden = !ready
    apply.textContent = a.step.task
  }
  let intent: 'preview' | 'submit' | 'confirm' = 'preview'
  function consume(event: Event) {
    if (!story || intent === 'preview') return
    const m = (event as CustomEvent<Measurement>).detail
    const j = story.journey
    const confirm = intent === 'confirm'
    const key = j.active?.step.confirm
    if (!confirm && key) {
      const ready = accepts(key, m)
      show(ready ? 'Verified. Ready to confirm.' : 'Check settings and mode, then Calculate again.', ready)
      return
    }
    if (!j.submit(m, confirm)) {
      show('Check the mode and values. ' + j.active?.mission.hint)
      return
    }
    if (confirm) {
      dispose()
      story.finish()
      return
    }
    story.checkpoint()
    const next = j.active!.step
    if (id === 'PG-03' && next.confirm)
      show(
        'Delta draws 3× the line current and power here. Neither is always better. Select Star and Calculate.',
      )
    else if (next.sample === 'tuned')
      show('40 Hz logged. Move Operating to f₀ or center Fine tuning, then Calculate.')
    else if (next.sample === 'three')
      show('Current lags by 30°. Switch to Three for 120° between voltages. Calculate again.')
    else
      show(
        next.confirm
          ? 'Reading logged. Ready to confirm.'
          : 'Reading logged. Calculate the next configuration.',
        !!next.confirm,
      )
  }
  if (story) signals.addEventListener('measurement', consume)
  let timer = 0
  const os = id === 'OS-05',
    rf = id === 'RF-04'
  main.className = 'unit ' + id.slice(0, 2)
  const dispose = () => {
    sound.instrument()
    signals.removeEventListener('measurement', consume)
    window.clearTimeout(timer)
    window.removeEventListener('keydown', escape)
  }
  const close = () => {
    dispose()
    exit()
  }
  function escape(event: KeyboardEvent) {
    if (event.key === 'Escape' && !event.repeat) close()
  }
  window.addEventListener('keydown', escape)
  ui.querySelector<HTMLButtonElement>('.leave')!.onclick = close
  function status(message: string, error = false) {
    main.querySelector('.output')!.innerHTML = '<div class="blank" role="status"></div>'
    main.querySelector('.blank')!.textContent = message
    main.querySelector('.pilot')!.className = 'pilot ' + (error ? 'fault' : '')
  }
  function measure(action: typeof intent = 'preview') {
    show()
    window.clearTimeout(timer)
    main.querySelector('.output')!.classList.remove('pending')
    if (!powered) {
      status('Power off')
      return
    }
    const out = main.querySelector<HTMLElement>('.output')!
    try {
      const input = Object.freeze(validate(id, mode, values))
      const result = calculate(engine, id, input)
      // Positive settings lock to cycles per screen, negative settings encode ms/div.
      const setting = Number(timebase)
      const cycles = setting > 0 ? setting : input.hz * (-setting / 100)
      if (result.id === 'RF-04') {
        const fine = main.querySelector<HTMLInputElement>('.fine input')!
        fine.disabled = false
        fine.dataset.center = String(result.f0)
        fine.value = String((input.hz / result.f0 - 1) * 100)
      }
      const expanded = out.querySelector('details')?.open
      out.innerHTML = display(engine, input, result, cycles)
      if (expanded) out.querySelector('details')!.open = true
      const pilot = main.querySelector<HTMLElement>('.pilot')!
      pilot.className = 'pilot live'
      if (action === 'submit' && !reduced())
        pilot.animate([{ boxShadow: '0 0 15px 6px #abffa8' }, { boxShadow: '0 0 6px #83f6b7' }], {
          duration: 450,
        })
      if (action === 'submit') sound.fx('measure')
      if (result.id === 'RF-04') sound.tune(input.hz, result.f0)
      const detail: Measurement = { instrument: id, input, result, source, success: true }
      intent = action
      try {
        signals.dispatchEvent(new CustomEvent<Measurement>('measurement', { detail }))
      } finally {
        intent = 'preview'
      }
    } catch (e) {
      const fine = main.querySelector<HTMLInputElement>('.fine input')
      if (fine) fine.disabled = true
      status(e instanceof Error ? e.message : 'Measurement failed. Check the inputs.', true)
    }
  }
  function adjust(input: HTMLInputElement) {
    show()
    const key = input.name as Field
    values[key] = input.valueAsNumber
    const knob = main.querySelector<HTMLInputElement>('[data-adjust="' + key + '"]')
    if (knob && Number.isFinite(values[key])) {
      knob.value = input.value
      rotate(knob)
    }
    window.clearTimeout(timer)
    if (!powered) return
    main.querySelector('.output')!.classList.add('pending')
    timer = window.setTimeout(measure, rf ? 130 : 85)
  }
  function rotate(knob: HTMLInputElement) {
    const fraction = (knob.valueAsNumber - Number(knob.min)) / (Number(knob.max) - Number(knob.min))
    knob.parentElement!.style.setProperty('--turn', -135 + 270 * fraction + 'deg')
  }
  function controls() {
    window.clearTimeout(timer)
    const fieldsHTML = fields(id, mode)
      .map((key) => {
        let label = labels[key]
        if (key === 'volts' && id === 'PG-03') label = 'Line to line · V RMS'
        if (key === 'volts' && mode === 'Three') label = 'Phase · V RMS'
        if (key === 'hz' && rf) label = 'Operating · Hz'
        const value = Number.isFinite(values[key]) ? values[key] : ''
        return `<label>${label}<input type="number" name="${key}" required step="any" value="${value}" autocomplete="off"></label>`
      })
      .join('')
    const modes =
      u.modes.length > 1
        ? `<div class="switches" role="group" aria-label="Configuration">${u.modes.map((m) => `<button type="button" data-mode="${m}" aria-pressed="${mode === m}">${m}</button>`).join('')}</div>`
        : ''
    const knobs: Field[] = os
      ? mode === 'Single'
        ? ['hz', 'volts', 'degrees']
        : ['hz', 'volts']
      : id === 'AC-01'
        ? ['hz', 'volts']
        : ['hz']
    main.innerHTML = `<form class="controls" novalidate>
   <h3><i class="pilot"></i> ${id === 'PG-03' ? 'Supply / load per phase' : rf ? 'Tuning controls' : 'Input controls'}</h3>
   ${os ? '<div class="toggles"><button type="button" class="power" aria-pressed="' + powered + '">Power ' + (powered ? 'on' : 'off') + '</button><button type="button" class="pauseTrace">' + (paused ? 'Resume' : 'Pause') + '</button></div>' : ''}
   ${modes}<div class="fields">${fieldsHTML}</div>
   ${os ? '<label>Timebase<select aria-label="Timebase">' + [0.5, 1, 2, 4, 8, -0.1, -0.5, -1, -2, -5, -10, -20].map((c) => '<option value="' + c + '" ' + (String(c) === timebase ? 'selected' : '') + '>' + (c > 0 ? c + ' cycles / screen' : -c + ' ms / div') + '</option>').join('') + '</select></label>' : ''}
   ${rf ? '<label class="fine">Fine tuning · ±5% around f₀ <small>Optional sound illustrates proximity only.</small><input aria-label="Fine tuning" type="range" min="-5" max="5" step="0.01"></label>' : ''}
   <div class="knobs">${knobs.map((key) => dial(key, values[key])).join('')}</div>
   <div class="buttons"><button class="run">Calculate</button><button type="button" class="reset">Reset</button>${source === 'free' ? '<button type="button" class="demo">Demo preset</button>' : ''}</div>
   </form><div class="output" aria-live="polite"></div>`
    const form = main.querySelector('form')!
    form.onsubmit = (e) => {
      e.preventDefault()
      measure('submit')
    }
    for (const button of form.querySelectorAll<HTMLButtonElement>('[data-mode]'))
      button.onclick = () => {
        mode = button.dataset.mode!
        controls()
        main.querySelector<HTMLButtonElement>('[data-mode="' + mode + '"]')?.focus()
      }
    function reset(demo = false) {
      values = { ...defaults, ...u.preset }
      if (demo && rf) values.hz = 50.329212
      mode = u.modes[0]
      powered = true
      sound.instrument(id)
      paused = false
      timebase = '2'
      controls()
    }
    form.querySelector<HTMLButtonElement>('.reset')!.onclick = () => reset()
    const demo = form.querySelector<HTMLButtonElement>('.demo')
    if (demo) demo.onclick = () => reset(true)
    for (const input of form.querySelectorAll<HTMLInputElement>('input[name]'))
      input.oninput = () => adjust(input)
    if (rf) {
      const fine = form.querySelector<HTMLInputElement>('.fine input')!
      fine.oninput = () => {
        const hz = form.querySelector<HTMLInputElement>('[name=hz]')!
        hz.value = String(Number(fine.dataset.center) * (1 + fine.valueAsNumber / 100))
        sound.fx('knob')
        adjust(hz)
      }
    }
    for (const knob of form.querySelectorAll<HTMLInputElement>('[data-adjust]')) {
      rotate(knob)
      knob.oninput = () => {
        const input = form.querySelector<HTMLInputElement>('[name="' + knob.dataset.adjust + '"]')!
        input.value = knob.value
        sound.fx('knob')
        adjust(input)
      }
    }
    if (os) {
      form.querySelector('select')!.onchange = (e) => {
        timebase = (e.target as HTMLSelectElement).value
        measure()
      }
      form.querySelector<HTMLButtonElement>('.power')!.onclick = () => {
        powered = !powered
        sound.instrument(powered ? id : undefined)
        controls()
      }
      const hold = form.querySelector<HTMLButtonElement>('.pauseTrace')!
      hold.onclick = () => {
        paused = !paused
        hold.textContent = paused ? 'Resume' : 'Pause'
        main.classList.toggle('held', paused)
      }
      main.classList.toggle('held', paused)
    }
    measure()
  }
  main.onclick = (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (b) sound.fx(b.matches('[data-mode],.power,.pauseTrace') ? 'switch' : 'button')
    if (b) clickSound(id, b.textContent ?? '')
  }
  controls()
  ui.scrollTop = 0
  return dispose
}
