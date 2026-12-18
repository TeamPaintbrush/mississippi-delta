# Swamp Crossing

A half-drowned swamp town between Town at the Water and Bayou Main Street. It is **an obstacle course to the boss**: the player has to work through the town to reach Russ Cade of the **Gator Boys** at the old hunting lodge.

## Direction (2026-12-17)

A real swamp-town feel: old buildings, an abandoned gas station, tire shops and the like. The town itself is what stands between the player and the boss. Counts, names and layout below are proposals.

## Look and sound

- Peeling paint, rusted tin roofs, sagging porches and boarded windows.
- Faded hand-painted signs, a dead neon tube, a leaning water tank.
- Water standing in the streets, moss on everything, vines through broken walls.
- Junk cars on blocks, stacks of tires, an old school bus going back to the swamp.
- Frogs and insects that **go quiet when someone is moving nearby**, a generator humming far off, dogs.

## Buildings

| Area | Structures | Mix |
| --- | ---: | --- |
| Town edge | 5 | 1 abandoned gas station, 1 bait shop (open), 1 farm stand, 2 empty houses |
| Tire and junk row | 6 | 2 tire shops, 1 scrapyard shed, 1 auto garage, 1 welding shop, 1 trailer |
| Old main street | 9 | 1 boarded general store, 1 closed bank, 1 juke joint, 1 laundry, 1 barber, 4 empty storefronts |
| Sunken quarter | 10 | 7 flooded houses, 1 collapsed church, 1 school bus, 1 pump shed |
| Hunting lodge | 5 | 1 lodge, 1 boat shed, 1 skinning shed, 1 generator hut, 1 watch tower |
| **Total** | **35** | |

## The way to the boss

```mermaid
flowchart TD
    A[Low bridge] --- G[1 Gas station]
    G -->|Main road| T[2 Tire and junk row]
    T -->|Main road| M[3 Old main street]
    M --> X[To Bayou Main Street]
    M -->|Church Lane| S[4 Sunken quarter]
    T -->|Junk Alley| S
    G -.back water.-> S
    S -->|walkway| L[5 Hunting lodge]
    M -->|dirt track| L
    L -.boat.-> X
```

| Stage | The obstacle | Ways past it | What waits there |
|---|---|---|---|
| 1. Gas station | The road is blocked by a wreck and a chain | Push through, climb the canopy or wade around | A lookout. Stop the radio call and later stages are easier |
| 2. Tire and junk row | A maze of tire stacks and dead cars | Weave through, topple a stack to make cover, cut through the garage | Ambushers hiding among the wrecks, and dogs |
| 3. Old main street | Open street under rooftop shooters | Go building to building, or cross behind the school bus | Long-range shooter and regulars |
| 4. Sunken quarter | The street is gone; knee to waist deep water | Fallen planks, porch roofs or a small boat | Slow movement, concealed suspects, splashes that give you away |
| 5. Hunting lodge | One walkway and a watch tower | Cut the generator for darkness, come by water, or walk in and deal | Russ Cade, loyal guards and an escape boat |

**The back water route** skips stages 2 and 3. It is quieter but slow, and there is nowhere to hide if seen.

## Who lives here

A few people never left: the bait shop keeper, an old couple on a porch, a mechanic. They run or hide when shooting starts. Treat them well and they point out a way through; scare them and they warn the Gator Boys.

## Roads and spacing

Several roads so chases and escapes have choices. Distances are first guesses to test.

| Road | What it offers |
|---|---|
| Main road | Gas station to main street and out. Fast and watched |
| Junk Alley | Behind the tire shops, cars cannot pass the far end |
| Church Lane | Flooded in the low part |
| Dirt track | The long way to the lodge, the only one a car can take |
| Back water | On foot or by boat |

**Spread:** About 600 m from the bridge to the lodge, with swamp and tree lines separating the five stages.

## Play

- **Who can catch you:** mostly the Gator Boys.
- **Loot:** cash in the juke joint, parts at the tire shops, hijacked loads in the boat shed.
- **Finishing the boss:** arrest, set up, shoot or deal, as in the [gang boss waves](../../../mechanics/inspiration/comparison-SoD2vsMissDelta.md#plague-hearts-become-gang-bosses).

## Next decision

Is the town fully abandoned apart from the gang and a few holdouts, or a poor town that still functions by day and turns dangerous at night?
