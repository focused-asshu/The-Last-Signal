import Phaser from 'phaser'
import type { Engine } from '../../electrical/engine'
import { diagnostics } from '../../ui/diagnostics'
import { travel } from '../../ui/travel'
import { maps, names, type Place, type Point } from '../world/maps'
import { contains, inside, layout, move, random } from '../world/layout'
import { closest, travelActions, type Interaction } from '../world/interactions'
import { ground } from '../world/ground'
import { populate, cats, direction, type Local } from '../people/behavior'
import { pagesFor, type Page } from '../people/lines'
import { discoveries } from '../world/discoveries'
import { Dialogue } from '../../ui/dialogue'
import { Journal } from '../people/journal'
import { notebook } from '../../ui/journal'
import { openInstrument } from '../../instruments/bench'
import { ids, units } from '../../instruments/model'

const ui = document.querySelector<HTMLElement>('#ui')!
// Open up the skyline on the upper terrace, then return to a centered follow.
const aimY = (y: number) => y - 14 - Phaser.Math.Clamp((309 - y) * 0.55, 0, 60)
export class World extends Phaser.Scene {
  place: Place = 'station'
  position: Point = [0, 0]
  mode: 'walk' | 'pause' | 'map' | 'lab' | 'dialogue' | 'journal' | 'instrument' = 'walk'
  private release?: () => void
  locals: Local[] = []
  journal = new Journal()
  dialogue?: Dialogue
  instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  engine!: Engine
  state = new Map<string, boolean>()
  player!: Phaser.GameObjects.Image
  area!: ReturnType<typeof layout>
  private keys!: Record<string, Phaser.Input.Keyboard.Key>
  private facing = 'down'
  actions: Interaction[] = []
  private elapsed = 0
  private stride = 0
  private prompt!: HTMLElement
  private effects: ((time: number) => void)[] = []
  private notice = 0
  constructor() {
    super('world')
  }
  create(engine: Engine) {
    this.engine = engine
    this.state.clear()
    this.journal = new Journal()
    this.keys = this.input.keyboard!.addKeys('UP,DOWN,RIGHT,LEFT,W,A,S,D,SHIFT', false) as typeof this.keys
    // Process a discrete DOM keydown once, independent of Phaser's held-key queue.
    const press = (event: KeyboardEvent) => {
      if (this.mode === 'instrument') return
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const code = event.code
        .replace(/^Key|^Arrow/, '')
        .replace('Escape', 'ESC')
        .toUpperCase()
      if (event.repeat) return
      if (this.dialogue) {
        if (['ENTER', 'SPACE', 'UP', 'DOWN', 'LEFT', 'RIGHT'].includes(code)) event.preventDefault()
        this.dialogue.key(code)
        return
      }
      if (code === 'ESC') this.mode === 'walk' ? this.pauseWalk() : this.resumeWalk()
      else if (this.mode === 'walk') {
        if (code === 'M') this.showMap()
        if (code === 'J') this.openJournal()
        if (code === 'E') this.target()?.activate()
      } else if ((code === 'M' && this.mode === 'map') || (code === 'J' && this.mode === 'journal'))
        this.resumeWalk()
    }
    window.addEventListener('keydown', press)
    this.events.once('shutdown', () => {
      this.effects = []
      this.locals = []
      this.actions = []
      this.dialogue = undefined
      window.removeEventListener('keydown', press)
      this.release?.()
      ui.replaceChildren()
      this.textures.remove('ground')
      ui.className = ''
    })
    this.enter('station', maps.station.focus)
    this.talk(this.locals.find((l) => l.data.id === 'mira')!)
  }
  private target() {
    return closest(this.actions, this.position, 34, this.facing)
  }
  private openJournal() {
    this.mode = 'journal'
    notebook(this, ui, this.journal, () => this.resumeWalk())
  }
  private showPages(pages: Page[], title: string, complete: () => void) {
    if (!pages.length) return
    this.mode = 'dialogue'
    const top = this.position[1] - this.cameras.main.scrollY > 146
    this.dialogue = new Dialogue(
      this,
      ui,
      pages,
      title,
      this.instant,
      (v) => (this.instant = v),
      (finished) => {
        if (finished) complete()
        this.dialogue = undefined
        this.resumeWalk()
      },
      top,
    )
  }
  private talk(local: Local) {
    const d = local.data
    local.face(this.position)
    this.facing = direction(local.pos[0] - this.position[0], local.pos[1] - this.position[1])
    this.player.setFrame(this.facing + '0')
    const pages = pagesFor(d.dialogue, this.place, this.state).map((p) =>
      p.speaker === d.id ? { ...p, speaker: d.portrait } : p,
    )
    this.showPages(pages, d.name, () => {
      this.state.set('met.' + d.id, true)
      this.journal.meet(d.id)
      this.events.emit('conversation-complete', d.id)
    })
  }
  enter(place: Place, at: Point) {
    this.children.removeAll(true)
    this.effects = []
    if (this.textures.exists('ground')) this.textures.remove('ground')
    this.place = place
    this.actions = travelActions(
      place,
      (id, point) => this.enter(id, point),
      () => this.showMap(),
    )
    this.state.set('visited.' + place, true)
    this.journal.visit(place)
    this.position = [...at]
    this.facing = 'down'
    this.area = layout(place, (key) => {
      const f = this.textures.getFrame('art', key)
      return [f.width, f.height]
    })
    if (!this.area.free(...at)) throw Error('Blocked arrival in ' + place)
    this.textures.addCanvas('ground', ground(this, place, this.area.props))
    this.add.image(0, 0, 'ground').setOrigin(0)
    for (const [key, x, y] of this.area.props) {
      const object = this.add.image(x, y, 'art', key).setOrigin(0.5, 1).setDepth(y)
      if (object.height >= 36)
        this.effects.push(() => {
          const [px, py] = this.position
          const occludes = py < y && py > y - object.height && Math.abs(px - x) < object.width / 2 + 6
          object.setAlpha(occludes ? 0.52 : 1)
        })
      if (key.startsWith('pine')) this.effects.push((t) => object.setAngle(0.65 * Math.sin(t * 0.0016 + x)))
      if (['station', 'home', 'cafe', 'mill', 'lodge', 'store', 'hall'].includes(key)) {
        for (let i = 0; i < 4; i++) {
          const puff = this.add.circle(0, 0, 4, 0xf3efdf).setDepth(y + 1)
          this.effects.push((t) => {
            const age = (t / 2900 + i / 4 + x) % 1
            puff
              .setPosition(
                x - object.width / 2 + 26 + age * 16 + Math.sin(age * 8) * 2,
                y - object.height - age * 26,
              )
              .setAlpha(0.52 * (1 - age))
              .setScale(0.7 + age)
          })
        }
      }
    }
    this.weather()
    for (const id of ids) {
      const unit = units[id]
      if (unit.place !== place) continue
      this.actions.push({
        at: unit.at,
        radius: 32,
        label: id + ' · ' + unit.title,
        activate: () => {
          this.mode = 'instrument'
          this.input.keyboard!.enabled = false
          this.release = openInstrument(ui, id, this.engine, 'world', () => {
            this.release = undefined
            this.input.keyboard!.resetKeys()
            this.input.keyboard!.enabled = true
            this.resumeWalk()
          })
        },
      })
    }
    this.locals = populate(this, place, this.state)
    for (const person of this.locals) this.actions.push(person.action((p) => this.talk(p)))
    for (const item of discoveries.filter((d) => d.place === place)) {
      this.actions.push({
        at: item.at,
        label: item.title,
        radius: 31,
        activate: () => {
          this.showPages([{ text: item.text, speaker: item.speaker }], item.title, () => {
            this.state.set('read.' + item.id, true)
            this.journal.read(item)
            this.events.emit('discovery', item.id)
          })
        },
      })
    }
    const pos = cats[place]
    if (pos) {
      const cat = this.add
        .image(...pos, 'art', 'cat0')
        .setOrigin(0.5, 1)
        .setDepth(pos[1])
      this.effects.push((t) => cat.setFrame('cat' + [0, 1, 0, 2, 0, 1][Math.floor(t / 325) % 6]))
    }
    this.player = this.add
      .image(...at, 'art', 'down0')
      .setOrigin(0.5, 1)
      .setDepth(at[1])
    const camera = this.cameras.main
    camera.setBounds(0, 0, this.area.width, this.area.height)
    camera.roundPixels = true
    camera.centerOn(at[0], aimY(at[1]))
    this.notice = this.elapsed + 4800
    this.resumeWalk()
  }
  private weather() {
    const map = maps[this.place],
      n = random(221)
    if (map.water)
      for (let i = 0; i < 220; i++) {
        const x = n(800),
          y = 104 + n(368)
        if (!inside(map.water, x, y) || map.decks?.some((d) => contains(d, x, y))) continue
        const wave = this.add.rectangle(x, y, 4 + n(10), 1, 0xe4fff8).setDepth(1)
        this.effects.push((t) =>
          wave
            .setAlpha(0.32 + 0.3 * Math.cos(x + t * 0.003))
            .setX(x + Math.round(Math.sin(y + t * 0.002) * 3)),
        )
      }
    const count =
      this.place === 'summit' ? 94 : ['station', 'research', 'forest'].includes(this.place) ? 34 : 0
    for (let i = 0; i < count; i++) {
      const x = n(800),
        y = n(480),
        speed = 0.008 + n(14) / 1000
      const flake = this.add.rectangle(x, y, i % 5 ? 1 : 2, 2, 0xffffff, 0.75).setDepth(900)
      this.effects.push((t) =>
        flake.setPosition(Math.round(x + 12 * Math.sin(t * 0.001 + i)), Math.round((y + t * speed) % 480)),
      )
    }
  }
  resumeWalk() {
    this.mode = 'walk'
    ui.className = 'play'
    ui.innerHTML = `<div class="hud"><span>${names[this.place]}</span><button>Map · M</button><button>Pause · Esc</button><button>Journal · J</button></div><div class="hint"></div>`
    this.prompt = ui.querySelector('.hint')!
    const buttons = ui.querySelectorAll('button')
    buttons[0].onclick = () => this.showMap()
    buttons[1].onclick = () => this.pauseWalk()
    buttons[2].onclick = () => this.openJournal()
  }
  private showMap() {
    this.mode = 'map'
    travel(this, this.place, ui, this.state)
    ui.querySelector('button')!.onclick = () => this.resumeWalk()
  }
  private pauseWalk() {
    this.mode = 'pause'
    ui.innerHTML =
      '<section class="pause"><h2>Paused</h2><p>WASD / Arrows · Move<br>Shift · Run &nbsp; E · Interact</p><button>Resume</button><button>World map</button><button>Return to title</button></section>'
    const buttons = ui.querySelectorAll('button')
    buttons[0].onclick = () => this.resumeWalk()
    buttons[1].onclick = () => this.showMap()
    buttons[2].onclick = () => this.scene.start('title', this.engine)
    if (import.meta.env.DEV) {
      const lab = document.createElement('button')
      lab.textContent = 'Electrical diagnostics'
      ui.querySelector('section')!.append(lab)
      lab.onclick = () => {
        this.mode = 'lab'
        diagnostics(ui, this.engine, () => this.resumeWalk())
      }
    }
  }
  update(_time: number, dt: number) {
    const k = this.keys
    this.dialogue?.update(dt)
    if (this.mode !== 'walk') return
    const delta = Math.min(dt, 60)
    this.elapsed += delta
    const dx = Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown)
    const dy = Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown)
    const running = k.SHIFT.isDown
    const [a, b] = this.position
    for (const local of this.locals)
      local.tick(this.elapsed, delta, this.area.free, this.position, this.locals)
    this.position = move(
      this.position,
      dx,
      dy,
      delta * (running ? 0.145 : 0.086),
      (u, v) => this.area.free(u, v) && !this.locals.some((l) => l.overlaps(u, v)),
    )
    const [x, y] = this.position
    const moving = x !== a || y !== b
    if (dx || dy) this.facing = dy ? (dy > 0 ? 'down' : 'up') : dx > 0 ? 'right' : 'left'
    this.stride = moving ? this.stride + delta : 0
    const frame = moving
      ? (running ? 6 : 2) + (Math.floor(this.stride / (running ? 82 : 128)) % 4)
      : Math.floor(this.elapsed / 800) % 2
    this.player
      .setPosition(Math.round(x), Math.round(y))
      .setDepth(y + 0.1)
      .setFrame(this.facing + frame)
    const cam = this.cameras.main,
      f = 1 - Math.exp(-delta / 65)
    cam.scrollX += (x - 240 - cam.scrollX) * f
    cam.scrollY += (aimY(y) - 135 - cam.scrollY) * f
    for (const effect of this.effects) effect(this.elapsed)
    const action = this.target()
    const hint = action
      ? 'E  ·  ' + action.label
      : this.place === 'station' && this.elapsed < this.notice
        ? 'WASD / Arrows   ·   Shift to run   ·   E at trail signs'
        : ''
    if (this.prompt.textContent !== hint) this.prompt.textContent = hint
  }
}
