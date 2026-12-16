# Developer cast review

[Download the standalone developer tool](https://github.com/TeamPaintbrush/mississippi-delta/raw/main/viewer/developer/Developer-Cast.zip). Extract the archive and open Cast.html in Chrome or Edge.

Run `npm --prefix viewer run dev` from the repository root and open `/developer/` on the printed local URL. The character and lineup pages support direct links such as `/developer/#character/medic` and `/developer/#lineup/biker`.

Select a role in the sidebar. **Character** shows one model. **Lineup** shows that role's group at a shared scale. Click a label beneath a model to inspect it. Front and side lineups show a meter chart. Overhead uses the Main Street viewing angle. Rotate, zoom, change lighting, and preview six movements. Pause and restart apply to the whole lineup.

These adult NPCs are development studies. They share the two existing rigs, faces, and motion clips. Clothing, proportions, colors and accessories vary by role. The location notes are suggestions. There is no NPC spawning, behavior or mission integration here.

## Distribution

Run `npm --prefix viewer run build:cast` to make a standalone `viewer/cast-dist/Cast.html`. Open it in a WebGL 2 browser. The build embeds both models, the renderer and its license.

The player menu and town have independent entry points and no links to the developer tool. Publish only the player build outputs or player ZIPs. Keep the source tree, Vite development server and cast-dist out of game deployments. The GitHub repository is public, so anyone with the source can build the tool.

## Verification

Build the menu, town and cast with `npm --prefix viewer run build`, `npm --prefix viewer run build:town`, and `npm --prefix viewer run build:cast`. Run `python3 viewer/developer/test.py` with Playwright and Chromium installed. It checks the player outputs and both player archives, then exercises the offline cast page on an isolated browser route. Screenshots are written to the ignored cast-dist directory.
