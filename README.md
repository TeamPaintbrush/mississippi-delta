# Mississippi Delta

For Swamp Crossing, head east on Main Street to Gin Road and turn south. Follow Gin Road across the bayou and keep going past the last houses to the long plank bridge. Press M on the causeway or in town. The southern map study adds 160 exterior lots, including Bayou Point. [Location notes](docs/world/locations/swamp-crossing/swamp-crossing.md)

In Play or Explore Town, follow Main Street east past the Motor Inn and cross Levee Road to Cypress Landing. Press M for the local map. This first block is an exterior study.

See [open tasks and model reminder](opentask.md) for development milestones.

Mississippi Delta is an original game concept set in the swamps, bayous, farmland, levees, and rural backroads of Mississippi. The project aims for an angled top-down 3D presentation with expressive animation, atmospheric environments, readable action, and a development process built around playable iterations and testing.

The look follows the [art direction](references/deadfall/art-direction.md). Matt Wolfe's *Deadfall* remains a production reference. The project will create its own story, characters, places, and identity; the reference is not a request to copy its content.

## Status

[Compare the town and wetland updates](art/building-review/README.md) for Swamp Trail, the bayou crossings, the sheriff’s office, Bayou Quick Mart, the single-wides, abandoned shotgun houses, Porch Lane, the Pump House, Delta General and the industrial district. The shared building parts ship with both Play and Explore Town.

