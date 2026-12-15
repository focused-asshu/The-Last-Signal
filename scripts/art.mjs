import { finishArt } from './art/detail.mjs'
import { people } from './art/people.mjs'
import { rooms } from './art/rooms.mjs'
// Generate the pixel atlas offline using a browser canvas.
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { outdoors } from './art/outdoors.mjs'
import { buildings } from './art/buildings.mjs'
import { props } from './art/props.mjs'
import { engineer } from './art/engineer.mjs'

function studio() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 2048
  const ctx = canvas.getContext('2d')
  let seed = 3579
  const n = (m) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * m)
  const pick = (a) => a[n(a.length)]
  function box(x, y, w, h, c) {
    ctx.fillStyle = c
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h))
  }
  const dot = (x, y, c) => box(x, y, 1, 1, c)
  function line(x, y, u, v, c, s = 1) {
    const len = Math.max(Math.abs(u - x), Math.abs(v - y), 1)
    for (let i = 0; i <= len; i++) box(x + ((u - x) * i) / len, y + ((v - y) * i) / len, s, s, c)
  }
  function oval(x, y, w, h, c) {
    for (let j = -h; j <= h; j++) {
      const r = Math.round(w * Math.sqrt(1 - (j * j) / (h * h)))
      box(x - r, y + j, r * 2 + 1, 1, c)
    }
  }
  const ink = '#202839',
    ice = '#bddbe1',
    snow = '#fff6df',
    wood = '#804438',
    gold = '#ffca69'
  function board(x, y, w, h, c, shine, edge = ink) {
    box(x, y, w, h, edge)
    box(x + 1, y + 1, w - 2, h - 2, c)
    box(x + 1, y + 1, w - 2, 1, shine)
    box(x + 1, y + 1, 1, h - 2, shine)
  }
  let left = 0,
    top = 0,
    row = 0
  const frames = {}
  function sprite(name, w, h, paint) {
    if (left + w > 1024) {
      top += row + 2
      left = 0
      row = 0
    }
    if (top + h > canvas.height || frames[name]) throw Error(name)
    frames[name] = {
      frame: { x: left, y: top, w, h },
      rotated: false,
      trimmed: false,
      sourceSize: { w, h },
      spriteSourceSize: { x: 0, y: 0, w, h },
    }
    ctx.save()
    ctx.translate(left, top)
    ctx.beginPath()
    ctx.rect(0, 0, w, h)
    ctx.clip()
    paint()
    ctx.restore()
    left += w + 2
    row = Math.max(row, h)
  }
  // Touch up in local pixel coordinates without changing frame bounds or collision masks.
  function detail(name, paint) {
    const { x, y, w, h } = frames[name].frame
    ctx.save()
    ctx.translate(x, y)
    ctx.beginPath()
    ctx.rect(0, 0, w, h)
    ctx.clip()
    paint(w, h)
    ctx.restore()
  }
  function finish() {
    const out = document.createElement('canvas')
    out.width = 1024
    out.height = top + row
    out.getContext('2d').drawImage(canvas, 0, 0)
    return {
      atlas: { frames, meta: { size: { w: 1024, h: out.height } } },
      png: out.toDataURL().split(',')[1],
    }
  }
  return { detail, sprite, finish, ctx, n, pick, box, dot, line, oval, board, ink, ice, snow, wood, gold }
}

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
try {
  const page = await browser.newPage()
  await page.evaluate(`window.art=(${studio})()`)
  for (const paint of [outdoors, buildings, props, engineer, people, rooms, finishArt])
    await page.evaluate(`(${paint})(art)`)
  const { atlas, png } = await page.evaluate(() => art.finish())
  mkdirSync('public/art', { recursive: true })
  writeFileSync('public/art/valley.png', Buffer.from(png, 'base64'))
  writeFileSync('public/art/valley.json', JSON.stringify(atlas))
  console.log(Object.keys(atlas.frames).length, 'frames', atlas.meta.size)
} finally {
  await browser.close()
}
