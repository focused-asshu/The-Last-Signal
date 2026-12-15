import type { Place, Point } from './maps'
import type { Speaker } from '../people/cast'
export interface Discovery {
  id: string
  place: Place
  at: Point
  title: string
  text: string
  speaker?: Speaker
}
const entry = (
  id: string,
  place: Place,
  at: Point,
  title: string,
  text: string,
  speaker?: Speaker,
): Discovery => ({ id, place, at, title, text, speaker })
export const discoveries = [
  entry(
    'timetable',
    'waiting',
    [202, 94],
    'Railway timetable',
    'The last train is pencilled in twice. Beside the later time Mira has written “Wait for the hospital shift.”',
  ),
  entry(
    'cases',
    'station',
    [499, 183],
    'Brass luggage tag',
    'A suitcase marked PINEHAVEN ORCHESTRA. The corner has a dent exactly the size of a teacup.',
  ),
  entry(
    'board',
    'village',
    [273, 186],
    'Village notices',
    'Lantern walk postponed until the bridge is clear. Bring spare candles to the café. No more turnips, please.',
  ),
  entry(
    'letter',
    'cottage',
    [321, 112],
    'Welcome letter',
    'The roof ticks as the snow melts. The floorboard by the bed squeaks in F sharp. Welcome home. — Mira',
  ),
  entry(
    'drawer',
    'workshop',
    [182, 117],
    'Tool drawer',
    'Every spanner has a painted outline. One empty space is labelled “Usually in Rowan’s pocket.”',
  ),
  entry(
    'book',
    'cafe',
    [141, 119],
    'Reading room register',
    'One borrower renewed The Winter Sky forty-six times. The last signature is in a child’s hand. Iris.',
  ),
  entry(
    'ledger',
    'store',
    [351, 119],
    'Shop ledger',
    'Six lanterns sold the morning after the storm. Someone paid for a seventh and left it by the door.',
  ),
  entry(
    'ridge',
    'forest',
    [246, 126],
    'Lookout bench',
    'A narrow gap in the pines frames the station roof. The bench is carved with a tiny map of the two bridges.',
  ),
  entry(
    'dock',
    'lake',
    [380, 187],
    'Dock inscription',
    'The high-water marks go back sixty winters. Beside the deepest cut someone drew a small boat full of stars.',
  ),
  entry(
    'wheel',
    'hydro',
    [479, 197],
    'Water wheel',
    'The paddles throw a fine mist across the path. An old enamel cup catches the spray, drop by drop.',
  ),
  entry(
    'log',
    'turbine',
    [348, 117],
    'Generator log',
    '02:14 — Lights dipped. 02:17 — Again. Same spacing as yesterday. Rowan circled both times in blue.',
  ),
  entry(
    'meters',
    'turbine',
    [214, 108],
    'Meter bank',
    'The glass is polished clean above each needle. A tiny paper bird is tucked between the gauges.',
  ),
  entry(
    'poles',
    'grid',
    [506, 205],
    'Line marker',
    'Arthur’s tags carry street names. The oldest still calls the square “Orchard Lane.”',
  ),
  entry(
    'radio',
    'dispatch',
    [405, 123],
    'Dispatch radio',
    'A strip of tape reads “Leave this channel clear after midnight. Nora is listening.”',
  ),
  entry(
    'field',
    'research',
    [543, 225],
    'Field notebook',
    'Measure the quiet between pulses. A pause can carry as much information as a sound. — E.',
    'evelyn',
  ),
  entry(
    'print',
    'underground',
    [338, 117],
    'Evelyn’s photograph',
    'Evelyn and Iris share one pair of headphones. On the back, a test card. RF-04 · 100 V RMS, 10 Ω, 100 mH, 100 µF. Start at 40 Hz. Find the peak.',
    'evelyn',
  ),
  entry(
    'view',
    'summit',
    [704, 170],
    'Mountain overlook',
    'The railway is a thread of silver below. From here the valley seems small enough to hold in one hand.',
  ),
  entry(
    'photo',
    'observatory',
    [246, 115],
    'Faded photograph',
    'Iris, age nine. First night at the telescope. She insisted the moon should get a turn looking back.',
    'evelyn',
  ),
  entry(
    'chart',
    'observatory',
    [202, 106],
    'Annotated star chart',
    'Two hands have marked the same star. One neat ink circle, one crooked crayon ring.',
  ),
  entry(
    'scope',
    'observatory',
    [105, 145],
    'Telescope',
    'A woollen mitten covers the eyepiece. Its partner hangs from a hook marked “Spare lens cap.”',
  ),
]
