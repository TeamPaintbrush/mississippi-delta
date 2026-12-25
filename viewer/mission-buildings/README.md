# Mission buildings

One standalone page per mission building, so each can be checked on its own before it goes in the town. This is separate from the game: it only reads the police cars from `viewer/fleet/`.

**Open it:** run `npm run dev` in `viewer/`, then go to <http://localhost:5173/mission-buildings/>. The pages need the dev server; opening the file directly will not work.

## Folders

```
mission-buildings/
  index.html        three tabs: buildings, assets and roads
  buildings.js      the building list, by town, with status
  plots.json        plot sizes and planned parking, in feet. The planning map reads it too
  shared/           used by every building
    stage.js        cameras, walking, doors, light, overlays
    shell.js        the side panel
    textures.js     brick, tin, wood, plaster, tile (all drawn in code)
    props.js        desks, cells, shelves, gun racks, fences, signs
    main-street.js  the dirt street, back alley and swamp every Main Street building stands on
    build-kit.js    shells, windows, stairs, rails, truss roofs and ground for the larger sites
    lake.js         a swamp lake: shore, islands, moving water, piers, work boat, skiffs, wildlife
    boats.js        old boats: on stands or trailers, split, burnt, holed, upside down, down to the ribs
    freight.js      boxcars, tracks, trailers, crate stacks, forklifts, a yard engine
    swamp-site.js   every kit a swamp site needs, made in one call
    town-kit.js     log lodges, board houses, flat-roof stores, ruins, towers, traps, hides and wrecks
    waves.js        wave plan overlay: starts, routes, cover and triggers
    cars.js         cars from the game's fleet, parked and solid
    parking.js      parking lots, painted or gravel, with stalls, lights and cars
    nature.js       cypress, reeds, puddles, worn ground
  assets/           walls, bricks, swamp things and street things
    catalog.js      names and sizes for the tab
    walls.js  swamp.js  street.js    the pieces themselves, for use in any building
    show.js         how each one is displayed
  roads/
    catalog.js      names and sizes for the tab
    road.js         the road builder: straights, bends, junctions, signs, barriers
    pieces.js       every road on the tab
    maker.html      curve maker with sliders
  <town>/<building>/
    index.html      the page
    build.js        the building
    README.md       its build sheet
```

## Status

| Building | Town | Status |
| --- | --- | --- |
| [Sheriff's Office](bayou-main-street/sheriffs-office/README.md) | Bayou Main Street | Built |
| [Moss Motor](bayou-main-street/moss-motor/README.md) | Bayou Main Street | Built |
| [Picture House](bayou-main-street/picture-house/README.md) | Bayou Main Street | Built |
| [Laundry yards](bayou-main-street/laundry-yards/README.md) | Bayou Main Street | Built |
| [Warehouse 41](bayou-main-street/warehouse-41/README.md) | Bayou Main Street | Built |
| [Freight depot](bayou-main-street/freight-depot/README.md) | Bayou Main Street | Built |
| [Fuel dock office](town-at-the-water/fuel-dock-office/README.md) | Town at the Water | Built, with a wave plan |
| [Boat repair shed](town-at-the-water/boat-repair-shed/README.md) | Town at the Water | Built, with a wave plan |
| [Constable's post](town-at-the-water/constables-post/README.md) | Town at the Water | Built in three versions. No waves |
| [Closed mill](town-at-the-water/closed-mill/README.md) | Town at the Water | Built, with a wave plan |
| [Cold storage pier](town-at-the-water/cold-storage-pier/README.md) | Town at the Water, boss site | Built, with a wave plan |
| [Swamp lake](town-at-the-water/swamp-lake/README.md) | Town at the Water | Built. The lake the town stands on |
| [Gas station](swamp-crossing/gas-station/README.md) | Swamp Crossing | Built, with a wave plan |
| [Tire and junk row](swamp-crossing/tire-and-junk-row/README.md) | Swamp Crossing | Built, with a wave plan |
| [Old main street](swamp-crossing/old-main-street/README.md) | Swamp Crossing | Built, with a wave plan |
| [Sunken quarter](swamp-crossing/sunken-quarter/README.md) | Swamp Crossing | Built, with a wave plan |
| [Hunting lodge](swamp-crossing/hunting-lodge/README.md) | Swamp Crossing, boss site | Built, with a wave plan |
| [Ghost hamlet](swamp-crossing/ghost-hamlet/README.md) | Swamp Crossing | Built, with a wave plan |
| [Bayou Point](swamp-crossing/bayou-point/README.md) | Swamp Crossing | Built, with a wave plan |
| [Sheriff's sub station](swamp-crossing/sheriffs-sub-station/README.md) | Swamp Crossing | Built. No waves |
| Everything else | | Not built |

## Using the pieces

```js
const W = wallKit(c, P); W.window(4, -2, 1)             // brick wall with a window, turned a quarter turn
const S = swampKit(c, P, N); S.dock(0, -20)
const K = roadKit(c, P); K.road(path([['line', 40], ['arc', 60, 45], ['line', 40]]), 'county')
K.junction(0, 0, [{ a: 0 }, { a: 90, control: 'stop' }, { a: 180 }])
parkingLot(c, P, N, { x0: 20, z0: -9, x1: 38.2, z1: 14, entries: [[25.7, 14, 32.5, 17]] })
```

Sizes in code are metres; pages show feet. To add an asset or road, add it to `catalog.js`, add a builder with the same id, and save a 480 x 300 picture in `thumbs/`. The parking lots are for new buildings. The Sheriff's Office, Moss Motor and the Picture House stay as they are.

## Adding a building

Copy the Sheriff's Office folder (or Moss Motor, for a building with an upper floor, a pit or roll-up doors, or Warehouse 41, for a large site using the build and freight kits), change `build.js` and `README.md`, then set its `status` and `path` in `buildings.js`. The proposed list is in [mission-buildings.md](../../docs/world/locations/mission-buildings.md).
