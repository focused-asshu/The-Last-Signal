import type { Page } from './lines'

export class Conversation {
  private pages: Page[]
  private shown = 0
  selected = 0
  closed = false
  constructor(
    pages: Page[],
    public instant: boolean,
    private onClose: (finished: boolean) => void,
  ) {
    this.pages = [...pages]
    if (!pages.length) this.close(false)
  }
  get page() {
    return this.pages[0] ?? { text: '' }
  }
  get text() {
    return this.page.text.slice(0, this.instant ? undefined : Math.floor(this.shown))
  }
  get ready() {
    return this.text === this.page.text
  }
  tick(ms: number) {
    this.shown += ms / 23
  }
  select(delta: number) {
    const count = this.page.choices?.length
    if (count && this.ready) this.selected = (this.selected + count + delta) % count
  }
  advance(index = this.selected) {
    if (this.closed) return
    const choices = this.page.choices
    if (choices?.length && (!Number.isInteger(index) || index < 0 || index >= choices.length)) return
    if (!this.ready) {
      this.shown = this.page.text.length
      return
    }
    const choice = this.page.choices?.[index]
    if (this.pages.length === 1 && !choice?.pages.length) {
      this.close(true)
      return
    }
    this.pages.shift()
    if (choice) this.pages.unshift(...choice.pages)
    this.selected = 0
    this.shown = 0
  }
  close(finished = false) {
    if (this.closed) return
    this.closed = true
    this.onClose(finished)
  }
}
