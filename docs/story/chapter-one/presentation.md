# Chapter One presentation and image plan

**Status — production design draft.** This accompanies the [main case](../chapter-one-the-last-delivery.md) and [activities](activities.md). It defines art to generate and gameplay states to build. These assets are briefs, not a claim that finished images or interfaces already exist. Use the [catalogue](catalogue.json) for IDs.

## Generated location reference

[Chapter One location studies](../../../art/chapter-one-locations.png) shows the nine A01–A09 locations together. It is an original generated art-direction sheet. It is not a screenshot of the current build or a completed set of individual mission-card exports. Architecture, proportions and evidence details still need to match the final playable locations. The sheet uses no suspect portraits or later story reveals.

## Environmental storytelling

Environmental details support what the officer can discover. They do not automatically become evidence. Inspecting an authored clue records its source, discovery and supported conclusion. Distant props remain atmosphere until inspected.

| Detail | Place and visual treatment | What it communicates | Interaction and later state |
| --- | --- | --- | --- |
| E01 — Short delivery | Delta General, six relief crates, an empty loading space and carbon receipt | A shortage exists before anyone explains it | Inspection records C01. A later revisit retains the discrepancy and the grocer's changed dialogue |
| E02 — Flood history | Porch and cottage, waterline on boards, raised furniture and mildew beneath fresh repairs | Recovery is uneven and residents still need supplies | Optional inspection gives local context. No magical link to a suspect |
| E03 — Eli's interrupted stop | Diner, a half-finished coffee and retained phone message | The driver left in a hurry but reached out | C02 records the message. Cups are decoration, not proof of guilt |
| E04 — Garage refuge | Moss Motor, a recently used service bay, stopped clock on the bench and damp tire marks | Someone is waiting inside a working business | Eli appears only after the garage conversation. Tire marks never expose hidden attackers on a board |
| E05 — Empty address | Willow Cottage, boarded window, uncollected mail and a sealed new carton | An address listed as occupied appears abandoned | C07 photographs the label. After collection, the carton is gone and a notice remains |
| E06 — Missing work vehicle | Moss Motor, empty truck parking bay, hook chain and cancelled job slips | Theft affects the mechanic's livelihood | Accepting S01 opens the slip. After recovery the truck or a repair notice occupies the bay |
| E07 — Loading-yard traces | Fenced yard, old crate wrapping, a loose yard tag and tire ruts | People use the service area for loading | C06 points to the truck location. Generic wrapping does not identify the main-case thieves |
| E08 — Incident aftermath | Picture House, marked rear latch and a door camera | A reported alarm requires verification | The camera provides C10. Reported forced entry requires actual damage, not an assumption |
| E09 — Official silence | Station reception, missing-supplies notice and a report tray | Ordinary paperwork can hide consequential choices | Filed ending adds an audit receipt. Surrendered ending leaves a broken-truck report. Retained ending records no official invoice receipt |
| E10 — Visible recovery | Diner rear lane and store frontage | Help and violence change the neighborhood | Remove resolved obstructions, retain sensible damage, and change resident lines after completed incidents |

Use sunset moving into wet evening, intermittent thunder, insects, frogs, Spanish moss, damp wood, muddy tires and warm storefront windows. Time-of-day changes atmosphere, not mission availability. A closed-looking shop with a required clue offers a door interaction, retained message or named fallback contact. Do not force players to wait for a real-time opening hour.

## Local media and conversations

Prepare short original lines that respond to recorded events. Play each story update once, with a replayable notebook transcript when it supplies facts. Ambient repeats need enough spacing to avoid replacing dialogue or radio calls.

| Trigger | Example line | Knowledge limit |
| --- | --- | --- |
| Before accepting M01 | Local radio asks residents to keep drainage ditches clear before the storm | Weather context only |
| M01.2 completed | Grocer says, “I counted them twice. Six. You can look at the slip yourself.” | Receipt discrepancy only |
| M01.4 completed | Server says, “His sister called. He made it home.” | Eli's safe departure only |
| Filed ending | Clerk says, “The receipt is in the book. Someone will have to answer it.” | An audit was requested, not completed |
| Surrendered ending | Supervisor says, “It's entered as a broken truck. Leave the rest with me.” | Official report choice |
| Retained ending | Eli's message says, “Did they give you a receipt for those papers?” | No omniscient accusation |
| S01 completed | Mechanic says, “First time that bay's looked right all week.” | Recovery, with a damaged variant if necessary |
| S02 flagged | Neighbor says, “They finally came for that box. Thank you for writing down the address.” | Collection and report |
| S02 routine | Neighbor says, “The box is gone. Did anybody ask why it kept coming?” | Missing investigation remains visible |

