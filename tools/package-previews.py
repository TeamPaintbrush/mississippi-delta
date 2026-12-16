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

WASD / arrows: walk
Shift: run
E: look at a nearby doorway
Mouse wheel: zoom
Escape: pause

Atmosphere controls: sunset/night, rain, sound volume, quality,
reduced motion, thunderstorm and an overview.

This study contains eight building exteriors and no mission.
Mobile controls and hardware performance have not been validated.
"""
for name, files in [("Town.zip", [town]), ("Deputy.zip", [menu, town])]:
    output = root / name
    with ZipFile(output, "w", ZIP_DEFLATED) as archive:
        for file in files:
            archive.write(file, file.name)
        archive.writestr("READ-ME.txt", instructions)
    with ZipFile(output) as archive:
        for file in files:
            assert archive.read(file.name) == file.read_bytes()
    print(f"{name}: {output.stat().st_size:,} bytes, verified")
