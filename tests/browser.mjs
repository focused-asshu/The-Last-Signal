import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { createServer, preview } from 'vite'

mkdirSync('build', { recursive: true })
const exe = './build/reference' + (process.platform === 'win32' ? '.exe' : '')
execFileSync(process.env.CC || 'gcc', [
  'tests/reference.c',
  'single_phase.c',
  'three_phase.c',
  '-lm',
  '-o',
  exe,
])
const native = JSON.parse(execFileSync(exe, { encoding: 'utf8' }))
const expected = [325.269, 0.02, 5, 500, 50, 2, 0.6, 120, 160, 2, 0.6, -160, 8000, 24000, 50.329, null, null]

function exercise() {
  return import('/src/electrical/engine.ts').then(async ({ loadEngine }) => {
    const e = await loadEngine()
    const load = { volts: 100, hz: 50, ohms: 20, mH: 0, uF: 0 }
    const line = { ...load, volts: 400 }
    const tank = { ...load, ohms: 10, mH: 100, uF: 100 }
    const ac = e.ac({ volts: 230, hz: 50 })
    const r = e.single(load)
    const rl = e.single({ ...load, ohms: 30, mH: 127.323954 })
    const rc = e.single({ ...load, ohms: 30, uF: 79.577472 })
    const ideal = e.resonance({ ...tank, ohms: 0 })
    const bad = [
      () => e.ac({}),
      () => e.ac({ volts: Infinity, hz: 50 }),
      () => e.ac({ ...load, hz: 0 }),
      () => e.single({ ...load, ohms: -1 }),
      () => e.single({ ...load, mH: NaN }),
      () => e.single({ ...load, uF: Number.MIN_VALUE }),
      () => e.single({ ...load, ohms: 0 }),
      () => e.three(line, 'invalid'),
      () => e.resonance(load),
      () => e.ac({ ...load, volts: 1e308 }),
    ]
    for (const run of bad) {
      try {
        run()
      } catch (err) {
        if (err instanceof RangeError) continue
        throw err
      }
      throw Error('Accepted invalid input ' + run)
    }
    if (!(rl.phi > 0 && rc.phi < 0)) throw Error('Phase sign')
    return [
      ac.Vm,
      ac.T,
      r.I,
      r.P,
      rl.Z,
      rl.I,
      rl.pf,
      rl.P,
      rl.Q,
      rc.I,
      rc.pf,
      rc.Q,
      e.three(line, 'star').Ptotal,
      e.three(line, 'delta').Ptotal,
      e.resonance(tank).f0,
      ideal.I0,
      ideal.PF0,
    ]
  })
}

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
try {
  for (const dev of [true, false]) {
    const server = dev ? await (await createServer()).listen() : await preview()
    try {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
      page.setDefaultTimeout(15000)
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      const wasm = page.waitForResponse((r) => r.url().endsWith('/wasm/circuits.wasm'))
      await page.goto(server.resolvedUrls.local[0])
      assert.deepEqual(await (await wasm).body(), readFileSync('public/wasm/circuits.wasm'))
      const start = page.getByText('New Journey')
      await start.waitFor()
      await page.evaluate(() => document.fonts.ready)
      if (dev) {
        const results = await page.evaluate(exercise)
        console.log('Browser', results)
        assert.equal(results.length, native.length)
        results.forEach((v, i) => {
          if (expected[i] === null) {
            assert.equal(v, null)
            assert.equal(native[i], null)
          } else {
            assert.ok(Math.abs(v - native[i]) <= 1e-10 * Math.max(1, Math.abs(v)))
            assert.ok(Math.abs(v - expected[i]) < 0.0005)
          }
        })
        await page.keyboard.press('Enter')
        await page.locator('.letter button').first().click()
        await page.locator('.skip').click()
        await page.waitForSelector('.talk')
        await page.keyboard.press('Escape')
        await page.getByText('Pause · Esc').click()
        await page.getByText('Electrical diagnostics').click()
        await page.locator('output').filter({ hasText: '325.269' }).waitFor()
        await page.selectOption('select', 'single')
        await page.fill('[name=volts]', '100')
        await page.getByText('Calculate').click()
        assert.equal(JSON.parse(await page.locator('output').innerText()).P, 500)

        await page.fill('[name=volts]', '')
        await page.getByText('Calculate').click()
        assert.match(await page.locator('output').innerText(), /RangeError/)
        await page.keyboard.press('Escape')
        await page.getByText('Pause · Esc').click()
        await page.getByText('Return to title').click()
      } else {
        const peak = await page.evaluate(async () => {
          const { instance } = await WebAssembly.instantiateStreaming(fetch('/wasm/circuits.wasm'), {
            wasi_snapshot_preview1: {
              random_get(offset, size) {
                crypto.getRandomValues(new Uint8Array(instance.exports.memory.buffer, offset, size))
                return 0
              },
            },
          })
          instance.exports._initialize()
          if (!instance.exports.runAC(230, 50)) throw Error('Production AC failed')
          return instance.exports.Vm()
        })
        assert.ok(Math.abs(peak - native[0]) < 1e-10)

        await start.click()
        await page.locator('.letter button').first().click()
        await page.locator('.skip').click()
        await page.waitForSelector('.talk')
        await page.keyboard.press('Escape')
        await page.getByText('Pause · Esc').click()
        await page.getByText('Return to title').click()
        assert.equal(await page.locator('form').count(), 0)
      }
      await start.waitFor()
      await page.setViewportSize({ width: 375, height: 667 })
      await page.waitForFunction(() => document.querySelector('canvas').clientWidth <= 375)
      await page.route('**/circuits.wasm', (route) => route.fulfill({ status: 404 }))
      await page.reload()
      await page.getByText(/WebAssembly failed.*404/).waitFor()
      assert.deepEqual(errors, [])
      console.log(dev ? 'Development passed' : 'Production preview passed')
      await page.close()
    } finally {
      await server.close()
    }
  }
} finally {
  await browser.close()
}
