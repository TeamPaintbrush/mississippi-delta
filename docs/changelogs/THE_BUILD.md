# The Build

Keep the three moss attachment points in `viewer/town/wetlands.js` aligned with the lower forks in `art/delta_kit.py`. The moss strips hang below their local origin. The vertex shader uses this distance to keep the tops fixed while the lower strands move. Reduced motion freezes the wind and surface animation.

After rebuilding Deputy.zip, run `python3 viewer/town/tests/mission.py --intake` for two detainees, a west bay parking checkpoint, reload at the secure door, booking and disposition. Use `--traffic` for the original curbside route. The town tests separately simulate driving straight into both stalls.

Regenerate trailer assignments with `python3 docs/world/locations/bayou-main-street/maps/build_swamp_town_map.py --game`. Lot index 6 records vacancy and index 7 records the optional single-wide style. Keep the Blender body visible at survey distance because it replaces the entire house.

Run `blender -b --factory-startup -P art/delta_kit.py` from the repository root with Blender 4.3.2 to regenerate `art/delta_kit.blend` and `viewer/public/delta-kit.glb`. This overwrites both files. Keep changes in the generator. The 25 named meshes carry vertex colors and local ambient occlusion from CPU ray tests. The game supplies directional lighting, instance tint and placement in 32 m blocks. Keep names synchronized with the town builders. Run `npm --prefix viewer run test:town` to verify the exported parts and site access before packaging.

The Bayou Motor Inn uses Blender 4.3.2. Run `blender -b --factory-startup -P art/motor_inn.py` from the root to regenerate the Blender scene and the uncompressed GLB. The offline town packager embeds that GLB alongside the officers.

All PC archives include the same offline `docs/mechanics/controls.html` at the archive root. After packaging, run `python3 viewer/town/tests/gamepad.py --package` for simulated standard controller input.

Last updated: 2026-12-17

What the project is built with today. History is in the [changelog](CHANGELOG.md).

## Profiles

The [studio guide](../../viewer/developer/music-studio.md) covers the four-file developer archive, offline tests and optional MP3 capture. The player build embeds the [Web Audio score](../../viewer/music/README.md). No music service or audio download is required. Only the developer archive includes the studio page.

Run `python3 viewer/town/tests/guidance.py` after repackaging. It checks the live Tab reminder, five-second timeout, mission progression, edge arrow, menu focus, HUD settings, reload and dispatch. Use `python3 viewer/town/tests/mission.py --chase=alley` for reminders across all five pursuit legs. Run `python3 viewer/town/tests/gamepad.py --package` to check the simulated controller against the offline download.

The town build embeds eight MP3 takes via Vite. Check [provenance](../../viewer/combat/sounds/README.md) before replacing audio. Run `python3 viewer/town/tests/combat.py` for decoding, playback, ignition and reset. Run `python3 viewer/town/tests/mission.py --entrances` to confirm that the embedded Moss Motor approaches load the same clips without the fuel drum.

| Profile | Purpose | Status | Where it runs | Notes |
|---|---|---|---|---|
| local-dev | Development | Active | Vite server on this PC | No env file needed |
| PC download | Playtesting | Active | `Deputy.zip`, `Town.zip`, opened in a browser | |
| developer tools | Cast, assets and Music Studio | Active | `viewer/developer/` | Not part of player builds |
| production | Released game | Not decided | | Engine and platform open; PC first |

## Tech stack

| Layer | Choice | Version | Notes |
|---|---|---|---|
| Language | JavaScript | ES modules | Python for packaging and browser tests |
| 3D | Three.js | 0.180 | |
| Bundler | Vite | 7 | Needs Node 22.12+ |
| Fonts | Oswald, Rye | Fontsource 5 | |
| Testing | Node test runner; Playwright | | |
| Saves | Browser storage | | |
| Game engine | Not decided | | |

## Commands

| Task | Command (from the project root) |
|---|---|
| Install | `npm --prefix viewer ci` (stop the dev server first) |
| Run | `npm --prefix viewer run dev -- --port 5199 --strictPort --host 127.0.0.1` |
| Test | `npm --prefix viewer run test:town` |
| Custody | `python3 viewer/town/tests/mission.py --traffic` tests backup and two occupants. `--patrol` checks Picture House. |
| District driving | `python3 viewer/town/tests/roads.py` checks pursuit and handoff using Deputy.zip. |
| Garage entrances | `python3 viewer/town/tests/mission.py --entrances` checks both starting positions with and without advance backup. |
| Reception review | `python3 viewer/town/tests/mission.py --review` seeds the return trip for both officers, cancels and confirms each ending, reloads the notebook and checks a radio handoff. Use `--deputy --ending=2` separately to start from Play as the deputy. |
| Packaged Chapter One | `python3 viewer/town/tests/mission.py --follow --ending=0` runs Play through the alley pursuit and Reception. Use `--ending=1` or `--ending=2` for the other decisions. |
| Pursuit checkpoints | `python3 viewer/town/tests/mission.py --chase=depot` starts after rescue. Routes are `alley`, `depot` and `contain`. Add `--render` for screenshots. Use `--chase=alley --timeout` for trail loss or `--chase=alley --down` for officer down, restart and withdrawal. `chase_player.js` plays each stage with key and mouse input. |
| Tow return | `python3 viewer/town/tests/mission.py --drive` drives the wrecker. `--activities` covers dispatch recovery. |
| Build | `npm --prefix viewer run build` and `build:town` |

## Known gaps

- Gang boss fights, upgrades and debts: see [open tasks](../../opentask.md).
