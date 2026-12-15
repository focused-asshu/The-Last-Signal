// Local review output only. Keep the game and the audit free of embedded screenshots.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
const dir = 'build/Stage-6-visuals'
mkdirSync(dir, { recursive: true })
const sets = {
  Valley: 'station village forest lake',
  Mountains: 'hydro grid research summit',
  Interiors: 'waiting cafe store cottage workshop',
  Science: 'turbine dispatch underground observatory Portraits',
  Instruments: 'Laboratory AC-01 CA-02 PG-03 RF-04 OS-05',
  Journey: 'Title Letter Continue Dialogue Pause Journal Map Archive Ending After',
  Restoration: 'village hydro workshop grid underground summit observatory',
}
const names = {
  After: 'Restored village entrance',
  Archive: 'Recording',
  Laboratory: 'Free Laboratory',
  grid: 'Distribution',
  research: 'Research building',
  summit: 'Frostpeak',
  waiting: 'Waiting room',
  dispatch: 'Grid control',
  turbine: 'Hydro control',
  underground: 'Underground laboratory',
  observatory: 'Observatory control',
  hydro: 'Hydroelectric station',
  lake: 'Mirror Lake',
  forest: 'Pine Forest',
}
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
const p = await browser.newPage()
const cache = new Map()
async function encode(path) {
  if (cache.has(path)) return cache.get(path)
  const data = await p.evaluate(
    async (url) => {
      const a = new Image()
      a.src = url
      await a.decode()
      const c = document.createElement('canvas')
      c.width = a.width
      c.height = a.height
      c.getContext('2d').drawImage(a, 0, 0)
      return c.toDataURL('image/webp', 0.96)
    },
    'data:image/png;base64,' + readFileSync(path).toString('base64'),
  )
  cache.set(path, data)
  return data
}
function page(title, body) {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>The Last Signal • ${title}</title>
 <style>*{box-sizing:border-box}body{margin:auto;padding:3vw;max-width:1900px;background:#0d1624;color:#f8e8c0;font:16px system-ui}header{border-top:3px solid #eeac63;padding-top:1em;color:#9ccec8;font:700 13px monospace;letter-spacing:.17em}h1{font:clamp(26px,4vw,56px) Georgia;margin:.3em 0}h2{text-transform:capitalize;font-weight:500;font-size:21px;margin:2em 0 .6em}section{display:grid;grid-template-columns:1fr 1fr;gap:12px}figure{margin:0;min-width:0}img{display:block;width:100%;height:auto;cursor:zoom-in}figcaption{padding:.65em;background:#213345;color:#fac885}figure+figure figcaption{color:#8de5ca}summary{cursor:pointer}dialog{padding:0;border:1px solid #d8a765;background:#121b21}dialog img{cursor:zoom-out;max-height:94vh;max-width:95vw;object-fit:contain;width:auto}dialog::backdrop{background:#020611eb}a{color:#a2e1da;margin-right:1em;line-height:2}@media(max-width:760px){section{grid-template-columns:1fr}}</style>
 <header>THE LAST SIGNAL &nbsp; / &nbsp; 06 &nbsp; • &nbsp; ART REVIEW</header><h1>${title}</h1>Choose a frame to enlarge it. Click again or press Escape to close.
 ${body}<dialog onclick="this.close()"><img alt="Enlarged frame"></dialog>
 <script>const d=document.querySelector('dialog');document.querySelectorAll('figure img').forEach(i=>{i.onclick=()=>{d.firstChild.src=i.src;d.showModal()}})</script></html>`
}
try {
  let index = '',
    number = 0
  for (const [title, list] of Object.entries(sets)) {
    let body = '',
      part = 1
    const restored = title === 'Restoration'
    function flush() {
      const name = String(++number).padStart(2, '0') + '-' + title + '-' + part++
      writeFileSync(dir + '/' + name + '.html', page(title, body))
      index += '<p><a href="Stage-6-visuals/' + name + '.html">' + name + '</a> <a download href="Stage-6-'+name+'.zip">Download ZIP</a></p>'
      console.log(name, body.length)
      body = ''
    }
    for (const id of list.split(' ')) {
      const pair = restored ? ['after6/' + id, 'after6/lit-' + id] : ['before6/' + id, 'after6/' + id]
      let section = '<h2>' + (names[id] || id) + '</h2><section>'
      for (const [i, path] of pair.entries()) {
        const data = await encode('build/' + path + '.png')
        section +=
          '<figure><figcaption>' +
          (restored ? ['Before repair', 'Restored'][i] : ['Stage 5', 'Stage 6'][i]) +
          '</figcaption><img alt="' +
          id +
          '" src="' +
          data +
          '"></figure>'
      }
      section += '</section>'
      if (body && body.length + section.length > 1210000) flush()
      body += section
    }
    if (body) flush()
  }
  writeFileSync('build/Stage-6-review.html', page('Frostpeak Valley', index))
} finally {
  await browser.close()
}
