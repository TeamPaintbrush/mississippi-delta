"""Turn raw OpenStreetMap roads into an unnamed road template (JSON + SVG preview).
Data (c) OpenStreetMap contributors, ODbL. Names are dropped on purpose: this is shape only."""
import json, math, collections, pathlib, sys
here = pathlib.Path(__file__).parent
# usage: python build_template.py [name lat lon]   (raw file is <name>/osm-raw.json)
name, LAT0, LON0 = (sys.argv[1], float(sys.argv[2]), float(sys.argv[3])) if len(sys.argv) > 3 else ('', 34.1825, -90.5825)
here = here / name if name else here
raw = json.loads((here / 'osm-raw.json').read_text(encoding='utf-8'))
KX = 111320 * math.cos(math.radians(LAT0)); KY = 110540
BX, BZ = 1500, 1450
def pt(g): return [round((g['lon'] - LON0) * KX, 1), round(-(g['lat'] - LAT0) * KY, 1)]   # x east, z south
# kind -> (width m, lanes, colour, casing)
ROAD = {'motorway': (22, 4), 'trunk': (20, 4), 'primary': (16, 4), 'secondary': (13, 2), 'tertiary': (10, 2),
        'unclassified': (8, 2), 'residential': (7, 2), 'service': (4.5, 1), 'track': (3.5, 1)}
ways = []; water = []; rail = []
for e in raw['elements']:
    t = e.get('tags', {}); g = [pt(p) for p in e.get('geometry', [])]
    g = [p for p in g if abs(p[0]) <= BX and abs(p[1]) <= BZ]
    if len(g) < 2: continue
    if 'highway' in t:
        h = t['highway'].replace('_link', '')
        if h not in ROAD: continue
        w, ln = ROAD[h]
        if h == 'service' and len(g) < 6: continue
        try: ln = int(t.get('lanes', ln))
        except ValueError: pass
        ways.append(dict(kind=t['highway'], lanes=ln, oneway=t.get('oneway') == 'yes', surface=t.get('surface', ''), bridge='bridge' in t, width=w, pts=g))
    elif 'waterway' in t: water.append(g)
    elif t.get('railway') == 'rail': rail.append(g)
(here / 'road-template.json').write_text(json.dumps(dict(
    source='OpenStreetMap contributors, ODbL', note='Names removed. Local metres: x east, z south, origin at the area centre.',
    roads=ways, waterways=water, rail=rail)), encoding='utf-8')
print(len(ways), 'roads', dict(collections.Counter(w['kind'] for w in ways)))
