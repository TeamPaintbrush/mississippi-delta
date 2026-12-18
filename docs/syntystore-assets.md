# Synty asset packs: what we have and what we can use

Reviewed 2026-12-16. The packs are in `syntystore/` on Ross's PC. That folder is **gitignored on purpose** and must never be committed (see "Rules" below).

This is an inventory plus a suggested fit for the project. Nothing has been opened in an engine, imported into Blender, or tested yet. File counts come from reading the archive file lists only.

## Decision (2026-12-16): reference only

The Synty packs are used **only as reference for how to build things**: how kits are split into modular pieces, scale, proportions, and interior layouts. We do **not** import, modify, trace, or ship their meshes, textures, or animations. All game art is built from scratch.

The look target is the **Deadfall look** (gritty, hand-textured, dramatic lighting, layered environments). The Synty look is clean, faceted low-poly and does not match it. The setting is a Mississippi swamp police drama, so reference material must be grounded rural Southern law enforcement, not sci-fi.

The resulting asset plan is in [asset-reference-guide.md](asset-reference-guide.md).

Because of this, the "Suggested way to use them" section at the bottom is **superseded**. The inventory and compatibility tables are kept as a record of what is owned.

## Rules before using anything

- **Never commit these files to GitHub.** The repo is public. The license summary in the Street Racer pack says: *"You must not share source files of any Assets outside your team"* and *"you cannot share or redistribute the Asset outside your team."* That includes anything exported from them (GLB, FBX, textures, screenshots of the models in the viewer build). Keep derived files out of git, or put them in `local-only/`.
- **Modifying is allowed.** The same summary says you may *"incorporate the Asset into Products under your direct control, and into promotional materials for those Products. You can adapt the Asset for these purposes."*
- **Banned uses:** NFTs, blockchain projects, metaverse content, and "Generative AI Programs." It is not clear whether pasting asset files or images into an AI coding assistant counts. Read the full EULA before feeding asset contents to Claude or Codex. Until then, work from file names and the store pages.
- **Seats:** the license covers a limited number of team seats. Check how many each pack includes before adding collaborators.
- **Unverified:** the only license text found in the folder is `LICENCE.md` inside the Street Racer Unreal zip, and it is a non-binding summary. It points to the full EULA at https://syntystore.com/pages/end-user-licence-agreement, which I have not read. The other packs contain no license file, so confirm they use the same terms.
- Per [AGENTS.md](../AGENTS.md): check licenses and engine compatibility before importing, committing, or distributing asset-pack content.

## What is in the folder

Each pack ships as source files (FBX/OBJ/Maya plus textures), a Unity package, and sometimes an Unreal package. The **source files work in any engine and in Blender**, so they keep the engine decision open. Engine is still undecided, per [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md).

