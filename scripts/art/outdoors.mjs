export function outdoors({ sprite, n, pick, box, dot, line, oval, ink, ice, snow }) {
  sprite('peaks', 800, 120, () => {
    for (let y = 0; y < 120; y++)
      box(
        0,
        y,
        800,
        1,
        ['#628fb4', '#76a8c5', '#91bdd2', '#afd4da', '#d6e2d8', '#f6e8cc'][Math.min(5, y >> 3)],
      )
    for (let k = 0; k < 85; k++) {
      const x = n(800),
        y = n(45)
      for (let j = 0; j < 5; j++) oval(x + n(36), y + n(4), 5 + n(24), 1 + n(3), '#fff6da88')
    }
    function ridge(heights, colors) {
      let jitter = 0
      for (let x = 0; x < 800; x++) {
        const f = (x / 800) * (heights.length - 1),
          i = Math.floor(f),
          s = heights[i + 1] - heights[i]
        jitter = 0.68 * jitter + n(4) - 1.5
        const y = Math.floor(heights[i] + s * (f - i) + jitter)
        for (let j = 0; j < 110 - y; j++) {
          const z = x + j * 0.65
          const folds = Math.sin(z * 0.2) + Math.sin(z * 0.075) * 1.2 + Math.sin((x - j) * 0.44) * 0.5
          const lit = folds - s * 0.043 > 0
          const white = j < 5 + (57 - y) * 0.56 + folds * 5 + n(5)
          dot(x, y + j, colors[white ? (lit ? 0 : 1) : lit ? 2 : 3])
        }
      }
    }
    ridge(
      [36, 14, 38, 24, 46, 27, 35, 16, 39, 25, 44, 18, 32, 8, 22, 37, 20, 43, 35, 21, 39, 16, 34],
      ['#fff4da', '#d5e3e4', '#a2bace', '#85a1c1'],
    )
    ridge(
      [40, 51, 23, 45, 35, 9, 26, 18, 40, 54, 32, 48, 30, 44, 24, 51, 36, 14, 35, 47, 26, 39],
      ['#fff8e5', '#b1cde1', '#7093b1', '#506c92'],
    )
    for (let layer = 0; layer < 3; layer++)
      for (let x = 0; x < 800; x++) {
        const y = 64 + layer * 17 + Math.sin(x * 0.024 + layer * 3) * 9 + Math.cos(x * 0.05) * 3
        const color = ['#7194a5', '#466f80', '#284f60'][layer]
        box(x, y, 1, 120 - y, color)
        if (!n(4))
          for (let j = 0; j < 7 + layer * 3; j++)
            box(x - j * 0.22, y - 6 - layer * 3 + j, 1 + j * 0.44, 1, color)
      }
    for (let y = 0; y < 8; y++) box(0, 69 + y * 3, 800, 3, '#f0eee522')
  })
  const palettes = {
    grass: ['#84995e', '#94aa68', '#6b8955', '#b3bb70'],
    moss: ['#658755', '#76985c', '#547955', '#94a960'],
    path: ['#c79c6b', '#d9b47c', '#af815d', '#f5ce8b'],
    frost: ['#d2e4e2', '#e9f0e8', '#bad3dc', '#fff9e6'],
    pond: ['#338899', '#4299a1', '#247389', '#83c7bc'],
    stone: ['#858485', '#a59e91', '#686a75', '#bcb4a0'],
  }
  for (const [key, p] of Object.entries(palettes))
    for (let i = 0; i < 8; i++)
      sprite(key + i, 16, 16, () => {
        box(0, 0, 16, 16, p[0])
        for (let j = 0; j < 13; j++)
          box(n(16), n(16), 1 + n(key === 'pond' ? 9 : 5), 1 + n(2), p[pick([1, 1, 2])])
        if (key === 'grass' || key === 'moss') {
          const x = n(12),
            y = n(12)
          for (let j = 0; j < 3; j++) line(x + j * 2, y + 3, x - 1 + j * 3, y + n(3), p[2])
          dot(x - 1, y, p[3])
        } else if (key === 'stone') {
          for (let y = 0; y < 16; y += 8) {
            box(0, y, 16, 1, p[2])
            box(y, y, 1, 8, p[2])
            box(y + 1, y + 1, 6, 1, p[3])
          }
        }
      })
  for (let i = 0; i < 9; i++) {
    const h = [84, 70, 96, 56, 78, 90, 64, 48, 102][i],
      w = 2 * Math.floor(h * 0.29)
    sprite('pine' + i, w, h, () => {
      let x = w / 2
      box(x - 4, h - 31, 8, 31, ink)
      box(x - 3, h - 26, 4, 25, '#794436')
      box(x - 3, h - 13, 2, 9, '#b47547')
      const p = [
        ['#18373c', '#1c5049', '#316956', '#548461', '#91aa68'],
        ['#1a3543', '#254e54', '#376763', '#528675', '#86a985'],
        ['#193542', '#234842', '#326349', '#5b8752', '#b0b85c'],
      ][i % 3]
      for (let tier = 5; tier >= 0; tier--) {
        x = Math.floor(w / 2 + Math.sin(i * 4 + tier * 0.65) * (5 - tier) * 0.8)
        const y = Math.floor(h * (tier * (i % 3 === 0 ? 0.105 : 0.115))),
          r = Math.floor(w * (0.115 + tier * (i % 3 === 1 ? 0.052 : 0.069) + 0.029 * Math.sin(i + tier * 3)))
        for (let j = 0; j < r * 3; j++) {
          const dx = pick([-1, 1]) * n(r)
          const end = y + Math.floor(h * 0.22) + Math.floor(Math.abs(dx) * 0.16) + n(6)
          const base = y + Math.floor((Math.abs(dx) * h * 0.17) / r)
          line(x, base, x + dx, end, p[0], 2)
          line(x, base - 2, x + dx, end - 2, p[1], 2)
        }
        for (let j = 0; j < r * 2; j++) {
          const dx = j - r,
            slope = Math.abs(dx) / r
          const k = y + Math.floor(h * 0.21 * slope) + n(4)
          const light = dx < 0 ? 1 : 0
          box(x + dx, k, 1, 3 + n(5), p[1 + light])
          box(x + dx, k - 1, 1, 2 + n(4), p[2 + light])
          if (n(3)) box(x + dx, k - 2, 1, 1 + n(3), p[3 + light])
          if (i >= 4 || (i === 1 && tier % 2 === 0)) {
            box(x + dx, k - 2, 1, 3 + n(4), ice)
            box(x + dx, k - 3, 1, 2 + n(3), dx < 2 ? snow : '#d9e9e6')
          }
        }
      }
    })
  }
  for (let i = 0; i < 4; i++)
    sprite('rock' + i, 30, 19, () => {
      for (let j = 0; j < 3; j++) {
        const x = 7 + j * 7,
          y = 12 + n(3),
          r = 5 + n(4)
        oval(x, y, r, 5, ink)
        oval(x, y - 3, r - 1, 5, '#51566a')
        oval(x - 2, y - 5, r - 3, 4, '#8c8b8a')
        oval(x - 3, y - 7, r - 4, 2, i > 1 ? snow : '#b2aea0')
      }
    })
  for (let i = 0; i < 4; i++)
    sprite('bush' + i, 32, 20, () => {
      for (let j = 0; j < 22; j++) {
        const x = 4 + n(24),
          y = 15 - n(5) - Math.floor((12 - Math.abs(x - 16)) * 0.5)
        oval(x, y, 4, 4, '#234644')
        oval(x, y - 2, 4, 3, '#436847')
        oval(x - 1, y - 4, 3, 2, i === 3 ? ice : '#759248')
        box(x - 2, y - 5, 2, 1, i === 3 ? snow : '#b4bb59')
        if (!n(3)) box(x + 1, y - 2, 2, 2, ['#ff8354', '#ffd669', '#e8e6c9', snow][i])
      }
    })
}
