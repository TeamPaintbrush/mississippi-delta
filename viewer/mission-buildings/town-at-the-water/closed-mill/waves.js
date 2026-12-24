// Closed mill: three waves of 4, 5 and 5, the largest fight before the pier.
// Positions are [x, z, floor height] in metres. See ../../shared/waves.js.
import { FY, L2, L3, RF } from './size.js'
export const PLAN = {
  note: 'A meeting that goes wrong. The player can watch it from the catwalk or the attic, or walk in and sit down. Sizes are 4, 5 and 5: larger than the boat shed, smaller than the pier.',
  list: [
    { title: 'The meeting goes wrong', color: 0xe0483a, zone: [-11.5, -7, -5, -.6, FY],
      when: 'you walk up to the table, or somebody sees you watching from above.', warn: 'the talking stops, and a chair falls over.',
      people: [
        { id: '1A', who: 'At the table', from: [-10.4, -4.2, FY], to: [-12.2, -8.4, FY], how: 'behind the log carriage' },
        { id: '1B', who: 'By the bay', from: [-9, 8, FY], to: [-7, 3, FY], how: 'to the crates by the inner wall' },
        { id: '1C', who: 'Belt passage', from: [0, -9, FY], to: [-4.6, -7.8, FY], how: 'through the wide opening to the crate stack' },
        { id: '1D', who: 'Catwalk', from: [0, 1, L2], to: [-10, 1, L2], how: 'out of the stairwell onto the catwalk. In the open, so an easy first shot' }],
      next: 'the way to the front is quiet for a moment. The stairwell door is the nearest cover.' },
    { title: 'Down through the floors', color: 0xe8902c, zone: [-2.8, -5.8, 2.8, 1.8, FY],
      when: 'you go into the stairwell, or three of the first four are down.', warn: 'boots on the roof, then dust from the ceiling.',
      people: [
        { id: '2A', who: 'Roof lookout', from: [10, 6.8, RF], to: [1.4, 1, L3], how: 'down the stairwell from the roof to the third-floor landing' },
        { id: '2B', who: 'Attic', from: [-16, 6, L3], to: [-7.4, 5.4, L3], how: 'to the crates at the rail, straight above the saw floor' },
        { id: '2C', who: 'Sorting floor', from: [16.6, -12.2, L2], to: [6.4, -6, L2], how: 'behind the lumber stacks' },
        { id: '2D', who: "Foreman's office", from: [14, 7, L2], to: [4.2, .6, L2], how: 'out of the office to the stairwell door' },
        { id: '2E', who: 'Boiler room', from: [16, -4.4, FY], to: [5, 0, FY], how: 'round by the east passage to the foot of the stairs' }],
      next: 'the second floor is yours. The windows on the north side show lights on the pond. A save point goes here.' },
    { title: 'Up from the pond', color: 0xa35ad0, zone: [-17.7, -13.7, -5, -12.3, L2],
      when: 'you reach the gallery or the pond doors.', warn: 'an engine cuts out, and the old conveyor starts to creak.',
      people: [
        { id: '3A', who: 'First boat', from: [11.9, -36.6, .75], to: [1.8, -8.4, FY], how: 'along the landing and in at the pond doors' },
        { id: '3B', who: 'Conveyor, first', from: [-22, -40.6, .2], to: [-14, -13, L2], how: 'along the low walkway and up the conveyor to the gallery' },
        { id: '3C', who: 'Second boat', from: [-25.7, -32.6, .75], to: [-16.6, 5.8, FY], how: 'round the west side and in at the yard doors' },
        { id: '3D', who: 'East side', from: [38, 11, 0], to: [12, 0, FY], how: 'from the dry warehouse to the east doors' },
        { id: '3E', who: 'Sol Dean', from: [-13.4, 24, 0], to: [-11, 11.4, FY], how: 'from the van to the loading bay. Has the case. Runs for the log road if you let the bay go quiet' }],
      next: 'the log road is open. A player on foot can leave that way without passing the cars.' }],
  after: 'the case and the pay office papers both point to the cold storage pier. The county cars take a while to get here, and they come by the front road.',
}
export const CAMS = [[[[4, 26, 20], [-9, 1, -2]], { hide: ['r', 'u'], }], [[[30, 34, 24], [4, 6, -2]], { hide: ['r'] }], [[[-4, 40, -56], [-2, 1, -12]], { hide: ['r'] }]]
