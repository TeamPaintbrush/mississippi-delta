// Old main street: three waves of 4, 5 and 5. Positions are [x, z, floor height] in metres. See ../../shared/waves.js.
export const FY = .57, TOP = FY + 3.64, Y2 = FY + 2.75 + .16
export const PLAN = {
  note: 'The street is a trap and the roofs are the answer. Go building to building through the back doors, or take the stairs behind the general store and clear the roofs first.',
  list: [
    { title: 'Rifles on the roofs', color: 0xe0483a, zone: [-5, 48, 5, 57, 0], when: 'you pass the cars at the south end.', warn: 'glass breaks above you.',
      people: [{ id: '1A', who: 'General store roof', from: [-20, 44, TOP], to: [-12, 39, TOP], how: 'to the false front' }, { id: '1B', who: 'Laundry roof', from: [21, 38, TOP], to: [12, 41, TOP], how: 'to the false front' }, { id: '1C', who: 'Juke joint balcony', from: [13, 22, Y2], to: [9, 25, Y2], how: 'from the middle room to the rail' }, { id: '1D', who: 'Street', from: [-3, 26, 0], to: [3.6, 28.6, 0], how: 'to the sandbags' }], next: 'the bus is the only cover in the middle of the street.' },
    { title: 'Behind the bus', color: 0xe8902c, zone: [-5, 12, 5, 24, 0], when: 'you get past the bank.', warn: 'the bus door squeaks.',
      people: [{ id: '2A', who: 'Behind the bus', from: [2, -8, 0], to: [-3.6, 3, 0], how: 'round the nose of the bus' }, { id: '2B', who: 'Bank', from: [-13, 12.4, FY], to: [-6.6, 14, 0], how: 'out of the front door' }, { id: '2C', who: 'Dry goods', from: [14, 3, FY], to: [6.6, 3, 0], how: 'out of the front door' }, { id: '2D', who: 'Feed store roof', from: [-17, -8, TOP], to: [-15, 9, TOP], how: 'over the plank to the bank roof' }, { id: '2E', who: 'East lane', from: [36, 2, 0], to: [27, 11, 0], how: 'to the back of the shops' }], next: 'the north half is quiet. The bridge at the end is out, so do not let them push you there.' },
    { title: 'Back from the bridge', color: 0x3f7fd0, zone: [-5, -26, 5, -14, 0], when: 'you pass the bus.', warn: 'an engine that will not start.',
      people: [{ id: '3A', who: 'North sandbags', from: [2, -52, 0], to: [3.6, -43.4, 0], how: 'to the sandbags' }, { id: '3B', who: 'Shoe shop', from: [-15, -19, FY], to: [-7, -27, 0], how: 'off the porch' }, { id: '3C', who: 'Picture shop roof', from: [18, -14, TOP], to: [12, -12, TOP], how: 'to the false front' }, { id: '3D', who: 'West lane', from: [-39, -20, 0], to: [-8, -34, 0], how: 'round the shoe shop to the burnt car' }, { id: '3E', who: 'Ice cellar', from: [27, -34, .07], to: [8, -26, 0], how: 'out of the mound behind the shops' }], next: 'Church Lane runs west to the sunken quarter.' }],
  after: 'the juke joint cash box has a pay list with the lodge at the top.',
}
export const CAMS = [[[[-30, 30, 78], [0, 2, 36]], {}], [[[-22, 40, 40], [2, 0, 2]], {}], [[[-34, 40, 10], [2, 0, -28]], {}]]
