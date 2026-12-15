import { fmt, angle, nature, type Reading, type Input } from './model'
import type { Engine } from '../electrical/engine'
import { wave, circuit, response, triangle } from './plots'

type Row = [string, number | string | null, string?]
function bank(title: string, rows: Row[]) {
  return `<section class="bank"><h3>${title}</h3><dl>${rows
    .map(
      ([label, v, unit]) =>
        `<div><dt>${label}</dt><dd>${typeof v === 'string' ? v : fmt(v)}${unit && v !== null ? ' ' + unit : ''}</dd></div>`,
    )
    .join('')}</dl></section>`
}
const screen = (content: string) => '<section class="tube">' + content + '</section>'
const peak = (v: number | null) => (v === null ? 'Outside AC range' : v)

export function display(engine: Engine, i: Input, r: Reading, cycles: number) {
  const { volts, hz, mode } = i
  const v = fmt(volts),
    f = fmt(hz)
  let plot = '',
    meters = '',
    schematic = '',
    formula = ''
  if (r.id !== 'RF-04') plot = screen(wave(i, r, cycles))
  if (r.id === 'AC-01') {
    meters =
      bank('01  /  Voltage', [
        ['RMS', volts, 'V'],
        ['Peak', r.Vm, 'V'],
        ['Peak to peak', r.Vpp, 'V'],
      ]) +
      bank('02  /  Timing', [
        ['Period', r.T, 's'],
        ['Period', r.T * 1000, 'ms'],
        ['Angular frequency', r.omega, 'rad/s'],
      ]) +
      bank('03  /  Sine factors', [
        ['Positive half mean', r.Vavg, 'V'],
        ['Full cycle mean', 0, 'V'],
        ['Form factor', r.formFactor],
        ['Peak factor', r.peakFactor],
      ])
    formula = `Vpk = √2 × ${v} V = ${fmt(r.Vm)} V. Vpp = 2 Vpk. T = 1 / ${f} Hz. ω = 2πf. The positive half averages 2 Vpk / π. Opposite halves cancel over a full sine cycle. Form factor = RMS / positive half mean. Peak factor = Vpk / RMS.`
  } else if (r.id === 'CA-02' || r.id === 'PG-03') {
    const pg = r.id === 'PG-03',
      p = pg ? r.phase : r
    const [P, Q, S] = pg ? [r.Ptotal, r.Qtotal, r.Stotal] : [p.P, p.Q, p.S]
    schematic =
      screen('<h3>' + (pg ? mode + ' · Z per winding' : 'Series loop') + '</h3>' + circuit(mode)) +
      screen('<h3>' + (pg ? 'Total power' : 'Power triangle') + '</h3>' + triangle(P, Q, S, p.phi))
    if (pg) {
      const star = mode === 'Star'
      meters = bank(star ? 'Star · line to neutral' : 'Delta · winding', [
        ['Line voltage', r.Vline, 'V'],
        ['Phase voltage', r.Vphase, 'V'],
        ['Line current', r.Iline, 'A'],
        ['Phase current', p.I, 'A'],
      ])
      formula = star
        ? 'Star uses RN, YN and BN voltages. Vphase = Vline / √3. Iline = Iphase. '
        : 'Delta uses RY, YB and BR winding voltages. Vphase = Vline. Iline = √3 Iphase. '
      formula +=
        'For a balanced load, total P, Q and S each equal three times the corresponding phase value. '
    }
    meters += bank(pg ? 'Per phase' : 'Series load', [
      ['Inductive Xʟ', p.XL, 'Ω'],
      ['Capacitive Xᴄ', p.XC, 'Ω'],
      ['Net X', p.X, 'Ω'],
      ['Impedance |Z|', p.Z, 'Ω'],
      ...(!pg
        ? ([
            ['RMS current', p.I, 'A'],
            ['Peak current', peak(r.peak), 'A'],
          ] as Row[])
        : []),
      ['Phase angle', angle(p.phi), '°'],
      ['Power factor', fmt(p.pf) + ' ' + nature(p.phi)],
      ['Active P', p.P, 'W'],
      ['Reactive Q', p.Q, 'var'],
      ['Apparent S', p.S, 'VA'],
    ])
    if (pg)
      meters += bank('Three-phase totals', [
        ['Active P', P, 'W'],
        ['Reactive Q', Q, 'var'],
        ['Apparent S', S, 'VA'],
      ])
    formula += `At ${f} Hz, Xʟ = 2πfL and Xᴄ = 1/(2πfC) for present components. X = ${fmt(p.XL)} − ${fmt(p.XC)} Ω. |Z| = √(R² + X²). I = Vphase / |Z|. φ = atan2(X,R). Positive φ means lagging current, negative means leading. S = Vphase I, P = S cos φ and Q = S sin φ.`
  } else if (r.id === 'RF-04') {
    const status =
      r.position === 0 ? 'Tuned · near resonance' : r.position < 0 ? 'Below resonance' : 'Above resonance'
    plot = screen(response(engine, i, r))
    schematic =
      screen('<h3>Series resonator</h3>' + circuit('RLC')) +
      '<section class="lock ' +
      (r.position === 0 ? 'hit' : '') +
      '"><b>' +
      status +
      '</b><p>Near means within ±0.1% of f₀. It does not guarantee an exact match.</p></section>'
    meters =
      bank('At resonance', [
        ['Frequency f₀', r.f0, 'Hz'],
        ['Angular ω₀', r.omega0, 'rad/s'],
        ['Inductive Xʟ₀', r.XL0, 'Ω'],
        ['Capacitive Xᴄ₀', r.XC0, 'Ω'],
        ['Impedance Z₀', r.Z0, 'Ω'],
        ['Current I₀', r.I0, 'A'],
        ['Power factor', r.PF0],
      ]) +
      bank('Operating point', [
        ['Frequency', hz, 'Hz'],
        ['Inductive Xʟ', r.operatingXL, 'Ω'],
        ['Capacitive Xᴄ', r.operatingXC, 'Ω'],
      ])
    if (r.I0 === null)
      meters +=
        '<p class="warning">Ideal zero resistance. Finite steady-state current and power factor are undefined at resonance.</p>'
    formula = `f₀ = 1 / (2π√LC) = ${fmt(r.f0)} Hz. At resonance the two reactances cancel and Z₀ = R. For R > 0, I₀ = ${v} V / R. The curve samples the C series solver, leaving gaps for undefined or out-of-range values.`
  } else {
    const single = mode === 'Single'
    meters =
      bank(single ? 'Voltage channel' : 'Phase voltage · balanced', [
        ['RMS', volts, 'V'],
        ['Peak', r.Vm, 'V'],
      ]) +
      (single
        ? bank('Current channel', [
            ['RMS', i.amps, 'A'],
            ['Peak', peak(r.peak), 'A'],
          ])
        : '') +
      bank('Sweep timing', [
        ['Frequency', hz, 'Hz'],
        ['Period', r.T, 's'],
        [single ? 'Phase (V − I)' : 'Separation', single ? i.degrees : 120, '°'],
      ])
    formula =
      `V(t) = ${fmt(r.Vm)} sin(2π × ${f} t) V. ` +
      (single
        ? 'I(t) = Ipk sin(2πft − φ). Positive φ delays current. Each trace is scaled to its own peak.'
        : 'Equal phase peaks with offsets 0°, −120° and +120°.') +
      ' The scan highlights a stationary trace. Time is read from the horizontal axis.'
  }
  return `<div class="plot">${plot}</div><div class="meters">${meters}</div>${schematic ? '<div class="schematic">' + schematic + '</div>' : ''}<details class="formula"><summary>Formula notes</summary><p>${formula}</p></details>`
}
