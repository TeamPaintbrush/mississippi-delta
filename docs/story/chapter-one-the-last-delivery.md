# Chapter One — The Last Delivery

**Status — planning in progress.** The user selected The Last Delivery as the first full story mission and requested side stories that advance in parts at the player's pace. This document records that direction. Specific encounters, locations, rewards and dialogue below are proposals. Gameplay implementation remains paused while Chapter One is planned.

## Player direction

Mississippi Delta is an action shooter with police work, clues and choices woven through it. Combat and battles provide major encounters. Arrests, witness conversations and evidence lead to new objectives and locations. A mission can use several of these activities in sequence.

Multiple story chains can remain active. Finishing a part records its outcome and reveals the next lead. The player can follow that lead now or return later after another mission, dispatch call or exploration. A five-part side story does not need to be completed in one sitting. Five parts is an example, not a required length for every mission.

## Decisions and activities

| Activity | What the player does | Decisions and results |
| --- | --- | --- |
| Gunfight | Move, aim, use cover, clear civilians and defeat active threats | Choose approach, equipment, backup and when to advance. Surrender can end a suspect's participation. |
| Arrest | Identify a suspect, issue commands, detain, cuff and secure weapons | Confirm the grounds for arrest, handle surrender and record custody. A wanted suspect can be arrested without a firefight. |
| Clue search | Inspect objects, compare records and speak to witnesses | Discover a location or person, preserve evidence and choose which lead to follow next. |
| Pursuit | Follow a fleeing person or vehicle | Continue pursuit, request help or use another recorded lead if the suspect escapes. |
| Protection | Keep a witness or civilian safe during a threat | Direct people to cover, request backup and establish a safe route. |
| Dispatch response | Travel to a reported incident and assess what actually happened | Accept or defer an available call, choose an approach and report the outcome. |
| Evidence and report | Secure items and file the account of an incident | Record evidence, conceal it or retain it where the story supports those choices. Preserve the existing envelope decision. |
| Relationships | Respond to requests from recurring people | Earn trust, create an obligation or damage a relationship through specific actions. |
| Mission priority | Choose from available objectives | Track one lead while keeping progress in the others. |

These are the decision types proposed for Chapter One, not a completed list of dialogue options. The encounter should establish the facts before asking for an arrest or evidence decision. A suspect's escape or surrender should have an authored outcome that can continue the story. A required clue must remain obtainable through another source when its original holder is gone.

## Main story chain

Keep the playable prototype's missing driver, receipt discrepancy, diner message, Eli's envelope and station decision as the foundation.

| Part | Location | Play and progression |
| --- | --- | --- |
| 1. Missing delivery | Sheriff's office | Accept dispatch's report that Eli Brooks is missing. Prepare the cruiser and record the Delta General lead. |
| 2. The short shipment | Delta General | Inspect the receipt and hear the grocer's account. The county paid for twenty crates, but six arrived. The lead points to Magnolia Diner. |
| 3. Eli's message | Magnolia Diner | Find the message identifying Moss Motor. Meet recurring residents and optionally open a side story. Main case progress is retained when the player leaves. |
| 4. The driver and the envelope | Moss Motor | Locate Eli and secure his evidence. Proposed action encounter involves people trying to take the envelope. Support civilian protection, surrender and arrest, with a combat outcome if suspects fight. Resolve the immediate threat before offering a break. |
| 5. The official account | Sheriff's office reception | Log the envelope with the clerk, give it to the supervisor or keep it. Record Eli's safety, evidence disposition and relevant encounter outcomes. Close the first story mission. |

A part can contain several interactions. The broad opening is agreed, while the action encounter and its branches still need detailed planning. Chapter closure does not automatically erase unfinished side stories. Their later availability must follow the story and location rules.

## One proposed five-part side story

**Working title — The missing tow truck.** This grows from the mechanic encountered during The Last Delivery and establishes a recurring relationship. It is optional. It does not gate rescuing Eli or filing the envelope.

| Part | Entry point | Activity | What is recorded |
| --- | --- | --- | --- |
| 1. A favor at the garage | Speak to the mechanic at Moss Motor | Hear about the missing truck and inspect a job slip | A plate description and a lead to the diner |
| 2. The last sighting | Return to Magnolia Diner when convenient | Question a witness and check a delivery note | A lead to the loading area |
| 3. The yard contact | Visit the loading area | Identify the person connected to the truck. Confirm any warrant before an arrest. Questioning or a recoverable clue can provide the next lead | Custody or escape, witness account and truck location |
| 4. Recovery | Travel to the truck's location | Recover the vehicle. A proposed armed crew confrontation supports combat or surrender | Truck condition, suspects and recovered items |
| 5. Back at Moss Motor | Return to the mechanic | Hand over the truck and file the result | Close the story once, apply its reward once and change later dialogue |

Parts 3 and 4 may need a small additional area. They do not authorize building a large new town. The player can finish part 1, pursue the main mission, answer a police call and return to part 2 later. Exact placement, rewards and any vehicle repair benefit remain open.

## Dispatch and world events during the chapter

Use the existing Picture House alarm as the first candidate for an independent police call. Additional candidates include a suspicious vehicle, a business disturbance and a robbery. Their complete branches require planning before implementation.

A call or event can be a small standalone assignment, an entry point into a side story or a source of an optional lead. If dispatch and direct exploration reveal the same incident, they refer to one mission record. Resolving it once closes both entry points and awards its reward once.

Calls can appear while traveling between completed parts. In an active confrontation, do not replace the current objective with an unrelated call. Explain any genuinely urgent rescue or pursuit before starting it. Default story progression has no hidden countdown for visiting the next location. Deferring a call must not silently delete another story chain.

## Journal and saved progress

Use the [three investigation views](investigation-menus.md). Available work appears on the Station Case Board, accepted cases and history in the Detective Notebook, and live dispatch responses on the proposed Field Command Board. These share the pause menu and mission records.


Each mission records its own completed parts, current lead, discovered clues, choices, available branches and reward status. The journal shows the known next step, location or search area and a short recap. Completed unique missions remain in the history. Repeatable police calls receive separate incident records.

Tracking one mission changes navigation and the displayed objective. Other missions retain their progress. Required evidence remains associated with its case so inventory limits cannot erase the path forward. Save completed parts and choices using the agreed checkpoint rules. A retry restores the active encounter's starting state and preserves other completed parts. Reloading should show which leads are available again.

An arrest, escape, death or destroyed clue needs a valid next step. Authored fallback information can move the case onward while recording what happened. Test mission switching, reloading, unique rewards, alternate entry points and encounter retries when this is implemented.

## Scope of this planning step

Write Chapter One and its decision branches before expanding production. The first combined implementation should prove one main story chain, one optional chain and the dispatch entry flow in a reviewable area. Additional factions, locations and narrative layers can be added after that slice works.
