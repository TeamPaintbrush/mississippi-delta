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

## Pushing to GitHub

Remote `origin` is `https://github.com/TeamPaintbrush/mississippi-delta.git`. Pushing to GitHub is expected for this project. Push `main` only; never force-push, rewrite history, change repo settings or visibility, or add collaborators.

- **A push from the agent terminal will hang or fail.** Git has no way to show the Git Credential Manager sign-in there, so it stops with `could not read Username for 'https://github.com'`. Test safely with `GIT_TERMINAL_PROMPT=0 git push --dry-run origin main`.
- **Fix:** the user runs `git push origin main` once from a normal VS Code terminal and finishes the browser sign-in as the account that owns `TeamPaintbrush`. The credential is then saved, and later pushes may work from the agent terminal. If they don't, ask the user to push.
- **Fallback:** a fine-grained personal access token (Contents read/write, this repo only), entered at the password prompt. Never write a token to a file, commit, or chat.
- **Verify** after the user pushes: `git fetch origin`, then `git status -sb` must show `main...origin/main` with no "ahead", and `git ls-remote origin main` must match `git rev-parse HEAD`.
- The repo is currently **public**. Ask the user before pushing anything new that contains concept art or planning material they may want private.

## Keeping the project records current

- At the start of a session, pull, then read [memory](docs/memory/memory.md) and [open tasks](opentask.md).
- Tick or add items in `opentask.md` when work is finished or found.
- For any change in behavior or content, add a line under `[Unreleased]` in [the changelog](docs/changelogs/CHANGELOG.md).
- When a tool, library or build profile changes, update [the build](docs/changelogs/THE_BUILD.md).
- When decisions or status change, refresh `docs/memory/memory.md`.
