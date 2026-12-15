import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('build/journey', { recursive: true })
const server = await (await createServer()).listen()
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
const p = await browser.newPage({ viewport: { width: 1152, height: 720 } })
p.setDefaultTimeout(9000)
const errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.error(e)
})
const click = (s) => p.locator(s).click(),
  key = (k) => p.keyboard.press(k),
  wait = (s) => p.waitForSelector(s)
const shot = async (name) => {
  await p.waitForTimeout(220)
  if (await p.locator('.chassis').count()) {
    const size = p.viewportSize()
    await p.setViewportSize({ width: 1280, height: 1100 })
    await p.locator('.chassis').screenshot({ path: 'build/journey/' + name + '.png' })
    await p.setViewportSize(size)
    return
  }
  await p.screenshot({ path: 'build/journey/' + name + '.png', fullPage: true })
}
const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('frostpeak.journey')))
const cursor = async (i) => assert.equal((await saved()).cursor, i)
async function reload() {
  const data = await saved()
  await p.reload()
  await click('.resume')
  await wait('.hud')
  assert.deepEqual(await saved(), data)
}
// Read collision data to choose a path. Only keyboard events move the character.
function steer(label) {
  const w = game.scene.getScene('world')
  const a = w.actions.find((a) => a.label.includes(label))
  if (!a) throw Error(w.place + ' ' + label)
  if (w.target() === a) return ''
  const [sx, sy] = w.position
  const [tx, ty] = a.at
  const free = (x, y) => w.area.free(x, y) && !w.locals.some((l) => l.overlaps(x, y))
  const queue = [[sx, sy, '']],
    seen = new Set()
  for (const [x, y, first] of queue) {
    const k = Math.round(x) + Math.round(y) * 1000
    if (seen.has(k)) continue
    seen.add(k)
    if (Math.hypot(x - tx, y - ty) < 19 && first) return first
    const dirs = [
      [1, 0, 'd'],
      [-1, 0, 'a'],
      [0, 1, 's'],
      [0, -1, 'w'],
    ]
    dirs.sort(([a, b], [c, d]) => (c - a) * (tx - x) + (d - b) * (ty - y))
    for (const [dx, dy, dir] of dirs) {
      const u = x + dx * 6,
        v = y + dy * 6
      if (!seen.has(Math.round(u) + Math.round(v) * 1000) && free(u, v) && free(x + dx * 3, y + dy * 3))
        queue.push([u, v, first || dir])
    }
  }
  throw Error('No path ' + [sx, sy, tx, ty])
}
async function go(label) {
  await wait('.hud')
  console.log('Walking to', label)
  let held = ''
  await p.keyboard.down('Shift')
  for (let i = 0; i < 380; i++) {
    const d = await p.evaluate(steer, label)
    if (d !== held) {
      if (held) await p.keyboard.up(held)
      held = d
      if (d) await p.keyboard.down(d)
    }
    if (!d) {
      await p.keyboard.up('Shift')
      await p.waitForTimeout(65)
      if (await p.evaluate(steer, label)) {
        await p.keyboard.down('Shift')
        continue
      }
      await key('e')
      return
    }
    await p.waitForTimeout(34)
  }
  throw Error('Stuck ' + label)
}
async function walk(...labels) {
  for (const l of labels) await go(l)
}
const paced = process.argv.includes('--paced')
async function advance() {
  if (paced) {
    await p.waitForFunction(() => game.scene.getScene('world').dialogue?.conversation.ready)
    await p.waitForTimeout(650)
  }
  await key('e')
}
async function talk(label) {
  if (label) await go(label)
  await wait('.talk')
  for (let i = 0; i < 24 && (await p.locator('.talk').count()); i++) await advance()
}
const run = async (fields = {}) => {
  for (const [k, v] of Object.entries(fields)) await p.fill('[name=' + k + ']', String(v))
  await click('.run')
}
const mode = (m) => click('[data-mode=' + m + ']')
async function film(name, shots) {
  await wait('.film')
  for (const [index, label] of shots.entries()) {
    await p.waitForSelector('.film[data-shot="' + index + '"]', { timeout: 16000 })
    if (label) {
      await p.waitForTimeout(label === 'train' && name === 'Opening' ? 3400 : 820)
      await shot('Scene-' + name + '-' + label)
    }
  }
  await p.waitForSelector('.film', { state: 'detached', timeout: 16000 })
}
async function restore(name) {
  await shot(name)
  writeFileSync('build/journey/' + name + '.json', JSON.stringify(await saved()))
  await click('.ticket button')
  await film(name, ['power', ...(['I', 'III'].includes(name) ? ['lights'] : [])])
  await talk()
  await wait('.hud')
}
try {
  await p.goto(server.resolvedUrls.local[0])
  await wait('.title')
  assert.ok(await p.isDisabled('.resume'))
  const start = Date.now()
  await click('.title button:first-of-type')
  await p.fill('.letter input', 'River')
  await shot('Letter')
  await click('.letter button:first-of-type')
  await wait('.film')
  await film('Opening', ['letter', 'mountains', 'train', 'title'])
  assert.equal((await saved()).cursor, 0)
  assert.ok(
    await p.evaluate(async () => (await import('/src/audio/sound.ts')).sound.status.state === 'running'),
  )
  if (!paced) await click('.instant')
  else await p.waitForFunction(() => game.scene.getScene('world').dialogue.conversation.ready)
  assert.match(await p.innerText('.words'), /River/)
  await talk()
  await cursor(1)
  await p.evaluate(async () => {
    const { Journey, accepts } = await import('/src/story/progress.ts')
    const { calculate, validate } = await import('/src/instruments/model.ts')
    const j = new Journey('test')
    const input = validate('AC-01', 'AC', { volts: 230, hz: 50 })
    const result = calculate(game.scene.getScene('world').engine, 'AC-01', input)
    const m = { input, result, instrument: 'AC-01', source: 'world', success: true }
    if (j.submit(m, false) || j.cursor !== 0) throw Error('early sample')
    if (!accepts('supply', m)) throw Error('reference sample')
    for (const bad of [
      { source: 'free' },
      { instrument: 'RF-04' },
      { success: false },
      { result: { ...result, T: 20 } },
      { input: { ...input, mode: 'Single' } },
    ]) {
      if (accepts('supply', { ...m, ...bad })) throw Error('accepted ' + JSON.stringify(bad))
    }
  })
  await key('m')
  await shot('Map')
  await key('m')
  await go('Village')
  await shot('Before')
  await walk('Distribution', 'Hydroelectric')
  await talk('Rowan')
  await cursor(2)
  await reload()
  await go('Hydro Control')
  await go('AC-01')
  await run({ volts: 220, hz: 50 })
  await cursor(2)
  await run({ volts: 230.0001 })
  await cursor(3)
  await p.fill('[name=hz]', '30')
  assert.ok(await p.isHidden('.ticket button'))
  await run()
  assert.ok(await p.isHidden('.ticket button'))
  await run({ hz: 50, volts: 230 })
  await restore('I')
  await cursor(4)
  await shot('Generator')
  await walk('Exit', 'Distribution', 'Village', 'Mechanical')
  await talk('Elias')
  await reload()
  await go('CA-02')
  await run({ volts: 100, ohms: 30 })
  await cursor(5)
  await mode('RL')
  await run({ mH: 127.323954 })
  await restore('II')
  await cursor(7)
  await walk('Exit', 'Pine Forest')
  await talk('Finn')
  await walk('Hydroelectric', 'Distribution')
  await talk('Arthur')
  await walk('Grid Control', 'PG-03')
  await mode('Delta')
  await run({ volts: 400 })
  await cursor(9)
  await mode('Star')
  await run()
  await run()
  await cursor(10)
  await reload()
  await go('PG-03')
  await mode('Delta')
  await run({ volts: 400 })
  await cursor(11)
  assert.ok(await p.isHidden('.ticket button'))
  await mode('Star')
  await run()
  await restore('III')
  await cursor(12)
  await key('j')
  await shot('Journal')
  await key('j')
  await walk('Exit', 'Village', 'Pine Forest', 'Mirror Lake', 'Abandoned')
  await talk('Frostpeak')
  await cursor(12)
  await talk('Nora')
  await talk('Field notebook')
  await go('Underground')
  await talk('Evelyn')
  await go('RF-04')
  await run({ volts: 100 })
  await cursor(16)
  await reload()
  await go('RF-04')
  await run({ volts: 100, hz: 50 })
  await cursor(16)
  await run({ hz: 50.33 })
  await restore('IV')
  await cursor(18)
  writeFileSync('build/journey/trail.json', JSON.stringify(await saved()))
  await shot('Signal')
  await walk('Exit', 'Frostpeak', 'Observatory Control')
  await talk('Iris')
  await go('OS-05')
  await run({ volts: 230, amps: 5, degrees: 30 })
  await cursor(20)
  await reload()
  await go('OS-05')
  await mode('Three')
  await run({ volts: 230 })
  await shot('V')
  writeFileSync('build/journey/V.json', JSON.stringify(await saved()))
  await click('.ticket button')
  await film('V', ['record', 'portrait'])
  await wait('.talk')
  await advance()
  await advance()
  await advance()
  if (paced) await p.waitForFunction(() => game.scene.getScene('world').dialogue.conversation.ready)
  await shot('Archive')
  await talk()
  await cursor(22)
  await shot('Village')
  writeFileSync('build/journey/epilogue.json', JSON.stringify(await saved()))
  await talk('Sol')
  await film('Ending', ['aurora', 'lake', 'hydro', 'mill', 'train', 'village', 'Iris', 'title'])
  await wait('.ending')
  console.log('Elapsed seconds', (Date.now() - start) / 1000)
  await shot('Ending')
  await click('.ending summary')
  await shot('Credits')
  await click('.ending button')
  await cursor(23)
  await go('Railway')
  await go('Village')
  console.log('Through post-ending travel seconds', (Date.now() - start) / 1000)
  await shot('After')
  await reload()
  await key('Escape')
  await p.getByText('Return to title').click()
  await shot('Continue')
  const complete = await saved()
  writeFileSync('build/journey/finished.json', JSON.stringify(complete))
  assert.equal(complete.readings.length, 8)
  await click('.free-lab')
  await click('[data-id="AC-01"]')
  await run()
  await key('Escape')
  await key('Escape')
  await click('.title button:first-of-type')
  await click('.letter button:first-of-type')
  assert.ok(await p.isVisible('.replace input'))
  await click('.letter button[type=button]')
  assert.deepEqual(await saved(), complete)
  await click('.resume')
  await wait('.hud')
  assert.match(await p.innerText('.tracker'), /freely/)
  assert.equal(
    await p.evaluate(() => game.scene.getScene('world').journal.sections.Notes.has('archive')),
    true,
  )
  await p.reload()
  await click('.title button:first-of-type')
  await p.check('.replace input')
  await click('.letter button:first-of-type')
  await wait('.film')
  await cursor(0)
  assert.equal((await saved()).readings.length, 0)
  const corrupt = structuredClone(complete)
  corrupt.readings[0][1].result.Vm = 1
  for (const raw of [
    '{',
    'null',
    JSON.stringify(corrupt),
    JSON.stringify({ ...complete, version: 2 }),
    JSON.stringify({ ...complete, cursor: 999 }),
    JSON.stringify({ ...complete, readings: [] }),
  ]) {
    await p.evaluate((raw) => localStorage.setItem('frostpeak.journey', raw), raw)
    await p.reload()
    await wait('.title')
    assert.ok(await p.isDisabled('.resume'))
    assert.equal(await p.evaluate(() => localStorage.getItem('frostpeak.journey')), raw)
  }
  await p.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('denied', 'SecurityError')
      },
    }),
  )
  await p.reload()
  await click('.title button:first-of-type')
  await click('.letter button:first-of-type')
  await click('.skip')
  await talk()
  assert.match(await p.innerText('.tracker'), /Unsaved/)
  assert.deepEqual(errors, [])
  console.log('Journey passed')
} catch (e) {
  await shot('failure')
  console.log(
    await p.locator('#ui').innerText(),
    await p.evaluate(() => game.scene.getScene('world').position),
  )
  throw e
} finally {
  await browser.close()
  await server.close()
}
