// Shared palettes keep the miniature and dialogue art recognizable at both scales.
export function people({ sprite, ctx, box, oval, line, dot, board, ink, gold, snow, ice }) {
  const cast = {
    mira: ['#9c3341', '#f4a744', '#682b33', '#c75a39', 0, 'cap'],
    rowan: ['#437481', '#dcc69a', '#9395a0', '#fff2d6', 1, 'beard'],
    elias: ['#365980', '#db7537', '#392c35', '#784335', 2, 'spikes'],
    finn: ['#2d9277', '#f8be49', '#994525', '#ed903c', 1, 'pack'],
    luna: ['#993959', '#fff0bc', '#492436', '#8e4840', 2, 'bun'],
    arthur: ['#d06528', '#f8cd39', '#292132', '#704733', 3, 'hardhat'],
    nora: ['#755297', '#4dd0ce', '#28243f', '#624b76', 0, 'phones'],
    iris: ['#344976', '#be6185', '#252440', '#515178', 1, 'braid'],
    evelyn: ['#b0ccca', '#30797b', '#51415b', '#b5adb7', 1, 'glasses'],
    pip: ['#496997', '#ea5b37', '#65323c', '#a95738', 0, 'wool'],
    tess: ['#537443', '#e58244', '#442c2b', '#886041', 3, 'bun'],
    sol: ['#704572', '#6fbcb3', '#91848e', '#efe1cb', 1, 'glasses'],
    kit: ['#983b2a', '#acc364', '#492729', '#955339', 2, 'pack'],
    ren: ['#286079', '#ff9056', '#231d37', '#615379', 3, 'spikes'],
    bea: ['#cb7341', '#5a355f', '#8c4938', '#e7985b', 0, 'wool'],
    player: ['#d94e29', '#4ec4b5', '#462530', '#914331', 1, 'lamp'],
  }
  const skins = [
    ['#ffca93', '#d27b5b'],
    ['#edaf73', '#bd694d'],
    ['#cd8453', '#9e513d'],
    ['#a86042', '#743a34'],
  ]
  for (const [id, [coat, trim, hair, shine, tone, style]] of Object.entries(cast)) {
    const [skin, shadow] = skins[tone],
      is = (...list) => list.includes(style)
    const glasses = is('glasses', 'beard'),
      cap = is('cap', 'hardhat', 'wool', 'lamp')
    for (let smile = 0; smile < 2; smile++)
      sprite('face-' + id + smile, 56, 56, () => {
        // Bust, collar and silhouette
        for (let y = 0; y < 56; y += 4) box(0, y, 56, 4, y < 20 ? '#1c3149' : y < 36 ? '#254558' : '#376260')
        for (let x = 2; x < 56; x += 7) line(x, 55, x + 25, 30, '#477477')
        if (is('bun')) {
          oval(15, 12, 11, 11, ink)
          oval(15, 12, 10, 10, hair)
          oval(12, 9, 6, 4, shine)
        }
        if (is('braid', 'phones', 'cap', 'glasses')) {
          oval(25, 30, 19, 22, ink)
          oval(25, 30, 18, 21, hair)
        }
        oval(27, 57, 25, 16, ink)
        oval(27, 57, 23, 15, coat)
        box(21, 37, 14, 11, shadow)
        for (const d of [-1, 1]) {
          line(27 + d * 10, 41, 27 + d * 15, 55, ink, 3)
          line(27 + d * 10, 41, 27 + d * 15, 55, trim, 2)
        }
        if (is('bun', 'spikes')) box(17, 49, 23, 7, coat === cast.luna[0] ? trim : coat)
        else
          for (let i = 0; i < 3; i++) {
            oval(27, 43 + i * 3, 17 - i, 4, ink)
            oval(27, 42 + i * 3, 16 - i, 4, i === 1 ? coat : trim)
          }
        oval(27, 23, 19, 20, ink)
        oval(27, 23, 18, 19, hair)
        oval(28, 27, 16, 17, ink)
        oval(28, 27, 15, 16, shadow)
        oval(30, 26, 13, 16, skin)
        line(19, 34, 23, 39, shadow, 2)
        for (const x of [21, 36]) box(x, 33, 6, 2, '#df714966')
        oval(15, 30, 4, 5, shadow)
        oval(15, 29, 3, 3, skin)
        for (let j = 0; j < 8; j++) {
          const x = 11 + j * 4,
            y = 14 + (j < 4 ? 6 - j * 2 : j - 4)
          oval(x, y, 5, 5, hair)
          oval(x - 1, y - 2, 3, 2, shine)
        }
        if (is('spikes', 'pack', 'beard')) {
          for (let j = 0; j < 7; j++) {
            const x = 9 + j * 5,
              y = 9 + Math.abs(j - 3) * 2
            line(x, y, x - 4, y - 6 + (j % 3), hair, 5)
            line(x - 2, y, x - 4, y - 4, shine, 2)
          }
        }
        if (is('braid', 'bun', 'glasses')) {
          for (let j = 0; j < 7; j++) oval(16 + j, 19 - j * 2, 5, 5, hair)
          if (is('braid'))
            for (let j = 0; j < 8; j++) {
              oval(12 + (j % 2) * 2, 27 + j * 4, 5, 4, hair)
              line(10, 25 + j * 4, 14, 28 + j * 4, shine, 2)
            }
          box(11, 21, 5, 2, gold)
        }
        if (cap) {
          const hat = is('hardhat') ? trim : coat
          oval(27, 15, 19, 13, ink)
          oval(27, 15, 18, 12, hat)
          oval(22, 9, 10, 4, '#ffffff35')
          board(8, 13, 40, 7, hat, trim)
          if (is('wool')) {
            oval(24, 4, 5, 4, trim)
            for (let j = 10; j < 46; j += 4) box(j, 15, 2, 4, trim)
          } else {
            box(18, 18, 33, 3, ink)
            box(20, 18, 29, 1, trim)
            board(26, 8, 9, 9, is('lamp') ? ice : gold, snow)
            box(29, 10, 3, 5, is('lamp') ? snow : coat)
          }
        }
        for (const x of [24, 37]) {
          const stern = is('spikes', 'hardhat') && !smile
          line(x - 4, 22 + (stern && x === 37 ? 2 : 0), x + 2, 22 + (stern && x === 24 ? 2 : -1), hair, 2)
          if (smile) {
            line(x - 3, 29, x, 27, ink, 2)
            line(x, 27, x + 2, 29, ink, 2)
          } else {
            box(x - 3, 26, 7, 5, snow)
            box(x - 1, 26, 4, 6, ink)
            box(x - 3, 25, 7, 2, ink)
            box(x - 1, 29, 3, 2, id === 'iris' || id === 'evelyn' ? '#2a857b' : shine)
            box(x - 1, 27, 2, 2, snow)
          }
          box(x - 3, 33, 5, 1, shadow)
          if (glasses) {
            const frame = id === 'evelyn' ? '#166772' : ink
            for (const y of [24, 32]) box(x - 5, y, 11, 1, frame)
            for (const u of [x - 6, x + 5]) box(u, 25, 2, 7, frame)
            box(x - 4, 25, 3, 1, snow)
          }
        }
        if (glasses) box(29, 26, 3, 2, ink)
        line(31, 29, 32, 32, shadow)
        box(30, 33, 3, 1, shadow)
        if (is('beard', 'spikes', 'hardhat')) {
          oval(29, 39, 11, 6, hair)
          oval(30, 37, 6, 3, skin)
          if (is('beard')) {
            oval(29, 42, 10, 5, shine)
            box(22, 34, 16, 3, shine)
          }
        }
        box(27, 37, 7, 1, ink)
        if (smile || id === 'mira' || id === 'luna') {
          dot(26, 36, ink)
          dot(34, 36, ink)
          if (smile) box(28, 38, 5, 1, snow)
        }
        if (is('phones')) {
          for (let i = 0; i < 3; i++)
            for (let j = -20; j <= 20; j++)
              dot(27 + j, 22 - i - Math.round(Math.sqrt(400 - j * j) * 0.9), i === 1 ? trim : ink)
          for (const x of [7, 43]) {
            board(x, 20, 9, 15, coat, trim)
            box(x + 3, 23, 3, 9, trim)
          }
          line(8, 34, 18, 53, ink, 2)
        }
        if (is('pack')) {
          board(2, 37, 10, 19, '#8d5136', gold)
          board(1, 41, 13, 6, coat, trim)
        }
        if (is('braid')) {
          board(35, 45, 16, 14, '#603745', gold)
          box(38, 47, 9, 1, gold)
        }
        if (is('cap')) box(42, 50, 5, 3, gold)
        if (id === 'iris' || id === 'evelyn') {
          line(33, 46, 43, 53, gold)
          box(40, 49, 1, 7, snow)
          box(37, 52, 7, 1, snow)
          box(39, 51, 3, 3, gold)
          if (id === 'iris' && !smile) box(38, 31, 2, 2, ice)
        }
        if (id === 'finn' || id === 'mira') for (const x of [20, 23, 36, 39]) dot(x, 34 + (x % 2), shadow)
        if (id === 'elias') line(18, 30, 20, 33, '#594245', 2)
        if (id === 'sol') {
          for (const x of [19, 29]) oval(x + 6, 36, 5, 2, shine)
          box(7, 5, 36, 10, coat)
          board(5, 12, 43, 6, coat, trim)
          box(22, 14, 10, 2, gold)
          line(13, 49, 37, 55, '#714430', 4)
        }
        if (id === 'kit') {
          board(10, 13, 33, 6, coat, trim)
          line(13, 16, 8, 9, trim, 3)
          line(17, 34, 23, 34, shadow)
          line(37, 34, 41, 34, shadow)
        }
        if (id === 'ren') {
          board(12, 9, 33, 5, trim, ink)
          for (const x of [20, 34]) {
            oval(x, 12, 7, 6, ink)
            oval(x, 12, 5, 4, '#457e9b')
            line(x - 3, 12, x, 9, ice, 2)
          }
        }
        if (id === 'tess') {
          board(7, 10, 34, 6, coat, trim)
          oval(14, 16, 4, 4, trim)
          oval(14, 16, 2, 2, gold)
          oval(15, 35, 2, 2, gold)
          line(18, 46, 32, 53, gold)
        }
      })
    if (id === 'player') continue
    for (const dir of ['up', 'down', 'left', 'right'])
      for (let i = 0; i < 6; i++)
        sprite(id + '-' + dir + i, 24, 32, () => {
          if (dir === 'left') {
            ctx.translate(24, 0)
            ctx.scale(-1, 1)
          }
          const side = dir === 'left' || dir === 'right',
            up = dir === 'up',
            step = i < 2 ? 0 : [1, 0, -1, 0][i - 2]
          for (const d of [-1, 1]) {
            const x = side ? 9 + step * d * 3 : 9 + d * 3
            board(x, 21, 6, 10, coat, ink)
            board(x, 27 - (step === d ? 2 : 0), 6, 5, ink, '#975538')
          }
          ctx.translate(0, i === 1 ? 1 : step ? -1 : 0)
          if (is('pack') && side) board(1, 13, 7, 13, '#905135', gold)
          const wide = is('phones', 'braid', 'bun') ? 1 : 0
          board(5 - wide, 14, 14 + wide * 2, 12 + wide * 2, coat, trim)
          box(6, 23, 12, 2, '#19142d66')
          if (!up) {
            box(12, 16, 1, 9, ink)
            for (const y of [19, 22]) dot(13, y, gold)
          }
          if (up && is('cap', 'wool', 'braid')) {
            box(7, 17, 4, 6, trim)
            box(7, 21, 4, 1, snow)
          }
          if (is('spikes', 'bun') && !up) board(8, 18, 9, 9, is('bun') ? trim : '#394a66', gold)
          if (is('hardhat')) box(5, 21, 14, 2, trim)
          for (const d of side ? [0] : [-1, 1]) {
            const x = side ? 9 + step * 3 : 10 + d * 7
            board(x, 16, 5, 10, coat, trim)
            box(x + 1, 22, 3, 3, is('spikes') ? gold : skin)
          }
          board(5, 13, 15, 5, trim, snow)
          oval(12, 9, 8, 7, ink)
          oval(12, 9, 7, 6, hair)
          if (!up) {
            box(side ? 12 : 7, 8, side ? 7 : 11, 7, skin)
            for (const x of side ? [17] : [9, 15]) {
              if (glasses) box(x - 1, 9, 5, 4, ink)
              box(x, 10, 2, 3, ink)
              dot(x, 10, snow)
              box(x - 1, 13, 2, 1, shadow)
              if (glasses) dot(x, 10, ice)
            }
            if (is('beard', 'spikes', 'hardhat')) box(side ? 13 : 8, 13, 7, 3, hair)
          }
          if (cap) {
            oval(12, 6, 8, 5, ink)
            oval(12, 6, 7, 4, is('hardhat') ? trim : coat)
            board(4, 5, side ? 18 : 16, 4, coat, trim)
            if (is('wool')) oval(11, 2, 3, 2, trim)
            else if (!up) box(side ? 16 : 11, 4, 3, 3, gold)
          } else {
            for (let j = 0; j < 5; j++) oval(6 + 3 * j, 5 + Math.abs(j - 2), 2, 3, hair)
            if (is('spikes', 'pack', 'beard'))
              for (let j = 0; j < 4; j++) line(5 + j * 4, 2 + (j % 2), 8 + j * 4, 6, shine, 2)
            if (is('bun')) {
              oval(7, 4, 5, 4, hair)
              box(5, 5, 6, 2, trim)
            }
            if (is('braid', 'glasses')) for (let y = 8; y < 21; y += 4) oval(5, y, 2, 3, hair)
            if (is('phones')) {
              box(6, 3, 12, 2, trim)
              for (const x of side ? [7] : [3, 17]) board(x, 6, 5, 9, trim, ice)
              if (!up) {
                board(12, 19, 8, 8, ink, trim)
                box(18, 15, 1, 6, ink)
                box(14, 22, 4, 2, gold)
              }
            }
          }
          if (id === 'sol') {
            board(4, 2, 16, 6, coat, trim)
            box(9, 13, 6, 1, shine)
          }
          if (id === 'kit' || id === 'tess') box(5, 6, 15, 2, trim)
          if (id === 'ren') for (const x of [7, 13]) board(x, 4, 5, 4, ice, trim)
          if (!up && side) {
            box(16, 10, 2, 3, ink)
            dot(16, 10, snow)
          }
          if (is('pack') && up) board(5, 14, 14, 13, '#905135', gold)
          if (is('braid') && !up) board(12, 18, 8, 8, '#6f3845', gold)
        })
  }
  for (let i = 0; i < 3; i++)
    sprite('cat' + i, 22, 16, () => {
      line(16, 12, 19, 9, ink, 3)
      line(19, 9, 17 + i * 2, 3 + i, ink, 2)
      box(17 + i * 2, 3 + i, 2, 2, snow)
      oval(11, 11, 7, 4, ink)
      oval(11, 10, 6, 4, '#d8793f')
      for (const x of [2, 9]) line(x, 1, x + 1, 6, ink, 3)
      oval(7, 7, 6, 5, ink)
      oval(7, 7, 5, 4, '#e69854')
      box(5, 9, 5, 3, snow)
      box(6, 9, 2, 1, ink)
      box(10, 11, 6, 1, '#c64037')
      box(12, 12, 2, 2, gold)
      for (const x of [5, 8, 14]) box(x, 4, 1, 2, '#ae5037')
      for (const x of [4, 9]) box(x, 6, 2, i === 2 ? 1 : 2, ink)
    })
}
