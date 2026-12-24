// Warehouse 41: the last Chapter One fight, as three waves of 3, 4 and 5. The sizes are the ones the game already uses for this leg
// (viewer/town/pursuit.js). Positions are [x, z, floor height] in metres. See ../../shared/waves.js.
import { FY, LY } from './size.js'
export const PLAN = {
  note: 'Three waves of 3, 4 and 5, the same sizes the game already uses for this fight. The runner is one of the first three. Nobody appears out of thin air: everyone comes through a door, a gate or a stair you could have checked first.',
  list: [
    { title: 'He was leading you here', color: 0xe0483a, zone: [-49.6, 1.4, -43, 6.6, 0],
      when: 'you come through the west gate from the laundry yards.', warn: 'the runner stops in the open yard and looks up at the dock doors.',
      people: [
        { id: '1A', who: 'Runner', from: [-20, 5, 0], to: [-4.6, -17.6, FY], how: 'waits for you, then runs up the dock steps and in through dock door 4' },
        { id: '1B', who: 'Dock gunman', from: [-20, -17, FY], to: [-22.3, -10.4, FY], how: 'steps out of dock door 2, behind the seed crates' },
        { id: '1C', who: 'Yard gunman', from: [-14.4, 15.4, 0], to: [-6.4, 11.8, 0], how: 'comes from the drums by the gate hut, behind the parked trailer' }],
      next: 'cover is close on your left: crates, a barrier and the sandbags. Use them before you cross.' },
    { title: 'The whole crew turns out', color: 0xe8902c, zone: [-36, -12, 18, -8.2, FY],
      when: 'you reach the dock, or only one person from wave 1 is still fighting.', warn: 'dock door 3 starts to roll up, and the canopy creaks above you.',
      people: [
        { id: '2A', who: 'Canopy, west', from: [10.6, -16, LY], to: [-14.6, -10, LY], how: 'leaves the shipping office by the canopy door and shoots from behind the roof vent' },
        { id: '2B', who: 'Canopy, east', from: [11.6, -19, LY], to: [10.6, -10.6, LY], how: 'same door, behind the crate at the east end' },
        { id: '2C', who: 'Door 3', from: [-11.5, -18, FY], to: [-9.2, -10.8, FY], how: 'comes under the rolling door to the drums' },
        { id: '2D', who: 'Parking lot', from: [35.4, 10, 0], to: [13.8, 13.8, 0], how: 'comes through the small gate behind you, to the cable spools' }],
      next: 'a quiet spell. The fight stops until you step inside, so you can reload, cuff people and give first aid. A save point goes here.' },
    { title: 'Last stand inside', color: 0xa35ad0, zone: [-33.4, -24, 1.7, -18.4, FY],
      when: 'you cross the middle of the loading floor.', warn: 'the lights over the packing room come on and someone shouts from upstairs.',
      people: [
        { id: '3A', who: 'Overlook', from: [12, -27, LY], to: [2.7, -19, LY], how: 'from the records room to the rail above the floor' },
        { id: '3B', who: 'Catwalk', from: [6, -35.6, LY], to: [-15.6, -36.8, LY], how: 'along the back wall. Take the corner stair to get behind them' },
        { id: '3C', who: 'Boxcar', from: [-20, -45, 0], to: [-20.4, -33.6, FY], how: 'up the steps, through the boxcar and in at the rail door' },
        { id: '3D', who: 'Packing room', from: [10, -16.4, FY], to: [-4.9, -21.4, FY], how: 'through the wide opening, behind the brown tarp' },
        { id: '3E', who: 'Leader', from: [15, -27, FY], to: [5.4, -16.4, FY], how: 'from the foreman\'s room, and makes a stand beside the fourteen crates. May refuse to surrender' }],
      next: 'when two are left, the runner calls out from behind the crates and gives up if you hold your fire.' }],
  after: 'the building is quiet and every door opens. Check the fourteen county crates, then go up to the shipping office for the dock manifest. Coming in by Depot Street or the parking lot instead lets you see wave 1 from behind.',
}
export const CAMS = [[[[-46, 26, 30], [-17, 0, -3]]], [[[12, 34, 38], [6, 1, -4]]], [[[-8, 38, 8], [-6, 1, -26]], { hide: ['r'] }]]
