# Mississippi Delta — game mechanics system

[Adaptive music](adaptive-music.md) describes how active threats, mission progress, health, pursuit and surrender affect the score. See the [Chapter One cue sheet](../story/chapter-01-the-last-delivery/music.md) for the current arrangement.

**Working design, version 0.4. Prototype and proposals.** This document collects the game rules for discussion. The [project brief](../PROJECT_CONTEXT.md) records decisions. The [improvement backlog](../Development/improvements.md) tracks presentation and production work. The menu, character previews and single-block PC atmosphere and movement study exist. The first mission and three interiors are implemented for review.

## 0. Approved first town prototype — implemented for review

Build one exterior, walkable block on PC before expanding the town. Use the existing Three.js preview project so the final engine decision remains open. Include a police station, a few working storefronts, older homes and a vacant property. The larger 75–120-building town remains future work.

The first playable case, **The Last Delivery**, starts at the sheriff’s office. Follow the store ledger to the diner and find Eli at the garage. Return to reception and log the invoices, hand them to the supervisor or keep them. Each choice has an immediate narrative ending. Records can display the most recent decision per lead on the device. There is no campaign progression or mid-case save yet.

**Last Light** is a separate Combat menu encounter on a stretch of Main Street with bystanders. Both leads can move independently of mouse aim and fire while walking, sprinting or crouching. Three suspects reposition and lock their aim for 0.8 seconds. A hit interrupts that warning. Crates and the parked center car block fire in both directions. A vest reduces incoming damage from 14 to 11. Each participant starts with 100 health.

| Prototype pistol | Rounds | Damage | Reload time |
| --- | ---: | ---: | ---: |
| Delta | 12 | 34 | 1.25 s |
| Reed | 10 | 29 | 1.08 s |
| Levee | 8 | 51 | 1.50 s |

Each pistol starts loaded with at least one additional magazine of spare rounds. Reloads transfer only the missing rounds, up to the available reserve. The slide stays back when the magazine is empty. Three marked supply boxes each add up to one magazine for the equipped weapon, capped at three magazines in reserve. Each box is single use per encounter. Switching keeps each pistol’s current magazine and reserve separate.

The selected sidearm starts drawn. H draws or holsters, F toggles a rail light and Q cycles available pistols. One additional pistol becomes available in each follow-up, in Delta, Reed, Levee order excluding the starting choice. The light follows aim and goes dark while holstered, switching or reloading. Each pistol has a distinct recoil sequence. Walking increases spread, sprinting increases it further and crouching improves accuracy. Brass ejects and bounces with a short metallic sound. The two later encounters retain up to 192 surface marks until reset or cover destruction.

Losing all health ends the encounter. When the last threat is resolved, shooting stops and the officer can finish arrests and evidence collection. Results show arrests, handoffs, escapes, suspects down, recovered weapons, elapsed time, hits and shots. Restarting resets the street and does not change case records.

### Injuries and equipment in Combat

These are initial balance settings for the standalone encounters. A hit that leaves the officer at 60 HP or less starts bleeding. It costs one HP every two seconds until treated or the street is clear, with a floor of one HP. Direct damage can still end the encounter. At 30 HP or less the officer can walk and crouch but cannot sprint.

The standard belt carries one first-aid kit at spawn. The field pouch starts with two. Two marked cases each supply a single extra kit, up to three carried. Hold M for self-care or, after combat, hold T within 1.7 meters of a downed suspect with clear access. Both actions use one kit after holstering and 1.6 uninterrupted seconds. Movement, releasing the key or a hit interrupts progress. Self-care restores up to 40 HP and stops bleeding. Stabilized suspects stay down and are counted in the results. Enter can hand off remaining work even without kits.

Restarting restores the initial supplies. Advancing carries surplus supplies forward. Both reset wounds. The campaign proposal for longer-term wounds and fatigue remains separate.

### Crew reactions in Combat

The lookout, boss and wheelman share a visible officer’s location with teammates within nine meters. Each remembers the last sighting for four seconds. Gunfire within 19 meters provides a shorter 2.6-second lead. Suspects can investigate a sound behind cover, but need direct sight to begin aiming. They stagger aim warnings and move toward reachable cover after incoming fire or injury. Magazine limits differ by role and reloading takes 1.65 seconds.

