"""Draws chapter-one-map.svg. Run: python build_chapter_one_map.py
Coordinates are game units (x, z) as used in viewer/town/world.js; negative z is the top of the map."""
from pathlib import Path
from xml.sax.saxutils import escape

S = 9
def X(x): return (x + 70) * S
def Y(z): return (z + 76) * S + 70
out = []
def rect(cx, cz, w, d, fill, stroke='#1b211d', dash=False, rx=2):
    dd = ' stroke-dasharray="7 5"' if dash else ''
    out.append(f'<rect x="{X(cx-w/2):.0f}" y="{Y(cz-d/2):.0f}" width="{w*S:.0f}" height="{d*S:.0f}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="2"{dd}/>')
def text(cx, cz, s, size=13, fill='#f1e8d0', bold=False, anchor='middle'):
    w = ' font-weight="bold"' if bold else ''
    out.append(f'<text x="{X(cx):.0f}" y="{Y(cz):.0f}" font-size="{size}" fill="{fill}" text-anchor="{anchor}"{w}>{escape(s)}</text>')
def line(pts, color, width=4, dash=False):
    dd = ' stroke-dasharray="10 7"' if dash else ''
    p = ' '.join(f'{X(x):.0f},{Y(z):.0f}' for x, z in pts)
    out.append(f'<polyline points="{p}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linejoin="round"{dd}/>')
def pin(x, z, label, color='#d9a441'):
    out.append(f'<circle cx="{X(x):.0f}" cy="{Y(z):.0f}" r="13" fill="{color}" stroke="#111" stroke-width="2"/>')
    out.append(f'<text x="{X(x):.0f}" y="{Y(z)+4:.0f}" font-size="11" font-weight="bold" fill="#111" text-anchor="middle">{label}</text>')

# Built today
rect(0, 0, 126, 10.8, '#4a504e'); text(-56, 1, 'MAIN STREET', 15, bold=True)
rect(0, -7.5, 126, 4.2, '#8d8874'); rect(0, 7.5, 126, 4.2, '#8d8874')
built = [(-30,-15,12,10,"Sheriff's Office"), (-14,-15.8,14,11.6,'Delta General'), (3,-15,12,10,'Magnolia Diner'),
         (20,-16,13,12,'Moss Motor'), (35,-15.5,10,11,'Picture House'), (-27,18,12,10,'River Mercantile'),
         (3,20,9,8,'Willow Cottage'), (20,21,10,9,'The Porch')]
for x, z, w, d, name in built:
    rect(x, z, w, d, '#8a5a40'); text(x, z + .5, name, 12, bold=True)

out.append('<g id="planned">')
# Planned: streets
for z, name in [(-42, 'DEPOT STREET'), (33, 'CHURCH STREET')]:
    rect(0, z, 126, 7, '#3c4140', '#c9bd93', True); text(-56, z + .8, name, 13)
for x, name in [(-48, 'Canal Rd'), (48, 'Gin Rd')]:
    rect(x, -4, 6, 90, '#3c4140aa', '#c9bd93', True); text(x, 26, name, 12)
# Planned: alleys
rect(0, -25, 90, 4, '#2c302c', '#e0c46c', True); text(-37, -24.2, 'BACK ALLEY', 11)
for x in (-22, -5.5, 11.5, 28): rect(x, -16, 2.6, 14, '#2c302c', '#e0c46c', True)
# Planned: yards, rail, warehouses, homes, lay-by
rect(22, -33, 22, 9, '#5b5138', '#e0c46c', True); text(22, -32, 'A08 Loading yard (fenced)', 12)
rect(20, -25.2 + 0, 9, 3.4, '#6d4a36', '#e0c46c', True); text(20, -24.4, 'Service bay', 11)
rect(-24, -33, 24, 9, '#49503a', '#e0c46c', True); text(-24, -32, 'Laundry yards and sheds', 12)
line([(-63,-50),(63,-50)], '#777', 3); line([(-63,-52),(63,-52)], '#777', 3); text(-52, -53.5, 'Freight line', 12)
for x, w, n in [(-28,18,'Freight depot'), (-2,16,'Warehouse'), (24,22,'Cotton warehouse')]:
    rect(x, -63, w, 12, '#4d4136', '#e0c46c', True); text(x, -62, n, 12)
for x in (-58,-38,-24,-10,4,18,32,58):
    rect(x, 44, 9, 8, '#54604f', '#c9bd93', True)
text(-31, 52, 'Old neighborhood: cottages and porches', 13)
rect(58, -13, 9, 9, '#5b5138', '#e0c46c', True); text(58, -12, 'A09', 12); text(58, -9.8, 'Lay-by', 11)

out.append('</g>')
# Mission route
out.append('<g id="main">')
line([(-30,-8),(-14,-8),(3,-8),(20,-8)], '#e8b84b', 4)
line([(20,-10),(20,-6),(-30,-6),(-30,-10)], '#e8b84b', 3, True)
# Alley chase
for x, z, n in [(-34,-10,'1'), (-9,-10,'2'), (7,-10,'3'), (15,-10,'4'), (-25,-10,'5')]: pin(x, z, n)
out.append('</g>')
out.append('<g id="chase">')
line([(20,-22),(8,-25),(-5.5,-25),(-24,-25),(-24,-33),(-12,-33),(-12,-42),(14,-42),(22,-34),(24,-57)], '#e0524a', 4, True)
legs = [(8,-25,'Behind the garage and diner','Bins go over and a cook steps into your line of fire.','The diner back door swings open.'),
        (-5.5,-25,'The narrow cut','Two gunmen, one at each end.','He runs past something without slowing.'),
        (-24,-33,'Laundry yards','He vanishes among the sheets; a shooter waits behind one.','Feet and shadows under the sheets.'),
        (22,-34,'Loading yard','A truck backs across the exit, with shooters on the dock.','Its reverse lamps come on.'),
        (24,-57,'Warehouse yard','He stops running. Others are waiting.','He looks up at the dock doors.')]
