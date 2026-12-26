# Real road templates

**Everything for this level lives in this folder:** the drivable 3D level ([index.html](index.html) and `template-world.js`), the planning map ([road-map.html](road-map.html)), the build scripts, and one folder per area with its data. Start the dev server with `cd viewer && npm run dev`, then open http://localhost:5173/road-template/ (add `?area=tunica` and so on). **Game plan:** [road-map.html](road-map.html) can place the game's towns on any area at true size (tick "Show the game plan", then drag). Sizes marked guess are placeholders. **Feature comparison with the game:** [compare.html](compare.html) (41 rows, editable, with the game and the level side by side). Only `../fleet/vehicles.js` (the cruiser model) is borrowed from the game.

Road shapes from real Mississippi Delta areas, used as unnamed templates for placing roads. Names are removed. Nothing here is a game location. Data © OpenStreetMap contributors (ODbL), so credit is required, and distributing the road JSON means offering it under the same licence.

Each box is about 1.9 × 1.8 miles.

| Folder | Area (nearest town) | What it is good for |
| --- | --- | --- |
| `clarksdale` | Clarksdale | Diagonal highway, y-junction, cloverleaf interchange, creek |
| `tunica` | Tunica | Highway crossing a small grid town, long straight county roads, drainage ditches |
| `rolling-fork` | Rolling Fork | Highway with ramps, a creek through town, bayou-side road, farm roads |
| `rosedale` | Rosedale | Main street spine, curving levee and river-bank roads, dirt tracks |
| `cleveland` | Cleveland | Dense town grid, rail corridor, creek |
| `indianola` | **Delta Row** (shapes from the Indianola area) | Main highway, creek through the grid, rail line |
| `greenville` | Greenville | Dense diagonal river-town grid, river road |

Each folder holds `osm-raw.json` (download), `road-template.json` (game-ready, local metres, x east and z south), `swamp.json` (pools, cypress and reeds, read by both the map and the 3D page), and `road-template.svg` and `.png` (preview).

**Rebuild:** `python build_template.py <folder> <lat> <lon>`, after saving an Overpass download of the box as `<folder>/osm-raw.json`.

**Map page:** [road-map.html](road-map.html) draws all seven in the Swamp Crossing map style (500 ft grid, A–T by 1–20, toggles, click a cell for its roads, creek and a placement hint). Each folder's `road-template.png` and `.svg` are the same drawing. Rebuild with `python build_road_map.py` after `build_template.py`.

**Better roads (Delta Row):** `build_better_roads.py` turns `indianola/road-template.json` into `indianola/better-roads.json`: the interstate, bridges, ramps, one-way frontage roads, junctions and road types. `drive-audio.js` makes the car sounds in code. `town-traffic.js` runs the moving cars on every road but the interstate, and hands cars to and from it on the ramps. `better-roads.js` lays it in 3D with the kit in `../mission-buildings/roads/road.js`, and the planning map draws the same file. Choose which crossroads get a bridge or an exit in `PLAN` at the top of the script, then run `python build_better_roads.py` and `python build_road_map.py`. Afterwards save `road-template.svg` as `road-template.png` (1708 px) for the in-game map. Exit names on the signs are placeholders.

**Swamp Crossing (Delta Row):** `swamp-crossing.js` places the town. `PLACES` at the top lists where the eight mission places stand, using the same builders as their own pages. `swamp-lots.js` holds the ordinary homes, shops, farms, fields and street things. `town-builder.js` has the shared tools: it joins each building into a few draws, trims mission ground to its plot, makes walls solid and hides what the haze covers. `car-park.js` draws the parking lots: driveways open straight into a lane and no stall is laid across one. Lots need 60 ft across the lane. Each lot records its driveways, and poles, lamps and kerb cars keep clear of them. `STRIP` in `swamp-crossing.js` sets the main-road shops and their order, and `wayfinder` works out the signs, the `G` arrow and the route on the `M` map. The town adds about 12 seconds to loading. If you move a place, change `layouts/indianola.json` to match and rebuild the map.

