// Cold storage pier: four waves of 4, 5, 5 and 6. The boss site for Town at the Water.
// Positions are [x, z, floor height] in metres. See ../../shared/waves.js.
import { DY, FY, LY, RF } from './size.js'
export const PLAN = {
  note: 'Get in, take the ledger, get out. The walkway is the only road, so the way out is the hard part. Sizes are 4, 5, 5 and 6: the largest fight in the town.',
  list: [
    { title: 'The walkway', color: 0xe0483a, zone: [-4.3, 31, 4.3, 38, DY],
      when: 'you pass the sign on foot, or the guard at the hut stops your car.', warn: 'the floodlights swing round and the barrier drops.',
      people: [
        { id: '1A', who: 'Gate hut', from: [7.8, 21.5, .16], to: [2.6, 27, DY], how: 'out of the hut and behind the van' },
        { id: '1B', who: 'Middle', from: [0, 2, DY], to: [-2.6, 11.4, DY], how: 'runs up to the sandbags' },
        { id: '1C', who: 'Far end', from: [8, -16, DY], to: [2.4, -3, DY], how: 'to the last sandbags before the platform' },
        { id: '1D', who: 'Roof', from: [8, -37, RF], to: [21.5, -32.8, RF], how: 'to the sandbags at the end of the roof sign. Sees the whole walkway, so keep the van between you' }],
      next: 'the walkway is clear. The floodlights stay on you until you reach the trailers.' },
    { title: 'Loading bays', color: 0xe8902c, zone: [-12, -14, 8, -9, DY],
      when: 'you step onto the platform.', warn: 'shutters rattle up along the front.',
      people: [
        { id: '2A', who: 'Bay 3', from: [-5, -35, FY], to: [-9.4, -31.6, FY], how: 'to the crates beside the open bay' },
        { id: '2B', who: 'Bay 4 trailer', from: [4, -37.4, FY], to: [4, -21, FY], how: 'through the empty trailer. You hear the boots on the floor' },
        { id: '2C', who: 'Gallery', from: [-20, -39, LY], to: [-6.9, -39, LY], how: 'along the gallery to the crate over the passage' },
        { id: '2D', who: 'East deck', from: [40, -56, DY], to: [28.4, -23, DY], how: 'round the building to the crates by the diesel tank' },
        { id: '2E', who: 'West deck', from: [-40, -60, DY], to: [-33, -17, DY], how: 'round the other side to the covered stack' }],
      next: 'the hall goes quiet. The cold rooms are the short way in, the fish hall is the long one. A save point goes here.' },
    { title: 'Cold rooms', color: 0x3f9fd0, zone: [-3, -50, 3, -41, FY],
      when: 'you go into the passage or either cold room.', warn: 'the lights in the freezer go out, one row at a time.',
      people: [
        { id: '3A', who: 'Freezer, west row', from: [-23.4, -64, FY], to: [-23.5, -57, FY], how: 'between the racks' },
        { id: '3B', who: 'Freezer, east row', from: [-8, -65, FY], to: [-7.6, -56.6, FY], how: 'behind the covered stack by the door' },
        { id: '3C', who: 'Ice plant', from: [15.6, -42, FY], to: [12.6, -48, FY], how: 'to the end of the ice tank' },
        { id: '3D', who: 'Bridge', from: [0, -64, LY], to: [1.4, -45, LY], how: 'along the bridge to the crate over the passage' },
        { id: '3E', who: 'Crew room', from: [9.8, -59, FY], to: [1.4, -57.4, FY], how: 'out into the passage, behind the drum' }],
      next: 'the stair at the end of the passage leads up to the office. The ledger is on the desk.' },
    { title: 'Vera Holt', color: 0xa35ad0, zone: [21.4, -62, 25, -60.4, LY],
      when: 'you pick up the ledger.', warn: 'the phone on the desk rings once and stops.',
      people: [
        { id: '4A', who: 'Vera Holt', from: [28, -58, LY], to: [22.6, -58, FY], how: 'down the stair to the hatch room, to stand between you and the boat. Talks before she shoots' },
        { id: '4B', who: 'Sol Dean', from: [0, -36, FY], to: [-1.2, -63, FY], how: 'up the passage from the hall, to cut off the stair' },
        { id: '4C', who: 'West boat', from: [-58.4, -57.2, .15], to: [-11.6, -68.4, DY], how: 'across the dock and along the back edge' },
        { id: '4D', who: 'East boat', from: [59.4, -63.8, .15], to: [31, -68, DY], how: 'to the rail above the float' },
        { id: '4E', who: 'Shore cars', from: [2, 60, 0], to: [-9, -12, DY], how: 'down the walkway to the sandbags. This closes the road out' },
        { id: '4F', who: 'Loading hall', from: [24, -34, FY], to: [22.6, -42.6, FY], how: 'through the fish hall to its first table' }],
      next: 'three ways out: the hatch and the fast boat, the roof stair and a long run, or straight back up the walkway.' }],
  after: 'Vera can be arrested, let go, or lost on the water. The story has not picked one. Whoever has the ledger then has every name in the county.',
}
export const CAMS = [[[[-34, 24, 54], [0, 0, 6]]], [[[-38, 32, 14], [0, 1, -32]], { hide: ['r'] }], [[[14, 40, -20], [-2, 1, -52]], { hide: ['r'] }], [[[44, 46, -96], [4, 0, -48]], { hide: ['r'] }]]
