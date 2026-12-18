# How games handle despawning

**Standalone research notes.** Not a design document, and not checked against any game's code. Written from the user's research on how large open-world games keep their frame rate steady.

## Why games despawn

- **The camera cone (frustum culling).** The game prioritizes rendering what is inside the camera's field of view, and unloads assets quickly once they fall behind the player.
- **The traffic bubble.** Rather than tracking hundreds of cars across a city, the engine keeps a strict cap on active vehicles near the player. It deletes cars behind the player so it can spawn fresh traffic ahead, just out of sight.
- **Memory and frame rate protection.** Without constant cleanup, abandoned cars, debris and characters would pile up on the streets and cause frame drops or crashes.

## A note on terms

Culling and despawning are different. Culling skips drawing an object that is off-screen, but the object still exists. Despawning deletes it.

## Persistence tiers

Not everything vanishes at the same speed. The engine sorts objects by how the player has interacted with them.

| Tier | Examples | Behavior |
|---|---|---|
| **Standard (instant despawn)** | Random pedestrians and street cars the player has not touched | Deleted the moment they leave view |
| **Semi-persistent** | A vehicle the player entered or stole | Marked on the map and kept for a few in-game hours, even if the player walks away, until a reload, a quit or a cleanup |
| **Permanent** | Vehicles the player owns or officially registers | Protected from despawning, and can be retrieved from an impound lot or a delivery service if left behind |

## Takeaways

- Cap how many characters and vehicles are active at once, and remove the rest quietly.
- Treat objects the player has cared about differently from background ones.
- Anything the player owns should be recoverable.
- The details above (icons, timers, service names) come from the user's notes and were not verified.