## Three pause-menu views

Escape opens a shared paused menu. The current encounter, traffic, witnesses and disclosed timers stop. Resume returns to the same camera and controls. Use the station board, notebook and field board as three destinations, with shared equipment, settings, save and main-menu access.

### A — Station Case Board

The physical corkboard shows known, available work. Cards show an image, title, source, start location and status. Accepted cards are stamped Taken and link to the notebook. Main, side and police filters organize the available pool. Do not display the whole undiscovered chapter as a web of future reveals.

**Opening state.** M01 is available with dispatch's missing-driver summary and A01. No photo of the envelope, Moss Motor assault or supervisor choice is visible. Optional cards are added only when a resident request or an authored tip is discovered. Received dispatch incidents may also appear here, referencing the same incident record as Field Command.

**Actions.** Inspect, Accept, Track introduction and Open notebook. Accept does not teleport the officer, conclude a briefing or skip travel.

### B — Detective Notebook

A worn notebook holds active and completed cases. A left-page list shows the tracked case, last completed part and total parts. The right page shows current objective, known location, collected evidence, relevant people and the last decision. The player can track another lead without losing progress.

**M01 after part two.** Title The Last Delivery. Progress 2 of 5. Recap “Twenty crates billed. Six received.” Next lead “Ask the server at Magnolia Diner.” Evidence shows C01 only. Moss Motor and the envelope remain undiscovered.

**S01 after part two.** Progress 2 of 5. Next lead “Question the yard contact.” Show C04 and C05 with the discovered loading-yard image. Other missions can remain active and retain their own progress.

**Completed M01.** Show the selected evidence disposition, Eli's safe departure and encounter outcomes. Do not display unchosen endings as things the player knows. Relationships are described through observed behavior, not a fabricated exact loyalty score.

**Actions.** Track lead, Review clue, Read statement and Browse completed. Optional connections between cases appear only when the officer actually discovers the shared reference. The officer's private Swamp Run pressure file is separate from evidence collected for another case.

### C — Field Command Board

A dark paper map and incident panel support dispatch. The map uses actual authored locations and routes. Generated scenery can decorate its frame, but roads and incident markers must be drawn from the playable layout. Calls show reported information, current response state and known unit availability.

**Example received call.** “Picture House alarm. Caller reports someone near the rear door.” Show A07 and a reported search area. Keep the subject's identity and warrant status hidden until verified.

**On scene.** Show the accepted incident, collected statement, verified identity result and requested backup status. An estimate is shown only if there is a real response behind it. Suspect markers require current observation. A known last sighting is labeled as such.

**Actions.** Accept, Defer, Ask another unit when offered, Set route, Request backup and Report outcome. A pending call never overwrites an active mission. A scene handoff closes the incident once and leaves its report in notebook history.

### Interface states and captions

| Situation | Station board | Notebook | Field board |
| --- | --- | --- | --- |
| Undiscovered story | Hidden | Hidden | Hidden |
| Discovered resident request | Available | Contact note only | Known location if reported, with no response invented |
| Accepted story part | Taken | Active with last lead | Tracked location or accepted response where applicable |
| Completed part | Taken | Checkmark, evidence and new lead | Updated next location, no unexplored enemy positions |
| Deferred call | Received card if offered | No false completion | Pending or delegated with clear status |
| Resolved but unfiled incident | Taken | Report pending | Report outcome action |
| Filed unique case | Archived | Completed outcome | Closed incident history |

Keep unavailable actions visibly explained. Do not use disabled Save buttons as an unexplained obstacle. Save at valid checkpoints, and offer Save and exit at a safe point. During a critical encounter, explain that exit will resume from that encounter's checkpoint. Exact key bindings are an implementation detail for a later input pass.

## Image catalogue

All place photographs use original game environments or generated original concepts matched to the current look. Portraits should come from approved in-game character studies. Each image needs a stable identity across all three screens. Mission labels, quantities, plate strings, dialogue and progress are rendered as UI text, so edits and localization do not require repainting evidence.

Use landscape location photos with center-safe subjects. Master 16 by 9 composition can supply 4 by 3 and square crops. Detail images use 4 by 3 with enough margin for a notebook clip. Frames can be transparent layers. Keep important clues within the central 60 percent so corkboard crops remain readable. Export art separately from labels, string connections, status stamps and focus borders.

