# Chapter One — The Last Delivery

**PC chapter status.** The main case runs from Play to a confirmed disposition for either officer. Interviews are optional. A copied receipt and a signed statement both advance the case. The service gate changes the starting position and advance support shortens the wait for backup. At Reception the player can review all three proposals before committing. The notebook records the official report, actual custody and a follow-up message. The grocer and station staff respond to the decision. Dialogue is text. The main ending leaves two side stories, four dispatch types and three events open for completion.

**Design scope.** The user selected this as the first full story mission, requested missions that advance in parts at the player's pace, and selected three investigation interfaces. This package completes the proposed content and interface requirements. New dialogue, encounter details and consequences below are authored proposals. The playable route includes the store, diner, a three-suspect confrontation outside Moss Motor and three reception choices. Eli appears in cover, can be struck by incoming fire and needs help within 35 seconds if injured. He waits for a nearby escort on the west route. The optional pursuit now uses five separate arenas. The larger garage yard remains planned. The standalone combat stages and Swamp Run remain separate.

## Design package

- [Chapter One music](music.md) maps story beats, combat, pursuit and the three Reception endings to the adaptive score.

- This document defines the main story, every main-case choice and the chapter's decision framework.
- [Side stories, police shifts and world events](activities.md) defines optional chains and ordinary duties.
- [Environment, investigation screens and art](presentation.md) defines the locations, discovered information and image briefs.
- [Generated location reference](../../../art/chapter-one-locations.png) illustrates the nine locations for art review.
- [Mission catalogue](catalogue.json) provides stable mission, part, clue, place and image identifiers for future menu work. It is a design reference, not an implemented quest system.
- [Investigation menu roles](../../mechanics/investigation-menus.md) defines the shared pause menu.

## Story and pacing

A routine missing-driver call exposes a discrepancy in county flood deliveries. Eli Brooks is hiding at Moss Motor because he has evidence of the missing supplies. The deputy finds him, protects him when men arrive for the envelope, and returns to a supervisor who wants the originals. The chapter ends with the existing choice to log, surrender or keep the evidence.

The opening establishes a town where residents need police help and officials can have private interests. It connects to the wider corruption storyline through missing supplies, pressure at the station and the officer's choices. Do not expose the later buyer's identity or introduce him through an omniscient mission caption.

Each of the five parts ends at a safe checkpoint. The player can track another case, answer a call or explore between parts. There is no overnight deadline, automatic next-chapter jump or hidden clock for finding the next clue. Urgency begins when the player enters an active threat and the game clearly signals it. Escape pauses action and countdowns. A chapter-ending report does not cancel unfinished side stories.

## Characters and scope

Use the selected deputy or investigator as the active officer and the other lead as backup when requested. Eli Brooks, the supervisor, desk clerk, grocer, diner server, mechanic and porch neighbor are established roles. Reuse their established designs. Do not turn invented faces or names from generated concept art into canon automatically.

Three adult assailants at Moss Motor and the tow-truck suspects below are proposed new encounter roles. Existing crew studies can inform their production models, but membership is unknown to the player until supported by evidence. There is no new named boss or four-wave boss battle in this chapter.

Use the existing station, Delta General, diner, Moss Motor frontage, Picture House, porch and Willow Cottage. A garage service bay, a fenced loading yard near Moss Motor and a short town-edge lay-by are proposed small additions. Their exact positions require a map pass. The chapter does not require building all 75–120 buildings now.

## Main case M01 — The Last Delivery

### M01.1 — Take the call

**Available from the start.** The station board carries a missing-driver notice. The same case appears in dispatch with a last known location at Delta General.

Dispatch's opening line remains, “Eli Brooks missed the Friday delivery. His sister says he never misses supper. Start at Delta General. And keep this on the radio, please.”

The player accepts the call, selects an issued sidearm and equipment, and enters the cruiser or walks to the store. A loadout should not be required to open the case. Acceptance opens a notebook entry and marks the store as the known lead.

**Choices.** Accept now or leave it available. Travel on foot or by cruiser. Talk to the clerk for context or head directly to the store. None of these choices invent evidence or alter the final envelope choice.

**Complete when** the call is accepted and the store lead is recorded. Board photo A01 is the public station exterior with a delivery vehicle, not a private photograph of Eli.

### M01.2 — Check the shipment

At Delta General, the grocer describes six delivered crates against a county order for twenty. Inspect the carbon receipt and the six crates. The receipt carries the supervisor's signature. The grocer says Eli went to Magnolia Diner to call his sister.

**Choices.** Ask about the quantity, the signature or the last sighting in any order. Copy the receipt or ask the grocer to lodge a statement. Either route records a duplicate receipt in C01, with a statement attached if requested. The player can collect both without a second reward. Merely standing near crates does not prove who removed the missing fourteen.