Broken Freight and Hard Angles add flanking and morale. Injury and the loss of the boss can make the lookout give up or the wheelman run. Fleeing suspects have five seconds to reach a side exit before surrendering. Fleeing and surrendered characters stop firing and cannot take further hits. These automatic reactions coexist with direct orders in all three encounters.

**Orders and arrests.** X orders a visible armed suspect within 12 meters of the officer and near the crosshair to surrender. Morale, injuries, nearby support, reloading and isolation affect compliance. Surrender interrupts aiming and drops the weapon. Stand still within 1.65 meters with clear access and hold E. After holstering, the officer needs 1.2 uninterrupted seconds to apply cuffs. Moving, taking damage or releasing E interrupts cuffing. Detained suspects remain compliant and can be cuffed on a subsequent attempt.

**Evidence and backup.** G secures one nearby dropped weapon. B requests the other lead as a non-shooting support officer. After a three-second response, backup improves compliance and moves to recover weapons. Each dropped weapon is tracked once per suspect. After all threats are resolved, finish custody, evidence collection and first aid or press Enter to hand off outstanding work. Handed-off suspects do not count as player arrests. A first clear records arrest totals and secured weapons in the officer’s local Combat file. Transport, booking and campaign records remain open.

In Hard Angles, a boss with a recent lead may start a 1.6-second call after eight seconds. A hit interrupts the call. At most one enforcer can enter, provided an entry point is clear. Restart clears all memories, reinforcements and outcomes.

### Follow-up combat encounters

The first clear of each encounter simulates a return to the station, either after cleanup or on handoff. Each officer saves progress separately in the browser. The checkpoint records the starting pistol, issued weapons by stage, active pistol, ammunition, first-aid kits, arrests, stabilized suspects and recovered weapons. The next encounter restores health and cover, clears marks and issues at least a loaded magazine, one spare and the starting kit allowance.

Retry restores the encounter’s starting inventory. Replaying a cleared street cannot add supplies or change a filed report. Reloading resumes at the first unfinished encounter or the last one if all are complete. Players can export a checkpoint and import one with more clears for the same officer before starting. Combat remains separate from the story and free roam.

- **Broken Freight** introduces destructible cover and stronger feedback. Each crate breaks independently. Freestanding glass panes shatter. Steel drums dent, slide and spin according to the contact point and the pistol’s impulse rating. Reed has the lightest impulse and Levee the heaviest. These are fictional tuning values. A breaking shot stops at the prop and later shots pass through the gap. Material-specific sounds, debris and marks accompany impacts. Reduced effects suppress shake and flash lighting.
- **Hard Angles** carries these changes forward. Shallow impacts on metal or concrete can reflect twice within the original range. Each reflection reduces damage. Orange tracer segments show the actual deflected path. A reflected shot can strike an opposing character. Friendly fire is disabled.

The prototype resolves shots instantly in the horizontal gameplay plane. Vertical debris and dents are rendered in 3D. Existing decorative storefront windows stay intact.

**The Porch Light** is available through Explore town. At The Porch on Main, a neighbor asks about a relief delivery to an empty address. Inspect the box at Willow Cottage and return to flag the address or log a routine pickup. The result lasts until reload and leaves the main case unchanged.

Street staff work and take breaks. Diner guests rotate with the sunset, dusk and night shifts and alternate eating with resting. A courier parks, walks inside, visits the counter and returns to the car before driving away. The route and bookings are scripted within the six-hour evening preview.

**Picture House alarm** is a repeatable Explore town call. R opens dispatch. The call temporarily takes priority over the porch marker. At the theater, use E to collect a camera still, question the subject and decide whether to detain for identification. An arrest requires confirmation of an outstanding warrant. Release is available pending review. R files the outcome and can retrieve the last report for that lead. Up to eight reports are retained in browser storage per lead when available. There is no simulated transport or jail processing.

