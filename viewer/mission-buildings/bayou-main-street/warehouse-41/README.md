# Warehouse 41: build sheet

Bayou Main Street. Page: <http://localhost:5173/mission-buildings/bayou-main-street/warehouse-41/>

A brick freight warehouse with a loading dock and a fenced yard. The chase in [Chapter One](../../../../docs/story/chapter-01-the-last-delivery/plan.md) ends here with the last fight. The game's own warehouse is unchanged.

## Size

| Part | Size |
| --- | --- |
| Warehouse | 171 x 85 ft |
| Loading floor | 117 x 83 ft, 23 ft to the beams |
| Dock | 177 x 12 ft, 4 ft up |
| Dock doors | Five, 10.5 ft wide |
| Upper floor | 51 x 83 ft, 17 ft up |
| Loading yard | 269 x 116 ft |
| Parking lot | 20 spaces |
| Plot | 400 x 320 ft |

## Rooms

| Room | What is there | Use in a mission |
| --- | --- | --- |
| Loading floor | Crate rows with lanes and cross-aisles, forklift, floor scale | The main fight |
| Packing room | The fourteen county crates, half relabelled as farm goods | Find the missing freight |
| Cage store | Locked shelves, gun rack, radios | Goods with no papers |
| Foreman's room | Card table, lockers, stair up | Way to the upper floor |
| Machine room | Compressor, bench, chargers, back door | Back way in |
| Overlook | Rail over the whole loading floor | Shooters above you |
| Shipping office | Load board, safe, windows on the floor | The dock manifest |
| Records room | Ledgers and boxes | Letters that point to the depot |
| Catwalk | Along the back wall, with its own stair | Get behind the overlook |
| Gate hut | Phone and sign-in book | Who came in, and when |

## Wave plan (proposal)

Three waves of 3, 4 and 5, the sizes the game already uses for this fight. Press **1**, **2** or **3** on the page, or use the **Wave** buttons, to see where each person starts, the way they run and where they take cover. The full text is in the side panel, and the plan itself is in [waves.js](waves.js).

| Wave | Starts when | Who comes | Warning |
| --- | --- | --- | --- |
| 1. He was leading you here | You come through the west gate | The runner, one gunman on the dock, one in the yard | The runner stops and looks up at the dock doors |
| 2. The whole crew turns out | You reach the dock, or one person from wave 1 is left | Two on the canopy roof, one under dock door 3, one from the parking lot | Door 3 starts to roll up |
| 3. Last stand inside | You cross the middle of the loading floor | Overlook, catwalk, boxcar, packing room, and the leader beside the crates | The packing room lights come on |

Between waves 2 and 3 there is a quiet spell with a save point. Afterwards: the fourteen crates, then the dock manifest.

## Ways in

Five dock doors (1 and 3 start shut), the ramp doors, the side door, the back door, the packing room door, the rail door through a boxcar, and the canopy door on the upper floor.

## Outside

- **Dock:** 4 ft up, with a ramp, two stairs and a tin canopy you can stand on from the upper floor.
- **Yard:** trailers, barriers, crates and spools for cover. One trailer can be walked into from the dock.
- **Truck across the gate:** off by default. Tick it to block the way out, as in the story.
- **Rail siding:** a boxcar with both doors open leads to the back of the loading floor.
- **West gate:** the way in from the laundry yards.

## Who can catch you here (proposal)

The gate hut keeps a book of who came in. The overlook sees the loading floor. The shipping office logs calls. People pass on the street and in the parking lot. Turn on **Level plan** on the page to see these spots.

## Checked

- An automatic walk test reached every room, the catwalk, canopy, open trailer, boxcar, yard, parking lot and street with the doors open.
- With the doors shut you can still get onto the loading floor, overlook and catwalk, because three dock doors and the rail door start open.
- All 12 wave routes can be walked, using the same floors and walls as the walk test.
- Looked at by day, dusk and night, on foot and with the game camera.

## Not done

- The fight itself. The wave plan shows positions only.
- The truck backing up with its reverse lamps on.
- Crates that break, a forklift that drives.
- Frame rate has not been measured.
- Sound, the mission script, and placing it in the town.
