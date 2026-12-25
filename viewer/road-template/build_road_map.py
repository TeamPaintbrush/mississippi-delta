"""Draws the road-template maps in the same cartographic style as the Swamp Crossing planning map.
Reads road-template.json for each area (names already removed) and writes, per area, road-template.svg
(and later .png) plus one switchable page, road-map.html. Units are metres: x east, z south.

Run (repo root): python docs/world/maps/real-road-template/build_road_map.py
Road shapes (c) OpenStreetMap contributors, ODbL.
"""
import json, math, random
from pathlib import Path
from xml.sax.saxutils import escape

HERE = Path(__file__).resolve().parent
AREAS = [  # id, folder, title, nearest town, what it is good for
    ('indianola', 'indianola', 'Delta Row', 'Indianola', 'A highway, a creek through the grid and a rail line. A mid-size town.'),
    ('clarksdale', 'clarksdale', 'Clarksdale area', 'Clarksdale', 'Diagonal highway, y-junction and a cloverleaf interchange, with a creek and a rail line.'),
    ('tunica', 'tunica', 'Tunica area', 'Tunica', 'A highway through a small grid town, long straight county roads and drainage ditches. The most rural one.'),
    ('rolling-fork', 'rolling-fork', 'Rolling Fork area', 'Rolling Fork', 'A highway with ramps, a creek through town, a bayou-side road and farm roads. A Swamp Crossing candidate.'),
    ('rosedale', 'rosedale', 'Rosedale area', 'Rosedale', 'A main street spine with curving levee and river-bank roads and dirt tracks. Levee Road shapes.'),
    ('cleveland', 'cleveland', 'Cleveland area', 'Cleveland', 'A dense town grid with a rail corridor and a creek. A Main Street feel.'),
    ('greenville', 'greenville', 'Greenville area', 'Greenville', 'A dense diagonal river-town grid. Probably too big for one location.'),
]
CELL = 152.4                    # metres per planning cell = 500 ft (the Swamp Crossing map uses 96 x 80 m)
BX, BZ = 1500, 1450             # the template boxes are +-1500 x +-1450 m
COLS, ROWS = 20, 20             # A..T, 1..20
S = .56
W, H = COLS * CELL * S, ROWS * CELL * S
X0, Z0 = -BX, -BZ

