export function rooms({ sprite, box, oval, line, board, ink, ice, snow, gold, n }) {
  const wood = '#8e4c34',
    teal = '#296665',
    metal = '#506179',
    red = '#bb4f36'
  sprite('console', 76, 46, () => {
    board(1, 0, 74, 43, metal, ice)
    for (const x of [5, 29, 53]) {
      board(x, 4, 19, 17, teal, ink)
      oval(x + 9, 12, 7, 6, snow)
      line(x + 9, 15, x + 4 + n(10), 8, red, 2)
      for (let j = 0; j < 4; j++) box(x + j * 5, 24, 3, 3, j % 2 ? gold : '#78dfb6')
    }
    board(0, 30, 76, 16, metal, ice)
    for (let j = 0; j < 9; j++) {
      board(4 + j * 8, 33, 5, 10, ink, teal)
      box(5 + j * 8, 35 + n(6), 3, 2, ice)
    }
  })
  sprite('radio', 34, 36, () => {
    line(27, 20, 31, 0, ink, 2)
    board(0, 14, 34, 22, wood, gold)
    board(3, 17, 28, 7, gold, snow)
    box(18, 18, 2, 5, red)
    for (let j = 0; j < 7; j++) box(4 + j * 3, 26, 2, 7, ink)
    oval(28, 29, 3, 3, ink)
    oval(27, 28, 1, 1, ice)
  })
  sprite('stars', 72, 39, () => {
    board(0, 0, 72, 39, '#263656', gold)
    for (let j = 0; j < 8; j++) for (let k = 0; k < 4; k++) box(3 + j * 8 + n(7), 3 + k * 8 + n(6), 1, 1, ice)
    for (const [x, y, u, v] of [
      [7, 12, 19, 20],
      [19, 20, 31, 18],
      [31, 18, 41, 26],
      [41, 26, 52, 11],
      [52, 11, 63, 17],
    ]) {
      line(x, y, u, v, '#829ec5')
      oval(x, y, 2, 2, gold)
    }
  })
  sprite('scope', 68, 64, () => {
    for (const dx of [-16, 0, 16]) line(32, 26, 32 + dx, 60, ink, 4)
    line(5, 32, 48, 5, ink, 12)
    line(6, 33, 49, 6, metal, 9)
    line(6, 32, 49, 5, ice, 4)
    line(45, 3, 56, 15, ink, 5)
    line(42, 6, 53, 18, gold, 3)
    oval(33, 31, 6, 6, ink)
    oval(33, 31, 4, 4, gold)
  })
  sprite('tea', 54, 35, () => {
    for (const x of [7, 42]) board(x, 19, 5, 16, wood, gold)
    oval(27, 16, 26, 12, ink)
    oval(27, 14, 26, 12, wood)
    oval(27, 13, 25, 11, '#cd8151')
    for (const x of [12, 34]) {
      oval(x + 8, 12, 3, 3, snow)
      board(x, 7, 9, 10, snow, ice)
      box(x + 1, 8, 7, 3, wood)
    }
    oval(26, 18, 6, 3, snow)
    oval(26, 16, 5, 2, gold)
  })
  sprite('goods', 62, 46, () => {
    board(0, 0, 62, 46, '#52313a', gold)
    for (let y = 12; y < 46; y += 14) {
      for (let j = 0; j < 7; j++) {
        const x = 4 + j * 8
        board(x, y - 8, 7, 9, [red, teal, gold, '#749051'][n(4)], snow)
        box(x + 2, y - 10, 3, 2, gold)
        box(x + 2, y - 5, 3, 3, snow)
      }
      board(0, y, 62, 4, wood, gold)
    }
  })
  sprite('notice', 46, 36, () => {
    board(0, 0, 46, 36, wood, gold)
    for (const x of [4, 17, 30]) {
      box(x, 4 + (x % 4), 11, 23, snow)
      box(x + 4, 6, 2, 2, red)
      for (let y = 11; y < 25; y += 3) box(x + 2, y, 6, 1, wood)
    }
  })
  sprite('photo', 20, 20, () => {
    board(0, 0, 20, 20, wood, gold)
    box(3, 3, 14, 14, ice)
    oval(10, 15, 6, 3, teal)
    oval(10, 8, 5, 5, ink)
    box(7, 7, 7, 6, '#f5bc82')
    box(7, 8, 8, 2, ink)
  })
}
