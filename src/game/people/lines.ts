import type { Speaker, Resident } from './cast'
import type { Place } from '../world/maps'
export interface Page {
  speaker?: Speaker
  text: string
  smile?: boolean
  choices?: { label: string; pages: Page[] }[]
}
export interface Script {
  first: Page[]
  again: Page[]
  condition?: string
  alternate?: Page[]
}
const say = (speaker: Speaker, text: string, smile = false): Page => ({ speaker, text, smile })
const short = (id: Resident, first: string, again: string): Script => ({
  first: [say(id, first, true)],
  again: [say(id, again)],
})
export const scripts: Record<Resident, Script> = {
  mira: {
    first: [
      say(
        'mira',
        'There you are, {name}! Welcome to Pinehaven. I’m Mira. I kept the kettle on for you. Well, I tried.',
        true,
      ),
      say('player', 'The telegram said the storm took out the power. Still dark up here?'),
      say(
        'mira',
        'It comes and goes. We asked for an engineer after the bakery lost three batches of bread in one morning.',
      ),
      say(
        'mira',
        'Professor Rowan’s down at the hydro station with the generator. Take the east path into the village first. Luna saved you a roll.',
        true,
      ),
    ],
    again: [
      say(
        'mira',
        'The path east leads to Pinehaven. Keep going to the forest, then take the south trail for the hydro station.',
        true,
      ),
    ],
    condition: 'met.luna',
    alternate: [
      say(
        'mira',
        'Luna sent a tin of rolls down. I’ve hidden two from the night porter. That’s me, unfortunately.',
        true,
      ),
    ],
  },
  rowan: {
    first: [
      say(
        'rowan',
        'Sit a moment. When I was small, I could feel this machine through the soles of my shoes.',
      ),
      {
        ...say('rowan', 'There. Hear that little break in the hum?'),
        choices: [
          {
            label: 'Just before the splash?',
            pages: [
              say(
                'rowan',
                'Exactly. The river keeps time better than we do. That gap only appeared after the storm.',
                true,
              ),
            ],
          },
          {
            label: 'I hear the river.',
            pages: [
              say(
                'rowan',
                'So did I, my first week. The generator usually sings one long note beneath it. Today it keeps catching its breath.',
              ),
            ],
          },
        ],
      },
    ],
    again: [
      say(
        'rowan',
        'Ren’s written down every interruption in the control room. Even the one I slept through.',
      ),
    ],
  },
  elias: {
    first: [
      say('elias', 'If you’ve brought another dead motor, it can take a number.'),
      say('player', 'I came to borrow a pair of gloves.'),
      say('elias', 'Top drawer. The lined ones. And take the hand warmers before I change my mind.', true),
    ],
    again: [say('elias', 'Luna’s grinder works again. She paid me in decaf. We’re having words.')],
  },
  finn: {
    first: [
      say(
        'finn',
        'Race you to the lake! Actually, wait. You’ll miss the little trail above the west bridge.',
        true,
      ),
      say(
        'finn',
        'There’s a bench up there. On a clear night you can count the lights all the way back to the station.',
      ),
    ],
    again: [say('finn', 'Kit says my shortcuts are longer. They are. That’s the good bit.', true)],
  },
  luna: {
    first: [
      say(
        'luna',
        'One warm roll, wrapped for the road. Mira called ahead. She calls ahead for everyone.',
        true,
      ),
      {
        ...say('luna', 'Which would you like with it?'),
        choices: [
          {
            label: 'Coffee, please.',
            pages: [
              say(
                'luna',
                'Elias fixed the grinder. I caught him testing it with a handful of lentils. This batch is safe, I promise.',
                true,
              ),
            ],
          },
          {
            label: 'A story.',
            pages: [
              say(
                'luna',
                'This was the reading room. Evelyn used to bring little Iris here on snowy nights. They drew whole galaxies in the steamed-up windows.',
              ),
            ],
          },
        ],
      },
    ],
    again: [
      say('luna', 'We leave a table by the stove for the night shift. Help yourself to a chair.', true),
    ],
  },
  arthur: {
    first: [
      say('arthur', 'Mind the chalk marks. I’ve walked this line twice since dawn.'),
      say(
        'arthur',
        'The lamps on one street dim while the next street stays bright. I’d like to give Rowan a better answer than “sometimes.”',
      ),
    ],
    again: [say('arthur', 'Pole twelve is the one with a knitted scarf. Sol thinks it looks cold.')],
  },
  nora: {
    first: [
      say('nora', 'Shh. Three ticks, a long breath, then three more. My radio only does it near this wall.'),
      say('player', 'Could it be interference from the grid?'),
      say('nora', 'I thought so too. Then the whole valley went dark and the ticks kept coming.', true),
    ],
    again: [say('nora', 'I tried tapping back. A woodpecker answered. Progress!', true)],
    condition: 'read.field',
    alternate: [
      say(
        'nora',
        'Evelyn marked the quiet intervals too? Oh, I like her. Everyone else writes down the noisy bits.',
        true,
      ),
    ],
  },
  iris: {
    first: [
      say('iris', 'Would you close the door gently? The telescope takes a while to settle.'),
      say(
        'iris',
        'My mother, Evelyn, could tell who’d come up the stairs from the wobble in a star. I still catch myself looking for hers.',
      ),
    ],
    again: [
      say(
        'iris',
        'The lake looks like a second sky tonight. It’s easier to find the constellations in the water.',
      ),
    ],
    condition: 'met.nora',
    alternate: [
      say(
        'iris',
        'Nora heard it too? Please ask her to keep the original tape. Even the silence at the beginning.',
      ),
    ],
  },
  pip: short(
    'pip',
    'I packed one shirt and a concertina. Guess which one Mira made me put away.',
    'My train’s late. I’ve got time for a very quiet waltz.',
  ),
  tess: short(
    'tess',
    'When the till goes out I write the totals on paper bags. People bring them back on payday.',
    'If you see Arthur, his order of pencils finally came in.',
  ),
  sol: short(
    'sol',
    'Before the wires went up, we hung lanterns along the square. You could tell who was courting by the long way they walked home.',
    'I still take the long way.',
  ),
  kit: short(
    'kit',
    'That split pine survived the storm. Two owlets in the hollow, both asleep through the whole thing.',
    'Finn’s taken the scenic route again. Pack a lunch.',
  ),
  ren: short(
    'ren',
    'Two bowls of soup, one spoon. Rowan used the other one to prop a window open.',
    'I’ll bring sandwiches tomorrow.',
  ),
  bea: short(
    'bea',
    'I came up for sunrise. Got fog instead. I’m giving sunset a chance.',
    'How far back down to that café?',
  ),
}
export function pagesFor(id: Resident, region: Place, state: Map<string, boolean>) {
  const script = scripts[id]
  if (id === 'finn' && region === 'lake')
    return [
      say(
        'finn',
        'You made it! Stand still on the dock. If the wind drops, the mountain meets its twin.',
        true,
      ),
    ]
  if (!state.get('met.' + id)) return script.first
  if (script.condition && script.alternate && state.get(script.condition)) return script.alternate
  return script.again
}
