# Changelog

All notable changes to Mississippi Delta. Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Dates are `YYYY-MM-DD`. See [the guide](GENERIC_CHANGELOG-GUIDE.md).

## [Unreleased]

### Added
- Controller support in the town, Combat, Swamp Run and menus, and a controls page at `docs/mechanics/controls.html`.
- Bayou Point (T4 on the Delta Loop) as an extra area of Swamp Crossing, written up in `bayou-point.md`, and a `scripts/git-sync.sh` helper that commits, pulls and pushes.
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
