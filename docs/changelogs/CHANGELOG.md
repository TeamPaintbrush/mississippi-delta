# Changelog

All notable changes to Mississippi Delta. Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Dates are `YYYY-MM-DD`. See [the guide](GENERIC_CHANGELOG-GUIDE.md).

## [Unreleased]

- Added the complete Running on Empty mission record to the existing gas station area README. It now documents the objective, scenes, routes, decisions, hazards, saves, controls and remaining integration work alongside the building plan.

- Added Tire and Junk Row with three fights, alternate guard positions for each entrance, 13 suspects, a plate book check and officer checkpoints. Added 31 avoidable hazards across the tire yard, gas station and lodge.

- Added The Lodge to Delta Row with 22 Gator Boys across the south gate, cabin yard, waterfront and two-story lodge. Includes scene saves, keyboard and gamepad actions, three outcomes for Russ Cade and two choices for the hijack list.

- Delta Row accepts standard Xbox and PlayStation layouts for driving, map travel, walking and gas station combat. Trees and reeds outside the view and shadow area now skip rendering.

- Added Running on Empty at the Delta Row gas station. The three-wave encounter supports cover, pistol fire, surrender, cuffs, a timed radio call and local wave checkpoints. Stopping the call keeps two reinforcements out of the final wave.

- Opened Old Main Street and Bayou Point on foot in Delta Row. All eight Swamp Crossing plots now have working doors. Separated roofs and upper stories from walls and floors so the camera can see into downstairs rooms.

