# Developer cast review

Choose **Music Studio** in the top navigation to open the [adaptive score desk](music-studio.md). It is also available directly as `music.html` in the developer ZIP.

[Download the development build](https://github.com/TeamPaintbrush/mississippi-delta/raw/main/viewer/developer/Developer-Cast.zip). Extract all files into one folder. Open **Deputy.html** in Chrome or Edge and choose **Developer Tools** below Characters. Use **Main menu** to return from the cast viewer.

Run `npm --prefix viewer run dev` from the repository root and select **Developer Tools** on the local main menu. The character and lineup pages support direct links such as `/developer/#character/medic` and `/developer/#lineup/biker`.

Select a role in the sidebar. **Character** shows one model. **Lineup** shows that role's group at a shared scale. Click a label beneath a model to inspect it. Front and side lineups show a meter chart. Overhead uses the Main Street viewing angle. Rotate, zoom, change lighting, and preview twelve movements including eating and compliance. Pause and restart apply to the whole lineup.

## Suspects

Open `/developer/#character/dealer` on the local server. Choose **Suspects** for the four independent suspects and sixteen gang members. The **Crime bosses** filter compares all four leaders. Select a label to see a character, then **Lineup** to review the crew. Use **Inspect** to orbit the assigned weapon and **Return to cast** to resume.

| Crew | Boss | Other members | Shared style |
|---|---|---|---|
| Levee Kings | Otis Vale | June Pike, Mack Bell, Kit Crane | Oxide red, leather, one brass stripe |
| Black Bayou Reapers | Vera Holt | Sol Dean, Della Rusk, Clay Winn | River blue, canvas, two silver stripes |
| Gator Boys | Russ Cade | Mina Weeks, Finn Lowe, Ada Flint | Moss green, field gear, three pale stripes |
| Piney Woods Outlaws | Inez Byrd | Wes Fry, May Vick, Len Cross | Burnt orange, denim, four gold stripes |

Awareness sets the distance at which a dispatch subject turns to face the officer. Speed and influence are design ratings for review. Each gang has four different loadouts. The gun inspector shows six original, nonfunctional display meshes across the roster. Handguns sit on the belt and long guns ride on a sling. These previews do not add combat to town.

These adult NPCs are development studies. They share the two base rigs and a common motion library. Facial proportions, folds and fabric wear vary. Clothing, proportions, colors and accessories vary by role. The location notes are suggestions. The 46 roles have suggested locations, temperaments and three routine previews. The town uses a subset in scripted slots. The routine selector previews gestures without moving residents along their town paths.

## Vehicles and police equipment

**Vehicles & props** shows the six selectable patrol units, four crew vehicles, an inspection-only motorcycle and helicopter, two traffic vehicles and a bench. Rotate to compare roof markings, door liveries and light placement. The helicopter rotors pause when the browser requests reduced motion.

**Police equipment** includes a portable radio, shield, trauma bag, cuffs, flashlight, baton, body camera, spray, vest and pouch. These are model inspections. The new gear does not add inventory or use actions.

The workspace selector also opens vehicle and prop inspection, the office floor plan and rooms, the general store and diner interiors, and storefront weather previews. Street previews use reduced effects. The sidebar shows observed frame rate, draw calls and approximate triangle count.

## Distribution

Run `npm --prefix viewer run build:developer` to rebuild the development menu, town and cast viewer and refresh `viewer/developer/Developer-Cast.zip`. The development build uses a separate dev-dist folder. The standard build strips the developer button.

Run `npm --prefix viewer run build:cast` to make `viewer/cast-dist/Cast.html` and `viewer/cast-dist/music.html`. Open it in a WebGL 2 browser. The build embeds both models, the renderer and its license.

The player menu and town have independent entry points and no links to the developer tool. Publish only the player build outputs or player ZIPs. Keep the source tree, Vite development server and both dev-dist and cast-dist out of game deployments. The GitHub repository is public, so anyone with the source can build the tool.

## Verification

Run `npm --prefix viewer run build` and `npm --prefix viewer run build:developer`. Run `python3 viewer/developer/test.py` with Playwright and Chromium installed. It checks the player outputs and both player archives, then tests the round trip from the development menu to cast review and back on an isolated browser route. Screenshots are written to the ignored cast-dist directory.
