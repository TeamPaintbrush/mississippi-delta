# Mississippi Delta — project context

Swamp Crossing is a playable exterior study south of Gin Road. Its 160 lots across 20 blocks expand the earlier proposed scale. Bayou Point is its waterfront district. The expansion shares the current town scene and adds no mission stages or interiors.

The 100-building Bayou study now connects east to ten exterior buildings across a levee crossing. Cypress Landing is a working name for this first block. Press M to see the current area.

See [open tasks and the owner’s model preference](../opentask.md) before milestone reviews.

**Status:** Pre-production. PC comes first. The standalone character viewer is the first art prototype. The Chapter One block now connects on foot to a 100-building town study based on the swamp map. The additional 92 buildings are exteriors. Its input and movement rules are separated for later mobile adapters; mobile remains untested. The Last Delivery is the first playable mission prototype. Its [optional pursuit](story/chapter-01-the-last-delivery/plan.md#the-alley-chase) saves between five combat arenas while Main Street stays paused. The Missing Tow Truck supports damage, manual return and dispatch recovery. Full town streaming and the separate four-wave boss milestone remain open.

This brief consolidates the material available in the supplied project documents and conversation screenshots. It separates the user's direction from ideas and technical assumptions in older road-planning notes.

The district driving prototype has six road blocks and twelve intersections. It opens separately from the walkable town. A pursuit or moving traffic stop hands off to the Main Street curb. Personal booking supports two occupants and records each filed arrest. The officer's five balances now span gameplay modes. Physical cargo, combat loadouts and case checkpoints retain their own data.

## Current direction

- The playable game is moving onto the Delta Row level (`viewer/road-template/`) one piece at a time, starting with the Swamp Crossing Gas station. Chapter One moves last, and the original game stays playable until then. This does not settle the engine or final world size.
- Finish the [Chapter One remaining-work checklist](../opentask.md#current-focus--finish-chapter-one) before expanding the broader PC roadmap. The Picture House warrant, patrol economy and paired animation pass have playable first versions. The other calls still have their own outcomes.

- Create an original game set in the Mississippi Delta, drawing on swamps, bayous, levees, farmland, rural roads, bridges, flooding, and small communities.
- The desired presentation is an angled, top-down 3D game with expressive character animation, detailed environments, atmospheric lighting and effects, responsive and readable action, and polished interfaces.
- The user referenced Matt Wolfe's *Deadfall* for its look, animation, polish, and iterative development approach. Build an original story, characters, places, and identity; do not reproduce the reference game's protected content.
- Develop through small playable versions, repeated playtesting, and improvements to presentation and balance. The [game mechanics draft](mechanics/game-mechanics-system.md) collects open design questions. The reference notes describe an extraction objective and optional missions, and the user has selected a hybrid structure combining open-world exploration, police assignments, personal activities and persistent consequences. Detailed controls and progression remain open.
- **Decision (2026-12-16): Synty packs are reference only.** The Synty packs the user owns (including the Police Station pack) are used only to study how things are built (kit structure, scale, proportions, interior layout). They are not imported, modified, or shipped, and nothing from them goes into the repo. All game art is built from scratch. See [Synty asset notes](syntystore-assets.md).
- **Decision (2026-12-20): [art direction for the whole game](../references/deadfall/art-direction.md).** *Shadow Tactics* is the base for colors, readability and UI, *No Rest for the Wicked* for weather and atmosphere, and *Hades II* only for combat impact such as hit flashes and rim light. This replaces the *Deadfall* look target below.
- **Earlier look target (replaced 2026-12-20): the *Deadfall* look** (gritty, hand-textured, dramatic lighting, layered environments), not the clean low-poly Synty look. Deadfall remains a high-level look reference only. The setting is a Mississippi swamp police drama, so references must match that tone: grounded, rural Southern law enforcement, not sci-fi. (An early generated weapon came out sci-fi and was corrected.)

Use the [asset overview](asset-reference-guide.md) and [detailed reference guides](reference/README.md) for visual work. The county sheriff’s office and municipal department have separate identities. County and town names remain open.

## Story direction

**Chapter One PC implementation.** Both officers can finish The Last Delivery at Reception, then continue the same shift. The notebook distinguishes the official report from evidence custody and tracks two side stories, four call types and three events independently. A unit handoff resolves a call without giving the officer its evidence. See the [chapter plan](story/chapter-01-the-last-delivery/plan.md) for the scope of the current block.

**Chapter One planning.** The user selected The Last Delivery as the first full story mission and wants multiple missions to advance in parts at the player’s pace. Completed parts reveal another lead or location and remain recorded while the player pursues other missions or calls. See the [Chapter One plan](story/chapter-01-the-last-delivery/plan.md) and [side storyline reference](story/side-storylines.md). Combat, arrests, clues, recurring people and dispatch form the proposed mix. The complete [Chapter One design package](story/chapter-01-the-last-delivery/plan.md) now defines five main parts, two optional five-part stories, four dispatch types, three world events, environmental details, decision outcomes and the image catalogue for the three menus. New story content is a production draft for review. The combined chapter remains in development.

**Decision (2026-12-16):** the [main storyline](story/overall-storyline.md) is drug running through the Delta up to Memphis, with bribed officers escorting loads for a "cartel" buyer who is secretly a federal agent. Its chapters and characters are a draft. The player never reaches Memphis: [the finale](story/finale.md) ends in arrest and a mugshot.

**Decision (2026-12-16):** different cops can have their own stories. The Last Delivery is kept. A new character, [Judah Jenkins](story/characters/judah-jenkins.md), is a Black detective and undercover officer working both sides: night runs for a crime boss nobody knows, and setting up gangs that get in his way. The plot, missions and endings in that document are a draft, not approved.

## Investigation menus

The user chose all three investigation interface concepts. The Station Case Board shows available missions. The Detective Notebook holds current and past missions. The [menu plan](mechanics/investigation-menus.md) proposes the Field Command Board for live dispatch calls, incident locations and response status. All three are accessible through the shared pause menu and use the same mission progress. Play and Explore Town share per-officer progress for the main story, both side stories, four dispatch types and three world events. These are first playable versions on one block. Moss Motor includes visible Eli, urgent aid and a short westbound escort. Field Command provides selectable objective pins, and the notebook links discovered evidence. The standalone combat demo keeps separate progression.

## Town 1 direction

Carry the Mississippi swamp setting into future locations. Favor residential streets, with flood-damaged and abandoned houses among occupied homes. Show hard living through makeshift repairs, patched roofs, and rising water. Use specific stories of theft, break-ins and illegal activity to distinguish troubled areas. Preserve everyday life alongside them.

[Bayou Main Street](world/locations/bayou-main-street/bayou-main-street.md) is a medium town with 75–120 buildings including a police station. It combines working businesses, older neighborhoods and forgotten areas with space between them. Include specific criminal hangouts, drug houses and warehouses. The town name, exact layout, distances and story connections remain open.

## Character and menu direction

The viewer includes the deputy and investigator as stylized models sharing a motion library. A joint portrait appears during the transition from the menu. Each character has a separate screen with independent viewing controls. The viewer previews cosmetic loadouts and synchronized sound, with an overhead camera for checking silhouettes. Main Street uses either lead and carries over the selected vest, pouch and flashlight color. The developer roster has 46 adult studies. The 30 original roles include four independent suspects. Four additional fictional crews each have one boss and three specialists. Explore town rotates four-person crews at the Picture House. Six patrol vehicles share the one-block driving controls. Gang territories and hideouts are deferred in the [backlog](Development/improvements.md). The sheriff’s office, general store and diner are enterable. T opens scripted conversations. E interacts with doors, counters and clues. The browser viewer and Blender files are tools for reviewing the characters. The game engine remains open. The PC prototype menu includes Play, Characters, Settings, Credits and Quit. Play starts the missing-driver case. Explore town includes The Porch Light, a separate optional neighborhood report. The evening prototype includes scheduled diner guests and a courier visiting both shops. Use the supplied golden-hour and rainy-night studies as visual direction.

## Swamp Run

Explore Town has a standalone deputy test for packing, carrying, dropping, recovering and stowing a gym bag. The cruiser follows the selected route with player throttle and braking. Main Street ends in a patrol search. Reaching the swamp landing deposits the cargo at a safe house. Either route can be intercepted by its crew at high suspicion. T reassures the mechanic, J opens the persistent case file and F recovers a photo at the locker. Law and the two crew scores cool during play. Filed items persist until recovered. A foot search takes loose loot and preserves stowed cargo. The deputy’s trunk, two-slot station locker, safe house and stop and loss counts persist locally. The fixed Cash and Product load, capacities, outcomes and road are test data. No campaign or Combat save changes.

## Combat progression

The [adaptive score](mechanics/adaptive-music.md) responds to current combat, threats, calls, vehicle pursuit, officer condition and mission state. Music Studio is developer-only. The current 12 cue sketches and four gang motifs use original procedural synthesis. Recordings of musical instruments are a future production step.

The shared PC objective reminder uses Tab during gameplay. Dynamic guidance appears on a new step and fades within five seconds. Main Street, combat and district driving share the saved HUD setting. Crucial controls and safety warnings remain separate from the fading objective.

Chapter One uses recorded gunfire. Reserve explosive hazards for later missions. The first trial is one marked fuel drum in the standalone Hard Angles encounter. Vehicles normally sustain damage without detonating. Future vehicle fires and larger incidents should depend on the scene and damage state. [Audio sources and license](../viewer/combat/sounds/README.md).

Introduce advanced shooting skills gradually in later missions. The current PC combat prototype tests this pacing through two follow-up encounters on the same block. All encounters include finite ammunition, stance-dependent aim, draw and holster controls and a weapon light. Broken Freight adds reactive cover and a second pistol after Last Light. Hard Angles adds ricochets and the third pistol after Broken Freight. The crew uses cover, shares sightings and investigates gunfire. Follow-up encounters introduce flanking, surrender and flight. Only Hard Angles allows an enemy reinforcement. All three encounters support surrender orders, detention, handcuffing, dropped-weapon recovery and calling the other lead for assistance. Both leads can treat injuries and stabilize downed suspects with limited first-aid kits. The field pouch holds an extra starting kit. Each officer’s first clears, weapon progression, surplus supplies, arrest and stabilization totals and weapon evidence persist locally with export and import. Press I to inspect Gear and Evidence. Cash, Product and Fuel remain planned. Combat stays separate from the opening investigation and free roam. Campaign placement remains open.

## Civilian behavior

Main Street now runs a 24-hour clock across street and diner shifts, weather, traffic and lighting. The first independent emergency is a west-lot break-in. The witness calls for help, a unit responds and proximity or siren use can change the statement. See the [living world checklist](../opentask.md#npc-intelligence-and-living-world). The named characters and timings are prototype choices.

Combat supports five independent bystanders, warnings between neighbors, Z to clear the street, cover seeking, witness calls and a return to routines. Gunfire reports shorten backup arrival within the encounter. Direct fire is held for civilians and unidentified people. The wheelman starts disguised in Broken Freight and hidden in Hard Angles. Explore Town residents react to nearby activity and briefly remember incidents, sirens and thunder in conversation. These reactions do not change campaign saves.

## Direct screenshot review

The [Deadfall folder](../references/deadfall) was added on GitHub and its 11 screenshots reviewed. They establish an angled overhead action presentation, layered environments, upgrade and objective interfaces, and detailed stylized characters. Use that as a gameplay and action-presentation reference. The look now follows the [art direction](../references/deadfall/art-direction.md). Screenshots do not establish animation timing or control feel. The earlier suggestion to prioritize photorealistic models was not a user decision.

## Reference-footage observations

The supplied conversation describes a short segment of a gameplay reference (9:20–11:30) showing:

- An angled, top-down 3D camera, enemy groups, bosses, pickups, and a minimap.
- Weapon and ability level-up choices, a visible character improvement, and optional missions beside an extraction goal.
- An on-screen automated-playtest report whose extraction count changed from 0/104 to 20/104 after a rebalance.

These are observations about the reference, not confirmed feature requirements or performance targets for Mississippi Delta. The user's explicit direction was to use the game's look and animations as inspiration while creating a new storyline.

## Older planning material

The supplied road documents propose a rural open world with five communities, a road hierarchy, waterways, levees, and a 5 km x 5 km map. They were written around an Unreal Engine 5 road-first workflow. These are useful environment concepts, but the latest conversation leaves the engine, final map size and detailed gameplay mechanics undecided.

Five-town roles (industrial, farming, central hub, riverside, and abandoned community), map coordinates, road dimensions, and proposed C++ classes are drafts only. Do not build around them until the user approves them. The older `State of Decay 2` reference is also a broad design comparison, not approval of zombies or survival mechanics.

## Open decisions

Resolve these with the user before choosing architecture or building systems that depend on them:

1. Mobile comes after PC. Keep input and movement logic portable, then validate touch and device performance separately.
2. Engine and rendering/runtime approach.
3. Detailed activities within the approved hybrid structure, including whether extraction or clocked shifts belong in the game.
4. Evaluate the approved single-block movement and atmosphere study before expanding the playable scope. Review the [Last Light](../README.md#last-light--playable-combat) PC action shooter prototype for aiming, movement and readability before integrating combat into missions. Final controls remain open.
5. Final map size, town count and placement, and which road concepts to keep.
6. Which owned or licensed assets are available and suitable.

## Working principles

- Keep the story and game identity original.
- Treat the game footage as a visual and process reference, not a specification.
- Start with a small playable slice after the technology and core loop are chosen; test it and iterate before expanding.
- Label proposals, observations, and verified project behavior separately.
- Verify asset-pack claims in the actual purchased files; old notes about versions, spline behavior, terrain conformity, or compatibility are unverified.

## Source limitations

The screenshots show three shared-chat links whose message contents were not available in the supplied material. The screenshots also do not include a complete transcript of the reference video's narration. Do not infer missing story, technical setup, engine choice, or decisions from those links. Ask the user for the missing notes if they become necessary.