| Asset | Subject and composition | Used for | First visible |
| --- | --- | --- | --- |
| A01 | Sheriff's office public frontage, county cruiser, evening notice lamp | M01 invitation and station location | Chapter opening |
| A02 | Delta General storefront, six plain relief crates in a loading space, rain reflections | Main shipment lead, store incidents and E01 | M01 accepted or store discovered |
| A03 | Magnolia Diner frontage, warm window, wet pavement, no identifiable suspect | Message lead, diner call and worker event | Diner lead or direct discovery |
| A04 | Moss Motor garage entrance, workshop light and empty tow-truck bay | Driver lead and mechanic request | Garage lead or direct discovery |
| A05 | Neighbor's porch, rocking chair, lamp and flood repair marks | S02 request | Neighbor contacted or server tip |
| A06 | Willow Cottage exterior, boarded window and sealed carton | S02 address investigation | S02.1 complete or address inspected |
| A07 | Picture House public frontage and rear-lane inset | D01 reported alarm | Call received or scene observed |
| A08 | Fenced loading yard, service-bay door, muddy approach | S01 contact and vehicle recovery | S01.2 complete or yard discovered |
| A09 | Town-edge lay-by, stranded sedan with light steam, clear road shoulder | W01 motorist assistance | Motorist discovered |
| A10 | Carbon receipt close-up on counter, ample blank detail space | C01, C05 and C08 as separately labeled records | Respective clue collected |
| A11 | Original voice-message player or phone on a diner counter | C02 playback and transcript | M01.3 interaction |
| A12 | Sealed manila envelope on a workbench, photograph partly enclosed | C03 protected evidence | Eli hands it over |
| A13 | Plain tow truck and keys, three-quarter view inside garage yard | S01 vehicle description and recovery | S01.1 accepted |
| A14 | Sealed relief carton and attached paper label, damp porch boards | C07 and S02 inspection | Carton inspected |
| A15 | Fictional grayscale door-camera still of an adult near the theater entrance | C10 | Camera reviewed |
| A16 | Close-up of a fictional plate area with blank overlay space | C11 vehicle check | Plate observed and checked |
| A17 | Incident statement form with empty fields and pen | C04 job slip, C06 yard tag, C09 testimony, C12 and C13 reports | Each record obtained |
| A18 | Store till and scattered receipt rolls behind solid counter cover | D04 aftermath evidence | Robbery resolved, not call invitation |
| A19 | Handcart and plain cartons blocking part of the store curb lane | W02 discovered event | Cart spill observed |
| A20 | Diner service lane, delivery worker's trolley and warm rear lamp | W03 discovered scene | Event observed |
| F01 | Weathered cork surface, dark timber, brass pin details, separate string layer | Station board frame | Pause menu |
| F02 | Open worn notebook, blank pages and subtle paper tabs | Notebook frame | Pause menu |
| F03 | Dark incident-card frame over damp street atmosphere, blank map area | Field board frame | Pause menu |

A01–A09 form the first location-art batch. A10–A20 provide evidence and event details. F01–F03 are interface frames. No portrait of an undiscovered suspect is generated merely to fill a card. The identity in A15 comes from the authored call instance and should be rendered from the actual model where possible.

### Reusable generation brief

Original Mississippi Delta police drama. Gritty textured Southern small-town environment, angled cinematic composition, damp brick and timber, subdued moss green, tobacco brown, charcoal, cream paper and amber light. Cypress and Spanish moss where appropriate. Match the approved rural US cruiser style. No science-fiction equipment or glowing interface rings. Exclude readable signs and evidence numbers from the image and overlay them in the application. No plot spoilers, future suspect faces or copyrighted game assets.

Use that style plus each subject description as a starting brief. Generated photos are concepts until checked against the actual model, building, map and evidence facts. A generated sheet is a reference for composition. Individual production cards need consistent final exports and crops.

## Art and build handoff

Build screens from case records and discovered clues rather than painting a complete interface into one image. Use A01 for the unopened main case, A03 after the diner lead and A12 only after receiving the envelope. One image can appear in multiple views without representing duplicate evidence.

Prepare a review capture for the opening board, M01 at 2 of 5, S01 at 2 of 5, a received D01 call, an on-scene warrant check and each final M01 disposition. Check readability at a normal PC window size, keyboard focus, text wrapping, hidden information and pause behavior. The content catalogue and briefs are ready for this implementation pass. Final art and the combined mission system still need production and playtesting.
