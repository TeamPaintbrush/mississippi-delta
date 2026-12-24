// Boat repair shed: three waves of 3, 4 and 4, the sizes the game uses for its second alley fight (viewer/town/pursuit.js).
// Positions are [x, z, floor height] in metres. See ../../shared/waves.js.
import { FY, LY } from './size.js'
export const PLAN = {
  note: 'A straight shootout in three places: the boat lot, the shed, then the slip. Sizes are 3, 4 and 4, the same as the second alley fight in the game. Hulls stop bullets; the open lanes do not.',
  list: [
    { title: 'Among the hulls', color: 0xe0483a, zone: [-36, 34, -28, 41, 0],
      when: 'you come through the lot gate.', warn: 'a radio goes quiet somewhere between the boats, and a tarp moves.',
      people: [
        { id: '1A', who: 'Far lane', from: [-60, 9.6, 0], to: [-41.2, 15, 0], how: 'runs up the north lane to the end of the split hull' },
        { id: '1B', who: 'South lane', from: [-63, 31, 0], to: [-50.8, 26.4, 0], how: 'from the van to the stern of the leaning boat' },
        { id: '1C', who: 'Trawler deck', from: [-23, 24, 0], to: [-30.6, 24.4, 2.686], how: 'climbs the steps to the trawler deck. The best view on the lot, so deal with this one first' }],
      next: 'take the trawler deck yourself and you can see who is left. The gate to the shed is on the east side.' },
    { title: 'The shed opens up', color: 0xe8902c, zone: [-3, 6.4, 5, 11, 0],
      when: 'you reach the boat door, the side door or the lot doors.', warn: 'the crane chain rattles and the work lights go off.',
      people: [
        { id: '2A', who: 'Work floor', from: [12.2, -21.8, FY], to: [12.9, -4.6, FY], how: 'to the cabin boat on stands' },
        { id: '2B', who: 'West loft', from: [-13.4, -18.4, LY], to: [-12.2, -9.4, LY], how: 'along the loft to the crates at the rail' },
        { id: '2C', who: 'South loft', from: [15, 3.8, LY], to: [5.4, 3.4, LY], how: 'to the crates right above the boat door. Listen for boots' },
        { id: '2D', who: 'East yard', from: [44, -3, 0], to: [18, -6.6, FY], how: 'in through the yard doors, behind the timber' }],
      next: 'a quiet spell. Nobody comes up from the water until you pass the slip. A save point goes here.' },
    { title: 'From the water', color: 0xa35ad0, zone: [-9, -13, -3.4, -2.5, FY],
      when: 'you cross the work floor to either side of the slip.', warn: 'two engines cut out close by, and light moves on the water in the slip.',
      people: [
        { id: '3A', who: 'First boat', from: [-9.7, -34.6, .75], to: [-8.2, -21.4, FY], how: 'off the blue work boat, down the west dock and in at the dock doors' },
        { id: '3B', who: 'Second boat', from: [15.7, -37.6, .75], to: [9.4, -20.6, FY], how: 'down the east dock to the fuel drums' },
        { id: '3C', who: 'Up the slip', from: [-2.2, -12.6, -.47], to: [-2.2, -3.6, .27], how: 'wades up the ramp beside the trawler, out of sight until the top' },
        { id: '3D', who: 'Yard boss', from: [58, 10, .9], to: [22.4, 1, 0], how: 'from the houseboat round to the shed corner, and cuts off the road. May refuse to surrender' }],
      next: 'the last one runs for a boat if you leave the docks open.' }],
  after: 'search the paint locker and the parts office. The work orders show who paid for the fast boats, and that points to the closed mill.',
}
export const CAMS = [[[[-12, 30, 48], [-46, 0, 18]]], [[[6, 34, 26], [4, 1, -7]], { hide: ['r'] }], [[[-6, 36, -56], [6, 0, -12]], { hide: ['r'] }]]
