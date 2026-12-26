# Open tasks

## Today's plan (2026-12-24)

Planning first, then work with the Opus model. Everything below is for the road-template level in [viewer/road-template/](viewer/road-template/README.md), now called Delta Row on its first area (folder `indianola/`).

**Housekeeping**
- [ ] Commit the folder move, `compare.html`, the Delta Row rename and the Hometown Heat path fix. Then push `main` from a normal VS Code terminal.
- [ ] Confirm the other six areas load in 3D, and the map page's "Drive this area in 3D" link works.
- [ ] Decide whether Delta Row becomes the default area in the 3D page.
- [ ] Decide whether the Swamp Crossing map and docs switch from metres to miles and feet (road-template maps already use miles).

**Night look, closer to the Hometown Heat reference** (mood only, no copied art or HUD; see [the research note](docs/reference/hometown-heat-research.md))
- [ ] Make top-down night in rain the default view for this level.
- [ ] Change the street-lamp pools from pale white to warm amber.
- [ ] Add wet-road reflections and a few puddles.
- [ ] Add a little bloom and a slight blue-purple tint.
- [ ] Make the cruiser's red and blue lights spill onto the road.
- [ ] Re-check against the screenshots in `references/hometown-heat/` (untracked on purpose).

**Mission buildings** ([viewer/mission-buildings/](viewer/mission-buildings/README.md), one standalone page each)
- [x] Sheriff's Office, Bayou Main Street: building, 13 rooms, roof, prisoner yard and build sheet.
- [x] Sheriff's Office reviewed and approved as the quality standard for the rest.
- [x] Moss Motor, Bayou Main Street: garage, pit, loft, canopy roof, scrap yard and build sheet.
- [ ] Review Moss Motor and list changes.
- [ ] Choose the county name, seal and badge, then put them on the signs.
- [x] Picture House, Bayou Main Street: auditorium, balcony, projection booth, backstage, marquee and build sheet.
- [ ] Review the Picture House and list changes.
- [x] Assets and Roads tabs on the mission buildings page, with a curve maker and three parking lots.
- [ ] Review the assets and roads and list changes. Do not change the three finished buildings.
- [ ] Move Closed mill on the planning map: it was never placed, so it lands inside Swamp Crossing.
- [ ] Use the new walls, roads and parking lots in the next buildings.
- [x] Laundry yards, Warehouse 41 and Freight depot, Bayou Main Street: buildings, yards and build sheets. All six Main Street buildings are now built.
- [ ] Review the laundry yards, Warehouse 41 and the freight depot, and list changes.
- [x] Wave plan on the Warehouse 41 page.
- [ ] Review the Warehouse 41 wave plan, then plan waves for Moss Motor, the Picture House, the laundry yards and the freight depot. The Sheriff's Office has none.
- [ ] Build the [sheriff's sub stations](docs/world/locations/sheriffs-sub-stations.md): Levee Road, Rest Stops, and Memphis. The constable's post at Town at the Water and the stilt cabin at Swamp Crossing are built.
- [ ] Check frame rate on the freight depot, Warehouse 41, swamp lake and fuel dock, boat repair shed, constable's post, closed mill, cold storage pier, hunting lodge and Bayou Point pages. They are the heaviest so far.
- [x] Swamp lake for Town at the Water, with its own page and a shared lake kit.
- [x] Fuel dock office, Town at the Water: full interior level with three waves. Replaces the draft.
- [ ] Review the swamp lake and the fuel dock office, and list changes.
- [x] Boat repair shed, Town at the Water: large lot full of old and broken boats, shed, slip, loft, docks and three waves.
- [ ] Review the boat repair shed and list changes.
- [x] Constable's post, Town at the Water: post, church, bell tower and graveyard, in three versions. No waves.
- [ ] Review the constable's post, and decide which constable is true, or whether the player's choices decide.
- [x] Closed mill, Town at the Water: three floors and a roof, catwalk, conveyor, two warehouses, log yard and three waves.
- [x] Cold storage pier, Town at the Water (boss site): walkway, platform, cold rooms, freezer, office, back hatch, boats and four waves.
- [ ] Review the closed mill and the cold storage pier. Decide what happens to Vera Holt at the end.
- [x] All eight Swamp Crossing pages: gas station, tire and junk row, old main street, sunken quarter, hunting lodge (twelve lodges), ghost hamlet, Bayou Point and the sheriff's sub station.
- [ ] Review the eight Swamp Crossing pages. Decide what happens to Russ Cade, and find room on the game map for the 900 x 750 ft lodge compound.
- [ ] Decide how the six larger Main Street buildings fit the town, since the game's own lots are smaller.

**Delta Row work**
- [x] Redo the roads and build a proper interstate with the Roads tab pieces, following the old road lines (`build_better_roads.py`, `better-roads.js`).
- [x] Delta Row: moving traffic on the town, main, county and frontage roads, with siren pull-over.
- [x] Delta Row traffic: cars on the interstate ramps.
- [x] Delta Row roads: four roads leaving the map no longer cross other roads past the edge.
- [ ] Delta Row roads: review by driving, then decide the exits (which crossroads get ramps), exit names, and where town streets with sidewalks should run.
- [x] Swamp Crossing built as a full town on the Delta Row 3D page: eight mission places, homes, shops with parking lots, farms, fields and woods. Old main street is off the interstate.
- [x] Swamp Crossing: shops and two plazas on the main road, signs to the eight mission places, the town on the M map with jumps, and a start at the town entrance.
- [x] Swamp Crossing: parking lots redone with entrances, exits and lanes a car can use.
- [ ] Check the parking lots on the separate mission-building pages (they use the older shared kit) for blocked entrances.
- [ ] Drive through Swamp Crossing on Delta Row and list changes. The Hunting lodge sits north-east of its drawn spot because roads cover that spot.
- [x] Delta Row: get out of the car, walk, and go inside the Gas station plot.
- [x] Delta Row: Running on Empty at the Gas station with enemies, cover, arrests and wave saves.
- [x] Log Running on Empty in the existing gas station area README and link it from the mission registry.
- [ ] Playtest the approach from the bridge and rooftop route on target hardware. Tune aiming and difficulty. Link the radio log to the tire shop, custody and county responses. Add physical boat arrivals.
- [x] Delta Row standard controller support for driving, travel, walking and Running on Empty. Cull vegetation by view, fog and shadow range.
- [ ] Check stick feel on physical Xbox and PlayStation pads. Measure GPU frame times in rain, including fast travel and the canopy fight.
- [x] Delta Row: Tire and Junk Row, three fights, two approaches per fight, plate book decision and a saved lead. Added alarms, slicks and glass across the three playable combat cases.
- [ ] Playtest continuous routes and trap visibility in rain on hardware. Add a full daytime conversation path and connect the plate lead to Which Porch. Give future missions distinct hazards and alternate approaches.
- [x] Delta Row: The Lodge, four connected encounters, 22 opponents, Cade and hijack list decisions, checkpoints by officer.
- [ ] Walk The Lodge from the gate through the waterfront and both floors on hardware. Check sentry visibility, door access, balance and performance. Add alternate starts from water and woods, generator, Cade escape and county consequences later.
- [ ] Delta Row: townspeople, police calls and suspicion.
- [x] Delta Row: walk into the sheriff's sub station, tire and junk row, sunken quarter, ghost hamlet and hunting lodge.
- [x] Delta Row: open Old main street and Bayou Point on foot.
- [x] Swamp Crossing storyline written: [Count the Tires](docs/story/swamp-crossing.md). Review it.
- [x] Tire and junk row: the tire shop is a full business.
- [ ] Sunken quarter search: the suspect's house picked at random, clues and warnings.
- [ ] Move Chapter One to Delta Row last. Keep the original game playable until then.
- [ ] Gas station's own page: the roof stairs block the back door. Fixed on Delta Row only; ask before changing the finished building.
- [ ] Move two mission plots off the interstate on the planning map: Cold storage pier (already touched the old highway) and Boat repair shed (touches the new north frontage road).
- [ ] Use the map page's game-plan layer to lay out the towns on Delta Row (drag them, set the real sizes for Town at the Water, Levee Road, Rest Stops and Memphis, which are guesses now).
- [ ] Decide what comes first on Delta Row: a custom layout over the template, buildings, or something else.
- [ ] Walk through [compare.html](viewer/road-template/compare.html) and mark which differences are intended and which should be closed.

## Recent map and vehicle work

- [x] District Roads prototype with synthesized crash and tire sounds, physical spins, PIT contact, local mesh damage, chain impacts, driver exit and surrender, and rollovers.
- [x] Share impacts, skid audio, dents and timed G recovery with Main Street patrol and moving traffic. Persist settled disabled vehicles locally and allow independent civilian collisions at district intersections.
- [ ] Tune audio and impact thresholds on target hardware. Add a physical tow arrival and winch animation, controller shortcut for recovery, collisions with scenery vehicles, district pursuit logic in the other towns and walk-up custody.

- [x] Connect Gin Road to a larger Swamp Crossing and Bayou Point exterior study with a local map.
- [ ] Decide Swamp Crossing mission base placement from the [planning map](docs/world/locations/swamp-crossing/mission-bases.md): school bus spot, ghost hamlet side, lodge size, and the four missing buildings.
- [ ] Drive through Swamp Crossing on target hardware and review performance, storefront readability and transitions at both ends of the causeway.

- [x] Review the interceptor and passing traffic in a staged rainy street render and polish lighting, glass and storm flashes.

- [x] Add two selectable patrol vehicles, a civilian coupe, overhead markings and rain-sensitive road lighting.
- [ ] Review moving headlights and emergency lights on town streets at night on the target PC.

- [x] Extend Main Street east to one Cypress Landing block with automatic local map selection.
- [ ] Review the crossing, night lighting, parking and turning clearance on the target PC before extending the town.

## Current focus — finish Chapter One

The Last Delivery and its connected calls have playable first versions. The work left before calling Chapter One complete is:

1. [ ] Play the full chapter manually with both leads on the target PC. Check every clue, arrest, retry, handoff and all three Reception outcomes, including a save and reload during an unfinished side story. (Automated runs with both leads passed on 2026-12-25, with all three endings. Playing it by hand is still to do.)
2. [ ] Review the five-stage pursuit pacing, escape and recovery paths, tow truck outcomes, and final evidence artwork. Adjust any confusing or broken transitions found in that review. (Found on 2026-12-25: the five stages share almost the same yard layout, and going down in any stage restarts the chase from stage 1.)
3. [ ] Review gunfire, dialogue, explosions and music on PC speakers and headphones. Check the indoor combat mix and tune levels where needed.
4. [ ] Test Chapter One with physical Xbox and PlayStation controllers. Verify the new controls guide against the game, especially combat movement, D-pad commands, aiming, firing and menus.
5. [ ] (Playthrough, regression checks and saves passed 2026-12-25. Developer tools separation still to check.) Run the packaged Chapter One playthrough and regression checks after any fixes, then verify each officer's save progress and the developer tools separation.

Music Studio and the adaptive score have working first versions. Recorded stems, a continuous music clock between arenas and additional gang scoring are saved for a later audio pass. The broader roadmap below remains recorded for work after Chapter One.

## Map and pursuit reference checklist

Keep Chapter One as the current milestone. These follow-ups apply to Play and Explore Town. Check marks cover the existing prototype only.

Source: derived from six night-pursuit screenshots of another game kept in `references/hometown-heat/` (not in Git). They are a high-level reference for camera, lighting, GPS and dispatch ideas only. Do not copy that game's HUD, art, heat meter, branding or metrics. Escalation here comes from witnesses, officer visibility and corruption history.

### Maps and navigation

- [x] Use the original Bayou local map palette, Georgia labels, building key, north indicator and gold marker across all current town maps. Switch local views at boundaries.
- [x] Show the connected playable routes on a regional view accessible from M, including the eastern loop and southern causeway.
- [ ] Add zoom, pan, recenter, heading and a regional route back to the player. Check keyboard, mouse and both controller layouts.
- [ ] Add selectable GPS destinations, road-following routes, distance, rerouting and a toggleable driving minimap. Keep guidance legible at night and in rain.
- [ ] Draw accurate complex building footprints, yards, vegetation, parking, waterways and bridge decks. Label remaining streets, businesses, police facilities and road exits without overlapping markers.
- [ ] Filter discovered places, active cases, calls and objective markers by town. Keep off-map destinations visible as directions to connecting roads.

### East of Bayou — deferred

- [ ] Keep the road past Motor Inn, crossing, Landing Avenue, Mill Street, Ferry Street and Willow Lane. Extend that existing loop later. Preserve the red coupe, two-way access and town boundary.
- [ ] Reconcile the eastern connector with the [Delta Loop](docs/world/maps/README.md) and the northern [Levee Road](docs/world/locations/levee-road/levee-road.md) concept. Confirm the eastern district's final name and architecture before adding blocks.
- [ ] Replace the ten study exteriors with locally distinct designs before expanding. Use varied rooflines, L and T footprints, second stories, lived-in and abandoned houses, working businesses, setbacks, yards and parking where appropriate.

### Streets, vehicles and nighttime presentation

- [x] Prototype wet blue-gray avenues, amber lamps, rain haze, contrasting roof numbers, twin beams, brake lights and red/blue spill. Preserve steady emergency lighting under reduced motion.
- [ ] Carry the lighting through junctions, storefronts, windows, puddles and bayou edges. Check moving reflections, headlights passing walls, shadow contact, glare and visibility during lightning.
- [ ] Detail turn lanes, worn lane paint, stop bars, crosswalks, drains, sidewalks, signals, utility poles, gravel shoulders and parking entrances. Keep rural roads and plank crossings appropriate to each location.
- [ ] Add speed-sensitive overhead camera framing with turn look-ahead, safe margins for nearby units, building occlusion handling and smooth recovery after reversing or a U-turn.
- [x] District roads now carry a state trooper, a patrol motor unit, a county bus, a delivery motorcycle, a work van, a farm pickup and an older sedan. They are in the developer gallery.
- [x] Add Moss 41 and a county ambulance to district traffic and the developer gallery.
- [ ] Add more municipal and unmarked variants, fire units, a police bicycle and armored van. Bring buses and the new traffic models onto Main Street. Review in rain on the target PC. Add emergency call responses for EMS.
- [ ] Finish vehicle interiors, driver visibility, damage states, abandoned wrecks, tire and engine effects, recovery and repair visuals. Check each vehicle's turning clearance and collision footprint.

### Traffic, dispatch and pursuit gameplay

- [ ] Bring district traffic, working junction signals and stops into the connected world. Test lane changes, queues, traffic density by time and weather, yielding to sirens, pedestrians with umbrellas and safe intersection clearance.
- [x] District roads stage backup: local units join and trail, B calls county and state units that arrive unseen and set a roadblock, then every unit stands down.
- [x] Hide live pursuit markers during lost sight, show the last reported position and restore tracking when a unit makes visual contact. Avoid reinforcement entries directly in the officer's path when alternatives exist.
- [ ] Add coordinated search sectors, predictive interception and cross-town backup. Tune arrival times and roadblock spacing in live play.
- [x] District roads have a levee road to a boat ramp (the suspect bails out) and a mill service road that rejoins the loop.
- [x] Add a freight-yard detour east of the district grid, correct the mill corner and route followers along exit roads.
- [ ] Add alleys, lots, muddy shoulders, bridges and the walk-up arrest on foot. Take the exits into Main Street and the other towns.
- [ ] Review the [Hometown Heat note](docs/reference/hometown-heat-research.md) and pick ideas: a visible seen-or-not feed, pursuit levels that change unit behaviour, a search phase after lost sight, and radio lines.
- [ ] Connect escalation to witnesses, officer visibility, gunfire, reported violations and corruption history. Distinguish a suspect pursuit from the player's law and street suspicion.
- [ ] Design a sheriff dispatch HUD with street, district, time, weather, unit status, MPH, vehicle condition, player health, relevant cash, escalation and incident notices. Show contextual controls for exit, handbrake, horn and map. Keep the view clear during combat.
- [ ] Review pursuit radio, siren distance, tire noise, engine load, rain and adaptive score transitions. Keep the larger Music Studio work deferred.
- [ ] Test day, dusk, wet night and storm scenes with multiple units on the target PC. Measure frame time, check reduced motion, and verify saves and mission tracking survive cross-town pursuits.

## PC roadmap

The current work is the Chapter One checklist above. The numbers below stay fixed for future reviews and are separate from the mechanics build order.

| ID | Milestone | Next work |
| --- | --- | --- |
| 1 | World streaming, despawning and persistence | Save important actors, cap pedestrians and vehicles, test loading boundaries. |
| 2 | Performance testing | Measure PC frame times, memory and long sessions before expanding the map. |
| 3 | Complete Chapter One and alley chase | Playtest pursuit timing, recovery and the three Reception consequences with both leads. |
| 4 | Four-wave gang boss combat | Reinforcements, tactics, injuries and encounter balance. |
| **5** | **Complete police arrest-to-booking system** | Review all arrest sources, paired escorts and pickup locations with both leads. |
| **6** | **Resources, economy and corrupt officer gameplay** | Playtest salary, debt and review thresholds. Deepen crew relationships and investigations. |
| **7** | **Character and animation improvements** | Refine cuff contact, searches, seating, entry and exit, injuries, faces, outfits and movement styles. |
| 8 | Build the complete Bayou Main Street town | First walkable layout built. Check performance on hardware, tune scenery and collisions, add district life and interiors, and integrate vehicle routes. |
| 9 | Expand into the remaining Delta Loop locations | Connect routes and settlements. Revisit gang territories and hideouts here. |
| 10 | Build remaining story chapters | Connect case arcs, dispatch, side stories and consequences. |
| 11 | Final presentation and optimization | Art, audio, controls, accessibility and stability review. |
| 12 | PC release | Test packaged builds and save migration, verify developer content stays separate. |

### First pass on priorities 5–7

- [x] Picture House personal custody, search, rear seat, Reception, Holding, disposition and radio report.
- [x] Per-officer patrol bags, fuel, spending, seizure choices, suspicion and withheld pay.
- [x] Cuff, Search, Book, Cuffed and Cuffed walk on both rigs, with developer previews.
- [ ] Review paired hand placement, door transitions and each vehicle with both leads.
- [ ] Playtest the economy and review threshold before extending beyond patrol.

## Motor inn lockdown

- [ ] Play the three waves and tune difficulty, car ambushes and how much of the walkway is visible.
- [ ] Decide whether the officer can climb the stairs and clear the upstairs rooms.
- [ ] Turn fuel use back on once the Main Street tank is sized for the larger town.

## Art direction

- [x] Restore the original character shading in the motor inn fight.

- [ ] Review the inn screenshots and measure GPU performance on the target PC. Check both controller layouts and the three waves in live play.
- [x] Isolate the alley spacing test from random ambushes and verify the motor inn waves and vehicle arrivals separately.
- [x] Test the [new look](references/deadfall/art-direction.md) on the motor inn at dusk, with a new fight HUD and before and after screenshots.
- [x] Rework Porch Lane at Gin Road and assemble the raised home with shared Blender parts on its existing shell.
- [ ] Review the [building comparisons](art/building-review/README.md) and check frame times on the target GPU before more bespoke replacements.
- [x] Vary the next two homes with a two-story Porch Lane gallery and a storm-damaged Pump House on Swamp Trail.
- [x] Add abandoned shotgun details and three single-wides, with collision checks for both trailer orientations.
- [x] Rework the gas station and store exteriors. Check cruiser clearance at both pumps and in the west parking bays.
- [x] Rework the sheriff’s office, west parking, secure custody arrival, booking desk and evidence lockers.
- [x] Review swamp vegetation, Spanish moss and drainage ditches at gameplay distance. Check both bridge directions and the full trail for vehicle clearance.
- [ ] Check wetland frame times and visibility in rain on the target PC.
- [ ] Check the new silhouettes in the rain and at night on the target PC before a broader rollout.

## Later missions

- [ ] Pick ambushes for future missions from [the ambush ideas](docs/mechanics/ambushes.md).

## Custody, economy and driving

- [x] Review fuel use, blocked turns, traffic clearance, analog steering and brake lights in the vehicle tests.
- [x] Give the Main Street cruiser and wrecker steering, U-turns, reverse steering and braking. Check door clearance and passenger positions as the vehicle turns.
- [x] Offer combat arrests through dispatch in batches of two. Preserve search, rear seats, intake, Holding, individual disposition and filed arrest history per officer.
- [x] Add routine and warrant traffic stops, refusal, de-escalation, a fleeing passenger, backup interception and delegated transport.
- [x] Share five duty balances, first-clear evidence and Swamp Run proceeds. Keep physical cargo and weapon loadouts specific to each activity.
- [x] Add payroll, expenses, loans, certification, bribes, payments, crew trust, law and street pressure, two stash sites and Internal Affairs review choices.
- [x] Prototype six driving blocks, 12 signalized junctions, a pursuit, moving traffic stop, collision response, vehicle condition, repairs, theft and ownership.
- [ ] Review long shifts for balance, recurring expenses, repeat arrests and corrupted or old saves.
- [ ] Expand the driving grid with the full walkable town. Connect continuous vehicle stops, named criminal relationships and authored investigation missions.

## NPC intelligence and living world

These checklists track the current Main Street work without renumbering the PC roadmap. Checked items apply to the playable prototype. Future districts still need these systems.

- [ ] Full daily civilian schedules. Eight shifts and six relief workers cover the day. Add individual trips home and off-duty activities as the town expands.
- [x] Expanded pedestrian behaviors. Morning calls, porch meals, storm responses and returning conversations.
- [x] Dynamic traffic. Vary travel speeds by period, rain, sirens and dispatch response.
- [x] Civilian emergency calls. Mabel reports the west-lot break-in.
- [x] Witness memory across sessions. Keep recent memories and the recorded west-lot statement by officer.
- [x] Police units responding physically to emergencies. Unit 32 drives in and the officer walks up to Mabel.
- [x] Criminal activities independent of the player. The prowler acts even when the player is away.
- [x] Persistent named characters. Mabel Reed and Deputy Bell retain their incident and conversation history.
- [x] Dynamic weather throughout the playable world. Main Street, combat and Swamp Run share a rain cycle, lighting and ambient audio.
- [x] Complete day-and-night cycle integration for the current scenes. Main Street passes its clock to embedded encounters and receives elapsed time on return.
- [ ] Add more independent incidents, dispatch routes, callers and outcomes.

## 9. Characters and animations

- [ ] Finalize both playable character models after a close-up art and rig review.
- [x] Improve facial details and expressions with blinking, brow movement and focused poses.
- [x] Improve clothing and equipment movement with stride-driven vest and pouch motion.
- [x] Vehicle entry and exit animations. Refine door and seat contact on all six vehicles.
- [x] Arrest and escort animations. Restrained walking is paired with the officer’s escort gait.
- [x] Searching and looting animations. Test search on the Picture House call and looting at the west sedan.
- [x] Expanded injury animations. Hit reactions and Eli’s post-treatment limp.
- [x] Additional civilian and criminal variations. West lot witness and prowler use distinct outfits and builds.
- [ ] Review facial seams, cloth clipping and hand contact with both leads in daylight and night lighting.

## Where things live

- [Characters](docs/story/characters/README.md): one file and backstory each; the README lists who is still unwritten.
- [Game mechanics index](docs/mechanics/README.md): rules by topic. [Chapter One](docs/story/chapter-01-the-last-delivery/plan.md): its plan, activities, presentation and catalogue. Add each new chapter as `docs/story/chapter-NN-name/`.
- [Build order](docs/mechanics/build-order.md#build-order-for-codex): steps 1 to 5 are prototyped; 6 (gang boss waves) is not started; 7 is partly done; 8 (despawn bubble and frame-rate check) is new and not started.
- [Improvement backlog](docs/Development/improvements.md) and [future ideas](docs/Development/future-ideas.MD): proposals not yet scheduled.
- [Deferred](docs/memory/later_roadmaps.md) · [Changelog](docs/changelogs/CHANGELOG.md) · [The build](docs/changelogs/THE_BUILD.md) · [Memory](docs/memory/memory.md)

## Model reminder

The project owner wants to keep GPT-6.3 Astra selected until all six areas below are complete. Review this list at each major milestone. Once all six are verified, remind the owner to reconsider model selection. This note records a preference and cannot change the model in the app.

- [ ] Core gameplay architecture
- [ ] 3D character modeling and animation
- [ ] Advanced combat mechanics
- [ ] Mission progression and branching decisions
- [ ] NPC intelligence and world simulation
- [ ] Major development reviews

## Characters still to write

Each needs a file and a backstory in [docs/story/characters/](docs/story/characters/README.md). Use the template at the bottom of that README.

- [ ] The Deputy, the built lead in the viewer. Needs a name first.
- [ ] The Investigator, the other built lead. Needs a name first.
- [ ] Station staff: the sheriff, chief deputy and the others listed in the [character reference](docs/reference/characters.md).
- [ ] Townspeople.
- [ ] The four independent suspects: the rider, dealer, poacher and driver.
- [ ] The Long Haulers' crew.
- [ ] The other officers who take the buyer's money.
- [ ] Replace the placeholder name for the informant ([the-informant.md](docs/story/characters/the-informant.md)).

## Chapter One

- [x] Add four abandoned houses on Swamp Trail, flood damage and signs of break-ins and theft.
- [ ] Carry the mix of occupied and abandoned houses, marshland and crime stories into future locations.

- [x] Build initial L and T wings, a two-story exterior and two parking areas.
- [ ] Apply varied footprints, building heights and site-appropriate parking to future locations.

- [x] Give the residential streets their own houses and identify homes on the town map. Preserve the existing storefronts.

- [x] Second exterior pass on downtown, freight buildings, homes and both bridges. Check access to all sites and the four new inspection prompts.
- [ ] Review frame times on target PC hardware and add district-specific pedestrian activities beyond the original block.

- [x] Expand the walking area around Chapter One using the 96 sites from the swamp map. Add two bridge crossings and a position map.

- [x] Refresh the offline controls guide for keyboard, Xbox and PlayStation. Separate combat movement from D-pad commands.
- [ ] Test Chapter One with physical Xbox and PlayStation pads.

- [x] Build the adaptive music engine and Music Studio, integrate the menu, street, combat and district pursuit and document the cue sheet.
- [ ] Audition the procedural score **(deferred)** on PC speakers and headphones, tune voice and impact balance, then evaluate recorded stems and a continuous clock across arena changes.

- [x] Add the Tab objective reminder, temporary gold pulse, edge bearing and five-second automatic fade with persistent HUD modes.

- [x] Integrate recorded pistol audio for both officers and test the first blast separately in Hard Angles.
- [ ] Review the mix on headphones and PC speakers. Add indoor acoustics when combat moves indoors.
- [ ] Later missions can introduce vehicle smoke, leaks, fires, transformer failures, warehouse and fuel station incidents. Plan fire spread, emergency dispatch, persistent damage and civilian evacuation with each scene. Keep explosions exceptional.

- [x] Connect the first three pause views to the existing story, neighbor request and patrol call.
- [x] Save and resume individual mission parts per officer and allow switching leads across a combined shift.
- [x] Connect the first Moss Motor encounter, five-part Porch Light story, Picture House alarm and Crates in the Road event.
- [x] Add on-screen Eli, aid, escort and a link to The Missing Tow Truck.
- [x] Connect Field Command pins and notebook evidence trails.
- [x] Add alternate exits and pursuit, plus tow damage and recovery variants.
- [x] Connect first playable versions of the remaining [Chapter One activities](docs/story/chapter-01-the-last-delivery/activities.md), including the other calls and world events.
- [x] Connect the five [alley chase](docs/story/chapter-01-the-last-delivery/plan.md#the-alley-chase) encounters through Warehouse 41, with retries, lost trail, backup, evidence and per-officer checkpoints.
- [x] Exercise the authored decision branches in automated tests, including the garage, side cases, tow recovery and Reception ledger.
- [x] Add witness questions, testimony, service gate and backup choices, call delegation, ending confirmation, follow-up lines and chapter totals.
- [x] Check all three dispositions per officer in the PC download, including cancellation, reload and preservation of both unfinished side stories.
- [ ] Finish manual visual review of every clue, arrest, retry and handoff on the target PC. Review pursuit pacing and final evidence artwork.
