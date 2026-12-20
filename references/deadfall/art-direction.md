# Art direction and build handoff for Codex

Decided by the owner on 2026-12-20. It applies to the whole game: every location, mission and screen. **None of it has been built yet.** The owner wants Codex to build it, one approved slice at a time.

## Contents

1. [Read this first](#1-read-this-first)
2. [The goal](#2-the-goal)
3. [Where the game is today](#3-where-the-game-is-today)
4. [Reference images](#4-reference-images)
5. [Color](#5-color)
6. [Light and atmosphere](#6-light-and-atmosphere)
7. [Characters and combat impact](#7-characters-and-combat-impact)
8. [UI](#8-ui)
9. [Roads and ground](#9-roads-and-ground)
10. [Buildings and props](#10-buildings-and-props), including [Blender](#blender)
11. [Work plan](#11-work-plan)
12. [Code map](#12-code-map)
13. [Running, testing and screenshots](#13-running-testing-and-screenshots)
14. [Rules](#14-rules)
15. [Not decided](#15-not-decided)

## 1. Read this first

1. Read [AGENTS](../../AGENTS.md), [project context](../../docs/PROJECT_CONTEXT.md), [memory](../../docs/memory/memory.md) and [open tasks](../../opentask.md).
2. Claude Code also works on this project. The 2026-12-19 commits (motor inn lockdown, mouse steering, Shift speed) and these notes may not be on GitHub yet. Work from the owner's local folder, or ask them to commit and run `git push origin main` first.
3. Look at the images in [references/shadow-tactics](../shadow-tactics) before changing anything.
4. Do Slice 1 only, then stop and show the owner.

## 2. The goal

| Reference | Role | Borrow | Leave out |
| --- | --- | --- | --- |
| *Shadow Tactics: Blades of the Shogun* | **Base** | Colors, readability and UI | Japanese setting and ornament |
| *No Rest for the Wicked* | **Weather and atmosphere** | Heavy air, warm light against cool shadow, wet and worn surfaces | Hand-sculpted detail on a studio scale |
| *Hades II* | **Combat impact only** | Hit flashes and rim light | Neon saturation and mythic ornament |

The result should read as **painterly southern gothic**: humid gold evenings, rusty tin, moss, deep green water and red-lit motel signs. It is a grounded Mississippi police crime drama.

The owner cares most about the Shadow Tactics **UI and colors**. When the references disagree, Shadow Tactics wins. When looks and readability disagree, readability wins.

## 3. Where the game is today

- A browser game built with Three.js 0.180 and Vite, in `viewer/`.
- Geometry is flat-shaded boxes, gables and low-poly shapes built in code. Town architecture is batched into instanced meshes. A grain and stain shader in `finishing.js` gives surfaces some wear.
- Sun, sky, fog, rain and puddles come from one file, `weather.js`, shared by the town and the fights.
- Problems the owner has seen:
  - Night is flat blue-gray. The motor inn at night has almost no warm light.
  - Roads are flat gray ribbons with V-shaped notches at bends.
  - Most buildings read as plain boxes.
  - Fight screens are dark boxes with small monospace text and one long line of controls.
  - Small dark gunmen are hard to pick out at night.

Color and lighting fix the first and last. The UI work fixes the fight screens. Roads and buildings need their own modelling pass (sections 9 and 10).

## 4. Reference images

**[Shadow Tactics](../shadow-tactics)** holds four screenshots the owner picked. They are on the owner's computer only, ignored by Git because the art belongs to its makers and the repository is public. If they are not in your workspace, ask the owner to attach them. In words:

1. **Town by day, gamepad UI.** Tan packed ground, deep brown tiled roofs, green shrubs. People in yellow and red stand out sharply. Round ability and portrait clusters sit in the top corners, a round map bottom right.
2. **Courtyard at night, keyboard UI. The most important one.** Dark blue-slate roofs, glowing amber windows, red walls and lanterns. Bottom left has a large round portrait and squad slots, bottom center a row of square ability tiles with keys, bottom right a round paper map. Characters have a light edge that lifts them off the ground.
3. **Forest road, story shot.** Muted greens, soft mist, long shadows, black bars top and bottom.
4. **Wide courtyard at night.** Pools of warm light against cool surroundings, so the eye goes to the play space.

**[Deadfall](.)** holds 11 screenshots. It stays a reference for action presentation and the development process, and is no longer the look target. The [research notes](deadfall-research.md) include another assistant's unverified claims about that project.

These are look references only. Characters, art, icons, fonts, exact layouts and UI artwork must be our own. Nothing is copied or traced.

## 5. Color

The values below are **proposals, not approved**. Tune them by eye against screenshots, and put the final set in one shared place so later slices reuse it.

| Use | Color |
| --- | --- |
| Night sky light and shadow | `#2b3a5c` |
| Night fog | `#27354f` |
| Night ground | `#3a3540` |
| Window and lamp glow | `#ffb04a` |
| Motel and danger red | `#c23a2b` |
| Dusk sun | `#ffb066` |
| Day ground | `#b89a6a` |
| Roof brown | `#5a3626` |
| Rust | `#8a4a2a` |
| Moss green | `#5f7040` |
| Bayou water | `#1f4a48` |
| UI paper | `#e8d9b4` |
| UI paper, shaded | `#cdb98e` |
| UI ink | `#2a1f17` |
| UI brass | `#b8893c` |

Color with meaning, used the same way everywhere:

| Color | Meaning |
| --- | --- |
| Red | Hostile, incoming fire, critical health |
| Amber | Something to interact with or pick up |
| Blue | Backup and police |
| Green | Health and first aid |

Do not rely on color alone. Keep the text labels and shapes.

## 6. Light and atmosphere

Today's values in `weather.js`, so you know the starting point:

| Item | Current |
| --- | --- |
| Sun | `#ffd2a0` shifting to `#8bb8eb` at night, intensity 3.32 day to 0.32 night |
| Sky fill (hemisphere) | `#c6cfbf` to `#94b6dd`, intensity about 1.43 to 1.25 |
| Ground bounce | `#3e3d2c` |
| Fog | `#a99e7f` to `#253c51`, density about .008 plus rain |
| Window glow | emissive `#ffae54`, strength .25 to 1.95 by night |
| Street lamps | 36 at night. Only on the original Main Street block |

Direction:

- **Dusk** (the signature time): low warm sun, long shadows, blue starting in the shade.
- **Night:** blue shadows, never black, with warm pools from windows, signs, lamps and headlights. Every playable night area needs warm sources. The motor inn needs amber room windows, a red vacancy sign, gate lamps and a few lot lamps.
- **Day:** warm and clear, with tan ground and strong greens.
- **Rain:** darker, glossier roads and lots, with puddles reflecting window color. Puddles are currently only laid around the original block (x -45 to 45, z -4.5 to 4.5), so extend them.
- **Fog:** low and thicker over water. It must never hide a gunman at normal camera height.

Keep point lights few, especially shadow-casting ones. Prefer glowing materials and a soft sprite halo over many real lights, and keep the low quality setting working.

## 7. Characters and combat impact

- The officer and every gunman must separate from the ground at the current camera height, day, dusk, night and rain.
- Add a rim light or thin outline: warm for the officer, blue for backup, red for hostiles.
- Raise character color contrast against the ground. Shadow Tactics does this with strong yellow and red clothing.
- On hit: a flash of about 80 to 120 ms on the body, warm white for hitting a gunman, red for the officer being hit.
- Keep muzzle flash and tracers readable against the new night colors.
- **Reduced flashes and shake** (the `#calm` checkbox) must turn off hit flashes and any new flicker.
- Do not change damage, speeds, ranges or wave timing. This work is presentation only.

## 8. UI

Warm paper-and-ink styling drawn from county paperwork: case files, stamped tags, a brass badge. It replaces the flat dark boxes.

### Fight screen layout

```
 [Objective · wave 2/3]                          [small menu buttons]


                          (middle stays clear)


 (portrait)  health        [R] [B] [M] [Space] [E]            ammo 12 / 36
  backup 1 · 2                  ability tiles                 weapon name
```

| Piece | Shows | Existing element to keep or restyle |
| --- | --- | --- |
| Portrait | Round, our own art of the lead. A simple rendered head is fine at first | new |
| Health | Bar and number, wounded and bleeding states | `#health`, `#healthFill`, `#condition` |
| Backup officers | Up to two, with health or down timer | floating `.officerTag` stays; add slots by the portrait |
| Tiles | Reload (R), backup (B), first aid (M), dive (Space), cuffs (E) | `#kits` moves into the tiles; `.legend` is replaced |
| Ammo | Loaded, spare, weapon name, reload state | `#rounds`, `#reserve`, `#weapon`, `#statusText` |
| Objective | Mission name, hostiles, wave | `#missionName`, `#remaining`, `#fightGuide` |
| Messages | Announcements and prompts above the tiles | `#crowdNotice`, `#dispatchText`, `#policeAction`, `#handoff` |
| Duty bag strip | Smaller, or moved to the pause screen | `#bagStrip` |

Tile states: ready, cooling down (backup shows seconds), count (first aid kits), unavailable (cuffs when nobody is near), and pressed.

Also restyle the floating labels (`.foe`, `.ammoLabel`, `.warning`), the crosshair (`#cross`), the small health bar over the officer (`#selfBar`), and the briefing and pause panel (`#introFight`).

### Behavior to keep

- Keep the element IDs. `game.js` writes to them and the Python playthroughs click them.
- `declutter()` in `game.js` hides floating tags that overlap `#combatUI section`, `#custody>*` or `#bagStrip`. Update its selectors if you move things.
- Controls not on a tile (crouch, command, clear street, secure weapon, holster, light, switch gun, inventory, pause) stay listed on the pause screen.
- Tiles must show controller buttons when a controller is in use. The map is in [controls](../../docs/mechanics/controls.html) and `viewer/town/gamepad.js`.
- Readable at 1280 by 720. The current layout changes at 1120 px wide; keep a narrow layout.
- Fonts: Oswald (loaded as `Delta`) and Rye are already installed. Use Rye sparingly, for headings and stamps.

### Story moments

Pulling up to the inn before the lockdown can use black bars top and bottom, skippable and off when reduced motion is set.

### Later

Town HUD, driving panels, menus, map and notebook get the same styling after approval. A round paper map in fights is new work and optional.

## 9. Roads and ground

File: `viewer/town/bayou.js`. Road data comes from `viewer/town/layout.json`, which is generated by `docs/world/locations/bayou-main-street/maps/build_swamp_town_map.py --game`. Change the script, not the JSON by hand.

- Each road is separate straight boxes per segment. This leaves notches and overlaps at bends and junctions. Build continuous road surfaces (a ribbon mesh with mitred or rounded joins) and clean junctions.
- Break up the flat look: soft worn edges, gravel shoulders, grass creeping in, ruts, patched asphalt, ditches.
- Make paved, gravel and dirt clearly different.
- Keep road positions, the two bridges, the rail crossing and vehicle behavior. Driving and parking depend on them.

## 10. Buildings and props

Files: `viewer/town/houses.js` (outer homes), `finishing.js` (businesses and the wear shader), `parcels.js` (motor inn and parking), `trees.js`.

Homes already have porches, windows, chimneys, gates and boarded vacant versions. What they lack is surface and silhouette:

- Roofs: visible corrugated tin or shingle texture, deeper overhangs, ridge detail, rust streaks and patches.
- Walls: board texture, stronger shadow under eaves, framed openings with depth, shutters, pipes.
- Around them: barrels, crates, fences, laundry, tires, propane tanks, woodpiles.
- Variety: neighbors should differ in height, roof shape, color and wear.

Keep collision boxes matching what is drawn. Keep doors, story sites (Willow Cottage, The Porch, the four Swamp trail homes) and mission spots where they are. Use the instanced `part()` calls so draw calls stay low.

## Blender

The owner approved Blender for buildings and props. **Roads stay in code.**

| Job | Tool |
| --- | --- |
| Road joins, intersections, shoulders, ruts | Code, driven by the map data that also drives collisions and the M map |
| Road and ground textures | Code, plus painted textures |
| Houses with tin roofs, porches and trim | Blender |
| Barrels, crates, fences and other props | Blender |
| Soft baked shadows on those models | Blender |

**Start with one house.** Build it, put it beside the current version, report file size and frame rate, and wait for approval before making more.

How to do it:

- Follow the project's existing pattern: a Python script generates the model and exports GLB, as [art/officer.py](../../art/officer.py) does for the two leads. Keep scripts and `.blend` files in `art/` and exports in `viewer/public/`. Do not hand-edit a generated file.
- `officer.py` is written for **Blender 4.3**. Only 2.90 was found on the owner's computer (`C:\Program Files\Blender Foundation`), and it is too old for that export. Check what is available and ask the owner before installing anything.
- The owner also has Blender scripts from another project at `C:\Users\leroy\Downloads\VSCODE\Three.js\NYC 01\blender` (shared geometry helpers, facades, a bake script). Ask before copying from it, and use it for technique only. That project's buildings and style do not belong here.
- Make a small kit of reusable parts (roof, wall, porch, window, door, clutter) so houses vary without a model each.
- Share materials and use instancing for repeats. The town has 61 homes, so triangle and draw call counts matter.
- Keep collision boxes, door positions and story sites as they are today. The model has to fit the existing footprint.
- The offline build embeds models by an explicit list in `viewer/town/offline.mjs` (and check `viewer/offline.mjs`). Add every new GLB there or the download will break.

### Baking and compression

Agreed with the owner on 2026-12-20. The owner's computer has an **NVIDIA RTX 3080 Ti (12 GB)**.

**1. Bake on the graphics card, soft shading only.**
- Bake with Cycles on the GPU. A script started with `--factory-startup` defaults to the processor, so turn the card on in the script (set the Cycles compute device to OptiX or CUDA, enable the device and set the scene device to GPU). Log which device was used.
- The GPU makes baking faster, not better looking.
- Bake **ambient occlusion only**: the soft shade in corners, under eaves and porches. Never bake sunlight, lamp light or cast sun shadows. The game has day, dusk and night, and baked sunlight would stay on the house at midnight.

**2. No compression for the first house.**
- The two officer models are only about 3 MB each.
- Add Draco or meshopt later, once download size matters, and ask the owner first. Compression shrinks the download only. It does not improve frame rate or graphics memory, and the game would need a decoder that also works in the offline build.

**3. Watch the textures.**
- They usually grow the size more than the shapes do. Share a small set of textures or one atlas across all houses, keep them as small as still looks good at the game's camera height (start at 1024 px or lower) and do not give each house its own bake texture without checking the total.
- Report the added download size and frame rate with the first house.

## 11. Work plan

### Slice 1: motor inn fight at dusk and night

Scope it to the motor inn only, so other fights stay unchanged until approved. `game.js` already has a `motor` flag; use it for a body class and a lighting option.

1. Take **before** screenshots (section 13).
2. Add the shared color set.
3. Lighting and warm sources at the inn.
4. Character rim light and hit flash.
5. New fight HUD.
6. Take **after** screenshots and show the owner. Stop and wait.

Done when:

- [ ] The officer and every gunman are easy to pick out at dusk, night and in rain.
- [ ] Warm light against blue shadow is obvious.
- [ ] The HUD matches section 8 and nothing covers the middle.
- [ ] The camera framing is unchanged. The owner asked for the same framing as the alley fight. In wave 3 it slides toward the building so the upstairs walkway shows.
- [ ] All three waves still play, including upstairs gunmen and ambush cars.
- [ ] Frame rate is reported before and after.
- [ ] Tests and build pass.

### Slice 2: one road corner and one house

One stretch with a bend and a junction, built in code (section 9), and one Blender house beside it (sections 10 and Blender). Before and after screenshots, then wait for approval. After that, two or three more houses that vary from the first.

### Slice 3: the rest

Town day and night, then the alley chase, other fights, driving and menus.

## 12. Code map

| What | File |
| --- | --- |
| Sun, sky, fog, rain, puddles, window and lamp strength | `viewer/town/weather.js` |
| Town assembly, roads, ground, glow material, map | `viewer/town/bayou.js` |
| Original Main Street block, street lamps | `viewer/town/world.js` |
| Outer homes | `viewer/town/houses.js` |
| Businesses, wear and grain shader | `viewer/town/finishing.js` |
| Motor inn building, lot, gate, signs | `viewer/town/parcels.js` |
| Motor inn fight: barriers, doors, waves, cars | `viewer/combat/inn.js` |
| Fight HUD markup, camera, labels, floating tags | `viewer/combat/game.js` |
| Fight HUD styling | `viewer/combat/style.css` |
| Muzzle flash, tracers, impacts | `viewer/combat/scene.js`, `impacts.js` |
| Character models and poses | `viewer/combat/actor.js` |
| Town and driving styling | `viewer/town/style.css` |
| Renderer and exposure | `viewer/town/app.js` (ACES, exposure 1.17) |

Notes:

- `weather.js` is shared by the town and every fight. A change there affects the whole game unless you pass an option.
- The motor inn fight builds the real town with `makeWorld(scene,true)` and shifts it so the lot sits at the origin. It runs in a frame over the town page.
- The fight camera is orthographic, offset `(2.5, 22, 15)`. The town camera is perspective, offset `(13.5, 23, 24)`.
- The code style is compact with no semicolons. Match it. Many files use CRLF line endings.

## 13. Running, testing and screenshots

Run from `viewer/`, not the project root:

```
npm run dev -- --port 5300 --strictPort
npm run test:town
node --test combat/*.test.js
npm run build:town
```

Port 5173 on the owner's computer has a leftover service worker from another app, so use 5300.

**Playing to the motor inn:** open `http://localhost:5300/town.html?menu=1&actor=deputy` and click **Enter Main Street**. The gate is on the road south of the inn (press M and look for Motor Inn). Walk or drive there and choose **Lock it down and go in**, then **Lock it down**.

**Time of day:** open **Atmosphere & HUD** on the town screen and set the clock and rain before taking the call. The fight inherits them. Shoot each of dusk, night and night with heavy rain.

**Screenshots with Python Playwright:** headless needs `channel='msedge'`, `args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']` and `service_workers='block'`. To skip the long walk, intercept `**/town/app.js*` and replace `window.townStudy=` with `window.tp=(x,z)=>Object.assign(player,{x,z});window.townStudy=`, then run `tp(210.5,42)`. This changes nothing in the project. `window.combatStudy.getState()` inside the frame reports wave, gunmen and result.

If the dev server says a module "does not provide an export" that is in the file, save the file again or restart the server.

## 14. Rules

- Make our own art. Never copy or trace art, icons, fonts or layouts from the references.
- Do not commit the Shadow Tactics screenshots.
- Build colors, lighting and HUD in code first. Generate art (portraits, tile icons, paper and rust textures) only for what still looks flat. Check the tool's plan allows commercial use and record the source of each asset.
- Presentation only. No gameplay, mission, story or balance changes.
- No new libraries without asking the owner.
- Keep the low quality setting, reduced flashes, reduced motion, controller support and offline build working.
- After a change, add a line under `[Unreleased]` in the [changelog](../../docs/changelogs/CHANGELOG.md), tick [open tasks](../../opentask.md) and update [memory](../../docs/memory/memory.md).
- Commit or push only when the owner asks.

## 15. Not decided

Ask the owner before building any of these:

- View cones like Shadow Tactics, which could suit the suspicion stories. That is gameplay.
- Climbing the motor inn stairs to clear the upstairs rooms.
- Engine, platform and final world size.
- Whether to generate art with an outside tool, and which one.

Also worth knowing: motor inn difficulty has not been playtested, and fuel use is paused (`fuelPaused` in `viewer/town/duty.js`).
