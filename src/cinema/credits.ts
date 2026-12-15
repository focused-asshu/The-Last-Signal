// Replace bracketed names only after the project owner supplies the credits.
const credits = [
  ['Project team', '[Team name]'],
  ['Original C electrical engine', '[C engineer]'],
  ['Game development', '[Developer]'],
  ['Original pixel artwork', '[Artist]'],
  ['Original music & sound', '[Composer / sound designer]'],
  ['Technology', 'Phaser · TypeScript · Vite · Web Audio · WebAssembly · Zig'],
  ['Licenses', 'Phaser & EventEmitter3 · MIT  /  Jersey 10 · OFL  /  musl · MIT and included notices'],
]
export function creditsPanel(ui: HTMLElement, explore: () => void) {
  ui.innerHTML =
    '<section class="pause ending"><small>THE LAST SIGNAL</small><h2>Every light has a story.</h2><p>Science is not merely about understanding the universe. It is about bringing light to the lives within it.</p><details><summary>Credits & licenses</summary><dl>' +
    credits.map(([role, name]) => '<dt>' + role + '</dt><dd>' + name + '</dd>').join('') +
    '</dl></details><button>Continue exploring</button></section>'
  ui.querySelector('button')!.onclick = explore
}
