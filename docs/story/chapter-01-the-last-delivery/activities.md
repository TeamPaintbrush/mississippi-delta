# Chapter One activities

**Status — authored design draft.** IDs match the [catalogue](catalogue.json). First playable versions of both five-part side stories, four dispatch types and three world events share one block with the [main case](plan.md). The design below includes future variants. Bay 2 has gate and side lane approaches. Direct fire damages the wrecker. One or two hits reduce drive speed to 55 percent, three disable it. A mobile wrecker can be driven back or handed to dispatch. A disabled vehicle or an existing police call uses dispatch. Unit 32 can cover the parked sedan, diner dispute or robbery before acceptance. These handoffs persist and count as covered without granting personal evidence or pay. The Picture House alarm remains repeatable. A stolen-sedan branch for the parked car and alternate robbery entrances remain planned. The lane incident, vehicle checks and civilian reports use authored dialogue. The cart starts tipped and clearance is immediate.

## Normal police shift

The officer begins at the station, reviews known work, selects equipment and leaves on patrol. The main case is available from the start. A dispatcher introduces the radio and the three pause-menu views. The player chooses the order of available work. There is no compulsory real-time shift length or minimum arrest count.

While the player is between encounter parts, dispatch can offer one new call. Keep at most one accepted response and one pending call visible so driving and dialogue remain readable. The player may finish an active incident, file its report and resume their previous tracked mission. A pending call never automatically overwrites that mission.

Received calls can be accepted or deferred. If the player asks another unit to respond before accepting, dispatch explicitly confirms availability. A delegated call is marked Handled by another unit without a player reward or unearned witness knowledge. Once on scene, a handoff requires backup physically present or an authored safe resolution. Critical encounters finish or retry before the player begins unrelated calls.

Back at the station, the player files pending reports and uses the notebook to review past outcomes. Safe-place saving preserves unfinished mission chains. Choosing to finish patrol saves current progress and returns to the menu without advancing story stages or creating a fictional overnight deadline. A new session resumes the same chapter state.

**Example play order.** Main case parts 1–2, Picture House call, main part 3, Porch Light parts 1–2, a motorist event, main part 4, tow-truck parts 1–2, main part 5. This is an example route. Mandatory plot dependencies are limited to each chain's known leads.

## S01 — The Missing Tow Truck

**Entry.** The mechanic offers a personal request after Eli's safe departure in M01.4. Opening dialogue is, “You got him out. While you're here, somebody's taken my tow truck. Dispatch wrote it down, but nobody's been back.” The job slip records it as stolen. The player can accept now or leave the discovered card on the board.

| Part | Objective and location | Choices | Completion and next lead |
| --- | --- | --- | --- |
| S01.1 | Speak to the mechanic at Moss Motor and inspect the job slip | Ask for vehicle details or take a copy to follow up later | C04 records the truck description, plate reference and diner delivery stop |
| S01.2 | Ask the diner server about the last sighting | Ask the server or inspect the retained delivery note | C05 records a loading-yard sighting. The server keeps the note for revisits |
| S01.3 | Find the yard contact at the fenced loading area | Question peacefully, verify identity by radio, detain on a confirmed warrant or observe a runner | A statement or the dropped yard tag C06 points to the service bay. Appearance alone gives no arrest grounds |
| S01.4 | Recover the truck in the service bay beyond the yard | Call backup, approach from the gate or side lane, order surrender or fight active threats | Two adult armed guards may resist. One can surrender after a command, injury or loss of the other. The truck can be secured with keys found on the workbench if either guard escapes |
| S01.5 | Return the vehicle to Moss Motor and file the stolen-vehicle recovery | Drive it back or request a tow handoff after the scene is safe | Record recovered or recovered damaged. Close the story once. The mechanic recognizes the officer's help in later dialogue |

**Pursuit fallback.** The contact drops a yard tag at the gate when fleeing. Backup can also relay the same recorded destination. The truck cannot be lost because a suspect died, escaped or refused to speak. Suspects taken into custody provide testimony without requiring repeated questioning.

