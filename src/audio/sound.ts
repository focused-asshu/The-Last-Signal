import { bar, duration, hall, piano, voice, type Theme } from './score'
import type { Place } from '../game/world/maps'
import type { Id } from '../instruments/model'

export const levels = { master: 72, music: 64, ambience: 54, effects: 62, instruments: 55 }
type Bus = keyof typeof levels
export const preferences = {
  ...levels,
  mute: false,
  tuning: false,
  instant: false,
  reduce: false,
  skip: false,
}
export const storageKey = 'frostpeak.settings.1'
export const systemMotion = matchMedia('(prefers-reduced-motion: reduce)')
export const reduced = () => preferences.reduce || systemMotion.matches
export let configured = false
try {
  const stored = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
  if (stored)
    for (const key of Object.keys(preferences)) {
      const value = stored[key]
      if (
        typeof value === typeof Reflect.get(preferences, key) &&
        (typeof value === 'boolean' || (Number.isFinite(value) && value >= 0 && value <= 100))
      ) {
        Reflect.set(preferences, key, value)
        if (key === 'instant') configured = true
      }
    }
} catch {}
export function savePreferences() {
  configured = true
  document.documentElement.classList.toggle('still', preferences.reduce)
  sound.mix()
  try {
    localStorage.setItem(storageKey, JSON.stringify(preferences))
    return true
  } catch {
    return false
  }
}

type Effect =
  | 'menu'
  | 'cancel'
  | 'confirm'
  | 'talk'
  | 'page'
  | 'find'
  | 'door'
  | 'journal'
  | 'map'
  | 'grass'
  | 'snow'
  | 'wood'
  | 'success'
  | 'train'
  | 'static'
  | 'motor'
  | 'lock'
  | 'knob'
  | 'button'
  | 'switch'
  | 'power'
  | 'measure'
