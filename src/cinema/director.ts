import type { Place } from '../game/world/maps'
import { maps } from '../game/world/maps'
import { preferences, reduced, sound } from '../audio/sound'
import type { Theme } from '../audio/score'
import { portrait } from '../ui/dialogue'
import type { Speaker } from '../game/people/cast'
import type { World } from '../game/scenes/World'

interface Shot {
  place: Place
  seconds: number
  label: string
  line: string
  center: [number, number]
  pan?: number
  zoom?: number
  face?: Speaker
  special?: 'train' | 'valley' | 'platform' | 'title'
  cue?: 'train' | 'lock' | 'static' | 'motor' | 'success'
}
export type Sequence = { theme: Theme; shots: Shot[] }
export const films: Record<string, Sequence> = {
  opening: {
    theme: 'letter',
    shots: [
      {
        place: 'station',
        seconds: 5,
        label: 'A LETTER FROM THE MOUNTAINS',
        line: '“Last night we lit the platform with jam jars and candles.”',
        center: [240, 135],
        special: 'valley',
        zoom: 1.18,
      },
      {
        place: 'station',
        seconds: 6,
        label: 'FROSTPEAK VALLEY',
        line: 'The morning train crosses the pass.',
        center: [240, 135],
        special: 'valley',
        pan: 24,
      },
      {
        place: 'station',
        seconds: 8,
        label: 'PINEHAVEN   /   PLATFORM 1',
        line: '',
        center: [359, 196],
        special: 'train',
        cue: 'train',
        pan: 64,
      },
      {
        place: 'station',
        seconds: 6,
        label: 'THE LAST SIGNAL',
        line: 'Every light has a story.',
        center: [373, 162],
        special: 'platform',
        zoom: 1.22,
      },
    ],
  },
  generator: {
    theme: 'machines',
    shots: [
      {
        place: 'turbine',
        seconds: 2.7,
        label: 'I   /   HYDRO',
        line: 'The hum holds steady.',
        center: [168, 126],
        cue: 'motor',
        zoom: 1.4,
      },
      {
        place: 'village',
        seconds: 3,
        label: 'PINEHAVEN',
        line: 'The first lamps come on.',
        center: [365, 211],
        pan: 54,
        cue: 'success',
      },
    ],
  },
  machines: {
    theme: 'machines',
    shots: [
      {
        place: 'workshop',
        seconds: 4.2,
        label: 'II   /   THE WORKSHOP',
        line: 'The lathe turns again.',
        center: [162, 138],
        pan: 70,
        zoom: 1.52,
        cue: 'motor',
      },
    ],
  },
  network: {
    theme: 'village',
    shots: [
      {
        place: 'grid',
        seconds: 2.8,
        label: 'III   /   DISTRIBUTION',
        line: 'The far line comes online.',
        center: [535, 163],
        pan: 65,
        cue: 'motor',
      },
      {
        place: 'village',
        seconds: 3,
        label: 'ORCHARD LANE',
        line: 'A light in every window.',
        center: [343, 154],
        pan: 110,
        cue: 'success',
      },
    ],
  },
  receiver: {
    theme: 'frequency',
    shots: [
      {
        place: 'underground',
        seconds: 4.8,
        label: 'IV   /   SIGNAL ACQUIRED',
        line: 'Three notes, then a space for an answer.',
        center: [202, 127],
        zoom: 1.5,
        cue: 'lock',
      },
    ],
  },
  archive: {
    theme: 'signal',
    shots: [
      {
        place: 'observatory',
        seconds: 3,
        label: 'V   /   FROSTPEAK',
        line: 'Monitor calibrated. Opening the archive…',
        center: [301, 115],
        zoom: 1.45,
        cue: 'static',
      },
      {
        place: 'observatory',
        seconds: 4,
        label: 'FIELD RECORDING   /   47',
        line: 'Dr. Evelyn   ·   Frostpeak Observatory',
        center: [240, 120],
        face: 'evelyn',
        cue: 'lock',
      },
    ],
  },
  ending: {
    theme: 'home',
    shots: [
      {
        place: 'summit',
        seconds: 7,
        label: 'FROSTPEAK OBSERVATORY',
        line: 'High above the valley, the northern sky stirs.',
        center: [502, 134],
        pan: -75,
      },
      {
        place: 'lake',
        seconds: 6,
        label: 'MIRROR LAKE',
        line: 'The water carries the evening light.',
        center: [376, 157],
        pan: 110,
      },
      {
        place: 'hydro',
        seconds: 5,
        label: 'THE RIVER',
        line: 'The wheel keeps time.',
        center: [420, 178],
        pan: 68,
      },
      {
        place: 'workshop',
        seconds: 5,
        label: 'THE WORKSHOP',
        line: 'One last bearing before supper.',
        center: [177, 136],
        zoom: 1.38,
      },
      {
        place: 'station',
        seconds: 5,
        label: 'THE LAST TRAIN',
        line: 'Mira can see every step down.',
        center: [354, 161],
        pan: 46,
      },
      {
        place: 'village',
        seconds: 7,
        label: 'PINEHAVEN',
        line: 'The square stays bright long after sunset.',
        center: [386, 188],
        pan: 140,
      },
      {
        place: 'observatory',
        seconds: 7,
        label: 'IRIS',
        line: '“I know what to do with the quiet now, Mum. I’ll listen.”',
        center: [268, 136],
        face: 'iris',
      },
      {
        place: 'village',
        seconds: 6,
        label: 'THE LAST SIGNAL',
        line: 'Every light has a story.',
        center: [240, 135],
        special: 'title',
      },
    ],
  },
}

