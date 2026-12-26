# Memory

Every Swamp Crossing mission has a dedicated record under `docs/story/missions/`, indexed by `docs/story/missions/README.md`. The existing area README pages now carry the detailed building and mission record together. `running-on-empty.md` is the narrative record for the gas station combat prototype.

Delta Row map stop 2 is Count the Tires case 3. tire-row.js defines three pairs of starts. traps.js and trap-models.js serve the gas station, lodge and tire yard during combat only. The MS 714 plate points to Finn Lowe. This stays local to the officer until Which Porch is connected.

Delta Row case 6, The Lodge, uses lodge.js and the shared gas-case.js / gas-fight.js. Map destination 5 opens the south approach. Clear four scenes, then decide the fate of the hijack list in the downstairs gun room. Separate local saves per officer. County consequences remain planned.

Main Street and District Roads share impacts.js and recovery.js. Main Street uses street-crashes.js for the patrol vehicle, pickup and wagon. District intersections allow civilian crashes without player contact. G requests a timed recovery. Saved disabled vehicles are local to the current browser and actor, separated by story mode on Main Street and ride class on District Roads. Suspects and responding units are session actors. A rollover leaves a vehicle on its roof. Recovery leaves mechanical damage intact. Run python3 viewer/town/tests/roads.py normally, with --recovery and with --pit after packaging.

District roads only — the mill exit now goes through the northwest corner. The eastern freight loop triggers under close pressure with lights off. After three seconds without a sighting the HUD tracks a fixed last position until the cruiser or a responder regains visual contact. Moss 41 and the ambulance are traffic models, separate from mission recovery and dispatch.

M opens the local map with a Regional map toggle. Keep Bayou's original visual key across maps. Retain the eastern loop for later expansion. See the map and pursuit reference checklist in opentask.md before adding buildings or chase systems.

Gin Road continues south over the plank bridge to Swamp Crossing. Use crossing-plan.js for the map and layout and crossing.js for its dedicated exterior kit. The 160 lots include Bayou Point and exceed the early concept counts. Preserve the two clear lanes on the causeway and both piers.

Moving traffic uses fleet geometry. Preserve the separate courier cabin for visitor occupancy. Emergency light timing is shared in viewer/fleet/road-light.js. Reduced motion keeps the beacons steady and suppresses lightning.

The patrol selector has eight units. Highway interceptor 53 and County rescue pickup 26 follow the original six. The Delta coupe is a parked civilian vehicle by the Landing shops. See the [fleet render](../../art/building-review/delta-fleet.png).

East of Bayou, Levee Road starts at x=265 and Cypress Landing starts at x=380. Keep the M map aligned with the street loop in landing.js. The second town is an exterior study with a provisional name.

Swamp Trail and the bayou crossings share the Blender cypress, Spanish moss and cattail meshes. Keep approach paths to the four trail clues and the Canal Road and Gin Road decks clear. Rain changes trail shading and water ripples. The drainage cuts are shallow scenery and do not change vehicle handling.

West intake is an additional custody route at the sheriff’s office. The stall beside Canal Road is for patrol and the fenced bay beside the building is for prisoner transport. Keep the public curb option, the existing Reception and Holding indices, and the case board entrance. The Evidence room reads live bag counts without changing inventory.

Bayou Quick Mart uses the existing gas station at (138, −22). Its fuel prices are decorative. Keep both approach lanes clear and retain the existing fuel pause. Delta General and the downtown market share exterior stock from viewer/town/retail.js.

The third exterior pass replaces three unnamed homes with single-wides and adds storm damage to three vacant shotgun houses. Keep the trailer stairs separate from the body in collision checks. See the [review gallery](../../art/building-review/README.md) for locations.

The second exterior pass adds an upper gallery at (70, 97) and the stripped porch of The Pump House at (−160, 152). Both are exteriors. Keep the trail clue at the front steps accessible.

Review the [building comparisons](../../art/building-review/README.md) before replacing more building shells. The raised home at x 58, z 99 has a unique dormer. Houses, storefronts and sheds share Blender parts on top of their existing structures. Porch Lane follows layout.json. Keep building collision and interaction points independent of the visual kit.

Keep the original character materials at the motor inn. The owner declined the colored character highlights shown in the first review screenshots.

Main Street vehicles use heading in radians clockwise from east. Keep collision, seats and door exits aligned through viewer/town/patrol.js. Test the station turn with `python3 viewer/town/tests/mission.py --patrol --uturn` and the round trip with `--patrol`. Run `python3 viewer/town/tests/mission.py --padturn` for a simulated partial-stick turn, full lock and braking. District Drive has a separate simulation in roads.js and a packaged pursuit test in viewer/town/tests/roads.py. Swamp Run uses route choices.