| Pack | Size | What it contains | Fit for Mississippi Delta |
|---|---|---|---|
| **SIMPLE Town** | 36 MB | 176 FBX + 168 OBJ, 39 textures. Houses (15+), shops, garages, cinema, coffee shop, barber, gym, auto repair, apartments, mall, offices, road pieces, fences, trees, bushes, graves, plus bus, ambulance, cop car and other vehicles | **Best fit.** Good for blocking out Town 1 ([Bayou Main Street](world/locations/bayou-main-street/bayou-main-street.md)). Style is a generic modern town, so it needs a Southern reskin (porches, tin roofs, brick storefronts, weathering) |
| **SIMPLE Props / Items / Icons** | 60 MB | ~198 props (ATM, benches, billboards, bus stop, boxes, air conditioners...), ~183 items, ~330 icons | **Strong.** Street dressing, interiors, and item/inventory art |
| **SIMPLE People** | 11 MB | ~22 FBX characters with animations: businessman, doctor, firefighter, hobo, housewife, and more | **Good for background civilians** (NPCs). Not for the deputy or investigator, which are original |
| **SIMPLE Cars** | 15 MB | 44 FBX: family van, forklift, container, and others | **Useful.** Traffic and parked vehicles. Check which models are rural-appropriate (pickups, vans) |
| **ANIMATION Base Locomotion** | 192 MB | 346 animations each for the Polygon and Sidekick rigs, two base character FBX, demo obstacles | **Potentially large value** if we adopt that rig. Our deputy and investigator use their own rig and motion library, so animations would need retargeting. Evaluate against the existing clips before deciding |
| **Apocalypse HUD** | 264 MB | 1,710 PNG sprites: input icons (keyboard and gamepad), weapon, ammo, armor, resource and map icons, HUD frames, FX | **Mixed.** The input-button and map icons are useful as UI placeholders. The apocalypse styling does not match the Delta mood, so restyle or use as layout reference only |
| **POLYGON Generic (modular base)** | 90 MB | ~470 FBX: modular walls, floors, ceilings, doors, pillars, FX | **Good for the police station and other interiors**, where modular pieces can be modified. It sits in the `Casino/` folder |
| **POLYGON Casino** | 777 MB | 905 FBX, 112 PNG textures, Unity and Unreal 5.3 packages | **Niche.** Interior casino. Riverboat casinos are a real Mississippi feature, so a casino location is possible, but nothing in the project calls for one yet |
| **POLYGON Street Racer** | 841 MB | ~950 vehicle part FBX, 30 character FBX, FX pieces, Unity and Unreal 5.3 packages | **Low.** Built for a customizable street-racing game. Pull individual vehicles only if they suit rural traffic |
| **SIMPLE Military** | 45 MB | 181 FBX: soldiers, `SK_Officer`, medics, guard tower, road pieces, weapon animations | **Low.** Theme mismatch. Pick individual props (guard tower, barriers) if needed |
| **SIMPLE Zombies** | 2.9 MB | 2 FBX zombie characters | **Skip.** Zombies and survival mechanics are not approved. See PROJECT_CONTEXT |
| **Police Station** | 38 MB | **25 browser screenshots of the store page. The actual pack is not here.** | **Missing.** The brief mentions this pack as a possible starting point for the police station. Download the real pack from Synty. These screenshots show browser tabs and bookmarks, so never commit them |

## Engine compatibility (verified from file names only)

| Pack family | Unity package | Unreal package |
|---|---|---|
| SIMPLE packs | Unity 2022.3 (Props: 2020.3) | Unreal **4.25**, which is old and would need upgrading to UE5 |
| POLYGON Casino, Street Racer | Unity 2022.3 | Unreal **5.3** |
| Base Locomotion | Unity 2021 | none |
| Apocalypse HUD | Unity 2022.3 | none |
| Zombies | Unity 2022.3 | none |

The current character viewer is browser-based (Three.js). FBX files can be converted to GLB through Blender for it, but see the redistribution rule above: converted files must stay out of the public repo.

## Suggested way to use them (superseded: see Decision above)

1. **Treat Synty as blockout and placeholder art first.** Use SIMPLE Town and Props to prove the Town 1 layout and the single-block PC study before spending time on final art.
2. **Keep the game's identity original.** [AGENTS.md](../AGENTS.md) requires original characters, places and identity. Stock packs used unmodified give a recognizable, generic look. Plan to restyle: Delta color palette, weathering, Southern building details, original signage.
3. **Keep the original characters original.** The deputy and investigator are built from the project's own Blender source (`art/officer.py`). Use Synty people only as background NPCs.
4. **Build police station interiors from the modular POLYGON Generic pieces** once the real Police Station pack is downloaded.
5. **Decide the animation source** (own motion library vs. Base Locomotion) before animating many more characters.

## Open questions for Ross

- Which of these packs include more than one seat, and who else on the team needs access?
- Does the EULA's generative-AI clause allow letting AI coding assistants open the asset files? (Read the EULA.)
- Can the real **Police Station** pack be downloaded and added to `syntystore/`?
- Is a Mississippi riverboat casino wanted as a location? If not, the Casino pack can be ignored.
- Engine choice, since it decides which package type to import.
