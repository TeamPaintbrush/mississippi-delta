"""Turns an area's plain road lines into a proper network: an interstate with bridges, ramps and frontage roads,
and every other road joined at real junctions. Reads <area>/road-template.json (left as it is) and writes
<area>/better-roads.json, which both build_road_map.py and better-roads.js (the 3D page) read.

Run (this folder): python build_better_roads.py        then: python build_road_map.py
Road shapes (c) OpenStreetMap contributors, ODbL. Metres: x east, z south. Heights are above the ground.
"""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
PLAN = {
    'indianola': dict(
        through=[-777.6, -128.0, 439.4, 1321.2],   # crossroads the interstate bridges over (x of the old crossing)
        exits={-777.6: 1, 439.4: 2, 1321.2: 3},    # of those, the ones with ramps, and the exit number
        town='main', core=640,                     # streets this near the middle of that town get sidewalks and parking
        streets=[(700, -660, 1150, -435)],         # so do roads wholly inside these boxes: the middle of Swamp Crossing
        open=[(1067, -517, 12)],                   # kerbs kept clear of parked cars [x, z, metres]: the mouth of Old main street
        drop=[(1437.6, -591.4)]),                  # roads left out, by a point on them: the loop under the Sunken quarter
}
F = 34.0          # frontage road, middle to the middle of the interstate
DECK = 6.6        # road height on the bridges: clears 17 ft
BASE = .5         # interstate height between bridges
CLIMB = 180       # metres of climb up to a bridge
TYPE = {'secondary': 'main', 'tertiary': 'main', 'unclassified': 'county', 'residential': 'county', 'service': 'drive', 'track': 'dirt'}
WIDTH = {'main': 10.8, 'county': 9.2, 'street': 16.4, 'frontage': 9.4, 'drive': 6, 'dirt': 7, 'ramp': 7, 'interstate': 24.4}
dist = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
length = lambda p: sum(dist(a, b) for a, b in zip(p, p[1:]))
ease = lambda k: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, k)))
R1 = lambda p: (round(p[0], 1), round(p[1], 1))

def resample(p, step):
    out = [p[0]]; left = step
    for a, b in zip(p, p[1:]):
        l = dist(a, b); d = left
        while d < l: out.append((a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l)); d += step
        left = d - l
    return out

class Line:
    """The interstate's middle line. locate() gives (distance along, metres to the right)."""
    def __init__(self, pts):
        self.p = pts; self.s = [0]
        for a, b in zip(pts, pts[1:]): self.s.append(self.s[-1] + dist(a, b))
        self.total = self.s[-1]
    def at(self, s, o=0):
        s = max(0, min(self.total - 1e-6, s)); lo, hi = 0, len(self.p) - 1
        while hi - lo > 1:
            m = (lo + hi) // 2
            if self.s[m] <= s: lo = m
            else: hi = m
        a, b = self.p[lo], self.p[lo + 1]; l = dist(a, b); t = (s - self.s[lo]) / l; ux, uz = (b[0] - a[0]) / l, (b[1] - a[1]) / l
        return (a[0] + (b[0] - a[0]) * t - uz * o, a[1] + (b[1] - a[1]) * t + ux * o)
    def locate(self, q):
        best = (1e9, 0, 0)
        for i, (a, b) in enumerate(zip(self.p, self.p[1:])):
            dx, dz = b[0] - a[0], b[1] - a[1]; l2 = dx * dx + dz * dz; t = max(0, min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / l2)); d = math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dz * t)
            if d < best[0]: best = (d, self.s[i] + t * math.sqrt(l2), math.copysign(d, dx * (q[1] - a[1]) - dz * (q[0] - a[0])))
        return best[1], best[2]

def inside(p, poly):
    c = False
    for (ax, az), (bx, bz) in zip(poly, poly[1:] + poly[:1]):
        if (az > p[1]) != (bz > p[1]) and p[0] < (bx - ax) * (p[1] - az) / (bz - az) + ax: c = not c
    return c

