export function buildings({ sprite, n, pick, box, dot, line, oval, board, ink, ice, snow, wood, gold, ctx }) {
  const amber = '#d17a42',
    cream = '#ffdf9b',
    slate = '#465571'
  function window(x, y, w = 16, h = 19, lit = true) {
    board(x - 2, y - 2, w + 4, h + 5, wood, '#e4a364')
    board(x, y, w, h, lit ? gold : '#374455', lit ? cream : slate)
    box(x + 1, y + 1, w - 2, 4, lit ? '#ef9242' : '#253143')
    for (let i = 2; i < w - 2; i += 4) box(x + i, y + 5, 2, h - 7, lit ? cream : '#445367')
    box(x + w / 2 - 1, y, 2, h, wood)
    box(x, y + 6, w, 2, wood)
    board(x - 4, y + h, w + 8, 4, wood, cream)
  }
  function door(x, h) {
    board(x - 13, h - 35, 26, 35, wood, amber)
    board(x - 10, h - 32, 20, 31, '#583038', '#ae5636')
    for (let i = -8; i < 9; i += 4) box(x + i, h - 30, 2, 26, '#834233')
    board(x - 7, h - 29, 14, 12, gold, cream)
    box(x - 1, h - 29, 2, 12, wood)
    box(x - 7, h - 24, 14, 1, wood)
    box(x + 5, h - 13, 2, 3, gold)
    board(x - 15, h - 4, 30, 4, '#81645b', '#d4b689')
  }
  function clock(x, y, r) {
    oval(x, y, r + 2, r + 2, ink)
    oval(x, y, r + 1, r + 1, amber)
    oval(x, y, r, r, cream)
    for (let j = 0; j < 12; j++)
      dot(x + Math.cos(j * 0.524) * (r - 1), y + Math.sin(j * 0.524) * (r - 1), wood)
    line(x, y, x - 3, y - 2, ink)
    line(x, y, x + 2, y - 5, ink)
  }
  const red = ['#6d3440', '#aa453c', '#cc6042', '#eb8454']
  const blue = ['#31354d', '#404768', '#566483', '#8090a6']
  const green = ['#204048', '#28605d', '#398477', '#62a488']
  for (const [name, w, h, p] of [
    ['station', 182, 112, red],
    ['home', 106, 97, green],
    ['cafe', 128, 93, red],
    ['store', 118, 86, green],
    ['hall', 152, 116, blue],
    ['lodge', 98, 88, blue],
    ['mill', 136, 100, blue],
  ])
    sprite(name, w, h, () => {
      const m = w / 2,
        b = h - 47,
        top = 18
      board(7, b - 3, w - 14, 50, wood, ink)
      for (let y = b; y < h - 8; y += 5) {
        box(9, y, w - 18, 4, name === 'cafe' ? '#e2ae74' : pick(['#a65a3b', '#b16a42', '#995136']))
        box(10, y, w - 20, 1, '#d88b50')
        for (let j = 0; j < 10; j++) box(10 + n(w - 26), y + 1 + n(3), n(6), 1, '#5b30394d')
      }
      for (let j = 0; j < 2; j++)
        for (let x = 9; x < w - 16; x += 9)
          box(x + j * 3, h - 8 + j * 4, 8, 3, pick(['#75676a', '#655a62', '#9e8776']))
      for (const x of [7, m - 17, m + 13, w - 12]) board(x, b, 5, 45, '#633536', '#c97547')
      box(8, b, w - 16, 9, '#351e3899')
      for (const d of [-1, 1]) {
        window(m + d * (w > 140 ? 39 : 30) - 8, b + 17)
        if (w > 140) window(m + d * (w / 2 - 22) - 6, b + 17, 12)
      }
      door(m, h)
      for (let y = top; y <= b; y++) {
        const a = Math.floor(1 + (11 * (b - y)) / (b - top))
        box(a, y, w - a * 2, 1, ink)
        box(a + 2, y, w - a * 2 - 4, 1, p[1])
        for (let x = a + 2; x < w - a - 4; x++) {
          const k = (x + Math.floor(y / 5) * 4) % 8
          dot(x, y, p[y % 5 === 0 ? 0 : k === 0 ? 1 : y % 5 === 1 ? 3 : n(5) ? 2 : 1])
        }
      }
      board(1, b, w - 2, 6, '#57333a', amber)
      for (let x = 3; x < w - 5; x++) {
        const depth = 2 + n(3) + Math.max(0, 4 * Math.sin(x * 0.19))
        box(x, b - depth, 1, depth + 1, ice)
        box(x, b - depth - 1, 1, depth - 1, snow)
      }
      board(10, top - 4, w - 20, 6, p[1], snow)
      board(20, 3, 13, 29, '#874438', '#cf8056')
      for (let y = 6; y < 31; y += 5) {
        box(21, y, 11, 1, '#5b3538')
        box(24 + (y % 2) * 4, y, 1, 5, '#5b3538')
      }
      board(18, 1, 17, 6, slate, snow)
      const g = name === 'station' || name === 'hall' ? 29 : 21
      for (let j = -g; j <= g; j++) {
        const y = b - 7 - Math.floor((g - Math.abs(j)) * 1.35)
        box(m + j, y, 1, b - y + 8, j % 5 === 0 ? '#633332' : '#ae623e')
        box(m + j, y - 3, 1, 10, ink)
        box(m + j, y - 4, 1, 6, p[2])
        box(m + j, y - 5, 1, 3, snow)
      }
      board(m - g, b + 2, g * 2, 5, wood, amber)
      if (name === 'station' || name === 'hall') clock(m, b - 13, 10)
      else window(m - 6, b - 15, 12, 11)
      if (name === 'station') {
        board(m - 37, b + 3, 74, 12, '#215355', gold)
        ctx.font = 'bold 9px monospace'
        ctx.fillStyle = cream
        ctx.textAlign = 'center'
        ctx.fillText('PINEHAVEN', m, b + 12)
      }
      if (name === 'cafe' || name === 'store') {
        for (let x = 5; x < w - 8; x += 7) {
          const c = (x - 5) % 14 ? cream : p[2]
          box(x, b + 6, 7, 9, c)
          oval(x + 3, b + 15, 3, 3, c)
        }
      }
      if (name === 'mill') gear(w - 28, b + 26, 17)
    })
  function gear(x, y, r) {
    oval(x, y, r, r, ink)
    oval(x, y, r - 3, r - 3, slate)
    for (let j = 0; j < 12; j++)
      line(x, y, x + Math.cos(j * 0.524) * (r - 1), y + Math.sin(j * 0.524) * (r - 1), amber, 2)
    oval(x, y, 5, 5, ink)
    oval(x, y, 3, 3, gold)
  }
  sprite('clock', 24, 24, () => clock(12, 12, 9))
  sprite('wheel', 57, 57, () => gear(28, 28, 26))
  sprite('window', 36, 36, () => window(6, 4, 24, 26))
  for (const [name, w, h] of [
    ['hydro', 178, 110],
    ['control', 108, 81],
    ['ruin', 150, 102],
    ['dome', 154, 127],
    ['annex', 88, 74],
  ]) {
    sprite(name, w, h, () => {
      const m = w / 2,
        b = h - 58,
        old = name === 'ruin'
      if (name === 'dome') {
        oval(m, b, 58, 58, ink)
        for (let i = 0; i < 56; i++) {
          const r = Math.floor(Math.sqrt(56 * 56 - i * i))
          for (let x = -r; x <= r; x++) {
            const f = x / r
            dot(
              m + x,
              b - i,
              Math.abs(x) < 6
                ? ink
                : Math.floor(f * 6) % 2 === 0 && i % 6 === 0
                  ? '#57849a'
                  : f < -0.6
                    ? snow
                    : f < 0.15
                      ? ice
                      : f < 0.7
                        ? '#87abbf'
                        : slate,
            )
          }
          box(m + 6, b - i, 3, 1, '#385575')
        }
        line(m - 1, b - 14, m + 41, b - 51, ink, 13)
        line(m, b - 13, m + 42, b - 50, '#658399', 10)
        line(m, b - 13, m + 42, b - 50, ice, 4)
        line(m + 39, b - 51, m + 50, b - 40, ink, 5)
      } else {
        board(11, b - 14, w - 22, 23, slate, ice)
        for (let x = 14; x < w - 21; x += 9) board(x, b - 12, 9, 12, old ? ink : '#6e96a6', slate)
        if (name === 'hydro' || old)
          for (const x of [16, 34]) {
            board(x, 5, 13, b, slate, '#af9b80')
            for (let j = 8; j < b; j += 14) board(x - 1, j, 15, 5, wood, amber)
          }
      }
      board(4, b, w - 8, 58, '#494453', ice)
      for (let y = b; y < h - 3; y += 5)
        for (let x = 6; x < w - 14; x += 10)
          box(
            x + (y % 2) * 4,
            y,
            9,
            4,
            pick(old ? ['#655857', '#786355', '#655956'] : ['#848281', '#9b9588', '#968e83']),
          )
      for (let x = 7; x < w - 6; x += w - 19) board(x, b, 6, 56, slate, ice)
      for (const d of [-1, 1]) window(m + d * (w / 4 + 3) - 8, b + 17, 16, 26, !old)
      board(0, b - 4, w, 11, slate, snow)
      box(3, b - 4, w - 6, 3, ice)
      door(m, h)
      if (old) {
        for (let j = 0; j < 60; j++) {
          const x = n(w),
            y = n(23) + b - 5
          line(x, b, x, y, '#304739')
          for (let k = 0; k < 4; k++)
            box(x - 2 + n(5), y - n(9), 3, 3, pick(['#717744', '#455736', '#364d3d']))
        }
        line(m - 13, h - 28, m + 10, h - 17, wood, 4)
        line(m - 11, h - 11, m + 9, h - 28, '#ad7752', 3)
      }
    })
  }
}
