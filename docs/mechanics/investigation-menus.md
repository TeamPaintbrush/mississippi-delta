# Investigation boards and pause menu

**Status — first playable pause views.** The user chose to use all three visual concepts. The Station Case Board represents available missions. The Detective Notebook holds current and past missions. The Field Command Board is proposed here as the live dispatch and response view. Press Escape in Play or Explore Town. The station board switches between leads in the shared shift. The notebook shows completed dialogue, the current lead, the officer’s last saved story choice and up to eight filed patrol reports. Field Command opens the radio and tracks the curb incident after discovery. Partial cases resume per officer. Location photos use the concept sheet. The [field map](../story/chapter-01-the-last-delivery/field-preview.png) uses current street coordinates for the officer and available leads. Select a pin to review assignments at that point. Evidence trails in the notebook reveal connections as each step closes. The larger town and road routing remain planned.

[Station Case Board in the PC prototype](../story/chapter-01-the-last-delivery/station-preview.png)

## Shared pause menu

Escape pauses single player gameplay and opens a menu with three main destinations, Station Case Board, Detective Notebook and Field Command Board. Resume, equipment, settings, saving and main menu remain accessible. Save availability follows the existing checkpoint rules. Opening this menu pauses active simulation and countdowns.

The three views share mission records. Accepting a mission, following a lead or resolving a call updates every relevant view. The screens preserve the player's selected case when switching views. Show discovered information and current leads, keeping future plot details concealed.

## Station Case Board — available work

Use the physical corkboard, pinned photographs, notices and red string from concept A. Show discovered missions that the player can take, including story assignments, optional resident requests and known opportunities. Cards identify who requested the work, where it starts and what is currently known. Filters can distinguish story, side stories and available police assignments.

Selecting a card explains the assignment and offers Accept or Track introduction as appropriate. Accepting it creates an active notebook entry. Once accepted, the card shows Taken and links to that entry. Unresolved parts of an accepted chain are tracked in the notebook. Unknown missions and undiscovered suspects are not exposed.

The physical station board can open this same view when the player visits the office. Access from the pause menu is available in the field, so accepting known work does not automatically require another trip to the station. Story scenes can still have a specific briefing location.

## Detective Notebook — current and past missions

Use concept B's worn notebook, paper tabs, clipped photographs and handwritten notes. Active entries show the mission's completed parts, present lead, clues, witness statements, decisions and last known location. Completed entries show the recorded outcome, relevant people and evidence disposition. A five-part story can remain at part two while the player pursues other work.

The player can Track next lead, review evidence, revisit an earlier note and filter active or completed cases. Optional stories and main missions retain independent progress. Tracking a different case changes navigation without discarding the previous one. Named suspects and locations appear only after discovery.

This notebook is the player's mission history. The existing Swamp Run case file is a record of evidence against the deputy. If brought into the combined menu later, that pressure record needs a clearly identified section such as Evidence against you so it cannot be mistaken for the investigation being conducted.

## Field Command Board — dispatch and response

**Recommended role.** Use concept C's cinematic street overlay for live police operations. A map and incident list show received calls, locations or reported search areas, caller information and priority when established. Incident details show what the officer actually knows. Pending backup shows its status or estimated arrival when the current systems provide it.

Actions can include Accept call, Set route, Request backup and Report outcome. Deferring or passing a call to another unit depends on authored availability. A busy or unavailable unit must have an explicit state. The interface does not imply that unimplemented transport, medical teams or a complete unit simulation already exists.

Call states progress through received, accepted, responding, on scene, report pending and closed where applicable. A caller's report can prove incomplete or wrong. The view must not reveal every suspect, concealed criminal or unknown crime on the map. It can record a player-observed event and link it to an existing dispatch incident.

A received but unaccepted call appears here. It may also be offered on the Station Case Board. Accepting it adds a notebook entry. The live response stays visible here until closed, after which its outcome remains in notebook history. Both entry points refer to one incident and one reward.

## Chapter One content handoff

The [completed design package](../story/chapter-01-the-last-delivery/plan.md) and [mission catalogue](../story/chapter-01-the-last-delivery/catalogue.json) define the cards, parts and clues. The [presentation plan](../story/chapter-01-the-last-delivery/presentation.md) assigns each image, its discovery timing and the exact review states for all three screens. The catalogue is a planning source. It is not connected to the running game yet.

## Chapter One example

1. The Station Case Board offers The Last Delivery and any discovered optional assignment.
2. Accepting The Last Delivery opens a notebook entry with the missing-driver report and first lead.
3. After checking Delta General, the notebook records the receipt discrepancy and the diner lead.
4. A Picture House alarm arrives on the Field Command Board. Accepting it starts that response without erasing the delivery investigation.
5. Filing the alarm report closes the live incident and leaves its outcome in the notebook.
6. The player tracks The Last Delivery again or follows the next part of the mechanic's optional story.

## Visual direction and scope

Keep all three identities while sharing weathered cream paper, charcoal, moss green, aged brass and amber selections. Use readable labels and status marks alongside color. Corkboard prioritizes discovering work, notebook prioritizes remembering and continuing it, and field board prioritizes responding to current incidents.

These roles are recorded for review. The user assigned the first two roles and invited a recommendation for the third. Layout, exact keys, filters and dispatch actions are proposed details. The generated concept sheet contains illustrative names and details that do not approve new characters, places or plot facts.
