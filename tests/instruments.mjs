import { chromium } from 'playwright-core'
import { createServer, preview } from 'vite'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'

mkdirSync('build/instruments', { recursive: true })
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
const ids = ['AC-01', 'CA-02', 'PG-03', 'RF-04', 'OS-05']
const close = (n, value) => assert.ok(Number.isFinite(n) && Math.abs(n - value) < 0.0005, n + ' != ' + value)
try {
  for (const prod of process.argv.includes('--dev') ? [false] : [false, true]) {
    const server = prod ? await preview() : await (await createServer()).listen()
    try {
      const page = await browser.newPage({ viewport: { width: 1366, height: 850 } })
      page.setDefaultTimeout(6000)
      const errors = []
      page.on('pageerror', (e) => {
        console.log(e.message)
        errors.push(e.message)
      })
      const click = (s) => page.locator(s).click()
      const key = (k) => page.keyboard.press(k)
      const shot = async (name) => {
        await page.waitForTimeout(250)
        await page.screenshot({ path: 'build/instruments/' + name + '.png' })
      }
      const open = async (id) => {
        await click('[data-id="' + id + '"]')
        await page.waitForSelector('.bank')
      }
      const set = async (obj) => {
        for (const [name, value] of Object.entries(obj))
          await page.fill('[name="' + name + '"]', String(value))
        await click('.run')
      }
      const read = async () => {
        await page.waitForSelector('.bank')
        assert.doesNotMatch(await page.locator('.unit').innerHTML(), /NaN|Infinity/)
        return page.evaluate(() => window.last.result)
      }
      const choose = (m) => click('[data-mode="' + m + '"]')
      await page.goto(server.resolvedUrls.local[0])
      await page.waitForSelector('.free-lab')
      await page.evaluate(() => document.fonts.ready)
      if (!prod) await shot('Title')
      if (!prod)
        await page.evaluate(async () => {
          const { signals } = await import('/src/instruments/bench.ts')
          signals.addEventListener('measurement', (e) => {
            window.last = e.detail
          })
        })
      await click('.free-lab')
      if (prod) {
        for (const id of ids) {
          await open(id)
          await key('Escape')
        }
        await key('Escape')
        await page.waitForSelector('.title')
        assert.deepEqual(errors, [])
        console.log('Production rack passed')
        continue
      }
      await shot('Free-Laboratory')
      for (const id of ids) {
        await open(id)
        await shot(id)
        console.log(id, await page.locator('.chassis').boundingBox())
        assert.equal(await page.evaluate(() => last.source), 'free')
        await key('Escape')
      }
      await open('AC-01')
      const ac = await read()
      close(ac.Vm, 325.269)
      close(ac.T, 0.02)
      assert.match(await page.locator('.meters').innerText(), /325.269/)
      for (const volts of ['', '-10', 0, '1e308', '1e999']) {
        await set({ volts })
        await page.waitForSelector('.blank')
        assert.equal(await page.locator('.bank').count(), 0)
      }
      await click('.reset')
      await set({ hz: '1e-308' })
      assert.doesNotMatch(await page.locator('.unit').innerHTML(), /NaN|Infinity/)
      await set({ hz: 0 })
      await page.waitForSelector('.blank')
      await key('Escape')
      await open('CA-02')
      for (const [mode, inputs, expected] of [
        ['R', { ohms: 20 }, { I: 5, P: 500, Q: 0 }],
        ['L', { mH: 63.661977 }, { I: 5, Q: 500, P: 0 }],
        ['C', { uF: 159.154943 }, { I: 5, Q: -500, P: 0 }],
        ['RL', { ohms: 30, mH: 127.323954 }, { Z: 50, I: 2, pf: 0.6, P: 120, Q: 160 }],
        ['RC', { ohms: 30, uF: 79.577472 }, { I: 2, pf: 0.6, Q: -160 }],
        ['RLC', { ohms: 30, mH: 190.985932, uF: 159.154943 }, { X: 40, Z: 50, I: 2, Q: 160 }],
      ]) {
        await choose(mode)
        await set(inputs)
        const r = await read()
        for (const [name, value] of Object.entries(expected)) close(r[name], value)
        assert.equal(await page.locator('.fields input').count(), 2 + mode.length)
        const y = await page.locator('.trace').nth(1).getAttribute('d')
        const first = Number(y.split('L')[0].split(' ')[1])
        assert.equal(Math.sign(first - 111), Math.sign(expected.Q))
        const side = await page.locator('svg[aria-label="Power triangle"] path').nth(1).getAttribute('d')
        const ends = side.match(/[\d.]+/g).map(Number)
        assert.equal(Math.sign(ends[1] - ends[3]), Math.sign(expected.Q))
        console.log(mode, r.I, r.P, r.Q)
      }
      await set({ mH: 0 })
      await page.waitForSelector('.blank')
      await key('Escape')
      await open('PG-03')
      for (const mode of ['Star', 'Delta']) {
        await choose(mode)
        await set({ ohms: 20, mH: 0, uF: 0 })
        close((await read()).Ptotal, mode === 'Star' ? 8000 : 24000)
        await set({ ohms: 30, mH: mode === 'Star' ? 127.323954 : 0, uF: mode === 'Star' ? 0 : 79.577472 })
        const r = await read()
        close(r.Ptotal, mode === 'Star' ? 1920 : 5760)
        close(r.Qtotal, mode === 'Star' ? 2560 : -7680)
        const traces = await page
          .locator('.trace')
          .evaluateAll((paths) => paths.map((p) => Number(p.getAttribute('d').split('L')[0].split(' ')[1])))
        assert.deepEqual(traces, [111, 182.01, 39.99])
        console.log(mode, r.Ptotal, r.Qtotal)
        if (mode === 'Delta') await shot('PG-03-delta')
      }
      await set({ ohms: 0, uF: 0 })
      await page.waitForSelector('.blank')
      await key('Escape')
      await open('RF-04')
      await set({ hz: 50.33 })
      const rf = await read()
      close(rf.f0, 50.329212)
      assert.match(await page.locator('.lock').innerText(), /near resonance/)
      await shot('RF-04-tuned')
      await page.focus('.fine input')
      await key('End')
      await page.waitForTimeout(300)
      assert.match(await page.locator('.lock').innerText(), /Above/)
      await set({ hz: 50.329212 })
      await set({ ohms: 0 })
      const ideal = await read()
      assert.equal(ideal.I0, null)
      assert.equal(ideal.PF0, null)
      assert.match(await page.locator('.warning').innerText(), /undefined/)
      await shot('RF-04-ideal')
      await set({ ohms: -1 })
      await page.waitForSelector('.blank')
      await key('Escape')
      await open('OS-05')
      await set({ degrees: -90 })
      assert.match(await page.locator('.trace').nth(1).getAttribute('d'), /^M56 29L/)
      await set({ degrees: 91 })
      await page.waitForSelector('.blank')
      await click('.reset')
      await click('.pauseTrace')
      assert.equal(
        await page.evaluate(
          () => getComputedStyle(document.querySelector('.plot .tube'), '::before').animationPlayState,
        ),
        'paused',
      )
      await click('.pauseTrace')
      await click('.power')
      assert.equal(await page.locator('.bank').count(), 0)
      await click('.power')
      await choose('Three')
      await page.selectOption('[aria-label=Timebase]', '4')
      assert.equal(await page.locator('.trace').count(), 3)
      assert.match(await page.locator('.cal').innerText(), /8 ms/)
      await page.selectOption('[aria-label=Timebase]', '-5')
      assert.match(await page.locator('.cal').innerText(), /5 ms/)
      await shot('OS-05-balanced')
      await page.focus('[data-adjust=hz]')
      await key('ArrowRight')
      await page.waitForTimeout(200)
      assert.ok(await page.evaluate(() => last.input.hz > 50))
      await key('Escape')
      await page.setViewportSize({ width: 390, height: 844 })
      for (const id of ids) {
        await open(id)
        assert.ok(
          await page.evaluate(() => {
            const ui = document.querySelector('#ui')
            return ui.scrollWidth <= ui.clientWidth + 1
          }),
          id + ' narrow',
        )
        if (id === 'CA-02') await shot('Narrow')
        await click('.leave')
      }
      await key('Escape')
      await page.setViewportSize({ width: 1366, height: 850 })
      await click('.title button:first-of-type')
      await page.locator('.letter button').first().click()
      await page.locator('.skip').click()
      await page.waitForSelector('.talk')
      await key('Escape')
      const checks = await page.evaluate(async () => {
        const { Conversation } = await import('/src/game/people/conversation.ts')
        let cancelled = false
        const empty = new Conversation([], true, (ok) => (cancelled = !ok))
        const c = new Conversation([{ text: 'Q', choices: [{ label: 'A', pages: [] }] }], true, () => {})
        c.advance(-1)
        c.advance(12)
        const { sweep, calculate, validate } = await import('/src/instruments/model.ts')
        window.w = game.scene.getScene('world')
        const i = validate('RF-04', 'RLC', { volts: 100, hz: 50, mH: 100, uF: 100, ohms: 10 })
        const data = sweep(w.engine, i, calculate(w.engine, 'RF-04', i))
        return [
          empty.closed,
          cancelled,
          !c.closed,
          data.points.every((p) => p.current === w.engine.single({ ...i, hz: p.hz }).I),
        ]
      })
      assert.deepEqual(checks, [true, true, true, true])
      for (const id of ids) {
        await page.evaluate(async (id) => {
          const { units } = await import('/src/instruments/model.ts')
          const {
            place,
            at: [x, y],
          } = units[id]
          w.enter(place, [x, y + 16])
        }, id)
        await page.locator('.hint').filter({ hasText: id }).waitFor()
        if (id === 'RF-04') await shot('Underground')
        const pos = await page.evaluate(() => w.position)
        await key('e')
        await page.waitForSelector('.bank')
        await page.focus('[name=volts]')
        await key('Control+a')
        await page.keyboard.type('1e2')
        await page.keyboard.down('d')
        await key('m')
        await key('j')
        await page.waitForTimeout(160)
        await page.keyboard.up('d')
        assert.equal(await page.evaluate(() => w.mode), 'instrument')
        assert.equal(await page.evaluate(() => last.source), 'world')
        assert.equal(await page.evaluate(() => last.input.volts), 100)
        await key('Escape')
        await page.waitForSelector('.hud')
        assert.deepEqual(await page.evaluate(() => w.position), pos)
      }
      assert.deepEqual(errors, [])
      console.log('Instruments passed')
    } finally {
      await server.close()
    }
  }
} finally {
  await browser.close()
}