Each alarm rotates to another crew. The first person who notices the officer warns the others. Awareness and lights or siren affect detection distance. The boss’s influence affects response delay. Speed affects how quickly companions move. The driver heads toward the crew vehicle while another member steps back. Before contact, five seconds out of detection range clears the alert. On detention the subject raises their hands. Release or arrest clears the group and vehicle. These reactions run only during the scripted call.

Select a unit before entering Main Street. The vehicle is parked across from the station. L cycles lights, lights with siren and off. Reduced motion keeps emergency lights steady. V enters or exits at rest. W and S control travel along Main Street. A and D shift lanes while moving. The car stays parallel to the curb and cannot leave the block. The four gangs and their six visual weapon types are documented in the [developer roster](../../viewer/developer/README.md).

The cutaway station has reception, a detective workroom, an interview room, holding, evidence, briefing, records and dispatch. Pedestrians follow scripted paths, with doorway visits, simple social gestures, weather reactions and three evening shifts. The 46-person developer cast shares two base rigs. The development viewer is separate from the player build.

The player walks and runs with WASD or arrow keys. Movement is camera-relative. Shift runs. Solid walls, street furniture and water edges block movement. E inspects doors and counters. Delta General Store and Magnolia Diner support the same clue at the door or counter. T starts a scripted conversation with the nearest visible resident within 2.55 meters. Weather and case replies reflect current conditions and mission progress. Conversations leave evidence collection to E. Escape pauses. A reset action returns the player to the start. Footstep sounds change between road, pavement and wet ground.

The atmosphere study includes sunset into night, moving Spanish moss, rain with visible puddle rings, dynamic fog, lightning followed by delayed thunder, synthesized cicadas, frogs, birds and mosquito-like insects, a pickup and a wagon that yield in opposite lanes and a distant train. Audio begins on user input and can be muted. Daylight and rain controls make the same block easy to compare. Reduced motion stops lightning flashes and reduces animated weather.

### Scope and readiness checks

- Walk the same route around storefronts, across the road and past a porch.
- Confirm both diagonals move at the same speed as straight movement.
- Confirm walls, water and benches prevent passage at both movement speeds.
- Pause, switch tabs and resume without jumps or stuck keys.
- Compare sunset, night and rainy conditions. Hear thunder after lightning.
- Confirm a vehicle stops for the player in its path.
- Observe render cost and provide a low-quality option. PC is the tested platform.
- Keep input adapters separate from movement, collisions, world data and rendering. Touch input can feed the same normalized action values later. Use capped pixel density, instancing, procedural textures and adjustable effects. Mobile performance, UI, packaging and touch testing remain future work.

## Narrative layers for future planning

The [side storyline reference](../story/side-storylines.md) records optional quests, relationship and faction missions, world events, environmental storytelling and epilogue content. The user requested these examples be preserved and paused development. The user selected The Last Delivery for Chapter One and wants independent missions that progress in parts, with clues leading to new locations at the player’s pace. The [Chapter One plan](../story/chapter-01-the-last-delivery/plan.md) records decision types, a proposed five-part side story, dispatch entry points and journal requirements. The completed design draft includes five main parts, two five-part side stories, four dispatch types, three world events and a [presentation and image plan](../story/chapter-01-the-last-delivery/presentation.md). These are authored production proposals awaiting implementation.

## 1. Decisions and boundaries

| Status | Direction |
| --- | --- |
| Confirmed | PC first. Original Mississippi Delta setting. Angled overhead 3D view. Small towns separated by wetlands. Town 1 has 75–120 buildings including a police station. Hybrid structure combining open-world exploration, police assignments, personal activities and persistent consequences. |
| Recorded in the [vision](../vision.md) and [future ideas](../Development/future-ideas.MD) | A corrupt officer is the main player character. Story activities include drug sales and runs, stealing from criminals, vehicle break-ins and stash-house events. |
| Existing preview | The deputy and investigator have separate screens and share a motion library. Both can explore the prototype and take the case. |
| Open | Detailed central activity, character roles, engine, final map, driving, combat, multiplayer and progression. Later cases are open. |

The hybrid structure is approved. Detailed mechanics below remain proposals unless explicitly identified as a decision or reference observation. No mission, map or engine choice is authorized by this draft.

