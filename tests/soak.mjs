import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const server = await (await createServer()).listen()
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
try {
  const p = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const client = await p.context().newCDPSession(p)
  await p.goto(server.resolvedUrls.local[0])
  await p.waitForSelector('.title')
  await p.evaluate(
    (v) => localStorage.setItem('frostpeak.journey', v),
    readFileSync('build/journey/finished.json', 'utf8'),
  )
  await p.reload()
  await p.click('.resume')
  await p.waitForSelector('.hud')
  await p.evaluate(async () => {
    window.w = game.scene.getScene('world')
    window.audio = (await import('/src/audio/sound.ts')).sound
    window.maps = (await import('/src/game/world/maps.ts')).maps
    window.transitions = []
    document.addEventListener('visibilitychange', () => transitions.push(document.visibilityState))
  })
  await client.send('Page.setWebLifecycleState', { state: 'frozen' })
  await p.waitForTimeout(1300)
  await client.send('Page.setWebLifecycleState', { state: 'active' })
  await p.waitForFunction(() => audio.ctx.state === 'running')
  console.log('CDP freeze and activate', await p.evaluate(() => [transitions, audio.status]))
  const samples = { warm: [], cold: [] }
  for (let pass = 0; pass < 4; pass++) {
    const batch = await p.evaluate(async () => {
      const setup = { warm: [], cold: [] }
      for (let i = 0; i < 26; i++) {
        const place = i % 2 ? 'hydro' : 'forest'
        if (i % 4 === 0 || i % 4 === 1) w.terrain.delete(place)
        const key = w.terrain.has(place) ? 'warm' : 'cold'
        const start = performance.now()
        w.enter(place, maps[place].focus)
        setup[key].push(performance.now() - start)
        await new Promise(requestAnimationFrame)
        if (w.terrain.size > 5 || w.textures.getTextureKeys().length !== 4) throw Error('unbounded textures')
      }
      return setup
    })
    for (const k of Object.keys(batch)) samples[k].push(...batch[k])
    await p.waitForTimeout(1700)
    await client.send('HeapProfiler.collectGarbage')
    console.log(
      'pass',
      pass + 1,
      await client.send('Memory.getDOMCounters'),
      (await client.send('Runtime.getHeapUsage')).usedSize,
    )
  }
  for (const [key, a] of Object.entries(samples)) {
    a.sort((x, y) => x - y)
    console.log(key, a.length, 'median', a[a.length / 2], 'p95', a[Math.floor(a.length * 0.95)])
  }
  const frames = await p.evaluate(async () => {
    const a = []
    let prev = await new Promise(requestAnimationFrame)
    for (let i = 0; i < 180; i++) {
      const now = await new Promise(requestAnimationFrame)
      a.push(now - prev)
      prev = now
    }
    return a.sort((a, b) => a - b)
  })
  console.log('settled RAF ms', frames[90], frames[171], frames.at(-1))
  await p.keyboard.press('Escape')
  await p.getByText('Return to title').click()
  await p.waitForSelector('.title')
  assert.equal(await p.evaluate(() => w.terrain.size), 0)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
