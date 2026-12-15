import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

mkdirSync('build/stage7', { recursive: true })
const server = await (await createServer()).listen()
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
try {
  const page = await browser.newPage({ viewport: { width: 1120, height: 680 } })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e)
  })
  const click = (s) => page.locator(s).click(),
    wait = (s) => page.waitForSelector(s),
    key = (k) => page.keyboard.press(k)
  const status = () => page.evaluate(async () => (await import('/src/audio/sound.ts')).sound.status)
  const data = () => page.evaluate(() => localStorage.getItem('frostpeak.journey'))
  const shot = async (s) => {
    await page.waitForTimeout(160)
    await page.screenshot({ path: 'build/stage7/' + s + '.png' })
  }
  const set = async (k, n) => page.locator('[name=' + k + ']').fill(String(n))
  const gain = () =>
    page.evaluate(async () => {
      const { sound } = await import('/src/audio/sound.ts')
      return Object.fromEntries(
        Object.entries(sound.buses).map(([k, v]) => [k, Math.round(v.gain.value * 100)]),
      )
    })
  const sample = () =>
    page.evaluate(async () => {
      const { sound } = await import('/src/audio/sound.ts')
      const meter = sound.ctx.createAnalyser()
      sound.buses.master.connect(meter)
      await new Promise((done) => setTimeout(done, 320))
      const a = new Float32Array(meter.fftSize)
      meter.getFloatTimeDomainData(a)
      sound.buses.master.disconnect(meter)
      return Math.max(...a.map(Math.abs))
    })
  await page.goto(server.resolvedUrls.local[0])
  await wait('.title')
  assert.equal((await status()).state, 'silent')
  await click('.setup')
  await shot('Settings')
  assert.equal((await status()).state, 'running')
  for (const [k, v] of Object.entries({ music: 65, master: 78, ambience: 51, effects: 68, instruments: 46 }))
    await set(k, v)
  // AudioParam values on a dormant bus update when its graph is pulled again.
  await page.evaluate(async () => (await import('/src/audio/sound.ts')).sound.fx('success'))
  await page.waitForTimeout(750)
  assert.deepEqual(await gain(), { music: 65, master: 78, ambience: 51, effects: 68, instruments: 46 })
  assert.ok((await sample()) > 0.00001)
  // Simulate browser visibility events while exercising a real AudioContext.
  await page.evaluate(async () => {
    const { sound } = await import('/src/audio/sound.ts')
    const ctx = sound.ctx,
      song = sound.music
    for (const hidden of [true, false, true, false]) {
      Object.defineProperty(document, 'hidden', { configurable: true, value: hidden })
      document.dispatchEvent(new Event('visibilitychange'))
      for (let i = 0; i < 40 && ctx.state !== (hidden ? 'suspended' : 'running'); i++)
        await new Promise((done) => setTimeout(done, 50))
      if (ctx.state !== (hidden ? 'suspended' : 'running') || ctx !== sound.ctx || song !== sound.music)
        throw Error('audio lifecycle')
    }
    delete document.hidden
  })
  assert.ok((await sample()) > 0.00001)
  console.log('Simulated visibility suspension and recovery passed')
  await click('[name=mute]')
  assert.ok((await sample()) < 0.00001)
  await click('[name=tuning]')
  await click('[name=reduce]')
  await page.reload()
  await wait('.title')
  assert.equal((await status()).state, 'silent')
  await click('.setup')
  assert.ok(await page.isChecked('[name=mute]'))
  assert.equal(await page.inputValue('[name=instruments]'), '46')
  await click('[name=mute]')
  await key('Escape')
  await click('.free-lab')
  for (let i = 0; i < 3; i++) {
    for (const id of ['AC-01', 'CA-02', 'PG-03', 'RF-04', 'OS-05']) {
      await click('[data-id="' + id + '"]')
      assert.equal((await status()).unit, id)
      if (id === 'RF-04') {
        await set('hz', 50.33)
        await page.waitForTimeout(240)
        assert.ok(await page.evaluate(async () => (await import('/src/audio/sound.ts')).sound.lastTune >= 0))
      }
      if (id === 'OS-05') {
        await click('.power')
        assert.equal((await status()).unit, undefined)
        await click('.power')
      }
      await click('.run')
      await key('Escape')
      assert.equal((await status()).unit, undefined)
    }
  }
  await key('Escape')
  assert.equal(await data(), null)
  await click('.title button:first-of-type')
  await click('.letter button:first-of-type')
  await wait('.film')
  const opening = await data()
  await page.keyboard.down('d')
  await key('j')
  await page.waitForTimeout(600)
  await page.keyboard.up('d')
  assert.equal(await page.evaluate(() => game.scene.getScene('world').cameras.main.zoom), 1)
  assert.equal(await data(), opening)
  await key('Escape')
  await wait('.talk')
  assert.equal(await data(), opening)
  await page.reload()
  await click('.resume')
  await wait('.talk')
  assert.equal(await page.locator('.film').count(), 0)
  await key('Escape')
  await key('Escape')
  await page.getByText('Settings', { exact: true }).click()
  await click('[name=reduce]')
  await click('[name=instant]')
  await key('Escape')
  await click('.pause button:first-of-type')
  await page.evaluate(async () => {
    const w = game.scene.getScene('world'),
      { sound } = await import('/src/audio/sound.ts')
    const { maps } = await import('/src/game/world/maps.ts')
    w.enter('village', maps.village.focus)
    const song = sound.music
    w.enter('cafe', maps.cafe.focus)
    if (sound.music !== song || sound.status.air !== 'cafe-false')
      throw Error('Nearby music restarted or ambience failed')
    for (let i = 0; i < 3; i++)
      for (const k of [
        'lake',
        'forest',
        'hydro',
        'turbine',
        'station',
        'village',
        'research',
        'underground',
      ]) {
        w.enter(k, maps[k].focus)
        if (!sound.status.air.startsWith(k + '-')) throw Error('Region drift ' + k)
      }
    if (sound.music === song || sound.status.theme !== 'frequency') throw Error('Expected research theme')
  })
  assert.ok((await sample()) > 0.00001)
  console.log(
    'Autoplay, analyser, mix, preferences, motion, 15 benches, opening skip, 24 regional changes passed',
  )
  // Browser without Web Audio or external sound files.
  const silent = await browser.newPage()
  silent.on('pageerror', (e) => errors.push(e.message))
  await silent.addInitScript(() => Object.defineProperty(window, 'AudioContext', { value: undefined }))
  await silent.route(/\.(mp3|ogg|wav|webm)(\?|$)/, (route) => route.abort())
  await silent.goto(server.resolvedUrls.local[0])
  await silent.click('.setup')
  await silent.check('[name=skip]')
  await silent.click('.mix button')
  await silent.click('.title button:first-of-type')
  await silent.click('.letter button:first-of-type')
  await silent.waitForSelector('.talk')
  await silent.keyboard.press('Escape')
  await silent.waitForSelector('.hud')
  await silent.close()
  console.log('Unavailable audio and automatic skip passed')
  if (!process.argv.includes('--base')) {
    const load = async (name) => {
      const value = readFileSync('build/journey/' + name + '.json', 'utf8')
      await page.evaluate((s) => localStorage.setItem('frostpeak.journey', s), value)
      await page.reload()
      await click('.resume')
      await wait('.hud')
    }
    await load('I')
    const start = await data()
    async function generator() {
      await page.evaluate(() => game.scene.getScene('world').enter('turbine', [175, 124]))
      await key('e')
      await set('volts', 230)
      await set('hz', 50)
      await click('.run')
      await click('.ticket button')
      await wait('.film')
    }
    await generator()
    assert.equal(await data(), start)
    await page.reload()
    await click('.resume')
    await wait('.hud')
    assert.equal(await data(), start)
    await generator()
    await click('.skip')
    await wait('.talk')
    assert.equal(await page.evaluate(() => game.scene.getScene('world').visualPower), true)
    await key('Escape')
    assert.equal(await data(), start)
    assert.equal(await page.evaluate(() => game.scene.getScene('world').visualPower), false)
    await generator()
    await click('.skip')
    await wait('.talk')
    for (let i = 0; i < 10 && (await page.locator('.talk').count()); i++) await key('e')
    assert.equal(JSON.parse(await data()).cursor, 4)
    const end = async () => {
      await load('epilogue')
      await page.evaluate(() => {
        const w = game.scene.getScene('world')
        w.talk(w.locals.find((l) => l.data.id === 'sol'))
      })
      for (let i = 0; i < 10 && (await page.locator('.talk').count()); i++) await key('e')
      await wait('.film')
      assert.equal(JSON.parse(await data()).cursor, 23)
    }
    await end()
    await page.reload()
    await click('.resume')
    await wait('.hud')
    assert.match(await page.innerText('.tracker'), /freely/)
    await end()
    await key('Escape')
    await wait('.ending')
    await click('.ending button')
    assert.equal(JSON.parse(await data()).cursor, 23)
    console.log('Restoration and ending skip, refresh and Continue passed')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
