"""Traces the beige (dirt and county) roads and the blue-green water in the Delta Loop concept image, in image pixels.
Writes delta-loop-roads.json and delta-loop-water.json next to this file. The highway loop is hand-traced in build_delta_loop_map.py.
Run from the project root: python docs/world/maps/trace_reference_roads.py
The image is used for layout inspiration only."""
import json, sys
from pathlib import Path
import numpy as np, cv2
from skimage.morphology import skeletonize

here = Path(__file__).parent
src = here.parents[2] / "references/concepts/Mississippi Delta_ Delta Loop Map-1.png"
im = cv2.imread(str(src)); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
m = ((hsv[..., 0] >= 10) & (hsv[..., 0] <= 25) & (hsv[..., 1] >= 40) & (hsv[..., 1] <= 130) & (hsv[..., 2] >= 170)).astype(np.uint8) * 255
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
# cover title, caption, legend, scale bar, compass and the five name plates
for x0, y0, x1, y1 in [(0,0,480,115),(15,860,490,1024),(1230,790,1536,1024),(760,960,1160,1024),(1400,30,1536,130),
                       (230,220,380,295),(1225,210,1385,290),(625,450,820,540),(130,700,300,785),(1180,710,1340,795),(740,55,810,100),(40,510,100,555),(700,780,765,830)]:
    m[y0:y1, x0:x1] = 0
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
# drop small blobs
n, lab, stats, _ = cv2.connectedComponentsWithStats(m)
keep = np.zeros_like(m)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] >= 260: keep[lab == i] = 255
sk = skeletonize(keep > 0)
H, W = sk.shape
pts = {(y, x) for y, x in zip(*np.nonzero(sk))}
def nb(p):
    y, x = p
    return [(y+dy, x+dx) for dy in (-1,0,1) for dx in (-1,0,1) if (dy or dx) and (y+dy, x+dx) in pts]
deg = {p: len(nb(p)) for p in pts}
nodes = {p for p, d in deg.items() if d != 2}
seen = set(); paths = []
def walk(start, nxt):
    path = [start, nxt]; prev, cur = start, nxt
    while cur not in nodes:
        c = [q for q in nb(cur) if q != prev and (q not in path[-3:])]
        if not c: break
        prev, cur = cur, c[0]; path.append(cur)
    return path
for s in nodes:
    for q in nb(s):
        key = (s, q)
        if key in seen: continue
        p = walk(s, q); seen.add((p[-1], p[-2])); seen.add(key); paths.append(p)
# loops with no nodes
done = {pt for p in paths for pt in p}
for s in list(pts - done):
    if s in done: continue
    p = walk(s, nb(s)[0]); paths.append(p); done |= set(p)
out = []
for p in paths:
    if len(p) < 30: continue
    arr = np.array([[x, y] for y, x in p], np.float32).reshape(-1, 1, 2)
    ap = cv2.approxPolyDP(arr, 2.5, False).reshape(-1, 2)
    if len(ap) >= 2: out.append([[int(x), int(y)] for x, y in ap])
(here / "delta-loop-roads.json").write_text(json.dumps(out), encoding="utf-8")
print(len(out), "road pieces,", sum(len(p) for p in out), "points")

# ---- water: dull teal pixels, cleaned and turned into outlines
w = ((hsv[..., 0] >= 76) & (hsv[..., 0] <= 106) & (hsv[..., 1] >= 28) & (hsv[..., 1] <= 160) & (hsv[..., 2] >= 38)).astype(np.uint8) * 255
w = cv2.morphologyEx(w, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
w = cv2.morphologyEx(w, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))   # wide enough to join river pieces hidden by trees and bridges
for x0, y0, x1, y1 in [(0,0,480,115),(15,860,490,1024),(1230,790,1536,1024),(1400,30,1536,130),(740,55,810,100),(40,510,100,555),(700,780,765,830),
                       (230,220,380,295),(1225,210,1385,290),(625,450,820,540),(130,700,300,785),(1180,710,1340,795),(760,960,1160,1024)]:
    w[y0:y1, x0:x1] = 0
cs, _ = cv2.findContours(w, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
water = []
for c in cs:
    if cv2.contourArea(c) < 600: continue
    ap = cv2.approxPolyDP(c, 2.0, True).reshape(-1, 2)
    if len(ap) >= 3: water.append([[int(x), int(y)] for x, y in ap])
(here / "delta-loop-water.json").write_text(json.dumps(water), encoding="utf-8")
print(len(water), "water shapes")
