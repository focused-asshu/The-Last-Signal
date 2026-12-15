export function props({ sprite, n, pick, box, line, oval, board, ink, ice, snow, wood, gold }) {
  const a = '#cc804a',
    b = '#a55d38',
    s = '#576377',
    p = '#82a1ac',
    r = '#ac3934'
  const plank = (x, y, w, h) => board(x, y, w, h, b, a)
  sprite('coach', 164, 58, () => {
    for (let x = 18; x < 160; x += 24) {
      oval(x, 50, 7, 7, ink)
      oval(x, 50, 4, 4, s)
      oval(x, 50, 2, 2, ink)
    }
    board(0, 16, 164, 34, s, ice)
    board(4, 6, 156, 40, '#8b2732', a)
    box(6, 12, 152, 19, '#f6c382')
    box(6, 32, 152, 2, gold)
    for (let x = 28; x < 139; x += 19) {
      board(x, 15, 16, 14, '#e79350', ink)
      box(x + 2, 18, 12, 8, gold)
      box(x + 2, 18, 3, 8, snow)
      box(x + 8, 16, 1, 12, wood)
      board(x, 36, 16, 7, r, a, wood)
    }
    for (const x of [8, 141]) {
      board(x, 12, 15, 33, r, a)
      board(x + 2, 15, 11, 14, '#42687b', ice)
      box(x + 2, 32, 3, 1, gold)
      board(x - 1, 44, 17, 5, s, ice)
    }
    board(2, 2, 160, 10, s, p)
    box(6, 2, 151, 3, ice)
    for (let x = 18; x < 150; x += 38) board(x, 0, 13, 4, s, ice)
  })
  sprite('bench', 36, 20, () => {
    for (const x of [3, 28]) board(x, 1, 4, 19, s, ice)
    for (const y of [0, 4, 10, 13]) plank(0, y, 36, 4)
  })
  for (const dir of ['sign', 'west', 'north', 'south'])
    sprite(dir, 26, 28, () => {
      plank(10, 0, 5, 28)
      plank(1, 2, 24, 10)
      plank(3, 13, 20, 7)
      if (dir === 'north' || dir === 'south') {
        const y = dir === 'north' ? 4 : 9,
          k = dir === 'north' ? 1 : -1
        line(13, 4, 13, 9, snow, 2)
        for (const i of [-1, 1]) line(13, y, 13 + i * 4, y + k * 3, snow, 2)
      } else {
        const x = dir === 'west' ? 5 : 20
        line(6, 6, 19, 6, snow)
        line(25 - x > 13 ? 9 : 16, 4, x, 6, snow)
        line(x === 5 ? 9 : 16, 9, x, 6, snow)
      }
      box(6, 15, 11, 2, gold)
    })
  sprite('tools', 58, 31, () => {
    board(0, 0, 58, 31, '#58343a', a)
    for (let j = 4; j < 56; j += 4) for (let y = 4; y < 29; y += 4) box(j, y, 1, 1, ink)
    for (let j = 7; j < 33; j += 8) {
      const y = 5 + n(6)
      oval(j, y, 3, 3, p)
      box(j - 1, y - 3, 3, 4, '#58343a')
      box(j - 1, y + 2, 3, 12, p)
      box(j, y + 2, 1, 12, ice)
      box(j, y + 11, 1, 2, ink)
    }
    for (const j of [39, 48]) {
      board(j, 6, 5, 18, b, a)
      board(j - 3, 4, 11, 6, s, ice)
    }
  })
  sprite('poster', 40, 30, () => {
    board(0, 0, 40, 30, wood, a)
    box(3, 3, 34, 24, '#79a6af')
    oval(29, 9, 4, 4, gold)
    for (let x = 3; x < 37; x++) {
      const y = 6 + Math.min(Math.abs(x - 14), Math.abs(x - 24) + 5)
      box(x, y, 1, 27 - y, s)
      box(x, y, 1, 3, snow)
      box(x, 21 + n(3), 1, 4, '#244947')
    }
  })
  sprite('plant', 24, 32, () => {
    board(5, 20, 14, 12, wood, a)
    board(3, 19, 18, 4, b, a)
    for (let i = 0; i < 14; i++) {
      const x = 4 + n(16),
        y = 4 + n(13)
      line(12, 19, x, y, '#245544')
      oval(x, y, 3, 3, '#325c49')
      oval(x - 1, y - 1, 2, 2, '#709350')
      if (!n(3)) box(x, y, 2, 2, gold)
    }
  })
  sprite('market', 57, 46, () => {
    for (const x of [2, 50]) plank(x, 6, 5, 40)
    plank(1, 30, 55, 13)
    for (let x = 5; x < 53; x += 4) oval(x, 29 - n(4), 3, 3, x < 23 ? r : x < 36 ? gold : '#80ae54')
    for (let x = 0; x < 56; x += 7) {
      box(x, 0, 7, 14, x % 2 ? '#e4673e' : snow)
      oval(x + 3, 14, 3, 3, x % 2 ? r : gold)
    }
  })
  sprite('signal', 24, 57, () => {
    board(9, 10, 6, 47, wood, a)
    board(2, 0, 20, 31, s, p)
    for (const y of [9, 21]) {
      oval(12, y, 6, 6, ink)
      oval(12, y, 4, 4, y === 9 ? '#ff5531' : '#315451')
      box(10, y - 2, 2, 2, y === 9 ? snow : p)
    }
    board(5, 51, 14, 6, s, p)
  })
  sprite('crate', 25, 24, () => {
    plank(0, 0, 25, 24)
    for (const y of [4, 9, 14, 19]) box(1, y, 23, 1, wood)
    for (const x of [2, 19]) board(x, 1, 4, 22, wood, a)
    line(4, 18, 17, 3, wood, 4)
    line(4, 18, 17, 3, a, 2)
  })
  sprite('buoy', 19, 27, () => {
    plank(7, 1, 6, 26)
    oval(9, 11, 9, 9, ink)
    oval(9, 11, 8, 8, r)
    box(7, 3, 5, 17, snow)
    box(1, 9, 17, 5, snow)
    oval(9, 11, 4, 4, wood)
  })
  sprite('cliff', 65, 40, () => {
    for (let x = 0; x < 65; x++) {
      const y = Math.floor(4 + Math.sin(x * 0.17) * 3 + Math.cos(x * 0.31) * 2)
      const k = x % 13
      box(x, y + 3, 1, 30 + n(3), ink)
      box(x, y + 2, 1, 26 + n(6), k === 0 ? ink : k < 4 ? '#61758a' : '#424d69')
      box(x, y, 1, 9 + n(11), k < 6 ? '#91a5b0' : '#637893')
      box(x, y, 1, 5 + n(4), ice)
      box(x, y, 1, 4, snow)
    }
  })
  sprite('bags', 28, 18, () => {
    for (const [x, y, c] of [
      [1, 3, wood],
      [12, 7, '#38625d'],
    ]) {
      board(x + 4, y - 3, 8, 6, ink, a)
      board(x, y, 15, 11, c, a)
      for (const j of [3, 11]) box(x + j, y, 1, 11, gold)
    }
  })
  sprite('fence', 48, 20, () => {
    for (const y of [3, 10]) plank(0, y, 48, 5)
    for (const x of [1, 24]) {
      plank(x, 1, 6, 19)
      box(x, 0, 6, 2, snow)
    }
  })
  sprite('wire', 48, 28, () => {
    for (let x = -24; x < 48; x += 6) {
      line(x, 4, x + 21, 25, s)
      line(x, 25, x + 21, 4, s)
    }
    for (const x of [0, 24]) board(x, 0, 4, 28, s, p)
    for (const y of [2, 24]) box(0, y, 48, 2, ink)
  })
  sprite('lamp', 18, 50, () => {
    board(7, 9, 5, 41, '#354151', p)
    board(5, 43, 9, 7, s, p)
    board(3, 5, 13, 13, gold, a)
    box(6, 7, 6, 9, snow)
    for (let i = 0; i < 6; i++) box(8 - i, 1 + i, 3 + i * 2, 1, ink)
    box(2, 6, 15, 2, a)
  })
  sprite('log', 45, 17, () => {
    plank(6, 1, 33, 15)
    oval(39, 8, 5, 7, wood)
    oval(6, 8, 6, 8, ink)
    oval(6, 8, 5, 7, a)
    oval(6, 8, 3, 4, wood)
    for (let j = 0; j < 15; j++) box(12 + n(23), 2 + n(13), 6, 1, wood)
    box(9, 1, 26, 2, ice)
  })
  sprite('pole', 58, 91, () => {
    for (const d of [-1, 1]) {
      line(28, 5, 28 + d * 13, 88, ink, 3)
      for (let j = 0; j < 5; j++) line(29 + d * j * 2, 13 + j * 15, 29 - d * (j + 1) * 2, 28 + j * 15, s, 2)
    }
    for (const y of [9, 26]) {
      board(0, y, 58, 5, s, p)
      for (const x of [3, 13, 40, 50])
        for (let i = 0; i < 4; i++) box(x, y - 8 + i * 2, 5, 2, i % 2 ? ink : ice)
    }
  })
  sprite('coil', 53, 48, () => {
    board(1, 14, 51, 34, s, p)
    for (let x = 4; x < 49; x += 5) board(x, 20, 5, 24, '#394455', p)
    for (let x = 6; x < 46; x += 12) for (let y = 0; y < 15; y += 3) board(x, y, 7, 4, '#30546b', ice)
    board(20, 23, 14, 12, gold, a)
    box(26, 25, 2, 5, ink)
    box(26, 31, 2, 2, ink)
  })
  sprite('pipe', 64, 27, () => {
    board(0, 4, 64, 20, s, p)
    box(0, 8, 64, 4, ice)
    for (const x of [4, 53]) board(x, 1, 7, 26, s, p)
  })
  sprite('hatch', 46, 25, () => {
    board(0, 0, 46, 25, s, p)
    for (let j = 0; j < 6; j++) board(4 + j * 6, 3, 7, 19, wood, a)
    board(17, 16, 12, 6, ink, gold)
  })
  sprite('shelf', 50, 45, () => {
    board(0, 0, 50, 45, '#462836', a)
    for (const y of [12, 25, 38]) {
      for (let x = 4; x < 46; x += 4) {
        const h = 6 + n(5)
        box(x, y - h, 3, h, pick([r, a, p, '#4e8475', s]))
        box(x, y - 3, 3, 1, gold)
      }
      plank(1, y, 48, 5)
    }
  })
  sprite('bed', 48, 62, () => {
    plank(0, 0, 48, 62)
    board(4, 6, 40, 51, ice, snow)
    for (const x of [6, 25]) board(x, 9, 17, 12, snow, ice)
    board(3, 22, 42, 34, '#a4393b', '#f16c47')
    for (let x = 7; x < 45; x += 9) box(x, 24, 2, 30, '#682b36')
    for (let y = 26; y < 55; y += 8) box(4, y, 40, 2, a)
    plank(0, 54, 48, 8)
  })
  sprite('desk', 80, 36, () => {
    plank(2, 11, 76, 25)
    for (let x = 5; x < 72; x += 18) {
      plank(x, 21, 17, 12)
      box(x + 7, 25, 4, 2, gold)
    }
    plank(0, 4, 80, 16)
    box(9, 7, 21, 10, snow)
    for (let y = 9; y < 16; y += 2) box(12, y, 12, 1, s)
    board(55, 1, 15, 13, '#2b5552', p)
    box(58, 4, 8, 5, gold)
    for (let j = 0; j < 3; j++) box(33 + j * 5, 6, 3, 9, pick([a, ice, r]))
  })
  sprite('stove', 43, 69, () => {
    board(15, 0, 13, 34, s, p)
    board(1, 25, 41, 44, s, p)
    board(6, 32, 31, 28, ink, wood)
    for (let x = 9; x < 33; x++) {
      box(x, 56, 1, -n(18) - 4, '#d84627')
      box(x, 56, 1, -n(11) - 2, gold)
    }
    for (let x = 9; x < 34; x += 5) box(x, 45, 2, 14, ink)
    board(0, 23, 43, 5, wood, a)
  })
}
