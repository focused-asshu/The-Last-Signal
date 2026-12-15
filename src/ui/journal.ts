import type { Journal, Section } from '../game/people/journal'
import { portrait } from './dialogue'
export function notebook(scene: Phaser.Scene, ui: HTMLElement, journal: Journal, close: () => void) {
  ui.innerHTML = `<section class="book"><aside><h2>Engineer’s<br>Journal</h2><nav></nav><button class="close">Close · J</button></aside>
  <article><h2></h2><div class="entries"></div></article></section>`
  ui.querySelector<HTMLButtonElement>('.close')!.onclick = close
  const nav = ui.querySelector('nav')!
  const entries = ui.querySelector<HTMLElement>('.entries')!
  function show(section: Section) {
    for (const button of nav.querySelectorAll('button'))
      button.classList.toggle('chosen', button.textContent === section)
    ui.querySelector('article h2')!.textContent = section
    entries.replaceChildren()
    entries.scrollTop = 0
    for (const item of [...journal.sections[section].values()].reverse()) {
      const row = document.createElement('div')
      row.innerHTML = '<strong></strong><p></p>'
      row.querySelector('strong')!.textContent = item.title
      row.querySelector('p')!.textContent = item.detail
      if (item.face) {
        const art = document.createElement('canvas')
        art.width = art.height = 56
        portrait(scene, art, item.face)
        row.prepend(art)
      }
      entries.append(row)
    }
    if (!entries.children.length) entries.textContent = 'No entries yet.'
  }
  for (const key of Object.keys(journal.sections) as Section[]) {
    const button = document.createElement('button')
    button.textContent = key
    button.onclick = () => show(key)
    nav.append(button)
  }
  show(journal.sections.People.size ? 'People' : 'Places')
}
