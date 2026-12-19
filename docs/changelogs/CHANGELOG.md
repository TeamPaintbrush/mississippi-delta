# Changelog

All notable changes to Mississippi Delta. Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Dates are `YYYY-MM-DD`. See [the guide](GENERIC_CHANGELOG-GUIDE.md).

## [Unreleased]

### Planning
- Reordered the open task summary around Chapter One completion and retained the wider roadmap and deferred music work for later.

### Added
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
- The swamp town map is now marked as the chosen final look for the town.
- Old road-network maps are now assigned to locations as map references and new areas: ghost hamlet (Swamp Crossing), farm grid (Levee Road), floodplain road (Town at the Water), service row (Rest Stops), bluff approach (Memphis) and industrial outskirts (Bayou Main Street). Building totals updated.
- Swamp Crossing now opens with a wooden bridge and causeway over open water, with every building in weathered wood and rust, to match the concept image. All six locations gained a look and feel section.
- Each of the six locations now has its own folder in `docs/world/locations/`. The town, road, swamp-town and Chapter One maps and their build scripts moved to `docs/world/locations/bayou-main-street/maps/`.
- Docs reorganized: game rules split by topic into `docs/mechanics/`, and Chapter One's plan, activities, presentation and catalogue moved into `docs/story/chapter-01-the-last-delivery/`. Old paths `docs/GAME_MECHANICS_SYSTEM.md`, `docs/story/chapter-one*` and `docs/story/investigation-menus.md` no longer exist.
- Cypress Hounds, Switchyard Nine and Cutbank Union are now Gator Boys, Piney Woods Outlaws and Black Bayou Reapers.

### Fixed

### Removed
