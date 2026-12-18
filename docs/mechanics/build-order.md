# Build order for Codex

Part of the [game mechanics](README.md).

Build in the existing PC browser prototype, one reviewable step at a time. The final engine is still open, so keep rules separate from rendering and add tests like the existing simulation tests.

1. One car, two loot types (Product and Cash), one patrol checkpoint and a swamp road around it.
2. Duffel bag: the gym bag on the deputy with pick up, carry, drop and stow in the trunk.
3. Losing unsaved loot when caught, and saving it at a safe place. Mission restart on death.
4. Suspicion (law and street), then the case file.
5. Civilians who run and hide, then disguised and hidden criminals.
6. One gang boss fight in four waves (see the [comparison](inspiration/comparison-SoD2vsMissDelta.md#plague-hearts-become-gang-bosses)).
7. Cash upgrades and debts, allies, traits, wounds, vehicle damage and calls.
8. A spawn and despawn bubble with caps for pedestrians and cars, loading chunks near the player, and a frame-rate check on a low-end laptop. See [world persistence](world-persistence.md). Do this before the map grows beyond one block.

Ask the user before starting anything this list does not cover.

