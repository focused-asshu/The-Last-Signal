import { scenery } from './scenery'
import { maps, type Place, type Rect, type Prop } from './maps'
import { random, TILE } from './layout'

export function ground(scene: Phaser.Scene, id: Place, props: Prop[]) {
  const map = maps[id],
    n = random(335 + Object.keys(maps).indexOf(id))
  const canvas = document.createElement('canvas')
  const w = (canvas.width = map.inside ? 480 : 800),
    h = (canvas.height = map.inside ? 270 : 480)
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.imageSmoothingEnabled = false
  function box(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color
    c.fillRect(Math.floor(x), Math.floor(y), w, h)
  }
  function frame(key: string, x: number, y: number) {
    const f = scene.textures.getFrame('art', key)
    c.drawImage(
      f.source.image as HTMLImageElement,
      f.cutX,
      f.cutY,
      f.width,
      f.height,
      x,
      y,
      f.width,
      f.height,
    )
  }
  const ink = '#292736',
    wood = '#704039',
    light = '#d59a5e'
  function timber([x, y, w, h]: Rect, vertical = false) {
    box(x, y, w, h, ink)
    for (let i = 1; i < (vertical ? h : w) - 4; i += 6) {
      const col = ['#a66240', '#925137', '#b26a42'][n(3)]
      if (vertical) {
        box(x + 1, y + i, w - 2, 5, col)
        box(x + 1, y + i, w - 2, 1, light)
        box(x + 3, y + i + 2, 2, 1, ink)
        box(x + w - 5, y + i + 2, 2, 1, ink)
      } else {
        box(x + i, y + 1, 5, h - 2, col)
        box(x + i, y + 1, 1, h - 2, light)
        for (let j = 0; j < 5; j++) box(x + i + n(4), y + 1 + n(h - 6), 1, 5, wood)
      }
    }
  }
  if (map.inside) {
    box(0, 0, w, h, '#15172a')
    box(39, 14, 402, 237, ink)
    timber([46, 18, 388, 68])
    for (let y = 84; y < 244; y += 8) {
      for (let x = 0; x < 436; x += 54) {
        const a = x + (y % 16 === 4 ? 0 : 27)
        box(a, y, 53, 7, ['#995339', '#ad6642', '#b87246', '#98503b'][n(4)])
        box(a + 1, y, 52, 1, '#d88d5366')
        for (let j = 0; j < 5; j++) box(a + n(44), y + 2 + n(5), n(9), 1, '#542e3266')
      }
    }
    for (const x of [0, 441]) box(x, 82, 39, 170, '#15172a')
    for (const x of [39, 426]) timber([x, 16, 15, 229])
    for (const y of [16, 74]) {
      box(42, y, 396, 10, ink)
      box(44, y + 2, 392, 6, wood)
      box(44, y + 2, 392, 1, light)
    }
    for (const x of [44, 265]) timber([x, 236, 171, 12], true)
    for (let i = 0; i < 6; i++) box(214, 220 + i * 4, 52, 3, '#ae7047')
    const rug =
      id === 'observatory'
        ? '#33426a'
        : id === 'cafe'
          ? '#973f37'
          : id === 'workshop'
            ? '#384959'
            : id === 'cottage'
              ? '#994039'
              : '#206368'
    box(155, 131, 172, 69, ink)
    box(157, 133, 168, 65, rug)
    for (let i = 0; i < 3; i++) {
      c.strokeStyle = i === 1 ? wood : '#ecbb70'
      c.strokeRect(161.5 + i * 2, 137.5 + i * 2, 158 - 4 * i, 56 - 4 * i)
    }
    for (let x = 180; x < 315; x += 20)
      for (let i = -8; i <= 8; i++) {
        box(x + i, 165 + Math.abs(i), 2, 2, light)
        box(x + i, 165 - Math.abs(i), 2, 2, light)
      }
    if (id === 'turbine' || id === 'dispatch' || id === 'underground') {
      for (let x = 54; x < 426; x += 16) for (let y = 84; y < 229; y += 16) frame('stone' + n(8), x, y)
      for (const x of [137, 143, 366, 372]) {
        box(x, 90, 4, 99, ink)
        box(x, 90, 2, 99, x % 2 === 0 ? '#864443' : '#213854')
      }
      for (let x = 64; x < 415; x += 12) {
        box(x, 222, 12, 4, ink)
        box(x, 222, 6, 4, '#efbb56')
      }
    }
    if (id === 'workshop') {
      for (let x = 150; x < 340; x += 16) for (let y = 130; y < 210; y += 16) frame('stone' + n(8), x, y)
      for (let x = 151; x < 339; x += 8)
        for (const y of [130, 206]) {
          box(x, y, 8, 4, ink)
          box(x, y, 4, 4, '#efbb56')
        }
    }
    for (const [key, x, y] of props)
      if (key === 'window' || key === 'stove') {
        const glow = c.createRadialGradient(x, y, 2, x, y, 76)
        glow.addColorStop(0, '#ffbb4e90')
        glow.addColorStop(1, '#ff922000')
        c.fillStyle = glow
        c.fillRect(x - 76, y - 76, 152, 152)
      }
  } else {
    // Bake layers once on entry. The raster mask blends tile edges with seeded gravel.
    const tile = (key: string, x: number, y: number) => frame(key + n(8), x, y)
    const snowy = id === 'summit'
    for (let y = 0; y < h; y += TILE)
      for (let x = 0; x < w; x += TILE)
        tile(
          snowy ? 'frost' : Math.sin(x * 0.026 + y * 0.013) + Math.sin(y * 0.073) > 1 ? 'moss' : 'grass',
          x,
          y,
        )
    for (let i = 0; i < 370; i++) {
      const x = n(w),
        y = n(h),
        r = 10 + n(32)
      const color = snowy ? '#8daac628' : i % 2 ? '#315a4530' : '#bfd26a39'
      for (let j = -8; j <= 8; j++) {
        const u = Math.round(r * Math.sqrt(1 - (j * j) / 64))
        box(x - u + n(5), y + j, u * 2 + 1, 1, color)
      }
    }
    for (let i = 0; i < 130; i++) {
      const x = n(w),
        y = 97 + n(385)
      for (let j = 0; j < 18; j++) {
        const u = x + n(40),
          v = y + n(20)
        if ((i % 5 === 0 && id !== 'forest' && id !== 'village') || snowy) {
          box(u, v, 4 + n(10), 4, '#a5c6d2')
          box(u, v - 1, 5 + n(12), 4, '#e7f0e7')
        } else {
          box(u, v, 2, 4, '#50734b')
          box(u + 2, v - 1, 1, 4, '#586f42')
          if (!n(3)) box(u, v, 2, 2, ['#ffca5e', '#fff4c6', '#eb8058'][i % 3])
        }
      }
    }
    const mask = document.createElement('canvas')
    mask.width = w
    mask.height = h
    const brush = mask.getContext('2d')!
    brush.lineCap = brush.lineJoin = 'round'
    brush.lineWidth = id === 'village' ? 39 : 31
    for (const path of map.trails) {
      brush.beginPath()
      for (const [x, y] of path) brush.lineTo(x, y)
      brush.stroke()
    }
    const path = brush.getImageData(0, 0, w, h).data
    const surface = c.getImageData(0, 0, w, h)
    const palette = snowy
      ? [
          [162, 179, 192],
          [217, 222, 216],
          [176, 191, 198],
        ]
      : [
          [188, 142, 100],
          [237, 202, 140],
          [215, 173, 119],
        ]
    for (let y = 102; y < h; y++)
      for (let x = 4; x < w - 4; x++) {
        const i = (y * w + x) * 4 + 3
        if (!path[i] && !path[i - 12] && !path[i + 12] && !path[i + 3200] && !path[i - 3200]) continue
        if (!path[i + (n(7) - 3) * 4 + (n(5) - 2) * 3200]) continue
        const color = n(34)
        const rgb = palette[color < 2 ? 0 : color === 3 ? 1 : 2]
        const span = 1 + n(3)
        for (let j = 0; j < span; j++) surface.data.set(rgb, i - 3 + j * 4)
      }
    c.putImageData(surface, 0, 0)
    for (const [a, b, d, e] of map.paving ?? []) {
      for (let x = a; x < a + d; x += 16) for (let y = b; y < b + e; y += 16) tile('stone', x, y)
    }
    frame('peaks', 0, 0)
    if (id === 'summit' || id === 'lake') {
      const haze = c.createLinearGradient(0, 0, 0, 115)
      haze.addColorStop(0, id === 'summit' ? '#46326acf' : '#32589c88')
      haze.addColorStop(0.36, id === 'summit' ? '#ff918261' : '#ffcd9159')
      haze.addColorStop(0.8, '#ffcf9730')
      haze.addColorStop(1, '#fff6ae00')
      c.fillStyle = haze
      c.fillRect(0, 0, w, 116)
      for (let i = 0; i < 160; i++) box(n(800), n(36), 1, 1, '#ffffffaa')
    }
    for (let x = 0; x < w; x += 4) {
      box(x, 116 + n(5), 4, 5, snowy ? '#d2e4e2' : '#658755')
      if (snowy) box(x, 110 + n(6), 4, 7, '#f3f5ea')
    }
    if (map.water) {
      c.save()
      c.beginPath()
      for (const [x, y] of map.water) c.lineTo(x, y)
      c.closePath()
      c.lineJoin = 'round'
      for (const [width, color] of [
        [14, '#476655'],
        [9, '#a99169'],
        [5, '#ebd099'],
      ] as const) {
        c.lineWidth = width
        c.strokeStyle = color
        c.stroke()
      }
      c.clip()
      for (let y = 96; y < 480; y += 16) for (let x = 0; x < w; x += 16) tile('pond', x, y)
      if (id === 'lake') {
        c.save()
        c.translate(0, 219)
        c.scale(1, -1)
        c.globalAlpha = 0.38
        frame('peaks', 0, 0)
        c.restore()
      }
      const depth = c.createLinearGradient(0, 101, 0, 345)
      depth.addColorStop(0, '#b0d8d34d')
      depth.addColorStop(0.42, '#12415d72')
      depth.addColorStop(1, '#49c4b344')
      c.fillStyle = depth
      c.fillRect(0, 96, 800, 384)
      c.lineWidth = 10
      c.strokeStyle = '#85dad0'
      c.stroke()
      c.lineWidth = 4
      c.strokeStyle = '#dbeccf96'
      c.stroke()
      for (let i = 0; i < map.water.length; i++) {
        const [a, b] = map.water[i],
          [u, v] = map.water[(i + 1) % map.water.length]
        if (b < 102 && v < 102) continue
        for (let j = 0; j < 42; j++) {
          const f = n(100) / 100
          box(
            a + (u - a) * f + n(11) - 5,
            b + (v - b) * f + n(9) - 4,
            3 + n(9),
            1 + n(3),
            ['#b9ecd677', '#4d90847a', '#ffefd591'][n(3)],
          )
        }
      }
      if (id === 'hydro') {
        for (let x = 479; x < 590; x += 2) {
          box(x, 103, 2, n(49) + 34, ['#5eb0bf', '#84c7ce', '#c5e9dd'][n(3)])
          box(x, 164 + n(25), 3, n(6) + 1, '#e6f3de')
        }
      }
      for (let i = 0; i < 930; i++) box(n(w), 100 + n(380), n(18), 1, '#d5fff544')
      c.restore()
      for (const deck of map.decks ?? []) {
        const [x, y, d, e] = deck
        timber(deck, d < e)
        if (id !== 'lake') {
          for (const b of [y, y + e - 3]) {
            box(x, b - 6, d, 3, ink)
            box(x, b - 6, d, 1, light)
            for (let j = x; j < x + d; j += 19) {
              box(j, b - 10, 4, 12, wood)
              box(j, b - 11, 4, 2, '#e9b475')
            }
          }
        }
        for (const u of [x, x + d - 5])
          for (const v of [y, y + e - 5]) {
            box(u, v - 5, 6, 10, wood)
            box(u, v - 6, 6, 3, light)
          }
      }
    }
    if (id === 'station') {
      for (let x = 0; x < w; x += 10) {
        box(x, 240, 5, 33, ink)
        box(x + 1, 241, 3, 29, wood)
      }
      for (const y of [245, 264]) {
        box(0, y, w, 4, ink)
        box(0, y, w, 2, '#b2b6ae')
      }
      timber([108, 147, 450, 70])
      for (const y of [158, 198, 216]) {
        box(108, y, 450, 2, wood)
        box(108, y, 450, 1, light)
      }
      for (let x = 113; x < 551; x += 13) box(x, 205, 8, 2, '#ffcc62')
      timber([577, 229, 61, 54], true)
    }
    if (id === 'grid')
      for (const y of [83, 99]) {
        c.strokeStyle = ink
        c.beginPath()
        c.moveTo(490, y)
        c.quadraticCurveTo(534, y + 19, 578, y)
        c.quadraticCurveTo(622, y + 19, 666, y)
        c.stroke()
      }
  }
  scenery(c, id, props)
  for (const [key, x, y] of props) {
    const f = scene.textures.getFrame('art', key)
    const radius = key.startsWith('pine') ? f.width * 0.42 : f.width * 0.51
    if (f.height > 29) {
      for (let k = 0; k < 4; k++) {
        c.fillStyle = '#10143416'
        c.beginPath()
        c.ellipse(x + 7 + k * 2, y + 1, radius + 2 * k, 6 + k * 2, 0.04, 0, 7)
        c.fill()
      }
    }
    c.fillStyle = '#17243550'
    c.beginPath()
    c.ellipse(x + 4, y - 2, radius, Math.min(8, radius * 0.4), 0, 0, 7)
    c.fill()
  }
  return canvas
}
