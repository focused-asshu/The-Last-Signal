import { cast, type Speaker } from './cast'
import { names, type Place } from '../world/maps'
import type { Discovery } from '../world/discoveries'

export type Section = 'People' | 'Places' | 'Notes' | 'Observations' | 'Objectives' | 'Reference'
export interface Item {
  title: string
  detail: string
  face?: Speaker
}
export class Journal {
  sections: Record<Section, Map<string, Item>> = {
    People: new Map(),
    Places: new Map(),
    Notes: new Map(),
    Observations: new Map(),
    Objectives: new Map(),
    Reference: new Map(),
  }
  visit(place: Place) {
    if (!this.sections.Places.has(place))
      this.sections.Places.set(place, {
        title: names[place],
        detail: 'Stop ' + (this.sections.Places.size + 1),
      })
  }
  meet(id: Speaker) {
    const [name, role, detail] = cast[id]
    this.sections.People.set(id, { title: name + '  /  ' + role, detail, face: id })
    if (id === 'mira')
      this.sections.Observations.set('storm', {
        title: 'Power interruptions',
        detail: 'The storm left Pinehaven with unreliable power. Rowan is at the hydro station.',
      })
  }
  read(d: Discovery) {
    if (d.speaker) this.meet(d.speaker)
    const category = ['print','field', 'log', 'chart', 'letter', 'photo', 'book', 'ledger'].includes(d.id)
      ? 'Notes'
      : 'Observations'
    this.sections[category].set(d.id, { title: d.title + '  /  ' + names[d.place], detail: d.text })
  }
}