**Vehicle handling.** Keeping the truck intact is an optional quality outcome. A disabled truck uses a dispatch recovery handoff and still reaches S01.5. The initial prototype can represent the handoff with a clear scene transition. Do not claim a simulated tow service until it exists. Leaving during the active guard fight requires clearing the threat or an encounter retry.

**Reward.** A unique recovery report and the mechanic's trust. The first follow-up repair inspection is available as a conversation. Mechanical repair discounts and cash amounts are later balance decisions. A duplicate return cannot grant a second reward. No side-story completion is needed to finish M01.

**Notebook text when available.** “The mechanic has a missing vehicle report. Ask about the last job.” After discovery, show the actual next location and the completed-part count.

## S02 — The Porch Light

**Entry.** A neighbor at The Porch offers the request. The diner server can mention it after M01.3, revealing the request on the board without pretending the officer has already spoken to the neighbor. The existing Porch Light report is expanded into five parts.

| Part | Objective and location | Choices | Completion and next lead |
| --- | --- | --- | --- |
| S02.1 | Hear the neighbor's concern at The Porch | Accept or return later | The neighbor identifies Willow Cottage as an empty address still receiving relief supplies |
| S02.2 | Inspect the sealed carton at Willow Cottage | Photograph its label and flood marks, leaving the carton intact | C07 records a slip marked occupied and a delivery batch reference |
| S02.3 | Compare the batch at Delta General | Ask for the register or supply the photographed reference | C08 confirms another delivery to the empty house. The grocer retains the original register |
| S02.4 | Return to the porch and arrange collection | Ask whether anyone lives there or call the relief desk to check | C09 records the neighbor's account and the relief desk's agreement to collect the carton |
| S02.5 | File the neighborhood report at the station or by radio | Flag the address discrepancy or log a routine pickup | Record flagged or routine. Both close the task. The notebook preserves the observed facts |

**Consequences.** A flagged report produces a collection notice and a later thanks from the neighbor. A routine report still removes the misdelivered carton but leaves the discrepancy uninvestigated in the official account. The neighbor later asks why it was written up that way. A main-case envelope choice never silently rewrites this separate report.

**Independent evidence.** The batch is contextual support for the shortage, not another copy of Eli's originals. M01.2's receipt and S02.3's register entry are separate clue records. Discovering the shortage in this side story can add a notebook cross-reference without completing main-case witness interactions.

**Reward.** A resolved neighborhood report and specific resident dialogue. No required cash cost, combat or vehicle ownership. The player can resume after any part and after the main chapter ending.

## Police dispatch calls

Calls use the received, accepted, responding, on scene, report pending and closed states. Locations and suspect identities are reported information until verified. Four authored types form this chapter's call pool. A later instance has its own incident ID, witness statements, evidence and resolution. Do not restart a named character's unique story just to refill the call pool.

### D01 — Picture House alarm

The caller reports a person at the theater's rear door. Accept, travel to the Picture House, inspect the door camera, question the subject and verify identity. The initial authored branch confirms an outstanding warrant only after the radio check.

**Decisions.** Release pending review, detain for the check or arrest after confirmation. Calm conversation can resolve contact. If a verified wanted subject flees, follow on foot or ask backup to contain the local exit. On escape, the report records the plate or last sighting as a future lead, without teleporting the suspect back onto the sidewalk.

**Completion.** File the camera still C10, statement, identity result and custody outcome. A subject matching a vague description is not automatically guilty of burglary. A scene with no forced entry can be reported as an alarm with no confirmed entry. Existing prototype crew reactions are a starting point for the authored versions.

### D02 — Suspicious vehicle

A shopkeeper reports a sedan beside the loading yard. Ask the caller what concerned them, inspect the plate and request a vehicle check. The first branch is a lawful delivery driver waiting for an address. Verification and explanation close it without arrest.

A later authored instance can return a confirmed stolen-vehicle report. The driver then surrenders or flees with a visible cue. The player chooses backup, a local pursuit or a recorded last sighting. Do not roll a weapon attack merely because the officer opened the window conversation. No arrest is justified by the car's color or the driver's clothes.

**Completion.** File checked and clear, recovered with custody or wanted vehicle escaped. C11 is the actual plate-check result. It is not a clue to the main corruption case unless an authored connection is explicitly added later.

