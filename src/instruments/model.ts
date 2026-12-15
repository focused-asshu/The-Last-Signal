import type { Engine, Load } from '../electrical/engine'
import type { Place, Point } from '../game/world/maps'

export const labels = {
  volts: 'Voltage · V RMS',
  hz: 'Frequency · Hz',
  ohms: 'Resistance · Ω',
  mH: 'Inductance · mH',
  uF: 'Capacitance · µF',
  amps: 'Current · A RMS',
  degrees: 'Phase · °',
}
export type Field = keyof typeof labels
export type Values = Record<Field, number>
export const defaults: Values = {
  volts: 100,
  hz: 50,
  ohms: 30,
  mH: 127.323954,
  uF: 79.577472,
  amps: 5,
  degrees: 30,
}
interface Unit {
  title: string
  place: Place
  at: Point
  description: string
  modes: string[]
  preset: Partial<Values>
}
export const units = {
  'AC-01': {
    title: 'Generator Diagnostic Unit',
    place: 'turbine',
    at: [175, 108],
    description: 'Inspect the generator supply and its sine wave.',
    modes: ['AC'],
    preset: { volts: 230 },
  },
  'CA-02': {
    title: 'Circuit Analyzer',
    place: 'workshop',
    at: [295, 187],
    description: 'Build a series load and compare voltage with current.',
    modes: ['RL', 'R', 'L', 'C', 'RC', 'RLC'],
    preset: {},
  },
  'PG-03': {
    title: 'Grid Diagnostic Console',
    place: 'dispatch',
    at: [273, 110],
    description: 'Compare balanced star and delta windings.',
    modes: ['Star', 'Delta'],
    preset: { volts: 400, ohms: 20, mH: 0, uF: 0 },
  },
  'RF-04': {
    title: 'Resonance Tuner',
    place: 'underground',
    at: [245, 115],
    description: 'Sweep a series RLC circuit to locate resonance.',
    modes: ['RLC'],
    preset: { ohms: 10, mH: 100, uF: 100, hz: 40 },
  },
  'OS-05': {
    title: 'Signal Observatory',
    place: 'observatory',
    at: [330, 116],
    description: 'Trace phase shifts on a calibrated time axis.',
    modes: ['Single', 'Three'],
    preset: { volts: 230 },
  },
} satisfies Record<string, Unit>
export type Id = keyof typeof units
export const ids = Object.keys(units) as Id[]
export function fields(id: Id, mode: string): Field[] {
  if (!(units[id].modes as string[]).includes(mode)) throw Error('Choose a valid configuration.')
  const out: Field[] = ['volts', 'hz']
  if (id === 'OS-05' && mode === 'Single') out.push('amps', 'degrees')
  if (id === 'PG-03' || id === 'RF-04') out.push('ohms', 'mH', 'uF')
  if (id === 'CA-02') {
    if (mode.includes('R')) out.push('ohms')
    if (mode.includes('L')) out.push('mH')
    if (mode.includes('C')) out.push('uF')
  }
  return out
}
export interface Input extends Load {
  mode: string
  amps: number
  degrees: number
}
export function validate(id: Id, mode: string, raw: Partial<Values>): Input {
  const values: Input = { mode, volts: 0, hz: 0, ohms: 0, mH: 0, uF: 0, amps: 0, degrees: 0 }
  for (const key of fields(id, mode)) {
    const v = raw[key]
    if (v === undefined || !Number.isFinite(v)) throw Error('Enter a finite number for ' + labels[key] + '.')
    const allowZero =
      (id === 'PG-03' && ['ohms', 'mH', 'uF'].includes(key)) ||
      (id === 'RF-04' && key === 'ohms') ||
      key === 'amps'
    if (key === 'degrees') {
      if (Math.abs(v) > 90) throw Error('Phase must be between −90° and +90°.')
    } else if (v < 0 || (!allowZero && v === 0))
      throw Error(labels[key] + (allowZero ? ' cannot be negative.' : ' must be positive.'))
    values[key] = v
  }
  if (id === 'PG-03' && !values.ohms && !values.mH && !values.uF)
    throw Error('Include at least one nonzero component per phase.')
  return values
}
function peak(engine: Engine, value: number, hz: number) {
  if (!value) return 0
  // Use the same C sinusoid conversion for current. The AC routine also checks Vpp.
  try {
    // If Vpp would overflow for this input, use C's peak-to-peak result for half the magnitude.
    return value > Number.MAX_VALUE / 4
      ? engine.ac({ volts: value / 2, hz }).Vpp
      : engine.ac({ volts: value, hz }).Vm
  } catch (e) {
    if (e instanceof RangeError) return null
    throw e
  }
}
export function calculate(engine: Engine, id: Id, input: Input) {
  switch (id) {
    case 'AC-01':
      return { id, ...engine.ac(input) }
    case 'CA-02': {
      const r = engine.single(input)
      return { id, ...r, peak: peak(engine, r.I, input.hz) }
    }
    case 'PG-03':
      return { id, ...engine.three(input, input.mode === 'Star' ? 'star' : 'delta') }
    case 'RF-04':
      return { id, ...engine.resonance(input) }
    case 'OS-05':
      return { id, ...engine.ac(input), peak: peak(engine, input.amps, input.hz) }
  }
}
export type Reading = ReturnType<typeof calculate>
export type Source = 'world' | 'free'
export interface Measurement {
  instrument: Id
  input: Readonly<Input>
  result: Reading
  success: true
  source: Source
}
export function fmt(n: number | null) {
  if (n === null) return 'Undefined'
  if (!Number.isFinite(n)) return 'Out of range'
  if (n !== 0 && (Math.abs(n) < 0.0001 || Math.abs(n) >= 1e7)) return n.toExponential(5)
  return String(+n.toPrecision(8))
}
export const angle = (phi: number) => (phi * 180) / Math.PI
export const nature = (phi: number) => (phi > 0 ? 'lagging' : phi < 0 ? 'leading' : 'unity')

// Logarithmic display sampling only. Each point is an independent native circuit call.
export function sweep(engine: Engine, input: Input, r: Extract<Reading, { id: 'RF-04' }>) {
  const a = Math.min(Math.log10(r.f0) - 0.68, Math.log10(input.hz) - 0.1)
  const b = Math.max(Math.log10(r.f0) + 0.68, Math.log10(input.hz) + 0.1)
  const frequencies = [input.hz, r.f0]
  for (let i = 0; i <= 256; i++) frequencies.push(10 ** (a + ((b - a) * i) / 256))
  const points = [...new Set(frequencies)]
    .filter((f) => f > 0 && Number.isFinite(f))
    .sort((x, y) => x - y)
    .map((hz) => {
      if (hz === r.f0 && r.I0 === null) return { hz, current: null }
      try {
        return { hz, current: engine.single({ ...input, hz }).I }
      } catch (e) {
        if (e instanceof RangeError) return { hz, current: null }
        throw e
      }
    })
  return { points, a, b }
}
