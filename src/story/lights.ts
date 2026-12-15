import { powered, lampOn, windowsOn } from './atmosphere'
import type { Place } from '../game/world/maps'
import type { Journey } from './progress'

export function illuminate(
  scene: Phaser.Scene,
  place: Place,
  obj: Phaser.GameObjects.Image,
  key: string,
  j: Journey,
  effects: ((t: number) => void)[],
) {
  const { x, y, width } = obj
  const active = powered(j, place)
  function light(px: number, py: number, r: number, color: number) {
    for (const scale of [0.55, 0.8, 1]) {
      const halo = scene.add.circle(px, py, r * scale, color).setDepth(y + 0.1)
      effects.push((t) => halo.setAlpha(obj.alpha * (0.14 + 0.025 * Math.sin(t / 350 + x))))
    }
  }
  if (key === 'lamp') {
    if (lampOn(j, place)) {
      light(x, y - 38, 23, 0xffda61)
      scene.add.ellipse(x, y - 1, 42, 12, 0xffe487, 0.28).setDepth(2)
    } else scene.add.rectangle(x, y - 38, 10, 9, 0x334456).setDepth(y + 0.1)
  }
  if (['station', 'home', 'cafe', 'mill', 'lodge', 'store', 'hall'].includes(key)) {
    const lit = windowsOn(j, key)
    for (const sign of [-1, 1]) {
      const wx = x + sign * (width > 140 ? 39 : 30)
      if (lit) light(wx, y - 21, 27, 0xffbf40)
      else {
        for (const side of [-4, 4])
          for (const [h, dy] of [
            [5, 27],
            [10, 17],
          ]) {
            const pane = scene.add.rectangle(wx + side, y - dy, 6, h, 0x273554).setDepth(y + 0.1)
            effects.push(() => pane.setAlpha(obj.alpha))
          }
      }
    }
  }
  if (!active) {
    if (key === 'console') {
      scene.add.rectangle(x, y - 30, 72, 26, 0x0b152b, 0.76).setDepth(y + 0.1)
      for (const dx of [-24, 0, 24]) scene.add.rectangle(x + dx, y - 21, 18, 4, 0x161e2c).setDepth(y + 0.2)
    }
    if (key === 'radio') scene.add.rectangle(x, y - 16, 26, 5, 0x222838).setDepth(y + 0.1)
    if (key === 'dome' || key === 'annex')
      for (const d of [-1, 1])
        scene.add.rectangle(x + d * (width / 4 + 3), y - 28, 15, 25, 0x152642, 0.85).setDepth(y + 0.1)
    return
  }
  if (key === 'wheel') {
    obj.setOrigin(0.5).setY(y - 28)
    effects.push((t) => obj.setAngle(t * 0.045))
  }
  if (['coil', 'console', 'radio'].includes(key) || (place === 'workshop' && key === 'desk' && x === 295)) {
    light(x, y - 18, 21, 0x48ffcb)
    for (let i = -2; i <= 2; i++) {
      const bar = scene.add
        .rectangle(x + i * 3, y - (key === 'coil' ? 6 : key === 'radio' ? 14 : 17), 2, 4, 0x9affc2)
        .setDepth(y + 0.1)
        .setOrigin(0.5, 1)
      effects.push((t) => bar.setScale(1, 1 + 0.55 * Math.sin(t / 180 + i)))
    }
  }
}
