export interface Supply { volts: number; hz: number }
export interface Load extends Supply { ohms: number; mH: number; uF: number }
export type Connection = 'star' | 'delta'

const ac = ['Vm', 'Vpp', 'T', 'omega', 'Vavg', 'formFactor', 'peakFactor'] as const
const phase = ['XL', 'XC', 'X', 'Z', 'I', 'phi', 'pf', 'P', 'Q', 'S'] as const
const totals = ['Vline', 'Vphase', 'Iline', 'Ptotal', 'Qtotal', 'Stotal'] as const
const resonance = ['f0', 'omega0', 'XL0', 'XC0', 'Z0', 'operatingXL', 'operatingXC', 'position'] as const
const required = ['_initialize', 'runAC', 'runSingle', 'runThree', 'runResonance',
  ...ac, ...phase, ...totals, ...resonance, 'currentDefined', 'I0', 'PF0'] as const
type Api = Record<typeof required[number], (...args: number[]) => number>

function supply({ volts, hz }: Supply): [number, number] {
  if (![volts, hz].every(n => Number.isFinite(n) && n > 0))
    throw new RangeError('Enter positive RMS voltage and frequency.')
  return [volts, hz]
}

function components(input: Load) {
  const { ohms, mH, uF } = input
  if (![ohms, mH, uF].every(n => Number.isFinite(n) && n >= 0))
    throw new RangeError('Enter nonnegative R, L and C. Use zero for absent components.')
  const l = mH / 1000
  const c = uF / 1e6
  if ((mH && !l) || (uF && !c)) throw new RangeError('Component too small to convert.')
  return [...supply(input), ohms, l, c]
}

function bind(api: Api) {
  function read<K extends keyof Api>(valid: number, fields: readonly K[]) {
    if (!valid) throw new RangeError('Invalid circuit or numerical range. Resonance requires L and C.')
    const result = {} as Record<K, number>
    for (const field of fields) {
      const value = api[field]()
      if (!Number.isFinite(value)) throw new RangeError('Result outside numerical range.')
      result[field] = value
    }
    return result
  }
  return {
    ac(input: Supply) {
      return read(api.runAC(...supply(input)), ac)
    },
    single(input: Load) {
      return read(api.runSingle(...components(input)), phase)
    },
    three(input: Load, connection: Connection) {
      if (connection !== 'star' && connection !== 'delta') throw new RangeError('Unknown connection.')
      const valid = api.runThree(...components(input), connection === 'star' ? 1 : 2)
      return { ...read(valid, totals), phase: read(valid, phase) }
    },
    resonance(input: Load) {
      const valid = api.runResonance(...components(input))
      const values = read(valid, resonance)
      const current = api.currentDefined() ? read(valid, ['I0', 'PF0']) : { I0: null, PF0: null }
      return { ...values, ...current }
    }
  }
}
export type Engine = ReturnType<typeof bind>

export async function loadEngine(): Promise<Engine> {
  try {
    const response = await fetch(import.meta.env.BASE_URL + 'wasm/circuits.wasm')
    if (!response.ok) throw new Error('HTTP ' + response.status)
    // Zig's WASI reactor requests entropy during _initialize.
    let memory: WebAssembly.Memory
    const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), {
      wasi_snapshot_preview1: {
        random_get(offset: number, length: number) {
          crypto.getRandomValues(new Uint8Array(memory.buffer, offset, length))
          return 0
        }
      }
    })
    memory = instance.exports.memory as WebAssembly.Memory
    for (const key of required) {
      if (typeof instance.exports[key] !== 'function') throw new Error('Missing export ' + key)
    }
    const api = instance.exports as Api
    api._initialize()
    return bind(api)
  } catch (error) {
    throw new Error('Electrical WebAssembly failed to load. Check circuits.wasm and reload. ' + error)
  }
}