def X(x): return (x - X0) * S
def Y(z): return (z - Z0) * S
def cell_of(x, z):
    c, r = int((x - X0) // CELL), int((z - Z0) // CELL)
    return (chr(65 + c) + str(r + 1)) if 0 <= c < COLS and 0 <= r < ROWS else None

CLASS = {'motorway': 'wide', 'trunk': 'wide', 'primary': 'wide', 'secondary': 'two', 'tertiary': 'two', 'unclassified': 'two',
         'residential': 'one', 'street': 'one', 'frontage': 'two', 'service': 'plain', 'track': 'dirt'}
def kind_of(r):
    k = CLASS.get(r['kind'].replace('_link', ''), 'plain')
    if r['kind'].endswith('_link') and k == 'wide': return 'one'
    if r.get('surface') in ('dirt', 'unpaved', 'gravel', 'ground') or k == 'dirt': return 'dirt'
    return k
KIND_NAME = {'wide': 'Highway', 'two': 'Main road', 'one': 'Street', 'plain': 'Service lane', 'dirt': 'Dirt track'}

def smooth(pts, n=6):
    p = [pts[0]] + pts + [pts[-1]]; out = []
    for i in range(1, len(p) - 2):
        for k in range(n):
            t = k / n
            f = lambda a, b, c, d: .5 * ((2*b) + (-a+c)*t + (2*a-5*b+4*c-d)*t*t + (-a+3*b-3*c+d)*t**3)
            out.append((f(p[i-1][0], p[i][0], p[i+1][0], p[i+2][0]), f(p[i-1][1], p[i][1], p[i+1][1], p[i+2][1])))
    out.append(pts[-1]); return out

class Hash:
    """Distance from a point to the nearest segment edge (negative inside)."""
    def __init__(self, lines, cell=40):
        self.cell = cell; self.m = {}
        for pts, r in lines:
            for (ax, az), (bx, bz) in zip(pts, pts[1:]):
                for i in range(int((min(ax, bx) - r) // cell), int((max(ax, bx) + r) // cell) + 1):
                    for j in range(int((min(az, bz) - r) // cell), int((max(az, bz) + r) // cell) + 1):
                        self.m.setdefault((i, j), []).append((ax, az, bx, bz, r))
    def dist(self, x, z, mx=60):
        best = 1e9; c = self.cell; n = int(mx // c) + 1; i0, j0 = int(x // c), int(z // c)
        for i in range(i0 - n, i0 + n + 1):
            for j in range(j0 - n, j0 + n + 1):
                for ax, az, bx, bz, r in self.m.get((i, j), ()):
                    dx, dz = bx - ax, bz - az; l2 = dx*dx + dz*dz or 1
                    t = max(0, min(1, ((x - ax)*dx + (z - az)*dz) / l2))
                    d = math.hypot(x - ax - dx*t, z - az - dz*t) - r
                    if d < best: best = d
        return best

def main_river(waters):
    """The longest connected run of creek, as one polyline west to east. The towns are laid out along it."""
    segs = [w for w in waters if len(w) > 1]
    nodes = []
    def nid(p):
        for i, q in enumerate(nodes):
            if math.hypot(p[0] - q[0], p[1] - q[1]) < 25: return i
        nodes.append(p); return len(nodes) - 1
    edges = [(nid(w[0]), nid(w[-1]), w) for w in segs]
    length = lambda w: sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(w, w[1:]))
    best = (0, [])
    def walk(at, used, pts, total):
        nonlocal best
        if total > best[0]: best = (total, pts)
        for k, (a, b, w) in enumerate(edges):
            if k in used: continue
            if a == at: walk(b, used | {k}, pts + w, total + length(w))
            elif b == at: walk(a, used | {k}, pts + w[::-1], total + length(w))
    for n in range(len(nodes)): walk(n, frozenset(), [], 0)
    pts = best[1]
    if not pts: return []
    if pts[0][0] > pts[-1][0]: pts = pts[::-1]
    step = max(1, len(pts) // 40)
    return [[round(p[0]), round(p[1])] for p in pts[::step]] + [[round(pts[-1][0]), round(pts[-1][1])]]

def build(aid, folder, title, town, good):
    R = random.Random(sum(map(ord, aid)) * 31)
    data = json.loads((HERE / folder / 'road-template.json').read_text(encoding='utf-8'))
    plain = [dict(r, k=kind_of(r)) for r in data['roads']]
    # areas with a better road network (build_better_roads.py) draw that one. The swamp and trees are still laid out from the
    # plain roads, then cleared off the new ones, so nothing else on the map moves.
    bf = HERE / folder / 'better-roads.json'; better = json.loads(bf.read_text(encoding='utf-8')) if bf.exists() else None
    roads = [dict(r, k=kind_of(r)) for r in better['roads']] if better else plain
    waters, rails = data['waterways'], data['rail']
    L = {k: [] for k in ('ground', 'swamp', 'water', 'rail', 'roads', 'barriers', 'junctions', 'lamps', 'trees', 'cypress', 'reeds', 'grid', 'labels')}
    def poly(layer, pts, color, w, extra='', cap='round'):
        s = ' '.join(f'{X(x):.1f},{Y(z):.1f}' for x, z in pts)
        L[layer].append(f'<polyline points="{s}" fill="none" stroke="{color}" stroke-width="{max(w * S, .6):.1f}" stroke-linecap="{cap}" stroke-linejoin="round" {extra}/>')
    def poly_fill(layer, pts, fill, stroke='none', sw=0, extra=''):
        s = ' '.join(f'{X(x):.1f},{Y(z):.1f}' for x, z in pts)
        L[layer].append(f'<polygon points="{s}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>')
    def blob(cx, cz, rx, rz, n=14, jit=.2):
        pts = [(cx + math.cos(a) * rx * (1 + R.uniform(-jit, jit)), cz + math.sin(a) * rz * (1 + R.uniform(-jit, jit))) for a in (i * 2 * math.pi / n for i in range(n))]
        return smooth(pts[-2:] + pts + pts[:2], 5)[10:-10]

    road_h = Hash([(r['pts'], r['width'] / 2) for r in plain]); new_h = Hash([(r['pts'], r['width'] / 2) for r in roads]) if better else None
    clear = lambda x, z, d: not better or new_h.dist(x, z, d + 8) > d
    water_h = Hash([(w, 8) for w in waters], 60)

    L['ground'].append(f'<rect width="{W:.0f}" height="{H:.0f}" fill="#d3d99f"/>')
    # the template box is lighter land, like the land patch on the Swamp Crossing map
    L['ground'].append(f'<rect x="{X(-BX):.0f}" y="{Y(-BZ):.0f}" width="{2*BX*S:.0f}" height="{2*BZ*S:.0f}" fill="#dfe5b4" stroke="#9aa474" stroke-width="1.5"/>')

    # swamp patches and pools along the creeks
    pools = 0; patches = []; cypress = []; reeds = []; spare = []
    def cy_at(x, z):
        if len(cypress) < 700 and road_h.dist(x, z, 14) > 6: (cypress if clear(x, z, 5) else spare).append((round(x, 1), round(z, 1)))
    def reed_at(x, z):
        if len(reeds) < 4500 and road_h.dist(x, z, 10) > 4: (reeds if clear(x, z, 2) else spare).append((round(x, 1), round(z, 1)))
    for w in waters:
        for k in range(0, len(w), 3):
            if R.random() > .55: continue
            cx, cz = w[k][0] + R.uniform(-30, 30), w[k][1] + R.uniform(-30, 30); rx = R.uniform(26, 70); rz = rx * R.uniform(.5, .9)
            if road_h.dist(cx, cz, rx + 12) < rx * .5: continue
            poly_fill('swamp', blob(cx, cz, rx * 1.6, rz * 1.6, 12, .25), '#a3b284', '#6f8156', 1.2, 'opacity=".75"')
            wet = R.random() < .6
            patches.append((round(cx, 1), round(cz, 1), round(rx * 1.6, 1), round(rz * 1.6, 1), 1 if wet else 0))
            if wet:
                poly_fill('water', blob(cx, cz, rx * .7, rz * .7, 12, .25), '#8dbcc0', '#3e6d78', 1.4); pools += 1
            for _ in range(2 + int(rx / 25) + (1 if wet else 0)):
                a, rr = R.random() * 6.28, R.random() * 1.1
                cy_at(cx + math.cos(a) * rx * rr, cz + math.sin(a) * rz * rr)
            for _ in range((int(rx * .35) + 4) if wet else 3):
                a, rr = R.random() * 6.28, (1.05 + R.random() * .3) if wet else R.random() * 1.1
                reed_at(cx + math.cos(a) * rx * .7 * rr, cz + math.sin(a) * rz * .7 * rr)
    # along the creeks: cypress a little way back from the bank, reed clumps right at the edge
    for w in waters:
        for k in range(len(w)):
            x, z = w[k]
            if R.random() < .5:
                a, rr = R.random() * 6.28, 10 + R.random() * 18
                cy_at(x + math.cos(a) * rr, z + math.sin(a) * rr)
            if R.random() < .45:
                a, rr = R.random() * 6.28, 8 + R.random() * 8
                reed_at(x + math.cos(a) * rr, z + math.sin(a) * rr)
    for w in waters:
        sm = smooth(w, 4); poly('water', sm, '#3e6d78', 22); poly('water', sm, '#8dbcc0', 17)
    for rl in rails:
        poly('rail', rl, '#4b3f2e', 5, cap='butt'); poly('rail', rl, '#e9dfc0', 3.2, 'stroke-dasharray="9 9"', cap='butt')

    # roads, small to large so the big ones sit on top
    order = ['dirt', 'plain', 'one', 'two', 'wide']
    vis = {'wide': 1.25, 'two': 1.6, 'one': 1.9, 'plain': 1.7, 'dirt': 1.8}
    for r in sorted(roads, key=lambda r: order.index(r['k'])):
        w = r['width'] * vis[r['k']]; p = r['pts']; t = f'<title>{KIND_NAME[r["k"]]} · {r["lanes"]} lane{"s" if r["lanes"] != 1 else ""}</title>'
        s = ' '.join(f'{X(x):.1f},{Y(z):.1f}' for x, z in p)
        def line(color, ww, extra=''): return f'<polyline points="{s}" fill="none" stroke="{color}" stroke-width="{max(ww * S, .8):.1f}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
        if r['k'] == 'wide':
            L['roads'].append(f'<g data-road="wide">{line("#4a5266", w + 1.8)}{line("#9aa3b5", w)}{line("#dfe5b4", 4.4) if better else line("#e8b854", .9, "stroke-dasharray=\"9 7\"")}{t}</g>')
        elif r['kind'] == 'frontage':
            L['roads'].append(f'<g data-road="two">{line("#5a5a64", w * .8 + 1.4)}{line("#cfcbb4", w * .8)}<title>Frontage road, one way</title></g>')
        elif better and r['kind'] == 'trunk_link':
            L['roads'].append(f'<g data-road="wide">{line("#4a5266", w + 1.4)}{line("#9aa3b5", w)}<title>Interstate ramp</title></g>')
        elif r['k'] == 'two':
            L['roads'].append(f'<g data-road="two">{line("#5a5a64", w + 1.6)}{line("#b3b6bf", w)}{line("#e8b854", .6, "stroke-dasharray=\"8 7\"")}{t}</g>')
        elif r['k'] == 'dirt':
            L['roads'].append(f'<g data-road="dirt">{line("#7b6f49", w, "stroke-dasharray=\"10 7\" opacity=\".9\"")}{t}</g>')
        else:
            L['roads'].append(f'<g data-road="{r["k"]}">{line("#7b6f49", w + 1.4)}{line("#ebdfb6", w)}{t}</g>')

    # highway barriers: concrete barrier along both edges of the big roads, with openings at side roads and ramps
    side_h = Hash([(r['pts'], r['width'] / 2) for r in roads if r['k'] != 'wide' and (not better or r['kind'] == 'trunk_link')])   # crossroads pass underneath the new bridges
    barrier_m = 0
    for r in roads:
        if r['k'] != 'wide': continue
        p = r['pts']
        for side in (-1, 1):
            run = []
            for i in range(len(p) - 1):
                (ax, az), (bx, bz) = p[i], p[i + 1]; l = math.hypot(bx - ax, bz - az)
                if l < .5: continue
                ux, uz = (bx - ax) / l, (bz - az) / l; off = r['width'] / 2 + .5
                d = 1.0
                while d < l - .9:
                    x, z = ax + ux * d - uz * side * off, az + uz * d + ux * side * off
                    if side_h.dist(x, z, 12) < 5:
                        if len(run) > 1:
                            poly('barriers', run, '#f3ecd2', 4.2, cap='butt'); poly('barriers', run, '#6b685e', 2.2, cap='butt')
                        run = []
                    else:
                        if run: barrier_m += math.hypot(x - run[-1][0], z - run[-1][1])
                        run.append((x, z))
                    d += 6
            if len(run) > 1:
                poly('barriers', run, '#f3ecd2', 4.2, cap='butt'); poly('barriers', run, '#6b685e', 2.2, cap='butt')

    if better:
        p = better['interstate']['pts']
        for b in better['interstate']['bridges']:
            i = min(range(1, len(p) - 1), key=lambda i: abs(p[i][0] - b['x'])); (ax, az, _), (bx, bz, _) = p[i - 1], p[i + 1]; l = math.hypot(bx - ax, bz - az); ux, uz = (bx - ax) / l, (bz - az) / l; cx, cz = p[i][0], p[i][1]
            for sd in (-1, 1):
                e = [(cx + ux * d - uz * sd * 17, cz + uz * d + ux * sd * 17) for d in (-14, 14)]; poly('barriers', e, '#2b2a1f', 4.6, cap='butt')
            if b['exit']: L['labels'].append(f'<g><rect x="{X(cx)+14:.0f}" y="{Y(cz)-42:.0f}" width="44" height="16" rx="2" fill="#2f5a45" stroke="#eee8d8"/><text x="{X(cx)+36:.0f}" y="{Y(cz)-30:.0f}" font-size="11" font-weight="bold" fill="#eee8d8" text-anchor="middle">EXIT {b["exit"]}</text></g>')
    # junctions: where three or more ways meet
    ends = {}
    for r in roads:
        for q in (r['pts'][0], r['pts'][-1]): ends.setdefault((round(q[0] / 3), round(q[1] / 3)), []).append(r)
    junc = [(k, v) for k, v in ends.items() if len(v) >= (4 if better else 3)]
    for (kx, kz), v in junc:
        big = any(r['k'] == 'wide' for r in v)
        L['junctions'].append(f'<circle cx="{X(kx*3):.1f}" cy="{Y(kz*3):.1f}" r="{5 if big else 3.2}" fill="#f3ecd2" stroke="#a3263a" stroke-width="1.6"><title>Junction · {len(v)} roads{" · highway" if big else ""}</title></circle>')

    # street lamps on the bigger roads
    lamps = []
    for r in roads:
        if r['k'] not in ('wide', 'two', 'one') or r['width'] < 7: continue
        gap = {'wide': 48, 'two': 64, 'one': 90}[r['k']]; carry = gap / 2
        for (ax, az), (bx, bz) in zip(r['pts'], r['pts'][1:]):
            l = math.hypot(bx - ax, bz - az)
            d = carry
            while d < l:
                t = d / l; side = 1 if len(lamps) % 2 else -1; off = r['width'] / 2 + 1.4
                lamps.append((ax + (bx - ax) * t + (-(bz - az) / l) * off * side, az + (bz - az) * t + ((bx - ax) / l) * off * side)); d += gap
            carry = (carry - l) % gap
    for x, z in lamps:
        L['lamps'].append(f'<circle cx="{X(x):.1f}" cy="{Y(z):.1f}" r="1.6" fill="#e8a33a" stroke="#4b2a1d" stroke-width=".5"/>')

    # trees: cypress thick beside water, scattered elsewhere, clear of roads
    n_trees = 0; tree_cells = {}
    for _ in range(60000):
        if n_trees >= 2600: break
        x, z = R.uniform(-BX + 10, BX - 10), R.uniform(-BZ + 10, BZ - 10)
        if road_h.dist(x, z, 20) < 6: continue
        wd = water_h.dist(x, z, 70)
        if wd < 3: continue
        p = (.55 - wd / 160) if wd < 70 else .07
        if R.random() > p: continue
        r = R.uniform(3.4, 6.2)
        if not clear(x, z, 5): R.choice('abc'); continue
        L['trees'].append(f'<circle cx="{X(x):.0f}" cy="{Y(z):.0f}" r="{r*S*1.15:.1f}" fill="{R.choice(["#5f9150", "#4f8349", "#6aa05a"])}" stroke="#2e4a2a" stroke-width="1.2"/>')
        c = cell_of(x, z); tree_cells[c] = tree_cells.get(c, 0) + 1; n_trees += 1

    for x, z in cypress:
        L['cypress'].append(f'<g transform="translate({X(x):.1f} {Y(z):.1f})"><circle r="{9*S:.1f}" fill="#3f5a3a" stroke="#22331f" stroke-width="1.2"/><circle r="{4.2*S:.1f}" fill="#8a8a4a"/><path d="M-4 3 l-1 5 M0 4 l0 6 M4 3 l1 5" stroke="#a39a6b" stroke-width="1.2" fill="none"/></g>')
    for x, z in reeds:
        L['reeds'].append(f'<path d="M{X(x):.1f} {Y(z):.1f} l-2 -6 M{X(x):.1f} {Y(z):.1f} l0 -7 M{X(x):.1f} {Y(z):.1f} l2 -6" stroke="#8a7a2e" stroke-width="1.1" fill="none"/><circle cx="{X(x):.1f}" cy="{Y(z)-7:.1f}" r="1.3" fill="#4a3a26"/>')
    (HERE / folder / 'swamp.json').write_text(json.dumps(dict(note='Swamp pools [x, z, rx, rz, hasWater], cypress and reeds [x, z], local metres. Made by build_road_map.py; the map and the 3D page both read this.', pools=patches, cypress=cypress, reeds=reeds), separators=(',', ':')), encoding='utf-8')

    # grid and labels
    for c in range(COLS + 1): L['grid'].append(f'<line x1="{c*CELL*S:.0f}" y1="0" x2="{c*CELL*S:.0f}" y2="{H:.0f}" stroke="#35422c" stroke-width="{1.6 if c % 5 == 0 else .8}" stroke-opacity=".6" {"" if c % 5 == 0 else "stroke-dasharray=\"6 5\""}/>')
    for r in range(ROWS + 1): L['grid'].append(f'<line x1="0" y1="{r*CELL*S:.0f}" x2="{W:.0f}" y2="{r*CELL*S:.0f}" stroke="#35422c" stroke-width="{1.6 if r % 5 == 0 else .8}" stroke-opacity=".6" {"" if r % 5 == 0 else "stroke-dasharray=\"6 5\""}/>')
    halo = 'style="paint-order:stroke;stroke:#eef2d0;stroke-width:3.5px"'
    for c in range(COLS): L['grid'].append(f'<text x="{(c+.5)*CELL*S:.0f}" y="16" font-size="14" font-weight="bold" fill="#1f2a18" text-anchor="middle" {halo}>{chr(65+c)}</text>')
    for r in range(ROWS): L['grid'].append(f'<text x="8" y="{(r+.5)*CELL*S+5:.0f}" font-size="14" font-weight="bold" fill="#1f2a18" {halo}>{r+1}</text>')
    # scale bar, compass, credit
    sx, sy = 60, H - 30
    L['labels'].append(f'<g><rect x="{sx}" y="{sy}" width="{402.3*S:.0f}" height="6" fill="#2b2a1f"/><rect x="{sx+201.2*S:.0f}" y="{sy}" width="{201.2*S:.0f}" height="6" fill="#f3ecd2" stroke="#2b2a1f"/>'
                       f'<text x="{sx}" y="{sy-5}" font-size="11" fill="#2b2a1f" {halo}>0</text><text x="{sx+402.3*S:.0f}" y="{sy-5}" font-size="11" fill="#2b2a1f" text-anchor="end" {halo}>¼ mile</text></g>')
    L['labels'].append(f'<g transform="translate({W-44:.0f},{H-48:.0f})"><circle r="22" fill="#f3ecd2cc" stroke="#2b2a1f"/><path d="M0 -17 L5 4 L0 0 L-5 4 Z" fill="#a3263a"/><text y="-24" font-size="12" font-weight="bold" text-anchor="middle" fill="#2b2a1f" {halo}>N</text></g>')
    L['labels'].append(f'<text x="{W/2:.0f}" y="{H-8:.0f}" font-size="11" fill="#2b2a1f" text-anchor="middle" {halo}>{escape(title)} · road shapes from OpenStreetMap contributors (ODbL) · names removed · template only, not a game location</text>')

    # per-cell facts for the click inspector
    cells = {}
    def cell(a): return cells.setdefault(a, dict(roads={}, water=0, rail=0, lamps=0, trees=0, junctions=0))
    def walk(pts, fn, step=10):
        for (ax, az), (bx, bz) in zip(pts, pts[1:]):
            l = math.hypot(bx - ax, bz - az)
            for i in range(max(1, int(l // step))):
                t = i / max(1, int(l // step)); a = cell_of(ax + (bx - ax) * t, az + (bz - az) * t)
                if a: fn(a, min(step, l))
    for r in roads: walk(r['pts'], lambda a, d, r=r: cell(a)['roads'].__setitem__(r['k'], cell(a)['roads'].get(r['k'], 0) + d))
    for w in waters: walk(w, lambda a, d: cell(a).__setitem__('water', cell(a)['water'] + d))
    for rl in rails: walk(rl, lambda a, d: cell(a).__setitem__('rail', cell(a)['rail'] + d))
    for x, z in lamps:
        a = cell_of(x, z)
        if a: cell(a)['lamps'] += 1
    for (kx, kz), v in junc:
        a = cell_of(kx * 3, kz * 3)
        if a: cell(a)['junctions'] += 1
    for a, n in tree_cells.items():
        if a: cell(a)['trees'] = n
    for a, c in cells.items():
        m = sum(c['roads'].values()); wide = c['roads'].get('wide', 0); res = c['roads'].get('one', 0)
        c['roads'] = {k: round(v) for k, v in c['roads'].items()}; c['water'] = round(c['water']); c['rail'] = round(c['rail'])
        c['use'] = ('Highway corridor. Room for a pursuit, a roadblock or a long straight.' if wide > 150 else
                    'Town street grid. Lots and storefronts could go here.' if res > 500 else
                    'Creek and swamp. Boats, reeds and a back-water route. No road.' if c['water'] and m < 60 else
                    'Creek crossing. A bridge or a ford.' if c['water'] and m else
                    'Rail line. A crossing or a barrier.' if c['rail'] else
                    'A few roads. Room to add buildings.' if m else
                    'Open field or woods. Room to build or expand.')
    mi = {k: round(sum(r['width'] and math.fsum(math.hypot(b[0]-a[0], b[1]-a[1]) for a, b in zip(r['pts'], r['pts'][1:])) for r in roads if r['k'] == k) / 1609.344, 1) for k in order}
    stats = dict(cypress=len(cypress), reeds=len(reeds), barrier_mi=round(barrier_m / 1609.344, 1), roads=len(roads), mi=mi, junctions=sum(len(v) >= 3 for v in ends.values()) if better else len(junc), lamps=len(lamps), trees=n_trees, pools=pools,
                 water_mi=round(sum(math.fsum(math.hypot(b[0]-a[0], b[1]-a[1]) for a, b in zip(w, w[1:])) for w in waters) / 1609.344, 1),
                 rail_mi=round(sum(math.fsum(math.hypot(b[0]-a[0], b[1]-a[1]) for a, b in zip(w, w[1:])) for w in rails) / 1609.344, 1))
    layer_order = ['ground', 'swamp', 'water', 'rail', 'roads', 'barriers', 'junctions', 'lamps', 'trees', 'cypress', 'reeds', 'grid', 'labels']
    body = '\n'.join(f'<g id="{aid}-{k}" data-layer="{k}"{" style=\"display:none\"" if k == "lamps" else ""}>{"".join(L[k])}</g>' for k in layer_order)
    svg = f'<svg id="{aid}-map" class="areamap" xmlns="http://www.w3.org/2000/svg" width="{W:.0f}" height="{H:.0f}" viewBox="0 0 {W:.0f} {H:.0f}" font-family="Georgia, serif">{body}<rect class="pick" fill="none" stroke="#d11" stroke-width="3" display="none"/></svg>'
    (HERE / folder / 'road-template.svg').write_text(svg, encoding='utf-8')
    return svg, dict(id=aid, title=title, town=town, good=good, stats=stats, cells=cells, folder=folder or '.', river=main_river(waters))

areas = []; svgs = []
for a in AREAS:
    svg, info = build(*a); svgs.append(svg); areas.append(info)
    print(a[0], info['stats'])
tpl = (HERE / 'road-map-template.html').read_text(encoding='utf-8')
grid = dict(x0=X0, z0=Z0, cell=CELL, s=S, cols=COLS, rows=ROWS)
# the game's own town (Bayou Main Street), read from the game file so the map can show it at true size
lay = json.loads((HERE.parent / 'town' / 'layout.json').read_text(encoding='utf-8'))
town = dict(roads=[[r[0], r[1], [[round(x), round(z)] for x, z in r[2]]] for r in lay['roads']],
            lots=[[l[0], l[1], l[2], l[3], l[4], l[5] if len(l) > 5 else ''] for l in lay['lots']],
            bayou=[[round(x), round(z)] for x, z in lay['bayou']])
# the six game locations: colours, names and outlines come from the Delta Loop map script, so the two never disagree
dl = (HERE.parent.parent / 'docs' / 'world' / 'maps' / 'build_delta_loop_map.py').read_text(encoding='utf-8')
ns = {'math': math}
exec(dl[dl.index('def smooth_closed'):dl.index('def inside')], ns)
exec(dl[dl.index('KX, KZ ='):dl.index('\nloop = ')], ns)
def outline(pts):
    pts = ns['smooth_closed'](pts, 4) if len(pts) > 4 else pts
    return pts
zones = []
for k, v in sorted(ns['LOC'].items(), key=lambda kv: kv[1]['num']):
    cx, cz = v['c']; rel = lambda pts: [[round(x - cx), round(z - cz)] for x, z in outline(pts)]
    zones.append(dict(id=k, num=v['num'], name=v['name'], gang=v['gang'], color=v['color'], n=v['n'], c=[round(cx), round(cz)], pts=rel(v['pts']),
                      sub=[dict(name=s[0], pts=rel(s[1]), n=s[2]) for s in v.get('sub', [])], extra=[rel(e) for e in v.get('extra', [])]))
layouts = {p.stem: json.loads(p.read_text(encoding='utf-8')) for p in sorted((HERE / 'layouts').glob('*.json'))}
plots = {k: v for k, v in json.loads((HERE.parent / 'mission-buildings' / 'plots.json').read_text(encoding='utf-8')).items() if k != 'note'}
page = tpl.replace('__SVGS__', '\n'.join(svgs)).replace('__DATA__', json.dumps(dict(areas=areas, grid=grid, town=town, zones=zones, layouts=layouts, plots=plots), separators=(',', ':')))
(HERE / 'road-map.html').write_text(page, encoding='utf-8')
print('wrote road-map.html', len(page) // 1024, 'KB')