**Complete when** C01, the copied receipt, and the diner lead are recorded. The grocer provides a duplicate if the original is unavailable. Nothing requires taking the shop's only record. Physical context E01 shows the mismatch before the notebook explains it.

**Notebook recap.** “Twenty crates billed. Six received. Eli's next stop was Magnolia Diner.”

### M01.3 — Follow the message

The server plays Eli's message. He is at Moss Motor and wants someone outside the office to hear him. The server keeps a copy, so revisiting later does not lose the lead. Record C02, the voice-message transcript. Playback is optional after the first complete transcription.

**Choices.** Ask who saw him, ask why he was frightened or leave with the location. Ask about neighborhood concerns to discover S02, The Porch Light, if it has not already been found. Accepting that request is optional.

**Complete when** the Moss Motor lead is recorded. The player can answer the Picture House call, pursue a side story or go to Eli. A mission marker does not reveal assailant positions or the envelope's contents.

**Notebook recap.** “Eli is waiting at Moss Motor. He asked for someone outside the office.”

### M01.4 — Protect the driver

The mechanic lets the officer into the service area after contact at the garage. Eli is alive and unhurt. He hands over a sealed envelope containing the original invoices and a photograph of the missing crates. Record C03, the envelope, in protected case inventory.

**Safe breakpoint.** After the conversation, the officer can choose “Help Eli leave safely” to begin the confrontation. Before that choice, Eli waits inside and other missions remain available. A warning says the mechanic has seen a vehicle circling the garage and backup may be useful. The threat is never triggered just by opening the pause menu.

**Encounter layout.** Eli starts behind the workshop's solid partition. The mechanic is near a side exit. Two other adults can flee the frontage. A public approach and a side gate give the player two routes. Solid cover is readable from the angled camera. Explosive props and advanced ricochets are unnecessary for this opening.

Three men arrive. One calls, “Give us what the driver handed you.” One visibly reaches for a handgun. The third moves toward the exit and may run. Give the reaching suspect a clear 1.35-second warning before he can raise the weapon, followed by the established aim warning. The threat does not appear without a warning beside the player.

**Choices and resolutions.**

