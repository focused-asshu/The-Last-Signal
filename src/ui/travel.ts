import { maps } from '../game/world/maps'
import { names, type Place } from '../game/world/maps'

export const stops: Partial<Record<Place, [number, number, string, string]>> = {
  station: [49, 126, 'station', 'Railway'],
  village: [139, 122, 'home', 'Pinehaven'],
  forest: [225, 119, 'pine2', 'Pine Forest'],
  lake: [310, 105, 'bench', 'Mirror Lake'],
  research: [411, 125, 'ruin', 'Research'],
  summit: [407, 53, 'dome', 'Observatory'],
  grid: [135, 198, 'pole', 'Distribution'],
  hydro: [243, 198, 'hydro', 'Hydro'],
}
export function travel(
  scene: Phaser.Scene,
  place: Place,
  ui: HTMLElement,
  state: ReadonlyMap<string, boolean>,
  destination?: Place,
) {
  const goal = destination && (maps[destination].inside ? maps[destination].gates[0].to : destination)
  const current = maps[place].inside ? maps[place].gates[0].to : place
  ui.innerHTML =
    '<section class="chart"><canvas width="480" height="270"></canvas><button>Close · M</button></section>'
  const c = ui.querySelector('canvas')!.getContext('2d')!
  c.imageSmoothingEnabled = false
  c.fillStyle = '#ebce93'
  c.fillRect(0, 0, 480, 270)
  for (const i of [4, 7, 11]) {
    c.strokeStyle = '#835335'
    c.strokeRect(i + 0.5, i + 0.5, 479 - 2 * i, 269 - 2 * i)
  }
  function stamp(key: string, x: number, y: number, scale: number) {
    const f = scene.textures.getFrame('art', key)
    c.drawImage(
      f.source.image as HTMLImageElement,
      f.cutX,
      f.cutY,
      f.width,
      f.height,
      Math.round(x - (f.width * scale) / 2),
      Math.round(y - f.height * scale),
      Math.round(f.width * scale),
      Math.round(f.height * scale),
    )
  }
  c.globalAlpha = 0.37
  stamp('peaks', 238, 78, 0.55)
  for (let i = 0; i < 66; i++)
    stamp('pine' + (i % 5), 28 + ((i * 47) % 425), 85 + ((i * 97) % 154), 0.16 + (i % 4) * 0.025)
  c.globalAlpha = 1
  c.fillStyle = '#62a6a3'
  c.beginPath()
  c.ellipse(310, 96, 30, 17, 0, 0, 7)
  c.fill()
  c.strokeStyle = '#62a6a3'
  c.lineWidth = 7
  c.beginPath()
  c.moveTo(307, 96)
  c.bezierCurveTo(320, 163, 269, 159, 276, 255)
  c.stroke()
  c.strokeStyle = '#844533'
  c.lineWidth = 2
  c.setLineDash([4, 3])
  for (const route of ['station village forest lake research summit', 'village grid hydro forest']) {
    c.beginPath()
    for (const id of route.split(' ')) {
      const [x, y] = stops[id as Place]!
      c.lineTo(x, y - 6)
    }
    c.stroke()
  }
  c.textAlign = 'center'
  for (const [key, [x, y, icon, label]] of Object.entries(stops)) {
    if (state.get('visited.' + key) && key !== current) {
      c.fillStyle = '#274c44'
      c.fillRect(x - 3, y + 16, 6, 3)
    }
    if (key === current) {
      c.fillStyle = '#bc482f'
      c.beginPath()
      c.arc(x, y - 14, 23, 0, 7)
      c.fill()
      c.fillStyle = '#ffdc86'
      c.beginPath()
      c.arc(x, y - 14, 20, 0, 7)
      c.fill()
    }
    if (key === goal) {
      c.fillStyle = '#134f50'
      c.fillRect(x - 24, y + 17, 48, 14)
      c.fillStyle = '#fff5b2'
      c.font = '14px "Jersey 10"'
      c.fillText('★ Goal', x, y + 28)
    }
    if (key === 'forest') {
      stamp('pine1', x - 13, y, 0.35)
      stamp('pine4', x + 11, y, 0.3)
    }
    stamp(icon, x, y, (32 / scene.textures.getFrame('art', icon).height) * (key === 'lake' ? 0.42 : 1))
    c.font = '15px "Jersey 10"'
    const width = c.measureText(label).width + 8
    c.fillStyle = key === current ? '#a23629' : '#f8e4b2'
    c.fillRect(x - width / 2, y, width, 15)
    c.fillStyle = key === current ? '#fff3cf' : '#492b25'
    c.fillText(label, x, y + 12)
  }
  c.setLineDash([])
  c.fillStyle = '#633a32'
  c.font = '17px "Jersey 10"'
  c.fillText('N', 361, 40)
  for (const d of [-1, 1]) {
    c.fillStyle = d < 0 ? '#953e31' : '#c1834b'
    c.beginPath()
    c.moveTo(361, 43)
    c.lineTo(361 + d * 7, 64)
    c.lineTo(361, 59)
    c.fill()
  }
  c.textAlign = 'left'
  c.fillStyle = '#432c29'
  c.font = '22px "Jersey 10"'
  c.fillText('FROSTPEAK VALLEY', 22, 38)
  c.font = '14px "Jersey 10"'
  c.fillText('You are here  /  ' + names[place], 22, 249)
}
