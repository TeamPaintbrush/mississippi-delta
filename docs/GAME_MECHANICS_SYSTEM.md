# Mississippi Delta — game mechanics system

**Working design, version 0.4. Prototype and proposals.** This document collects the game rules for discussion. The [project brief](PROJECT_CONTEXT.md) records decisions. The [improvement backlog](Development/improvements.md) tracks presentation and production work. The menu, character previews and single-block PC atmosphere and movement study exist. The first mission and three interiors are implemented for review.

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

Select a unit before entering Main Street. The vehicle is parked across from the station. L cycles lights, lights with siren and off. Reduced motion keeps emergency lights steady. V enters or exits at rest. W and S control travel along Main Street. A and D shift lanes while moving. The car stays parallel to the curb and cannot leave the block. The four gangs and their six visual weapon types are documented in the [developer roster](../viewer/developer/README.md).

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

The [side storyline reference](story/side-storylines.md) records optional quests, relationship and faction missions, world events, environmental storytelling and epilogue content. The user requested these examples be preserved and paused development. The user selected The Last Delivery for Chapter One and wants independent missions that progress in parts, with clues leading to new locations at the player’s pace. The [Chapter One plan](story/chapter-one-the-last-delivery.md) records decision types, a proposed five-part side story, dispatch entry points and journal requirements. The completed design draft includes five main parts, two five-part side stories, four dispatch types, three world events and a [presentation and image plan](story/chapter-one/presentation.md). These are authored production proposals awaiting implementation.

## Criminals and civilians in a gunfight

**PC prototype.** Five bystanders have separate routines, reaction delays, hearing distances and running speeds. Direct sight of gunfire can lead to a witness call. Hearing shots, a nearby impact, a near miss or a neighbor’s warning can trigger flight without making someone an eyewitness. Z directs nearby people to cover and interrupts freezing. They reassess lost cover and check the street after a quiet interval. Completed calls shorten backup response to at most 1.5 seconds.

The wheelman blends in during Broken Freight and begins hidden in Hard Angles. A visible warning precedes the weapon reveal and normal aim warning. The officer automatically holds direct fire when a bystander or unidentified suspect is first in the firing lane. Civilian injuries, misconduct penalties and campaign reporting remain open. Combat calls do not alter the deputy’s Swamp Run case file.

In Explore Town, residents pause their own routines to react to sirens, passing traffic, nearby police activity, sprinting and thunder. T offers a brief follow-up question for recent sirens, storms or incidents.

**Wanted (2026-12-16), prototyped:**

- Criminals can blend in with civilians.
- Some criminals hide, then come out of nowhere shooting.
- Civilians run and hide when shots are fired and a gunfight starts.

**Proposed rules:**

- Build each criminal from a **role** (lookout, rusher, long-range shooter and so on), a **cover** (openly armed, posing as a civilian, or hidden) and a **temper** (fights, runs or surrenders).
- Every disguised or hidden criminal gives a fair warning before firing: a hand kept in a jacket, someone who doesn't run when others do, a curtain moving, a click.
- Civilians go from calm to alarmed, then run, take cover or freeze, and come out again when it has been quiet.
- Shooting a civilian or a suspect who has surrendered has serious consequences.

## Resources: the five bags

**Decided (2026-12-16):** the resources are **Cash, Product, Evidence, Gear and Fuel**. Product, Evidence and Gear each come in many types. The details below are campaign proposals.

**Combat prototype.** Press I to inspect the five categories. Gear tracks issued pistols, ammunition, first aid and equipment. Evidence lists physical weapons by suspect, collector, source and condition. Recovered weapons start clean. Unfiled entries become permanent on the first clear. Cash, Product and Fuel are inactive. Swamp Run tests the physical duffel separately. Campaign transfers remain planned.

### Product

The types differ by how much room they take, what they pay and how much suspicion they bring. Values are relative.

| Type | Trunk room | Pay | Suspicion | What makes it different |
|---|---|---|---|---|
| Weed | Large | Low | Medium | Bulky, and the smell gets noticed at stops |
| Pills | Small | Medium | Low | Easy to hide, and some can pass as a prescription |
| Cocaine | Medium | High | High | What Keaton pays for |
| Meth | Medium | High | Very high | Unstable buyers and violent crews |

More types can be added later.

### Evidence

| Type | Examples | Use |
|---|---|---|
| Physical | Seized product, weapons, marked cash | Arrests, or planting on a rival |
| Paper | Ledgers, receipts, logbooks | Trace the money |
| Recordings | Wires, phone audio, dashcam, bodycam | Prove who said what |
| Pictures | Photos, surveillance stills | Place someone at a scene |
| Testimony | Witnesses, informants | Strong, but people can change their story or vanish |

Each item records who it points at, how it was obtained and whether it is clean or tampered with. Evidence about **you** can be found, destroyed or traded.

### Gear

| Type | Examples |
|---|---|
| Weapons | Service pistol, shotgun, rifle, an unregistered throwaway |
| Ammunition | By weapon |
| Protection | Vests, from light to heavy |
| Tools | Flashlight, radio, cuffs, lockpick, camera, medkit |
| Vehicle parts | Better tires, engine work, hidden compartments |