const zones: Record<Place, Theme> = {
  station: 'letter',
  waiting: 'letter',
  village: 'village',
  store: 'village',
  cafe: 'village',
  cottage: 'village',
  forest: 'pines',
  lake: 'pines',
  hydro: 'machines',
  grid: 'machines',
  workshop: 'machines',
  dispatch: 'machines',
  turbine: 'machines',
  research: 'frequency',
  underground: 'frequency',
  summit: 'clouds',
  observatory: 'clouds',
}
type Layer = { key: string; node: GainNode; stop: () => void }
class Sound {
  ctx?: AudioContext
  buses = {} as Record<Bus, GainNode>
  private music?: Layer
  private air?: Layer
  private unit?: Layer
  private noise?: AudioBuffer
  private hall?: GainNode
  private desired: Theme = 'letter'
  private place?: Place
  private live = false
  private bench?: Id
  private lastDial = -1
  private lastTune = -1
  private faults = false
  private seed = 15
  private random() {
    return (this.seed = (this.seed * 16807) % 2147483647) / 2147483647
  }
  get status() {
    return {
      state: this.ctx?.state ?? 'silent',
      theme: this.music?.key,
      air: this.air?.key,
      unit: this.unit?.key,
    }
  }
  unlock() {
    if (this.faults) return
    try {
      if (!this.ctx) {
        const c = (this.ctx = new AudioContext())
        const limiter = c.createDynamicsCompressor()
        limiter.threshold.value = -9
        limiter.ratio.value = 5
        limiter.connect(c.destination)
        for (const key of Object.keys(levels) as Bus[]) {
          const b = (this.buses[key] = c.createGain())
          b.gain.value = 0
          b.connect(key === 'master' ? limiter : this.buses.master)
        }
        this.hall = hall(c, this.buses.music)
        this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate)
        const data = this.noise.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = 2 * this.random() - 1
        this.mix()
        this.sync()
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {})
    } catch {
      this.faults = true
      void this.ctx?.close().catch(() => {})
      this.ctx = undefined
    }
  }
  mix() {
    if (!this.ctx) return
    for (const k of Object.keys(levels) as Bus[]) {
      const v = k === 'master' && preferences.mute ? 0 : preferences[k] / 100
      this.buses[k].gain.setTargetAtTime(v, this.ctx.currentTime, 0.018)
    }
  }
  private fade(old: Layer | undefined) {
    if (!old || !this.ctx) return
    const t = this.ctx.currentTime,
      g = old.node.gain
    g.cancelScheduledValues(t)
    g.setTargetAtTime(0, t, 0.23)
    old.stop()
    window.setTimeout(() => old.node.disconnect(), 1500)
  }
  private layer(key: string, dest: AudioNode, level = 1) {
    const c = this.ctx!,
      node = c.createGain()
    node.gain.value = 0
    node.gain.setTargetAtTime(level, c.currentTime, 0.32)
    node.connect(dest)
    return { key, node, stop: () => {} }
  }
  private wash(out: AudioNode, t: number, length: number, f: number, v: number, q = 0.6, attack = 0.015) {
    const c = this.ctx!,
      s = c.createBufferSource(),
      b = c.createBiquadFilter(),
      g = c.createGain()
    s.buffer = this.noise!
    s.loop = true
    b.type = 'bandpass'
    b.frequency.value = f
    b.Q.value = q
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(v, t + attack)
    g.gain.exponentialRampToValueAtTime(0.00001, t + length)
    s.connect(b).connect(g).connect(out)
    s.start(t, this.random() * 2)
    s.stop(t + length + 0.02)
  }
  private airBar(out: AudioNode, p: Place, live: boolean, t: number, i: number) {
    const wind = p === 'summit' || p === 'forest' || p === 'research'
    this.wash(out, t, 12, wind ? 360 : 210, wind ? 0.145 : 0.068, 0.72, 3.2)
    if (p === 'station' || p === 'waiting') {
      this.wash(out, t + 0.6, 4, 2250, 0.043, 1, 0.7)
      if (i % 5 === 0) this.fx('train', out)
    }
    if (p === 'forest' || p === 'village') {
      if (p === 'forest') this.wash(out, t, 6, 2650, 0.034, 0.6, 1.8)
      const f = 1500 + this.random() * 600
      if (i % 3 !== 2)
        for (let k = 0; k < 3; k++)
          voice(out, t + 1 + k * 0.22, f + k * 120, 0.017, 0.035, 0.2, 'sine', f + (k === 2 ? -460 : 690))
    }
    if (p === 'village' || p === 'cafe' || p === 'store') {
      for (const x of [0.7, 1.15, 1.5]) voice(out, t + x, 314, 0.016, 0.01, 0.21, 'triangle', 129)
    }
    if (p === 'summit' || p === 'observatory') this.wash(out, t, 8, 3250, 0.024, 1.1, 2.6)
    if (p === 'lake' || p === 'hydro' || p === 'turbine') {
      this.wash(out, t, 11, 930, p === 'hydro' ? 0.18 : 0.072, 0.55, 3)
      for (let k = 0; k < 7; k++)
        voice(out, t + k * 0.56, 241 + this.random() * 76, 0.014, 0.034, 0.28, 'sine', 525)
    }
    if (p === 'research' || p === 'underground') this.wash(out, t + 0.15, 5, 1920, 0.035, 1.5, 0.9)
    if (live) for (const f of [83, 166.5]) voice(out, t, f, 0.042, 2.4, 11, 'triangle')
  }
  private sync() {
    const c = this.ctx
    if (!c) return
    if (this.music?.key !== this.desired) {
      this.fade(this.music)
      const id = this.desired,
        l = (this.music = this.layer(id, this.hall!))
      let next = c.currentTime + 0.055,
        i = 0
      const queue = () => {
        if (c.state === 'closed') return
        if (next < c.currentTime) next = c.currentTime + 0.04
        if (next < c.currentTime + 0.42) {
          bar(l.node, id, i++, next)
          next += duration(id)
        }
      }
      queue()
      const handle = window.setInterval(queue, 150)
      l.stop = () => window.clearInterval(handle)
    }
    const p = this.place,
      live = this.live
    const airKey = p ? p + '-' + live : undefined
    if (this.air?.key !== airKey) {
      this.fade(this.air)
      this.air = undefined
      if (p) {
        const l = (this.air = this.layer(airKey!, this.buses.ambience))
        let i = 0
        const start = () => {
          if (c.state === 'running') this.airBar(l.node, p, live, c.currentTime + 0.03, i++)
        }
        this.airBar(l.node, p, live, c.currentTime + 0.03, i++)
        const handle = window.setInterval(start, 4050)
        l.stop = () => window.clearInterval(handle)
      }
    }
    if (this.bench !== this.unit?.key) {
      this.fade(this.unit)
      this.unit = undefined
      if (this.bench) {
        const l = (this.unit = this.layer(this.bench, this.buses.instruments, 0.028)),
          hum = c.createOscillator()
        hum.type = 'triangle'
        hum.frequency.value = 81 + Number(this.bench.slice(-1)) * 6
        hum.connect(l.node)
        hum.start()
        l.stop = () => hum.stop(c.currentTime + 1)
        this.fx('power')
      }
    }
  }
  region(place?: Place, live = false, theme?: Theme) {
    this.place = place
    this.live = live
    this.desired = theme ?? (place ? zones[place] : 'letter')
    this.sync()
  }
  instrument(id?: Id) {
    this.bench = id
    this.sync()
  }
  tune(hz: number, f0: number) {
    const c = this.ctx
    if (!c || !preferences.tuning || this.bench !== 'RF-04' || c.currentTime - this.lastTune < 0.12) return
    this.lastTune = c.currentTime
    const d = Math.min(1, Math.abs(hz / f0 - 1) * 5)
    for (const f of [294, 294 + 16 * d]) voice(this.buses.instruments, c.currentTime, f, 0.047, 0.07, 0.86)
  }
  fx(id: Effect, dest?: AudioNode) {
    const c = this.ctx
    if (!c) return
    const t = c.currentTime + 0.004
    const inst = ['knob', 'button', 'switch', 'power', 'measure'].includes(id)
    const out = dest ?? this.buses[inst ? 'instruments' : 'effects']
    const tap = (f: number, v = 0.09, d = 0.09, offset = 0) =>
      voice(out, t + offset, f, v, 0.003, d, 'triangle', f * 0.54)
    const grit = (f: number, v: number, d: number) => this.wash(out, t, d, f, v, 1.1, 0.004)
    const r = 0.9 + this.random() * 0.21
    switch (id) {
      case 'knob':
        if (t - this.lastDial < 0.05) return
        this.lastDial = t
        tap(1320 * r, 0.058, 0.035)
        grit(1800, 0.1, 0.038)
        break
      case 'switch':
        tap(465)
        tap(760, 0.08, 0.05, 0.052)
        grit(2460, 0.12, 0.06)
        break
      case 'button':
        tap(400 * r, 0.1, 0.081)
        grit(1200, 0.091, 0.055)
        break
      case 'power':
        tap(197, 0.14, 0.23)
        tap(516, 0.12, 0.08, 0.1)
        voice(out, t + 0.06, 110, 0.065, 0.08, 0.58, 'sine', this.bench === 'OS-05' ? 710 : 335)
        break
      case 'measure':
        piano(out, t, 62 + Number(this.bench?.slice(-1) ?? 0), 0.077, 0.46)
        tap(530, 0.05)
        break
      case 'wood':
        tap(165 * r, 0.1, 0.17)
        grit(413, 0.105, 0.14)
        break
      case 'grass':
      case 'snow':
        grit((id === 'grass' ? 1300 : 2590) * r, 0.079, id === 'snow' ? 0.24 : 0.14)
        tap(113 * r, 0.05, 0.12)
        break
      case 'journal':
      case 'map':
        grit(1450, 0.115, 0.36)
        this.wash(out, t + 0.085, 0.23, 2700, 0.06)
        break
      case 'door':
        tap(200, 0.17, 0.32)
        grit(610, 0.19, 0.16)
        tap(139, 0.12, 0.2, 0.17)
        break
      case 'page':
        tap(697 * r, 0.04, 0.052)
        break
      case 'menu':
        tap(496, 0.068)
        break
      case 'talk':
      case 'confirm':
      case 'cancel':
        piano(out, t, id === 'cancel' ? 54 : 62, 0.063, 0.43)
        break
      case 'train':
        for (const f of [247, 370, 493]) voice(out, t + 0.08, f, 0.049, 0.41, 2.9, 'triangle', f * 0.96)
        this.wash(out, t, 3, 240, 0.24, 0.45, 0.45)
        for (let k = 0; k < 10; k++) tap(112, 0.078, 0.16, 0.22 * k)
        break
      case 'static':
        this.wash(out, t, 1.2, 1750, 0.15, 0.6, 0.12)
        break
      case 'motor':
        voice(out, t, 48, 0.19, 0.42, 2.2, 'triangle', 145)
        tap(216, 0.16, 0.15)
        break
      case 'lock':
      case 'success':
      case 'find':
        ;(id === 'find' ? [74, 78] : [69, 76, 74]).forEach((m, i) => piano(out, t + i * 0.28, m, 0.11, 1.6))
        break
    }
  }
}
export const sound = new Sound()
document.documentElement.classList.toggle('still', preferences.reduce)
function unlock(e: Event) {
  if (e.isTrusted) sound.unlock()
}
window.addEventListener('pointerdown', unlock, true)
window.addEventListener('keydown', unlock, true)
window.addEventListener(
  'click',
  (e) => {
    const button = (e.target as Element)?.closest('button')
    if (button && !button.closest('.bench'))
      sound.fx(button.matches('.leave,[type=button].cancel') ? 'cancel' : 'menu')
  },
  true,
)
document.addEventListener('visibilitychange', () => {
  const c = sound.ctx
  if (!c) return
  if (document.hidden) void c.suspend().catch(() => {})
  else void c.resume().catch(() => {})
})
