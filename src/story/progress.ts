import { chapters, route, thanks, type Sample } from './chapters'
import { calculate, validate, fmt, type Measurement, type Id, type Values } from '../instruments/model'
import type { Engine } from '../electrical/engine'
import { maps, names, type Place } from '../game/world/maps'
import { cast, type Speaker } from '../game/people/cast'
import { discoveries } from '../game/world/discoveries'
import type { Journal } from '../game/people/journal'

const ac = { Vm: 325.269, Vpp: 650.538, T: 0.02, omega: 314.159 }
const grid = { volts: 400, hz: 50, ohms: 20, mH: 0, uF: 0 }
const coil = { volts: 100, ohms: 10, mH: 100, uF: 100 }
const targets: Record<Sample, [Id, string, Partial<Values>, Record<string, number>]> = {
  supply: ['AC-01', 'AC', { volts: 230, hz: 50 }, ac],
  motor: [
    'CA-02',
    'RL',
    { volts: 100, hz: 50, ohms: 30, mH: 127.323954 },
    { XL: 40, Z: 50, I: 2, pf: 0.6, P: 120, Q: 160, S: 200 },
  ],
  star: ['PG-03', 'Star', grid, { Vphase: 230.9401, Iline: 11.547005, Ptotal: 8000 }],
  delta: ['PG-03', 'Delta', grid, { Vphase: 400, Iline: 34.641016, Ptotal: 24000 }],
  baseline: ['RF-04', 'RLC', { ...coil, hz: 40 }, { f0: 50.329212, position: -1 }],
  tuned: ['RF-04', 'RLC', coil, { f0: 50.329212, position: 0 }],
  single: ['OS-05', 'Single', { volts: 230, hz: 50, amps: 5, degrees: 30 }, { ...ac, peak: 7.071068 }],
  three: ['OS-05', 'Three', { volts: 230, hz: 50 }, ac],
}
function matches(actual: object, expected: object) {
  return Object.entries(expected).every(([k, v]) => {
    const n = Reflect.get(actual, k)
    return Number.isFinite(n) && Math.abs(n - v) <= 1e-8 + Math.abs(v) * 1e-5
  })
}
export function accepts(key: Sample, m: Measurement) {
  const [id, mode, input, result] = targets[key]
  return (
    m.success === true &&
    m.source === 'world' &&
    m.instrument === id &&
    m.result?.id === id &&
    m.input?.mode === mode &&
    matches(m.input, input) &&
    matches(m.result, result)
  )
}
function summary({ input: i, result: r }: Measurement) {
  switch (r.id) {
    case 'AC-01':
      return fmt(r.Vm) + ' V peak · ' + fmt(r.Vpp) + ' V pp · ' + fmt(r.T) + ' s · ' + fmt(r.omega) + ' rad/s'
    case 'CA-02':
      return (
        fmt(r.Z) +
        ' Ω · ' +
        fmt(r.I) +
        ' A · PF ' +
        fmt(r.pf) +
        ' lagging · ' +
        fmt(r.P) +
        ' W · +' +
        fmt(r.Q) +
        ' var · ' +
        fmt(r.S) +
        ' VA'
      )
    case 'PG-03':
      return fmt(r.Vphase) + ' V phase · ' + fmt(r.Iline) + ' A line · ' + fmt(r.Ptotal) + ' W total'
    case 'RF-04':
      return fmt(i.hz) + ' Hz operating · ' + fmt(r.f0) + ' Hz resonance'
    case 'OS-05':
      return (
        fmt(r.Vm) +
        ' V peak · ' +
        (i.mode === 'Single' ? fmt(i.degrees) + '° current lag' : '120° between phase voltages')
      )
  }
}
export class Journey {
  cursor = 0
  readings = new Map<Sample, Measurement>()
  constructor(public name: string) {}
  get active() {
    return route.at(this.cursor)
  }
  get finished() {
    return this.cursor === route.length
  }
  restored(id: string) {
    return route.slice(this.cursor).every((x) => x.mission.id !== id) && chapters.some((c) => c.id === id)
  }
  contact(id: string, place: Place) {
    const step = this.active?.step
    return step?.place === place && step.contact === id ? step : undefined
  }
  dialogue(id: Speaker, place: Place) {
    const pages = this.contact(id, place)?.pages
    if (pages?.length) return pages
    const line = thanks[id]
    if (
      line &&
      (this.finished ||
        (['mira', 'rowan', 'sol'].includes(id) && this.restored('generator')) ||
        (['elias', 'luna'].includes(id) && this.restored('machines')) ||
        (['arthur', 'tess'].includes(id) && this.restored('network')) ||
        (id === 'iris' && this.restored('archive')))
    )
      return [{ speaker: id, text: line, smile: true }]
  }
  submit(m: Measurement, confirm: boolean) {
    const step = this.active?.step
    if (!step || step.instrument !== m.instrument) return false
    const key = confirm ? step.confirm : step.sample
    if (!key || !accepts(key, m)) return false
    // The response must finish before committing restoration. Escape leaves this step retryable.
    if (confirm) return true
    this.readings.set(key, m)
    this.cursor++
    return true
  }
  record(book: Journal) {
    const s = book.sections
    s.Objectives.clear()
    s.Reference.set('models', {
      title: 'Simulation only',
      detail:
        'Ideal circuit models for learning. These fictional repairs are never instructions for working on live equipment.',
    })
    s.Reference.set('power', {
      title: 'Reading power',
      detail:
        'Active power (W) does work. Reactive power (var) describes energy exchanged with fields. Apparent power (VA) sets the scale for both.',
    })
    for (const { mission: m, step } of route.slice(0, this.cursor + 1)) {
      if (m.hint)
        s.Reference.set(m.id, { title: m.chapter + ' · ' + m.title, detail: [m.specs, m.hint].join(' · ') })
      if (step === this.active?.step) break
      s.Objectives.set(String(s.Objectives.size), {
        title: '✓ ' + m.chapter + ' · ' + step.task,
        detail: step.sample ? summary(this.readings.get(step.sample)!) : names[step.place],
      })
    }
    const a = this.active
    if (this.restored('receiver'))
      s.Notes.set('call', {
        title: 'The automatic call',
        detail: 'Evelyn’s repeated call points to the summit archive. Three notes leave space for an answer.',
      })
    if (this.restored('archive'))
      s.Notes.set('archive', {
        title: 'Test forty-seven',
        detail:
          'A father across the ridge learned his daughter was home. Iris heard proof that her mother reached someone.',
      })
    s.Objectives.set(
      'now',
      a
        ? {
            title: a.mission.chapter + ' · ' + a.mission.title,
            detail: [
              a.mission.description,
              a.step.task + ' / ' + names[a.step.place],
              a.mission.specs,
              a.mission.hint,
            ]
              .filter(Boolean)
              .join('  •  '),
          }
        : {
            title: 'Every Light Has a Story',
            detail: 'Journey complete. Explore Frostpeak Valley at your own pace.',
          },
    )
  }
}
export function guide(j: Journey, place: Place) {
  const a = j.active
  if (!a) return 'Every Light Has a Story · Explore freely'
  const queue: { p: Place; via?: Place }[] = [{ p: place }],
    seen = new Set([place])
  for (const { p, via } of queue) {
    if (p === a.step.place) {
      const g = maps[place].gates.find((x) => x.to === via)
      const dir =
        g?.kind === 'trail'
          ? ({ 754: 'East', 46: 'West' }[g.at[0]] ?? (g.at[1] < 200 ? 'North' : 'South'))
          : g?.kind === 'exit'
            ? 'Exit'
            : via === 'workshop'
              ? 'Southeast mill'
              : via === 'underground'
                ? 'Hatch'
                : 'Door'
      return a.mission.chapter + ' · ' + a.step.task + (via ? '  /  ' + dir + ' · ' + names[via] : '')
    }
    const exits = p === 'forest' && a.step.place === 'grid' ? [...maps[p].gates].reverse() : maps[p].gates
    for (const g of exits)
      if (!seen.has(g.to)) {
        seen.add(g.to)
        queue.push({ p: g.to, via: via ?? g.to })
      }
  }
}

