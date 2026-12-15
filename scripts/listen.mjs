// Render review-only PCM excerpts with the same score and synthesis code used in the game.
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const root = 'build/stage7/audio'
mkdirSync(root, { recursive: true })
const server = await (await createServer()).listen()
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
try {
  const p = await browser.newPage()
  await p.goto(server.resolvedUrls.local[0])
  const ids = await p.evaluate(async () => Object.keys((await import('/src/audio/score.ts')).score))
  for (const [index, id] of ids.entries()) {
    const result = await p.evaluate(async (id) => {
      const { bar, hall, duration, score } = await import('/src/audio/score.ts')
      const seconds = 13,
        rate = 22050,
        c = new OfflineAudioContext(1, rate * seconds, rate)
      const master = c.createGain()
      master.gain.setValueAtTime(0.94, 0)
      master.gain.setValueAtTime(0.94, seconds - 1.75)
      master.gain.linearRampToValueAtTime(0, seconds)
      master.connect(c.destination)
      const instrument = hall(c, master)
      for (let i = 0; i * duration(id) < seconds; i++) bar(instrument, id, i, 0.02 + i * duration(id))
      const samples = (await c.startRendering()).getChannelData(0)
      let peak = 0,
        total = 0
      const pcm = new Int16Array(samples.length)
      for (let i = 0; i < samples.length; i++) {
        const x = samples[i]
        total += x * x
        peak = Math.max(peak, Math.abs(x))
        pcm[i] = Math.round(x * 32767)
      }
      const bytes = new Uint8Array(pcm.buffer)
      let str = ''
      for (let i = 0; i < bytes.length; i += 8192) str += String.fromCharCode(...bytes.subarray(i, i + 8192))
      return { data: btoa(str), peak, rms: Math.sqrt(total / samples.length), rate, title: score[id].title }
    }, id)
    assert.ok(result.rms > 0.01 && result.peak < 1)
    const pcm = Buffer.from(result.data, 'base64'),
      h = Buffer.alloc(44)
    h.write('RIFF')
    h.writeUInt32LE(36 + pcm.length, 4)
    h.write('WAVEfmt ', 8)
    h.writeUInt32LE(16, 16)
    h.writeUInt16LE(1, 20)
    h.writeUInt16LE(1, 22)
    h.writeUInt32LE(result.rate, 24)
    h.writeUInt32LE(result.rate * 2, 28)
    h.writeUInt16LE(2, 32)
    h.writeUInt16LE(16, 34)
    h.write('data', 36)
    h.writeUInt32LE(pcm.length, 40)
    writeFileSync(root + '/' + (index + 1) + '-' + id + '.wav', Buffer.concat([h, pcm]))
    console.log(result.title, result.peak.toFixed(4), result.rms.toFixed(4))
  }
} finally {
  await browser.close()
  await server.close()
}
