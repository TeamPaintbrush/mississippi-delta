# Main Street and The Last Delivery

A small PC movement and atmosphere prototype built on the existing Three.js preview. All scenery and ambient audio are generated locally. This is a reference for evaluating scale and mood before choosing the final game engine and expanding the town.

## Run and package

From the repository root, run `npm --prefix viewer ci`, then `npm --prefix viewer run dev`. Visit the Vite server’s `/town.html` route.

Build the character menu with `npm --prefix viewer run build`. Build the town with `npm --prefix viewer run build:town`. These generate self-contained `viewer/dist/Deputy.html` and `viewer/town-dist/Town.html`. Put both files in the same directory and open Deputy.html for round-trip menu navigation. Opening Town.html directly hides the links back to the menu. The standalone Town.html can also be opened directly in a WebGL 2 browser.

No runtime downloads, accounts or keys are required. The portable file includes the GLB, bundled Three.js, embedded Oswald font and applicable licenses.

## Controls

- WASD or arrow keys move relative to the fixed angled camera.
- Shift runs. Mouse wheel adjusts camera distance.
- E interacts at a door or room sign. Enter the office at the starting doorway. F toggles the light. Choose Play from Deputy.html to start the case.
- Escape pauses. Resume or return to the police station from the pause screen.
- Atmosphere controls include time of day, automatic sunset into night, rain, volume, effects quality, reduced motion, a storm preview and an overview.

## Architecture for later mobile input

`input.js` produces normalized movement actions, `simulation.js` handles movement, collision and vehicle yielding without a rendering dependency. Touch or gamepad adapters can feed the same action shape. `world.js` owns scenery and building bounds, `weather.js` owns visual atmosphere, `audio.js` synthesizes the sound bed, and `app.js` connects the systems.

Capped pixel density, material batching, instanced moss and splash rings, and a lightweight quality option limit rendering cost. Real phone performance, touch controls, app lifecycle and platform packaging have not been validated. These interfaces reduce coupling, but do not promise an automatic mobile port.

## Checks

Run `npm --prefix viewer run test:town` for movement, collision, prompt and vehicle checks.

The optional offline browser smoke test is `python3 viewer/town/tests/offline_smoke.py`. It requires Python Playwright and Chromium on PATH. Build the town first. It blocks external requests, checks the police station prompt, keyboard movement, pause/reset, sunset and night controls, delayed thunder, and records screenshots to /tmp.

After building both previews, run `python3 tools/package-previews.py` and `python3 viewer/town/tests/packages.py`. The package test uses Playwright to extract both ZIPs and serve their contents through an isolated browser route. It checks the slideshow, dialogs, character selection and saved settings, menu navigation, and standalone town controls. Direct file launch on Windows needs a separate check.

Run `python3 viewer/town/tests/mission.py` after packaging to exercise the full mission with keyboard input in Chromium. This test skips GPU draw calls while walking between stops. Use the smoke test for rendering checks.

## Current limits

Eight buildings with a separate cutaway scene for the office. Door visits use timed disappearance and return. Pedestrians follow scripts and can overlap. Windows are shaded panes, not room interiors. Roofs use an occlusion aid to keep the character visible. Rain has animated drops and puddle rings, rather than a fluid simulation. Wet materials use lighting highlights, without real-time reflected buildings. The ambience is synthesized and represents the sound palette, rather than species-accurate field recordings. The passing vehicle yields to the player, but has no driving or traffic AI system. The distant freight train is scenery.
