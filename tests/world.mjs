import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'

mkdirSync('build/screens', { recursive: true })
const server = await (await createServer()).listen()
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  page.setDefaultTimeout(10000)
  await page.goto(server.resolvedUrls.local[0])
  await page.getByText('New Journey').click()
  await page.locator('.letter button').first().click()
  await page.locator('.skip').click()
  await page.waitForSelector('.talk')
  await page.keyboard.press('Escape')
  await page.getByText('Pause · Esc').waitFor()
  const setup = await page.evaluate(async () => {
    const { maps } = await import('/src/game/world/maps.ts')
    window.maps = maps
    window.world = window.game.scene.getScene('world')
    return [world.place, ...world.position]
  })
  assert.deepEqual(setup, ['station', 368, 186])
  const shot = async (name) => {
    await page.waitForTimeout(155)
    await page.screenshot({ path: 'build/screens/' + name + '.png' })
  }
  await shot('station')
  await page.keyboard.press('m')
  await page.waitForSelector('.chart')
  await shot('map')
  await page.keyboard.press('Escape')
  await page.waitForSelector('.hud')
  for (const id of await page.evaluate(() => Object.keys(maps))) {
    if (id === 'station') continue
    await page.evaluate((id) => world.enter(id, maps[id].focus), id)
    await shot(id)
  }
  console.log('Screenshots captured')
  const result = await page.evaluate(async () => {
    const { move } = await import('/src/game/world/layout.ts')
    const { closest } = await import('/src/game/world/interactions.ts')
    const failures = []
    const durations = []
    const check = (ok, msg) => {
      if (!ok) failures.push(msg)
    }
    // Isolate map geometry from the story lock. Journey tests both sides of the real gate.
    world.journey.restored = (id) => id === 'receiver'
    let trips = 0
    for (const [id, m] of Object.entries(maps)) {
      world.enter(id, m.focus)
      const { width, height, free } = world.area
      // Flood from the review point to each arrival and interaction radius on a 4px grid.
      const seen = new Set(),
        queue = [m.focus]
      for (let i = 0; i < queue.length; i++) {
        const [x, y] = queue[i],
          key = y * width + x
        if (seen.has(key) || !free(x, y)) continue
        seen.add(key)
        for (const [a, b] of [
          [4, 0],
          [0, 4],
          [-4, 0],
          [0, -4],
        ])
          queue.push([x + a, y + b])
      }
      function reachable([x, y], radius) {
        for (const key of seen)
          if (Math.hypot((key % width) - x, Math.floor(key / width) - y) < radius) return true
        return false
      }
      for (const g of m.gates) {
        check(free(...g.arrival) && reachable(g.arrival, 6), id + ' arrival ' + g.to)
        check(reachable(g.at, 30), id + ' access ' + g.to)
        world.position = g.arrival
        const distance = g.kind === 'trail' ? 24 : 19
        const d = Math.hypot(g.at[0] - g.arrival[0], g.at[1] - g.arrival[1])
        world.position = move(g.arrival, g.at[0] - g.arrival[0], g.at[1] - g.arrival[1], d - distance, free)
        const action = closest(world.actions, world.position)
        check(action?.at === g.at, id + ' prompt ' + g.to)
        const start = performance.now()
        action.activate()
        durations.push(performance.now() - start)
        check(world.place === g.to && world.area.free(...world.position), 'enter ' + g.to)
        world.actions.find((a) => a.at === maps[g.to].gates.find((r) => r.to === id).at).activate()
        check(world.place === id, 'return ' + id)
        trips += 2
      }
      check(!free(0, 0) && !free(width, height), 'bounds ' + id)
      if (id === 'forest') {
        for (const y of [224, 384]) check(move([337, y], 1, 0, 158, free)[0] === 495, 'bridge ' + y)
        check(!free(404, 176) && !free(471, 245), 'stream / rock')
        const tree = world.area.props.find(
          ([k, x, y]) => k.startsWith('pine') && x > 50 && x < 750 && y > 145 && y < 400,
        )
        check(!free(tree[1], tree[2] - 3), 'pine')
      }
      if (id === 'summit') check(!free(278, 126), 'cliff')
      if (id === 'hydro') check(move([444, 238], 1, 0, 190, free)[0] === 634, 'hydro bridge')
      for (const [name, point] of Object.entries(m.anchors))
        check(free(...point) && reachable(point, 6), id + ' ' + name)
      if (id === 'lake') check(!free(277, 215) && free(376, 255), 'lake')
      if (id === 'station') check(move([368, 190], 0, -1, 70, free)[1] === 171, 'building')
      if (id === 'grid') check(!free(235, 324) && !free(475, 200), 'transformer / fence')
    }
    for (const [a, b] of [
      [1, 0],
      [0, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const [x, y] = move([0, 0], a, b, 86, () => true)
      check(Math.abs(Math.hypot(x, y) - 86) < 1e-8, 'speed')
    }
    world.enter('station', maps.station.focus)
    durations.sort((a, b) => a - b)
    const mid = durations.length / 2
    return {
      trips,
      failures,
      medianMs: (durations[Math.floor(mid)] + durations[Math.ceil(mid) - 1]) / 2,
      maxMs: durations.at(-1),
    }
  })
  console.log(result)
  assert.deepEqual(result.failures, [])
  for (const [key, dir] of [
    ['a', 'left'],
    ['ArrowRight', 'right'],
    ['s', 'down'],
    ['ArrowUp', 'up'],
  ]) {
    await page.evaluate(() => {
      world.position = [421, 192]
    })
    await page.keyboard.down(key)
    await page.waitForFunction(
      (dir) => world.player.frame.name.startsWith(dir) && Number(world.player.frame.name.at(-1)) >= 2,
      dir,
    )
    await page.keyboard.up(key)
    await page.waitForFunction(() => Number(world.player.frame.name.at(-1)) < 2)
    const [x, y] = await page.evaluate(() => world.position)
    assert.ok({ a: x < 421, ArrowRight: x > 421, s: y > 192, ArrowUp: y < 192 }[key])
  }
  await page.keyboard.down('Shift')
  await page.keyboard.down('d')
  await page.waitForFunction(() => Number(world.player.frame.name.at(-1)) >= 6)
  await page.waitForFunction(() => world.cameras.main.scrollX > 190)
  await page.keyboard.up('d')
  await page.keyboard.up('Shift')
  await page.keyboard.press('Escape')
  await page.waitForSelector('.pause')
  const paused = await page.evaluate(() => world.position)
  await page.keyboard.down('a')
  await page.waitForTimeout(150)
  await page.keyboard.up('a')
  assert.deepEqual(await page.evaluate(() => world.position), paused)
  await page.getByText('Resume').click()
  await page.evaluate(() => {
    world.enter('station', [368, 184])
    world.facing = 'up'
  })
  await page.keyboard.press('e')
  await page.waitForFunction(() => world.place === 'waiting')
  await page.keyboard.press('e')
  await page.waitForFunction(() => world.place === 'station')
  await page.evaluate(() => world.enter('station', [753, 242]))
  await page.waitForTimeout(200)
  assert.equal(await page.evaluate(() => world.cameras.main.scrollX), 320)
  await page.setViewportSize({ width: 375, height: 670 })
  await page.waitForFunction(() => document.querySelector('canvas').clientWidth <= 375)
  assert.deepEqual(errors, [])
  console.log('World passed')
} finally {
  await browser.close()
  await server.close()
}