export const slot = 'frostpeak.journey'
export interface Save {
  version: 1
  name: string
  cursor: number
  place: Place
  instant: boolean
  flags: string[]
  readings: [Sample, Measurement][]
}
const flags = new Set([
  ...Object.keys(names).map((x) => 'visited.' + x),
  ...Object.keys(cast).map((x) => 'met.' + x),
  ...discoveries.map((d) => 'read.' + d.id),
])
function valid(s: Save) {
  if (
    s?.version !== 1 ||
    typeof s.name !== 'string' ||
    !s.name.trim() ||
    s.name.length > 20 ||
    typeof s.instant !== 'boolean' ||
    !Object.hasOwn(names, s.place) ||
    typeof s.place !== 'string' ||
    !Number.isInteger(s.cursor) ||
    s.cursor < 0 ||
    s.cursor > route.length
  )
    return false
  if (
    !Array.isArray(s.flags) ||
    !s.flags.every((k) => flags.has(k)) ||
    !s.flags.includes('visited.' + s.place) ||
    !Array.isArray(s.readings)
  )
    return false
  if (
    (s.place === 'summit' || s.place === 'observatory') &&
    route.slice(s.cursor).some((x) => x.mission.id === 'receiver')
  )
    return false
  if (new Set(s.flags).size !== s.flags.length) return false
  let count = 0
  for (const { step } of route.slice(0, s.cursor)) {
    if (!s.flags.includes('visited.' + step.place)) return false
    if (
      step.contact &&
      !s.flags.includes((Object.hasOwn(cast, step.contact) ? 'met.' : 'read.') + step.contact)
    )
      return false
    if (step.sample) {
      const entry = s.readings[count++]
      if (!Array.isArray(entry) || entry[0] !== step.sample || !accepts(step.sample, entry[1])) return false
    }
  }
  return count === s.readings.length
}
export function load(engine: Engine) {
  try {
    const raw = localStorage.getItem(slot)
    if (raw === null) return {}
    const save: Save = JSON.parse(raw)
    if (!valid(save)) throw Error()
    for (const [, m] of save.readings) {
      const input = validate(m.instrument, m.input.mode, m.input)
      const result = calculate(engine, m.instrument, input)
      if (
        JSON.stringify(input) !== JSON.stringify(m.input) ||
        JSON.stringify(result) !== JSON.stringify(m.result)
      )
        throw Error()
    }
    return { save }
  } catch (e) {
    return {
      warning:
        e instanceof DOMException
          ? 'Storage unavailable · session only'
          : 'Unreadable save · start again to replace it',
    }
  }
}
export function persist(j: Journey, place: Place, state: Map<string, boolean>, instant: boolean) {
  try {
    const data: Save = {
      version: 1,
      name: j.name,
      cursor: j.cursor,
      place,
      instant,
      flags: [...state.keys()],
      readings: [...j.readings],
    }
    if (!valid(data)) return false
    localStorage.setItem(slot, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
