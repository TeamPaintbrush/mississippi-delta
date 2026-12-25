// Ghost hamlet: an optional side base, two waves of 3 and 4. Positions are [x, z, floor height] in metres. See ../../shared/waves.js.
export const FY = .57
export const PLAN = {
  note: 'Nobody has to come here. One road in, the same road out. Leave your car pointing the way you came.',
  list: [
    { title: 'Somebody is home', color: 0xe0483a, zone: [22, 8, 32, 16, 0], when: 'you reach the loop.', warn: 'a dog barks once and stops.',
      people: [{ id: '1A', who: 'Loop house', from: [8, 1, FY], to: [4, 9.4, 0], how: 'through the broken front to the coupe' }, { id: '1B', who: 'Behind the chimney', from: [30, -24, 0], to: [27, -17, 0], how: 'round the old chimney' }, { id: '1C', who: 'Creek blind', from: [2, -23, 0], to: [-6, -13.6, 0], how: 'up the bank to the log' }], next: 'smoke from the chimney of the last house on the left.' },
    { title: 'The last house', color: 0xe8902c, zone: [-48, 8, -38, 16, 0], when: 'you stop outside the last house.', warn: 'the smoke is still coming. The talking has stopped.',
      people: [{ id: '2A', who: 'Last house', from: [-46, 28, FY], to: [-47.4, 18, FY], how: 'to the porch rail' }, { id: '2B', who: 'Root cellar', from: [-66, 29, .07], to: [-57, 20, 0], how: 'out of the mound' }, { id: '2C', who: 'Long house', from: [-34, 0, FY], to: [-31, -7.4, 0], how: 'out of the front, round by the back lane' }, { id: '2D', who: 'The road behind you', from: [44, 24, 0], to: [20, 12, 0], how: 'comes out of the trees to close the way out' }], next: 'drive the loop. It brings you back to the road.' }],
  after: 'a page of names and dates under the bed in the last house. Two of the names are from the county.',
}
export const CAMS = [[[[-10, 24, 44], [16, 0, -4]], { hide: ['r'] }], [[[-30, 26, 50], [-46, 0, 12]], { hide: ['r'] }]]
