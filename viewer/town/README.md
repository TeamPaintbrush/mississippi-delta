# Main Street and The Last Delivery

A small PC movement and atmosphere prototype built on the existing Three.js preview. All scenery and ambient audio are generated locally. This is a reference for evaluating scale and mood before choosing the final game engine and expanding the town.

## Run and package

From the repository root, run `npm --prefix viewer ci`, then `npm --prefix viewer run dev`. Visit the Vite server’s `/town.html` route.

Build the character menu with `npm --prefix viewer run build`. Build the town with `npm --prefix viewer run build:town`. These generate self-contained `viewer/dist/Deputy.html` and `viewer/town-dist/Town.html`. Put both files in the same directory and open Deputy.html for round-trip menu navigation. Opening Town.html directly hides the links back to the menu. The standalone Town.html can also be opened directly in a WebGL 2 browser.

No runtime downloads, accounts or keys are required. The portable file includes the GLB, bundled Three.js, embedded Oswald font and applicable licenses.

## Last Light

Open **Combat** from the menu or visit `/town.html?mission=combat` on the development server. Use WASD, Shift and C for movement, the mouse to aim and fire, R to reload and Escape to pause. The combat simulation lives in `viewer/combat/encounter.js`. Run `npm --prefix viewer run test:town` for simulation checks. After packaging, run `python viewer/town/tests/combat.py` with Playwright and Chromium to exercise the offline menu, loadout, firing, pause, restart and both outcomes.

## Town controls

