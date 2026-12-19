"""Build a development download without changing the player archives."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

viewer = Path(__file__).resolve().parents[1]
archive = viewer / 'developer/Developer-Cast.zip'
files = [viewer / path for path in ('dev-dist/Deputy.html', 'cast-dist/Cast.html', 'cast-dist/music.html', 'town-dist/Town.html')]
files.append(viewer.parent / 'docs/mechanics/controls.html')
if b'developerTools' not in files[0].read_bytes():
    raise ValueError('Expected the development menu')
with ZipFile(archive, 'w', ZIP_DEFLATED) as bundle:
    for path in files:
        bundle.write(path, path.name)
    bundle.writestr('Readme.txt', '''MISSISSIPPI DELTA - DEVELOPMENT BUILD
Extract all HTML files into the same folder.
Open Deputy.html in Chrome or Edge and choose Developer Tools for cast review and Music Studio.
Open controls.html for the Chapter One keyboard, Xbox and PlayStation diagrams.
Use Main menu to return. This package is separate from the player downloads.
''')
with ZipFile(archive) as bundle:
    assert all(bundle.read(path.name) == path.read_bytes() for path in files)
