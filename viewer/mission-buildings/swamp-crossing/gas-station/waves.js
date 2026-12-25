// Gas station: three waves of 3, 4 and 4. Positions are [x, z, floor height] in metres. See ../../shared/waves.js.
export const FY = .2, TOP = 3.84
export const PLAN = {
  note: 'First fight in Swamp Crossing. It starts with one lookout. If he never reaches the radio, wave 3 loses the two who come by boat, and the next base is not warned.',
  list: [
    { title: 'The lookout', color: 0xe0483a, zone: [-50, 10, -43, 18, 0], when: 'you come off the bridge, or your headlights reach the chain.', warn: 'a whistle from the canopy.',
      people: [{ id: '1A', who: 'Lookout', from: [10, 7, TOP], to: [8, -8.6, FY], how: 'over the plank, down the back stairs and in to the radio. Stop him first' }, { id: '1B', who: 'Behind the wrecks', from: [-30, 15.4, 0], to: [-33.4, 14.4, 0], how: 'steps out from the sandbags' }, { id: '1C', who: 'Pump island', from: [4.4, 2.2, 0], to: [-9, 7.4, 0], how: 'to the foot of the gas sign' }], next: 'the road is open. The pumps and the bays are ahead.' },
    { title: 'The bays', color: 0xe8902c, zone: [-14, 2, 0, 12, 0], when: 'you reach the forecourt.', warn: 'a wrench hits the floor inside.',
      people: [{ id: '2A', who: 'Under the lift', from: [-2, -4.4, FY], to: [-2, .6, 0], how: 'out of the west bay' }, { id: '2B', who: 'Shop', from: [7.6, -4, FY], to: [9, 1.8, 0], how: 'through the shop door to the wagon' }, { id: '2C', who: 'Roof', from: [9.6, -7, TOP], to: [8, 5, TOP], how: 'over the plank to the canopy' }, { id: '2D', who: 'By the tank', from: [22, -11, 0], to: [16.6, -2, 0], how: 'round the back to the tires' }], next: 'the bait keeper has shut the door. Leave them alone and they will tell you about the back water.' },
    { title: 'The call was made', color: 0x3f7fd0, zone: [0, -8, 8, 0, FY], when: 'you go into the station, or two minutes after the radio is used.', warn: 'an outboard motor, then a truck from the east.',
      people: [{ id: '3A', who: 'First boat', from: [-22.8, -40, .4], to: [-16, -9, 0], how: 'up the bait shop dock' }, { id: '3B', who: 'Second boat', from: [-29, -41, .4], to: [-17, 1, 0], how: 'round the bait shop' }, { id: '3C', who: 'Empty house', from: [72, -4, .57], to: [26, 2, 0], how: 'down the north side of the road' }, { id: '3D', who: 'Farm stand', from: [51, 25, .1], to: [18, 12, 0], how: 'along the road ditch to the parked truck' }], next: 'the road east is open to tire and junk row.' }],
  after: 'the radio log names the other bases by number, one to five.',
}
export const CAMS = [[[[-54, 24, 44], [-14, 1, 6]], {}], [[[-14, 24, 28], [6, 1, -2]], { hide: ['r'] }], [[[-10, 62, 46], [14, 0, -8]], { hide: ['r'] }]]
