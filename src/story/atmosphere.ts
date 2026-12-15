import { maps, type Place, type Prop } from '../game/world/maps'
import { random } from '../game/world/layout'
import type { Journey } from './progress'

export const power: Partial<Record<Place, string>> = {
  workshop: 'machines',
  turbine: 'generator',
  hydro: 'generator',
  dispatch: 'network',
  grid: 'network',
  underground: 'receiver',
  observatory: 'archive',
  summit: 'archive',
  village: 'network',
}
export const powered = (j: Journey, id: Place) => j.restored(power[id] ?? 'network')
export const lampOn = (j: Journey, id: Place) =>
  j.restored(id === 'station' || id === 'village' ? 'generator' : id === 'summit' ? 'archive' : 'network')
export const windowsOn = (j: Journey, key: string) =>
  key === 'station' || j.restored(['mill', 'cafe', 'store'].includes(key) ? 'machines' : 'network')
export function atmosphere(
  scene: Phaser.Scene,
  id: Place,
  props: Prop[],
  j: Journey,
  effects: ((t: number) => void)[],
) {
  const room = maps[id].inside,
    on = powered(j, id),
    n = random(511)
  const canvas = document.createElement('canvas')
  const w = (canvas.width = room ? 480 : 800),
    h = (canvas.height = room ? 270 : 480)
  const c = canvas.getContext('2d')!
  const mood: Partial<Record<Place, string>> = {
    forest: '#112e4557',
    station: '#33305543',
    village: on ? '#e79a4220' : '#192b5340',
    summit: on ? '#62336f44' : '#22296271',
    lake: '#22406930',
    research: '#24284d70',
    underground: on ? '#05294751' : '#09193573',
    observatory: '#20184578',
    workshop: '#30163360',
    cafe: '#47103949',
    cottage: '#46183c56',
  }
  c.fillStyle = mood[id] ?? (room ? '#18223c5c' : '#1a295138')
  c.fillRect(0, 0, w, h)
  // Cut a pool out of the shadow layer before painting the coloured spill.
  function glow(x: number, y: number, r: number, color = '#ffc35d', amount = '78', aspect = 1) {
    c.save()
    c.translate(x, y)
    c.scale(1, aspect)
    for (const carve of [true, false]) {
      c.globalCompositeOperation = carve ? 'destination-out' : 'source-over'
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
      g.addColorStop(0, carve ? '#000000ef' : color + amount)
      g.addColorStop(0.5, carve ? '#00000066' : color + '29')
      g.addColorStop(1, color + '00')
      c.fillStyle = g
      c.fillRect(-r, -r, 2 * r, 2 * r)
    }
    c.restore()
  }
  if (room) {
    const rim = c.createRadialGradient(240, 145, 68, 240, 145, 218)
    rim.addColorStop(0, '#0c0e2800')
    rim.addColorStop(1, '#090d285f')
    c.fillStyle = rim
    c.fillRect(0, 0, w, h)
    for (const x of (
      { cafe: [113, 333], underground: [115, 362], observatory: [150, 325], workshop: [85, 365] } as Partial<
        Record<Place, number[]>
      >
    )[id] ?? [151, 326]) {
      glow(x, 48, 57, '#ffc45f', 'a4')
      glow(x, 105, 82, '#ffbd64', '3e', 1.35)
    }
  } else {
    glow(id === 'summit' ? 530 : 286, 65, 184, '#ffa569', '4b', 0.55)
  }
  for (const [key, x, y] of props) {
    if (key === 'lamp' && lampOn(j, id)) {
      glow(x, y - 38, 33)
      glow(x, y, 42, '#ffcf72', '70', 0.38)
    }
    if (['home', 'station', 'mill', 'hall', 'cafe', 'store', 'lodge'].includes(key) && windowsOn(j, key)) {
      for (const sign of [-1, 1]) glow(x + sign * 32, y - 19, 39, '#ffbb4b', '57')
      glow(x, y + 4, 34, '#ffbc55', '5f', 0.53)
    }
    if (key === 'stove' || key === 'window') glow(x, y - 12, 54, '#ffba56', '80')
    if (on && ['radio', 'console', 'coil'].includes(key)) glow(x, y - 25, 44, '#64ffe4', '50')
    if (key === 'dome' && on) {
      glow(x + 49, y - 97, 68, '#67fff3', 'b1')
      glow(x, y - 14, 80)
      for (let k = 0; k < 3; k++) {
        c.strokeStyle = '#9ffde6aa'
        c.lineWidth = 2
        c.beginPath()
        c.arc(x + 49, y - 97, k * 9 + 13, -1.4, -0.24)
        c.stroke()
      }
    }
  }
  if (id === 'summit' && on)
    for (let x = 0; x < w; x += 2) {
      const y = 21 + Math.sin(x / 82) * 13
      for (let k = 0; k < 12; k++) {
        c.fillStyle = k < 6 ? '#66ffdb26' : '#dbb1ff26'
        c.fillRect(x, Math.floor(y + k * 2 + Math.sin(x / 18) * 4), 2, 4)
      }
    }
  scene.textures.addCanvas('ambience', canvas)
  scene.add.image(0, 0, 'ambience').setOrigin(0).setDepth(850)
  if (!room) {
    for (let i = 0; i < 11; i++) {
      const x = n(800),
        y = 70 + n(49)
      const cloud = scene.add.ellipse(x, y, 68 + n(120), 4 + n(13), 0xfff3e7, 0.09).setDepth(3)
      effects.push((t) => cloud.setX(x + Math.round(24 * Math.sin(i + t * 0.00022))))
    }
  }
  if (id === 'lake') {
    // Small reflected wavelets hug the two visible banks.
    for (const [x1, y1, x2, y2, side] of [
      [146, 168, 181, 213, 1],
      [181, 213, 162, 259, 1],
      [615, 151, 591, 184, -1],
      [591, 184, 637, 235, -1],
    ]) {
      for (let i = 0; i < 9; i++) {
        const f = i / 9,
          x = x1 + (x2 - x1) * f,
          y = y1 + (y2 - y1) * f
        const glint = scene.add.rectangle(x, y, 5 + n(9), 1, 0xfff4d6).setDepth(2)
        effects.push((t) => {
          const phase = t / 690 + i * 0.6
          glint.setX(x + side * (6 + Math.round(3 * Math.sin(phase)))).setAlpha(0.46 + 0.32 * Math.cos(phase))
        })
      }
    }
  }
  if (id === 'hydro') {
    for (let i = 0; i < 44; i++) {
      const x = 484 + n(99),
        rate = 0.035 + n(34) * 0.001
      const drop = scene.add.rectangle(x, 100, 1 + n(3), 5 + n(17), 0xe7ffff, 0.67).setDepth(4)
      effects.push((t) => drop.setY(109 + Math.floor((i * 7 + t * rate) % 64)))
    }
    for (let i = 0; i < 22; i++) {
      const x = 483 + n(101),
        p = scene.add.ellipse(x, 178, 5 + n(12), 5, 0xe1fff9, 0.76).setDepth(4)
      effects.push((t) => p.setY(175 + Math.round(Math.sin(t / 244 + i) * 5)))
    }
  }
  if (id === 'lake' || id === 'forest') {
    for (const [x, y] of id === 'lake'
      ? [
          [279, 187],
          [470, 249],
          [317, 284],
          [230, 219],
          [547, 165],
        ]
      : [
          [402, 180],
          [410, 262],
          [387, 319],
        ]) {
      const ring = scene.add.ellipse(x, y, 28, 7).setStrokeStyle(1, 0xdffff0).setDepth(2)
      effects.push((t) => {
        const f = (t / 3100 + x * 0.12) % 1
        ring.setScale(0.2 + f).setAlpha(0.8 * (1 - f))
      })
    }
  }
  if (id === 'station')
    for (let i = 0; i < 12; i++) {
      const puff = scene.add.circle(0, 0, 5, 0xfff8e7).setDepth(270)
      effects.push((t) => {
        const f = (t / 2450 + i / 12) % 1
        puff
          .setPosition(485 + f * 38, 255 - f * 61)
          .setScale(0.5 + f * 2)
          .setAlpha(0.51 * (1 - f))
      })
    }
}
