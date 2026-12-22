"""Draws swamp-crossing-map.svg and .html: Swamp Crossing on a planning grid, with the mission bases
and the room kept for them to grow. Units are the game's metres (x east, z south).

The lots, streets, districts and piers are read straight from viewer/town/crossing-plan.js with Node,
so this map cannot drift from the playable town. Run (repo root): python docs/world/locations/swamp-crossing/maps/build_swamp_crossing_map.py
"""
import json, math, random, subprocess
from pathlib import Path
from xml.sax.saxutils import escape

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
R = random.Random(41)

# ---------------------------------------------------------------- the game's own plan
JS = """import {crossingLots,avenues,lanes,piers,districts} from './crossing-plan.js'
console.log(JSON.stringify({lots:crossingLots,avenues,lanes,piers,districts}))"""
plan = json.loads(subprocess.run(['node', '--input-type=module', '-e', JS], cwd=ROOT / 'viewer/town',
                                 capture_output=True, text=True, check=True, encoding='utf-8').stdout)
LOTS, AVENUES, LANES, PIERS, DISTRICTS = plan['lots'], plan['avenues'], plan['lanes'], plan['piers'], plan['districts']
for l in LOTS: l['name'] = l.get('name') or None
assert len(LOTS) == 160

# ---------------------------------------------------------------- planning grid
CW, CH = 96, 80                       # one block: lane to lane, avenue to avenue
GX0, GZ0 = LANES[0] - 4 * CW, AVENUES[0] - 3 * CH   # -818, 190
COLS, ROWS = 13, 10                   # A..M, 1..10
BUILT_C0, BUILT_R0 = 4, 3             # built blocks are columns E..I and rows 4..7
S = 1.35
W_U, H_U = COLS * CW, ROWS * CH
def X(x): return (x - GX0) * S
def Y(z): return (z - GZ0) * S
def addr(x, z):
    c, r = int((x - GX0) // CW), int((z - GZ0) // CH)
    return chr(65 + c) + str(r + 1)
def cell_rect(a, b):                  # 'H4','I4' -> x0,z0,x1,z1
    def one(s): return ord(s[0]) - 65, int(s[1:]) - 1
    (c0, r0), (c1, r1) = one(a), one(b)
    return GX0 + c0 * CW, GZ0 + r0 * CH, GX0 + (c1 + 1) * CW, GZ0 + (r1 + 1) * CH

def smooth(pts, n=12):
    p = [pts[0]] + pts + [pts[-1]]; out = []
    for i in range(1, len(p) - 2):
        for k in range(n):
            t = k / n
            f = lambda a, b, c, d: .5 * ((2*b) + (-a+c)*t + (2*a-5*b+4*c-d)*t*t + (-a+3*b-3*c+d)*t**3)
            out.append((f(p[i-1][0], p[i][0], p[i+1][0], p[i+2][0]), f(p[i-1][1], p[i][1], p[i+1][1], p[i+2][1])))
    out.append(pts[-1]); return out
def blob(cx, cz, rx, rz, n=16, jit=.14):
    pts = [(cx + math.cos(a) * rx * (1 + R.uniform(-jit, jit)), cz + math.sin(a) * rz * (1 + R.uniform(-jit, jit)))
           for a in (i * 2 * math.pi / n for i in range(n))]
    ring = pts[-2:] + pts + pts[:2]
    return smooth(ring, 6)[12:-12]
def inside(poly, x, z):
    c = False
    for (a, b), (p, q) in zip(poly, poly[1:] + poly[:1]):
        if (b > z) != (q > z) and x < (p - a) * (z - b) / (q - b) + a: c = not c
    return c

layers = {k: [] for k in ('ground', 'swamp', 'water', 'cells', 'roads', 'shadow', 'lots', 'trees', 'grid', 'reserve', 'bases', 'labels')}
def pl(layer, pts, color, w, extra='', cap='round'):
    s = ' '.join(f'{X(x):.0f},{Y(z):.0f}' for x, z in pts)
    layers[layer].append(f'<polyline points="{s}" fill="none" stroke="{color}" stroke-width="{w*S:.1f}" stroke-linecap="{cap}" stroke-linejoin="round" {extra}/>')
def pg(layer, pts, fill, stroke='none', sw=0, extra=''):
    s = ' '.join(f'{X(x):.0f},{Y(z):.0f}' for x, z in pts)
    layers[layer].append(f'<polygon points="{s}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>')
def rect(layer, x0, z0, x1, z1, fill='none', stroke='none', sw=1, extra='', rx=0, title=''):
    t = f'<title>{escape(title)}</title>' if title else ''
    layers[layer].append(f'<rect x="{X(x0):.0f}" y="{Y(z0):.0f}" width="{(x1-x0)*S:.0f}" height="{(z1-z0)*S:.0f}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}>{t}</rect>')
def text(layer, x, z, s, size=12, bold=False, color='#2b2a1f', anchor='middle', halo='#f3ecd2', extra=''):
    layers[layer].append(f'<text x="{X(x):.0f}" y="{Y(z):.0f}" font-size="{size}" fill="{color}" text-anchor="{anchor}"{" font-weight=\"bold\"" if bold else ""} '
                         f'style="paint-order:stroke;stroke:{halo};stroke-width:3.5px" {extra}>{escape(s)}</text>')

# ---------------------------------------------------------------- the mission bases and room to grow
# rect = x0,z0,x1,z1. Cells are the planning-grid blocks each base uses.
BASES = [
 dict(id='0', name='Bridge and causeway', stage='Stage 0', color='#4a7f93', cells='I1–J3', rects=[(22, 193, 70, 426)],
      struct='None. Open approach with reed islands and rail posts.',
      obstacle='One plank road over open water, watched from the gas station.',
      ways='Cross at night without lights, drive fast, go under the bridge by boat, or wade the reed islands.',
      room='A 48 m wide strip along Gin Road, about 235 m long, is kept free of buildings. Reed islands and cypress sit either side.',
      grow='The flanking swamp (E1–L3) is reserved for boat routes. No building goes within 20 m of the road.'),
 dict(id='1', name='Gas station', stage='Stage 1', color='#c0562f', cells='H4–I4', rects=[(-146, 430, 58, 510)],
      struct='Abandoned gas station, bait shop (open), farm stand, 2 empty houses.',
      obstacle='A wreck and a chain block the road. A lookout watches the causeway.',
      ways='Push through, climb the canopy, or wade around.',
      room='Two Town Edge blocks, 204 × 80 m. The gas station and its forecourt sit at the Gin Road end, so the chain point has room.',
      grow='The east bank (J4) gives a second approach and a roadblock yard without touching the town.'),
 dict(id='2', name='Tire and junk row', stage='Stage 2', color='#8a6a2f', cells='H5–I5', rects=[(-146, 510, 46, 590)],
      struct='2 tire shops, scrapyard shed, auto garage, welding shop, trailer.',
      obstacle='A maze of tire stacks and dead cars. Ambushers and dogs.',
      ways='Weave through, topple a stack for cover, or cut through the garage.',
      room='Two blocks of workshop lots. The mid-block service lane (z 550) is Junk Alley. Keep it free of new lots.',
      grow='Garage and trailer have no lot yet. Spare workshop lots are marked. The yard can spill into the open lots of H6.'),
 dict(id='3', name='Old main street', stage='Stage 3', color='#6b4a8a', cells='G5–G6', rects=[(-242, 510, -146, 670)],
      struct='Boarded general store, closed bank, juke joint, laundry, barber, 4 empty storefronts.',
      obstacle='An open street under rooftop shooters. A long-range shooter and regulars.',
      ways='Go building to building, or cross behind the school bus.',
      room='Two blocks either side of the paved avenue (z 590). All five named shops and four spare storefront lots are inside.',
      grow='The school bus is one block west (F6), not here. Move it or treat F6 as this street\'s west end.'),
 dict(id='4', name='Sunken quarter', stage='Stage 4', color='#2f7a5a', cells='F5–F6, H7', rects=[(-338, 510, -242, 670), (-146, 670, -50, 750)],
      struct='7 flooded houses, collapsed church, school bus, pump shed.',
      obstacle='The street is gone. Knee to waist deep water. Concealed suspects.',
      ways='Fallen planks, porch roofs or a small boat.',
      room='F6 holds the chapel, pump house, bus and a water strip at z 630. F5 (Cypress Row) is a dry buffer.',
      grow='H7 is a second Sunken Quarter pocket in the game plan. Keep it, or hand it to another base.'),
 dict(id='5', name='Hunting lodge', stage='Stage 5 · boss', color='#a3263a', cells='E5–E6 (+ D5–D6 reserved)', rects=[(-434, 510, -338, 670), (-530, 510, -434, 670)],
      struct='Lodge, boat shed, skinning shed, generator hut, watch tower.',
      obstacle='One walkway and a watch tower. Russ Cade, loyal guards and an escape boat.',
      ways='Cut the generator for darkness, come by water, or walk in and deal.',
      room='Built today: the lodge, generator hut and boat shed on E5–E6 (96 × 160 m). A boss compound needs more.',
      grow='D5–D6 (96 × 160 m) is reserved on the water side for the tower, the walkway, a boat landing and an escape route.'),
 dict(id='G', name='Ghost hamlet (optional)', stage='Side area', color='#6d7d3b', cells='E4–F4', rects=[(-434, 430, -242, 510)],
      struct='5 empty houses on a dirt loop beside a creek.',
      obstacle='One way in and out. An ambush here has no escape.',
      ways='Back water by boat, or the rough dirt loop.',
      room='16 vacant cabins stand here today, 11 more than the plan needs.',
      grow='The Delta Loop concept puts Hollow Creek east of town. J5–L6 is reserved for it. Pick one place.'),
 dict(id='P', name='Bayou Point and piers', stage='Back water start', color='#287a8a', cells='E7–G8', rects=[(-434, 670, -146, 832)],
      struct='2 piers, water tower, ferry office. Stilt boathouse and ferry shack still to add.',
      obstacle='Planks break under fire. Boats are the way round to the lodge.',
      ways='Boat chase, quiet approach by water, stash in the sheds.',
      room='24 lots plus both piers (z 757–823) and the water tower at (-291, 766).',
      grow='Rows 9–10 are open bay for more piers and the ferry. The back-water creek runs up the west edge (C–D).'),
]
# Room kept for growth. kind: build = buildings allowed, water = boats only, road = highway corridor.
RESERVES = [
 dict(id='RW', name='West shore', cells=('C4', 'D8'), kind='build', color='#a3263a',
      text='Lodge compound, creek landing, hunting grounds and the back-water route. Dry enough to build on.'),
 dict(id='RE', name='East bank', cells=('J4', 'L8'), kind='build', color='#b8741a',
      text='County road to Bayou Main Street, a dirt road to Hollow Creek (concept ghost hamlet) and a roadblock yard east of the gas station.'),
 dict(id='RS', name='South bay', cells=('B9', 'L10'), kind='water', color='#287a8a',
      text='Open bay for longer piers, the ferry (Map 08) and boat chases.'),
 dict(id='RN', name='Causeway swamp', cells=('E1', 'L3'), kind='water', color='#4a7f93',
      text='Reed islands and open water either side of the causeway. Boats only. No buildings.'),
 dict(id='RH', name='Far west', cells=('A1', 'B8'), kind='road', color='#555',
      text='Highway 61 corridor and the truss-bridge approach from Town at the Water.'),
]
EDGES = [  # where this map meets the rest of the Delta Loop
 ('N', 46, 196, 'Gin Road to Bayou Main Street (built)', '#2b5964'),
 ('E', 424, 530, 'Dirt road to Hollow Creek and the loop (proposed)', '#8a5a12'),
 ('W', -812, 520, 'Highway 61 and the truss bridge toward Town at the Water (proposed)', '#555'),
 ('S', 150, 984, 'Highway 61 along the bay (proposed)', '#555'),
]

# ---------------------------------------------------------------- the 40 structures from swamp-crossing.md
DOC = []   # (stage, area/district, structure, game name or None, role)
def doc(stage, area, rows):
    for r in rows: DOC.append((stage, area) + r)
doc('1', 'Town Edge', [('Abandoned gas station', 'LAST GAS', 'Lookout. Stop the radio call and later stages get easier.'),
    ('Bait shop (open)', 'LIVE BAIT', 'Shopkeeper who points the way or warns the gang.'), ('Farm stand', 'FARM STAND', 'Cover and loot at the town edge.'),
    ('Empty house', None, 'Cover.'), ('Empty house', None, 'Cover.')])
doc('2', 'Tire & Junk Row', [('Tire shop', 'TIRE WORKS', 'Tire stacks to topple for cover.'), ('Tire shop', 'RETREADS', 'Ambushers among the wrecks.'),
    ('Scrapyard shed', 'SCRAP METAL', 'Dead cars and dogs.'), ('Auto garage', None, 'Cut-through between the street and Junk Alley.'),
    ('Welding shop', 'WELDING', 'Hazard: gas bottles.'), ('Trailer', None, 'Dirt-lot cover.')])
doc('3', 'Old Main Street', [('Boarded general store', 'GENERAL STORE', 'Long-range shooter position.'), ('Closed bank', 'CLOSED BANK', 'The only brick building. Rooftop shooter.'),
    ('Juke joint', 'JUKE JOINT', 'Regulars. Cash.'), ('Laundry', 'LAUNDRY', 'Cover.'), ('Barber', 'BARBER', 'Cover.')] + [('Empty storefront', None, 'Cover.')] * 4)
doc('4', 'Sunken Quarter', [('Flooded house', None, 'Concealed suspects. Splashes give you away.')] * 7 +
    [('Collapsed church', 'CHAPEL', 'Cover above the water.'), ('School bus', 'BUS', 'Cross behind it.'), ('Pump shed', 'PUMP HOUSE', 'Dry stand and loot.')])
doc('5', 'Hunting Lodge', [('Lodge', 'HUNTING LODGE', 'Russ Cade and loyal guards.'), ('Boat shed', 'BOAT SHED', 'Escape boat. Hijacked loads.'),
    ('Skinning shed', None, 'Guards and loot.'), ('Generator hut', 'GENERATOR', 'Cut it for darkness.'), ('Watch tower', 'TOWER', 'Sees the walkway.')])
doc('G', 'Ghost Hamlet', [('Empty house', None, 'Safe house or gang stash.')] * 5)
assert len(DOC) == 40

lot_by_name = {l['name']: l for l in LOTS if l['name']}
used = set()
def free_lots(area, kind=None, near=None):
    c = [l for i, l in enumerate(LOTS) if l['area'] == area and not l['name'] and i not in used and (kind is None or l['type'] == kind)]
    if near: c.sort(key=lambda l: math.hypot(l['x'] - near[0], l['z'] - near[1]))
    else: c.sort(key=lambda l: (l['vacant'] is False, l['x'], l['z']))
    return c
assign = []   # dict per structure: lot index or point
for stage, area, struct, name, role in DOC:
    item = dict(stage=stage, area=area, struct=struct, role=role, name=name, lot=None, point=None, status='built')
    if name == 'BUS': item.update(point=(-303, 601), status='prop')
    elif name == 'TOWER': item.update(point=(-446, 596), status='to add')
    elif name:
        item['lot'] = LOTS.index(lot_by_name[name])
    else:
        kind = {'Auto garage': 'workshop', 'Trailer': 'workshop', 'Empty storefront': 'store'}.get(struct)
        if struct == 'Skinning shed':
            pick = free_lots(area, near=(lot_by_name['GENERATOR']['x'], lot_by_name['GENERATOR']['z']))[0]
        else:
            pick = free_lots(area, kind)[0]
        item['lot'] = LOTS.index(pick); item['status'] = 'proposed'
        if struct in ('Empty house', 'Flooded house', 'Empty storefront'): item['status'] = 'existing'
    if item['lot'] is not None: used.add(item['lot'])
    assign.append(item)
needed = [a for a in assign if a['status'] in ('proposed', 'to add')]

# ---------------------------------------------------------------- ground, water, swamp
pg('ground', [(GX0, GZ0), (GX0 + W_U, GZ0), (GX0 + W_U, GZ0 + H_U), (GX0, GZ0 + H_U)], '#d3d99f')
north_water = blob(46, 332, 330, 92, 20, .1)
south_bay = [(GX0 - 20, 782), *smooth([(-700, 800), (-590, 786), (-470, 800), (-300, 790), (-150, 804), (0, 790), (200, 796), (330, 780), (440, 792)], 8), (GX0 + W_U + 20, 790),
             (GX0 + W_U + 20, 910), *reversed(smooth([(-700, 905), (-500, 915), (-200, 900), (100, 914), (300, 902), (440, 908)], 8)), (GX0 - 20, 905)]
creek = smooth([(-470, 800), (-486, 740), (-478, 690), (-492, 640), (-482, 590), (-496, 540), (-470, 490), (-452, 440), (-430, 400)], 10)
pg('water', north_water, '#8dbcc0', '#3e6d78', 3)
pg('water', south_bay, '#8dbcc0', '#3e6d78', 3)
pl('water', creek, '#3e6d78', 15, 'stroke-dasharray="14 8" opacity=".85"'); pl('water', creek, '#8dbcc0', 11, 'stroke-dasharray="14 8" opacity=".9"')
land = (-560, 400, 170, 782)
rect('ground', *land, fill='#dfe5b4', stroke='#9aa474', sw=1.5, rx=4)
for cx, cz, rx, rz in [(-640, 330, 130, 60), (-700, 700, 110, 90), (330, 620, 90, 80), (300, 360, 110, 50), (-120, 240, 90, 36)]:
    poly = blob(cx, cz, rx, rz, 12, .2)
    pg('swamp', poly, '#a3b284', '#6f8156', 1.5)
    for _ in range(24):
        a, r = R.random() * 6.28, R.random()
        x, z = cx + math.cos(a) * rx * r * .85, cz + math.sin(a) * rz * r * .85
        layers['swamp'].append(f'<path d="M{X(x):.0f} {Y(z):.0f} l-3 -8 M{X(x):.0f} {Y(z):.0f} l0 -10 M{X(x):.0f} {Y(z):.0f} l3 -8" stroke="#5d6e46" stroke-width="1.4" fill="none"/>')

# ---------------------------------------------------------------- planning cells
DIST_TINT = {'Ghost Hamlet': '#8f9a6a', 'Pine Camp': '#a8b878', 'Town Edge': '#d9b08a', 'Hunting Lodge': '#c98c8c', 'Cypress Row': '#9bb59a',
             'Old Main Street': '#b9a0d0', 'Tire & Junk Row': '#c9b46c', 'Sunken Quarter': '#6fb0a0', 'Cotton Lane': '#d3c79a',
             'East Bank': '#d6b87a', 'Bayou Point': '#7fb4c4'}
cells = {}
def cell_of(c, r): return chr(65 + c) + str(r + 1)
for r in range(ROWS):
    for c in range(COLS):
        a = cell_of(c, r); x0, z0 = GX0 + c * CW, GZ0 + r * CH
        info = dict(addr=a, x0=x0, z0=z0, kind='open', label='Swamp and forest. Not planned.')
        if BUILT_R0 <= r < BUILT_R0 + 4 and BUILT_C0 <= c < BUILT_C0 + 5:
            d = DISTRICTS[r - BUILT_R0][c - BUILT_C0]
            info.update(kind='built', label=d, district=d)
        elif r < 3 and c in (8, 9): info.update(kind='causeway', label='Causeway approach on Gin Road')
        elif r >= 7 and BUILT_C0 <= c < BUILT_C0 + 3 and r == 7: info.update(kind='piers', label='Piers and water tower')
        cells[a] = info
for res in RESERVES:
    (c0, r0), (c1, r1) = [(ord(s[0]) - 65, int(s[1:]) - 1) for s in res['cells']]
    for r in range(r0, r1 + 1):
        for c in range(c0, c1 + 1):
            a = cell_of(c, r)
            if cells[a]['kind'] in ('open', 'causeway', 'piers'):
                cells[a].update(reserve=res['id'], reserve_name=res['name'], reserve_text=res['text'],
                                label=cells[a]['label'] if cells[a]['kind'] != 'open' else res['name'])
# row 8 is bay edge: the piers cells keep their own label
for a, info in cells.items():
    x0, z0 = info['x0'], info['z0']
    if info['kind'] == 'built':
        layers['cells'].append(f'<rect x="{X(x0):.0f}" y="{Y(z0):.0f}" width="{CW*S:.0f}" height="{CH*S:.0f}" fill="{DIST_TINT[info["district"]]}" opacity=".26" data-cell="{a}"><title>{a} · {escape(info["district"])}</title></rect>')

# ---------------------------------------------------------------- roads from crossing.js
def road(line, kind='dirt', w=9):
    if kind == 'paved':
        pl('roads', line, '#4a5266', w + 1.8, cap='butt'); pl('roads', line, '#9aa3b5', w, cap='butt')
        pl('roads', line, '#e8b854', .5, 'stroke-dasharray="9 7"', cap='butt')
    elif kind == 'plan':
        pl('roads', line, '#7b6f49', w, 'stroke-dasharray="10 8" opacity=".8"', cap='butt')
    else:
        pl('roads', line, '#7b6f49', w + 1.6, cap='butt'); pl('roads', line, '#ebdfb6', w, cap='butt')
for z in AVENUES: road([(-438, z), (52, z)], 'paved' if z in (590, 750) else 'dirt', 10)
for x in LANES: road([(x, 190 if x == 46 else 425), (x, 755)], 'dirt', 9)
road([(46, 190), (46, 306)], 'dirt', 10)
layers['roads'].append(f'<rect x="{X(40):.0f}" y="{Y(306):.0f}" width="{12*S:.0f}" height="{94*S:.0f}" fill="#b08d57" stroke="#4b2a1d" stroke-width="2"><title>Plank bridge</title></rect>')
# proposals
road(smooth([(52, 548), (140, 552), (250, 540), (340, 560), (430, 536)], 8), 'plan', 8)
road(smooth([(-436, 690), (-520, 700), (-640, 690), (-760, 700)], 8), 'plan', 8)
hwy = smooth([(-790, 200), (-768, 400), (-778, 640), (-760, 850), (-640, 935), (-300, 950), (100, 944), (350, 918), (410, 830), (418, 700), (420, 500)], 10)
pl('roads', hwy, '#2c2a26', 10.5, 'stroke-dasharray="26 12" opacity=".75"', cap='butt')
pl('roads', hwy, '#e8c050', .8, 'stroke-dasharray="26 12" opacity=".9"', cap='butt')
for x in PIERS:
    layers['roads'].append(f'<rect x="{X(x-3):.0f}" y="{Y(757):.0f}" width="{6*S:.0f}" height="{66*S:.0f}" fill="#927457" stroke="#4b2a1d" stroke-width="1.5"><title>Pier</title></rect>')
    layers['roads'].append(f'<rect x="{X(x-3.4):.0f}" y="{Y(809):.0f}" width="{6.8*S:.0f}" height="{11*S:.0f}" fill="#8e513a" stroke="#4b2a1d" stroke-width="1.2"/>')
layers['roads'].append(f'<circle cx="{X(-291):.0f}" cy="{Y(766):.0f}" r="{4.2*S:.0f}" fill="#845635" stroke="#4b2a1d" stroke-width="2"><title>Water tower</title></circle>')

# ---------------------------------------------------------------- lots
status_by_lot = {a['lot']: a for a in assign if a['lot'] is not None}
STATUS_FILL = {'built': '#c0562f', 'existing': '#c0562f', 'proposed': '#e8a33a'}
for i, l in enumerate(LOTS):
    x0, z0 = l['x'] - l['w'] / 2, l['z'] - l['d'] / 2
    a = status_by_lot.get(i)
    if a: fill = STATUS_FILL[a['status']]; stroke = '#4b2a1d'; sw = 2.2 if a['name'] else 1.4; dash = 'stroke-dasharray="3 2"' if a['status'] == 'proposed' else ''
    else: fill = '#cdbf9c' if l['vacant'] else '#bd8a62'; stroke = '#6a5a3c'; sw = 1; dash = ''
    tip = (l['name'] or l['type'].title()) + f' · {addr(l["x"], l["z"])} · {l["area"]}' + (' · ' + a['struct'] + ' (' + a['status'] + ')' if a else ' · free lot' + (' (vacant)' if l['vacant'] else ''))
    layers['shadow'].append(f'<rect x="{X(x0)+2.5:.0f}" y="{Y(z0)+2.5:.0f}" width="{l["w"]*S:.0f}" height="{l["d"]*S:.0f}" fill="#0003"/>')
    layers['lots'].append(f'<rect x="{X(x0):.0f}" y="{Y(z0):.0f}" width="{l["w"]*S:.0f}" height="{l["d"]*S:.0f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {dash} data-lot="{i}"><title>{escape(tip)}</title></rect>')
    if l['name']: text('labels', l['x'], l['z'] - l['d'] / 2 - 1.5 if l['side'] < 0 else l['z'] + l['d'] / 2 + 6.5, l['name'].title(), 8.5, True, '#2b1d14', halo='#f6efd6', extra='class="lotname"')
for a in assign:
    if a['point']:
        x, z = a['point']
        if a['name'] == 'BUS':
            layers['lots'].append(f'<rect x="{X(x-4):.0f}" y="{Y(z-1.3):.0f}" width="{8*S:.0f}" height="{2.6*S:.0f}" fill="#c59237" stroke="#4b2a1d" stroke-width="1.6"><title>School bus (prop)</title></rect>')
            text('labels', x, z - 4, 'School bus', 8.5, True, '#2b1d14', extra='class="lotname"')
        else:
            layers['lots'].append(f'<rect x="{X(x-3):.0f}" y="{Y(z-3):.0f}" width="{6*S:.0f}" height="{6*S:.0f}" fill="#e8a33a" stroke="#4b2a1d" stroke-width="1.6" stroke-dasharray="3 2"><title>Watch tower (to add)</title></rect>')
            text('labels', x, z - 6, 'Watch tower?', 8.5, True, '#7a4a00', extra='class="lotname"')

# ---------------------------------------------------------------- trees (clearings where room is kept)
segs_ok = lambda x, z: not (any(abs(z - a) < 9 and -442 <= x <= 56 for a in AVENUES) or any(abs(x - l) < 8 and (190 if l == 46 else 425) <= z <= 757 for l in LANES))
def near_lot(x, z): return any(abs(x - l['x']) < l['w'] / 2 + 4 and abs(z - l['z']) < l['d'] / 2 + 4 for l in LOTS)
def in_reserve(x, z):
    for res in RESERVES:
        x0, z0, x1, z1 = (lambda p, q: (p[0], p[1], q[2], q[3]))(cell_rect(res['cells'][0], res['cells'][0]), cell_rect(res['cells'][1], res['cells'][1]))
        if x0 <= x <= x1 and z0 <= z <= z1: return res
    return None
def in_base_room(x, z): return any(r[0] <= x <= r[2] and r[1] <= z <= r[3] for b in BASES for r in b['rects'])
n_trees, tries = 0, 0
while n_trees < 1500 and tries < 60000:
    tries += 1
    x, z = R.uniform(GX0, GX0 + W_U), R.uniform(GZ0, GZ0 + H_U)
    if inside(north_water, x, z) or inside(south_bay, x, z) or z > 905 or not segs_ok(x, z) or near_lot(x, z): continue
    if min(math.hypot(x - a, z - b) for a, b in creek[::3]) < 10: continue
    if min(math.hypot(x - a, z - b) for a, b in hwy[::3]) < 10: continue
    if abs(x - 46) < 16 and z < 430 or any(abs(z - r) < 7 for r in (550,)) and -146 < x < 46: continue
    res = in_reserve(x, z)
    on_land = land[0] <= x <= land[2] and land[1] <= z <= land[3]
    p = .07 if on_land else (.03 if res and res['kind'] == 'build' else .45)
    if in_base_room(x, z): p = min(p, .05)
    if R.random() > p: continue
    r = R.uniform(3.2, 5.6)
    layers['trees'].append(f'<circle cx="{X(x):.0f}" cy="{Y(z):.0f}" r="{r*S:.1f}" fill="{R.choice(["#5f9150", "#4f8349", "#6aa05a"])}" stroke="#2e4a2a" stroke-width="1.4"/>')
    n_trees += 1

# ---------------------------------------------------------------- grid, reserves, bases
for c in range(COLS + 1): layers['grid'].append(f'<line x1="{X(GX0 + c*CW):.0f}" y1="0" x2="{X(GX0 + c*CW):.0f}" y2="{H_U*S:.0f}" stroke="#35422c" stroke-width="{2 if BUILT_C0 <= c <= BUILT_C0 + 5 else 1}" stroke-dasharray="{"" if BUILT_C0 <= c <= BUILT_C0 + 5 else "6 6"}" opacity=".55"/>')
for r in range(ROWS + 1): layers['grid'].append(f'<line x1="0" y1="{Y(GZ0 + r*CH):.0f}" x2="{W_U*S:.0f}" y2="{Y(GZ0 + r*CH):.0f}" stroke="#35422c" stroke-width="{2 if BUILT_R0 <= r <= BUILT_R0 + 4 else 1}" stroke-dasharray="{"" if BUILT_R0 <= r <= BUILT_R0 + 4 else "6 6"}" opacity=".55"/>')
for c in range(COLS): text('grid', GX0 + c * CW + CW / 2, GZ0 + 11, chr(65 + c), 15, True, '#1f2a18', halo='#eef2d0')
for r in range(ROWS): text('grid', GX0 + 12, GZ0 + r * CH + CH / 2 + 5, str(r + 1), 15, True, '#1f2a18', halo='#eef2d0')
for a, info in cells.items():
    if info['kind'] in ('built', 'piers') or info.get('reserve'):
        text('grid', info['x0'] + 4, info['z0'] + 24 if info['x0'] > GX0 else info['z0'] + 24, a, 8.5, False, '#40503a', 'start', '#eef2d0', 'opacity=".9"')
layers['reserve'].append('<defs><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="9" stroke="#fff" stroke-width="2.2" opacity=".55"/></pattern></defs>')
for res in RESERVES:
    x0, z0, x1, z1 = (lambda p, q: (p[0], p[1], q[2], q[3]))(cell_rect(res['cells'][0], res['cells'][0]), cell_rect(res['cells'][1], res['cells'][1]))
    layers['reserve'].append(f'<g class="reserve" data-reserve="{res["id"]}"><rect x="{X(x0):.0f}" y="{Y(z0):.0f}" width="{(x1-x0)*S:.0f}" height="{(z1-z0)*S:.0f}" fill="{res["color"]}" fill-opacity=".12" stroke="{res["color"]}" stroke-width="2.4" stroke-dasharray="14 8" rx="10"><title>Reserved · {escape(res["name"])} · {res["cells"][0]}–{res["cells"][1]}. {escape(res["text"])}</title></rect>'
                             f'<rect x="{X(x0):.0f}" y="{Y(z0):.0f}" width="{(x1-x0)*S:.0f}" height="{(z1-z0)*S:.0f}" fill="url(#hatch)" opacity=".35" rx="10" pointer-events="none"/></g>')
    lz = (z0 + z1) / 2 + {'RN': -75, 'RH': -150, 'RW': 90}.get(res['id'], 0)
    text('reserve', (x0 + x1) / 2, lz, 'RESERVED', 15, True, res['color'], halo='#fff8')
    text('reserve', (x0 + x1) / 2, lz + 17, res['name'], 12, True, res['color'], halo='#fffc')
for b in BASES:
    parts = []
    for k, (x0, z0, x1, z1) in enumerate(b['rects']):
        parts.append(f'<rect x="{X(x0):.0f}" y="{Y(z0):.0f}" width="{(x1-x0)*S:.0f}" height="{(z1-z0)*S:.0f}" rx="9" fill="{b["color"]}" fill-opacity="{.08 if k == 0 else .05}" stroke="{b["color"]}" stroke-width="3.2" {"" if k == 0 else "stroke-dasharray=\"7 6\""}/>')
    x0, z0 = b['rects'][0][0], b['rects'][0][1]
    parts.append(f'<circle cx="{X(x0)+16:.0f}" cy="{Y(z0)+16:.0f}" r="13" fill="{b["color"]}" stroke="#fff" stroke-width="2.2"/><text x="{X(x0)+16:.0f}" y="{Y(z0)+21:.0f}" font-size="15" font-weight="bold" fill="#fff" text-anchor="middle">{b["id"]}</text>')
    layers['bases'].append(f'<g class="base" data-base="{b["id"]}"><title>{escape(b["name"])} · {escape(b["stage"])} · {b["cells"]}</title>{"".join(parts)}</g>')
for side, x, z, s, col in EDGES:
    ax, ay = {'N': (0, 1), 'E': (-1, 0), 'W': (1, 0), 'S': (0, -1)}[side]
    text('labels', x if side in 'NS' else x + (-8 if side == 'E' else 8), z + (14 if side == 'N' else -8 if side == 'S' else 0), s, 11, True, col, 'end' if side == 'E' else 'start' if side == 'W' else 'middle')
for x, z, s, size in [(-194, 355, 'CAUSEWAY SWAMP', 13), (-300, 940, 'THE BAY', 14), (-80, 330, '← 200 m of open approach →', 10)]:
    text('labels', x, z, s, size, True, '#2b5964')
text('labels', -490, 800, 'Back water route (proposed)', 10, True, '#2b5964', 'end')
text('labels', 360, 940, 'Highway 61 corridor (proposed)', 11, True, '#555', 'end')
text('labels', 24, 560, 'Junk Alley', 9, True, '#6a5a3c', 'middle')
# scale bar and compass
sb = X(GX0 + 24); sz = Y(GZ0 + H_U - 20)
layers['labels'].append(f'<g><rect x="{sb:.0f}" y="{sz:.0f}" width="{100*S:.0f}" height="6" fill="#2b2a1f"/><rect x="{sb+50*S:.0f}" y="{sz:.0f}" width="{50*S:.0f}" height="6" fill="#f3ecd2" stroke="#2b2a1f"/>'
                        f'<text x="{sb:.0f}" y="{sz-5:.0f}" font-size="11" fill="#2b2a1f" style="paint-order:stroke;stroke:#f3ecd2;stroke-width:3px">0</text><text x="{sb+100*S:.0f}" y="{sz-5:.0f}" font-size="11" fill="#2b2a1f" text-anchor="end" style="paint-order:stroke;stroke:#f3ecd2;stroke-width:3px">100 m</text></g>')
cx, cy = X(GX0 + W_U) - 40, Y(GZ0 + H_U) - 46
layers['labels'].append(f'<g transform="translate({cx:.0f},{cy:.0f})"><circle r="22" fill="#f3ecd2cc" stroke="#2b2a1f"/><path d="M0 -17 L5 4 L0 0 L-5 4 Z" fill="#a3263a"/><text y="-24" font-size="12" font-weight="bold" text-anchor="middle" fill="#2b2a1f" style="paint-order:stroke;stroke:#f3ecd2;stroke-width:3px">N</text></g>')

# ---------------------------------------------------------------- numbers for the page and the doc
def lots_in(rects, area=None):
    return [i for i, l in enumerate(LOTS) if any(r[0] <= l['x'] <= r[2] and r[1] <= l['z'] <= r[3] for r in rects)]
for b in BASES:
    ids = lots_in(b['rects'])
    b['lots'] = len(ids); b['used'] = sum(1 for i in ids if i in status_by_lot); b['free'] = b['lots'] - b['used']
    b['area_m2'] = sum((r[2] - r[0]) * (r[3] - r[1]) for r in b['rects'])
    b['structures'] = [dict(struct=a['struct'], name=(a['name'] or '').title() if a['name'] not in ('BUS', 'TOWER') else a['struct'], status=a['status'], role=a['role'],
                            cell=addr(*(a['point'] if a['point'] else (LOTS[a['lot']]['x'], LOTS[a['lot']]['z']))))
                       for a in assign if a['stage'] == (b['id'] if b['id'] in '12345G' else '__')]
dist_rows = {}
for i, l in enumerate(LOTS):
    d = dist_rows.setdefault(l['area'], dict(lots=0, named=0, vacant=0, doc=0, cells=set()))
    d['lots'] += 1; d['named'] += bool(l['name']); d['vacant'] += bool(l['vacant']); d['doc'] += i in status_by_lot; d['cells'].add(addr(l['x'], l['z']))
total_doc = sum(1 for a in assign if a['lot'] is not None)
summary = dict(lots=len(LOTS), doc=40, doc_on_lots=total_doc, needs=[f"{a['struct']} ({a['area']})" for a in needed],
               free=len(LOTS) - total_doc,
               districts={k: dict(v, cells=sorted(v['cells'])) for k, v in dist_rows.items()})

for i, l in enumerate(LOTS):
    c = cells[addr(l['x'], l['z'])]
    c['lots'] = c.get('lots', 0) + 1; c['doc'] = c.get('doc', 0) + (i in status_by_lot)
    if l['name']: c.setdefault('named', []).append(l['name'].title())
# ---------------------------------------------------------------- write the picture and the page
order = ['ground', 'swamp', 'water', 'cells', 'roads', 'shadow', 'lots', 'trees', 'grid', 'reserve', 'bases', 'labels']
body = '\n'.join(f'<g id="{k}">{"".join(layers[k])}</g>' for k in order)
svg = (f'<svg id="map" xmlns="http://www.w3.org/2000/svg" width="{W_U*S:.0f}" height="{H_U*S:.0f}" viewBox="0 0 {W_U*S:.0f} {H_U*S:.0f}" font-family="Georgia, serif">{body}'
       f'<rect id="pick" fill="none" stroke="#d11" stroke-width="3" display="none"/></svg>')
(HERE / 'swamp-crossing-map.svg').write_text(svg, encoding='utf-8')
data = dict(bases=[{k: v for k, v in b.items() if k != 'rects'} | dict(rects=b['rects']) for b in BASES],
            reserves=RESERVES, cells={a: {k: v for k, v in c.items() if k != 'kind' or True} for a, c in cells.items()},
            summary=summary, grid=dict(x0=GX0, z0=GZ0, cw=CW, ch=CH, s=S),
            needs=[dict(struct=a['struct'], area=a['area'], status=a['status'], cell=addr(*(a['point'] if a['point'] else (LOTS[a['lot']]['x'], LOTS[a['lot']]['z'])))) for a in needed])
page = (HERE / 'page-template.html').read_text(encoding='utf-8')
page = page.replace('__SVG__', svg).replace('__DATA__', json.dumps(data, separators=(',', ':'), default=list))
(HERE / 'swamp-crossing-map.html').write_text(page, encoding='utf-8')
print(json.dumps(summary['districts'], indent=0)[:0], 'lots', len(LOTS), 'doc on lots', total_doc, 'needs', summary['needs'], 'trees', n_trees)
for b in BASES: print(b['id'], b['name'], b['cells'], 'lots', b['lots'], 'used', b['used'], 'free', b['free'], int(b['area_m2']), 'm2')
