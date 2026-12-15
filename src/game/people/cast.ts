import type { Place, Point } from '../world/maps'

export const cast = {
  mira: ['Mira', 'Stationmaster', 'Keeps a lamp burning for the last train.'],
  rowan: ['Professor Rowan', 'Electrical engineer', 'Listens to the generator from the steps outside.'],
  elias: ['Elias', 'Mechanic', 'Has a soft spot for anyone with cold hands.'],
  finn: ['Finn', 'Trail guide', 'Splits his time between the forest and Mirror Lake.'],
  luna: ['Luna', 'Café owner', 'Her café used to be the village reading room.'],
  arthur: ['Arthur', 'Grid technician', 'Numbers every pole and knows who lives beneath it.'],
  nora: ['Nora', 'Radio enthusiast', 'Heard a pattern in the static by the old laboratory.'],
  iris: ['Iris', 'Astronomer', 'Evelyn’s daughter keeps watch at Frostpeak.'],
  evelyn: ['Dr. Evelyn', 'Research archive', 'A missing scientist. Her notes turn up all over the valley.'],
  pip: ['Pip', 'Railway passenger', 'Travels with a very opinionated concertina.'],
  tess: ['Tess', 'Shopkeeper', 'Trades on trust when the till goes dark.'],
  sol: ['Sol', 'Retired postmaster', 'Remembers Pinehaven before the power lines.'],
  kit: ['Kit', 'Forester', 'Knows which pines still shelter owls.'],
  ren: ['Ren', 'Plant attendant', 'Brings lunch to the generator shift.'],
  bea: ['Bea', 'Mountain traveller', 'Climbs for the view and the promise of coffee.'],
  player: ['You', 'Visiting engineer', ''],
} as const
export type Speaker = keyof typeof cast
export type Resident = Exclude<Speaker, 'player' | 'evelyn'>
export type Direction = 'up' | 'down' | 'left' | 'right'
export interface Person {
  id: Resident
  name: string
  sprite: string
  portrait: Speaker
  region: Place
  spawn: Point
  facing: Direction
  patrol?: Point
  radius: number
  dialogue: Resident
  requires?: string
}
function local(
  id: Resident,
  region: Place,
  spawn: Point,
  facing: Direction = 'down',
  patrol?: Point,
): Person {
  return {
    id,
    name: cast[id][0],
    sprite: id,
    portrait: id,
    region,
    spawn,
    facing,
    patrol,
    radius: 32,
    dialogue: id,
  }
}
export const residents: Person[] = [
  local('mira', 'station', [395, 185], 'left'),
  local('pip', 'waiting', [279, 155], 'left', [339, 155]),
  local('sol', 'village', [319, 235], 'right', [365, 235]),
  local('luna', 'cafe', [201, 143], 'right'),
  local('tess', 'store', [320, 141], 'left'),
  local('elias', 'workshop', [209, 144], 'right'),
  local('finn', 'forest', [290, 229], 'right'),
  local('finn', 'lake', [416, 361], 'left'),
  local('kit', 'forest', [197, 249], 'right', [219, 249]),
  local('rowan', 'hydro', [312, 226], 'left'),
  local('ren', 'turbine', [280, 139], 'left', [216, 139]),
  local('arthur', 'grid', [300, 231], 'left', [350, 231]),
  local('nora', 'research', [421, 235], 'left'),
  local('bea', 'summit', [379, 219], 'right', [342, 219]),
  local('iris', 'observatory', [272, 145], 'left'),
]