Future locations should reflect hard living in the swamps. Favor homes and include abandoned houses, specific signs of crime and flood damage. The walking map now has 100 buildings including 61 homes, 13 vacant. See the [art direction](../world/locations/bayou-main-street/look-and-feel.md).

Across locations, use a mix of building shapes and heights. Give T and L footprints separate collision rectangles, and include parking where the use and available frontage justify it. See viewer/town/parcels.js.

Keep the business models in viewer/town/finishing.js. The separate residential builder in viewer/town/houses.js handles 59 outer houses. Willow Cottage and the Porch on Main keep their story models.

The town has four optional street details at the two bridge gauges, Post Office and County Supply 11. Keep these separate from mission objectives and evidence custody.

The owner reopened Bayou Main Street expansion. The first walking pass uses 96 sites and two bridges. Keep the original eight mission addresses fixed and use M for the town map. The [remaining-work list](../../opentask.md#current-focus--finish-chapter-one) is the current priority. Keep the larger PC roadmap and deferred music production in their existing files for later.

The alley chase now has waves, vehicle ambushes, downable backup and six gunman weapons (2026-12-19). Downloaded sounds are local only until their licence is confirmed. It passes the logic tests but has had only partial on-screen play. The download zips do not include it yet. [Later ambush ideas](../mechanics/ambushes.md) are saved for other missions.

The Bayou Motor Inn has a lockdown fight in viewer/combat/inn.js, started at the inn gate in the open town: parking lot, then the ground floor, then upstairs gunmen on the walkway (2026-12-19). It uses the alley camera. The player cannot climb the stairs yet, and difficulty has not been playtested. Fuel use is paused (`fuelPaused` in viewer/town/duty.js).

Art direction for the whole game (2026-12-20): [the mix](../../references/deadfall/art-direction.md). Shadow Tactics base, No Rest for the Wicked atmosphere, Hades II combat impact only. The first Motor Inn visual pass is ready for review in art/inn-review. The handoff’s written reference descriptions guided it. Wait for review before applying the look to other locations.

Focus on Chapter One. Defer recorded music, arena continuity and additional gang scoring until the next audio pass. Keep [controls.html](../mechanics/controls.html) aligned with the standard browser gamepad map for Xbox and PlayStation.

The [adaptive music system](../mechanics/adaptive-music.md) is shared by gameplay and [Music Studio](../../viewer/developer/music-studio.md). Keep the desk in the developer ZIP. Use the [cue sheet](../story/chapter-01-the-last-delivery/music.md) when extending scenes. The four gang motifs follow crew order. Keep radio and commands intelligible.

Use Tab for the current tracked objective. Default to Dynamic with a five-second fade, gold pulse and off-screen arrow. Keep mission stage changes distinct from changes in distance or countdowns. Preserve native menu focus and the reduced motion option.

Keep recorded gunfire from Chapter One onward. Introduce explosions progressively in later missions. Use the yellow-banded drum in Hard Angles for the first trial. Preserve ordinary vehicle damage and avoid automatic vehicle explosions.

Chapter One closes after confirmation at Reception. Keep side stories, shift calls and events playable afterward. Distinguish story completion from resolving every assignment. The Detective Notebook stores the choice per officer through the shift save. Use the packaged mission review in [The Build](../changelogs/THE_BUILD.md) when changing endings.

Main Street’s [living world and character pass](../../opentask.md#npc-intelligence-and-living-world) adds a daily roster, weather, witness records, the west-lot emergency and new rig motions. The district save is separate from case saves. The west-lot incident plays once per officer. Combat and Swamp Run advance the shared sky without consuming the street event. Swamp Run uses the selected officer’s clock. Both lead models need art review.

Current priority is [PC roadmap 5, 6 and 7](../../opentask.md#pc-roadmap). The Picture House route now also supports traffic and queued combat arrests, with two passengers and individual records. Press R for custody pickups or traffic stops, I for accounts and district roads. Payroll, review consequences, vehicle condition and balances persist by officer. Swamp Run cargo and combat loadouts still have separate detail saves. Keep the existing block for this work.

Last full sync: 2026-12-17 (after the docs reorganization)

Read this first. It points to the sources; if they disagree, the source wins.

## What this project is
An original Mississippi Delta police crime drama with an angled overhead 3D view. PC first, engine not decided. See [project context](../PROJECT_CONTEXT.md).

## Story
Drug runs toward Memphis; the buyer's identity is a [spoiler kept in the story files](../story/overall-storyline.md). The player never arrives: see [the finale](../story/finale.md).

## Now
Main Street now has playable versions of both Chapter One side stories, all four dispatch types and three street events. Eli can be injured and escorted. The field map tracks objectives on one block and the notebook connects discovered clues. The larger Delta Loop is still a design reference. After Eli leaves safely, the runner can be pursued through five arenas using the alley, Depot Street or containment. A lost trail keeps the envelope. The notebook records the manifest or job slip. Reception affects bags on first completion. The wrecker supports damage, officer transport and dispatch recovery. Combat encounters and Swamp Run remain separate. Open work is in [open tasks](../../opentask.md); the build order is in [game mechanics](../mechanics/build-order.md#build-order-for-codex).

## Where things live
- [Mechanics](../mechanics/README.md): rules by topic, the build order, [world persistence](../mechanics/world-persistence.md), and standalone research in `inspiration/`.
- [Story](../story/overall-storyline.md): main storyline, finale, [characters](../story/characters/README.md) (one file and backstory each), side stories, and one folder per chapter ([Chapter One](../story/chapter-01-the-last-delivery/plan.md)).
- [Locations](../world/locations/README.md): six places, one folder each. Bayou Main Street's folder also holds its town, road, swamp-town and Chapter One maps and their build scripts.
- [World maps](../world/maps/README.md): the Delta Loop map of all six locations. The older [road network plan](../world/road-network/README.md) is a concept reference; its maps are now assigned to locations.

## Decisions since the last sync (2026-12-17)
- Docs reorganized: mechanics split by topic, chapters get their own folders, locations get their own folders. Old paths such as `docs/GAME_MECHANICS_SYSTEM.md` no longer exist.
- The world is one compressed map of about 2.6 km by 1.7 km on a Delta Loop layout. Its roads and water are traced from the concept image in `references/concepts/`. All layout numbers are proposals.
- Only a small area around the player is live. Four rings (seen, active, loaded, saved) and three persistence tiers. The player's cruiser is permanent so trunk loot survives. Caps are first guesses. This is build step 8, not started.
- Swamp Crossing opens with a wooden bridge and causeway, and all places follow the concept image's look (weathered wood and rust). Brick is rare.
- Old road-network maps became areas: ghost hamlet, farm grid, floodplain road, service row, bluff approach and industrial outskirts.

## Decisions since the last sync (2026-12-21)
- District roads backup and exits: local units join on their own, B calls county and state units, arrivals come from road ends out of view. Two exits leave the loop, a levee road to a boat ramp (bailout) and a mill service road (rejoins). Code is in `viewer/town/backup.js` and `grid.js`.
- The `references/hometown-heat/` screenshots are another game's night pursuit. They are a high-level reference only. `opentask.md` now says so.
- Swamp Crossing now has a planning map and [mission bases note](../world/locations/swamp-crossing/mission-bases.md). 122 of 160 lots are free and room is reserved west, east and south. Bus and ghost hamlet side are still to decide.
- The Swamp Crossing hunting lodge is a compound: twelve lodges, three with two storeys, some abandoned, with traps, dead ends and roadblocks (900 x 750 ft). All eight Swamp Crossing sites have standalone pages; the game's own town is unchanged.

## Decisions since the last sync (2026-12-25)
- Swamp Crossing is the first full town on Delta Row (the road-template 3D page, not the game): eight mission places plus homes, shops, farms and woods. The main road carries 16 businesses including two plazas, and signs, the M map and G lead to the mission places. All eight mission plots are open on foot including Old main street and Bayou Point. Keep the upper story separate from the roof so downstairs rooms stay visible. Test with viewer/road-template/walk-test.py. The storyline is [Count the Tires](../story/swamp-crossing.md): the user asked for the sub station entrance level, ghost hamlet hideout and stash, enterable lodge and sunken quarter houses for investigation, and a full tire shop business. The game's own Swamp Crossing is unchanged.
- The playable game moves onto Delta Row one piece at a time, with the original kept playable. Order: walking and the Gas station (done), Running on Empty (wave checkpoints by officer, F to start, X to command, F to cuff). Delta Row uses controller.js for standard pads and vegetation.js for spatial culling. Next, tune the feel, townspeople with police calls and suspicion, the other seven places, then Chapter One. Measure frame rate at each step.

## Still open
- Names for the Deputy and the Investigator. The informant's name is a placeholder.
- Who the Caller is, and Keaton's real name.
- Engine, platform and final world size.
- Whether to make the repo private or move spoiler files.
- Four concept images in `references/concepts/` are not committed. The Delta Loop one is needed to re-run the road tracing script.

## Sources
[README](../../README.md) · [AGENTS](../../AGENTS.md) · [changelog](../changelogs/CHANGELOG.md) · [the build](../changelogs/THE_BUILD.md) · [later](later_roadmaps.md) · [operations](Operational_Considerations.md) · [improvements](../Development/improvements.md) · [locations](../world/locations/README.md)
