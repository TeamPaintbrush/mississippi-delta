// The Assets tab. Each entry has a builder with the same id in show.js. Everything is original and drawn in code.
export const ASSETS = [
  { group: 'Brick walls', items: [
    { id: 'brick-red', name: 'Red brick wall', size: '10 x 10 x 1 ft', what: 'Stone cap and base. Snaps into longer runs' },
    { id: 'brick-dark', name: 'Dark brick wall', size: '10 x 10 x 1 ft', what: 'Soot-dark brick for mills and warehouses' },
    { id: 'brick-painted', name: 'Painted brick wall', size: '10 x 10 x 1 ft', what: 'Cream paint peeling off the brick' },
    { id: 'brick-sign', name: 'Old painted sign wall', size: '20 x 12 x 1 ft', what: 'A faded advertisement. The words can be changed' },
    { id: 'brick-window', name: 'Brick wall, window', size: '10 x 10 x 1 ft', what: 'Shoot-through opening, stone sill, four panes' },
    { id: 'brick-boarded', name: 'Brick wall, boarded window', size: '10 x 10 x 1 ft', what: 'Shut up with old boards' },
    { id: 'brick-arch', name: 'Brick archway', size: '12 x 12 x 1.5 ft', what: 'Walk or drive a bike through. Alley entrance' },
    { id: 'brick-broken', name: 'Broken brick wall', size: '16 x up to 9 ft', what: 'Ragged top and rubble. Low parts are cover' },
    { id: 'brick-pillar', name: 'Brick gate pillar', size: '2 x 2 x 8 ft', what: 'With a stone cap. Use a pair for a gate' }] },
  { group: 'Other walls', items: [
    { id: 'block-wall', name: 'Concrete block wall', size: '10 x 8 ft', what: 'Bare gray block for garages and lots' },
    { id: 'block-painted', name: 'Painted block wall', size: '10 x 8 ft', what: 'Flaking pale green paint' },
    { id: 'tin-wall', name: 'Rusty tin wall', size: '10 x 9 ft', what: 'Corrugated sheets on a timber frame. Thin: bullets go through' },
    { id: 'wood-wall', name: 'Plank wall', size: '10 x 9 ft', what: 'Gray boards with gaps you can see through' },
    { id: 'plaster-wall', name: 'Inside wall, plaster', size: '10 x 10 ft', what: 'Worn paint, dark stripe and a skirting board' },
    { id: 'ruin-corner', name: 'Ruined corner', size: '14 x 14 ft', what: 'Two broken walls, a window hole and fallen beams' }] },
  { group: 'Bricks and rubble', items: [
    { id: 'brick-pallet', name: 'Pallet of bricks', size: '4 x 4 x 4 ft', what: 'Solid cover for a building yard' },
    { id: 'brick-pile', name: 'Loose brick pile', size: '7 ft across', what: 'Low cover, and easy to trip over' },
    { id: 'block-stack', name: 'Block stack', size: '6 x 3 x 3 ft', what: 'Concrete blocks, half used' }] },
  { group: 'Swamp plants', items: [
    { id: 'cypress-big', name: 'Big cypress', size: '52 ft tall', what: 'Flared trunk, hanging moss and knees' },
    { id: 'cypress-young', name: 'Young cypress', size: '25 ft tall', what: 'Fills gaps between the big ones' },
    { id: 'dead-tree', name: 'Dead tree', size: '30 ft tall', what: 'Bare branches and moss. A landmark' },
    { id: 'knees', name: 'Cypress knees', size: '8 ft across', what: 'Stops a boat, not a person' },
    { id: 'fallen-log', name: 'Fallen log', size: '20 ft long', what: 'Low cover, or a way across' },
    { id: 'reeds', name: 'Reed bed', size: '20 x 10 ft', what: 'Taller than a person. Hides you' },
    { id: 'cattails', name: 'Cattails', size: '8 ft across', what: 'For ditches and pond edges' },
    { id: 'lily-pads', name: 'Lily pads', size: '16 ft across', what: 'Still water with a few flowers' }] },
  { group: 'Swamp places and things', items: [
    { id: 'boardwalk', name: 'Boardwalk', size: '20 x 6 ft', what: 'A straight piece with one rail. Joins end to end' },
    { id: 'dock', name: 'Boat dock', size: '24 x 8 ft', what: 'Posts, tires and a ladder' },
    { id: 'jon-boat', name: 'Flat-bottom boat', size: '14 ft', what: 'Outboard motor, benches and a gas can' },
    { id: 'stilt-shack', name: 'Stilt shack', size: '16 x 14 ft', what: 'Tin roof, porch and steps. You can go in' },
    { id: 'sunken-car', name: 'Sunken car', size: '15 ft', what: 'Nose down in the water. Somebody hid it' },
    { id: 'fish-traps', name: 'Fish traps', size: '5 x 4 ft', what: 'A stack of wire traps, floats and rope' },
    { id: 'alligator', name: 'Alligator', size: '11 ft long', what: 'A still model for now. It does not move' }] },
  { group: 'Street and yard', items: [
    { id: 'jersey', name: 'Concrete barrier', size: '10 ft long, 2.7 ft high', what: 'Full cover when crouched' },
    { id: 'roadblock', name: 'Roadblock', size: '24 ft wide', what: 'Barricades, cones, sandbags and flashing lights' },
    { id: 'chain-fence', name: 'Chain-link fence', size: '20 x 8 ft', what: 'You can see and shoot through it' },
    { id: 'plank-fence', name: 'Plank fence', size: '20 x 6 ft', what: 'Boards missing. Hides you, but does not stop bullets' },
    { id: 'power-pole', name: 'Power pole', size: '31 ft tall', what: 'Wires and a transformer' },
    { id: 'street-lamp', name: 'Street lamp', size: '14 ft tall', what: 'Lights up at dusk' },
    { id: 'dumpster', name: 'Dumpster', size: '7 x 4 ft', what: 'Solid cover in an alley' },
    { id: 'hydrant', name: 'Hydrant and mailbox', size: '3 ft and 5 ft', what: 'Small things that make a sidewalk real' },
    { id: 'phone-booth', name: 'Phone booth', size: '3 x 3 x 8 ft', what: 'For the Caller. Lights up at night' },
    { id: 'billboard', name: 'Billboard', size: '28 x 22 ft', what: 'A walkway you could shoot from. The sign can be changed' },
    { id: 'cargo', name: 'Crates and drums', size: '9 ft across', what: 'Mixed cover for docks and yards' }] },
]
export const ALL = ASSETS.flatMap(g => g.items.map(i => ({ ...i, group: g.group })))
