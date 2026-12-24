# World maps

Maps of the whole Delta. Maps of one town stay with that town, for example the [Bayou Main Street maps](../locations/bayou-main-street/maps/README.md).

## Delta Loop: the six locations

[Open the map](delta-loop-map.html) ([picture](delta-loop-map.png), [SVG](delta-loop-map.svg))

All six [locations](../locations/README.md) on one Delta Loop layout, each with a highlighted boundary. Click a location on the left to highlight it. Solid outlines are locations; dashed outlines are areas inside them.

| # | Location | Outline color (gang) |
|---|---|---|
| 1 | Town at the Water | Blue (Black Bayou Reapers) |
| 2 | Swamp Crossing | Green (Gator Boys) |
| 3 | Bayou Main Street | Orange (Piney Woods Outlaws) |
| 4 | Levee Road | Red (Levee Kings) |
| 5 | Highway Rest Stops | Purple (Long Haulers) |
| 6 | Memphis | Gray, off the top of the map. Never reached |

The red dashed line is the route north, 1 to 6.

**Reference images:** the four concept images sit in a gallery at the bottom of the page, and clicking one shows it large.

**Links:** click Bayou Main Street on the map to open its [town map](../locations/bayou-main-street/maps/town-map.html), or the small red box to open the [Chapter One block](../locations/bayou-main-street/maps/chapter-one-map.html). Every Bayou Main Street map page links back to this map. The other five locations will get the same links when they have maps of their own.

**Swamp Crossing:** has its own [planning map](../locations/swamp-crossing/maps/swamp-crossing-map.html) with a grid and room for mission bases.

**Status:** a proposed, compressed layout of about 2.6 km by 1.7 km. Boundaries, roads and distances are first guesses, and nothing here is built. Building counts match the location docs (96, 51, 40, 24, 16). The layout idea comes from the Delta Loop concept image in `references/concepts/`, used for inspiration only.

**How the roads were drawn:** from the Delta Loop concept image (`references/concepts/Mississippi Delta_ Delta Loop Map-1.png`), traced over and over until they matched. The highway loop is hand-traced. The county and dirt roads come from the image's beige roads (found by [trace_reference_roads.py](trace_reference_roads.py), saved in [delta-loop-roads.json](delta-loop-roads.json), then joined by hand). [delta-loop-road-check.jpg](delta-loop-road-check.jpg) draws our roads over the image: red is the highway, yellow is county roads, cyan is dirt roads, white outlines are the location boundaries. The rivers, lakes and bay are traced from the image's blue-green water too ([delta-loop-water.json](delta-loop-water.json)), with gaps hidden by trees joined up. Bridges sit where the image shows them.

**To rebuild:** `python build_delta_loop_map.py` in this folder. For the picture, use headless Edge on the HTML file.

## Real road templates

The real-road templates, their planning map and the drivable 3D level all live in [viewer/road-template/](../../../viewer/road-template/README.md). They moved out of this folder so the whole level is in one place.
