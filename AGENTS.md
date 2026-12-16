# Instructions for coding agents

Before planning or changing the project, read [docs/PROJECT_CONTEXT.md](./docs/PROJECT_CONTEXT.md). It distinguishes current direction from older proposals and lists unresolved decisions.

## Project constraints

- The game must have its own original story, characters, locations, and identity. Use other games only as high-level visual or development-process references; do not copy their story, characters, art, branding, assets, or code.
- The engine, release platform, world size, and core gameplay are not finalized. Do not select or scaffold an engine, assume mobile or PC delivery, or treat the older 5 km x 5 km Unreal road plan as approved. Ask before making choices that lock these down.
- Treat the road-network documents as concept references. Town names, town locations, road measurements, and proposed C++ systems are not confirmed requirements.
- Favor small, playable increments with repeatable testing and iteration once a technology direction is chosen. Do not claim that reference-game metrics are targets for this project.
- Check third-party asset licenses and engine compatibility before importing, committing, or distributing asset-pack content.
- Keep personal conversation captures, original archives, and large recordings under `local-only/`; do not add them to Git without explicit user direction.

## Source of truth

`docs/PROJECT_CONTEXT.md` is the current project brief. When it conflicts with older road-planning material, follow the project brief and preserve the older material as a historical proposal. If new user decisions change the brief, update it and the README.
