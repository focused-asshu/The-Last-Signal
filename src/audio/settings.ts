import { configured, levels, preferences as pref, savePreferences, sound, systemMotion } from './sound'

export function settings(ui: HTMLElement, close: () => void, instant?: boolean) {
  const labels = {
    master: 'Master',
    music: 'Music',
    ambience: 'Environment',
    effects: 'Sound effects',
    instruments: 'Instruments',
  }
  if (!configured) pref.instant = instant ?? systemMotion.matches
  ui.innerHTML =
    '<section class="mix"><header><h2>Settings</h2><button>Done · Esc</button></header><div class="levels"></div><div class="options"></div><p>Skip a scene with Esc or Skip. Story dialogue stays player-paced.</p><small role="status"></small></section>'
  const status = ui.querySelector('small')!
  const changed = () => {
    status.textContent = savePreferences() ? 'Preferences saved' : 'Session only · storage unavailable'
  }
  for (const k of Object.keys(levels) as (keyof typeof levels)[]) {
    const row = document.createElement('label')
    row.innerHTML =
      labels[k] +
      '<input type="range" min="0" max="100" name="' +
      k +
      '" value="' +
      pref[k] +
      '"><span>' +
      pref[k] +
      '</span>'
    const input = row.querySelector('input')!
    input.oninput = () => {
      pref[k] = input.valueAsNumber
      row.querySelector('span')!.textContent = input.value
      changed()
    }
    ui.querySelector('.levels')!.append(row)
  }
  for (const [k, text] of [
    ['mute', 'Mute all'],
    ['tuning', 'RF tuning sound'],
    ['instant', 'Instant dialogue'],
    ['reduce', 'Reduced motion'],
    ['skip', 'Skip cinematics automatically'],
  ] as const) {
    const row = document.createElement('label')
    row.innerHTML = '<input type="checkbox" name="' + k + '">' + text
    const check = row.querySelector('input')!
    check.checked = pref[k] || (k === 'reduce' && systemMotion.matches)
    if (k === 'reduce' && systemMotion.matches) {
      check.disabled = true
      row.append(' (system)')
    }
    check.onchange = () => {
      pref[k] = check.checked
      changed()
    }
    ui.querySelector('.options')!.append(row)
  }
  status.textContent = sound.ctx
    ? 'RF sound illustrates tuning distance, not the electrical waveform.'
    : 'Audio unavailable. You can play in silence.'
  const done = () => {
    window.removeEventListener('keydown', escape, true)
    close()
  }
  function escape(e: KeyboardEvent) {
    if (e.code === 'Escape' && !e.repeat) {
      e.stopImmediatePropagation()
      done()
    }
  }
  window.addEventListener('keydown', escape, true)
  ui.querySelector('button')!.onclick = done
}
