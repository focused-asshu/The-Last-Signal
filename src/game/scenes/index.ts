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
    ui.innerHTML = `<section class="title">
      <h1>THE LAST SIGNAL</h1>
      <p>Every light has a story.</p>
      <button>New Journey</button>
      <button class="free-lab">Free Laboratory</button>
    </section>`
    const start = () => this.scene.start('world', engine)
    const shortcut = (event: KeyboardEvent) => {
      if (!event.repeat && event.target === document.body) start()
    }
    ui.querySelector('button')!.onclick = start
    this.input.keyboard?.on('keydown-ENTER', shortcut)
    ui.querySelector<HTMLButtonElement>('.free-lab')!.onclick = () => {
      this.input.keyboard?.off('keydown-ENTER', shortcut)
      laboratory(ui, engine, () => this.menu(engine))
    }
  }
}
