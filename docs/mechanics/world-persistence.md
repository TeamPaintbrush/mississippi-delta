# World persistence and despawning

Part of the [game mechanics](README.md).

**Status:** Proposal. Numbers are first guesses to test, not targets. The engine is not chosen, so these are rules to build in the existing PC browser prototype and keep separate from rendering. Background research: [how other games handle despawning](inspiration/despawning-research.md).

## The idea

The world can be big on the map, but the game only works on what is near the player. Everything far away is stored as saved data, not as live objects. That keeps the cost per frame about the same whether the map is small or large.

## The rings around the player

Four rings, nearest first. Radii are proposals.

| Ring | What it holds | Proposed radius |
|---|---|---|
| **Seen** | What is drawn. Anything outside the camera view is skipped (culling). The angled overhead camera keeps this small | The screen, plus a short margin |
| **Active** | People and cars that move, think and shoot. Capped | About 60 to 80 m |
| **Loaded** | Buildings, roads, props and trees for this area, ready before they are seen | About 150 to 250 m, or the current zone and its neighbors |
| **Saved** | Everything else: gang positions, mission and case state, loot, the player's car | Whole world, as data only |

- Moving toward the edge of the loaded ring loads the next chunk ahead of the player, out of sight.
- Moving away unloads chunks behind the player.
- Culling is not despawning. Culling only skips drawing. Despawning deletes the object.
- A despawn must never happen in view. Remove things behind the player or just out of sight.

## Three tiers of persistence

| Tier | What | Rule |
|---|---|---|
| **1. Disappears at once** | Passing civilians, ambient traffic, random props | Spawned in the active ring and deleted as soon as they leave it |
| **2. Stays for a while** | The car the player drove, dropped bags, bodies, a witness at a scene, shell casings | Kept until the mission ends or a timeout, then cleaned up when out of sight |
| **3. Permanent** | The player's cruiser, station, safe houses, named people, evidence tied to a case, saved loot | Never deleted. State is saved when the zone unloads and restored when it loads |

## Rules that follow from our design

- **The trunk is a save place.** [Saved loot](resources-and-loot.md) in the trunk survives only if the player's cruiser is tier 3, or its contents are stored as data. Without that rule loot would disappear with the car.
- **Never delete a scene.** Civilians in a gunfight, a witness countdown or a case stay until it is resolved. Only unrelated bystanders are tier 1.
- **Named characters never despawn.** The five bosses and their crews are tier 3. When far away they exist only as data (where they are, what they are doing, who they trust). Their models appear when the player gets near.
- **Loot and evidence are marked.** Anything the player could come back for is kept "until this case ends", not removed on a timer.
- **Dying or being caught.** The [rules for restarting or losing loot](case-file-recovery-and-death.md) apply to tier 2 and 3 objects. Unsaved loot is lost, saved loot stays.
- **Abandoned cars.** A car the player leaves is tier 2. After the timeout it is removed out of sight, unless the player marked it as a stash or it holds evidence.

## Caps to test

| What | Proposed cap |
|---|---|
| Pedestrians in the active ring | About 20 |
| Ambient cars | About 6 |
| Armed hostile people at once | About 10 to 12 |
| Cars the player has left around | 3, with the oldest removed first |
| Dropped bags and bodies in one area | About 10 |

Test on a low-end laptop first. Change the numbers until the frame rate stays steady in a gunfight in a crowded street.

## Open questions

- How far away do far gang members still "move" as data, or do they only update when the zone is loaded?
- Do loaded chunks keep building interiors, or only load an interior when the player enters?
- Should one distant landmark, such as the water tower, always be drawn as a silhouette?
