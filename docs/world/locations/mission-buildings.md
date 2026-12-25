# Mission buildings for each location

**Status:** Proposal for discussion. It picks 3 to 6 buildings per location for story missions and shootouts, so each level has a short list to build first. Every building named here comes from that location's own building table, except where marked *new*. Nothing here is built unless it says so.

Every town also has a small [sheriff's sub station](sheriffs-sub-stations.md). Those and the main Sheriff's Office are places to work from, not wave fights.

## What the location files already say

| Location | Names its mission or shootout buildings? | Where |
| --- | --- | --- |
| [Swamp Crossing](swamp-crossing/swamp-crossing.md) | **Yes.** Five numbered mission bases, a ghost hamlet, and Bayou Point, with lots and room to grow | [mission-bases.md](swamp-crossing/mission-bases.md) |
| [Bayou Main Street](bayou-main-street/bayou-main-street.md) | **Partly.** Shootouts happen in the alleys, and Chapter One uses named buildings and five combat stretches. No single list | [alleys](bayou-main-street/bayou-main-street-alleys.md), [Chapter One plan](../../story/chapter-01-the-last-delivery/plan.md) |
| [Town at the Water](town-at-the-water/town-at-the-water.md) | **One.** The cold storage pier is the key site (the Reapers' base). The rest is a building count | |
| [Levee Road](levee-road/levee-road.md) | **One.** The floodwall garage is the key site. The rest is a building count | |
| [Highway Rest Stops](rest-stops/rest-stops.md) | **One, plus a story use.** The truck stop is the key site, and the motel is the likely setting for the Big Meeting | |
| [Memphis](memphis/memphis.md) | **No list.** It names areas (highway, broken bridge, rail yard, back swamp) and says the shootout moves along the highway before the bridge | |

So only Swamp Crossing states a set of mission buildings. The other five describe a key site and a building count. The 3 to 6 per town below are new.

## The list

Status: **built** is in the game now, **stated** is named in the docs, **proposed** is this page's suggestion.

### 1. Town at the Water (Black Bayou Reapers, Vera Holt)

Full detail for each building is in [town-at-the-water/mission-buildings.md](town-at-the-water/mission-buildings.md).

| Building | Why it is a mission building | Status |
| --- | --- | --- |
| Cold storage pier | The Reapers' base, one walkway in, water on three sides. The boss fight | stated |
| Fuel dock office | Where loads are logged. Early lead | proposed |
| Boat repair shed | Cover-heavy shootout, boats as barricades | proposed |
| Closed mill | One mill, two warehouses and outbuildings. Large fight with several floors | proposed |
| Constable's post | Honest or bought law. The place the player can be caught | proposed |

### 2. Swamp Crossing (Gator Boys, Russ Cade)

Already set out in [mission-bases.md](swamp-crossing/mission-bases.md): gas station, tire and junk row, old main street, sunken quarter, hunting lodge (boss), plus the ghost hamlet and Bayou Point. Use that list as it stands. Open questions about it are in the same file. All seven, plus the sheriff's sub station, have [standalone pages](../../../viewer/mission-buildings/README.md#status), not yet in the town.

### 3. Bayou Main Street (Piney Woods Outlaws, Inez Byrd)

| Building | Why it is a mission building | Status |
| --- | --- | --- |
| Sheriff's Office | Hub for dispatch, custody and reports. A larger mission version is a [standalone page](../../../viewer/mission-buildings/bayou-main-street/sheriffs-office/README.md), not yet in the town | built |
| Moss Motor | Chapter One. Eli Brooks hides here. The first ambush. A larger mission version is a [standalone page](../../../viewer/mission-buildings/bayou-main-street/moss-motor/README.md), not yet in the town | built |
| Picture House | The alarm call with the four-person crew. A larger mission version is a [standalone page](../../../viewer/mission-buildings/bayou-main-street/picture-house/README.md), not yet in the town | built |
| Laundry yards and the narrow cut | Alley shootouts, ambushes from both side alleys. A larger mission version is a [standalone page](../../../viewer/mission-buildings/bayou-main-street/laundry-yards/README.md), not yet in the town | built (combat stretches) |
| Warehouse 41 and its loading yard | Where the freight is packed. The last Chapter One fight. A larger mission version is a [standalone page](../../../viewer/mission-buildings/bayou-main-street/warehouse-41/README.md), not yet in the town | built (combat stretches) |
| Freight depot on the rail line | The Outlaws' storage on the freight line. Later chapters. A mission version is a [standalone page](../../../viewer/mission-buildings/bayou-main-street/freight-depot/README.md), not yet in the town | proposed |

### 4. Levee Road (Levee Kings, Otis Vale)

Full detail for each building is in [levee-road/mission-buildings.md](levee-road/mission-buildings.md).

| Building | Why it is a mission building | Status |
| --- | --- | --- |
| Floodwall garage | The Levee Kings' base against the flood wall. Stolen machinery repainted here | stated |
| Cotton gin | Large indoor fight with a loft | proposed |
| Grain elevator | Tall tower, sniper lane over the fields | proposed |
| Pump house | Small, isolated, the toll handover | proposed |
| Barn pair on the farm grid | Long sightlines, little cover | proposed |

### 5. Highway Rest Stops (Long Haulers, Dutch Mabry)

| Building | Why it is a mission building | Status |
| --- | --- | --- |
| Truck stop diner and store | The meeting place, with Mabry's regular booth | stated |
| Motel | The Big Meeting, chapter 4 | stated |
| Repair bay | Trucks and trailers as walls, stray shots a real risk | proposed |
| Weigh office | A trooper stops here. Checks and records | proposed |
| Restroom block, north rest area | A quiet stop with civilians close by | proposed |

### 6. Memphis (the finale)

| Building | Why it is a mission building | Status |
| --- | --- | --- |
| Abandoned rail yard: signal tower and station house | The finale's main arena | stated (area) |
| Boxcar rows | Maze of cover | stated (area) |
| Highway overpass | Room for the shootout to move before the bridge | stated (area) |
| Broken bridge ramp | The way out, ending on the water | stated (area) |
| Closed weigh station | Last stand on the highway | stated (area) |

## What this means for building a level

- Build the **first three** buildings in each table first. They give a base, a middle fight and a place to be caught.
- Keep the rest as free lots, as Swamp Crossing does.
- Counts: Town at the Water 5, Swamp Crossing 7, Bayou Main Street 6, Levee Road 5, Rest Stops 5, Memphis 5, plus a sub station each for Swamp Crossing, Levee Road, Rest Stops and Memphis. Town at the Water uses its constable's post.

## Plot sizes

Each plot is sized to its building and mission, including yard, parking and street. The full list is in [plots.json](../../../viewer/mission-buildings/plots.json); the planning map and the building list both read it.

| Kind | Plots (width x depth) |
| --- | --- |
| Small | Constable's post 200 x 180 ft, pump house 180 x 180 ft, restroom block 200 x 150 ft |
| Main Street | About 260 x 230 ft each |
| Large, with a yard | 300 to 600 ft wide, such as Warehouse 41 (400 x 320 ft) and the freight depot (600 x 300 ft) |
| Boss sites | Cold storage pier 800 x 600 ft, floodwall garage 750 x 550 ft, hunting lodge 630 x 525 ft |
| Memphis | **Rail yard 2,400 x 900 ft**, highway overpass 1,200 x 300 ft, boxcar rows 1,000 x 400 ft, broken bridge ramp 1,000 x 250 ft |

Swamp Crossing keeps the ground its own [mission bases](swamp-crossing/mission-bases.md) already reserve, because that town is playable.

## On the Delta Row map

The road-template map ([road-map.html](../../../viewer/road-template/road-map.html#zones)) now places **three** towns on Delta Row, spread along its swamp creek, west to east: Town at the Water, Swamp Crossing and Bayou Main Street. Their mission buildings are scattered inside each town so no two share a road. Levee Road, Rest Stops and Memphis are left for other areas. Layout only, nothing is built.

## Questions for you

- Which town should be built first as the next level after Bayou Main Street?
- Should each boss base also be a shootout building, or kept for a single boss scene?
- Do the finale areas at Memphis need building lists, or is it a driving level only?