### D03 — Disturbance at Magnolia Diner

The server reports an argument at the frontage. Separate the adults, hear both accounts and inspect the visible damage. The initial version is a dispute over a damaged mirror. Choose a warning and exchange of details or record a complaint. If a future version includes an assault, observed facts unlock detention or arrest. The current chapter has no automatic shootout for this call.

**Completion.** C12 contains the two statements and complaint disposition. A witness who refuses to speak is recorded as unavailable. There is no fabricated confession to make the report complete.

### D04 — Robbery at Delta General

Dispatch reports an armed robbery in progress. Accepting marks it urgent and gives the last reported entrance, not exact enemy icons. The player drives to a staging point. The active danger begins on scene after a visible warning and a short view of the storefront.

Two armed adults are taking the till, while the grocer and a customer are behind the counter. The player can use the front cover or rear approach, request backup, direct civilians and issue commands. One robber is hesitant. The other can refuse and fire after a visible weapon raise and aim warning. Defeat, surrender or flight can end each suspect's participation.

**Decisions.** Prioritize civilian safety, negotiate the hesitant robber's surrender, engage an active threat or follow a runner. Staying with civilians can let the runner escape. Backup can finish custody and scene recovery. A failed critical rescue retries the encounter before writing a successful resolution.

**Completion.** The grocer is safe, active threats are resolved and the incident is handed off. C13 records the witness account and recovered property status. File arrests, escapes and weapons separately. A robbery report does not substitute for the main receipt evidence.

**Deferral.** Before acceptance, dispatch can confirm another unit is handling the robbery. It leaves the pending queue without a player reward. It does not run a hidden civilian-death timer while the player is in another mission.

## Dynamic world events

These appear through observation on the road or pavement. They have no mission marker before discovery. Entering their interaction area creates a discovered notebook item and an incident record visible in Field Command. After discovery they can be tracked. The same world incident cannot also spawn a separate dispatch copy.

| Event | Trigger and visible scene | Player decisions | Outcomes and persistence |
| --- | --- | --- | --- |
| W01 — Stranded motorist | On a quiet drive, an adult waves beside a steaming car at the town-edge lay-by | Stop and ask, request roadside help or continue driving | Assistance confirmed or left available for later contact. The first version is an honest breakdown. Record a completed assist once |
| W02 — Crates in the road | Outside Delta General, a handcart tips and blocks part of the curb lane | Make the road safe, help move the crates or request road assistance | The clear route remains clear for the session and the report persists. No unrelated car resets the solved blockage. The carton markings provide atmosphere, not a new main-case clue |
| W03 — Intimidation behind the diner | After the player has heard the server's concern, two adults pressure a delivery worker in the rear lane | Announce police, hear the worker, call backup, detain on observed threats or respond to a visibly drawn weapon | The worker can leave safely. A suspect may comply or flee. Record the complaint and custody. Fighting is a conditional outcome, not proof that every roadside stranger is hostile |

W01 and W02 stay available if the player simply drives past. W03 begins active danger only after contact and a visible escalation. During an accepted critical encounter, queue new events until a safe interval. Do not place a car, pedestrian or obstruction inside the player, a doorway or another vehicle.

Each event is unique during the chapter's first pass. Repetition is a later system with separate incident IDs. W03's intimidation is not evidence of the supervisor's involvement unless another authored clue establishes that link.

## Failure, persistence and recovery

Use explicit outcomes for arrests, release, flight, civilian safety and evidence. A mission is not always complete just because a suspect is down. End active danger, identify the next valid lead and resolve the scene or hand it off. The report names unresolved facts honestly.

Completed parts survive tracking changes and reloads. Unaccepted tasks are available, deferred or explicitly handled by another unit. Accepted tasks have an on-scene state and a safe checkpoint. Character death restores the encounter start. Mission switching never resurrects arrested suspects, reissues an envelope or duplicates a reward.

Returning to a location can show a changed line, a cleared prop or a retained notice. Maintain these changes separately from the time-of-day residents so a shift change does not erase story history. Optional stories remain in the journal after M01 closes. The chapter has no automatic epilogue or next-chapter transition.