for i, (x, z, *_) in enumerate(legs, 1):
    out.append(f'<g class="leg" data-leg="{i}">'); pin(x, z, f'R{i}', '#e0524a'); out.append('</g>')
out.append('</g>')
out.append('<g id="side">')
for x, z, n in [(24,15,'P1'), (6,14,'P2'), (39,-10,'D1'), (-17,-4.8,'W')]: pin(x, z, n, '#8fc4c9')
out.append('</g>')

W = 140 * S
legend = [('#8a5a40','Built today (solid)'), ('#2c302c','Planned (dashed)'), ('#e8b84b','Main case: 1 call · 2 store · 3 diner · 4 garage · 5 reception'),
          ('#8fc4c9','P1, P2 Porch Light · D1 alarm · W crates in the road'), ('#e0524a','Alley chase from Moss Motor · R1 to R5, one ambush per leg')]
H = Y(56) + 140
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Segoe UI, Arial, sans-serif">',
       f'<rect width="{W}" height="{H}" fill="#242c24"/>',
       '<text x="24" y="34" font-size="24" font-weight="bold" fill="#f1e8d0">Chapter One · The Last Delivery</text>',
       '<text x="24" y="56" font-size="13" fill="#c9bd93">Bayou Main Street, to scale in game units. Dashed areas are proposals for Phase 5.</text>'] + out
for i, (c, t) in enumerate(legend):
    y = Y(56) + 28 + i * 22
    svg.append(f'<rect x="24" y="{y-11}" width="14" height="14" fill="{c}" stroke="#f1e8d0"/><text x="48" y="{y+1}" font-size="13" fill="#f1e8d0">{escape(t)}</text>')
svg.append('</svg>')
Path(__file__).with_name('chapter-one-map.svg').write_text('\n'.join(svg), encoding='utf-8')

import json
info = [{'title': t, 'what': a, 'warn': b} for _, _, t, a, b in legs]
page = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chapter One map</title><style>
body{margin:0;background:#1b211d;color:#f1e8d0;font:14px "Segoe UI",Arial,sans-serif;display:flex;flex-wrap:wrap;gap:16px;padding:16px}
main{flex:1 1 640px;min-width:0}svg{width:100%;height:auto;display:block}
aside{flex:0 1 300px;position:sticky;top:16px;align-self:flex-start}
label{display:block;padding:3px 0}button{margin:0 4px 4px 0;padding:7px 11px;background:#2c302c;color:inherit;border:1px solid #e0524a;border-radius:4px;cursor:pointer}
button.on{background:#e0524a;color:#111}#story{min-height:110px;border-left:3px solid #e0524a;padding-left:10px}
.leg{cursor:pointer}.leg.on circle{stroke:#fff;stroke-width:5}
</style></head><body><main>__SVG__</main><aside>
<p><a href="../../../maps/delta-loop-map.html" style="color:#e8b84b">◀ Delta Loop: all six locations</a><br><a href="town-map.html" style="color:#e8b84b">Whole town map</a> · <a href="road-map.html" style="color:#e8b84b">Road map</a></p>
<h2>Show</h2>
<label><input type="checkbox" data-layer="planned" checked> Planned areas</label>
<label><input type="checkbox" data-layer="main" checked> Main case</label>
<label><input type="checkbox" data-layer="side" checked> Side work</label>
<label><input type="checkbox" data-layer="chase" checked> Alley chase</label>
<h2>The alley chase</h2><div id="buttons"></div><div id="story">Pick a leg, or click a red marker.</div>
</aside><script>
const legs=__LEGS__
const buttons=legs.map((l,i)=>{const b=document.createElement('button');b.textContent='R'+(i+1);b.onclick=()=>pick(i);document.getElementById('buttons').append(b);return b})
const marks=[...document.querySelectorAll('.leg')]
function pick(i){
  buttons.forEach((b,n)=>b.classList.toggle('on',n===i));marks.forEach((m,n)=>m.classList.toggle('on',n===i))
  const box=document.querySelector('[data-layer=chase]');box.checked=true;document.getElementById('chase').style.display=''
  const s=document.getElementById('story');s.innerHTML='<h3></h3><p></p><p><b>Warning sign:</b> <span></span></p>'
  s.querySelector('h3').textContent=(i+1)+'. '+legs[i].title;s.querySelector('p').textContent=legs[i].what;s.querySelector('span').textContent=legs[i].warn
}
marks.forEach((m,i)=>m.onclick=()=>pick(i))
document.querySelectorAll('[data-layer]').forEach(c=>c.onchange=()=>document.getElementById(c.dataset.layer).style.display=c.checked?'':'none')
</script></body></html>"""
Path(__file__).with_name('chapter-one-map.html').write_text(page.replace('__SVG__', '\n'.join(svg)).replace('__LEGS__', json.dumps(info)), encoding='utf-8')
