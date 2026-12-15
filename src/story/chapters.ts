import type { Place } from '../game/world/maps'
import type { Speaker } from '../game/people/cast'
import type { Page } from '../game/people/lines'
import { units, type Id } from '../instruments/model'

export type Sample = 'supply' | 'motor' | 'star' | 'delta' | 'baseline' | 'tuned' | 'single' | 'three'
export interface Step {
  place: Place
  task: string
  contact?: string
  pages?: Page[]
  instrument?: Id
  sample?: Sample
  confirm?: Sample
}
interface Chapter {
  id: string
  chapter: string
  title: string
  description: string
  steps: Step[]
  specs?: string
  hint?: string
  response?: Page[]
}
const say = (speaker: Speaker, text: string, smile = false): Page => ({ speaker, text, smile })
const meet = (place: Place, contact: string, task: string, ...pages: Page[]): Step => ({
  place,
  contact,
  task,
  pages,
})
const test = (instrument: Id, sample: Sample, task: string): Step => ({
  instrument,
  sample,
  task,
  place: units[instrument].place,
})
const restore = (instrument: Id, confirm: Sample, task: string): Step => ({
  instrument,
  confirm,
  task,
  place: units[instrument].place,
})
// Ordered chapters form a linear prerequisite chain. Every step requires its entire prefix.
export const chapters: Chapter[] = [
  {
    id: 'arrival',
    chapter: 'Prologue',
    title: 'A Letter from the Mountains',
    description: 'Find out who sent for you.',
    steps: [meet('station', 'mira', 'Speak to Mira on the platform')],
  },
  {
    id: 'generator',
    chapter: 'I',
    title: 'A Village Without Light',
    description: 'Bring the first lights back to Pinehaven.',
    specs: '230 V RMS · 50 Hz',
    hint: 'RMS describes effective voltage. Peak is the crest, peak-to-peak spans both extremes. A period is one cycle.',
    steps: [
      meet(
        'hydro',
        'rowan',
        'Meet Rowan by the powerhouse',
        say(
          'rowan',
          'Welcome, {name}. Put your hand on this rail. Even through my gloves I can feel the gaps in the hum.',
        ),
        say(
          'rowan',
          'The night train comes in soon. Mira has been walking the platform with a lantern so people can see the step down.',
        ),
        say(
          'rowan',
          'Try AC-01 in the control room behind me. Set 230 V RMS and 50 Hz, then Calculate. Look for a steady twenty milliseconds per cycle.',
        ),
      ),
      test('AC-01', 'supply', 'Check AC-01 · left console'),
      restore('AC-01', 'supply', 'Restore generator'),
    ],
    response: [
      say(
        'rowan',
        'There it is. A steady beat you can feel in your boots. Mira says the lamps are on!',
        true,
      ),
      say(
        'rowan',
        'Elias is still turning the workshop lathe by hand. Cross back through Distribution and head north. Look for the mill in the southeast of town.',
      ),
    ],
  },
  {
    id: 'machines',
    chapter: 'II',
    title: 'The Silent Machines',
    description: 'Get the workshop turning again.',
    specs: 'RL · 100 V RMS · 50 Hz · 30 Ω · 127.323954 mH',
    hint: 'Resistance converts electrical energy to heat. Inductance resists changes in current. Impedance combines resistance and reactance. Phase tells how far apart the waves peak. Current lags in RL and leads in RC.',
    steps: [
      meet(
        'workshop',
        'elias',
        'Find Elias · workshop',
        say('elias', 'Need a bearing for the bakery mixer. Could file one by hand. Might be done by spring.'),
        say(
          'elias',
          'Try the analyzer on the lower desk. Choose RL for the winding. The plate says 100 V, 50 Hz, 30 ohms and 127.323954 mH.',
        ),
        say('elias', 'Watch the current crest a little after the voltage. The coil takes its time.'),
      ),
      test('CA-02', 'motor', 'Analyze motor · CA-02'),
      restore('CA-02', 'motor', 'Repair motor'),
    ],
    response: [
      say('elias', 'That’ll do.', true),
      say('elias', 'Here. First bearing off the lathe. Still warm. Thanks, {name}.'),
      say(
        'elias',
        'The far houses still go dark together. Finn checked the lines in Pine Forest. Ask him how to get through to Arthur.',
      ),
    ],
  },
  {
    id: 'network',
    chapter: 'III',
    title: 'Power Across the Valley',
    description: 'Compare both loads and bring the outlying houses online.',
    specs: '400 V line-to-line RMS · 50 Hz · per phase 20 Ω, 0 mH, 0 µF',
    hint: 'Compare line current and total watts for the same line voltage and phase impedance. Arthur’s equipment is rated for Star.',
    steps: [
      meet(
        'forest',
        'finn',
        'Find Finn · west forest path',
        say(
          'finn',
          'See those red ribbons? I tied one wherever the branches came down. A hundred yards of my best kite tail.',
        ),
        say(
          'finn',
          'The trail south is clear. Follow it to Hydro, then west to Distribution. Arthur’s by the control room.',
        ),
      ),
      meet(
        'grid',
        'arthur',
        'Meet Arthur by Distribution',
        say(
          'arthur',
          'I’ve put names beside the pole numbers. Number eight is the clinic. Nine is my dad’s place. He likes to read very late.',
        ),
        say(
          'arthur',
          'PG-03 can model both connections. Try Star first, then Delta. Same 400 V line to line, 50 Hz. Only 20 ohms in each phase. Zero L and C.',
        ),
        say(
          'arthur',
          'Compare the line currents. Our equipment calls for Star, so switch back before you confirm.',
        ),
      ),
      test('PG-03', 'star', 'Measure Star · PG-03'),
      test('PG-03', 'delta', 'Compare Delta · PG-03'),
      restore('PG-03', 'star', 'Confirm Star operation'),
    ],
    response: [
      say(
        'arthur',
        'Eight is steady. And there goes nine. He’s pulled his chair right up to the window. Good work.',
        true,
      ),
      say(
        'nora',
        'Arthur? It’s Nora. With the power steady I can hear it clearly now. Three notes, then a pause. Just like the night before the storm.',
      ),
      say('nora', '{name}, meet me at the old research building, past Mirror Lake. Bring a pencil.'),
    ],
  },
  {
    id: 'receiver',
    chapter: 'IV',
    title: 'The Forgotten Frequency',
    description: 'Follow the repeated call through Evelyn’s research.',
    specs: '100 V RMS · 10 Ω · 100 mH · 100 µF · start at 40 Hz',
    hint: 'Read f₀ at the peak. Set Operating close to it or center Fine tuning. Within 0.1% counts as near resonance. This ideal series circuit models tuning only.',
    steps: [
      meet(
        'research',
        'nora',
        'Meet Nora beside the ruins',
        say(
          'nora',
          'I used to wait for the weather report just to hear another voice. One night three notes came through instead.',
        ),
        say(
          'nora',
          'Dr. Evelyn was building a radio link for snowbound villages. Her papers stop mid-sentence. But something up there still calls every night.',
        ),
        say(
          'nora',
          'Her notebook’s on the crate to the right of the hatch. Then look downstairs. There’s a photo on the back desk.',
        ),
      ),
      meet('research', 'field', 'Read field notebook · east crate'),
      meet('underground', 'print', 'Inspect photo · back right desk'),
      test('RF-04', 'baseline', 'Run RF-04 at 40 Hz'),
      test('RF-04', 'tuned', 'Tune RF-04 to the peak'),
      restore('RF-04', 'tuned', 'Lock signal'),
    ],
    response: [
      say(
        'evelyn',
        '…automatic call, Frostpeak Observatory. Full recording on the summit archive. Leave a space after the third note…',
      ),
      say(
        'nora',
        'A repeating station call! The transmitter kept its own clock all those years. And Finn just radioed. The summit trail is clear.',
      ),
      say('nora', 'Iris is up there. Tell her we heard her mother.'),
    ],
  },
  {
    id: 'archive',
    chapter: 'V',
    title: 'The Last Signal',
    description: 'Calibrate the monitor so Iris can open the recording.',
    specs: 'Single · 230 V RMS, 5 A RMS, +30° · Three · 230 V phase RMS, balanced 120° · both 50 Hz',
    hint: 'In Single, positive phase means current lags voltage. Three shows three phase voltages spaced by a third of a cycle. Calibration lets the archive run.',
    steps: [
      meet(
        'observatory',
        'iris',
        'Speak to Iris by the desk',
        say(
          'iris',
          'You heard the three notes too? Mum used to whistle them on the stairs so I’d know it was her coming home.',
        ),
        say(
          'iris',
          'The archive won’t start until the monitor passes both checks. Single compares voltage and current. Three checks the timing of three voltages.',
        ),
        say(
          'iris',
          'The settings are on OS-05. Once it’s calibrated we can play the recording from disk. Will you stay and listen with me?',
        ),
      ),
      test('OS-05', 'single', 'Check Single · OS-05'),
      test('OS-05', 'three', 'Check Three · OS-05'),
      restore('OS-05', 'three', 'Retrieve recording'),
    ],
    response: [
      {
        text: 'A chair scrapes across a wooden floor. Three notes, slightly off key. Then a small, familiar cough.',
      },
      say('iris', 'Oh. That’s Mum.'),
      say(
        'evelyn',
        'Test forty-seven. Iris, if you’re keeping score, that’s forty-six times I’ve read the weather to an empty room.',
      ),
      say(
        'evelyn',
        'Tonight a man on the far side of the ridge answered. He asked if the last train had come in. His daughter was on it.',
      ),
      say(
        'evelyn',
        'I ran to the window. There she was, dragging a red case through the snow. I got to tell him she was home.',
      ),
      say(
        'evelyn',
        'That’s what I wanted these little stations for. A way to say “I’m here” when the pass is closed.',
      ),
      say('evelyn', 'Now I’ll leave a little quiet. Someone might want to answer.'),
      say('iris', 'I thought she’d never got through. All those years I called it her unfinished work.'),
      say(
        'iris',
        'Let’s go down, {name}. I want to ask Sol where we could put a microphone in the village.',
        true,
      ),
    ],
  },
  {
    id: 'home',
    chapter: 'Epilogue',
    title: 'Every Light Has a Story',
    description: 'See who answers in Pinehaven.',
    steps: [
      meet(
        'village',
        'sol',
        'Join Sol in the village square',
        say(
          'sol',
          'A microphone? Here on the old post counter. I spent thirty winters carrying letters over that pass. I’d love a night off.',
          true,
        ),
        say('iris', 'I’ll take the first shift. Thank you, {name}. Now I know why she left that pause.'),
        {
          text: 'Outside, lamps shine all the way to the railway. Iris whistles three notes into the microphone and waits.',
        },
        { text: 'Across the ridge, someone whistles them back.' },
      ),
    ],
  },
]
export const route = chapters.flatMap((mission) => mission.steps.map((step) => ({ mission, step })))
export const thanks: Partial<Record<Speaker, string>> = {
  mira: 'I could see every face on the platform tonight. Even the ones trying to sneak past without a ticket.',
  sol: 'I can read the small print on my letters again. Thank you.',
  luna: 'The mixer works! There’s flour on the ceiling again. I missed that.',
  tess: 'The till remembers every sale. I still keep a pencil behind my ear.',
  rowan: 'A steady hum. Even the little paper bird on the gauges is sitting still.',
  elias: 'Saved you a roll. Had to stand in line for it.',
  arthur: 'Every street on my board is lit. Thanks for getting us through.',
  nora: 'Someone across the pass just asked for a song. I think we’ve started a radio station.',
  iris: 'We take turns listening now. I keep the window open, like she did.',
}
