// Hunting lodge: four waves of 5, 5, 6 and 6, the largest fight in Swamp Crossing. Positions are [x, z, floor height] in metres. See ../../shared/waves.js.
import { FY, Y2, STILT } from './size.js'
export const PLAN = {
  note: 'Boss fight. The compound is big enough to go round: every wave can be met from the yard, from the woods or from the water. If the generator is cut first, the yard lamps are out and the towers cannot see you.',
  list: [
    { title: 'The gate and the first roadblock', color: 0xe0483a, zone: [1, 75, 11, 85, 0],
      when: 'you come up to the cars across the drive, or the south tower sees you.', warn: 'a horn from the tower, then dogs.',
      people: [
        { id: '1A', who: 'Gate hut', from: [17, 87, .19], to: [12, 78, 0], how: 'comes in behind you once you pass the gate' },
        { id: '1B', who: 'Behind the wrecks', from: [0, 58, 0], to: [1.4, 69, 0], how: 'shoots over the truck' },
        { id: '1C', who: 'South tower', from: [17, 40, 7], to: [16, 40.6, 7], how: 'stays up. Has a rifle and a clear view of the drive' },
        { id: '1D', who: 'Lookout lodge', from: [46, 63, FY], to: [20, 60, 0], how: 'off the porch and through the trees on your right' },
        { id: '1E', who: 'Tree stand', from: [30, 78, 0], to: [13, 70, 0], how: 'waits by the stand until you are looking at the cars' }],
      next: 'the drive is quiet. You can push the truck, go round through the trees, or turn west and find the loop blocked too.' },
    { title: 'Out of the lodges', color: 0xe8902c, zone: [-10, 24, 14, 34, 0],
      when: 'you reach the end of the drive.', warn: 'doors bang on both sides.',
      people: [
        { id: '2A', who: 'Guide lodge', from: [-28, 35, FY], to: [-15.4, 30, 0], how: 'out of the front door to the dog run' },
        { id: '2B', who: 'Guest cabin', from: [29, 18.6, FY], to: [21.6, 26, 0], how: 'down the steps to the sandbags' },
        { id: '2C', who: 'Dog run', from: [-9, 32.6, 0], to: [-8, 24, 0], how: 'opens the pens, then falls back' },
        { id: '2D', who: 'Gun lodge', from: [36, -17, FY], to: [16, -4, 0], how: 'to the crates' },
        { id: '2E', who: 'Crew lodge balcony', from: [-38, -14, Y2], to: [-34, -11.6, Y2], how: 'from the bedroom to the balcony rail. Covers the whole west yard' }],
      next: 'the yard is open. The gator pit and the fire are between you and the big lodge.' },
    { title: 'From the woods and the water', color: 0x3f7fd0, zone: [-8, -8, 8, 3, 0],
      when: 'you cross the yard to the sandbags.', warn: 'the frogs stop.',
      people: [
        { id: '3A', who: 'West tower', from: [-66, 6, 6.4], to: [-28, 10, 0], how: 'down the stairs and along the loop' },
        { id: '3B', who: 'Trapper cabin', from: [-73, -36.4, FY], to: [-30, -4, 0], how: 'hides in the empty cabin until now' },
        { id: '3C', who: 'Stilt lodge', from: [-53.4, -70, STILT], to: [-24, -37, 0], how: 'over the walkway to the skinning shed' },
        { id: '3D', who: 'Boat shed', from: [18, -53, .1], to: [13, -16, 0], how: 'round the big lodge to the woodpile' },
        { id: '3E', who: 'Old north lodge', from: [51.6, -34, FY], to: [28, -8, 0], how: 'the one abandoned lodge that is not empty' },
        { id: '3F', who: 'Generator hut', from: [24, -36, .19], to: [12.6, -24, 0], how: 'to the corner of the big lodge' }],
      next: "nobody is left outside. The lights are on in Cade's lodge and the front door is open." },
    { title: 'Russ Cade', color: 0x9b59b6, zone: [-6.4, -21, 1, -16.4, FY],
      when: 'you go into the big lodge.', warn: 'boots upstairs, and a chair dragged across a door.',
      people: [
        { id: '4A', who: 'Great room', from: [-1, -26, FY], to: [-6.6, -20, FY], how: 'goes over the table' },
        { id: '4B', who: 'Kitchen', from: [7.6, -18.4, FY], to: [4, -19, FY], how: 'to the kitchen door' },
        { id: '4C', who: 'Upper hall', from: [2, -26.4, Y2], to: [-6, -25, Y2], how: 'to the rail over the stairs' },
        { id: '4D', who: 'West bedroom', from: [-6, -20, Y2], to: [-4.4, -25.4, Y2], how: 'to the top of the stairs' },
        { id: '4E', who: 'Balcony', from: [0, -14, Y2], to: [0, -20, Y2], how: 'back inside when the shooting starts' },
        { id: '4F', who: 'Russ Cade', from: [6, -26, FY], to: [16.6, -66.6, .75], how: 'out of the side door from the office, past the generator, and down the dock to the boat. Cut him off, let him run, or talk' }],
      next: 'without the boat he has three dead ends and a trap wood to run into.' }],
  after: "Cade's office has the hijack list and the toll money from the crossing. Arrest him, set him up, shoot him or make a deal.",
}
export const CAMS = [[[[-22, 34, 104], [6, 0, 64]], {}], [[[-14, 46, 66], [-2, 0, 10]], { hide: ['r'] }], [[[-30, 78, 46], [-10, 0, -22]], { hide: ['r'] }], [[[-20, 34, 8], [6, 1, -34]], { hide: ['r'] }]]
