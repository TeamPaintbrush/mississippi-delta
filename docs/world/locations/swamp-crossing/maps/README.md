# Swamp Crossing maps

## Planning map

[Open the map](swamp-crossing-map.html) ([picture](swamp-crossing-map.png), [SVG](swamp-crossing-map.svg))

The town on a grid like the Delta Loop concept map (columns A–M, rows 1–10, one block per cell). Solid shapes are built today. Amber dashed shapes are structures the plan needs but the town does not have. Hatched boxes are room kept for mission bases to grow. Click a base, a reserve or any cell for details. Toggles hide trees, grid, districts, bases, reserves and labels.

The mission bases, room check and open questions are written up in [mission-bases.md](../mission-bases.md).

**Source of truth:** the builder runs Node to read `viewer/town/crossing-plan.js`, so lots, roads, piers and districts come straight from the game.

**To rebuild** (from the repo root, needs Python and Node): `python docs/world/locations/swamp-crossing/maps/build_swamp_crossing_map.py`. It writes the SVG and HTML. For the picture, use headless Chrome on the HTML file at 1900 × 1500.

The Bayou Main Street equivalent is the [town map](../../bayou-main-street/maps/swamp-town-map.html).
