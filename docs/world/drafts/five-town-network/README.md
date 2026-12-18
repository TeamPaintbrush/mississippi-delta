# Mississippi Delta — Five-Town Road Network

> **Unapproved draft:** The locations, dimensions, and Unreal Engine workflow below are proposals from an older road-planning phase, not final project requirements. See [the current project context](../../../PROJECT_CONTEXT.md) for the latest direction and open decisions.

**Design brief | Unreal Engine 5 | 5 × 5 km | Concept stage**

## 1. Project objective

Build a believable rural Mississippi open world inspired by State of Decay 2. The current phase focuses on roads, not finished buildings, gameplay or population simulation. Five distinct small towns should be separated by farmland, woodland and open countryside, rather than forming one continuous urban grid. The immediate deliverable is a top-down visual planning reference for manually assembling modular roads in Unreal Engine.

- Map area: 25 km² (5,000 × 5,000 m).
- Unreal scale: 500,000 × 500,000 Unreal units at 1 unit = 1 cm.
- Terrain: initially level; drainage, levees and modest terrain variation may be added later.
- Asset reference: [Road pack on FAB](https://www.fab.com/listings/d6431ffb-60d9-41f4-8b8b-551c8ec6b945).
- Visual style: overhead orthographic view, green terrain, dark asphalt, lane markings, rounded corners, small building clusters and clear intersections.

## 2. Original visual reference

![User-supplied overhead modular road reference](images/reference.jpeg)

The supplied example demonstrates rectangular blocks, straight road sections, rounded 90-degree bends, T-junctions, four-way intersections and short access roads. Use this vocabulary within individual towns, not as one giant grid spanning the entire world. Buildings are placeholders for scale and town identity.

## 3. Five-town distribution

The discussion initially proposed four peripheral towns and a central hub. The following consolidates that idea with the town identities in the project README. Coordinates are proposed planning targets, measured in kilometers east and south from the northwest corner, not surveyed positions or approved final placements.

| Town | Position (x, y) km | Identity | Local road pattern |
|---|---|---|---|
| A | 0.8, 0.9 | Industrial hub: garage, fuel station, scrapyard | Compact 3 × 2 grid, service lanes |
| B | 4.1, 0.8 | Residential and farming community | 2 × 3 grid, farm access roads |
| C | 2.5, 2.5 | Main town: shops, church, town hall | 3 × 3 grid, central junction, optional bypass |
| D | 0.9, 4.0 | Riverside or floodplain settlement | L-shaped streets, curved levee road |
| E | 4.1, 4.2 | Abandoned neighborhood / story zone | Sparse 2 × 2 grid, dead ends |

Town letters changed between early messages; this document standardizes C as the central hub and D/E as southwest/southeast. Earlier suggestions of 500 m blocks would make towns disproportionately large for this map. As a proposed refinement, start with 60–120 m blocks and roughly 300–600 m town footprints, with C potentially larger. Preserve substantial countryside between settlements.

## 4. Road hierarchy

| Class | Function | Proposed treatment |
|---|---|---|
| Primary highway | Connect all five towns through a continuous network | Two-lane asphalt, center markings, broad bends |
| County road | Alternate connections and rural travel | Narrower paved road, occasional gravel |
| Local street | Town blocks and residential access | Modular straight sections, corners, T and cross junctions |
| Dirt road | Farms, woodland, remote locations | Unmarked dirt or gravel, irregular alignment |
| Service lane | Industrial yards and individual properties | Short access spurs, dead ends |

Two-lane highways are the preferred rural baseline; four-lane sections were discussed as an option, not a requirement. Avoid excessive highway density or a perfectly rectangular perimeter that makes the world feel like a racetrack.

## 5. Concept 01 — Structured grid and central junction

![First generated road concept](images/concept-01.png)

The first sketch explores a perimeter route, orthogonal connecting roads, rounded corners and a central roundabout. It is useful for studying modular connections and block shapes. However, the five towns are not clearly separated or consistently labeled. Treat it as a geometry study, not a finished five-town master plan.

## 6. Concept 02 — Highway loop and organic rural connections

![Second generated road concept](images/concept-02.png)

The second sketch explores a marked asphalt loop, winding county roads and thinner rural branches. It introduces a more organic road network than the first version. Its labels contain errors (D is duplicated, B and E are missing), and the legend obscures the southeast area. It also lacks detailed town street grids. Retain the road-flow idea rather than copying the drawing literally.

## 7. Consolidated road layout

The proposed network combines the modular local grids of Concept 01 with the rural curves of Concept 02.

- Primary connections: A–C, B–C, C–D and C–E.
- Outer connections: A–B, B–E, E–D and D–A, forming an optional irregular loop.
- Optional central bypass: connect approaches to C without forcing every trip through its downtown.
- Secondary roads: add selected farm shortcuts, scenic bends and rural T-junctions; avoid duplicating every primary connection.
- Local streets: give each town its own recognizable street pattern, with at least one usable connection to the regional network.
- Dead ends: reserve for farms, isolated houses, industrial yards and exploration destinations.

```mermaid
graph TD
 A[Town A - Industrial] --- B[Town B - Farming]
 A --- C[Town C - Main town]
 B --- C
 A --- D[Town D - Riverside]
 C --- D
 C --- E[Town E - Abandoned]
 B --- E
 D --- E
```

The diagram shows connectivity, not geographic scale. The central hub should offer alternate routes so a blocked road does not necessarily isolate an entire town.

## 8. Mississippi Delta environment

Use flat agricultural fields, tree belts, drainage ditches, gravel farm entrances and scattered rural properties to separate towns. A bayou or river along the southwest side is an optional feature, with a levee road or bridge where appropriate. Preserve long stretches of open land and occasional curved roads. Roadside landmarks such as churches, fuel stations, signs and farm buildings can later help players navigate naturally.

## 9. Unreal Engine implementation

1. Create the 5 × 5 km landscape and establish world origin and boundaries.
2. Inspect the purchased road pack: actual mesh dimensions, pivots, lane widths, spline support, collision, junction types and snapping increments.
3. Mark the five town centers and reserve town footprints with temporary volumes.
4. Block out primary routes using straight and curved modules or supported splines.
5. Install T-junctions and four-way intersections before filling local grids. Use a roundabout only if compatible pieces or custom geometry are available.
6. Add the outer connections and optional bypass; verify that every town is reachable.
7. Build town streets, access roads, dirt spurs and dead ends.
8. Check mesh seams, lane continuity, collision, turning clearance and terrain transitions.
9. Paint terrain shoulders and add drainage, foliage and signage after road geometry is stable.
10. Test driving, AI navigation and performance across the complete network.

Manual modular placement is the current design direction. The project C++ notes also discuss ARoadPiece, ARoadBuilder, junction detection and spline-based terrain conformity as possible future automation. These are planning concepts, not implemented or tested systems. The exact FAB pack version, mesh inventory, spline behavior, engine compatibility and bridge availability have not been independently verified for this document. Do not assume automatic terrain conformity or a particular World Composition compatibility claim without testing the installed assets.

## 10. Design acceptance checklist

- [ ] Exactly five identifiable towns, separated by countryside.
- [ ] Every town has a connected road entrance and a distinct local street layout.
- [ ] Primary routes and secondary roads are visually distinguishable.
- [ ] Road geometry fits the actual modular asset dimensions.
- [ ] Intersections connect cleanly and support vehicle turns.
- [ ] Alternate routes and selected dead ends support exploration.
- [ ] Towns and road network fit within the 5 × 5 km boundary.
- [ ] Final top-down map has accurate labels, scale and an unobstructed legend.
- [ ] Vehicle traversal, collision and AI navigation are tested.

## 11. Next design pass

Create a new square, full-color overhead master plan with exactly five separate town clusters, each containing visible internal roads. Place the largest town near the center, connect the others with irregular rural roads, and show large farmland gaps. Include a north arrow, kilometer scale and small legend outside the road area. Once approved, translate the drawing into measured Unreal Engine blockout coordinates.

## 12. Source and status notes

This document consolidates the current conversation, the user-supplied reference image, both generated concept sketches, and relevant project notes from `README.txt` and `State of Decay 2 - C++.txt`. Proposed coordinates, refined block sizes and the consolidated connection graph are new planning recommendations, not previously approved specifications. The images are conceptual illustrations, not dimensionally accurate construction drawings. Earlier external visual links are not embedded because their image contents and availability were not verified; the three available conversation images are included locally.

**Status:** Concept design — awaiting final layout approval.
