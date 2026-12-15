import { project } from '../../ui/project'
import { settings } from '../../audio/settings'
import { sound } from '../../audio/sound'
import { names } from '../world/maps'
import { load } from '../../story/progress'
import Phaser from 'phaser'
import { loadEngine, type Engine } from '../../electrical/engine'
import { landscape } from '../landscape'
import { laboratory } from '../../instruments/bench'
export { World } from './World'

const ui = document.querySelector<HTMLElement>('#ui')!

export class Boot extends Phaser.Scene {
  constructor() {
    super('boot')
  }
  create() {
    this.scene.start('preload')
  }
}

export class Preload extends Phaser.Scene {
  constructor() {
    super('preload')
  }
  preload() {
    this.load.atlas('art', 'art/valley.png', 'art/valley.json')
  }
  async create() {
    if (!this.textures.exists('art')) {
      ui.textContent = 'Could not load the valley artwork. Reload to retry.'
      return
    }
    try {
      this.textures.addCanvas('valley', landscape())
      const engine = await loadEngine()
      this.scene.start('title', engine)
    } catch (error) {
      ui.setAttribute('role', 'alert')
      ui.textContent = String(error)
    }
  }
}

export class Title extends Phaser.Scene {
  constructor() {
    super('title')
  }
  create(engine: Engine) {
    this.add.image(0, 0, 'valley').setOrigin(0)
    this.menu(engine)
  }
  private menu(engine: Engine) {
    sound.region()
    const { save, warning } = load(engine)
    ui.innerHTML = `<section class="title">
      <h1>THE LAST SIGNAL</h1>
      <p>Every light has a story.</p>
      <button>New Journey</button>
      <button class="resume">Continue</button>
      <button class="free-lab">Free Laboratory</button>
      <button class="project">Project Information</button>
      <button class="setup">Settings</button>
    </section>`

    const resume = ui.querySelector<HTMLButtonElement>('.resume')!
    resume.disabled = !save
    if (save) {
      const stamp = document.createElement('span')
      stamp.className = 'saveTag'
      stamp.textContent = 'Continue as ' + save.name + '  ·  ' + names[save.place]
      ui.querySelector('.title')!.append(stamp)
    }
    resume.onclick = () => {
      if (save) this.scene.start('world', { engine, save, name: save.name })
    }
    if (warning) {
      const note = document.createElement('small')
      note.textContent = warning
      ui.querySelector('.title')!.append(note)
    }
    const start = () => {
      this.input.keyboard?.off('keydown-ENTER', shortcut)
      ui.innerHTML = `<form class="letter"><small>PINEHAVEN RAILWAY   /   INCOMING MAIL</small>
      <h2>A Letter from the Mountains</h2>
      <p>Dear Engineer,</p><p>Since the storm our lamps go out between one train and the next. Last night we lit the platform with jam jars and candles. Could you take the morning train up and help?</p>
      <p>Yours, Mira &nbsp; · &nbsp; Stationmaster</p>
      <label>Sign your reply<input maxlength="20" value="Alex" aria-label="Engineer name"></label>
      <small>WASD or arrows to move · Shift to run · E to talk · J for your journal · M for the map</small>
      <p>Educational simulation only. Fictional repairs are never real equipment instructions.</p>
      ${save || warning?.startsWith('Unreadable') ? '<label class="replace"><input type="checkbox" required> I want to replace the existing journey.</label>' : ''}
      <button>${save || warning?.startsWith('Unreadable') ? 'Replace save and begin' : 'Begin journey'}</button> <button type="button">Cancel</button></form>`
      const input = ui.querySelector('input')!
      input.select()
      ui.querySelector('form')!.onsubmit = (e) => {
        e.preventDefault()
        this.scene.start('world', { engine, name: input.value.trim() || 'Alex' })
      }
      ui.querySelector<HTMLButtonElement>('[type=button]')!.onclick = () => this.menu(engine)
    }
    const shortcut = (event: KeyboardEvent) => {
      if (!event.repeat && event.target === document.body) {
        event.preventDefault()
        start()
      }
    }
    ui.querySelector<HTMLButtonElement>('.project')!.onclick = () => {
      this.input.keyboard?.off('keydown-ENTER', shortcut)
      project(ui,()=>this.menu(engine))
    }
    ui.querySelector<HTMLButtonElement>('.setup')!.onclick = () => {
      this.input.keyboard?.off('keydown-ENTER', shortcut)
      settings(ui, () => this.menu(engine))
    }
    ui.querySelector('button')!.onclick = start
    this.input.keyboard?.on('keydown-ENTER', shortcut)
    ui.querySelector<HTMLButtonElement>('.free-lab')!.onclick = () => {
      this.input.keyboard?.off('keydown-ENTER', shortcut)
      sound.region(undefined, false, 'machines')
      laboratory(ui, engine, () => this.menu(engine))
    }
  }
}
