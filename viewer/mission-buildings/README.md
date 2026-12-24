# Mission buildings

One standalone page per mission building, so each can be checked on its own before it goes in the town. This is separate from the game: it only reads the police cars from `viewer/fleet/`.

**Open it:** run `npm run dev` in `viewer/`, then go to <http://localhost:5173/mission-buildings/>. The pages need the dev server; opening the file directly will not work.

## Folders

```
mission-buildings/
  index.html        list of every building, by town, with its status
  buildings.js      the data behind that list
  shared/           used by every building
    stage.js        cameras, walking, doors, light, overlays
    shell.js        the side panel
    textures.js     brick, tin, wood, plaster, tile (all drawn in code)
    props.js        desks, cells, shelves, gun racks, fences, signs
    main-street.js  the dirt street, back alley and swamp every Main Street building stands on
    cars.js         cars from the game's fleet, parked and solid
    nature.js       cypress, reeds, puddles, worn ground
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
| Fuel dock office | Town at the Water | Rough draft, made before the shared kit. To be redone |
| Everything else | | Not built |

## Adding a building

Copy the Sheriff's Office folder (or Moss Motor, for a building with an upper floor, a pit or roll-up doors), change `build.js` and `README.md`, then set its `status` and `path` in `buildings.js`. The proposed list is in [mission-buildings.md](../../docs/world/locations/mission-buildings.md).