**On foot:** `on-foot.js` handles getting out, walking, doors, roofs, water and the walking camera. A place can be entered when its line in `PLACES` has `walk: true`; that keeps its rooms, swinging doors and roof separate. All eight mission plots have it. In [Delta Row](./?area=indianola), press M and choose Old main street or Bayou Point. Stop the car, press E to get out and press E near a door to open it. Try the west row of shops and the juke joint, or follow the piers to their sheds. The roof lifts away inside. In two-story buildings, the upper floor also lifts while you are downstairs. Add `&officer=investigator` to play the Investigator.

Address options for the 3D page: `&town=0` leaves the town out and loads fast, `&roads=old` shows the plain roads, `&at=x,z&h=90` starts somewhere else facing south, `&cam=x,y,z&look=x,y,z` holds the camera still.

**Highway barriers:** concrete barriers run along both edges of every highway and main road, with gaps where side roads and ramps join. They are a tick box on the map page, and in the 3D page (`index.html` in this folder) the `B` key turns them on and off. Barriers are solid when you drive into them.

Run `python3 viewer/road-template/walk-test.py` from the repository root with Vite running. Pass the Vite base URL as the first argument if the port differs from 5173. The Playwright test uses Chromium and exercises movement and collision geometry with drawing disabled.

## Running on Empty

Open [Delta Row](./?area=indianola), press **M** and select **Gas station**. Stop, press **E** to step out, then walk onto the station plot until the case card appears. **F** starts the encounter. You can explore without starting it.

- Aim the pointer at a visible suspect. A cross appears on the target label. Click to fire. **Space** reloads the 15-round pistol. Hold **V** to crouch behind cover. Drag with the right button to rotate the camera during the fight, or use **Q** and **Z**.
- **X** orders visible suspects to surrender. A close command works within 9 m. A wounded suspect or lookout can comply from up to 14 m. Move within 2 m and press **F** to cuff one suspect at a time. **E** remains available for doors and the car.
- The lookout calls from the canopy after spotting you or hearing a shot. Stop the call within 12 seconds to keep the two boat crew out of the last wave. Use the back stairs and roof plank to reach the canopy. The reinforcements appear on land.
- **F** advances after a wave or retries after defeat. The browser saves each cleared wave for the selected officer, including the radio outcome and arrest count. **Shift + F** replays after completion. The tire shop lead is a local result. It does not start the next mission or transfer arrests to Chapter One.

Run `node --test viewer/road-template/gas-case.test.js` for both radio branches and checkpoint rules. With Vite running, `python3 viewer/road-template/gas-test.py` stages the officer at each suspect and checks the encounter controls with Chromium rendering skipped.

### Xbox and PlayStation

Use a browser with standard Gamepad API support on localhost or HTTPS. Press a button with the game focused. If the browser blocks audio, click the page once. A keyboard press or mouse movement returns the prompts to keyboard mode.

| Action | Xbox | PlayStation |
| --- | --- | --- |
| Map and destination | Menu, D-pad up/down, A | Options, D-pad up/down, × |
| Exit map | B | ○ |
| Steer or walk | Left stick | Left stick |
| Run or drive faster | Hold LS click | Hold L3 |
| Accelerate, brake/reverse | RT, LT | R2, L2 |
| Hard brake, recover, lights | B, X, LB | ○, □, L1 |
| Doors, enter or exit car | A | × |
| Change camera height | RS click | R3 |
| Rotate and zoom on foot | D-pad left/right and up/down | D-pad left/right and up/down |
| Start, cuff, advance, retry | Y | △ |
| Aim and fire once | Right stick, RT | Right stick, R2 |
| Crouch, reload, command | Hold B, X, LB | Hold ○, □, L1 |
| Replay after completion | LB + Y | L1 + △ |

Outside combat the right stick turns the camera on foot. In combat, point it toward an on-screen suspect to select a clear target. Center it to aim at the nearest visible suspect in range. The cross marks the selected suspect.