export class Director {
  private index = -1
  private elapsed = 0
  private ended = false
  private trains: { image: Phaser.GameObjects.Image; x: number }[] = []
  private gathering: { sprite: Phaser.GameObjects.Image; key: string }[] = []
  private curtain!: HTMLElement
  constructor(
    private world: World,
    private ui: HTMLElement,
    private sequence: Sequence,
    private done: () => void,
  ) {}
  start() {
    if (preferences.skip) {
      this.finish()
      return
    }
    this.next()
  }
  private next() {
    const shot = this.sequence.shots[++this.index]
    if (!shot) {
      this.finish()
      return
    }
    this.elapsed = 0
    const w = this.world
    w.enter(shot.place, maps[shot.place].focus, true)
    w.player.setVisible(shot.special === 'platform')
    this.trains = []
    this.gathering = []
    if (this.sequence.theme === 'home' && shot.place === 'village' && !shot.special) {
      for (const [key, x, y] of [
        ['iris-right', 380, 236],
        ['nora-left', 407, 234],
        ['luna-down', 352, 196],
        ['elias-left', 438, 225],
        ['rowan-right', 288, 225],
      ] as const) {
        w.add.ellipse(x, y, 16, 6, 0x161731, 0.33).setDepth(y - 1)
        this.gathering.push({
          key,
          sprite: w.add
            .image(x, y, 'art', key + '0')
            .setDepth(y)
            .setOrigin(0.5, 1),
        })
      }
    }
    const valley = shot.special === 'valley' || shot.special === 'title'
    if (valley) {
      w.add.image(0, 0, 'valley').setOrigin(0).setDepth(1500)
      w.cameras.main.setBounds(0, 0, 480, 270)
    }
    if (shot.special === 'train') {
      for (const o of w.children.list) {
        const image = o as Phaser.GameObjects.Image
        if (image.frame?.name === 'coach') this.trains.push({ image, x: image.x })
      }
    }
    sound.region(shot.place, w.visualPower, this.sequence.theme)
    if (shot.cue) sound.fx(shot.cue)
    this.ui.innerHTML =
      '<section class="film"><div class="shade"></div><div class="caption"><strong></strong><p></p></div><button class="skip">Skip · Esc</button></section>'
    const section = this.ui.querySelector('section')!
    section.dataset.shot = String(this.index)
    section.querySelector('strong')!.textContent = shot.label
    section.querySelector('p')!.textContent = shot.line
    section.classList.toggle('mast', shot.label === 'THE LAST SIGNAL')
    if (shot.face) {
      const photo = document.createElement('canvas')
      photo.width = photo.height = 56
      portrait(w, photo, shot.face, shot.face === 'iris')
      section.querySelector('.caption')!.prepend(photo)
    }
    section.querySelector('button')!.onclick = () => this.finish()
    this.curtain = section.querySelector('.shade')!
    this.frame(shot)
  }
  private frame(shot: Shot) {
    const f = this.elapsed / shot.seconds,
      smooth = f * f * (3 - 2 * f),
      still = reduced()
    const [x, y] = shot.center
    const cam = this.world.cameras.main
    cam.setZoom(still ? 1 : (shot.zoom ?? 1.1) + smooth * 0.1)
    cam.centerOn(x + (still ? 0 : (shot.pan ?? 0) * (smooth - 0.5)), y)
    for (const [i, { sprite, key }] of this.gathering.entries())
      sprite.setFrame(key + (still ? 0 : Math.floor(this.elapsed * 1.35 + i * 0.4) % 2))
    for (const { image, x } of this.trains)
      image.setX(x - (still ? 0 : Math.round(650 * Math.pow(1 - Math.min(1, f * 1.2), 2))))
    this.curtain.style.opacity = String(
      still ? 0 : Math.max(0, 1 - Math.min(this.elapsed, shot.seconds - this.elapsed) / 0.55),
    )
  }
  tick(dt: number) {
    if (this.ended) return
    const s = this.sequence.shots[this.index]
    this.elapsed += Math.min(100, dt) / 1000
    if (this.elapsed >= s.seconds) this.next()
    else this.frame(s)
  }
  finish() {
    if (this.ended) return
    this.ended = true
    this.world.cameras.main.setZoom(1)
    this.world.input.keyboard?.resetKeys()
    this.done()
  }
}
