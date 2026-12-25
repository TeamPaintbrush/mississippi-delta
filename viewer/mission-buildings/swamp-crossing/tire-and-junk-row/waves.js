// Tire and junk row: three waves of 4, 4 and 5. Positions are [x, z, floor height] in metres. See ../../shared/waves.js.
export const FY = .57, TOP = FY + 3.54
export const PLAN = {
  note: 'Close fighting. Nobody can see far, so sound matters more than aim. The garage is the safe way through; Junk Alley looks like one and is not.',
  list: [
    { title: 'Among the wrecks', color: 0xe0483a, zone: [-60, 20, -51, 31, 0], when: 'you reach the cars across the road.', warn: 'dogs, then a tire rolls out in front of you.',
      people: [{ id: '1A', who: 'Behind the van', from: [-36, 29.4, 0], to: [-40, 29.6, 0], how: 'round the burnt van' }, { id: '1B', who: 'Tire shop porch', from: [-62, 11.8, FY], to: [-57, 15, 0], how: 'off the porch' }, { id: '1C', who: 'Garage', from: [-34, 9.6, .1], to: [-27, 15.8, 0], how: 'out of the middle bay to the sandbags' }, { id: '1D', who: 'Tire shop roof', from: [-62, 4, TOP], to: [-61, 9, TOP], how: 'to the front of the roof' }], next: 'cut through the garage, or go round by the alley.' },
    { title: 'Through the garage', color: 0xe8902c, zone: [-40, 1, -28, 11, .1], when: 'you go into the garage.', warn: 'the back light goes out.',
      people: [{ id: '2A', who: 'Welding shop', from: [-5, 4, .1], to: [-14, 12, 0], how: 'to the coupe' }, { id: '2B', who: 'Scrap shed', from: [-40, -31, .1], to: [-37, -3, 0], how: 'through the fence gap to the back bays' }, { id: '2C', who: 'Car stacks', from: [-8, -30, 0], to: [-13, -5.4, 0], how: 'out through the gate to the crates' }, { id: '2D', who: 'Alley', from: [-70, -11, 0], to: [-57.4, -11.4, 0], how: 'behind the van' }], next: 'they fall back into the maze.' },
    { title: 'The maze', color: 0x3f7fd0, zone: [8, -28, 13, -18, 0], when: 'you go in among the tires.', warn: 'a whistle from the tower.',
      people: [{ id: '3A', who: 'First corner', from: [23, -24, 0], to: [17, -28, 0], how: 'one lane over' }, { id: '3B', who: 'Middle', from: [36, -31, 0], to: [23, -36, 0], how: 'round the north side to get behind you' }, { id: '3C', who: 'Far end', from: [45.8, -35.4, 0], to: [36, -25.4, 0], how: 'to the burnt van' }, { id: '3D', who: 'Scrap tower', from: [70, -28, 6.4], to: [70.6, -27, 6.4], how: 'sees over the walls. Calls out where you are' }, { id: '3E', who: 'Trailer', from: [60, 2, .57], to: [44, -12, 0], how: 'comes in from the alley side' }], next: 'the road to old main street is clear.' }],
  after: 'a list of plates in the back room matches the hijacked trucks.',
}
export const CAMS = [[[[-66, 26, 48], [-46, 0, 16]], {}], [[[-44, 40, 30], [-28, 0, -8]], { hide: ['r'] }], [[[14, 40, 6], [38, 0, -24]], { hide: ['r'] }]]