| Decision | Result |
| --- | --- |
| Request backup before starting | The other lead approaches a clear entry. There is a visible waiting state. The player can begin before arrival. |
| Order civilians to cover | Nearby people use available shelter. Eli remains protected during the opening. |
| Issue surrender commands while keeping distance | A hesitant assailant complies. The armed leader may refuse. Identified threats who surrender are cuffable. |
| Fight active armed threats | Responsive cover combat resolves the confrontation. Each remaining suspect still has surrender or flight conditions. |
| Follow the runner | [The alley chase](#the-alley-chase) begins. Backup can stay to watch the garage. A dropped job slip gives the next optional lead if the runner escapes. |
| Stay with Eli | The runner may escape. Record that escape, preserving the envelope and core progress. |
| Clear all threats | Secure weapons, cuff surrendered suspects and provide aid before departure. The existing handoff action lets backup finish outstanding scene tasks. |

#### The alley chase

**Playable PC prototype.** The third suspect runs from Moss Motor into the back alleys and leads the officer into ambushes. See the [alley pieces](../../world/locations/bayou-main-street/bayou-main-street-alleys.md) and the [map](../../world/locations/bayou-main-street/maps/chapter-one-map.html).

| Leg | What happens | Warning the player can notice |
| --- | --- | --- |
| 1. Behind the garage | The runner knocks over bins and slips through a gate. A diner cook steps into the line of fire | The diner's back door swings open |
| 2. The narrow cut | Two gunmen, one at each end | He runs past something without slowing |
| 3. Laundry yards | He vanishes among hanging sheets, with a shooter behind one | Feet and shadows under the sheets |
| 4. Loading yard | A truck backs across the exit; shooters on the dock | Its reverse lamps come on |
| 5. Warehouse yard | He stops running because others are waiting | He looks up at the dock doors |

The player can follow, go around by Depot Street to see an ambush from behind, stop and call for backup, or let him go. Letting him go records an escape and leaves the job slip behind. Losing the chase never removes the envelope or blocks reception. Dying restarts at the start of the chase with Eli already safe. Gunmen in the alleys are unidentified; their colors can be a clue to who sent them.

**Current checkpoint rules.** Once Eli is safe the player chooses whether to follow the fleeing suspect. Back alley allows 50 seconds per gate, the Depot Street flank 40, and containment 65 with backup en route. A partner on scene adds 12 seconds. Warehouse 41 is untimed. These are initial balance values. Each arena starts with fresh health and equipment. Completing a leg records suspect outcomes, backup and recovered weapon count. An interrupted leg starts over when resumed. A retry after officer down returns to the first gate.

**Reception.** The dock manifest accounts for the fourteen missing crates. Without the manifest, the runner's dropped job slip points to the mechanic. On the first case completion, filing with the clerk adds two evidence and removes up to ten suspicion. Handing over the envelope adds twenty suspicion. Keeping it adds one evidence and ten suspicion. A replay changes the narrative record without paying out again.

**Fair outcomes.** Eli is not exposed to a hidden countdown or off-screen death. If he is struck after the initial warning, he takes shelter and the encounter becomes an urgent protection task. Reaching him and holding the existing aid action stabilizes him without requiring a consumable kit for this story task. Failure to protect him ends the encounter and retries its starting checkpoint. A casualty is not silently rewritten as a successful rescue. A player death similarly retries this encounter without deleting other mission progress.

**Case completion.** Once the active threat is resolved and Eli is handed to the mechanic for a safe ride, M01.4 completes. Record Eli's safe departure, backup use, custody outcomes, escapes, recovered weapons and aid given. C03 stays with the officer throughout. The mechanic can then offer S01, The Missing Tow Truck.

**Notebook recap.** “Eli is safe. The original invoices and photograph are secured. Return to reception to decide how to file them.”

### M01.5 — File the account

Return to the station. The supervisor says, “That envelope belongs to me. Put it on my desk and we'll forget about the paperwork.” Reception's clerk is present. The notebook provides a recap and the player can step back before committing.

| Final choice | Evidence and report | Visible consequence |
| --- | --- | --- |
| Log the envelope with the clerk | Originals filed, receipt issued, audit requested | Clerk acknowledges receipt and the supervisor becomes distant |
| Give it to the supervisor | Originals surrendered, broken-truck report filed | Supervisor promises a promotion and the clerk has no invoice receipt |
| Keep it for yourself | Originals retained in protected inventory, not officially filed | Eli asks whether the evidence was recorded |

For the first choice, later station dialogue becomes colder and the grocer acknowledges that the shortage was recorded. For the second, the supervisor promises a promotion, while the notebook preserves what the officer personally learned. The promotion is dialogue, not an immediate rank unlock. For the third, Eli leaves worried messages because he has no official receipt. All three preserve the fact that Eli was found and the exact encounter outcomes.

The final button names the disposition and asks for confirmation once. The case moves to notebook history and cannot pay out repeatedly. Chapter One's main story is complete. The next chapter remains a later production step. Existing optional chains and patrol access remain available in this chapter's review area.

## Decisions across Chapter One

| Situation | Player decisions | Required feedback | Story outcome or fallback |
| --- | --- | --- | --- |
| Gunfight | Choose entry, cover, backup, target and advance timing | Aim warnings, visible weapons, civilian labels and surrender cues | Resolve active threats through defeat, surrender or recorded flight |
| Arrest | Identify, verify, detain, cuff, release or hand off | State the confirmed grounds and custody state | Preserve testimony, custody and weapon recovery separately |
| Clue search | Inspect, compare, question and choose a lead | Show what was found and the supported location | Duplicate records or a witness statement keep required leads obtainable |
| Pursuit | Follow, request containment or stay with the protected person | Show the pursuit boundary and escape status | Record escape and use a supported physical lead |
| Protection | Warn, shield, escort, give aid or request help | Show the person and their danger or safe state | Explicit encounter retry for failed critical rescue |
| Dispatch | Accept, defer, request another unit where offered and report | Pending calls, accepted response and available units | Deferral preserves other mission parts |
| Evidence and report | Secure, file, surrender or retain | Ownership, source, condition and disposition | Distinguish a submitted report from private knowledge |
| Relationships | Help, delay, reassure or decline | A specific reaction and later changed line | Use named story outcomes, not invisible permanent mission lockouts |
| Mission priority | Track another mission and return later | Notebook recap, stage and next known lead | Save each chain independently |

Civilian injury and deliberate attacks on surrendered people require a fuller misconduct system. The first chapter implementation uses the existing direct-fire protection and cannot advertise a complete legal simulation. Arrest grounds are authored facts shown by dispatch or observed events, not inferred from clothing. No decision requires killing a civilian or a surrendered suspect.

## Progress and acceptance

Every unique part commits its evidence, discovered places, choice and reward state together. Checkpoint restores never duplicate cash, clues, arrest records or mission completion. Reloading preserves both tracked and untracked cases. An investigation note about the officer's case is distinct from evidence against the officer.

Main-case completion grants the case report and its relationship changes. No automatic weapon unlock is attached to the envelope choice. First-chapter combat uses issued equipment and the existing core shooting skills. Cash reward amounts, difficulty tuning and detailed map coordinates can be balanced during implementation without rewriting narrative branches.

Before calling the combined chapter playable, verify the three final dispositions, peaceful and combat confrontation outcomes, the runner's escape fallback, critical protection retry, both side stories across mission switches, dispatch handoffs, saving and reloading, and the screenshot states in the presentation document. Completed design and completed gameplay are separate milestones.
