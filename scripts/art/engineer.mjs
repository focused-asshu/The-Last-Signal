export function engineer({ sprite, ctx, box, oval, board, ink, gold, snow }) {
  const jacket = '#e1582c',
    shade = '#a7362d',
    light = '#ff9239',
    skin = '#f6b06a',
    hair = '#492635'
  for (const facing of ['down', 'left', 'right', 'up'])
    for (let i = 0; i < 10; i++)
      sprite(facing + i, 24, 32, () => {
        const side = facing === 'left' || facing === 'right',
          back = facing === 'up'
        if (facing === 'left') {
          ctx.translate(24, 0)
          ctx.scale(-1, 1)
        }
        const step = i < 2 ? 0 : [1, 0, -1, 0][(i - 2) % 4],
          run = i >= 6
        for (const d of [-1, 1]) {
          const x = side ? 10 + d * step * (run ? 5 : 3) : 9 + 3 * d
          const y = 24 - (step === d ? (run ? 3 : 2) : 0)
          board(x, 21, 6, y - 14, '#334360', '#465777')
          board(x, y + 3, side ? 8 : 6, 5, hair, '#97533d')
        }
        ctx.translate(0, i === 1 ? 1 : step ? (run ? -2 : -1) : 0)
        if (side) board(3, 14, 8, 11, '#804336', '#c68039')
        board(6, 14, 13, 12, jacket, light)
        box(8, 23, 10, 2, shade)
        if (!side) box(12, 16, 1, 9, ink)
        for (const d of [-1, 1]) {
          if (side && d === 1) continue
          const x = side ? 10 + step * (run ? 5 : 3) : d < 0 ? 3 : 17
          const y = 16 + d * step * 2
          board(x, y, 5, 9, shade, light)
          box(x + 1, y + 2, 3, 4, jacket)
          board(x, y + 7, 5, 4, ink, '#515979')
        }
        board(5, 11, 15, 6, '#248784', '#72d3bc')
        box(side ? 5 : 6, 15, 5, 2, '#70e1c6')
        if (!side && !back) {
          box(14, 19, 3, 4, ink)
          box(14, 20, 3, 2, gold)
          box(9, 17, 1, 6, light)
        }
        if (back) {
          board(6, 15, 13, 11, '#904531', '#efab53')
          board(7, 16, 11, 5, '#bf7135', gold)
          box(11, 19, 3, 3, gold)
        }
        oval(12, 9, 8, 7, ink)
        oval(12, 9, 7, 6, hair)
        if (!back) {
          box(side ? 12 : 7, 8, side ? 8 : 11, 6, skin)
          box(side ? 14 : 8, 13, 8, 2, skin)
          for (const x of side ? [17] : [9, 15]) box(x, 10, 2, 3, ink)
          for (const x of side ? [17] : [9, 15]) {
            box(x, 10, 1, 1, snow)
            box(x - 1, 13, 2, 1, '#db7950')
          }
          box(side ? 12 : 7, 8, 3, 2, hair)
          box(6, 10, 2, 3, '#ac5936')
        }
        oval(11, 6, 8, 5, ink)
        oval(11, 6, 7, 4, jacket)
        box(8, 2, 6, 1, light)
        board(3, 5, 18, 5, shade, light)
        board(side ? 15 : 9, 4, 6, 6, back ? shade : gold, back ? light : snow)
        if (!back) box(side ? 17 : 11, 6, 2, 2, snow)
      })
}
