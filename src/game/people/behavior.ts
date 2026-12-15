import { residents, type Person, type Direction } from './cast'
import type { Place, Point } from '../world/maps'
import { move } from '../world/layout'
import type { Interaction } from '../world/interactions'

export function direction(dx: number, dy: number): Direction {
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'
}
export class Local {
  pos: Point
  facing: Direction
  private actor: Phaser.GameObjects.Image
  private shade: Phaser.GameObjects.Ellipse
  private outbound = true
  private wait = 900
  constructor(
    scene: Phaser.Scene,
    public data: Person,
  ) {
    this.pos = [...data.spawn]
    this.facing = data.facing
    this.shade = scene.add.ellipse(...this.pos, 17, 6, 0x151934, 0.35).setDepth(2)
    this.actor = scene.add.image(...this.pos, 'art', data.sprite + '-' + this.facing + '0').setOrigin(0.5, 1)
    this.draw(0)
  }
  private draw(frame: number) {
    const [x, y] = this.pos
    this.actor
      .setPosition(Math.round(x), Math.round(y))
      .setDepth(y)
      .setFrame(this.data.sprite + '-' + this.facing + frame)
    this.shade.setPosition(x, y - 1)
  }
  face([x, y]: Point) {
    this.facing = direction(x - this.pos[0], y - this.pos[1])
    this.draw(0)
  }
  overlaps(x: number, y: number) {
    return Math.abs(x - this.pos[0]) < 12 && Math.abs(y - this.pos[1]) < 9
  }
  tick(time: number, dt: number, free: (x: number, y: number) => boolean, player: Point, others: Local[]) {
    let walking = false
    const d = this.data
    if (d.patrol && (this.wait -= dt) <= 0) {
      const goal = this.outbound ? d.patrol : d.spawn
      const [x, y] = this.pos
      const dx = goal[0] - x,
        dy = goal[1] - y
      if (Math.hypot(dx, dy) < 1) {
        this.wait = 2100
        this.outbound = !this.outbound
        this.facing = d.facing
      } else {
        this.facing = direction(dx, dy)
        const [u, v] = move(
          this.pos,
          dx,
          dy,
          dt * 0.021,
          (a, b) =>
            free(a, b) &&
            !(Math.abs(a - player[0]) < 13 && Math.abs(b - player[1]) < 10) &&
            !others.some((o) => o !== this && o.overlaps(a, b)),
        )
        walking = u !== x || v !== y
        this.pos[0] = u
        this.pos[1] = v
      }
    } else this.facing = d.facing
    this.draw(walking ? 2 + (Math.floor(time / 154) % 4) : Math.floor((time + d.spawn[0]) / 850) % 2)
  }
  action(talk: (person: Local) => void): Interaction {
    return {
      at: this.pos,
      label: 'Talk to ' + this.data.name,
      radius: this.data.radius,
      activate: () => talk(this),
    }
  }
}
export function populate(scene: Phaser.Scene, place: Place, state: Map<string, boolean>) {
  return residents
    .filter((d) => d.region === place && (!d.requires || state.get(d.requires)))
    .map((d) => new Local(scene, d))
}
export const cats: Partial<Record<Place, Point>> = {
  village: [397, 260],
  cafe: [382, 151],
  waiting: [139, 198],
}
