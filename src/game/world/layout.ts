import { maps, type Place, type Point, type Rect, type Prop } from './maps'

export const TILE = 16
export function random(seed: number) {
  return (limit: number) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * limit)
}
export function contains([a, b, w, h]: Rect, x: number, y: number) {
  return x >= a && x < a + w && y >= b && y < b + h
}
export function inside(poly: Point[], x: number, y: number) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a, b] = poly[i],
      [c, d] = poly[j]
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit
  }
  return hit
}
function footprint(key: string, w: number, h: number): Point {
  if (/^pine/.test(key)) return [12, 10]
  if (/^bush/.test(key)) return [22, 9]
  if (/^rock/.test(key)) return [25, 13]
  if (/^(lamp|pole|sign|west|north|south|signal|buoy)$/.test(key)) return [9, 8]
  if (/^(window|clock|tools|poster)$/.test(key)) return [0, 0]
  if (key === 'cliff') return [65, 31]
  if (/^(station|home|lodge|cafe|store|mill|hall|dome|annex|hydro|control|ruin)$/.test(key))
    return [w - 12, 50]
  if (key === 'coach') return [w, 43]
  if (key === 'bed') return [w, h - 6]
  return [w - 2, Math.min(21, Math.ceil(h * 0.56))]
}
export function layout(id: Place, size: (key: string) => Point) {
  const map = maps[id],
    n = random(23 + Object.keys(maps).indexOf(id))
  const props: Prop[] = [...map.props]
  const walls: Rect[] = []
  const bounds: Rect = map.inside ? [49, 89, 382, 154] : [16, 110, 768, 354]
  for (const g of map.gates)
    if (g.kind === 'trail') {
      const [x, y] = g.at
      props.push([x < 80 ? 'west' : y < 140 ? 'north' : y > 400 ? 'south' : 'sign', x, y])
    }
  if (map.inside) walls.push([40, 236, 174, 16], [266, 236, 174, 16])
  if (!map.inside) {
    // Scatter only within authored groves, leaving sightlines through trailheads.
    const pine = (x: number, y: number) => {
      if (map.gates.some((g) => Math.hypot(x - g.at[0], y - g.at[1]) < 42)) return
      props.push(['pine' + (id === 'summit' ? 4 + n(5) : n(9)), x, y])
    }
    for (let x = 7; x < 805; x += 17 + n(14)) {
      if (id !== 'summit' && (!map.water || !inside(map.water, x, 113))) pine(x, 108 + n(10))
      pine(x, 478 + n(15))
    }
    for (let y = 125; y < 460; y += 21) {
      pine(n(19), y)
      pine(784 + n(16), y)
    }
    for (const [a, b, w, h] of map.groves ?? []) {
      for (let x = a; x < a + w; x += 20 + n(14))
        for (let y = b; y < b + h; y += 24 + n(22)) {
          const u = x + n(12),
            v = y + n(11)
          if (!n(5)) props.push([(n(2) ? 'rock' : 'bush') + n(4), u, v])
          else pine(u, v)
        }
    }
    if (id === 'station') walls.push([0, 235, 566, 38])
  }
  for (const [key, x, y] of props) {
    const [w, h] = footprint(key, ...size(key))
    if (w) walls.push([x - w / 2, y - h, w, h])
  }
  // A per-pixel solidity mask keeps substeps cheap and preserves diagonal shorelines.
  const width = map.inside ? 480 : 800,
    height = map.inside ? 270 : 480
  const solid = new Uint8Array(width * height)
  const [l, t, w, h] = bounds
  // Intersect once per scan line rather than testing every pixel against every edge.
  const poly = map.water
  if (poly)
    for (let y = t; y < t + h; y++) {
      const cuts: number[] = []
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [a, b] = poly[i],
          [c, d] = poly[j]
        if (b > y !== d > y) cuts.push(Math.ceil(a + ((c - a) * (y - b)) / (d - b)))
      }
      cuts.sort((a, b) => a - b)
      for (let k = 0; k < cuts.length; k += 2) solid.fill(1, y * width + cuts[k], y * width + cuts[k + 1])
      for (const [x, top, span, rows] of map.decks ?? []) {
        if (y >= top && y < top + rows) solid.fill(0, y * width + x, y * width + x + span)
      }
    }
  for (const [x, y, w, h] of walls)
    for (let j = Math.max(0, y); j < Math.min(height, y + h); j++) {
      const start = Math.max(0, Math.floor(x)),
        end = Math.min(width, Math.ceil(x + w))
      if (end > start) solid.fill(1, j * width + start, j * width + end)
    }
  function free(x: number, y: number) {
    x = Math.round(x)
    y = Math.round(y)
    if (x - 5 < l || x + 5 >= l + w || y - 6 < t || y >= t + h) return false
    for (let j = y - 6; j <= y; j += 3)
      for (let i = x - 5; i <= x + 5; i += 5) if (solid[j * width + i]) return false
    return true
  }
  return { props, walls, free, width, height }
}
export function move(
  position: Point,
  dx: number,
  dy: number,
  distance: number,
  free: (x: number, y: number) => boolean,
): Point {
  let [x, y] = position
  const length = Math.hypot(dx, dy)
  if (!length) return position
  const steps = Math.ceil(distance)
  for (let i = 0; i < steps; i++) {
    const u = x + (dx * distance) / length / steps,
      v = y + (dy * distance) / length / steps
    if (free(u, y)) x = u
    if (free(x, v)) y = v
  }
  return [x, y]
}