- WASD or arrow keys move relative to the fixed angled camera.
- Shift runs. Mouse wheel adjusts camera distance.
- T opens a nearby conversation. Ask about the weather or, during the case, Eli.
- E interacts at doors, counters and room signs. Enter the sheriff’s office, Delta General Store or Magnolia Diner. To leave a shop, return to the front edge and choose Main Street. F toggles the light. Choose Play from Deputy.html to start the case.
- Choose a county cruiser, municipal interceptor, county SUV, patrol pickup, prisoner transport or unmarked sedan on the welcome screen. Reload to choose another vehicle.
- L switches between lights, lights with siren, and off while driving. Reduced motion keeps both emergency colors steady.
- V enters the vehicle near the station or exits after stopping. W drives east, S reverses west and A/D change lanes while moving.
- R opens dispatch in both Play and Explore Town. E at the Picture House advances the alarm investigation. Use R again to file the report. Test with `python3 viewer/town/tests/mission.py --patrol`.
- Choose personal booking at the confirmed warrant. Use E to search, load, unload by the station, enter, book at Reception, place in Holding and process the disposition. Bring the vehicle to the theater first for the full return drive. Clear the tipped crates on foot if necessary.
- I opens the [patrol bags](../../docs/mechanics/resources-and-loot.md#main-street-patrol-prototype). Run `python3 viewer/town/tests/corruption.py` for the investigator’s alternate search, sale and review across a reload.
- Escape pauses. Returning to the station from the pause screen is disabled during personal custody.
- Atmosphere controls include time of day, automatic 24-hour lighting and changing weather, rain, volume, effects quality, reduced motion, a storm preview and an overview.

## Daily routines

The clock advances two game minutes per active second. Shifts start at 00:00, 05:00, 08:00, 11:30, 14:00, 17:30, 19:36 and 22:00. The street and diner share one roster. Relief workers take over the office, store and diner from 19:36 to 05:00 so mission counters stay open. Rain, time and emergency activity change traffic speeds. The time and rain sliders each disable their own automatic control.

The per-officer key `delta.district.v1.<actor>` saves the clock, weather controls, elapsed time, resident memories, conversations and the west-lot incident. Embedded encounters receive a snapshot of the atmosphere and return elapsed time. Standalone combat and Swamp Run advance the sky and save on page exit. Swamp Run uses the deputy's settings. The incident timer only advances while playing Main Street. At 18 seconds a prowler approaches a parked sedan west of the station across Main. Get within four metres or sound the siren within 16 metres before the 911 call at 24 seconds to interrupt the theft. Unit 32 arrives and interviews Mabel Reed. Speak to her with T to record her account. Use `python3 viewer/town/tests/mission.py --living` to check intervention, physical response, the notebook, reloading and midnight.

Work, breaks and meals use separate repeating timers. The courier alternates between shops every 56 simulation seconds, waiting when a pedestrian blocks the lane. New courier trips wait off the block during the alarm. The time slider changes the shift and lighting independently of the courier timer. Exterior doors swing on approach. Use E to transfer between separate scenes. Reduced motion skips the fade and snaps the door into position.

Play and Explore Town share a shift. The per-officer key `delta.shift.v1.<actor>` records completed actions, choices, dispatch progress, filed reports, the tracked lead, curb event, patrol balances and custody parking checkpoint. The loader replays legal steps and reads earlier patrol logs. The garage runs in a temporary combat frame while the street is paused. Returning without a successful handoff keeps the garage objective open. The combat demo keeps its own progression.

Run `python3 viewer/town/tests/mission.py` to check the no-shots garage route and final decision. Use `--activities` for a shift seeded after the rescue that tests the yard, case links, dispatch and roadside work. Use `--porch` for switching leads across a reload, `--patrol` for the full court release route with a passenger reload and `--spill` for the curb incident.

## Architecture for later mobile input

`input.js` produces normalized movement actions, `simulation.js` handles movement, collision and vehicle yielding without a rendering dependency. Touch or gamepad adapters can feed the same action shape. `world.js` owns scenery and building bounds, `weather.js` owns visual atmosphere, `audio.js` synthesizes the sound bed, and `app.js` connects the systems.

Capped pixel density, material batching, instanced moss and splash rings, and a lightweight quality option limit rendering cost. Real phone performance, touch controls, app lifecycle and platform packaging have not been validated. These interfaces reduce coupling, but do not promise an automatic mobile port.

## Street rendering

The town simplifies the character geometry for the overhead camera. `batch.js` combines colors into one skinned mesh per actor and clusters nearby vertices only within the same rigid joint and material. The character preview and cast review retain their full geometry. Vehicles and benches combine opaque parts with matching lighting needs. Window panes share a patterned glass texture. `finishes.js` paints gutter debris, light spill and wet-road highlights into reusable textures. Their brightness changes with rain and time of day. They do not reflect moving objects.

Run `python3 viewer/town/tests/benchmark.py` for a stationary comparison using Town.zip, or pass another ZIP path as the first argument. Run one benchmark at a time. It saves sunset and rainy-night screenshots in viewer/town-dist. The script samples 16 animation-frame intervals per view in Chromium SwiftShader with a 1280 × 800 viewport, device scale 1, Lightweight effects, and three visible residents at the sheriff’s office.

| Scene | Median frame time | Draw calls | Triangles |
| --- | --- | --- | --- |
| Sunset, 18% rain | 350 → 267 ms | 279 → 87 | 204,638 → 111,646 |
| Night, 95% rain | 333 → 250 ms | 281 → 83 | 203,638 → 110,590 |

The first measurement is from commit 4d06f33. The second uses the street rendering update. Cloud software rendering remains slow and timing varies. Test on a gaming PC before setting a hardware target.

## Checks

Run `npm --prefix viewer run test:town` for movement, collision, prompt and vehicle checks.

The optional offline browser smoke test is `python3 viewer/town/tests/offline_smoke.py`. It requires Python Playwright and Chromium on PATH. Build the town first. It blocks external requests, checks the police station prompt, keyboard movement, pause/reset, sunset and night controls, delayed thunder, and records screenshots to /tmp.

After building both previews, run `python3 tools/package-previews.py` and `python3 viewer/town/tests/packages.py`. The package test uses Playwright to extract both ZIPs and serve their contents through an isolated browser route. It checks the slideshow, dialogs, character selection and saved settings, menu navigation, and standalone town controls. Direct file launch on Windows needs a separate check.

Run `python3 viewer/town/tests/mission.py` after packaging to exercise the full mission with keyboard input in Chromium. This test skips GPU draw calls while walking between stops. Use the smoke test for rendering checks.

## Current limits

Eight buildings with separate cutaway scenes for the office, store and diner. Door visits use timed disappearance and return. Pedestrians follow scripts and can overlap. Windows are shaded panes, not room interiors. Roofs use an occlusion aid to keep the character visible. Rain has animated drops and puddle rings, rather than a fluid simulation. Wet materials use lighting highlights, without real-time reflected buildings. The ambience is synthesized and represents the sound palette, rather than species-accurate field recordings. The pickup and wagon follow fixed lanes and yield to the player. Through-traffic occupants are decorative. The delivery driver switches from a cabin silhouette to a walking model at the curb. The distant freight train is scenery.