def build(area, plan):
    src = json.loads((HERE / area / 'road-template.json').read_text(encoding='utf-8')); roads = src['roads']
    # ---- the interstate: join the old highway pieces, smooth out the survey kinks, run on past both edges
    pts = sorted({tuple(p) for r in roads if r['kind'] == 'trunk' and not r['oneway'] for p in r['pts']})
    a, b = pts[0], pts[4]; k = 300 / dist(a, b); pts.insert(0, (a[0] + (a[0] - b[0]) * k, a[1] + (a[1] - b[1]) * k)); pts.append((1790, pts[-1][1]))
    p = resample(pts, 5)
    for _ in range(60): p = [p[0]] + [((a[0] + 2 * m[0] + b[0]) / 4, (a[1] + 2 * m[1] + b[1]) / 4) for a, m, b in zip(p, p[1:], p[2:])] + [p[-1]]
    C = Line(p); sx = {x: C.locate((x, next(q[1] for q in sorted(pts, key=lambda q: abs(q[0] - x)))))[0] for x in plan['through']}
    height = lambda s: BASE + (DECK - BASE) * max(ease((16 + CLIMB - abs(s - v)) / CLIMB) for v in sx.values())
    S = [i * 5 for i in range(int(C.total // 5) + 1)]
    inter = [[*map(lambda v: round(v, 2), C.at(s)), round(height(s), 3)] for s in S]
    # ---- ramps: they leave (or join) beside the outside lane and meet the frontage road's near lane
    ramps = []
    for x, no in plan['exits'].items():
        for side in (1, -1):            # 1 = south, eastbound. -1 = north, westbound
            for end in (-1, 1):         # west or east of the bridge
                q = []; far, near = 340, 130
                for i in range(71):
                    k = i / 70; d = far + (near - far) * k; s = sx[x] + end * d
                    if s > C.total - 2 or s < 2: continue
                    o = 9.9 + 3.1 * ease(k / .3) + (F - 13.0) * ease((k - .24) / .7); drop = ease((o - 13) / (F - 16))
                    q.append([*map(lambda v: round(v, 2), C.at(s, o * side)), round(height(s) * (1 - drop) + .012 * drop, 3)])
                off = (end == -1) == (side == 1)      # q runs highway -> frontage, which is the way an off ramp is driven
                ramps.append(dict(exit=no, off=off, side='south' if side == 1 else 'north', pts=q if off else q[::-1]))
    # ---- cut the side roads back to the frontage roads
    hits = {1: {}, -1: {}}
    def cross(a, b, o):
        lo, hi = 0.0, 1.0; f = lambda t: C.locate((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))[1] - o; fl = f(0)
        for _ in range(40):
            m = (lo + hi) / 2
            if (f(m) > 0) == (fl > 0): lo = m
            else: hi = m
        s = C.locate((a[0] + (b[0] - a[0]) * lo, a[1] + (b[1] - a[1]) * lo))[0]; return round(s, 1), R1(C.at(round(s, 1), o))
    lines = []; dropped = 0
    for r in roads:
        if r['kind'] == 'trunk' or any(dist(v, k) < 1 for v in r['pts'] for k in plan.get('drop', [])): continue
        q = [tuple(v) for v in r['pts']]; o = [C.locate(v)[1] for v in q]; t = TYPE[r['kind']]
        keep = any(abs(v[0] - x) < 3 and abs(u) < 14 for v, u in zip(q, o) for x in plan['through']) and t != 'drive'
        if min(map(abs, o)) >= F: lines.append((t, q, [])); continue
        runs, cur, marks = [], [], []
        for i, v in enumerate(q):
            if keep or abs(o[i]) >= F: cur.append(v)
            if i + 1 == len(q): break
            cuts = sorted(((f, w) for w in (F, -F) if (o[i] - w) * (o[i + 1] - w) < 0 for f in [(w - o[i]) / (o[i + 1] - o[i])]))
            for f, w in cuts:
                s, pt = cross(v, q[i + 1], w); cur.append(pt); marks.append((int(math.copysign(1, w)), s, pt))
                if not keep and len(cur) > 1 and abs(o[i]) >= F: runs.append(cur); cur = []
        if len(cur) > 1: runs.append(cur)
        for run in runs:
            m = [k for k in marks if k[2] in run]
            if length(run) < 24 or (t == 'drive' and (max(abs(C.locate(v)[1]) for v in run) < F + 14)): dropped += 1; continue
            lines.append((t, run, m))
    # driveways too close to a street corner, or to each other, are left out
    lines.sort(key=lambda l: l[0] == 'drive'); kept = []
    for t, q, m in lines:
        if t == 'drive' and any(abs(s - s2) < 26 for w, s, pt in m for s2 in hits[w]) or t == 'drive' and len(m) == 2 and abs(m[0][1] - m[1][1]) < 26: dropped += 1; continue
        if t == 'drive' and any(abs(C.locate(q[1] if q[0] == pt else q[-2])[0] - s) > .8 * dist(pt, q[1] if q[0] == pt else q[-2]) for w, s, pt in m): dropped += 1; continue   # meets the road at too sharp an angle
        for w, s, pt in m: hits[w][s] = pt
        kept.append((t, q))
    for w in (1, -1):
        have = sorted(hits[w].items()); q = [(0, R1(C.at(0, w * F)))]
        for s in range(20, int(C.total), 20):
            if all(abs(s - h[0]) > 12 for h in have): q.append((s, R1(C.at(s, w * F))))
        q = [v for _, v in sorted(q + have + [(C.total, R1(C.at(C.total, w * F)))])]
        kept.append(('frontage', q if w == 1 else q[::-1]))     # one way: eastbound south of the interstate, westbound north
    # ---- town streets
    lay = HERE / 'layouts' / (area + '.json'); saved = json.loads(lay.read_text(encoding='utf-8')) if lay.exists() else {}; shape = saved.get('shape', {}).get(plan['town']); mid = saved.get('pos', {}).get(plan['town'])
    # ---- graph: a node wherever ways meet, end, or change type
    adj = {}
    for t, q in kept:
        q = [R1(v) for v in q]
        for a, b in zip(q, q[1:]):
            if a != b and b not in adj.get(a, {}): adj.setdefault(a, {})[b] = t; adj.setdefault(b, {})[a] = t
    is_node = lambda v: len(adj[v]) != 2 or len(set(adj[v].values())) > 1
    # leave out bits that no longer reach the rest of the network, and driveway stubs that go nowhere
    group = {}
    for v in adj:
        if v in group: continue
        todo = [v]; group[v] = v
        while todo:
            for w in adj[todo.pop()]:
                if w not in group: group[w] = v; todo.append(w)
    sizes = {}
    for g in group.values(): sizes[g] = sizes.get(g, 0) + 1
    main = max(sizes, key=sizes.get)
    for v in [v for v in adj if group[v] != main]: del adj[v]
    again = True
    while again:
        again = False
        for v in list(adj):
            if len(adj.get(v, {})) != 1: continue
            q = [v]; w = next(iter(adj[v]))
            if adj[v][w] != 'drive': continue
            while len(adj[w]) == 2 and set(adj[w].values()) == {'drive'}: q.append(w); w = next(u for u in adj[w] if u != q[-2]) if len(q) > 1 else w
            if length(q + [w]) < 45:
                for a, b in zip(q, q[1:] + [w]): adj[a].pop(b, None); adj[b].pop(a, None)
                for a in q: adj.pop(a, None)
                dropped += 1; again = True
    nodes = {v: i for i, v in enumerate(v for v in adj if is_node(v))}; edges = []; seen = set()
    def walk(a, b):
        q = [a, b]
        while b not in nodes and b != q[0]:
            c = next(v for v in adj[b] if v != a); a, b = b, c; q.append(b)
        return q
    for a in list(nodes) + list(adj):
        for b in adj[a]:
            if (a, b) in seen or (a not in nodes and any((a, c) in seen for c in adj[a])): continue
            q = walk(a, b)
            for u, v in zip(q, q[1:]): seen.add((u, v)); seen.add((v, u))
            t = adj[a][b]
            if t == 'county' and mid and all(dist(v, mid) < plan['core'] and (not shape or inside(v, shape)) for v in q): t = 'street'
            if t == 'county' and any(all(x0 <= v[0] <= x1 and z0 <= v[1] <= z1 for v in q) for x0, z0, x1, z1 in plan.get('streets', [])): t = 'street'
            edges.append(dict(type=t, a=nodes.get(q[0], -1), b=nodes.get(q[-1], -1), pts=[list(v) for v in q]))
    for e in edges:                     # keep one-way frontage running its own way
        if e['type'] == 'frontage' and (e['pts'][-1][0] - e['pts'][0][0]) * (1 if C.locate(e['pts'][0])[1] > 0 else -1) < 0: e['pts'].reverse(); e['a'], e['b'] = e['b'], e['a']
    # ---- the same roads as plain lines for the planning map, inside the box only
    box = lambda q: [v for v in q if abs(v[0]) <= 1500 and abs(v[1]) <= 1450]
    KIND = dict(main='tertiary', county='residential', street='street', frontage='frontage', drive='service', dirt='track')
    flat = [dict(kind='trunk', lanes=4, width=WIDTH['interstate'], pts=box([v[:2] for v in inter[::4]]))] + [dict(kind='trunk_link', lanes=1, width=WIDTH['ramp'], pts=box([v[:2] for v in r['pts'][::3] + r['pts'][-1:]])) for r in ramps]
    flat += [dict(kind=KIND[e['type']], lanes=1 if e['type'] in ('drive', 'dirt') else 2, width=WIDTH[e['type']] if e['type'] != 'street' else 11.6, pts=box(e['pts'])) for e in edges]
    out = dict(source='OpenStreetMap contributors, ODbL', note='Made by build_better_roads.py from road-template.json. Local metres: x east, z south. pts in interstate and ramps are [x, z, height].',
               interstate=dict(pts=inter, bridges=[dict(s=round(s, 1), x=x, exit=plan['exits'].get(x, 0)) for x, s in sx.items()], frontage=F), ramps=ramps,
               nodes=[list(v) for v in nodes], edges=edges, roads=[r for r in flat if len(r['pts']) > 1])
    if plan.get('open'): out['open'] = plan['open']
    (HERE / area / 'better-roads.json').write_text(json.dumps(out, separators=(',', ':')), encoding='utf-8')
    mi = {}
    for e in edges: mi[e['type']] = mi.get(e['type'], 0) + length(e['pts']) / 1609.344
    print(area, len(nodes), 'nodes', len(edges), 'edges', len(ramps), 'ramps', dropped, 'driveways or stubs left out', {k: round(v, 1) for k, v in mi.items()}, 'interstate', round(C.total / 1609.344, 2), 'mi')
    print('steepest climb', round(max(abs(height(s + 1) - height(s)) for s in range(int(C.total))) * 100, 1), '%;', 'moved from the old line by at most', round(max(abs(C.locate(q)[1]) for q in pts), 1), 'm')
    return out

if __name__ == '__main__':
    for area, plan in PLAN.items(): build(area, plan)