## 2. Reference review

The [reference notes](../REFERENCES.md) point to [9:20–11:30](https://www.youtube.com/watch?v=SNiOGPa752Q&t=560s). The [Deadfall folder](../../references/deadfall) is now available on GitHub. Eleven screenshots were reviewed after fetching commit 035bea5. They show the reference game in a video player, including an overhead action scene, environment views, main menu, upgrade screens and character comparison renders. These still images establish composition and visual treatment. They do not verify control behavior, animation timing or the complete game plan. The earlier written summary supplies the reported extraction and automated-playtest observations.

| Reported observation | Question for Mississippi Delta |
| --- | --- |
| Angled camera, readable groups and minimap | Can the player recognize the police station, a person and the open street without staring at a map? |
| Primary extraction objective alongside optional tasks | Can a player weigh a detour against finishing a shift? Extraction remains open. |
| Pickups and visible upgrade choices | Can a new contact or a changed location make progress visible between visits? |
| Repeated automated playtests after balance changes | Can we replay the same decisions and identify where a route or objective becomes confusing? |

During direct review, record timestamps for ordinary movement, camera behavior near walls, objective changes, how much control the player retains during choices, failure, restart and what carries forward. Keep observations separate from proposed original mechanics.

### How the reference informs the plan

Target the high-level presentation visible in the screenshots, with an angled overhead camera, readable character silhouettes, layered environment detail, clear objectives and polished menus. The character comparison images favor stylized proportions and costume detail. Revise the earlier recommendation to pursue photorealistic character rendering. Prioritize a cohesive, detailed stylized treatment that works at gameplay distance. The current procedural figures are preliminary studies.

Build an original Mississippi crime story around these presentation principles. Whether our game uses automatic or manual aiming, upgrade cards, a minimap, enemy waves or timed exits requires explicit design decisions. The screenshots alone do not settle those choices. Do not interpret planning examples about leads or dialogue as a decision to make investigation the dominant activity.

## 3. What the player does

**Approved structure — hybrid open-world exploration with police assignments, personal activities and persistent consequences.** The player may explore between assignments. The police station is a recurring hub. Mandatory clocked shifts, compulsory returns and extraction are undecided. A player chooses a lead, travels to a place, learns something, makes a decision and sees the result on a later visit. The central tension is whether to honor a public responsibility or pursue a private interest.

| Structure | How a session ends | Design tradeoff |
| --- | --- | --- |
| **Hybrid — approved** | Explore freely, pursue assignments and personal activities, retain consequences | Define optional versus mandatory tasks and how time advances. |
| Shift | Resolve or defer a lead, then close the shift | Clear stopping point and recurring station visits. Needs a reason to return. |
| Continuous town | Continue exploring as events change | More freedom. Requires rules for unresolved events and time passing. |
| Separate outings | Reach a designated endpoint after an objective | Strong time pressure. Decide whether repeated departures fit a familiar hometown. |

**Example for a paper walkthrough.** A store owner asks about a missing warehouse worker. A colleague wants the matter closed. The player can record the concern, follow up with the family or defer it. If the player defers, the owner remembers and the family can approach the station on the next visit. This example tests continuity without committing to a plot.

## 4. Town, travel and police station

Use the [Town 1 plan](../world/locations/bayou-main-street/bayou-main-street.md) for building counts and district spacing. One proposed journey runs from the station through the storefronts, past the drainage canal and into the old neighborhood. Warehouse Row is a separate destination across the tracks. The [swamp road](../world/locations/swamp-crossing/swamp-crossing.md) leads toward [Town 2](../world/locations/town-at-the-water/town-at-the-water.md).

- **Station as a hub.** A public desk introduces residents, a briefing room presents open leads, and a records room lets the player revisit decisions. A shift summary shows who was affected. Station ownership, staffing, interiors and compulsory visits are undecided.
- **Building access.** Classify addresses as exterior scenery, doorstep interaction or enterable interior. Give each a readable cue. The town count includes all three types.
- **Travel.** Start route discussions on foot. Decide on driving after comparing travel time, meaningful stops and the distance between districts. If a road closes, show the reason and an alternative or a way to defer the trip.
- **Time and weather.** Start with authored daylight and night conditions. Decide separately whether clocks, flooding or weather affect access. Menu artwork does not establish a simulation.

## 5. Player, camera and interaction

| System | Proposed behavior | Check before approval |
| --- | --- | --- |
| Character | One active viewpoint per scene. Preserve the world when a viewpoint changes. | Which officer is the protagonist? Does the other have an independent story? |
| Movement | Walk, run, crouch, turn and interact. Explore strafing, backward movement, shallow water and fatigue later. | Separate preview animations from playable controls. Decide free movement versus directed movement. |
| Camera | Follow from above at an angle. Fade an obstructing roof and restore it on exit. | Can players read doors, signs and gestures through trees, rain and darkness? |
| PC input | Candidate controls are WASD, Shift to run, E to interact, Tab for the journal and Esc to pause. | Remapping, controller support, hold/toggle options and camera rotation remain open. |
| Interaction | Highlight one nearby person or object. Show a named action and allow cycling if targets overlap. | Canceling must preserve progress. Explain unavailable actions. |
| Inventory | Separate story clues, personal equipment and money. Record source and status of unique items. | A full inventory must never strand a required clue. |
| Conflict | Consider dialogue, withdrawal and consequences for injury or unresolved encounters. | Decide the role of action, health, recovery and failure before assigning values. |

## 6. Events, residents and consequences

A lead moves from **available → accepted → active → resolved or deferred → follow-up**. Optional leads can be declined. Show the player when an opportunity will expire. A required lead needs a recovery path if a resident leaves or an area becomes unavailable.

| Fictional activity | Player-facing question | Persistent outcome to discuss |
| --- | --- | --- |
| Public call | Whose account does the officer record? | A changed report and a resident’s response |
| Drug sale or run | Accept, refuse or abandon an illicit obligation? | Money, debt or a changed relationship |
| Theft or vehicle break-in | Take a private benefit or walk away? | Lost trust or a later dispute |
| Stash-house story event | Which account of the event becomes part of the story? | Conflicting testimony and a later conversation |
| Optional favor | Give up time on the main lead to help someone? | A new contact or a missed appointment |

Track what an individual actually knows, how they learned it and whether they trust the player. Keep public standing, pressure from colleagues and private obligations distinct. Start with named story flags. Add numeric meters only if players need them to predict consequences. A resident can refuse conversation without permanently blocking the main story.

## 7. Progress, failure and saving

- **Progress.** Start with new contacts, changed conversations and locations that evolve. Decide later whether experience points, perks or an economy add useful choices.
- **Outcome.** Distinguish completing a task from earning trust. A resolved lead can still damage a relationship. A missed lead can generate a follow-up instead of a forced restart.
- **Failure.** Decide which events end a shift. For a recoverable interruption, restore the last checkpoint. Preserve committed story outcomes and prevent duplicate rewards.
- **Saves.** Proposed snapshot includes viewpoint, location, shift, lead states, choices, resident knowledge, inventory and completed rewards. Store display, audio and accessibility preferences separately. Define manual saves, autosaves and retry policy before production.

## 8. Interface and feedback

Keep the active objective, optional request and immediate interaction visually distinct. Show a local landmark in directions even if a minimap is enabled. The journal separates confirmed facts from rumors. At the end of a shift, show the decision, visible result and unresolved leads. Provide text alternatives for sound cues, scalable text, reduced motion and non-color status indicators.

## 9. Planning checks and decision order

Before building, walk through these on paper for each candidate session structure.

1. From the station, choose a lead and identify the destination without a map marker.
2. Decline an optional request. Confirm the main activity still has a clear next step.
3. Return after a decision. Name the resident who reacts and the fact that changed.
4. Interrupt the scene, resume it and account for each clue and reward exactly once.
5. Close a shift away from the station. Decide whether the player must travel back, may close remotely or can continue exploring.

The hybrid structure is settled. Next define the station’s role, playable viewpoints, travel, conflict and progression. Only after those decisions should we scope a playable area, choose a technical approach and define measurable playtest targets.