**Level-ups** are skills (driving, shooting, talking, searching) that improve with use. They are not carried in a bag and cannot be lost in a search.

### Cash, debt and getting caught

**Decided (2026-12-16):**

- Cash is for **upgrades**.
- Our dirty cops are **in debt** to the cartel and to other gangs.
- Those who are owed **may hold evidence** on the officers.
- Getting caught **does not end the game**.

**How it could work (proposed):** every payday forces a choice between upgrading and paying down a debt. Falling behind brings threats, jobs you cannot refuse, or your evidence reaching honest cops. Paying off a debt or taking back the evidence frees you from that gang. The "cartel" is Keaton's cover, so what he holds is a federal case; the player must not be told that.

### Death, roster and base

**Decided (2026-12-16):**

- A cop cannot die for good. Dying **restarts the mission**.
- The player follows **one cop at a time**, not a team.
- There is **no base to build up**, only the station and safe places.

**Proposed:** a restart puts loot, cash and suspicion back to how they were when the mission began. Getting caught is different: the story carries on and unsaved loot is lost.

### Duffel bags

**Wanted (2026-12-16), partially prototyped:** collecting loot plays a duffel bag animation, the cop then visibly carries the bag, and different duffel bags hold different amounts.

**Swamp Run prototype.** The deputy packs a fixed $250 and one Product parcel, zips the gym bag, slings it, walks or runs, drops it, retrieves it and loads it into the cruiser. Variable capacity and other bag sizes remain proposals.

The five "bags" above are the kinds of loot. The duffel is the container that carries them. Sizes and numbers below are proposed starting values for testing.

| Duffel | Holds | On foot | Attention |
|---|---|---|---|
| Gym bag | 4 spaces | Normal speed | Low |
| Police kit bag | 6 spaces | Slightly slower | Low on duty, odd off duty |
| Large duffel | 10 spaces | Slower, less stamina | High |
| Hockey bag | 16 spaces | No sprinting | Very high |

- Bulky loot takes more spaces than small loot.
- Bigger bags are bought with Cash.
- Animations needed: kneel and fill, zip, sling on, walk and run loaded, drop, stow in a trunk.
- The bag looks fuller as it fills. It can be dropped to run, and picked up again if nobody took it.

### Saving the loot

**Decided (2026-12-16):** when a cop is caught, they **lose all loot that has not been saved**. To save it, they take it to the station, their trunk or a safe house.

**Proposed: how safe each place is**

| Place | Safe when you are caught | What can still go wrong |
|---|---|---|
| Carried on you | No | Lost |
| Trunk | Only if you are caught away from the car | A stop or search of the car loses it; the car can be stolen |
| Station locker | Yes | Holds little; an honest cop or audit can find it |
| Safe house | Yes | Gangs can raid it if they follow you there |

What you already saved, your upgrades and your skills stay with you.

### Further rules

**Agreed (2026-12-16), not yet built:**

- Being caught costs something and changes the story: a lost bag, a bigger debt or desk duty.
- Spending more than a cop could earn raises suspicion.
- The screen shows the bags and a warning sign. Details live in a notebook.
- Product types arrive gradually: weed and pills first, cocaine with Keaton, meth later.
- Selling is not the only good path. Turning in evidence has real rewards.
- Consequences are visible in how civilians act and how neighborhoods look.
- Plan for a mature rating. Check store rules before showing drug use, and again for mobile.

**First test (playable in Explore Town → Swamp Run):** one car, two bags (Product and Cash) and one patrol checkpoint, with a swamp road as the other way through.

**Swamp Run storage test.** The road choice locks at the fork. If the load passes the crew lookout, Main Street patrol seizes it or the swamp landing deposits it at the safe house. A foot search at the orange line loses a carried or dropped load and preserves the trunk. A station locker near the start holds two loads for testing. G deposits one bag. Before packing another bag, E at the locker transfers one load directly into an empty trunk.

The deputy’s local save tracks the locker, trunk, safe house, stops and losses. R or a reload restores a stowed load beside the cruiser or starts a new trip with fresh test loot. Storage capacities, automatic delivery and fixed search outcomes are prototype choices. Audits, theft, raids and campaign integration remain open.

## Suspicion and getting caught

**Swamp Run prototype.** Packing the bag starts a six-second witness countdown. T near the mechanic resolves it peacefully. An unresolved sighting becomes a statement when time expires, the bag is stored or patrol intervenes. Law suspicion rises with sightings and stops. Main Street patrol stops increase Levee Kings suspicion. Landing deliveries increase Gator Boys suspicion. The HUD shows the higher crew score.

All three scores range from 0 to 100 and cool by 0.75 per active second outside witness and questioning windows. At 65, dispatch checks plates for three seconds on departure or the relevant crew takes the load at its lookout. Those values are for testing. Combat gunfire, other crews and campaign consequences remain open.

**Wanted (2026-12-16), partially prototyped:**

