# Real road templates

Road shapes from real Mississippi Delta areas, used as unnamed templates for placing roads. Names are removed. Nothing here is a game location. Data © OpenStreetMap contributors (ODbL), so credit is required, and distributing the road JSON means offering it under the same licence.

Each box is about 1.9 × 1.8 miles.

| Folder | Area (nearest town) | What it is good for |
| --- | --- | --- |
| (this folder) | Clarksdale | Diagonal highway, y-junction, cloverleaf interchange, creek |
| `tunica` | Tunica | Highway crossing a small grid town, long straight county roads, drainage ditches |
| `rolling-fork` | Rolling Fork | Highway with ramps, a creek through town, bayou-side road, farm roads |
| `rosedale` | Rosedale | Main street spine, curving levee and river-bank roads, dirt tracks |
| `cleveland` | Cleveland | Dense town grid, rail corridor, creek |
| `indianola` | Indianola | Main highway, creek through the grid, rail line |
| `greenville` | Greenville | Dense diagonal river-town grid, river road |

Each folder holds `osm-raw.json` (download), `road-template.json` (game-ready, local metres, x east and z south), and `road-template.svg` and `.png` (preview).

**Rebuild:** `python build_template.py <folder> <lat> <lon>`, after saving an Overpass download of the box as `<folder>/osm-raw.json`.

**Map page:** [road-map.html](road-map.html) draws all seven in the Swamp Crossing map style (500 ft grid, A–T by 1–20, toggles, click a cell for its roads, creek and a placement hint). Each folder's `road-template.png` and `.svg` are the same drawing. Rebuild with `python build_road_map.py` after `build_template.py`.

**Highway barriers:** concrete barriers run along both edges of every highway and main road, with gaps where side roads and ramps join. They are a tick box on the map page, and in the 3D page (`viewer/road-template.html`) the `B` key turns them on and off. Barriers are solid when you drive into them.
