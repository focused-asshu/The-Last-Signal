// Concert pitch MIDI note numbers. Each melody cell lasts one eighth note.
// Zero leaves room for the string tail and the sound of the place.
const chords = {
  D: [38, 57, 62, 66, 76],
  G: [43, 55, 62, 66, 71],
  B: [35, 54, 59, 62, 69],
  A: [33, 52, 57, 61, 71],
  E: [40, 55, 59, 62, 66],
  F: [42, 54, 57, 61, 64],
  C: [36, 55, 60, 64, 71],
  S: [33, 52, 57, 62, 64],
}
type Chord = keyof typeof chords
function theme(
  title: string,
  bpm: number,
  harmony: string,
  lines: number[][],
  strings: number,
  pattern: number[],
) {
  return { title, bpm, harmony: harmony.split('') as Chord[], lines, strings, pattern }
}
const call = [69, 0, 76, 0, 74, 0, 0, 0]
export const score = {
  letter: theme(
    'A Letter from the Mountains',
    68,
    'DGBSEGAD',
    [
      call,
      [0, 71, 69, 0, 66, 0, 0, 0],
      [62, 0, 66, 69, 73, 0, 71, 0],
      [69, 0, 0, 0, 0, 0, 0, 0],
      [67, 0, 71, 0, 78, 76, 0, 0],
      [74, 0, 71, 69, 0, 0, 0, 0],
      [64, 0, 69, 0, 73, 71, 69, 0],
      [66, 0, 0, 0, 62, 0, 0, 0],
    ],
    0.016,
    [0, 2, 3, 6],
  ),
  village: theme(
    'Welcome to Pinehaven',
    86,
    'GDABGEAD',
    [
      [71, 0, 74, 0, 78, 76, 74, 0],
      [69, 0, 66, 0, 0, 64, 66, 69],
      [73, 0, 76, 0, 71, 0, 69, 0],
      [66, 0, 62, 0, 0, 0, 0, 69],
      [71, 74, 78, 0, 79, 0, 78, 74],
      [76, 0, 71, 0, 67, 0, 66, 64],
      [69, 0, 73, 0, 76, 0, 74, 73],
      [74, 0, 0, 0, 0, 0, 66, 69],
    ],
    0.012,
    [0, 2, 4, 5, 6],
  ),
  pines: theme(
    'Beyond the Pines',
    94,
    'EBGDFBES',
    [
      [64, 67, 71, 0, 78, 0, 76, 0],
      [0, 74, 69, 0, 66, 0, 0, 62],
      [67, 0, 69, 71, 74, 0, 71, 0],
      [69, 0, 0, 0, 66, 0, 69, 0],
      [73, 0, 76, 0, 78, 0, 81, 0],
      [0, 78, 74, 0, 71, 69, 0, 0],
      [67, 71, 76, 0, 78, 76, 71, 0],
      [69, 0, 0, 0, 0, 0, 0, 0],
    ],
    0.019,
    [0, 1, 3, 4, 6, 7],
  ),
  machines: theme(
    'Machines and Memories',
    78,
    'BFGDEBSA',
    [
      [66, 0, 0, 69, 0, 71, 0, 0],
      [0, 0, 73, 0, 69, 0, 0, 0],
      [67, 0, 74, 0, 0, 71, 0, 0],
      [66, 0, 0, 0, 0, 0, 0, 0],
      [64, 0, 0, 67, 71, 0, 0, 0],
      [66, 0, 0, 74, 0, 73, 71, 0],
      [69, 0, 0, 0, 64, 0, 62, 0],
      [61, 0, 0, 0, 0, 0, 0, 0],
    ],
    0.022,
    [0, 2, 3, 5, 6],
  ),
  frequency: theme(
    'The Forgotten Frequency',
    58,
    'BECGEBFS',
    [
      [71, 0, 0, 0, 0, 0, 66, 0],
      [0, 0, 64, 0, 0, 0, 0, 0],
      [67, 0, 0, 0, 71, 0, 76, 0],
      [74, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 71, 0, 78, 0, 0, 0],
      [0, 74, 0, 0, 69, 0, 0, 0],
      [61, 0, 0, 0, 64, 0, 0, 0],
      [62, 0, 0, 0, 0, 0, 0, 0],
    ],
    0.024,
    [0, 5],
  ),
  clouds: theme(
    'Above the Clouds',
    66,
    'GDBAEGSA',
    [
      [0, 0, 74, 0, 78, 0, 81, 0],
      [76, 0, 0, 74, 0, 69, 0, 0],
      [71, 0, 0, 0, 74, 0, 78, 0],
      [76, 0, 0, 0, 0, 0, 0, 0],
      [79, 0, 78, 0, 76, 0, 71, 0],
      [74, 0, 0, 71, 69, 0, 67, 0],
      [64, 0, 69, 0, 74, 0, 0, 0],
      [73, 0, 0, 0, 0, 0, 0, 0],
    ],
    0.032,
    [0, 3, 4, 6],
  ),
  signal: theme(
    'The Last Signal',
    60,
    'DBGEGFSD',
    [
      call,
      [66, 0, 0, 0, 69, 71, 0, 0],
      [74, 0, 78, 0, 81, 0, 0, 0],
      [79, 0, 78, 76, 0, 71, 0, 0],
      [67, 0, 74, 0, 71, 0, 69, 0],
      [66, 0, 0, 0, 64, 0, 61, 0],
      [62, 0, 64, 0, 69, 0, 0, 0],
      [62, 0, 0, 0, 0, 0, 0, 0],
    ],
    0.035,
    [0, 2, 5, 6],
  ),
  home: theme(
    'Every Light Has a Story',
    80,
    'DGBAEGAD',
    [
      call,
      [71, 0, 74, 78, 79, 0, 78, 0],
      [74, 0, 69, 0, 71, 0, 74, 0],
      [76, 0, 0, 0, 0, 0, 0, 0],
      [67, 0, 71, 74, 76, 0, 78, 0],
      [79, 0, 78, 0, 74, 0, 71, 0],
      [69, 0, 73, 0, 76, 0, 81, 0],
      [74, 0, 0, 0, 66, 0, 62, 0],
    ],
    0.029,
    [0, 2, 3, 4, 6, 7],
  ),
}
export type Theme = keyof typeof score
export function voice(
  out: AudioNode,
  t: number,
  hz: number,
  volume: number,
  attack: number,
  tail: number,
  type: OscillatorType = 'sine',
  end?: number,
) {
  const c = out.context,
    o = c.createOscillator(),
    g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(hz, t)
  if (end) o.frequency.exponentialRampToValueAtTime(end, t + attack + tail)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(volume, t + attack)
  g.gain.exponentialRampToValueAtTime(0.00001, t + attack + tail)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + attack + tail + 0.01)
}
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12)
export function piano(out: AudioNode, t: number, m: number, v: number, d: number) {
  const f = hz(m)
  // Felt hammer and a slightly stretched, beating pair of strings.
  voice(out, t, f, v * 0.72, 0.011, d)
  voice(out, t + 0.004, f * 1.0021, v * 0.35, 0.019, d * 1.14)
  voice(out, t, f * 2.002, v * 0.25, 0.006, d * 0.61)
  voice(out, t, f * 3.007, v * 0.12, 0.004, d * 0.29)
  voice(out, t, f * 5.019, v * 0.045, 0.002, 0.19)
}
export const duration = (id: Theme) => 240 / score[id].bpm
export function bar(out: AudioNode, id: Theme, index: number, time: number) {
  const s = score[id],
    i = index % 8,
    ch = chords[s.harmony[i]],
    beat = duration(id) / 8
  const variation = Math.floor(index / 8) % 2
  const pan = out.context.createStereoPanner()
  pan.pan.value = -0.23
  pan.connect(out)
  piano(pan, time, ch[0], 0.102, beat * 13)
  for (let j = 1; j < 4; j++) {
    const f = hz(ch[j])
    voice(out, time, f * 0.997, s.strings, beat * 3, beat * 13, 'triangle')
    voice(out, time + 0.03, f * 1.003, s.strings * 0.85, beat * 3.8, beat * 15)
  }
  for (const [k, step] of s.pattern.entries()) {
    const m = ch[1 + (([0, 1, 2, 1, 3, 2][k] + variation) % 4)]
    piano(pan, time + step * beat + 0.018, m, 0.046 - (k % 3) * 0.006, beat * 6)
  }
  const right = out.context.createStereoPanner()
  right.pan.value = 0.19
  right.connect(out)
  s.lines[i].forEach((m, k) => {
    if (!m) return
    const t = time + beat * k + (k % 2 ? 0.024 : 0.008)
    piano(right, t, m, 0.142 - k * 0.006, beat * (k === 0 ? 11 : 8))
    if (variation && k % 4 === 0) piano(pan, t + 0.04, m - 12, 0.052, beat * 9)
  })
  if (id === 'machines' || id === 'pines')
    for (const k of [0, 3, 4, 6]) voice(out, time + k * beat, 147, 0.034, 0.003, 0.14, 'triangle', 68)
}
export function hall(c: BaseAudioContext, out: AudioNode) {
  const input = c.createGain(),
    delay = c.createDelay(),
    echo = c.createGain(),
    low = c.createBiquadFilter()
  delay.delayTime.value = 0.337
  echo.gain.value = 0.21
  low.frequency.value = 1650
  input.connect(out)
  input.connect(delay).connect(low).connect(echo).connect(out)
  echo.connect(delay)
  return input
}
