import { maps, names, type Place, type Point } from './maps'

export interface Interaction {
  at: Point
  radius?: number
  label: string
  activate: () => void
}
export function closest(actions: Interaction[], [x, y]: Point, radius = 34, facing?: string) {
  let best: Interaction | undefined
  let score = Infinity
  const fx = facing === 'left' ? -1 : facing === 'right' ? 1 : 0
  const fy = facing === 'up' ? -1 : facing === 'down' ? 1 : 0
  for (const action of actions) {
    const dx = action.at[0] - x,
      dy = action.at[1] - y
    const d = Math.hypot(dx, dy)
    const rank = d - (10 * (dx * fx + dy * fy)) / Math.max(1, d)
    if (d <= (action.radius ?? radius) && rank < score) {
      best = action
      score = rank
    }
  }
  return best
}

export function travelActions(
  place: Place,
  enter: (place: Place, at: Point) => void,
  openMap: () => void,
): Interaction[] {
  const map = maps[place]
  const actions: Interaction[] = map.gates.map((g) => ({
    at: g.at,
    label: (g.kind === 'exit' ? 'Exit to ' : '') + names[g.to],
    activate() {
      const reverse = maps[g.to].gates.find((r) => r.to === place)
      if (!reverse) throw Error('No return route from ' + g.to + ' to ' + place)
      enter(g.to, reverse.arrival)
    },
  }))
  for (const [key, x, y] of map.props) {
    if (key === 'sign') actions.push({ at: [x, y], label: 'Read trail map', activate: openMap })
  }
  return actions
}