Run `node --test viewer/road-template/controller.test.js` for input and vegetation checks. Use `python3 viewer/road-template/gas-test.py --pad` with Vite on port 5173 to simulate a standard pad through the map and three waves. The test skips rasterization and stages the officer next to each suspect. Check aim, frame times and audio on a physical PC separately.

## The Lodge · Count the Tires, case 6

On [Delta Row](./?area=indianola), open the map and pick **5 · Hunting lodge**. Stop and exit at the south gate. Walk to the gold marker. Press **F / Y / △** to start each scene. You can visit this case directly without a gas station save.

| Scene | Opposition | Route |
|---|---:|---|
| South gate | 5 | Pass the wrecks and check the south tower. |
| Cabin yard | 5 | Cross the dog run and check the crew lodge balcony to the northwest. |
| Waterfront | 6 | Go around the big lodge toward the boat shed. Watch both sides of the bank. |
| Cade’s lodge | 6 | Enter through the south door, check the great room and kitchen, then take the stairs. Cade guards the downstairs gun room. |

Use the same controls as Running on Empty. Arrows beside names indicate a different floor. Clear every suspect by gunfire or by ordering surrender and cuffing. Approach the next marker on foot. Each scene starts with full health and a fresh magazine. Defeat allows a retry at the current position. A reload resumes at the last cleared scene with the selected officer's arrest and casualty counts.

Cade resists until he has two health points or less. Give a close surrender order, then approach within two metres. **F / Y / △** arrests him. **Shift + F / LB + Y / L1 + △** takes his deal. You can also bring him down in the shootout. Once both floors are clear, approach the hijack list in the downstairs gun room. Use the ordinary action to secure it or the modified action to burn it. The modified action on the results card resets this case for replay.

The browser saves the decisions separately per officer. County review, trial, suspicion and business changes remain story plans. This playable route starts at the gate. The standalone wave viewer illustrates additional proposed routes.

Run `node --test viewer/road-template/lodge.test.js` for all six decision combinations. With Vite running, run `python3 viewer/road-template/lodge-test.py http://localhost:5173` with and without `--shoot`. The browser tests stage positions and skip rasterization. They do not verify an uninterrupted walk through the compound.

## Tire and Junk Row · Count the Tires, case 3

Open [Delta Row](./?area=indianola), pick **2 · Tire and junk row** on the map, stop and get out. Choose an approach by walking to it. The nearest entrance gets the gold marker and the HUD names the alternative. Press **F / Y / △** to start each scene. No previous case save is required.

| Scene | First approach | Second approach | Suspects |
|---|---|---|---:|
| Among the wrecks | Roadblock on the main road | Inside the shop at the front counter | 4 |
| Repair yard | Center bay of the drive-through garage | Junk Alley behind the shop | 4 |
| Tire maze | West entrance near the fence | South gap between tire walls | 5 |

You can switch approaches between scenes. The entry changes guard positions. Clear each encounter by shooting or ordering surrender and cuffing. Return to the working shop's office after the maze. Compare the dispatch number with the two plate book entries. **F / Y / △** logs the first plate. **Shift + F / LB + Y / L1 + △** logs the second. A wrong entry can be corrected. The match identifies Finn Lowe in the Sunken Quarter. This is a lead only. Use the modified action on the result screen to replay.

Checkpoints save the selected officer's cleared encounters, route choices, triggered traps, arrests, casualties and the final match in this browser. Retrying after defeat restores the start of the encounter and rearms its traps.

### Hazard warnings

During fights at all three locations, nearby hazards display a warning. Walk around them or hold **V / B / ○** as you cross to bypass them once. A spent hazard disappears. Free exploration remains safe.

| Hazard | Effect |
|---|---|
| Tin alarm | Shortens guards' firing delay. At the gas station it can also advance the lookout's radio call. |
| Broken glass | Costs 15 health. |
| Oil slick | Slows movement for 2.5 seconds. |

Run `node --test viewer/road-template/*.test.js` for route, checkpoint and hazard tests. With Vite running, `python3 viewer/road-template/tire-test.py http://localhost:5173` checks trap positions across the three plots, then stages the officer at each encounter and suspect on both sets of approaches. It skips rasterization and travel between positions.
