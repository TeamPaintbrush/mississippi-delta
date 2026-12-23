"""Package the built, self-contained HTML previews from the repository root."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
menu = root / "viewer/dist/Deputy.html"
town = root / "viewer/town-dist/Town.html"
instructions = """MISSISSIPPI DELTA - PC PREVIEW

Extract all files before opening them.
Open Town.html in Chrome or Edge to walk the block.
Open Deputy.html, if included, for the menu and character viewer.

Open controls.html for the Chapter One keyboard, Xbox and PlayStation diagrams.
Press a controller button to connect. Left stick moves, A / Cross interacts,
Menu / Options pauses. In Combat the right stick aims and RT / R2 fires.

M: open the Bayou Main Street map. Gold marks your position. Esc returns.
WASD / arrows: walk
T: talk to a nearby resident or staff member
V: enter a nearby cruiser or exit when stopped. W/S forward and reverse, A/D steer while moving, Space brake. Hold a turn in clear space for a U-turn.
G: stop and request recovery of your disabled vehicle or a wreck within 14 m. Allow three seconds.
L: cycle emergency lights, lights with siren, and off while driving.
R: dispatch and reports in Play and Explore Town. E: work the call at Bayou Picture House.
R also offers traffic stops and queued combat arrests. E at the brown sedan checks ID.
B calls backup. Press E to search each person and choose individual dispositions in Holding.
I opens duty bags, payroll, contacts and the motor pool. Use it outside Willow Cottage or
the Porch on Main to store cash or product. Arrest records appear in the Detective Notebook.
Between calls use I to drive district roads. W/S drive, A/D steer, Space brakes.
P starts a pursuit near the station. Stay within 11 m for two seconds with lights on.
During a pursuit, a glancing front-to-rear quarter collision can spin out the fleeing car.
Wait for the driver to surrender, brake within 12 m and press E for custody. R repairs your cruiser.
B requests county and state units. An amber ring marks the last sighting during a search.
Watch the freight yard on the east side, the mill road on the west and the levee to the boat ramp.
L lights, E traffic stop or vehicle interaction, R repair, F fuel, Esc return.
Personal booking: bring the cruiser east, verify the warrant, cuff and search with E.
E at the cruiser loads the passenger. V enters, S reverses west. Stop at the office.
V exits. E unloads, enters the office, books at Reception and places in Holding.
E again for transfer or court release. R files the report.
Shift: run
E: interact at a door or room sign
F: toggle light
Mouse wheel: zoom
Escape: pause and review the Station Case Board, Detective Notebook and Field Command Board.

Atmosphere controls: sunset/night, rain, sound volume, quality,
reduced motion, thunderstorm and an overview.

Choose Play or Explore Town for a shared shift. Escape opens case tracking.
Cases save at completed steps per officer in this browser. Re-enter at the station.
Select a completed case in the notebook to replay it.
At Moss Motor, press X while aiming to order surrender, B for backup, or click to fire.
Hold T near injured Eli. Enter hands off a clear scene. Stay close as he walks west.
If the runner escapes, stay with Eli or follow through the alleys, Depot Street or containment.
Cross the yellow stripes after each ambush. Depot Street uses the south gate. Enter at Warehouse 41.
Escape pauses. Resume saved legs with E outside the station or at Moss Motor.
Afterward, ask the mechanic about the missing tow truck. Three hits disable it.
Drive it back with S, stop near Moss Motor and press V, or use R for dispatch. E files the recovery.
Choose numbered pins in Field Command. Review Evidence trail in the notebook.
Choose Combat in Deputy.html for Last Light. Choose your character and sidearm first in Characters.
WASD move, Shift run, C crouch, mouse aim, left click or hold to fire, R reload, Esc pause.
H draw or holster, F weapon light, Q switch pistols after winning Last Light.
Z warn civilians. A 911 witness call speeds up backup. Reposition if the officer holds fire.
X order surrender, B request backup, hold E nearby to cuff, G collect weapons.
Watch for REACHING and MOVEMENT before a concealed suspect reveals a weapon.
In Explore Town use T after a siren or storm to ask a nearby witness what happened.
Hold M while stationary for first aid. After combat hold T near a downed suspect to stabilize them.
Walk over AID cases for kits. The field pouch adds one starting kit.
When the street is clear, Enter hands off unfinished work.
I opens inventory. Gear shows supplies and Evidence lists recovered weapons.
First clears save locally per officer. Retry restores starting supplies.
Export before moving the game. Import a later checkpoint for the same officer before a fight.
Walk over AMMO boxes to refill the active pistol's reserve. Press R to load it.
Dodge or duck when AIM appears. Use crates and the center car for cover.
Choose Swamp Run in Explore Town to try the deputy storage route.
G packs the bag. G at the locker on the left saves it, or G at the cruiser stows it.
E at the locker before packing transfers one stored bag to the cruiser.
V enters the cruiser. A selects Main Street, D the swamp road. Hold W to drive.
T reassures the mechanic after packing. J pauses to inspect suspicion and evidence.
F recovers a landing photo at the locker. At 65, crews can take the load on their road.
R resumes a saved trunk or starts a new trip. Storage is local to this browser.
Town.html opens directly in free roam.
Mobile controls and hardware performance have not been validated.
"""
for name, files in [("Town.zip", [town]), ("Deputy.zip", [menu, town])]:
    files.append(root / "docs/mechanics/controls.html")
    output = root / name
    with ZipFile(output, "w", ZIP_DEFLATED) as archive:
        for file in files:
            archive.write(file, file.name)
        archive.writestr("READ-ME.txt", instructions)
    with ZipFile(output) as archive:
        for file in files:
            assert archive.read(file.name) == file.read_bytes()
    print(f"{name}: {output.stat().st_size:,} bytes, verified")
