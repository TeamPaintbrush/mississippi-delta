// The Roads tab. Each entry has a builder with the same id in pieces.js. Sizes are what the page shows, in feet.
export const ROADS = [
  { group: 'Straight roads', items: [
    { id: 'county-straight', name: 'County road', size: '22 ft wide, two lanes', what: 'Worn asphalt with cracks, gravel edges and a dashed yellow line' },
    { id: 'dirt-straight', name: 'Dirt road', size: '19 ft wide', what: 'Ruts, puddles and grass right up to the edge' },
    { id: 'town-street', name: 'Town street', size: '38 ft, plus sidewalks', what: 'Street parking, curbs and sidewalks for Main Street blocks' },
    { id: 'highway-straight', name: 'Four-lane highway', size: '80 ft wide', what: 'Grass median, wide shoulders and concrete barriers' }] },
  { group: 'Curved roads', items: [
    { id: 'easy-bend', name: 'Easy bend', size: '45 degrees, 260 ft radius', what: 'Taken at speed without braking' },
    { id: 'tight-bend', name: 'Tight bend', size: '90 degrees, 80 ft radius', what: 'Warning sign, arrow boards and a guard rail on the outside' },
    { id: 's-curve', name: 'S-curve', size: 'Two bends, 150 ft radius', what: 'Leans into each turn. Good for losing a tail' },
    { id: 'hairpin', name: 'Hairpin', size: '180 degrees, 55 ft radius', what: 'Dirt road that doubles back on itself, for levees and farm tracks' },
    { id: 'highway-curve', name: 'Highway curve', size: '50 degrees, 460 ft radius', what: 'Four lanes, leaning into the turn, barriers both sides' },
    { id: 'causeway', name: 'Swamp causeway', size: 'Raised road, 330 ft radius', what: 'A bend on a bank through black water. One way in, one way out' }] },
  { group: 'Intersections', items: [
    { id: 'four-way-stop', name: 'Four-way stop', size: '35 ft corners', what: 'County roads crossing, stop signs on every side' },
    { id: 'signals', name: 'Town crossing with signals', size: '20 ft corners', what: 'Working lights, crosswalks and sidewalks' },
    { id: 't-junction', name: 'T-junction', size: '35 ft corners', what: 'A side road meets a main road' },
    { id: 'y-fork', name: 'Fork in the road', size: '50 degree split', what: 'A chase has to pick a side' },
    { id: 'dirt-turnoff', name: 'Dirt turn-off', size: '25 ft corners', what: 'A farm track leaves the pavement and drags mud onto it' },
    { id: 'five-ways', name: 'Five ways', size: 'Five roads', what: 'An odd old junction, easy to get lost at' }] },
  { group: 'Highway pieces', items: [
    { id: 'exit-ramp', name: 'Highway exit', size: 'Ramp, 200 ft radius', what: 'Leaves the highway, drops to a county road' },
    { id: 'overpass', name: 'Highway overpass', size: '20 ft high, 16 ft clear below', what: 'A main road over the highway. Fight on top or underneath' },
    { id: 'lane-drop', name: 'Four lanes to two', size: '230 ft taper', what: 'Where the highway ends at the edge of town' }] },
  { group: 'Crossings and ends', items: [
    { id: 'creek-bridge', name: 'Timber creek bridge', size: '72 ft long, one and a half lanes', what: 'Plank deck on posts over a creek. You can get down to the bank' },
    { id: 'rail-crossing', name: 'Railroad crossing', size: 'Single track', what: 'Gates that drop and flashing lights' },
    { id: 'dead-end', name: 'Dead end', size: '80 ft turning circle', what: 'Somewhere to get trapped, or to park and wait' }] },
  { group: 'Parking lots', items: [
    { id: 'lot-gravel', name: 'Gravel lot', size: '16 spaces, 60 x 75 ft', what: 'Timber wheel stops, no paint. Garages, docks and bars' },
    { id: 'lot-paved', name: 'Paved lot', size: '32 spaces, 120 x 75 ft', what: 'Painted stalls, lights and puddles. Theater, motel, station' },
    { id: 'lot-trucks', name: 'Truck lot', size: '8 truck bays, 190 x 150 ft', what: 'Room for a full rig to turn. Truck stop, depot, warehouse' }] },
]
export const ALL = ROADS.flatMap(g => g.items.map(i => ({ ...i, group: g.group })))
