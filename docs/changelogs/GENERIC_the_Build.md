Last updated: 2026-09-30

GENERIC THE BUILD
+++++++++++++++++
A universal pattern for keeping one file, `THE_BUILD.md`, that answers "what is this project built with, and what profiles does it run as right now?" It is the current-state companion to the changelog (what changed), the memory folder (what the project is), and the README (how to orient). Copy the pieces below into a new project to activate it.

+++ WHAT THE BUILD IS +++

`THE_BUILD.md` is a live snapshot of the project's present build. Not history, not plans — only what is true today. It holds two things:

1. **Profiles** — each distinct way the project is built or run (for example: local dev, staging, production, mobile app, admin portal, marketing site). One row per profile.
2. **Tech stack** — the languages, frameworks, services, and tooling the build uses, grouped by layer.

If the changelog says "we added X", the build says "X is now in the stack, used by these profiles."

+++ HOW IT WORKS WITH THE OTHER FILES +++

```
CHANGELOG.md   ──► what changed and when  ──► when the stack or a profile changes, update THE_BUILD.md
README.md      ──► points to THE_BUILD.md
AGENTS.md      ──► carries the instruction to keep it current (tech stack line mirrors it)
memory.md      ──► gets a "Current build" section synced from THE_BUILD.md
```

- Changelog: any `Added` / `Changed` / `Removed` entry that adds, swaps, or drops a framework, service, or profile also means `THE_BUILD.md` needs an edit in the same pass.
- Memory: `docs/memory/memory.md` carries a short "Current build" section (Last synced line included) summarizing `THE_BUILD.md`. `THE_BUILD.md` is the source of truth; if they disagree, `memory.md` is stale.
- README: a pointer only — never duplicate the stack table there.
- `AGENTS.md`: the `**Tech:**` line stays as a one-line summary; `THE_BUILD.md` holds the detail.

+++ WHAT GETS COPIED +++

1. `docs/changelogs/THE_BUILD_TEMPLATE.md` -> copy to the new project's `docs/changelogs/THE_BUILD.md` (or project root if there is no `docs/`).
2. The "The Build" instruction block below -> paste into the new project's `AGENTS.md` (and `CLAUDE.md` / `copilot-instructions.md` if present).
3. The README pointer snippet below -> add to the new project's `README.md`.
4. The memory section below -> add to the new project's `docs/memory/memory.md`, and add `THE_BUILD.md` as the seventh source in its loop (see `docs/memory/GENERIC_MEMORY-GUIDE.md`).
5. The memory note below -> save it in the agent's persistent memory system if one is available.

+++ THE_BUILD_TEMPLATE.md +++

Blank starter with the Profiles, Tech stack, Commands, and Known gaps tables: `docs/changelogs/THE_BUILD_TEMPLATE.md`. Copy it to the new project as `docs/changelogs/THE_BUILD.md` and fill in the placeholders.

+++ AGENTS.md / CLAUDE.md INSTRUCTION BLOCK (paste verbatim) +++

```
## The Build

This project keeps a live build snapshot at `docs/changelogs/THE_BUILD.md` — the current profiles (dev / staging / production / other) and the tech stack.

- Before finishing any task that adds, swaps, upgrades, or removes a framework, library, service, or profile, update `THE_BUILD.md` in the same pass and bump its `Last updated` date.
- It records current state only. Put history in `CHANGELOG.md`, open questions in `open_task.md`, and future ideas in `later_roadmaps.md`.
- Keep the `**Tech:**` line at the top of this file as a one-line summary of `THE_BUILD.md`.
- Update the "Current build" section of `docs/memory/memory.md` when `THE_BUILD.md` materially changes.
```

+++ README.md POINTER SNIPPET (paste verbatim, adapt path if not using docs/) +++

```
## The Build

See [docs/changelogs/THE_BUILD.md](docs/changelogs/THE_BUILD.md) for the current profiles and tech stack. Kept in sync with `CHANGELOG.md` and `docs/memory/memory.md` — see `docs/changelogs/GENERIC_the_Build.md`.
```

+++ MEMORY SECTION (add to memory.md) +++

```
## Current build
<!-- Source: docs/changelogs/THE_BUILD.md — Last synced: YYYY-MM-DD -->

[2–4 lines: active profiles, headline stack, any known gaps. Link to THE_BUILD.md, do not copy its tables.]
```

+++ MEMORY NOTE (save as a project-type memory in agents that support persistent memory) +++

```
This project maintains docs/changelogs/THE_BUILD.md — the current profiles and tech stack. AGENTS.md instructs the agent to update it in the same pass as any change that adds, swaps, or removes a stack item or profile, and to refresh the "Current build" section of memory.md. Keep doing this even in sessions that don't re-read AGENTS.md.
```

+++ RULES +++

- Current state only. Never log history here; if something is retired, change its status to `Retired` for one release, then delete the row (the changelog keeps the record).
- One row per profile, one row per stack layer. If a layer has no choice yet, write `Not decided` rather than leaving it blank.
- Versions are optional for stable things, required for anything that has bitten the project before (framework majors, runtime versions).
- No secrets, keys, or real hostnames that identify an owner. Reference the env file name, never its contents.
- If the project has no `docs/` folder, put the file at the root as `THE_BUILD.md` and adjust paths in the blocks above.

+++ NOTES +++

- This guide stays generic — no project names, no business names.
- This repo (the GENERIC library itself) is a reference library, not a deployed product, so its own `THE_BUILD.md` would be nearly empty (Markdown docs, no runtime stack). It carries this guide and `THE_BUILD_TEMPLATE.md` only; a live `THE_BUILD.md` belongs in each project that copies the pattern.