- Gunfire draws witnesses and reports, and raises suspicion, so a dirty cop has a reason not to shoot.
- Real cops and different gangs are both factors.
- A dirty cop can be caught by the criminals or by honest cops in certain areas.
- These are worked into each story as it is written.

**Proposed rules:**

- Track two kinds of suspicion separately: **the law** (honest cops) and **the street** (each gang).
- Suspicion rises from gunfire, witnesses, being seen in the wrong place and being seen with the wrong people. It falls with time, a believable report or dealing with a witness without violence.
- Being caught by the law leads to questioning, surveillance or arrest. Being caught by a gang leads to a shakedown, a demand or an ambush.
- The game warns the player before either happens: a car that follows, a question from a colleague, a crew that stops talking.

| Area | Who can catch you |
|---|---|
| Around the sheriff's office | Honest cops |
| Bayou Main Street | Both, plus many witnesses |
| Swamp and levee roads | Mostly gangs |
| Rest stops | The Long Haulers |
| County line | Honest cops from another agency |
| Memphis | Both, and federal agents |

## Case file, recovery, allies and pressure

**Swamp Run prototype.** J pauses the run and opens the deputy’s local case file. Witness statements, seizure reports and landing photos persist even when suspicion cools. F by the station locker recovers one photo and reduces Gator Boys suspicion by 16. Older Swamp Run saves keep their cargo and start with a clean file.

**Wanted (2026-12-16).** Details below are proposed starting points.

| System | Rule |
|---|---|
| **Case file** | A file on the cop fills as they slip up (witnesses, recordings, traceable spending, unsecured evidence). Destroying or recovering evidence lowers it. It is separate from the two suspicion tracks: suspicion fades with time, the case file does not. It shapes the takedown. |
| **Wounds and fatigue** | They carry into the next mission until the cop rests at a safe place. A death restart restores the mission's starting condition. |
| **Allies** | Informants, a mechanic and a street doctor help in return for favors. |
| **Traits** | Each cop has one strength and one weakness. |
| **Vehicles** | They take damage, need fuel, have plates that can be recognized and can be given hidden compartments. |
| **Calls and events** | Dispatch calls on duty, the Caller's phone at night. |
| **Day and night** | The two lives overlap: the Caller can phone during a shift, and dispatch can interrupt a run. |
| **Saving** | Autosave at choices and safe places only, so hard choices and lost loot count. |
| **Players** | Single player for now. No co-op. |

Nothing shown to the player may reveal that the buyer is a federal agent, including case file entries and save names.

### Build order for Codex

Build in the existing PC browser prototype, one reviewable step at a time. The final engine is still open, so keep rules separate from rendering and add tests like the existing simulation tests.

1. One car, two loot types (Product and Cash), one patrol checkpoint and a swamp road around it.
2. Duffel bag: the gym bag on the deputy with pick up, carry, drop and stow in the trunk.
3. Losing unsaved loot when caught, and saving it at a safe place. Mission restart on death.
4. Suspicion (law and street), then the case file.
5. Civilians who run and hide, then disguised and hidden criminals.
6. One gang boss fight in four waves (see the [comparison](comparison-SoD2vsMissDelta.md#plague-hearts-become-gang-bosses)).
7. Cash upgrades and debts, allies, traits, wounds, vehicle damage and calls.

Ask the user before starting anything this list does not cover.

## 1. Decisions and boundaries

| Status | Direction |
| --- | --- |
| Confirmed | PC first. Original Mississippi Delta setting. Angled overhead 3D view. Small towns separated by wetlands. Town 1 has 75–120 buildings including a police station. Hybrid structure combining open-world exploration, police assignments, personal activities and persistent consequences. |
| Recorded in the [vision](vision.md) and [future ideas](Development/future-ideas.MD) | A corrupt officer is the main player character. Story activities include drug sales and runs, stealing from criminals, vehicle break-ins and stash-house events. |
| Existing preview | The deputy and investigator have separate screens and share a motion library. Both can explore the prototype and take the case. |
| Open | Detailed central activity, character roles, engine, final map, driving, combat, multiplayer and progression. Later cases are open. |

The hybrid structure is approved. Detailed mechanics below remain proposals unless explicitly identified as a decision or reference observation. No mission, map or engine choice is authorized by this draft.

## 2. Reference review

The [reference notes](REFERENCES.md) point to [9:20–11:30](https://www.youtube.com/watch?v=SNiOGPa752Q&t=560s). The [Deadfall folder](../deadfall/) is now available on GitHub. Eleven screenshots were reviewed after fetching commit 035bea5. They show the reference game in a video player, including an overhead action scene, environment views, main menu, upgrade screens and character comparison renders. These still images establish composition and visual treatment. They do not verify control behavior, animation timing or the complete game plan. The earlier written summary supplies the reported extraction and automated-playtest observations.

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

Use the [Town 1 plan](world/locations/bayou-main-street.md) for building counts and district spacing. One proposed journey runs from the station through the storefronts, past the drainage canal and into the old neighborhood. Warehouse Row is a separate destination across the tracks. The [swamp road](world/locations/swamp-crossing.md) leads toward [Town 2](world/locations/town-at-the-water.md).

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