- Delta Row 3D page: the sheriff's sub station, tire and junk row, sunken quarter, ghost hamlet and hunting lodge can now be entered on foot. Plank walks in the sunken quarter hold you up instead of letting you wade through them.
- The open tire shop on tire and junk row is now a full business: front counter and waiting area, office, restroom, tire stock room, two service bays with lifts and an open front lot.
- Added the Swamp Crossing storyline, "Count the Tires": six missions, side stories, road events and endings.
- Delta Row 3D page: press `E` when stopped to get out of the car. Walk or run anywhere in Swamp Crossing, open doors, and go inside the Gas station, bait shop and the houses on that plot. Climb to the station roof and wade at the bank. Traffic stops for you. The other seven mission places are still closed, and there is no fighting yet.
- Swamp Crossing on the Delta Row 3D page now shows itself: 16 businesses, two of them shopping plazas, line the main road; the drive starts at the town entrance; green boards at the corners and red name boards point to the eight mission places; `M` maps the whole town and jumps to any place, and `G` picks the next one to drive to.
- Swamp Crossing parking lots on the Delta Row 3D page can be driven: every lot has clear driveways with in and out lanes, two on most lots, open lanes and free stalls. Poles, street lamps, kerb cars and signs no longer stand in a driveway.
- Fixed the first backup officer in the alley chase and motor inn: each of their shots caused an error that skipped the muzzle flash and part of that frame's drawing.
- Packaged builds never include the unlicensed local sounds. Building on a computer that had them used to put them in `Deputy.zip` and `Town.zip`. The dev server still plays them.
- Distances on Main Street and the town driving page show in feet instead of metres.
- Robbery at Delta General starts from the sidewalk again, instead of after walking into the shop.
- Chapter One browser tests match the current game: a scripted player fights through all five chase stages with key and mouse input, and shop clues are taken at the counter.
- Built the town of Swamp Crossing on the Delta Row 3D page: the eight finished mission places set off the roads with their own tracks in, about 390 homes, 36 shops and public buildings with parking lots, five farms, crop and hay fields, woods, creek docks, power lines, billboards and night lights. Buildings, trees and parked cars are solid. The middle streets now have sidewalks and parking, and one small road loop under the Sunken quarter is gone. The planning map shows the new positions. You cannot get out and walk inside from this page yet.
- Delta Row 3D page: four roads that ran across other roads just past the map edge now curve away from them, and carry traffic.
- Traffic uses all 12 Delta Row interstate ramps (3D page): cars leave the interstate for the frontage roads and join it from them, wait for a gap, let you by, and pull over for the siren on the ramp. Patrol cars no longer appear as civilian traffic.
- Moving traffic on the Delta Row town streets, main roads, county roads and frontage roads (3D page): up to 44 cars near you keep to the lights and stop signs, give way, turn, follow each other, go round a parked patrol car, pull over for the siren and react to being hit. Driveways and dirt roads have none.
- Interstate traffic on the Delta Row 3D page pulls over for the siren: drivers ahead of you notice after a moment, wait for a gap, stop on the shoulder, and pull back out once you are past or the siren is off.
- Added car sounds to the road-template 3D page, made in code with no sound files: a V8 with gear shifts, tires, wind, skids, rain and crashes. L cycles police lights and siren as in the game, with red and blue light on the road, and N mutes.
- Five driving fixes on the road-template 3D page: F puts the car back on the road and repairs it; brakes stop from 70 mph in about 135 ft instead of under a second; crashes bounce, spin and shake, add damage and smoke, and knock interstate traffic loose before it recovers; rain and grass have less grip; and at speed the camera drops back and the haze thins.
- Smoother driving on the road-template 3D page, in every area: steering winds on and straightens instead of snapping, turns less the faster you go, and tightens with the brake held. The chase camera swings round behind the car at a fixed distance, and speed builds more gradually. Keys no longer stick after switching windows. The gas alone tops out at 70 mph; hold Shift for up to 125 mph on roads.
- Rebuilt the Delta Row roads with the pieces from the Roads tab, following the old road lines. The highway is now a divided four-lane interstate with a grass median, barriers, three exits with ramps, overhead signs, traffic, and four bridges that crossroads pass under. One-way frontage roads collect the streets and driveways that used to open straight onto it. Every other road has real junctions, signals or stop signs, creek bridges and railroad crossings, and the tracks now show in 3D. The planning map draws the same network. The other six areas and the playable game are unchanged. Fourteen short driveways and stubs were left out.
- Added a swamp lake for Town at the Water, with its own page: curved shore, moving water, shallows you can wade, five islands, boardwalks, three stilt cabins, a four-room fish camp, wildlife, mist and fireflies. New shared kit, lake.js. It is on the building list and the planning map.
- Rebuilt the Fuel dock office as a full mission level, replacing the rough draft: 19 rooms and areas, upstairs lookout, walkable roof, boathouse with a loft and catwalk, long fuel dock, island hideout, tank yard, 10 parking spaces, and a plan for three waves (3, 3 and 4 people). A plan only, no combat.
- Boat repair shed plot grew from 350 x 300 to 600 x 450 ft to fit a large lot of old and broken boats.
- Added the Boat repair shed page: an 88-stall lot crowded with about 50 old and broken boats, a trawler you can climb, an open shed over a slip with a ramp into the lake, a loft on two sides, paint locker, parts office, tool crib, two docks, an east yard with a houseboat, and a plan for three waves (3, 4 and 4 people). New shared kit, boats.js. A plan only, no combat.
- Added the Constable's post page, the first sheriff's sub station: a one-room post with a cell, locker room and bedroom, a church with a choir loft and a bell tower you can climb, a graveyard and a county dock. The room changes to show an honest, bought or scared constable. No waves.
- Added the Closed mill page: a three-floor sawmill with a middle stairwell to the roof, an open saw hall with a catwalk, a conveyor you can walk up from the pond, two warehouses, a log yard and an old log road out. Plan for three waves (4, 5 and 5 people). A plan only, no combat.
- Added the Cold storage pier page, the Town at the Water boss site: a 197 ft walkway with a gate, a platform over the river, loading bays, two cold rooms, a freezer floor, ice plant, fish hall, Vera Holt's office with the ledger, a back hatch to a fast boat, side docks and a fish market on the shore. Plan for four waves (4, 5, 5 and 6 people). A plan only, no combat. All five Town at the Water buildings now have pages.
- Added all eight Swamp Crossing pages: gas station (11 rooms, waves of 3, 4, 4), tire and junk row (13 rooms; 4, 4, 5), old main street (32 rooms; 4, 5, 5), sunken quarter (17 rooms; 4, 4, 5), hunting lodge (50 rooms; 5, 5, 6, 6), ghost hamlet (13 rooms; 3, 4), Bayou Point (30 rooms; 4, 4, 5) and the sheriff's sub station (4 rooms, no waves). The hunting lodge is a compound of twelve lodges, three with two storeys and five abandoned, with a trap wood, three dead ends, roadblocks of cars and 17 hiding places. Its plot grew from 630 x 525 to 900 x 750 ft. New shared kits, town-kit.js and swamp-site.js. Wave plans only, no combat.
- Warehouse 41 page: added a wave plan. Three waves (3, 4 and 5 people, as in the game) with start points, running routes, cover, triggers and warnings, on keys 1 to 3 and in the side panel. A plan only, no combat.
- Every town now has a sheriff's sub station on the building list and planning map, each with its own look. Town at the Water uses its constable's post. Proposal only, none built.
- Finished the Bayou Main Street mission building pages. Laundry yards: steam laundry, drying loft, mending shop, the narrow cut and three yards of moving sheets (14 rooms). Warehouse 41: loading dock, crate rows, catwalk, shipping office, rail siding, fenced yard and 20 parking spaces (10 rooms). Freight depot: two-storey depot with a cellar, four tracks of cars, goods shed, engine shed, truck shop, signal tower and 20 parking spaces (18 rooms). Two new shared kits, build-kit.js and freight.js. The first three buildings are unchanged.
- The mission buildings page now has tabs for Buildings, Assets and Roads. Assets: 44 original pieces (brick, block, tin and plank walls, bricks and rubble, swamp plants, docks, a stilt shack, an alligator, street things). Roads: 25 pieces (straights, bends, intersections, highway exit and overpass, creek bridge, railroad crossing, three parking lots) plus a curve maker with sliders. The three finished buildings are unchanged.
- Mission building plots are now sized to each building instead of one 407 ft square for all: Main Street plots are about 260 x 230 ft, boss sites are larger, and the Memphis rail yard is 2,400 x 900 ft. One list, viewer/mission-buildings/plots.json, feeds the building pages list and the planning map.
- Added the third mission building page, the Picture House (sloped auditorium with about 240 seats, a film running on the screen, balcony, projection booth, backstage, marquee roof, fire stair, 24 working doors). The shared kit now has the Main Street ground and parked cars, and shades the backs of thin sheets correctly.
- Added the second mission building page, Moss Motor (three service bays, inspection pit, loft hideout, fuel canopy, scrap yard and alley gate, 19 working doors). The shared kit now has roll-up doors, pits, upper floors and non-repeating worn paint. The garage in the game is unchanged.
- Added viewer/mission-buildings/: one standalone page per mission building, with a shared kit for surfaces, props, cameras and walking. First building: the Sheriff's Office on Bayou Main Street (13 rooms, four cells, 23 working doors, rooftop, prisoner yard). It is separate from the game, whose own office is unchanged.
- Added Levee Road mission buildings: five buildings in play order (pump house, cotton gin, grain elevator, barn pair, floodwall garage) with mission type, interiors, exits and who can catch you. Proposal only.
- Added Town at the Water mission buildings: five buildings in play order (fuel dock office, constable's post, boat repair shed, closed mill, cold storage pier) with mission type, interiors, exits and who can catch you. Proposal only.
- Road-template map: "Save layout to project" now posts to a small local save server (node viewer/road-template/save-server.cjs, port 5174) that writes layouts/<area>.json and rebuilds the page; falls back to a manual file save if the server is not running.
- Road-template map: added a "Save layout to project" button that writes the drawn town areas and building positions to viewer/road-template/layouts/<area>.json; the page build bakes those files in as the starting layout.
- Road-template map: you can now draw each town's area by painting round it with a freehand brush ("Draw area"), edit its corners (drag, add, delete), and drag each mission building to where you want it. Layouts save per area in the browser and can be copied/pasted.
- Road-template map: three towns (Town at the Water, Swamp Crossing, Bayou Main Street) now sit along the Delta Row creek, with each town's mission buildings drawn at master-build size and scattered, plus a switch to show them at ordinary lot size and a closest-pair spread check.

- Added a mission-buildings proposal for the six locations (3 to 6 each, for shootouts and story missions), with a note on what the location files already state.

- Moved everything for the real-road templates into one folder, viewer/road-template/: the drivable 3D level (index.html, template-world.js), the planning map, the per-area data (road, swamp, preview) and the notes. The 3D level is now at /road-template/ on the dev server. Added the six game locations to the road-template map page as colour zones (outlines and colours from the Delta Loop map, spread out and draggable, with a route north and sliders for spread and size; layout only, nothing built). Added a game-plan layer to the same page: the game's Bayou Main Street town (read from viewer/town/layout.json) and the other five locations as draggable true-size footprints, with distances and drive times, saved per area in the browser. Added compare.html in the same folder: an editable feature comparison between the game and this level, with a live side-by-side view. The separate public copies of the data are gone; the 3D page reads each area folder directly.
- Main Street patrol vehicles now exchange momentum with moving traffic. Civilian drivers can crash independently on District Roads. Disabled traffic and overturned cruisers survive reloads. Stop and press G to dispatch recovery within 14 m. Mechanical repairs remain separate.

- District Roads now simulates momentum transfer, chain collisions, spinouts and rollovers. Added local body dents, synthesized crash and skid audio, and a PIT outcome with a visible driver exit, surrender and custody handoff.

- District traffic includes Moss 41 and a county ambulance. A close cruiser with emergency lights off can push the suspect through the freight yard. Responders use road approaches and share last sightings with the pursuit HUD.

- Added real-road templates (seven unnamed Delta areas from OpenStreetMap), a styled planning map in miles and feet, and a drivable 3D road-template page in the game's look, with a map overlay, sidewalks, rounded junctions, crosswalks, dead-end turnarounds and solid trees and lamps. Added solid highway barriers along big roads (gaps at side roads), toggled with B in 3D and by a tick box on the map page. Swamps in the 3D page now have bald cypress (flared trunk, knees, flat crown, hanging moss, solid) standing in the pools and along the creeks, and reed clumps with cattail heads ringing the water. The planning map shows the same swamp pools, cypress and reeds (tick boxes, miles table): both read one file per area, <area>-swamp.json, made by build_road_map.py. Added a roads section to the Hometown Heat research note.

- Added a Swamp Crossing planning map on a Delta Loop style grid (A–M by 1–10), generated from the game's own plan. It marks eight mission bases, reserved room to grow, the four buildings still missing and the open placement questions. Notes in mission-bases.md.
- Added a research note on the Hometown Heat reference game: its systems, a reading of the six screenshots, and which ideas to consider or leave.

- District roads now stage physical backup. A municipal unit and a motor unit join a pursuit on their own and trail the suspect from behind. B calls a county SUV and a state trooper, who arrive later from road ends out of view and close the road ahead of the suspect. Civilians pull over for sirens, and every unit stands down and leaves after the stop.

- Added two pursuit exits to the district roads: a levee road to a boat ramp where the suspect abandons the car, and a mill service road that rejoins the loop. The suspect takes the ramp when roadblock units are closing in and the service road when the officer is on the bumper. Both are drivable and shown on the minimap.

- Added road traffic variety to the district roads: a county bus, a delivery motorcycle, a work van, a farm pickup and an older sedan, plus a state trooper and a patrol motor unit as responders. Long vehicles collide along their whole body. All are in the developer gallery.

- Unified local map styling with Bayou Main Street and added a regional view showing the eastern loop and southern causeway. Recorded deferred eastern growth and pursuit reference tasks.

- Added Swamp Crossing and Bayou Point south of Gin Road with 160 exterior lots, two piers, town-specific architecture, rain-reactive avenues and a local M map.

- Upgraded moving Main Street traffic with detailed wheels, glass and roof trim. Added contact shadows, rain-sensitive lamp glow, synchronized emergency lights and a fading lightning return stroke.

- Added Highway interceptor 53, County rescue pickup 26 and a parked Delta coupe. Town vehicles cast twin beams and patrol lighting responds to rain and reduced motion.

- Extended Main Street across Levee Road to Cypress Landing with ten exteriors, a street loop, wet asphalt, amber and blue light pools and local M maps.

- Added bald cypress, wind-driven Spanish moss, cattails, eight drainage cuts, broken rail fences and roadside debris. Rain darkens the Swamp Trail ruts and adds ripples to the water.

- Added a brick sheriff’s office facade, patrol stall and fenced west intake. The new custody route resumes through booking and holding. Added booking equipment and evidence lockers with an inventory readout in the Evidence room.

- Added Bayou Quick Mart with two fuel dispensers, lit signage, a raised island, a marked crossing and a highway exit. Added ice freezers and bottle returns at the station, Delta General and the downtown market.

- Reworked three vacant shotgun porches and added three single-wide trailers with separate body and stair collision. Kept all 100 town lots and four trail clues.

- Added a two-story gallery house on Porch Lane and exposed rafters and a hand pump at the abandoned Pump House. Added route checks from the station to all four Swamp Trail clues.

- Added nine reusable Blender parts to town buildings and freight stacks. Reworked Porch Lane with continuous shoulders and wheel tracks across the bend to Gin Road. Updated the Explore Town description and rebuilt the PC archives.

- Restored the usual officer, backup and suspect appearance at the motor inn.

### Changed

- Bayou Motor Inn now has seamed roofs, sunshades, air conditioners, a tiled pool, lit parking bays, a vacancy sign and an incident HUD. The town and the lockdown use the same courtyard model.

- Bayou Motor Inn lockdown: take the call at its gate, the lot is barricaded, three waves move from the parking lot to the ground floor to upstairs shooters on the walkway and ambush cars burst through the gate and both side gaps. Winning returns you to the open town.
- The motor inn has a gated entrance from the south road and a wall round the lot. The house that stood between them moved west.
- Bayou Motor Inn rebuilt south of Main Street: a two-story U with 24 room doors, upstairs walkway, a large lot with parked cars, barriers, a pool and other cover.
- Homes moved back from Main Street and North Highway; front doors and walks now face side lanes.
- Drive-in Road now crosses the tracks to meet Depot Street and Warehouse Row.
- Holding Shift drives faster (about 2.25x in Main Street, 1.5x in the driving district).
- Fuel use is paused in both driving modes; the tank stays full (`fuelPaused` in `viewer/town/duty.js`).
- Driving district: the car also steers toward the mouse pointer (W/S still drive; A/D still steer). Trial.
- Driving district: the Motor Pool panel (map, car condition, HUD and music settings) and the District Route box (messages and controls) are hidden until Tab is pressed; Tab again closes it.

### Fixed
- Main Street counts fuel by actual travel and checks moving traffic against the parked vehicle, including at the ends of the traffic loop. Blocked District Drive turns preserve heading. Both modes support proportional stick steering, front-wheel movement and brake lights.
- Main Street vehicles can turn, make U-turns and steer in reverse. Space or the controller brake stops the vehicle. Doors, passengers and collisions follow the vehicle heading.

### Planning
- Reordered the open task summary around Chapter One completion and retained the wider roadmap and deferred music work for later.

### Added
- Added four abandoned homes on Swamp Trail, readable porch details and a map key distinguishing 13 vacant houses from 48 occupied homes.
- Added a two-story L-shaped motor inn, L and T warehouse additions, and striped parking at the motel and gas station.
- Added dedicated residential models to 55 outer lots. The town map now marks 57 homes in green, including the two original Main Street residences.
- Detailed the expanded town with storefronts, freight yards, warm windows, porches, planted banks, moving water and bridge signs. Four new inspection prompts provide local history.
- Connected the Chapter One block on foot to 88 more exteriors, both bayou bridges and the freight line. Press M to locate your officer on the town map.
- Ambush vehicles in the alley chase. A parked car, pickup, SUV or van may rev, charge in a straight line, scatter crates and dumpsters, wreck and let one to three gunmen out.
- Ambush extras: parking places and vehicle types change each time; doors swing open; a hit floors the officer for a fall and get-up; gunmen in the way are run down and backup is shoved aside; three shots stop or swerve the vehicle; a wreck may back up for a second run, flip, or burn and explode; the driver is sometimes left hurt.
- More ambush danger: a passenger fires during the charge, vans drop a second crew from the back, a radio shout and tire squeal warn of it, fuel drums can be ploughed into or shot, and the last stretch sends two vehicles.
- A hurt driver now gives up; cuffing them adds a lead to the chase Action Report.
- In the alley chase, walking over a first-aid case heals a wounded officer at once, even with all three kits carried.
- Alley backup can be shot down. Hold T beside a downed officer within 30 seconds; they can be brought back twice.
- Call one officer (B, 60 second cooldown) or two (Shift + B, 90 seconds).
- Right click now reloads; Q switches pistols. R still reloads.
- You now leave the cruiser by the driver’s door, and walk round to it to get in.
- Recorded reload and ready sounds, and fire crackling for burning wrecks and drums. The files are local only until their licence is confirmed.
- Swamp trees around Main Street: bald cypress with flared trunks and knees, spreading live oaks and swaying Spanish moss, including cypress standing in the pool.
- Alley gunmen carry different guns: compact and service pistols, revolvers, pump shotguns, carbines and hunting rifles, each with its own damage, range, warning time, sound and hold. Heavier guns appear as the chase goes on.
- Dive out of the way: Space, or crouch while running (LT + B on a controller).
- Chapter One controls guide with Xbox, PlayStation and keyboard diagrams in each download. Fixed combat movement triggering D-pad commands.
- Adaptive music in the menu, Main Street, combat and district driving. Twelve cue sketches and four gang motifs react to mission and encounter state. Added Music volume and automatic ducking under command events.
- Developer-only Music Studio with cue and gang auditions, live meters, layer mute and solo, a simulated encounter, [audio example](../../art/adaptive-score.mp3) and [studio guide](../../viewer/developer/music-studio.md).

- Controller support in the town, Combat, Swamp Run and menus, and a controls page at `docs/mechanics/controls.html`.
- Bayou Point (T4 on the Delta Loop) as an extra area of Swamp Crossing, written up in `bayou-point.md`, and a `scripts/git-sync.sh` helper that commits, pulls and pushes.
- Tab recalls the active objective without pausing. Main Street, district driving and combat share a saved four-mode HUD, five-second reminders and directional guidance. Added packaged keyboard, focus and progression checks.

- Eight CC0 firearm recordings for Chapter One and standalone combat, alternating takes, distance, stereo position and a short street reflection.
- Hard Angles introduces a marked drum with a warning, a delayed blast, cover and distance effects, nearby glass damage, civilian reactions, smoke, debris and synthesized sound.
- Chapter One interviews, signed testimony, four garage approaches, physical clues around Main Street, confirmation and three follow-ups at Reception. The notebook separates the official report and evidence custody and tracks outstanding work after the ending.
- Unit 32 can cover three optional calls before acceptance. Covered calls award no evidence or pay. The first Picture House report now counts even after it leaves the recent report list.
- Traffic stops and combat arrest pickups on Main Street. Drivers can refuse, passengers can flee, and backup can intercept. Two passengers can share one trip with individual dispositions and an arrest history in the Detective Notebook.
- Shared duty balances, payroll, debt, certification, bribes, crew trust, stash transfers and Internal Affairs reviews. Swamp Run now uses the selected officer.
- District roads with signals, a vehicle pursuit, roadside handoffs, collision damage, repairs and a personal motor pool.
- Three pursuit options after the Moss Motor rescue. Five encounters lead to Warehouse 41 with per-officer checkpoints, backup, ambush warnings, a reversing truck and an optional withdrawal. The notebook records outcomes and the first Reception decision affects evidence and suspicion.
- Bay 2 gate and side lane approaches, wrecker damage, slower driving after impacts, dispatch recovery and mechanic follow-up.
- Main Street daily shifts, six overnight relief workers and traffic changes. The 24-hour clock and changing weather carry into combat and Swamp Run. A west-lot theft triggers a witness call and Unit 32 response. Record the statement in the Detective Notebook.
- New lead expressions, vest and pouch movement, enter and exit motions, escort walk, looting and injury reactions. The developer viewer adds five motion previews.
- Picture House personal custody through search, cruiser transport, booking, holding, release or transfer and filing. Patrol bags, suspicion and pay save separately for each officer. Five new custody motions are available in the developer viewer.
- Playable Chapter One encounters on Main Street. Escort Eli at Moss Motor, treat injuries, investigate The Missing Tow Truck and respond to three additional dispatch calls and two new street events.
- Selectable Field Command pins and Detective Notebook evidence trails. Case steps, custody results and scene reports save by officer.
- Reference image gallery at the bottom of the Delta Loop map page, with click-to-enlarge.
- Two-way links between the Delta Loop map and the Bayou Main Street maps (town, road, swamp-town and Chapter One block).
- Delta Loop map of all six locations with highlighted boundaries, in `docs/world/maps/`.
- World persistence rules (rings around the player, three persistence tiers, caps to test), a despawning research file, and build-order step 8.
- Character viewer, main menu and one walkable block of Bayou Main Street.
- The Last Delivery first mission, with Chapter One planning and part of its content playable.
- Last Light combat and two follow-ups (Broken Freight, Hard Angles), with arrests, backup, first aid and officer saves.
- Civilians who run and hide, and disguised or hidden suspects.
- Swamp Run: gym bag, cruiser trunk, patrol checkpoint, swamp road, suspicion and case file.
- Story documents: the road to Memphis, Judah Jenkins, the finale.
- Character folder `docs/story/characters/`: a file and backstory for Judah, Keaton, the Caller, the informant, Dutch Mabry, the four gang bosses and all 12 crew members.
- Location and gang documents, game mechanics and a State of Decay 2 comparison.

### Changed
- Combat has a larger health bar, a bar over the officer for a few seconds after a hit, and right click to switch pistols.
- Alley gunmen step out of doors on the edge buildings. Each stretch has six ammo boxes and four first-aid kits, and used ones come back only off screen.
- The Officer down screen shows only the next step. After a second time down in the alley chase, Call for more backup brings two officers who follow and return fire.
- The alley chase runs stretch to stretch with no briefing or report screens: an Action Report badge, a Street secured banner and the next area's name show while you play. One combined report follows Warehouse 41. Sound and display settings carry between fights.
- Delta General and Magnolia Diner doors take you straight inside. Their conversations and jobs happen at the counter instead of in a pop-up on the street.
- The alley chase has three waves of gunmen on each of its five stretches (56 in all), more aggressive crews, resupply between waves, and alleys about twice as long with side lanes and more cover. Extra gunmen are taken by county; only the original suspects need booking.
- The swamp town map is now marked as the chosen final look for the town.
- Old road-network maps are now assigned to locations as map references and new areas: ghost hamlet (Swamp Crossing), farm grid (Levee Road), floodplain road (Town at the Water), service row (Rest Stops), bluff approach (Memphis) and industrial outskirts (Bayou Main Street). Building totals updated.
- Swamp Crossing now opens with a wooden bridge and causeway over open water, with every building in weathered wood and rust, to match the concept image. All six locations gained a look and feel section.
- Each of the six locations now has its own folder in `docs/world/locations/`. The town, road, swamp-town and Chapter One maps and their build scripts moved to `docs/world/locations/bayou-main-street/maps/`.
- Docs reorganized: game rules split by topic into `docs/mechanics/`, and Chapter One's plan, activities, presentation and catalogue moved into `docs/story/chapter-01-the-last-delivery/`. Old paths `docs/GAME_MECHANICS_SYSTEM.md`, `docs/story/chapter-one*` and `docs/story/investigation-menus.md` no longer exist.
- Cypress Hounds, Switchyard Nine and Cutbank Union are now Gator Boys, Piney Woods Outlaws and Black Bayou Reapers.

### Fixed
- A wreck or shoved dumpster can no longer freeze the officer or a gunman in place.
- Alley gunmen who lose sight of the officer now walk the long way round instead of waiting.
- Weapon and ammo tags no longer cover the combat panels or each other; weapon tags show only nearby or after the fight.
- Alley backup now follows you through the bigger lot and returns fire. Gunmen spread around you instead of piling up, and half of them fight from cover.

### Removed
