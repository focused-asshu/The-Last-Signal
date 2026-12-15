import { Director, films } from '../../cinema/director'
import { creditsPanel } from '../../cinema/credits'
import { sound, configured, preferences, reduced, savePreferences } from '../../audio/sound'
import { settings } from '../../audio/settings'
import { powered } from '../../story/atmosphere'
import { atmosphere } from '../../story/atmosphere'
import { Journey, guide, persist, type Save } from '../../story/progress'
import type { Speaker } from '../people/cast'
import { illuminate } from '../../story/lights'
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
  journey!: Journey
  // Only the deterministic terrain and baked prop shadows are reusable.
  private terrain = new Map<Place, HTMLCanvasElement>()
  saved = true
  place: Place = 'station'
  position: Point = [0, 0]
  mode:
    | 'film'
    | 'settings'
    | 'credits'
    | 'walk'
    | 'pause'
    | 'map'
    | 'lab'
    | 'dialogue'
    | 'journal'
    | 'instrument' = 'walk'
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
  private film?: Director
  private stepAt = 0
  visualPower = false
  private elapsed = 0
  private stride = 0
  private prompt!: HTMLElement
  private effects: ((time: number) => void)[] = []
  private notice = 0
  constructor() {
    super('world')
  }
  create({ engine, save, name }: { engine: Engine; save?: Save; name: string }) {
    this.elapsed = 0
    this.stride = 0
    this.stepAt = 0
    this.journey = new Journey(name)
    this.instant = configured ? preferences.instant : (save?.instant ?? reduced())
    this.engine = engine
    this.state.clear()
    this.journal = new Journal()
    if (save) {
      this.journey.cursor = save.cursor
      this.journey.readings = new Map(save.readings)
      for (const flag of save.flags) {
        this.state.set(flag, true)
        const [type, id] = flag.split('.')
        if (type === 'met') this.journal.meet(id as Speaker)
        if (type === 'visited') this.journal.visit(id as Place)
        if (type === 'read') this.journal.read(discoveries.find((d) => d.id === id)!)
      }
    }
    this.keys = this.input.keyboard!.addKeys('UP,DOWN,RIGHT,LEFT,W,A,S,D,SHIFT', false) as typeof this.keys
    // Process a discrete DOM keydown once, independent of Phaser's held-key queue.
    const press = (event: KeyboardEvent) => {
      if (this.film) {
        if (event.code === 'Escape' && !event.repeat) this.film.finish()
        return
      }
      if (this.mode === 'instrument' || this.mode === 'settings' || this.mode === 'credits') return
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
      this.film = undefined
      this.effects = []
      this.locals = []
      this.actions = []
      this.dialogue = undefined
      window.removeEventListener('keydown', press)
      this.release?.()
      ui.replaceChildren()
      this.terrain.clear()
      this.textures.remove('ground')
      this.textures.remove('ambience')
      ui.className = ''
    })
    const place = save?.place ?? 'station'
    this.enter(place, maps[place].focus)
    if (place === 'station' && !this.journey.cursor) {
      const welcome = () => this.talk(this.locals.find((l) => l.data.id === 'mira')!)
      if (save) welcome()
      else this.playFilm('opening', welcome)
    }
  }
  private playFilm(id: string, done: () => void) {
    const place = this.place,
      at = this.position
    this.mode = 'film'
    this.film = new Director(this, ui, films[id], () => {
      this.film = undefined
      // Keep the verified equipment lit through the response, without saving
      // the preview. Cancelling the conversation restores the earlier state.
      const pending = !!this.journey.active?.step.confirm
      this.enter(place, at, pending)
      if (pending) sound.region(place, this.visualPower, films[id].theme)
      done()
    })
    this.film.start()
  }
  private checkpoint() {
    this.journey.record(this.journal)
    this.saved = persist(this.journey, this.place, this.state, this.instant)
  }
  private advance(id: string) {
    if (this.journey.contact(id, this.place)) {
      this.journey.cursor++
      if (this.journey.finished) {
        this.checkpoint()
        this.playFilm('ending', () => {
          this.mode = 'credits'
          creditsPanel(ui, () => this.resumeWalk())
        })
        return
      }
    }
    this.checkpoint()
    if (!this.journey.finished) this.resumeWalk()
  }
  private target() {
    return closest(this.actions, this.position, 34, this.facing)
  }
  private openJournal() {
    sound.fx('journal')
    this.mode = 'journal'
    notebook(this, ui, this.journal, () => this.resumeWalk())
  }
  private showPages(pages: Page[], title: string, complete: () => void, cancel?: () => void) {
    if (!pages.length) return
    this.mode = 'dialogue'
    const top = this.position[1] - this.cameras.main.scrollY > 146
    this.dialogue = new Dialogue(
      this,
      ui,
      pages.map((p) => ({ ...p, text: p.text.replaceAll('{name}', () => this.journey.name) })),
      title,
      this.instant,
      (v) => {
        this.instant = v
        preferences.instant = v
        savePreferences()
        this.checkpoint()
      },
      (finished) => {
        this.dialogue = undefined
        this.resumeWalk()
        if (finished) complete()
        else cancel?.()
      },
      top,
    )
  }
  private talk(local: Local) {
    sound.fx('talk')
    const d = local.data
    local.face(this.position)
    this.facing = direction(local.pos[0] - this.position[0], local.pos[1] - this.position[1])
    this.player.setFrame(this.facing + '0')
    const pages = (
      this.journey.dialogue(d.id, this.place) ?? pagesFor(d.dialogue, this.place, this.state)
    ).map((p) => (p.speaker === d.id ? { ...p, speaker: d.portrait } : p))
    this.showPages(pages, d.name, () => {
      this.state.set('met.' + d.id, true)
      this.journal.meet(d.id)
      this.advance(d.id)
      this.events.emit('conversation-complete', d.id)
    })
  }
  enter(place: Place, at: Point, preview = false) {
    const visual = preview ? new Journey(this.journey.name) : this.journey
    if (preview) visual.cursor = this.journey.cursor + (this.journey.active?.step.confirm ? 1 : 0)
    this.visualPower = powered(visual, place)
    this.children.removeAll(true)
    this.effects = []
    if (this.textures.exists('ground')) this.textures.remove('ground')
    if (this.textures.exists('ambience')) this.textures.remove('ambience')
    this.place = place
    this.actions = travelActions(
      place,
      (id, point) => {
        if (id === 'summit' && this.place === 'research' && !this.journey.restored('receiver')) {
          this.showPages(
            [
              {
                text: 'Trail closed after the storm. Finn will radio Nora at the research lab when the crossing is clear.',
              },
            ],
            'Trail bulletin',
            () => {},
          )
        } else {
          if (maps[place].inside || maps[id].inside) sound.fx('door')
          this.enter(id, point)
        }
      },
      () => this.showMap(),
    )
    if (!preview) {
      this.state.set('visited.' + place, true)
      this.journal.visit(place)
      this.checkpoint()
      sound.region(place, this.visualPower, this.journey.finished && place === 'village' ? 'home' : undefined)
    }
    this.position = [...at]
    this.facing = 'down'
    this.area = layout(place, (key) => {
      const f = this.textures.getFrame('art', key)
      return [f.width, f.height]
    })
    if (!this.area.free(...at)) throw Error('Blocked arrival in ' + place)
    const base = this.terrain.get(place) ?? ground(this, place, this.area.props)
    this.terrain.delete(place)
    this.terrain.set(place, base)
    if (this.terrain.size > 5) this.terrain.delete(this.terrain.keys().next().value!)
    // Phaser owns and may recycle its canvas on texture removal.
    const surface = document.createElement('canvas')
    surface.width = base.width
    surface.height = base.height
    surface.getContext('2d')!.drawImage(base, 0, 0)
    this.textures.addCanvas('ground', surface)
    this.add.image(0, 0, 'ground').setOrigin(0)
    for (const [key, x, y] of this.area.props) {
      const object = this.add.image(x, y, 'art', key).setOrigin(0.5, 1).setDepth(y)
      illuminate(this, place, object, key, visual, this.effects)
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
    atmosphere(this, place, this.area.props, visual, this.effects)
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
          const exit = () => {
            this.release = undefined
            this.input.keyboard!.resetKeys()
            this.input.keyboard!.enabled = true
            this.resumeWalk()
          }
          this.release = openInstrument(ui, id, this.engine, 'world', exit, {
            journey: this.journey,
            checkpoint: () => this.checkpoint(),
            finish: () => {
              exit()
              const { mission } = this.journey.active!
              sound.fx('confirm')
              this.playFilm(mission.id, () => {
                this.showPages(
                  mission.response!,
                  mission.title,
                  () => {
                    this.journey.cursor++
                    sound.fx('success')
                    if (mission.id === 'archive') this.enter('village', maps.village.focus)
                    else this.enter(this.place, this.position)
                  },
                  () => this.enter(this.place, this.position),
                )
                if (mission.id === 'archive') ui.classList.add('transmission')
              })
            },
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
            sound.fx('find')
            this.journal.read(item)
            this.advance(item.id)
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
    const shadow = this.add.ellipse(...at, 18, 6, 0x15152d, 0.4).setDepth(5)
    this.effects.push(() => shadow.setPosition(...this.position))
    this.player = this.add
      .image(...at, 'art', 'down0')
      .setOrigin(0.5, 1)
      .setDepth(at[1])
    const camera = this.cameras.main
    camera.setBounds(0, 0, this.area.width, this.area.height)
    camera.roundPixels = true
    camera.centerOn(at[0], aimY(at[1]))
    for (const effect of this.effects) effect(0)
    this.notice = this.elapsed + 4800
    if (!preview) this.resumeWalk()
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
    const tracker = document.createElement('div')
    tracker.className = 'tracker'
    tracker.textContent = (guide(this.journey, this.place) ?? '') + (this.saved ? '' : ' · Unsaved')
    ui.append(tracker)
    tracker.title = 'Open your journal for equipment settings and field notes'
    tracker.onclick = () => this.openJournal()
    this.prompt = ui.querySelector('.hint')!
    const buttons = ui.querySelectorAll('button')
    buttons[0].onclick = () => this.showMap()
    buttons[1].onclick = () => this.pauseWalk()
    buttons[2].onclick = () => this.openJournal()
  }
  private showMap() {
    sound.fx('map')
    this.mode = 'map'
    travel(this, this.place, ui, this.state, this.journey.active?.step.place)
    ui.querySelector('button')!.onclick = () => this.resumeWalk()
  }
  private pauseWalk() {
    this.mode = 'pause'
    ui.innerHTML =
      '<section class="pause"><small>F R O S T P E A K</small><h2>Paused</h2><p>WASD / Arrows · Move<br>Shift · Run &nbsp; E · Interact</p><button>Resume</button><button>World map</button><button>Return to title</button><button>Settings</button></section>'
    const buttons = ui.querySelectorAll('button')
    buttons[0].onclick = () => this.resumeWalk()
    buttons[1].onclick = () => this.showMap()
    buttons[2].onclick = () => this.scene.start('title', this.engine)
    buttons[3].onclick = () => {
      this.mode = 'settings'
      settings(
        ui,
        () => {
          this.instant = preferences.instant
          this.checkpoint()
          this.pauseWalk()
        },
        this.instant,
      )
    }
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
    if (this.film) {
      this.elapsed += Math.min(60, dt)
      for (const effect of this.effects) effect(reduced() ? 0 : this.elapsed)
      for (const l of this.locals)
        l.tick(this.elapsed, Math.min(dt, 60), this.area.free, this.position, this.locals)
      this.film.tick(dt)
      return
    }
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
    if (moving && this.elapsed >= this.stepAt) {
      sound.fx(
        maps[this.place].inside || maps[this.place].decks?.some((r) => contains(r, x, y))
          ? 'wood'
          : this.place === 'summit'
            ? 'snow'
            : 'grass',
      )
      this.stepAt = this.elapsed + (running ? 195 : 310)
    }
    this.stride = moving ? this.stride + delta : 0
    const frame = moving
      ? (running ? 6 : 2) + (Math.floor(this.stride / (running ? 82 : 128)) % 4)
      : reduced()
        ? 0
        : Math.floor(this.elapsed / 800) % 2
    this.player
      .setPosition(Math.round(x), Math.round(y))
      .setDepth(y + 0.1)
      .setFrame(this.facing + frame)
    const cam = this.cameras.main,
      f = 1 - Math.exp(-delta / 65)
    cam.scrollX += (x - 240 - cam.scrollX) * f
    cam.scrollY += (aimY(y) - 135 - cam.scrollY) * f
    for (const effect of this.effects) effect(reduced() ? 0 : this.elapsed)
    const action = this.target()
    const hint = action
      ? 'E  ·  ' + action.label
      : this.place === 'station' && this.elapsed < this.notice
        ? 'WASD / Arrows   ·   Shift to run   ·   E at trail signs'
        : ''
    if (this.prompt.textContent !== hint) this.prompt.textContent = hint
  }
}
