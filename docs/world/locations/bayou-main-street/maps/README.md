# Chapter One map

## Playable town study

The [Bayou Motor Inn](../../../../../art/bayou-motor-inn.png) on the east road has an L-shaped two-story exterior. The motel and gas station have marked parking. Warehouse Row has rear L and T extensions. The stair and upper walkway are scenery. Parked cars are static. These additions share their original parcel addresses.

**Finding homes** — Press M. Green lots are occupied homes, lavender lots are vacant houses, orange lots are other buildings and the gold marker is your officer. Cross Gin Road bridge and follow Porch Lane east to see [the houses](../../../../../art/porch-lane.png). The current mix is 34 homes in the old neighborhood, 14 on Forgotten Streets, seven in the outskirts, two on Main Street and four on Swamp Trail. These counts describe exterior models, including vacant houses.

[Downtown](../../../../../art/bayou-shops.png) · [Warehouse Row](../../../../../art/warehouse-row.png) · [Canal Road](../../../../../art/canal-road-bridge.png)

Use **E** at the Post Office mail slot, the stack of crates at County Supply 11 and the north end of each bridge. These are optional observations. They do not change the case file. The windows brighten after dusk and reduced motion freezes the water texture.

Open Town and press **M** on foot. The street network follows the swamp study. The 96-site illustration is the base. The game adds four vacant homes along Swamp Trail for a total of 100. Press E near the front steps to inspect each property. These observations are optional and do not advance the mission. The town map uses the playable positions. The sheriff’s office, general store and diner have interiors. The pursuit arenas and driving grid remain separate.

From the repository root run `python3 docs/world/locations/bayou-main-street/maps/build_swamp_town_map.py --game` to regenerate `viewer/town/layout.json` with Python 3.12. The original eight addresses stay fixed. The export moves overlapping sites away from roads, water, other buildings and the mission yard. Run `npm --prefix viewer run test:town` for the path and bridge checks.


**[Open the interactive map](chapter-one-map.html)** in a browser.

![Chapter One map](chapter-one-map.png)

A top-down plan of [The Last Delivery](../../../../story/chapter-01-the-last-delivery/plan.md) on Bayou Main Street. To change it, edit `build_chapter_one_map.py` and run it; it rewrites the SVG and HTML. The PNG is a screenshot of the SVG.

## Roads

**[Open the road map](road-map.html)**. Settle the roads before placing buildings. The road list is at the top of `build_town_map.py`.

![Road map](road-map.png)

## Spread out in the swamp

**Chosen look (2026-12-17): this is the final look we are going with for the town.**

**[Open the swamp town map](swamp-town-map.html)**: the same 96 buildings, but with winding roads, a bayou, cypress swamp, fields and forest, laid out like a village map. This is the direction to build from; the schematic town map below is the earlier version. Roads here are proposals and do not yet match the road map.

![Swamp town map](swamp-town-map.png)

## The whole town

**[Open the town map](town-map.html)**: all 96 planned buildings of [Bayou Main Street](../bayou-main-street.md), with the Chapter One block marked. Edit `build_town_map.py` to change it. Positions outside the block are first guesses.

![Town map](town-map.png)

## For the builder

- **Units** match `viewer/town/world.js`: x runs east, z runs south, and the road is centered on z = 0.
- **Solid shapes** are built today, at their in-game positions and sizes.
- **Dashed shapes** are proposals, with rough positions to adjust in play.
- The **alley chase** is part of [Chapter One](../../../../story/chapter-01-the-last-delivery/plan.md#the-alley-chase) and runs as five separate encounters.

Swamp Crossing, the next town south, has its own [planning map](../../swamp-crossing/maps/swamp-crossing-map.html).

## Suggested order

1. Back alley and the gaps between buildings.
2. Moss Motor service bay and the fenced loading yard (the chapter needs both).
3. Town-edge lay-by.
4. Depot Street and the two cross roads, once the cruiser can turn.
5. Laundry yards, freight line and warehouses for the chase.
6. Church Street and the old neighborhood.
