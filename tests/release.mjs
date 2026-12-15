import { chromium, firefox } from 'playwright-core'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('build/stage8', { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1' } })
const url = server.resolvedUrls.local[0]
const cases = [
  ['AC-01', 230, 50, /325\.269/],
  ['CA-02', 100, 50, /160 var/],
  ['PG-03', 400, 50, /8000 W/],
  ['RF-04', 100, 50.329212, /10 A/],
  ['OS-05', 230, 50, /7\.07106/],
]
async function run(channel) {
  const browser = channel === 'firefox' ? await firefox.launch() : await chromium.launch({ channel })
  try {
    const p = await browser.newPage()
    p.setDefaultTimeout(10000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    await p.route('**/*', (r) => {
      if (new URL(r.request().url()).origin === new URL(url).origin) return r.continue()
      errors.push(r.request().url())
      return r.abort()
    })
    const click = (s) => p.click(s),
      esc = () => p.keyboard.press('Escape')
    console.log(channel, browser.version())
    for (const [width, height] of [
      [1366, 768],
      [1920, 1080],
      [960, 540],
      [720, 480],
    ]) {
      await p.setViewportSize({ width, height })
      const shot = async (name) => {
        if (channel === 'msedge' && width === 1366)
          await p.screenshot({ path: 'build/stage8/' + name + '.png' })
      }
      const layout = async (label) => {
        const overflow = await p.evaluate(() =>
          [...document.querySelectorAll('#ui,.projectInfo,.chassis,.controls,.output,.letter')]
            .filter((x) => x.scrollWidth > x.clientWidth + 2)
            .map((x) => [x.className, x.scrollWidth, x.clientWidth]),
        )
        assert.deepEqual(overflow, [], label + ' ' + width + ' ' + JSON.stringify(overflow))
      }
      await p.goto(url)
      await p.waitForSelector('.title')
      await p.evaluate(() => document.fonts.ready)
      const load = await p.evaluate(() => performance.now())
      assert.equal(await p.evaluate(() => typeof window.game?.scene), 'undefined')
      await shot('Title')
      await click('.project')
      await layout('info')
      assert.equal(await p.locator('.projectInfo li').count(), 6)
      await shot('Project')
      await esc()
      await click('.free-lab')
      await layout('rack')
      await shot('Rack')
      const times = []
      for (const [id, v, hz, expected] of cases) {
        const start = performance.now()
        await click('[data-id="' + id + '"]')
        await p.waitForSelector('.bank')
        times.push(Math.round(performance.now() - start))
        await p.fill('[name=volts]', '0')
        await p.waitForSelector('.blank')
        await click('.demo')
        assert.equal(await p.inputValue('[name=volts]'), String(v))
        assert.equal(await p.inputValue('[name=hz]'), String(hz))
        assert.match(await p.innerText('.meters'), expected)
        if (id === 'OS-05') assert.match(await p.locator('.trace').nth(1).getAttribute('d'), /^M56 152L/)
        await layout(id)
        await shot(id)
        await esc()
      }
      await esc()
      await click('.title button:first-of-type')
      await layout('letter')
      await click('.letter button:first-of-type')
      await click('.skip')
      await p.waitForSelector('.talk')
      await esc()
      await p.waitForSelector('.hud')
      await p.keyboard.down('d')
      await p.waitForTimeout(260)
      await p.keyboard.up('d')
      await p.keyboard.press('j')
      await esc()
      await p.reload()
      await click('.resume')
      await p.waitForSelector('.talk')
      await p.evaluate(() => localStorage.removeItem('frostpeak.journey'))
      console.log(width, height, 'title ms', Math.round(load), 'bench click to bank ms', times)
      assert.deepEqual(errors, [])
    }
    await p.evaluate(() => localStorage.setItem('frostpeak.journey', '{'))
    await p.reload()
    await click('.title button:first-of-type')
    await click('.letter button:first-of-type')
    assert.equal(await p.evaluate(() => localStorage.getItem('frostpeak.journey')), '{')
    await p.check('.replace input')
    await click('.letter button:first-of-type')
    await p.waitForSelector('.film')
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('frostpeak.journey')).cursor), 0)
    assert.deepEqual(errors, [])
    console.log('Local-only preview passed', channel)
  } finally {
    await browser.close()
  }
}
try {
  for (const c of (process.env.CHANNELS || 'msedge').split(',')) await run(c)
} finally {
  await server.close()
}
