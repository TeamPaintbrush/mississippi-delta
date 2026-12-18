# Open tasks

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

- [x] Connect the first three pause views to the existing story, neighbor request and patrol call.
- [x] Save and resume individual mission parts per officer and allow switching leads across a combined shift.
- [x] Connect the first Moss Motor encounter, five-part Porch Light story, Picture House alarm and Crates in the Road event.
- [x] Add on-screen Eli, aid, escort and a link to The Missing Tow Truck.
- [x] Connect Field Command pins and notebook evidence trails.
- [ ] Add alternate exits and pursuit, plus tow damage and recovery variants.
- [x] Connect first playable versions of the remaining [Chapter One activities](docs/story/chapter-01-the-last-delivery/activities.md), including the other calls and world events.
- [ ] Build [the alley chase](docs/story/chapter-01-the-last-delivery/plan.md#the-alley-chase) from the Moss Motor fight, using the [map](docs/world/locations/bayou-main-street/maps/README.md). Start with the back alley and one ambush.
- [ ] Review every ending, clue reveal, arrest, retry and handoff in the packaged PC game.
