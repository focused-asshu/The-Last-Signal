import { maps, type Place, type Prop } from './maps'
import { random, inside } from './layout'

// Permanent scenery lives in the ground texture, never in the solidity mask.
export function scenery(c: CanvasRenderingContext2D, id: Place, props: Prop[]) {
  const n = random(789 + Object.keys(maps).indexOf(id)),
    map = maps[id]
  const ink = '#222239',
    cream = '#ffe1a0',
    brass = '#cf884e',
    pine = '#1f524f',
    red = '#a54045'
  function box(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col
    c.fillRect(Math.floor(x), Math.floor(y), w, h)
  }
  function rim(x: number, y: number, w: number, h: number, col: string) {
    box(x, y, w, h, ink)
    box(x + 1, y + 1, w - 2, h - 2, col)
    box(x + 1, y + 1, w - 2, 1, brass)
  }
  function oval(x: number, y: number, w: number, h: number, col: string) {
    for (let j = -h; j <= h; j++) {
      const r = Math.round(w * Math.sqrt(1 - (j * j) / h / h))
      box(x - r, y + j, r * 2 + 1, 1, col)
    }
  }
  function pennants(a: number, b: number, y: number) {
    for (let x = a; x <= b; x++) {
      const k = x - a,
        h = y + 9 * Math.sin((k * Math.PI) / (b - a))
      box(x, h, 1, 1, ink)
      if (k % 12 < 9)
        box(
          x,
          h + 1,
          1,
          9 - 2 * Math.abs((k % 12) - 4),
          [cream, red, '#4ea5a1', brass][Math.floor(k / 12) % 4],
        )
    }
  }
  function blooms(x: number, y: number, w: number) {
    for (let i = 0; i < w; i++) {
      const u = x + n(w),
        v = y + n(7)
      box(u, v, 2, 4, '#325946')
      box(u + 1, v - 2, 2, 3, '#879948')
      if (i % 3 === 0) box(u, v - 3, 3, 3, [cream, '#ff7d60', '#fbc455'][n(3)])
    }
  }
  if (map.inside) {
    const cold = ['turbine', 'dispatch', 'underground', 'workshop'].includes(id)
    const walls: Partial<Record<Place, string>> = {
      waiting: '#763d36',
      store: '#35463d',
      cottage: '#814947',
      cafe: '#64293b',
      observatory: '#26274f',
      underground: '#123542',
      dispatch: '#254a5b',
      turbine: '#254749',
      workshop: '#583a36',
    }
    const wall = walls[id]!
    box(54, 26, 372, 48, wall + 'ab')
    for (let x = 56; x < 425; x += 46) {
      box(x, 26, 3, 48, '#1d1d3066')
      box(x + 3, 26, 1, 48, '#ffd39146')
    }
    if (cold) {
      for (let y = 90; y < 220; y += 32)
        for (let x = 57; x < 417; x += 40) {
          box(x, y, 39, 31, '#222a3b35')
          box(x + 2, y + 2, 2, 2, '#d9e8d15f')
        }
      for (const x of [68, 407]) {
        rim(x, 31, 6, 42, '#607182')
        for (let i = 0; i < 4; i++) box(x - 1, 36 + i * 9, 8, 2, brass)
      }
    }
    if (id === 'observatory' || id === 'underground') {
      // Inlaid brass polar survey, aligned with Evelyn's star chart.
      const cx = id === 'observatory' ? 239 : 246,
        cy = 165
      if (id === 'observatory') {
        for (let j = 0; j < 14; j++) box(147, 130 + j * 5, 186, 5, j % 2 ? '#594245' : '#63454b')
        oval(cx, cy, 80, 42, ink)
        oval(cx, cy, 78, 40, '#283457')
      } else box(54, 84, 372, 148, '#0e414867')
      for (const r of [18, 35, 53, 70])
        for (let i = 0; i < 400; i++) {
          const a = (i * Math.PI) / 200
          box(
            cx + Math.cos(a) * r,
            cy + Math.sin(a) * r * 0.5,
            1,
            1,
            id === 'observatory' ? '#f1be71' : '#9bded19a',
          )
        }
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8
        box(cx + Math.cos(a) * 61, cy + Math.sin(a) * 30, 3, 3, cream)
      }
      for (let i = 0; i < 45; i++) box(60 + n(352), 29 + n(42), 1, 1, cream)
      for (const x of id === 'observatory' ? [160, 312] : [178, 281]) {
        rim(x, 44, 17, 22, cream)
        box(x + 3, 47, 11, 12, '#395577')
        oval(x + 9, 51, 3, 3, brass)
        box(x + 5, 55, 8, 4, red)
        box(x + 5, 42, 7, 3, '#bca571')
      }
      if (id === 'underground') {
        for (const [x, y] of [
          [294, 134],
          [367, 209],
          [125, 151],
          [313, 207],
        ]) {
          rim(x, y, 15, 11, '#d7ba86')
          for (let i = 0; i < 3; i++) box(x + 3, y + 3 + i * 2, 5 + n(6), 1, '#79554a')
        }
        for (let x = 54; x < 99; x += 3) box(x, 26, 3, n(32), '#23453a')
      }
    }
    if (id === 'dispatch' || id === 'turbine') {
      const dispatch = id === 'dispatch'
      for (let i = 0; i < 3; i++) {
        const y = 151 + i * 7
        box(60, y, 360, 5, ink)
        box(61, y + 1, 358, 3, dispatch ? [red, '#d9ac54', '#5686a3'][i] : '#487a84')
        for (let x = 68; x < 416; x += 42) box(x, y, 3, 5, '#adb3a5')
      }
      if (dispatch)
        for (const x of [94, 240, 347]) {
          rim(x, 147, 22, 28, '#314052')
          for (let j = 0; j < 3; j++) box(x + 4, 152 + j * 7, 14, 2, cream)
        }
      else for (const x of [84, 354]) for (let i = 0; i < 9; i++) rim(x + 4 * i, 194, 4, 17, '#444c5a')
    }
    if (id === 'workshop') {
      for (const [x, y] of [
        [70, 207],
        [259, 123],
        [323, 139],
        [353, 172],
      ]) {
        oval(x, y, 16, 6, '#311d2566')
        oval(x, y, 11, 4, '#211d2c66')
      }
      for (let i = 0; i < 6; i++) {
        rim(100 + i * 8, 43, 7, 27 - i * 3, '#657887')
        box(102 + i * 8, 48, 2, 9, brass)
      }
    }
    if (id === 'cafe') {
      for (let x = 55; x < 424; x += 13)
        for (let y = 85; y < 229; y += 12) {
          if (x > 145 && x < 330 && y >= 121 && y < 205) continue
          box(x, y, 12, 11, (x + (y / 12) * 13) % 2 < 1 ? '#a95642' : '#c58958')
          box(x, y, 11, 1, '#ffd89866')
        }
      pennants(57, 422, 28)
      for (let x = 165; x < 318; x += 6) for (const y of [129, 200]) box(x, y, 3, 3, cream)
    }
    if (id === 'waiting' || id === 'store') {
      const store = id === 'store'
      for (let j = 0; j < 3; j++) {
        const x = store ? 245 + j * 51 : 66 + j * 50
        rim(x, 36, 41, 28, store ? pine : '#233550')
        for (let i = 0; i < 5; i++) box(x + 5, 42 + i * 4, 14 + n(18), 1, cream)
      }
      if (!store) for (let i = 0; i < 22; i++) box(70 + i * 16, 217, 9, 2, cream)
      else
        for (let x = 272; x < 392; x += 27) {
          rim(x, 212, 24, 13, brass)
          for (let i = 0; i < 14; i++)
            oval(x + 4 + n(15), 212 + n(6), 3, 2, [red, '#799647', '#e3ac45'][n(3)])
        }
    }
    if (id === 'cottage') {
      for (const x of [86, 123, 213, 250]) {
        box(x, 31, 11, 41, red)
        box(x + 2, 33, 3, 36, '#e37a57')
        box(x, 55, 11, 3, cream)
      }
      for (let x = 166; x < 320; x += 12) for (const y of [141, 186]) box(x, y, 6, 2, cream)
    }
    for (const x of (
      { cafe: [113, 333], underground: [115, 362], observatory: [150, 325], workshop: [85, 365] } as Partial<
        Record<Place, number[]>
      >
    )[id] ?? [151, 326]) {
      box(x, 25, 2, 18, ink)
      oval(x, 46, 5, 5, cream)
      for (let j = 0; j < 7; j++) box(x - j, 38 + j, 2 * j + 2, 1, j === 6 ? cream : brass)
    }
  } else {
    for (const [key, x, y] of props) {
      if (key.startsWith('pine') || key === 'log' || key === 'rock1') {
        oval(x, y, 16, 5, '#16433952')
        for (let j = 0; j < 11; j++) {
          const u = x + n(32) - 16,
            v = y + n(9) - 3
          box(u, v, 3, 3, id === 'summit' ? '#b4ccdd' : '#395d4788')
          box(u + 1, v - 2, 2, 3, id === 'summit' ? '#faf7ed' : '#99a852')
        }
      }
    }
    if (id === 'station') {
      for (let x = 0; x < 800; x += 7) {
        const y = 277 + n(6)
        oval(x, y, 6 + n(14), 3 + n(5), '#afc6d7')
        oval(x, y - 3, 7 + n(14), 3 + n(4), '#edf2e7')
      }
      for (let x = 118; x < 550; x += 44) {
        rim(x, 218, 32, 6, '#5a4850')
        box(x + 2, 220, 25, 1, brass)
      }
      for (const x of [166, 551]) {
        rim(x, 101, 5, 57, '#546076')
        rim(x - 15, 105, 35, 5, '#527580')
      }
      pennants(167, 281, 112)
      pennants(457, 552, 112)
    }
    if (id === 'village') {
      for (const [x, y, w] of [
        [110, 178, 47],
        [196, 174, 42],
        [281, 184, 42],
        [386, 182, 36],
        [479, 172, 54],
        [567, 169, 47],
        [126, 373, 31],
        [488, 381, 29],
      ]) {
        rim(x, y, w, 7, '#854631')
        blooms(x, y - 3, w)
      }
      pennants(231, 296, 132)
      pennants(417, 487, 132)
      for (let i = 0; i < 18; i++) oval(278 + n(190), 267 + n(12), 6, 2, '#47623a55')
    }
    if (id === 'grid' || id === 'hydro') {
      for (const [x, y, w] of map.paving ?? []) {
        for (let i = 0; i < w; i += 12) box(x + i, y + 5, 8, 2, '#ffce72aa')
        for (let i = 0; i < w - 24; i += 42) {
          rim(x + i + 7, y + 51, 24, 8, '#424753')
          for (let j = 0; j < 7; j++) box(x + i + 9 + j * 3, y + 53, 1, 4, ink)
        }
      }
      if (id === 'grid')
        for (const x of [215, 456, 485]) {
          box(x, 201, 4, 123, ink)
          box(x + 1, 201, 2, 123, brass)
        }
    }
    if (id === 'research' || id === 'forest') {
      for (let i = 0; i < 70; i++) {
        const x = 104 + n(575),
          y = 130 + n(274)
        if ((map.water && inside(map.water, x, y)) || c.getImageData(x, y, 1, 1).data[0] > 160) continue
        blooms(x, y, 5 + n(13))
      }
      if (id === 'research') for (let i = 0; i < 24; i++) oval(263 + n(258), 178 + n(23), 12, 6, '#263e3a75')
    }
    if (id === 'lake') {
      for (const x of [338, 408]) {
        rim(x, 189, 12, 18, red)
        box(x, 193, 12, 2, cream)
        box(x, 200, 12, 2, cream)
      }
      for (let i = 0; i < 46; i++) {
        const x = 192 + n(394),
          y = 285 + n(47)
        if (inside(map.water!, x, y) && Math.abs(x - 377) > 30) {
          oval(x, y, 5, 2, '#366e62')
          oval(x, y - 1, 4, 1, '#81a467')
          if (i % 4 === 0) box(x, y - 2, 3, 2, cream)
        }
      }
    }
    if (id === 'summit') {
      for (let i = 0; i < 85; i++) oval(n(800), 123 + n(320), 4 + n(12), 1, '#ffffff88')
      for (let i = 0; i < 9; i++) {
        box(608 + 18 * i, 158, 3, 16, ink)
        box(608 + 18 * i, 156, 4, 3, cream)
      }
      pennants(609, 753, 159)
    }
  }
}
