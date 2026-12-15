import { fmt, angle, sweep, type Input, type Reading } from './model'
import type { Engine } from '../electrical/engine'

const green = '#9bffac',
  amber = '#ffca75',
  blue = '#8fdcff'
const round = (x: number) => {
  if (!Number.isFinite(x)) throw Error('Graph outside plotting range.')
  return +x.toFixed(2)
}
const svg = (w: number, h: number, label: string, content: string) =>
  `<svg role="img" aria-label="${label}" viewBox="0 0 ${w} ${h}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">${content}</svg>`
const line = (x: number, y: number, u: number, v: number, color = 'currentColor', extra = '') =>
  `<path d="M${round(x)} ${round(y)} L${round(u)} ${round(v)}" stroke="${color}" ${extra}/>`
const text = (x: number, y: number, s: string, color = 'currentColor', anchor = 'middle') =>
  `<text x="${round(x)}" y="${round(y)}" text-anchor="${anchor}" stroke="none" fill="${color}" font-size="13">${s}</text>`
const dash = 'stroke-dasharray="5 5"'
const tick = (n: number) =>
  n === 0 ? '0' : n >= 10000 || n < 0.001 ? n.toExponential(1) : String(+n.toPrecision(4))
function grid() {
  let g = ''
  for (let j = 0; j <= 10; j++) g += line(56 + 46 * j, 19, 56 + 46 * j, 203)
  for (let i = 0; i <= 8; i++) g += line(56, 19 + 23 * i, 516, 19 + 23 * i)
  return '<g opacity=".19" stroke-width="1">' + g + '</g>' + line(56, 111, 516, 111, '#629076')
}
export function phaseOffsets(i: Input, r: Reading) {
  if (r.id === 'PG-03' || (r.id === 'OS-05' && i.mode === 'Three'))
    return [0, (-2 * Math.PI) / 3, (2 * Math.PI) / 3]
  if (r.id === 'CA-02') return [0, -r.phi]
  if (r.id === 'OS-05') return [0, (-i.degrees * Math.PI) / 180]
  return [0]
}
export function wave(i: Input, r: Reading, cycles: number) {
  const offsets = phaseOffsets(i, r)
  const triple = offsets.length === 3
  const names = triple
    ? i.mode === 'Delta'
      ? ['RY', 'YB', 'BR']
      : i.mode === 'Star'
        ? ['RN', 'YN', 'BN']
        : ['R', 'Y', 'B']
    : ['Voltage', 'Current']
  const colors = [green, amber, blue]
  const span = cycles / i.hz
  if (cycles > 32 || cycles < 0.001)
    return '<p>Outside trace resolution. Choose a different timebase or a cycle-locked sweep.</p>'
  if (!(span > 0 && Number.isFinite(span))) return '<p>Time span outside display range.</p>'
  const ms = Number.isFinite(span * 1000)
  const axis = ms ? span * 1000 : span
  let body = grid() + text(49, 115, '0', green, 'end')
  for (let j = 0; j <= 5; j++)
    body += text(56 + j * 92, 223, tick(axis * (j / 5)), green, j === 5 ? 'end' : j ? 'middle' : 'start')
  body += text(285, 242, 'Elapsed time (' + (ms ? 'ms' : 's') + ')')
  if (r.id === 'AC-01') {
    const y = 111 - 82 * (i.volts / r.Vm)
    body += line(56, y, 516, y, amber, dash) + text(52, y + 5, 'RMS', amber, 'end')
    body +=
      line(56, 29, 516, 29, green, dash) +
      text(52, 33, '+Vpk', green, 'end') +
      text(52, 198, '−Vpk', green, 'end')
  } else body += text(48, 33, '+1', green, 'end') + text(48, 197, '−1', green, 'end')
  offsets.forEach((offset, k) => {
    const amp = r.id === 'OS-05' && k === 1 && !triple && i.amps === 0 ? 0 : 82
    let path = ''
    for (let j = 0; j <= 800; j++) {
      const t = j / 800
      path +=
        (j ? 'L' : 'M') +
        round(56 + t * 460) +
        ' ' +
        round(111 - amp * Math.sin(2 * Math.PI * t * cycles + offset))
    }
    body += `<path id="channel${k}" class="trace" stroke="${colors[k]}" stroke-width="2.15" d="${path}" ${k === 1 && !triple ? 'stroke-dasharray="7 3"' : ''}/><use href="#channel${k}" class="beam"/>`
  })
  const legends = offsets.map((_, k) => `<span style="color:${colors[k]}">━ ${names[k]}</span>`).join(' ')
  return (
    `<div class="legend">${legends}</div>` +
    svg(550, 248, 'Time trace', body) +
    `<div class="cal">${r.id === 'AC-01' ? 'Peak ±' + fmt(r.Vm) + ' V · RMS ' + fmt(i.volts) + ' V' : triple ? 'Per-unit amplitude · 120° spacing' : 'Independent peak scales · V and A'}<br>${fmt(axis / 10)} ${ms ? 'ms' : 's'} / div · ${fmt(cycles)} cycle${cycles === 1 ? '' : 's'}</div>`
  )
}
export function triangle(p: number, q: number, s: number, phi: number) {
  if (!s) return '<p>Power below display resolution</p>'
  const x = 30 + 132 * (p / s),
    y = q === 0 ? 89 : q < 0 ? 28 : 157,
    end = y - 132 * (q / s)
  const body =
    line(30, y, x, y, green) +
    line(x, y, x, end, amber) +
    line(30, y, x, end, blue, dash) +
    text(24, 16, 'φ ' + fmt(angle(phi)) + '°', blue, 'start') +
    text(30, 181, 'P → ' + fmt(p) + ' W', green, 'start') +
    text(30, 201, 'Q ' + (q < 0 ? '↓' : q > 0 ? '↑' : '·') + ' ' + fmt(q) + ' var', amber, 'start') +
    text(30, 221, 'S   ' + fmt(s) + ' VA', blue, 'start')
  const label = q === 0 ? 'Unity · P = S' : p === 0 ? 'Reactive · |Q| = S' : ''
  return svg(208, 230, 'Power triangle', body + (label ? text(113, 64, label) : ''))
}
export function circuit(mode: string) {
  if (mode === 'Star' || mode === 'Delta') {
    const delta = mode === 'Delta'
    const nodes = [
      [110, 20],
      [28, 152],
      [192, 152],
    ]
    let body = ''
    nodes.forEach(([x, y], k) => {
      const [u, v] = delta ? nodes[(k + 1) % 3] : [110, 106]
      const len = Math.hypot(u - x, v - y),
        rot = angle(Math.atan2(v - y, u - x))
      body += `<g transform="translate(${x} ${y}) rotate(${rot})">${line(0, 0, len, 0)}<rect x="${len / 2 - 17}" y="-8" width="34" height="16" fill="#122821"/></g>`
      body +=
        text((x + u) / 2, (y + v) / 2 + 4, 'Z', amber) +
        text(x + (k === 0 ? 0 : k === 1 ? -15 : 15), k === 0 ? 13 : y + 4, 'RYB'[k])
      body += `<circle cx="${x}" cy="${y}" r="3" fill="currentColor"/>`
    })
    if (!delta) body += '<circle cx="110" cy="106" r="3" fill="currentColor"/>' + text(124, 109, 'N')
    return svg(220, 178, mode + ' balanced load', body)
  }
  const paths: Record<string, string> = {
    R: 'M0 0h4l4 -8 7 16 7 -16 7 16 7 -16 4 8h4',
    L: 'M0 0h2a5 7 0 0 1 10 0a5 7 0 0 1 10 0a5 7 0 0 1 10 0a5 7 0 0 1 10 0h2',
    C: 'M0 0h18m0 -13v26m8 -26v26m0 -13h18',
  }
  let body =
    '<path d="M22 57V34H218V94H22V81"/><circle cx="22" cy="69" r="12"/><path d="M14 69q4 -10 8 0t8 0"/>'
  for (let k = 0; k < mode.length; k++) {
    const x = 120 + (k - (mode.length - 1) / 2) * 58
    body +=
      `<g transform="translate(${x - 22} 34)"><rect x="0" y="-2" width="44" height="4" stroke="none" fill="#122821"/><path d="${paths[mode[k]]}"/></g>` +
      text(x, 15, mode[k], amber)
  }
  return svg(238, 110, 'Series ' + mode, body)
}
export function response(engine: Engine, i: Input, r: Extract<Reading, { id: 'RF-04' }>) {
  const { points, a, b } = sweep(engine, i, r)
  const x = (hz: number) => 56 + 460 * ((Math.log10(hz) - a) / (b - a))
  // Leave a visible break around the ideal pole even if the operating frequency
  // rounds to the same pixel as the singularity. Never show a finite apex there.
  const gapAt = (hz: number) => r.I0 === null && Math.abs(x(hz) - x(r.f0)) < 4
  const max = Math.max(...points.map((p) => (gapAt(p.hz) ? 0 : (p.current ?? 0))))
  if (max <= 0) return '<p>Response outside measurement range.</p>'
  let path = '',
    gap = true
  for (const p of points) {
    if (p.current === null || gapAt(p.hz)) {
      gap = true
      continue
    }
    path += (gap ? 'M' : 'L') + round(x(p.hz)) + ' ' + round(203 - 172 * (p.current / max))
    gap = false
  }
  let body =
    grid() +
    `<path stroke-width="2.5" d="${path}"/>` +
    line(x(i.hz), 19, x(i.hz), 203, blue) +
    line(x(r.f0), 19, x(r.f0), 203, amber, dash) +
    text(56, 16, fmt(max) + ' A RMS', green, 'start') +
    text(48, 203, '0', green, 'end')
  for (let k = 0; k <= 4; k++) {
    const hz = 10 ** (a + ((b - a) * k) / 4)
    if (hz > 0 && Number.isFinite(hz))
      body += text(56 + 115 * k, 224, tick(hz), green, k === 0 ? 'start' : k === 4 ? 'end' : 'middle')
  }
  return (
    '<div class="legend"><span style="color:' +
    amber +
    '">┊ Resonance</span> <span style="color:' +
    blue +
    '">│ Operating</span></div>' +
    svg(550, 250, 'RMS current versus frequency', body + text(285, 245, 'Frequency (Hz) · log scale')) +
    (r.I0 === null ? '<div class="cal">Ideal LC · gap at singularity · sampled scale</div>' : '')
  )
}
