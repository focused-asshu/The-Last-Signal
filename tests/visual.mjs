import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdirSync, copyFileSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const folder = process.argv.includes('--rc')
  ? 'build/visual8'
  : 'build/' + (process.argv.includes('--before') ? 'before6' : 'after6')
mkdirSync(folder, { recursive: true })
const server = await (await createServer()).listen()
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
try {
  const p = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e)
  })
  const click = (s) => p.locator(s).click(),
    key = (k) => p.keyboard.press(k)
  const shot = async (name, selector) => {
    await p.waitForTimeout(170)
    await (selector ? p.locator(selector) : p).screenshot({ path: folder + '/' + name + '.png' })
  }
  await p.goto(server.resolvedUrls.local[0])
  await p.waitForSelector('.title')
  await p.evaluate(() => document.fonts.ready)
  await shot('Title')
  await p.setViewportSize({ width: 1240, height: 960 })
  await click('.free-lab')
  await shot('Laboratory', '.chassis')
  for (const id of ['AC-01', 'CA-02', 'PG-03', 'RF-04', 'OS-05']) {
    await click('[data-id="' + id + '"]')
    await shot(id, '.chassis')
    await key('Escape')
  }
  await key('Escape')
  await p.setViewportSize({ width: 960, height: 540 })
  await click('.title button:first-of-type')
  await shot('Letter')
  await click('.letter button:first-of-type')
  await click('.skip')
  await click('.instant')
  await shot('Dialogue')
  for (let i = 0; i < 4; i++) await key('e')
  await p.waitForSelector('.hud')
  for (const [k, name] of [
    ['j', 'Journal'],
    ['m', 'Map'],
    ['Escape', 'Pause'],
  ]) {
    await key(k)
    await shot(name)
    await key(k)
  }
  const places = await p.evaluate(async () => {
    window.w = game.scene.getScene('world')
    window.maps = (await import('/src/game/world/maps.ts')).maps
    return Object.keys(maps)
  })
  const after = !process.argv.includes('--before')
  const restore = async (name) => {
    const data = readFileSync('build/journey/' + name + '.json', 'utf8')
    await p.evaluate((data) => localStorage.setItem('frostpeak.journey', data), data)
    await p.reload()
    await click('.resume')
    await p.waitForSelector('.hud')
    await p.evaluate(async () => {
      window.w = game.scene.getScene('world')
      window.maps = (await import('/src/game/world/maps.ts')).maps
    })
  }
  for (const id of places.sort(
    (a, b) => Number(['summit', 'observatory'].includes(a)) - Number(['summit', 'observatory'].includes(b)),
  )) {
    if (after && id === 'summit') await restore('trail')
    await p.evaluate((id) => w.enter(id, maps[id].focus), id)
    await shot(id)
  }
  await key('Escape')
  await p.getByText('Return to title').click()
  await shot('Continue')
  if (after) {
    await restore('finished')
    const check = await p.evaluate(async () => {
      const { powered } = await import('/src/story/atmosphere.ts')
      return (
        ['village', 'hydro', 'workshop', 'grid', 'underground', 'summit', 'observatory'].every((place) =>
          powered(w.journey, place),
        ) && w.journey.finished
      )
    })
    assert.ok(check)
    for (const id of ['village', 'hydro', 'workshop', 'grid', 'underground', 'summit', 'observatory']) {
      await p.evaluate((id) => w.enter(id, maps[id].focus), id)
      await shot('lit-' + id)
    }
    const timings = await p.evaluate(async () => {
      const samples = [],
        frames = []
      const count = w.textures.getTextureKeys().length
      for (let pass = 0; pass < 3; pass++)
        for (const id in maps) {
          const start = performance.now()
          w.enter(id, maps[id].focus)
          samples.push(performance.now() - start)
          if (w.textures.getTextureKeys().length !== count) throw Error('texture count changed')
        }
      w.enter('hydro', maps.hydro.focus)
      const revisits = []
      for (let j = 0; j < 32; j++) {
        const id = j % 2 ? 'hydro' : 'forest'
        const start = performance.now()
        w.enter(id, maps[id].focus)
        if (w.terrain.size > 5 || w.textures.getTextureKeys().length !== count)
          throw Error('unbounded terrain')
        if (j >= 2) revisits.push(performance.now() - start)
      }
      let prev = 0
      for (let i = 0; i < 91; i++) {
        const t = await new Promise(requestAnimationFrame)
        if (prev) frames.push(t - prev)
        prev = t
      }
      const stats = (a) => {
        a.sort((x, y) => x - y)
        return {
          count: a.length,
          median: a[Math.floor(a.length / 2)],
          p95: a[Math.floor(a.length * 0.95)],
          max: a.at(-1),
        }
      }
      return { revisits: stats(revisits), setup: stats(samples), frame: stats(frames), textures: count }
    })
    console.log(JSON.stringify(timings))
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.waitForTimeout(150)
    const snapshot = () =>
      p.evaluate(() =>
        w.children.list
          .filter((o) => o !== w.player && o.depth !== 139 && o.depth !== 2 && o.texture?.key !== 'art')
          .map((o) => [o.x, o.y, o.angle, o.alpha, o.scaleX, o.scaleY]),
      )
    const a = await snapshot()
    await p.waitForTimeout(360)
    assert.deepEqual(await snapshot(), a)
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    await p.waitForTimeout(280)
    assert.notDeepEqual(await snapshot(), a)
    console.log('Motion and restoration passed')
  }
  for (const name of ['Ending', 'After', 'Archive'])
    copyFileSync('build/journey/' + name + '.png', folder + '/' + name + '.png')
  copyFileSync('build/story/portraits.png', folder + '/Portraits.png')
  assert.deepEqual(errors, [])
  console.log(folder, places.length)
} finally {
  await browser.close()
  await server.close()
}
