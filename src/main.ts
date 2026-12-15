import Phaser from 'phaser'
import { Boot, Preload, Title, World } from './game/scenes'
import './styles/game.css'

try {
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: 'game',
    pixelArt: true,
    backgroundColor: '#111733',
    scale: { width: 480, height: 270, mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    audio: { noAudio: true },
    scene: [Boot, Preload, Title, World],
  })
  if (import.meta.env.DEV) Object.assign(window, { game })
} catch (error) {
  document.querySelector('#ui')!.textContent = 'Game startup failed. ' + error
}
import './styles/story.css'

import './styles/finish.css'
import './cinema/stage.css'
