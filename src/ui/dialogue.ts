import { sound } from '../audio/sound'
import { cast, type Speaker } from '../game/people/cast'
import type { Page } from '../game/people/lines'
import { Conversation } from '../game/people/conversation'

export function portrait(scene: Phaser.Scene, target: HTMLCanvasElement, id: Speaker, smile = false) {
  const f = scene.textures.getFrame('art', 'face-' + id + Number(smile))
  const ctx = target.getContext('2d')!
  ctx.clearRect(0, 0, 56, 56)
  ctx.drawImage(f.source.image as HTMLImageElement, f.cutX, f.cutY, 56, 56, 0, 0, 56, 56)
}
export class Dialogue {
  private current?: Page
  private lastReady = false
  private lastSelection = -1
  private text!: HTMLElement
  readonly conversation: Conversation
  constructor(
    private scene: Phaser.Scene,
    private ui: HTMLElement,
    pages: Page[],
    private title: string,
    instant: boolean,
    private change: (instant: boolean) => void,
    done: (finished: boolean) => void,
    private top: boolean,
  ) {
    this.conversation = new Conversation(pages, instant, done)
    this.draw()
  }
  key(code: string) {
    const c = this.conversation
    if (code === 'ESC') {
      sound.fx('cancel')
      c.close()
    }
    if (['ENTER', 'E', 'SPACE'].includes(code)) sound.fx('page')
    if (['ENTER', 'E', 'SPACE'].includes(code)) c.advance()
    if (['UP', 'LEFT'].includes(code)) c.select(-1)
    if (['DOWN', 'RIGHT'].includes(code)) c.select(1)
    this.draw()
  }
  update(dt: number) {
    this.conversation.tick(dt)
    this.draw()
  }
  private draw() {
    const c = this.conversation
    if (c.closed) return
    const page = c.page
    if (page !== this.current || this.lastReady !== c.ready || this.lastSelection !== c.selected) {
      this.current = page
      this.lastReady = c.ready
      this.lastSelection = c.selected
      const id = page.speaker
      this.ui.innerHTML = `<section class="talk ${this.top ? 'top' : ''} ${id ? '' : 'note'}">
       ${id ? '<canvas width="56" height="56"></canvas>' : ''}
       <div class="speech"><header><strong></strong><button class="instant"></button></header>
       <div class="words"></div><footer></footer></div></section>`
      const panel = this.ui.querySelector('section')!
      if (id) portrait(this.scene, panel.querySelector('canvas')!, id, page.smile)
      panel.querySelector('strong')!.textContent =
        id === 'evelyn' ? cast[id][0] + '  /  ' + this.title : id ? cast[id][0] : this.title
      this.text = panel.querySelector('.words')!
      const speed = panel.querySelector('button')!
      speed.textContent = c.instant ? 'Instant text ✓' : 'Instant text'
      speed.onclick = () => {
        c.instant = !c.instant
        this.change(c.instant)
        if (!c.instant) c.tick(10000)
        this.current = undefined
        this.draw()
      }
      const footer = panel.querySelector('footer')!
      if (c.ready && page.choices)
        page.choices.forEach((option, i) => {
          const button = document.createElement('button')
          button.className = i === c.selected ? 'chosen' : ''
          button.textContent = option.label
          button.onclick = () => {
            c.advance(i)
            this.draw()
          }
          footer.append(button)
        })
      else {
        const next = document.createElement('button')
        next.textContent = c.ready ? 'E  Continue  ▾' : 'E  Reveal'
        next.onclick = () => this.key('E')
        footer.append(next)
      }
    }
    if (this.text.textContent !== c.text) this.text.textContent = c.text
  }
}
