# Mississippi Delta — Road Network Design & Development Guide

> **Planning reference only:** This document reflects an older Unreal Engine road-first concept. Engine, release platform, world size, and core gameplay are not finalized. See [the current project context](../../PROJECT_CONTEXT.md) before treating any road, town, or technical detail as a requirement.

- **Author:** Leroy Ross
- **Engine:** Unreal Engine 5.x
- **World target:** 5 km × 5 km (25 km²)
- **Status:** Concept design / manual road blockout
**Revision:** 2026-12-15 — consolidated discussion

> Every road in the Delta leads to a story.

> **Older plan.** The five-town Unreal layout is a concept reference. The seven maps below are now assigned to the current locations in [locations](../locations/README.md#map-references).

## 1. Project vision

Mississippi Delta is a rural open-world game inspired by the road density, small communities, terrain blending and exploration of *State of Decay 2*. The immediate priority is the road network, not buildings, props, missions or a procedural world generator. Roads will be manually placed using the purchased modular road pack. Buildings in the illustrations are planning placeholders for future development.

The objective is a believable rural Mississippi environment with long agricultural roads, organic curves, levees, bayous, small settlements, industrial access roads and alternate routes. The Delta proper is predominantly flat alluvial terrain; rolling hills should be reserved for the bluff or upland transition rather than spread throughout the floodplain.

## 2. Assets and technical direction

- Primary asset: [FAB Roads Pack](https://www.fab.com/listings/d6431ffb-60d9-41f4-8b8b-551c8ec6b945).
- Engine: Unreal Engine 5.x; landscape sculpting, spline editing, foliage brushes and collision testing.
- Prior C++ notes propose `ARoadPiece`, `ARoadBuilder`, junction detection and a design interpreter. These are optional future systems, not requirements for the current manual workflow.
- Prior notes describe modular straight and curved roads, T-junctions, four-way junctions, end caps, terrain conformity and wetness materials. Confirm actual asset inventory, engine compatibility and spline behavior in the installed pack before implementation. The conversation's version 5.0 and UE 5.0–5.6 compatibility claims were not independently verified.
- Use World Partition for a new large UE5 world where appropriate; do not assume World Composition or a single level is required. Verify the pack's integration with the selected engine version.

## 3. Visual reference and map style

![Original user-provided road layout reference](images/reference.jpg)

The reference emphasizes readable intersections, rounded corners, clearly separated road blocks, overhead building footprints and unobstructed road geometry.

![Early blueprint reference](images/blueprint.png)

The selected visual direction is colored top-down terrain rather than a monochrome blueprint: green grass, darker woodland, brown dirt and agricultural land, blue waterways and dark asphalt with pale markings. Use a consistent overhead camera and distinguish road surfaces visually. A proposed 10 × 10 planning grid represents 500 m per cell across the full world; the concept images themselves are not calibrated engineering drawings.

## 4. Five-town master plan

| Town | Proposed position | Purpose | Road access |
|---|---|---|---|
| A — Scrapyard Crossroads | Northwest | Industrial hub, garage, gas station, scrapyard | Highway loop and County 03 |
| B — Farmland Ridge | Northeast | Residential and farming zone | County 02 and loop |
| C — Main Town Hub | Center | Stores, church, town hall | Primary interior junction |
| D — Riverside Bend | Southeast | Levee and floodplain | County 05 and riverside roads |
| E — Abandoned Suburb | Southwest | Abandoned neighborhood / story zone | Old Highway 07 and local roads |

Names and positions are working proposals, not final decisions. A river on the east, smaller drainage channels, a possible western upland transition and a rail or utility corridor provide geographic structure.

### Road hierarchy

| Class | Role | Surface |
|---|---|---|
| Highway Loop 01 | Connect all five towns | Two-lane asphalt |
| County 02 / 03 | Interior north–south and east–west connections | Asphalt or gravel |
| County 05 / Old Highway 07 | Riverside and abandoned-area access | Mixed or deteriorated surfaces |
| Dirt roads | Farms, backwoods, hunting camps | Dirt, mud, ruts |
| Service lanes | Industrial yards and building access | Gravel or asphalt |
| Levee roads | Flood protection and river access | Gravel or paved crest |

### Alternative network structures discussed

1. **Delta Loop:** irregular outer loop with five inward spurs; a broken bridge could force detours. The earlier ten-minute driving estimate is illustrative, not measured.
2. **Spine & Branch:** north–south asphalt backbone connecting A, C and E, with gravel branches and a flooded dead end.
3. **Levee-Edge Network:** river-parallel levee route with lower farm access tracks and an eroded Old River Road.
4. **Backroads Triangle:** three towns linked by asphalt, gravel and dirt, with farm access and an upland radio-tower spur.
5. **Cross-Grid:** two intersecting routes for early vehicle and AI testing; extend into natural curves after validating the basic junction.

## 5. Illustrated regional map library

The seven images below are the actual concept illustrations from the discussion. They are alternative layouts or regional modules, not seven independently approved 25 km² maps. Their final footprints must fit the shared world budget. Road labels, crossings and scale indicators in the images are illustrative; the written design intent takes precedence where they differ.

### Map 01 — Delta Loop / Five-Town Layout

![Map 01: Delta Loop / Five-Town Layout](images/01-delta-loop.png)

- **Layout:** Outer paved loop, interior cross routes, rounded corners, eastern river and drainage channels.
- **Design purpose:** Establish the primary road hierarchy and test alternate routes between towns.
- **Manual build approach:** Place the loop first, then interior junctions and bridge approaches.
- **Concept limitation:** Town B is not labeled in the artwork; add it in the blockout. The scale bar and some road labels are unreliable.

### Map 02 — Bayou Crossing

![Map 02: Bayou Crossing](images/02-bayou-crossing.png)

- **Layout:** Two settlements on opposite banks of a winding river, a paved loop with two crossings and a dirt backroad crossing.
- **Design purpose:** Create alternate river crossings and access to wetlands, with possible swamp or boat gameplay later.
- **Manual build approach:** Lay out the river first; place bridge endpoints on stable banks and connect dirt roads to the highway.
- **Concept limitation:** The dirt crossing needs a defined bridge, ford or closure; the old bridge condition is not depicted clearly.

### Map 03 — Hillside Route

![Map 03: Hillside Route](images/03-hillside-route.png)

- **Layout:** Winding paved route, tight bends, a valley stream and rolling terrain.
- **Design purpose:** Test vehicle handling, grade changes and sightlines; reserve a lookout and radio tower for later.
- **Manual build approach:** Use this near the Delta bluff transition; smooth spline grades and verify curve radii.
- **Concept limitation:** The illustration does not show the proposed central town or dirt switchbacks; these remain optional additions.

### Map 04 — Farmland Plains

![Map 04: Farmland Plains](images/04-farmland-plains.png)

- **Layout:** Rectangular crop fields, straight rural grid, farm buildings and a river edge.
- **Design purpose:** Provide long sightlines, agricultural access and connections between three proposed farm settlements.
- **Manual build approach:** Place straight county roads along field boundaries; add narrow farm tracks and drainage culverts.
- **Concept limitation:** The artwork depicts mostly tan roads and does not label three towns or distinguish the proposed paved highway.

### Map 05 — Industrial Outskirts

![Map 05: Industrial Outskirts](images/05-industrial-outskirts.png)

- **Layout:** Crossroads, scrapyard, factories, truck depot, canal and diagonal railway.
- **Design purpose:** Create industrial access, truck circulation and future resource destinations.
- **Manual build approach:** Build the main intersection, rail crossing and canal bridge; reserve gravel service yards and turning space.
- **Concept limitation:** Service connections and the proposed damaged underpass are not clearly depicted; plan them separately.

### Map 06 — Riverside Floodplain

![Map 06: Riverside Floodplain](images/06-riverside-floodplain.png)

- **Layout:** Paved routes on both sides of a winding river, bridges and a road terminating at the water.
- **Design purpose:** Provide flood-related detours and access to a raised settlement.
- **Manual build approach:** Define levee crest, flood elevations and dry alternate access before road placement.
- **Concept limitation:** The artwork does not clearly distinguish levees, damaged bridges or inundation extents.

### Map 07 — Ghost Hamlet

![Map 07: Ghost Hamlet](images/07-ghost-hamlet.png)

- **Layout:** Abandoned rural settlement, dirt loop, curving asphalt, creek, fallen trees and a broken-road concept.
- **Design purpose:** Create a remote story location with restricted access and exploration opportunities.
- **Manual build approach:** Build the main road, hamlet access loop and a deliberate closure with safe turnaround space.
- **Concept limitation:** Four houses are visible rather than the proposed five; the bridge marked out appears visually continuous and must be blocked or removed in the level.

## 6. Additional proposed maps (not yet illustrated)

| Map | Concept | Road and terrain design |
|---|---|---|
| 08 | Bayou Ferry | Wide river, ferry approaches, muddy ramps, bait shop, gas station, checkpoint huts and a half-sunk barge concept. |
| 09 | Bridge County | Broken major bridge, disconnected asphalt approaches, alternate access, rescue camp and bluff lookout. Consider a regional highway bridge rather than assuming a suspension bridge is necessary. |
| 10 | Timber Ridge | Woodland logging tracks, sawmill access, winding dirt routes and an eastern paved connection. |
| 11 | Highway Service Row | Proposed 3–4 km highway corridor with motel, diner, fuel station and rear service connections; share the existing highway rather than adding a separate full-length region. |
| 12 | Riverbend Junction | S-shaped river, northern and southern crossings, central wetlands and two opposing settlements. |

## 7. Manual Unreal Engine construction workflow

1. **Prepare landscape:** confirm world dimensions, landscape resolution and streaming setup; establish water elevations, floodplain and drainage channels.
2. **Inventory the pack:** test straight pieces, curves, intersections, end caps, bridges if supplied, materials and collision. Identify whether it uses Landscape Splines, actor splines or modular meshes.
3. **Create a test junction:** use the Cross-Grid concept to test alignment, lane widths, mesh seams, terrain deformation and vehicle collision.
4. **Block out the master network:** mark town centers and highway exits. Use the concept images as references, not exact spline coordinates.
5. **Build the highway:** place long straights and gentle curves first, then the outer loop or spine. Keep grades smooth and avoid abrupt vertical transitions.
6. **Add county roads:** connect towns with T- and four-way junctions; use compatible junction meshes or custom transitions. Check that lane markings and shoulders line up.
7. **Add dirt and service roads:** use narrower routes, realistic access points, gradual surface transitions and dead ends with turning space.
8. **Construct crossings:** establish bridge decks, approaches, culverts and embankments. Do not deform riverbeds upward merely to make roads conform to terrain.
9. **Test vehicles:** drive both directions at expected speeds; check suspension, collision, curve handling, slopes and seams.
10. **Test AI:** verify pedestrian NavMesh coverage and junction continuity; vehicle routing may need a separate lane or road graph. Test blocked routes and alternate paths.
11. **Optimize:** profile spline meshes, collision, draw calls, streaming and shadows. Evaluate Nanite and Virtual Shadow Maps where supported rather than enabling them indiscriminately. The earlier 200 m spline-segment suggestion is not a universal requirement; use mesh length, curvature and profiling to choose segmentation.
12. **Document:** assign road IDs, record screenshots and update the map library as actual roads are completed.

### Suggested starting dimensions (new planning defaults)

These are adjustable blockout targets, not pack specifications or legal road standards.

| Road | Approximate traveled width |
|---|---:|
| Two-lane highway | 6.6–7.2 m |
| County road | 5.5–6.6 m |
| Gravel road | 4–6 m |
| Farm track | 3–4 m |
| Service lane | 3–5 m |

Allow additional space for shoulders, ditches, embankments and clearances. Verify scale in Unreal units (1 m = 100 cm by default).

## 8. Design principles and future gameplay

- Roads should tell a story through wear, cracks, overgrowth, flooding and closures.
- Use natural transitions from asphalt to gravel to dirt; avoid uniformly perfect roads.
- Let geography explain the network: field boundaries, waterways, levees and settlement access.
- Provide alternate routes where practical, while preserving meaningful remote dead ends.
- Reserve landmarks such as bridges, billboards, mailboxes, silos and radio towers for orientation in later phases.
- Potential future gameplay includes checkpoints, resource drops, swamp exploration, industrial scavenging, flood detours and abandoned-settlement stories. These are ideas, not implemented features.

## 9. Development checklist

- [x] Define rural Mississippi road-first vision.
- [x] Identify primary FAB asset pack.
- [x] Draft five-town network and road hierarchy.
- [x] Select colored top-down visual style.
- [x] Create seven concept illustrations.
- [ ] Confirm engine version and installed pack capabilities.
- [ ] Set final regional footprints within the 25 km² world.
- [ ] Add elevation and drainage reference.
- [ ] Build first spline and junction test in Unreal.
- [ ] Finalize town names and road IDs.
- [ ] Block out highway and county roads.
- [ ] Validate bridges, dirt roads, vehicle suspension and AI navigation.
- [ ] Profile performance and streaming.
- [ ] Add roadside foliage, ditches and props in later phases.
- [ ] Illustrate maps 08–12 if retained.

## 10. References and source notes

- Original project `README.txt` and `State of Decay 2 - C++.txt` (included in `sources/`).
- This road-layout discussion and its original generated map illustrations.
- *State of Decay 2* (2018): road density, terrain blending and small-town structure.
- Mississippi Delta satellite imagery: proposed real geography reference for future research.
- *American Truck Simulator*: road scale and signage reference.

No live asset documentation or satellite research was performed for this consolidation. No Unreal project was edited or tested. The illustrations are concept art rather than measured plans. New implementation defaults and geographic adjustments in this guide are recommendations, not previously approved requirements.

## 11. Revision history

| Date | Update |
|---|---|
| 2025-11-05 | Original road network README draft. |
| 2026-12-15 | Consolidated discussion, seven maps, reference images, future concepts and manual construction guide. |
