import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'

mkdirSync('build/story', { recursive: true })
const server = await (await createServer()).listen()
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
try {
  const page = await browser.newPage({ viewport: { width: 1152, height: 648 } })
  const errors = []
  page.on('pageerror', (e) => {
    console.error(e)
    errors.push(e.message)
  })
  page.setDefaultTimeout(8000)
  const key = (k) => page.keyboard.press(k)
  const shot = async (name) => {
    await page.waitForTimeout(140)
    await page.screenshot({ path: 'build/story/' + name + '.png' })
  }
  const text = () => page.locator('.words').innerText()
  await page.goto(server.resolvedUrls.local[0])
  await page.getByText('New Journey').click()
  await page.locator('.letter button').first().click()
  await page.locator('.skip').click()
  await page.waitForSelector('.talk')
  await page.evaluate(async () => {
    window.w = game.scene.getScene('world')
    window.maps = (await import('/src/game/world/maps.ts')).maps
    window.cast = (await import('/src/game/people/cast.ts')).cast
    window.finds = (await import('/src/game/world/discoveries.ts')).discoveries
  })
  assert.equal(await page.locator('.talk strong').innerText(), 'Mira')
  assert.equal(await page.evaluate(()=>w.dialogue.conversation.ready),false)
  await page.keyboard.down('e')
  await page.keyboard.down('e')
  await page.keyboard.up('e')
  assert.match(await text(), /I tried/)
  await shot('arrival')
  await page.keyboard.down('d')
  for (const k of ['m', 'j']) await key(k)
  await page.waitForTimeout(150)
  await page.keyboard.up('d')
  assert.deepEqual(await page.evaluate(() => [...w.position, w.mode]), [368, 186, 'dialogue'])
  await key('Space')
  assert.equal(await page.locator('.talk strong').innerText(), 'You')
  await page.locator('.instant').click()
  await key('Enter')
  assert.match(await text(), /bakery/)
  await key('e')
  assert.match(await text(), /Rowan/)
  await key('e')
  await page.waitForSelector('.hud')
  assert.equal(await page.evaluate(() => w.state.get('met.mira')), true)
  for (const [dir, label] of [
    ['up', 'Station Waiting Room'],
    ['right', 'Talk to Mira'],
  ]) {
    await page.evaluate((dir) => {
      w.facing = dir
    }, dir)
    await page.locator('.hint').filter({ hasText: label }).waitFor()
  }
  await key('e')
  assert.match(await text(), /Keep going/)
  await key('Escape')
  const report = await page.evaluate(async () => {
    const { closest } = await import('/src/game/world/interactions.ts')
    const failures = [],
      seen = []
    const check = (ok, msg) => {
      if (!ok) failures.push(msg)
    }
    const atlas = w.textures.get('art')
    for (const id of Object.keys(cast))
      for (let i = 0; i < 2; i++) check(atlas.has('face-' + id + i), id + ' portrait')
    for (const [place, map] of Object.entries(maps)) {
      w.enter(place, map.focus)
      const { width, free } = w.area
      const queue = [map.focus],
        visited = new Set(),
        reachable = new Set()
      for (let j = 0; j < queue.length; j++) {
        const [x, y] = queue[j],
          k = y * width + x
        if (visited.has(k) || !free(x, y) || w.locals.some((l) => l.overlaps(x, y))) continue
        visited.add(k)
        for (const dir of ['up', 'down', 'left', 'right']) {
          const a = closest(w.actions, [x, y], 34, dir)
          if (a) reachable.add(a)
        }
        queue.push([x - 5, y], [x + 5, y], [x, y - 5], [x, y + 5])
      }
      for (const a of w.actions) check(reachable.has(a), place + ' unreachable ' + a.label)
      for (const l of w.locals) {
        const id = l.data.id
        check(free(...l.pos), id + ' blocked')
        for (const g of map.gates) check(!l.overlaps(...g.arrival), id + ' spawn overlap')
        for (const dir of ['up', 'down', 'left', 'right'])
          for (let i = 0; i < 6; i++) check(atlas.has(id + '-' + dir + i), id + ' frame')
        if (l.data.patrol) {
          for (let i = 0; i < 90; i++) {
            l.tick(i * 30, 30, free, [-10, -10], w.locals)
            check(free(...l.pos), id + ' collision')
          }
          check(Math.abs(l.pos[0] - l.data.spawn[0]) > 10, id + ' patrol')
        }
        l.action((p) => w.talk(p)).activate()
        check(w.mode === 'dialogue' && w.dialogue.conversation.page.speaker === id, id + ' first')
        let steps = 0
        while (w.dialogue && steps++ < 8) w.dialogue.key('E')
        check(w.state.has('met.' + id), id + ' completion')
        seen.push(id)
      }
      for (const d of finds.filter((f) => f.place === place)) {
        w.actions.find((a) => a.at === d.at).activate()
        check(w.dialogue.conversation.text === d.text, d.id)
        w.dialogue.key('ENTER')
        check(w.state.get('read.' + d.id), d.id + ' read')
      }
    }
    return { failures, seen, locations: w.journal.sections.Places.size, notes: w.journal.sections.Notes.size }
  })
  console.log(report)
  assert.deepEqual(report.failures, [])
  assert.equal(report.locations, 17)
  assert.equal(report.notes, 8)
  const talk = async (place, id, point) => {
    await page.evaluate(
      ([place, id, point]) => {
        w.enter(place, point)
        w.state.delete('met.' + id)
      },
      [place, id, point],
    )
    await page.locator('.hint').filter({ hasText: 'Talk to' }).waitFor()
    await key('e')
    await page.waitForSelector('.talk')
  }
  await talk('cafe', 'luna', [218, 143])
  await key('e')
  await shot('choices')
  await page.getByText('A story.', { exact: true }).click()
  assert.match(await text(), /galaxies/)
  await key('e')
  await talk('hydro', 'rowan', [330, 230])
  await key('e')
  await key('ArrowDown')
  await key('Enter')
  assert.match(await text(), /first week/)
  await key('e')
  await talk('cafe', 'luna', [218, 143])
  await key('e')
  await key('Enter')
  assert.match(await text(), /lentils/)
  await key('e')
  await talk('hydro', 'rowan', [330, 230])
  await key('e')
  await key('Enter')
  assert.match(await text(), /river keeps time/)
  await key('e')
  await talk('village', 'sol', [303, 235])
  const before = await page.evaluate(() => [...w.locals[0].pos])
  await page.waitForTimeout(1150)
  assert.deepEqual(await page.evaluate(() => w.locals[0].pos), before)
  await key('e')
  await page.waitForFunction((x) => w.locals[0].pos[0] !== x, before[0])
  await page.evaluate(() => w.enter('station', maps.station.focus))
  await page.keyboard.down('ArrowRight')
  await page.waitForTimeout(425)
  await page.keyboard.up('ArrowRight')
  assert.ok(await page.evaluate(() => w.position[0] === 383 || (w.position[0] > 381 && w.position[0] <= 383)))
  await page.evaluate(() => w.enter('station', maps.station.focus))
  await key('e')
  assert.match(await text(), /tin of rolls/)
  await key('Escape')
  await key('j')
  await shot('journal')
  await page.getByText('Notes', { exact: true }).click()
  await shot('notes')
  await key('j')
  await page.evaluate(() => w.enter('observatory', [246, 130]))
  await page.locator('.hint').filter({ hasText: 'Faded photograph' }).waitFor()
  await key('e')
  await shot('photograph')
  await key('Escape')
  await page.getByText('Pause · Esc').click()
  await page.getByText('Return to title').click()
  await page.getByText('New Journey').click()
  await page.check('.replace input')
  await page.locator('.letter button').first().click()
  await page.locator('.skip').click()
  await page.waitForSelector('.talk')
  assert.equal(await page.evaluate(() => w.journal.sections.People.size), 0)
  await page.setViewportSize({ width: 390, height: 844 })
  await shot('narrow')
  assert.ok(await page.evaluate(() => document.querySelector('.talk').getBoundingClientRect().width <= 390))
  await key('Escape')
  await key('m')
  await page.waitForSelector('.chart')
  await key('m')
  await page.waitForSelector('.hud')
  await page.setViewportSize({ width: 1120, height: 1060 })
  await page.evaluate(async () => {
    const { portrait } = await import('/src/ui/dialogue.ts')
    const sheet = document.createElement('section')
    sheet.style.cssText =
      'position:fixed;inset:0;background:#132536;color:#ffe4ac;display:grid;grid-template-columns:repeat(4,1fr);padding:20px;text-align:center;font:28px "Jersey 10"'
    document.body.append(sheet)
    for (const [id, [name]] of Object.entries(cast)) {
      const frame = document.createElement('div')
      const c = document.createElement('canvas')
      c.width = c.height = 56
      c.style.cssText =
        'display:block;margin:8px auto;width:200px;background:#38605c;border:3px solid #dd9954'
      portrait(w, c, id, ['mira', 'luna', 'finn', 'pip'].includes(id))
      frame.append(c, name)
      sheet.append(frame)
    }
  })
  await shot('portraits')
  assert.deepEqual(errors, [])
  console.log('Story passed')
} finally {
  await browser.close()
  await server.close()
}
