// The last atlas pass operates within the original frames.
export function finishArt({ detail, box, line, board, dot, oval, ink, snow, ice, gold, wood, n }) {
  const slate = '#384863',
    brass = '#d78c47',
    wine = '#913841',
    teal = '#235660'
  function flowerbox(x, y) {
    board(x, y, 20, 5, wood, brass)
    for (let i = 0; i < 18; i++) {
      const h = n(6) + 1
      box(x + i, y - h, 2, h, '#416340')
      if (i % 3 === 0) box(x + i, y - h, 3, 2, i % 2 ? gold : '#ff8374')
    }
  }
  for (const key of ['home', 'station', 'cafe', 'mill', 'store', 'hall', 'lodge'])
    detail(key, (w, h) => {
      const m = w / 2,
        b = h - 47
      for (const x of [6, w - 11]) {
        board(x, b + 5, 5, 36, wood, brass)
        line(x + 2, b + 16, x + (x === 6 ? 14 : -10), b + 5, ink, 3)
        line(x + 2, b + 15, x + (x === 6 ? 14 : -10), b + 5, brass)
      }
      if (key === 'home' || key === 'lodge') {
        for (const x of [m - 30, m + 30]) {
          for (const a of [-16, 9]) board(x + a, b + 16, 7, 20, teal, ice)
          flowerbox(x - 10, b + 35)
        }
        line(w - 22, 20, w - 22, 6, ink, 2)
        line(w - 27, 10, w - 18, 10, ink)
      }
      if (key === 'cafe') {
        board(m - 11, b - 17, 22, 16, '#573542', gold)
        oval(m + 5, b - 9, 4, 3, snow)
        oval(m + 5, b - 9, 2, 2, '#573542')
        box(m - 6, b - 12, 11, 7, snow)
        box(m - 7, b - 5, 14, 1, gold)
        for (const d of [-3, 1]) line(m + d, b - 16, m + d + 1, b - 14, ice)
        for (const x of [m - 40, m + 20]) flowerbox(x, b + 35)
      }
      if (key === 'store') {
        for (let i = 0; i < 3; i++) {
          board(14 + i * 8, b + 32, 9, 11, wood, gold)
          oval(18 + i * 8, b + 31, 4, 2, [gold, wine, '#b9c765'][i])
        }
      }
      if (key === 'hall' || key === 'station') {
        for (const d of [-1, 1]) {
          const x = m + 47 * d
          board(x - 9, b - 18, 18, 16, slate, ice)
          for (let j = -10; j <= 10; j++) box(x + j, b - 25 + Math.floor(Math.abs(j) * 0.8), 1, 4, snow)
          for (let j = -5; j <= 5; j += 4) box(x + j, b - 14, 3, 8, gold)
          if (key === 'hall') {
            box(x + 12 * d, b + 3, 10, 27, ink)
            box(x + 12 * d + 1, b + 3, 8, 26, wine)
            line(x + 12 * d + 2, b + 14, x + 12 * d + 5, b + 18, gold)
            line(x + 12 * d + 5, b + 18, x + 12 * d + 7, b + 14, gold)
          }
        }
      }
      if (key === 'mill') {
        for (let x = w - 42; x < w - 16; x += 10) {
          board(x, 5, 9, 29, slate, ice)
          board(x - 1, 4, 11, 6, wood, snow)
        }
        for (let x = 10; x < 33; x += 6) box(x, b + 7, 4, 5, ink)
      }
    })
  detail('ruin', (w, h) => {
    line(82, 32, 110, 3, ink, 2)
    for (let j = 0; j < 4; j++) line(89 + j * 5, 23 - j * 5, 106 + j * 5, 31 - j * 5, slate, 2)
    for (let i = 0; i < 9; i++) {
      const x = 7 + n(135)
      for (let j = 0; j < 10; j++) {
        const y = 46 + j * 3
        box(x + Math.floor(3 * Math.sin(j)), y, 2, 4, '#433741')
        if (j < 6) oval(x + Math.floor(3 * Math.sin(j)), y, 3, 2, ['#35574b', '#779055', '#53683c'][n(3)])
      }
    }
    for (let j = 0; j < 26; j++) box(6 + n(137), h - 3 - n(7), 4, 3, '#466047')
    board(93, 74, 19, 11, teal, brass)
    for (let i = 0; i < 3; i++) box(97 + 4 * i, 80 - i * 2, 2, 2 + i * 2, ice)
  })
  detail('coil', () => {
    for (const x of [6, 18, 30, 42]) {
      box(x + 2, 1, 2, 12, '#9dbfc580')
      box(x + 1, 15, 5, 2, brass)
    }
    for (const x of [5, 10, 15, 35, 40, 45]) box(x, 23, 2, 17, '#c27843')
    board(18, 36, 18, 7, ink, slate)
  })
  detail('hydro', (w, h) => {
    for (let i = 0; i < 9; i++) board(54 + i * 11, 27, 10, 10, '#29465a', '#96c7cd')
    for (let i = 0; i < 4; i++) board(14, 60 + i * 8, 14, 6, ink, brass)
    board(72, 51, 35, 13, teal, ice)
    for (let i = 0; i < 30; i++) dot(75 + i, 57 + Math.round(2 * Math.sin(i * 0.6)), ice)
  })
  detail('control', () => {
    for (let x = 12; x < 92; x += 8) box(x, 17, 3, 3, brass)
    board(63, 2, 26, 10, ink, ice)
    for (let j = 0; j < 3; j++) box(67 + j * 7, 6, 4, 3, '#70aeaa')
  })
  detail('dome', (w, h) => {
    for (let i = 0; i < 18; i++) {
      box(8 + i * 8, 70, 6, 3, ink)
      box(9 + i * 8, 70, 4, 1, brass)
    }
    for (const x of [14, 133]) {
      board(x, 82, 6, 37, slate, ice)
      for (let j = 0; j < 5; j++) box(x, 85 + j * 7, 6, 2, brass)
    }
    for (let i = 0; i < 22; i++) box(10 + n(130), h - 4 - n(3), 6, 3, ice)
  })
  detail('coach', (w, h) => {
    for (let x = 6; x < w - 7; x += 9) {
      box(x, h - 10, 2, 2, brass)
      box(x, 3, 7, 2, ice)
    }
    for (const x of [19, w - 25]) {
      box(x, h - 9, 9, 3, ink)
      box(x + 1, h - 9, 6, 1, brass)
    }
  })
}