[PC roadmap](opentask.md#pc-roadmap) priorities 5–7 are in progress on Main Street.

This repository is in pre-production. The first PC character study is available below. The PC prototype includes a walkable 100-building town study, a cutaway sheriff’s office and a first mission. The game engine, final world size, and core gameplay are still undecided. Older Unreal Engine and five-town road plans are proposals, not commitments.

## Stories

[Side storylines and world storytelling](docs/story/side-storylines.md) records the five narrative layers for future planning. The [Chapter One plan](docs/story/chapter-01-the-last-delivery/plan.md) develops The Last Delivery with missions that progress in parts at the player’s pace. The chapter design package includes the full main case, two side stories, dispatch, world events, decision outcomes and a [board image catalogue](docs/story/chapter-01-the-last-delivery/presentation.md). Press **Escape** in Play or Explore Town to try the first three investigation views. The combined chapter remains in development.

The [main storyline](docs/story/overall-storyline.md) follows drug runs through the Delta to Memphis. Different officers can have their own stories within it. [The Last Delivery](#the-last-delivery) is playable. [Judah Jenkins: Both Sides](docs/story/characters/judah-jenkins.md) is a story draft about a detective working both sides.

[Investigation menu plan](docs/mechanics/investigation-menus.md) assigns available work to the station board, current and past cases to the notebook, and proposes dispatch operations for the field board.

## Swamp Run · gym bag and patrol test

Extract [Deputy.zip](Deputy.zip), open **Deputy.html** and choose **Explore Town → Swamp Run · Gym bag** before entering Main Street. This standalone route uses the deputy. [See the loaded bag](art/gym-bag.jpg) or [preview the detour](art/swamp-run.jpg).

1. Press **G** beside the gym bag to pack $250 and one Product parcel. Move with **WASD** and run with **Shift**. Press **B** to drop the bag and **G** to pick it up again.
2. Walk to the rear bumper. Press **G** to stow the bag, then **V** to enter the cruiser.
3. Choose **A** for Main Street or **D** for the swamp road before the fork. Hold **W** to drive and **S** to brake. Steering follows the chosen road. Patrol searches Main Street. The swamp road leads to the safe house. Check crew suspicion before choosing either route.
4. **Esc** pauses and resumes. **R** starts the next run after a result or restarts an unfinished run. If your trunk is loaded, you resume beside the cruiser.

### Suspicion and the deputy’s case file

- **T** reassures the mechanic near the pickup. You have six seconds after packing. Stowing or depositing the bag ends the conversation window early and files any pending report.
- **J** pauses play and opens the [case file](art/swamp-case-file.jpg). Law tracks patrol attention. Street shows the higher of the two crew scores. The file breaks those scores down by crew.
- At **65 Law**, dispatch holds the cruiser for a three-second plate check. You can select a route during the check. At **65 crew suspicion**, the Levee Kings can take your cargo on Main Street or the Gator Boys on the swamp road. Wait for their score to fall before passing the lookout.
- Suspicion fades during active play. Witness statements, patrol seizure reports and landing photos stay on file across trips. **F** at the station locker recovers one landing photo and lowers Gator Boys suspicion.

### Swamp Run storage

- **Station locker** — Carry the bag left to the [green locker](art/station-locker.jpg) and press **G** to secure it. The locker holds two bags. On a new run, approach it before packing and press **E** to move one stored bag into the empty cruiser.
- **Foot patrol** — Walk right past the cruiser to the orange line. Crossing it forfeits any carried or dropped load. Cargo locked in the trunk stays there.
- **Trunk** — Stowing saves the cargo immediately. A Main Street vehicle search clears the trunk. Reaching the landing automatically moves the load into the [safe house at the landing](art/safe-house.jpg).
- **Local saves** — The storage panel tracks Cash, Product, stops and lost bags across runs. Cargo history is separate from combat loadouts. Completed deliveries and losses also update the officer’s shared duty balances. If the panel says “Session only”, changes last until you leave the page. Each new run offers a fresh test load. The prototype does not save walking or driving position.

## Last Light · playable combat

**Sound** — Chapter One firefights and all three combat encounters use eight [CC0 pistol recordings](viewer/combat/sounds/README.md). Each officer pistol alternates between two takes. Other shooters use mid-distance takes with stereo positioning and distance falloff. The recordings are embedded in the offline build. A synthesized fallback covers startup and unsupported decoders. The older video below has a separate soundtrack.

**Explosion preview** — Clear Last Light and Broken Freight, then select **Hard Angles**. The yellow-banded drum on the left can ignite after a direct hit. Move away when the warning appears. Its blast can break nearby glass, startle civilians and hurt nearby combatants. Solid cover limits damage. Reduced effects suppress the flash, flying metal, ringing and camera shake. The blast sound is synthesized. Ordinary drums and vehicles do not explode.

[Watch the seven-second gameplay clip with sound](https://github.com/TeamPaintbrush/mississippi-delta/raw/main/art/last-light.mp4) · [Download the PC build](https://github.com/TeamPaintbrush/mississippi-delta/raw/main/Deputy.zip)

![The deputy firing across Main Street in the rain](art/last-light.jpg)

Extract **Deputy.zip**, open **Deputy.html** in Chrome or Edge, then choose **Combat → Start encounter**. For a different officer or pistol, visit **Characters → Loadout** first and return to the menu.

Move with **WASD** and aim with the mouse. Click or hold the left button to fire. **Shift** runs, **C** crouches, **R** reloads and **Esc** pauses. The center car and crates block shots. When **AIM** appears, move sideways or duck before the shot. A suspect who sees you crouching can aim low.

Your selected pistol starts drawn. **H** holsters or draws it. Hold fire while holstered to draw and shoot. **F** toggles the weapon light using the warm or cool setting from Loadout. **Q** cycles pistols after the first win. Broken Freight allows two pistols and Hard Angles allows all three.

Each pistol starts with a full magazine and one magazine in reserve. The HUD shows loaded and spare rounds. Walk over an **AMMO** box to replenish the active pistol, then press **R** to reload. Crouching steadies the shot. Running widens the crosshair. Pause between bursts to settle recoil.

Win each encounter and choose **Next** on the results screen to continue on the same block.

| Encounter | Skill introduced |
| --- | --- |
| Last Light | Move, aim, reload and dodge behind solid cover. |
| [Broken Freight](art/surrender.jpg) | Shoot through a barricade one piece at a time. Crates splinter, glass panels shatter and metal drums dent and slide. |
| [Hard Angles](art/hard-angles.jpg) | Watch for orange tracers when glancing shots deflect off metal or masonry. A deflected round can still hit a target. |

The Levee Kings share sightings and search the last place they saw or heard you. Watch for **AIM**, **COVER** and **RELOAD** above each suspect. In Broken Freight and Hard Angles the wheelman can flank you. A wounded crew member or one who loses the boss may surrender or flee. A green label means they have stopped fighting. The results panel counts surrenders and escapes separately.

In Hard Angles, **CALLING** means the boss is trying to bring in one enforcer. Interrupting the call makes the boss start over. Once the last threat is resolved, you can finish arrests and evidence recovery without a countdown.

### Civilians on Main Street

[Watch a silent 6.5-second gameplay capture](https://github.com/TeamPaintbrush/mississippi-delta/raw/main/art/civilian-response.mp4) · A warning, a dash for cover and two witness calls.

Press **Z** to [warn nearby civilians](art/civilian-warning.jpg). People within earshot react immediately, even if they froze when the first shot rang out. A neighbor can pass the warning on. Watch for blue labels above bystanders. Your officer holds fire if a civilian or unidentified person is first in the direct firing lane. Change your angle before shooting again.

- People react to visible gunfire, nearby impacts, passing shots and sounds. They look for shelter, run again if it breaks and check the street before returning to their routines.
- **911** means a witness is calling from safety. A completed call cuts the wait for **B** backup to at most 1.5 seconds. The results screen counts witnesses and people directed to cover. These reports stay in Combat.
- In Broken Freight, watch for **REACHING** above someone blending into the crowd. In Hard Angles, **MOVEMENT** warns that a concealed suspect is emerging. Wait for identification before engaging.
- In Explore Town, residents react to emergency lights, sirens, approaching traffic, a sprinting officer, thunder and nearby police activity. Press **T** near someone who noticed a siren, storm or police activity and choose **What just happened?** while the memory is fresh.

### First aid in Combat

**Hold M** while standing still to [use a first-aid kit](art/first-aid.jpg). Your officer holsters automatically. Treatment takes 1.6 seconds after holstering, restores up to 40 HP and stops bleeding. Movement or a hit interrupts treatment without spending a kit.

- Start with one kit, or two with **Characters → Loadout → Field pouch**. Walk over green **AID** cases to carry up to three.
- At 60 HP or less, a hit starts slow bleeding. At 30 HP or less, sprinting is disabled.
- Once the street is clear, **hold T** next to a downed suspect to spend a kit and stabilize them. **Enter** hands off unfinished work.

### Police controls in Combat

[View an arrest on Main Street](art/arrest.jpg)

| Key | Action |
| --- | --- |
| Z | Warn nearby civilians to take cover. |
| X | Aim at a visible armed suspect and order them to surrender. Try the lookout on the left in Last Light. |
| B | Request the other officer. Backup strengthens commands and collects dropped weapons. |
| Hold E | Stand beside a surrendered suspect. Your officer holsters automatically, detains them and applies cuffs. Stay still until **CUFFED** appears. |
| G | Secure a nearby weapon as evidence. Recovered guns do not refill ammunition. |
| Enter | Once the street is clear, hand off any remaining suspects and evidence to finish. |

The results screen distinguishes arrests, suspects handed off, escapes, suspects down and weapons secured. Completing all custody, weapon recovery and stabilization tasks closes the encounter automatically. Orders appear as text and use an installed English voice when available.

**Reduced flashes and shake** disables camera shake and muzzle lighting. Restart restores the current encounter. Returning to the menu or reloading resumes at the first unfinished encounter, or the last one once all three are clear.

### Officer saves and inventory

Press **I** to pause and open the [officer file](art/combat-inventory.jpg). **Gear** shows ammunition by pistol, first aid and equipment. **Evidence** lists weapons recovered by you or backup. Cash, Product and Fuel are reserved for campaign play.

Each officer has a separate local checkpoint. The first clear of a street files the report automatically and locks in the starting pistol. Choose an issued pistol before later encounters. Spare supplies above the standard issue carry forward. Retry restores your starting inventory. Replays leave your checkpoint unchanged.

Use **Export save** before changing browsers or moving the extracted game. Before starting a fight, **Import save** accepts a file for the same officer with more cleared encounters. If browser storage is unavailable, export before closing the game.

The clip shows a scripted playthrough captured at 16 frames per second with game sounds mixed separately. Last Light runs independently of the case and free roam.

## The Last Delivery

**Press Tab during play** for a five-second reminder of the tracked objective. Use **Esc → Field Command Board** to switch leads. A gold marker pulses at the destination and an arrow points toward it when it is off screen. The reminder leaves play running. Reduced motion keeps the marker still.

Choose **Atmosphere & HUD → Objective HUD** on Main Street. The same setting is available on the combat briefing and district driving screen. It is saved in this browser.

| Mode | When guidance appears |
| --- | --- |
| Dynamic (default) | At the start, when the tracked objective changes and on Tab |
| Always visible | Throughout play. Tab emphasizes the current target. |
| Minimal | On Tab only |
| Cinematic | On Tab only, with fewer control hints and labels |

Interaction prompts, urgent warnings and pursuit countdowns stay available. In combat, the reminder points to known goals such as Eli or the pursuit exit when clear. It never marks undiscovered enemies. Tab navigates menus normally. Shift+Tab can move focus away from the game canvas.

[Objective reminder](art/objective-reminder.jpg) · [First objective](art/delivery.jpg) · [Reception](art/office.jpg) · [Office floor plan](art/office-overview.jpg)

Extract [Deputy.zip](Deputy.zip) and open Deputy.html. Choose **Play** to enter the missing-driver story. Press **E** outside the sheriff’s office, take the call and follow the gold marker. At Moss Motor, read the warning and choose **Help Eli leave safely** to start the confrontation. Aim at an armed suspect and press **X** to order surrender. Press **B** for backup, **Z** to clear the street, hold **E** nearby to cuff, or click to fire. Once clear, press **Enter** to hand off outstanding work. If Eli is hit, approach him and hold **T** until stabilized. No kit is needed for Eli. After handoff, stay within 3.5 meters as he walks to the west edge. When the runner gets away, choose **Stay with Eli**, **Pursue through the alleys**, **Flank via Depot Street** or **Call containment**. The mechanic takes Eli home offscreen.

The pursuit uses five connected encounters. Resolve threats and cross the yellow stripes on the north side, or the south side from Depot Street. **B** brings support. At Warehouse 41, resolve the crew and press **Enter** for handoff. **Esc** lets you break off or return to Main Street. Track The Last Delivery and use **E** at the office or Moss Motor to resume a saved leg. A lost trail still leads to Reception with the envelope. Look in the notebook for the job slip or dock manifest. The first closing decision changes evidence and suspicion.

At Delta General and Magnolia Diner, ask questions in any order. Decide whether to take a signed statement or just copy the receipt. At Moss Motor, choose the front entrance or the service gate, with or without advance backup.

At Reception, review the proposed report, then confirm or go back. **Esc → Detective Notebook** shows the official version alongside your evidence, who holds the originals and what happened afterward. Visit the grocer and the station again for follow-up dialogue. The main story can end before patrol does. Resolve both side stories, all four call types and all three street events for **All chapter assignments resolved**.

### Bayou Motor Inn

Choose **Play** or **Explore Town** and press **M** outdoors. Follow the road to the south gate of the Motor Inn in the eastern outskirts. Approach the gate and select **Lock it down and go in**, then **Lock it down**. The fight moves from the parking lot to the doors and upstairs walkway. Use the parked vehicles and low walls as cover. [Compare the courtyard and fight views](art/inn-review/README.md).

### Chapter One on Main Street

Press **M** on foot for the [town map](docs/world/locations/bayou-main-street/maps/README.md). Of the 61 homes, 48 are green and 13 vacant houses are lavender. Follow Swamp Trail west past the old neighborhood and press **E** at the four [abandoned houses](art/swamp-trail.png). Cross Gin Road bridge and turn east on Porch Lane to see [the residential neighborhood](art/porch-lane.png). The gold dot marks your location. The original eight buildings anchor Chapter One. Walk west from the station to Canal Road, then south over the bayou to the old neighborhood or north across the tracks to Warehouse Row. The 92 new buildings are exterior studies. The cruiser can turn onto side streets. Dispatch calls still use their existing locations. [Field Command](docs/story/chapter-01-the-last-delivery/field-preview.png) plots current objectives against street coordinates. Select a numbered pin and then a lead to track it. A shared pin lists the cases at that location. Open **Detective Notebook → Evidence trail** to inspect discovered links.

- **The Missing Tow Truck** becomes available after escorting Eli. Speak to the mechanic, follow the note at Magnolia Diner, check the yard opposite the theater, secure the approach to Bay 2 and return to Moss Motor to file. A yellow wrecker can take two hits and still run at reduced speed. Three hits require dispatch recovery. Choose dispatch or drive it back with **S** to reverse west, stop beside Moss Motor, press **V**, then **E** to file. **R** requests recovery en route.
- **R** offers one active response at a time. Investigate the Picture House alarm, check a parked sedan, resolve the diner mirror dispute or respond to a robbery outside Delta General. Use **E** at the indicated scene and **R** to file. The theater alarm repeats. The other calls close once per officer. Before accepting one of those three, **Assign a call to another unit** lets Unit 32 handle it permanently for that officer. It counts as covered without granting pay or clues.
- **World events** appear as you approach. Check the west shoulder for an overheating car, the store curb for crates and the diner side lane for a threatened worker after hearing Eli’s message. Press **E** to assist or return later. The lane encounter uses dialogue choices.

**Escape** opens the investigation boards. Choose **Track lead** to change the gold marker. At a location shared by two cases, select the one you want before interacting. The notebook offers a confirmed replay for a completed story. The Picture House call and a tipped handcart near Delta General can interrupt either story. Check Field Command after seeing the cart. Press **E** at the spill to mark it, then **E** again to help or request assistance.

Completed parts, decisions, the selected lead and calls save per officer in this browser. Reopening Main Street starts outside the station unless you were driving the wrecker, which resumes at the yard exit. A chase resumes at the start of the unfinished leg. Position, traffic and combat in progress reset on reload. Keep the same browser and file path for local saves. A storage warning means progress may only last for this session.

To switch officers, open **Characters**, inspect the deputy or investigator and return to the menu. **Play** and **Explore town** share the selected officer’s shift. On a fresh shift they point to different first leads.

## Walk the first block on PC

![Main Street at sunset](art/town-sunset.jpg)

[After dark](art/town-night.jpg) · [Block overview](art/town-overview.jpg)

Download [Town.zip](Town.zip), extract it, then open Town.html in Chrome or Edge. Choose **Enter Main Street** to enable movement and audio. The full [Deputy.zip](Deputy.zip) package also includes this file and connects it to **Explore town** on the main menu.

Walk with WASD or arrow keys, hold Shift to run, press **E** at doors and counters, use **T** to talk to nearby residents and use the mouse wheel to zoom. Escape pauses. **Atmosphere** controls a 24-hour clock, changing weather, rain, sound volume, reduced motion and effect quality. Try the thunderstorm and the survey view.

[View the vehicle collection](art/fleet.jpg) · [View the new police equipment](art/police-equipment.jpg)

Choose one of six patrol vehicles on the Main Street welcome screen. Each alarm brings [a four-person crew and its vehicle](art/crew-response.jpg). Approach quietly or use **L** while driving to compare how early the group reacts to lights and siren.

In **Play** or **Explore town**, press **R** to accept the Picture House alarm. Investigate with **E** at the theater, then use **R** to file the incident report. Press **V** beside your vehicle across from the station. Use **W/S** for forward and reverse, **A/D** to steer while moving and **Space** to brake. For a U-turn, check traffic and hold **W + A** or **W + D** in open space until facing the opposite direction. Release the steering key to straighten out. On a controller, use a small left-stick movement for a gentle curve or full deflection for a tight turn. Watch the front wheels and brake lights. Stop and press **V** to exit.

**Personal booking walkthrough** — Bring the cruiser east to the Picture House. Clear the tipped crates with **E** on foot if they block your lane. Confirm the warrant, choose **Cuff and book personally**, then press **E** to search and choose what happens to the items. Escort the subject to the cruiser and use **E** to load. Press **V**, reverse west with **S**, stop alongside the sheriff’s office, then **V** and **E** to unload. Use **E** at the office entrance, Reception and Holding. At Holding press **E** again for county transfer or a court release. File with **R**. Backup transport and release pending review are still available at the theater.

Press **I** to check [patrol bags and suspicion](docs/mechanics/resources-and-loot.md#main-street-patrol-prototype). Reloading restores the custody step. A passenger resumes at the last parked checkpoint. An escort on foot resumes at the pickup before loading or at the office after unloading.

### Traffic and custody

- Press **R** for a signal violation, wanted sedan or pending custody pickup. Finish any active call first. A combat arrest enters the queue after a completed scene. Surrender and injury alone do not count as arrests.
- For traffic stops approach the brown sedan by River Mercantile. Press **E** on the sidewalk to check ID. Give a warning or citation for a broken signal. With confirmed warrants, talk the driver down or risk a passenger running. Use **Shift** to run and **E** to intercept, or **B** for backup. A passenger who escapes stays off the arrest record.
- Search each person with **E**, escort up to two at once and secure them at the cruiser. At the station unload, enter Reception, book, proceed to Holding and choose a disposition per person. **R** files the report. Review individual arrests in the Detective Notebook.

### District roads and money

- Between calls choose **I → Drive district roads**. Six driving blocks surround twelve signalized junctions in a separate driving view. Main Street remains the walkable area. **W/S** accelerate or reverse, **A/D** steer, **Space** brakes, **F** refuels, **R** repairs and **Esc** returns to Main Street.
- In the county cruiser press **P** at the station for a pursuit. Keep lights on within 11 metres for two seconds, brake near the stopped sedan and press **E**. For a routine stop, turn on **L** behind the brown sedan, press **E** within 14 metres, stop and press **E** again. Both encounters continue at the Main Street curb.
- Green map dots show parked cars. Stop beside an unowned vehicle and press **E** twice to steal it. Theft raises suspicion. Use **I → Motor pool** on Main Street to buy, select or repair vehicles. Personal vehicles are for district driving.
- **I → Payroll** shows salary, expenses, credit and certification. **Contacts** offers payments, bribes and review options. Open **I** outside Willow Cottage or the Porch on Main to access separate stashes.

In **Explore town**, follow the marker to **The Porch on Main** and press **E** to begin **The Porch Light**. Photograph the label at Willow Cottage, compare the register at Delta General, return to the neighbor and file a report outside the station. Visit the porch afterward to hear the response.

Move the time slider across a full day to compare eight shifts. One automatic day takes 12 minutes of active play. Adjusting a slider pauses its corresponding automatic control.

**West lot break-in** — On a fresh officer save, cross Main Street from the sheriff’s office and go west to the parked sedan. The prowler appears about 18 seconds into active play. Approach quickly or sound the siren to interrupt the theft. Mabel Reed calls 911 and Unit 32 arrives. Press **T** near Mabel, choose **Record witness statement**, then open **Escape → Detective Notebook**. The event plays once per officer. If you missed it, Mabel is at the lot from 05:00 to 22:00.

Watch the teal sedan park at the diner and general store. Follow the courier inside, or stop by a booth to talk with the dinner crowd.

The block contains eight exterior buildings including the police station, general store, diner, garage, vacant businesses and porch homes. It includes moving Spanish moss, rain splashes, fog, insects and birds, delayed thunder, a pickup and wagon traveling in opposite directions and a distant train. Sound is synthesized. This is a stylized environment study for judging scale and mood before building the larger town. The sheriff’s office has eight walkable areas. [Delta General Store](art/store.jpg) and [Magnolia Diner](art/diner.jpg) have staffed interiors. During **The Last Delivery**, shop doors take you straight in and you collect the clues at the counter. Mobile support remains future work.

See the [town study guide](viewer/town/README.md) for architecture, controls, limitations and repeatable checks. Build with `npm --prefix viewer run build:town`. After building both previews, run `python3 tools/package-previews.py` to refresh the two ZIPs.

## Main menu on PC

![Golden Hour](art/golden-hour.jpg)

The menu cycles through Golden Hour, [After Dark](art/after-dark.jpg) and [The Crossing](art/crossing.jpg). Use left and right arrows to switch scenes, or pause the slideshow. Settings adjusts brightness, slide duration and volume. Rain, fireflies and drifting fog follow the scenes. Synthesized ambient sound starts on keyboard or pointer input. Reduced motion disables weather animation and automatic cycling. Use up and down arrows and Enter to navigate. Characters fades through a shared portrait into the selection screen. Escape goes back one screen. Play starts The Last Delivery.

## Inspect both characters on PC

![Character selection](art/characters.jpg)

Download [Deputy.zip](Deputy.zip), extract it, then open Deputy.html in a WebGL 2 browser. Choose a portrait to open [The Deputy](art/deputy-screen.jpg) in Golden Hour or [The Investigator](art/investigator-screen.jpg) in After Dark. Each screen remembers its camera, lighting, animation, playback position, speed and flashlight switch while the file stays open. Use **Characters** or Escape to choose again. Drag to orbit, scroll to zoom, and right-drag to pan. Try four camera presets, four lighting setups and 30 motion clips per character. The preview is a stylized first pass with solid materials and a segmented rig. The walk and run are in place. Hand contacts and foot placement are approximate.

- Investigator [Blender scene](art/investigator.blend) and [animated GLB](viewer/public/investigator.glb)
- Deputy [editable Blender scene](art/officer.blend) and [animated GLB](viewer/public/officer.glb)
- From the repository root, run `npm --prefix viewer ci` with Node 22.12+ and then `npm --prefix viewer run dev` for development.
- Run `npm --prefix viewer run build` to create `viewer/dist/Deputy.html`. The bundle includes Three.js, Rye and Oswald with their licenses.
- To regenerate the deputy files from [the procedural source](art/officer.py), run `blender -b --python-exit-code 1 -P art/officer.py` with Blender 4.3. Append `-- --investigator` to generate the investigator instead. Save manual edits separately before regenerating. Rebuild the viewer after changes.

### Character loadouts and action previews

[Animated preview](art/shooting-preview.gif) · [Watch the 12-second shooting preview with sound](https://github.com/TeamPaintbrush/mississippi-delta/raw/main/art/shooting-preview.mp4) · [Saved five-phase plan](docs/Development/improvements.md#next-five-phases)

The reel uses the character viewer’s existing 3D clips, lighting, side and overhead camera presets, and synthesized shot sounds. It cuts between the deputy and investigator at normal speed. Movement plays in place.

Open **Characters**, choose the deputy or investigator, then select [**Loadout**](art/loadout.jpg). Each character can wear a patrol vest and field pouch, choose warm or cool flashlight lighting, and preview three fictional sidearm variants. Delta, Reed and Levee share the existing rig with different proportions, finishes and sound profiles. Drag the character to rotate the view. **Overhead view** uses the Main Street camera angle for a closer silhouette check. Escape closes the panel first.

The viewer saves each outfit separately in browser storage when available. With storage blocked, keep the page open to retain selections. The preview sound slider is shared and zero mutes the effects. Ambient sound in menu settings is separate.

**Weapons** offers Draw, Put away and Fire animations for Idle, Walk, Run, Crouch and Turn. Fire plays one cycle by default. Choose **Replay** for another cycle or **Loop fire preview** for continuous playback. The viewer schedules a short layered sound at each animation accent and varies its pitch and echo. Scrubbing is silent. The system reduced-motion preference suppresses flashes.

The vest, pouch and flashlight color carry into town when browser storage is available. Press **F** for light. The selected sidearm carries into Last Light.

After packaging, run `python3 viewer/town/tests/loadout.py` with Chromium and Playwright to check independent loadouts, reload persistence, single and repeating audio events, timeline scrubbing and mute.

### Explore the bayou

Choose a character, then **Flashlight** to visit the nighttime boardwalk. Use the switch to compare the same pose with and without the beam. Choose scan, idle, walk, run, crouch or equip. The equip loop raises and lowers the flashlight in hand and switches the beam automatically while raised. The prop stays in the hand throughout the loop. Choose **Equipment** for the radio and watch.

The GLB contains the flashlight mesh, attachment and animated poses. The viewer adds the spotlight, mist, water highlights, shadows and boardwalk at runtime. The mist uses a translucent cone and can extend through scenery.

### Review the motion pass

Try **Movement → Turn** at ¼× to see eight alternating steps around a full circle. Walk and Run share a stride phase when switching during playback. The deputy has a heavier forward lean and wider arm swing. The investigator has a more compact stride. Playing clips blend over 0.22 seconds of animation time. Pausing and scrubbing lets you inspect exact poses.

### Compare walking and running

Choose **Movement**, then **Walk** or **Run**, then **Side**. Drag the timeline to pause on a pose. Use the arrow keys with the timeline focused to step through frames. Select ¼×, ½× or 1× and press **Resume** to replay.

| Cycle | Frames at 24 fps | Steps per minute | Intended travel speed |
| --- | ---: | ---: | ---: |
| Walk | 24 | 120 | 1.32 m/s |
| Run | 16 | 180 | 3.00 m/s |

The walk rolls from heel to toe with both feet down during weight transfer. The run uses a forward lean, bent elbows, higher knee lift and a short flight phase on frames 8 and 16. Both loop in place. The speeds describe how fast a future controller would move the character at normal playback.

## Developer tools

[Listen to the adaptive score](art/adaptive-score.mp3) · [See Music Studio](art/music-studio.jpg) · [Open the studio guide](viewer/developer/music-studio.md)

**Music Studio** is included in the developer download. Open **Developer Tools → Music Studio** and press **Simulate encounter**. Compare all four gang themes, 12 original synthesized cue sketches and eight synchronized layers. The player build uses the same [adaptive music engine](docs/mechanics/adaptive-music.md). Set Music to zero for effects only.

[Compare the crime bosses](art/bosses.jpg) · [View the Levee Kings lineup](art/levee.jpg)

[Cast review](viewer/developer/README.md) has separate 3D character and lineup pages for 46 NPC studies, including 20 suspects, plus inspectors for vehicles, props, interiors, and weather. [Download the development build](https://github.com/TeamPaintbrush/mississippi-delta/raw/main/viewer/developer/Developer-Cast.zip), extract everything, open **Deputy.html** and choose **Developer Tools**. The local Vite menu also includes this link. The player downloads exclude this tool.

## Start here

- [Asset reference guide](docs/asset-reference-guide.md) and [detailed art guides](docs/reference/README.md) cover original characters, vehicles, environments and equipment. [Synty packs](docs/syntystore-assets.md) remain reference-only.

- [Game mechanics](docs/mechanics/README.md) — how the game works, by topic. The [main design](docs/mechanics/game-mechanics-system.md) holds the decisions for discussion.
- [Improvement backlog](docs/Development/improvements.md)
- [Two towns and a crossing](docs/world/locations/README.md)
- [Bayou Main Street](docs/world/locations/bayou-main-street/bayou-main-street.md) — Town 1 has 75–120 planned buildings including a police station. It combines active shops, older neighborhoods and neglected outskirts separated by open stretches of road.

- [AGENTS.md](AGENTS.md) — instructions for coding agents working in this repository.
- [Project context](docs/PROJECT_CONTEXT.md) — current direction, known facts, open decisions, and guidance for future work.
- [References and source notes](docs/REFERENCES.md) — what the supplied screenshots and gameplay recording establish, and what they do not.
- [Road-network guide](docs/world/road-network/README.md) — detailed legacy road and environment planning.
- [Five-town network draft](docs/world/drafts/five-town-network/README.md) — an unapproved layout proposal with concept images.

## Project records

[Open tasks](opentask.md) · [Changelog](docs/changelogs/CHANGELOG.md) · [The build](docs/changelogs/THE_BUILD.md) · [Memory](docs/memory/memory.md) · [Improvement backlog](docs/Development/improvements.md) · [Future ideas](docs/Development/future-ideas.MD)

## Repository notes

Keep decisions and status current in `docs/PROJECT_CONTEXT.md`. Check asset licenses before adding third-party packs or reference imagery. Private conversation screenshots, original upload archives, and the large screen recording are retained locally under `local-only/` and excluded from Git.
