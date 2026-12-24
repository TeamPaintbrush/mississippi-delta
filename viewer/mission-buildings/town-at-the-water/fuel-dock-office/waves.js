// Fuel dock office: three waves of 3, 3 and 4, the sizes the game uses for its first alley fight (viewer/town/pursuit.js).
// Positions are [x, z, floor height] in metres. See ../../shared/waves.js.
import { FY, LY, B } from './size.js'
export const PLAN = {
  note: 'You can finish this mission with no fight: read the book unseen, copy a name and walk out. The waves only start if someone sees you. Sizes are 3, 3 and 4, the same as the first alley fight in the game.',
  list: [
    { title: 'Somebody shouts', color: 0xe0483a, zone: [-1.4, -5.6, 3, -3, FY],
      when: 'you are seen at the day book, or anywhere past the counter.', warn: 'the dock hand stops talking, and the bell on the wharf rings twice.',
      people: [
        { id: '1A', who: 'Pump watcher', from: [4, -48.6, FY], to: [1.2, -15.2, FY], how: 'runs the length of the fuel dock to the crate near its foot. The long run is your head start' },
        { id: '1B', who: 'Net store', from: [-14.6, 3.9, FY], to: [-4.9, 3, FY], how: 'through the store door into the counter room, beside the parts table' },
        { id: '1C', who: 'Boathouse', from: [24, -8.6, FY], to: [11.4, -9.2, FY], how: 'out of the boathouse doors to the hose reel on the wharf' }],
      next: 'three ways out: the counter and the front steps, the stair hall up to the flat roof, or the wharf.' },
    { title: 'Boats on the water', color: 0xe8902c, zone: [-6, .2, 6, 7.8, FY],
      when: 'you get back to the counter room, or reach the flat roof.', warn: 'two boat engines out on the lake, then a searchlight across the back windows.',
      people: [
        { id: '2A', who: 'First boat', from: [20, -49.2, FY - .2], to: [.9, -20.4, FY], how: 'lands at the end of the fuel dock and comes up to the stacked drums' },
        { id: '2B', who: 'Second boat', from: [-34.6, -36, FY], to: [-9.6, -8.2, FY], how: 'from the island boardwalk to the crates behind the store' },
        { id: '2C', who: 'Catwalk', from: [33, -17.5, B.loft], to: [22.4, -10.4, B.loft], how: 'along the boathouse catwalk to the loft rail, and shoots at anyone in the slip' }],
      next: 'a quiet spell. The boats stop at the dock and nobody follows you to the forecourt until you leave the porch. A save point goes here.' },
    { title: 'Between you and the cruiser', color: 0xa35ad0, zone: [-6, 11, 6, 15, 0],
      when: 'you come down the front steps, or down the roof stair.', warn: 'headlights swing in from the dock road and a van door slides open.',
      people: [
        { id: '3A', who: 'Van, left', from: [-14, 18.4, 0], to: [-10.6, 13.6, 0], how: 'to the crates by the porch' },
        { id: '3B', who: 'Van, right', from: [-13, 20, 0], to: [-7.4, 27.4, 0], how: 'to the timber stack' },
        { id: '3C', who: 'Parking lot', from: [19, 35, 0], to: [8.8, 17.8, 0], how: 'through the lot to the sandbags beside your car' },
        { id: '3D', who: 'Della Rusk', from: [44.4, 19.8, 0], to: [12.2, 12.4, 0], how: 'from the tank yard, and calls the others off if you put the book down. May refuse to surrender' }],
      next: 'reach the cruiser, or go back through the office and take the skiff from the end of the dock.' }],
  after: 'the name you copied is the clue. If nobody saw you, Sol Dean still makes the night run and you can follow. If they did, the cold storage pier is on guard later. Clay Winn, the dock hand, can be talked round either way.',
}
export const CAMS = [[[[-22, 30, 22], [2, 0, -16]], { hide: ['r'] }], [[[-30, 36, 4], [0, 0, -24]], { hide: ['r'] }], [[[-20, 26, 46], [6, 0, 16]]]]
