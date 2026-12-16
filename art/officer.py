"""Rebuild the officer from the repository root with Blender 4.3."""
import bpy as b
import sys
investigator = "--investigator" in sys.argv
asset = "investigator" if investigator else "officer"
from math import acos, atan2, degrees, hypot, sqrt, sin, cos, pi, radians, copysign
from mathutils import Vector, Quaternion
from pathlib import Path

b.ops.wm.read_factory_settings(use_empty=True)
root = Path(__file__).resolve().parents[1]
verts, faces, slots, groups, bones = [], [], [], {}, {}
palette = {}
def bone(name, parent, head, tail):
    global current
    current = name
    bones[name] = parent, head, tail
    groups[name] = []

def surface(color, rows):
    if color not in palette:
        mat = b.data.materials.new(color)
        mat.diffuse_color = [((int(color[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)] + [1]
        mat.metallic = .68 if color in (gold, brass, silver) else 0
        mat.roughness = .36 if mat.metallic else .78
        palette[color] = mat
    start, n = len(verts), len(rows[0])
    for row in rows:
        verts.extend([Vector(v)*.01 for v in row])
    groups[current].extend(range(start,len(verts)))
    polys = [tuple(reversed(range(start,start+n)))]
    for a in range(start,len(verts)-n,n):
        for k in range(n):
            i,j = a+k,a+(k+1)%n
            polys.append((i,j,j+n,i+n))
    polys.append(tuple(range(len(verts)-n,len(verts))))
    faces.extend(polys)
    slots.extend([list(palette).index(color)]*len(polys))

def power(x,p):
    return copysign(abs(x)**p,x)
def loft(c,levels,x=0,y=0,p=.8,n=28):
    rows=[]
    for z,w,d,*shift in levels:
        dy,dx=(shift+[0,0])[:2]
        rows.append([(x+dx+w*power(cos(t*2*pi/n),p),y+dy+d*power(sin(t*2*pi/n),p),z) for t in range(n)])
    surface(c,rows)
def oval(c,x,y,z,w,d,h,tilt=0):
    rows=[]
    for j in range(13):
        a=(j/12-.5)*3.13
        rows.append([(x+w*cos(a)*cos(t)*cos(tilt)+h*sin(a)*sin(tilt),y+d*cos(a)*sin(t),
                      z+h*sin(a)*cos(tilt)-w*cos(a)*cos(t)*sin(tilt)) for t in [i*pi/10 for i in range(20)]])
    surface(c,rows)
def line(c,r,*points):
    rows=[]
    path=list(map(Vector,points))
    ref=Vector((0,1,0))
    for i,v in enumerate(path):
        axis=(path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized()
        if abs(axis.dot(ref))>.98: ref=Vector((1,0,0))
        u=axis.cross(ref).normalized()
        v_axis=axis.cross(u)
        ref=-v_axis
        radius=r[i] if isinstance(r,list) else r
        rows.append([v+radius*(cos(t)*u+sin(t)*v_axis) for t in [i*pi/6 for i in range(12)]])
    surface(c,rows)
def box(c,x,y,z,w,d,h):
    loft(c,[(z-h,w*.92,d*.92),(z-h*.87,w,d),(z+h*.87,w,d),(z+h,w*.92,d*.92)],x,y,.23,16)

skin,light,shade,lip='b67857','c88c69','925840','783f36'
shirt,seam,fold='555744','73725a','383e32'
pant,crease='353833','252925'
dark,leather,edge='171819','362821','594234'
gold,brass,silver='e5af53','9b692c','b0aba0'
hair,lock,glint='2c201c','432d22','614333'
if investigator:
    shirt,seam,fold='202532','c5b9a4','454455'
    pant,crease='302e33','211f24'
    skin,light,shade,lip='c1876b','d79979','a26050','8a3a37'
    hair,lock,glint='19161b','2b2123','4e3531'
bone('Pelvis',None,(0,0,94),(0,0,105))
loft(pant,[(85,10,7),(90,17,11),(96,18,12),(101,16,10)])
loft(leather,[(96,18.6,12.5),(101,18.4,12.4)],p=.73)
for z in [96.5,100.5]: loft(edge,[(z,18.7,12.6),(z+.25,18.7,12.6)],p=.73)
box(brass,0,-12.6,98.5,4,.65,2.5)
box(leather,0,-13.2,98.5,3.4,.3,1.9)
box(gold,2,-13.6,98.5,1.8,.25,.24)
for s in [-1,1]:
    box(leather,7*s,-11.8,98.5,1,.85,3.3)
    if investigator:
        if s==1:
            box(leather,10,-12,98,3.7,1,4.4)
            loft(gold,[(94,1,.3),(96,3.2,.4),(101,3.2,.4),(102,1,.3)],10,-13.2)
            oval(brass,10,-13.6,98,2.2,.4,2.6)
            oval(gold,10,-14,98,1.35,.25,1.4)
    else:
        box(dark,18*s,-3,96,3.5,5,6)
        box(leather,18*s,-3,99,3.8,5.3,3)
        oval(brass,18*s,-8.4,98,.55,.25,.55)
        box(leather,10*s,10,96,4,2.5,5)
bone('Spine','Pelvis',(0,0,105),(0,0,148))
if investigator:
    # Fitted jacket, ivory blouse and separate notched lapels.
    loft(shirt,[(94,20,12),(103,18,12),(113,15,10),(122,16,11),
        (134,20,13,-1),(142,22,11),(146,21,10),(149,9,7)])
    loft(seam,[(100,9,2,-11),(110,8,2,-10),(120,7,3,-10),
        (132,10,4,-12),(140,9,3,-10),(147,8,2,-8)])
    loft(skin,[(135,1,1,-15),(144,5,3,-10),(149,5.6,7,-3),(160,5.2,5)])
    for z,y in [(104,-13),(111,-12),(118,-13),(125,-14.7),(132,-16)]:
        oval('887869',0,y,z,.45,.3,.45)
    for side in [-1,1]:
        x=side
        loft(shirt,[(91,4,3,-8,x*15),(103,6,4,-9,x*13),(114,5,4,-8,x*11),
            (127,6,5,-10,x*11),(137,6,5,-9,x*14),(145,6,4,-6,x*14)])
        loft('353848',[(109,.2,.2,-12,x*6),(134,4,1,-15,x*11),
            (139,4,1,-13,x*13),(140,1,1,-12,x*11),(143,4,1,-11,x*11),(149,1,.6,-7,x*7)])
        loft('e0d4bc',[(137,.1,.1,-15,x*8),(144,3,1,-12,x*7),(150,1,.6,-6,x*6)])
        line(crease,.5,(x*10,-13,108),(x*16,-12,111))
    box(dark,-15,-11,141,2.3,1.2,3)
    for j in range(4): box(fold,-15,-12.4,140+j*.8,1.7,.2,.14)
else:
    loft(shirt,[(100,16,11),(102,18.8,13),(104,19,12.7),(105,17.8,12),
     (109,18.6,12.3),(112,17.7,11.7),(122,19,12.5),(134,22,14,-1),
     (141,23,13,-.5),(146,22,11),(149,13,9),(150,8,7)])
    for z in [108,113,119,125,131]:
        box(fold,0,-(12 if z<120 else 12+(z-120)*.17),z,.85,.42,3.1)
        oval(edge,0,-(12.55 if z<120 else 12.55+(z-120)*.17),z,.53,.3,.53)
    loft(skin,[(135,1,1,-15),(143,6,3,-11),(149,7,8,-3),(151,7,7),(161,6,6)])
    for s in [-1,1]:
        line(fold,[.2,1.1,1.6,.3],(0,-15.6,134),(s*4,-14,141),(s*8,-10,148),(s*7,4,151))
        loft(seam,[(137, .2,.2,-14,s*11),(144,4.6,1.2,-12.5,s*8),(150,2,1,-7,s*7)])
        line(seam,1,(s*9,0,150),(s*21,0,147))
        oval(brass,s*12,-2,149.7,.7,.8,.35)
        x=s*10.8
        loft(fold,[(121,1,.6),(123,5.5,1.2),(133,5.5,1.2)],x,-12.6)
        box(shirt,x,-13.5,127,5.2,.7,4.6)
        loft(seam,[(128,1,.5),(130,5.6,1),(133,5.6,1)],x,-14.2)
        oval(leather,x,-15.3,130,.55,.28,.55)
        for j in range(3):
            line(fold,[.04,.44,.04],(s*17,-6,106+j*4),(s*12,-10,105+j*4),(s*5,-12.6,104+j*3))
    # Enamel and brass star
    oval(brass,10,-14.4,138,3.7,.64,3.9)
    oval(fold,10,-15,138,3.2,.4,3.4)
    for i in range(6):
        t=i*pi/3
        x,z=10+4*sin(t),138+4*cos(t)
        line(gold,[1.45,.18],(10,-15.55,138),(x,-15.55,z))
        oval(gold,x,-15.55,z,.42,.36,.42)
    oval(brass,10,-16.6,138,1.65,.36,1.65)
    oval(gold,10,-17,138,1.1,.2,1.1)
    box(dark,-16,-11,142,3.3,2,4.4)
    for j in range(6): box(crease,-16,-13.1,140+j*.85,2.4,.24,.21)
    line(dark,.6,(-16,-11,145),(-17,-8,149),(-17,0,150),(-18,9,145),(-19,9,128),(-17,8,105),(-16,5,100))
bone('Head','Spine',(0,0,153),(0,0,181))
if investigator:
    loft(skin,[(154,2,3,-5),(155,4,5,-4),(158,6.5,7,-2.4),(162,8,8.7,-.8),
        (165,9,9.6,-.25),(168,9,9),(170,9,10),(175,9,9.8),(181,6,7)],p=.78)
    oval(lip,0,-9.55,159.5,2.85,.48,.54)
    oval('b7655a',0,-9.64,159.1,2.05,.42,.48)
    loft(light,[(162,1,1,-10),(162.8,1.25,1.45,-10.35),(164,1,1.2,-10),(169,1,.8,-9)])
else:
    loft(skin,[(154,3,3,-6),(155,5,5,-4.6),(158,7.8,7,-2),(161,8.7,8,-1),
     (165,9.1,9.5,-.25),(168,9,9),(170,9.1,10),(175,9,9.9,.4),(180,7,8),(182,3,3)],p=.72)
    loft('664536',[(153.7,3,3,-6),(155,5.6,5.2,-4.6),(158,8,7.3,-2),(160.4,8.85,8.35,-1),
     (160.9,8.7,8.35,-1)],p=.73)
    oval(shade,0,-9.5,159.8,3.8,.8,1.45)
    oval(lip,0,-10.2,160,3.5,.24,.36)
    oval('b67158',0,-10.25,159.6,2.4,.28,.32)
    loft(light,[(162,1.2,1,-10),(162.7,1.65,1.8,-10.6),(163.6,1.36,1.8,-10.6),
     (166,1,1.1,-9.3),(170,1.5,.8,-9.4)])
for s in [-1,1]:
    oval(shade,s*9,0,164,1.6,1.5,3.3,s*.18)
    oval(skin,s*9.5,-.9,164,1,.7,2.6,s*.18)
    oval(lip,s*9.5,-1.53,164,.53,.25,1.55)
    oval(skin,s*1.32,-10.5,162.75,.9,1,.74)
    oval(lip,s*1.23,-11.32,162.47,.56,.3,.28)
    if investigator:
        oval(gold,s*9.4,-1.5,161.8,.44,.38,.44)
    else:
        line(lock,[.23,.82,.64,.08],(s*.08,-10.42,161.25),(s*1.6,-10.34,161.3),(s*3,-10,160.7),(s*4,-9.2,159))
    oval(shade,s*3.95,-9,166.8,2.9,.64,1.22,-s*.09)
    oval('dfc8a8',s*3.9,-9.5,166.8,1.96,.51,.56,-s*.09)
    oval(fold,s*3.75,-9.99,166.85,.56,.18,.57)
    oval(dark,s*3.75,-10.14,166.85,.32,.12,.39)
    oval('fff4de',s*3.75-.19,-10.25,167.12,.14,.08,.14)
    line(hair,[.08,.21,.17,.04],(s*1.9,-9.9,166.7),(s*3.4,-10.07,167.46),(s*5,-9.85,167.47),(s*6.1,-9.42,166.95))
    if investigator:
        line(hair,[.16,.38,.32,.04],(s*1.6,-10.24,169),(s*3,-10.1,169.4),(s*5.5,-9.55,170),(s*7.5,-8,169))
        continue
    line(hair,[.32,.68,.54,.05],(s*1.25,-10.24,168.3),(s*3,-10.1,168.85),(s*5.5,-9.55,169.42),(s*7.5,-8,168.8))
    line(lock,[.1,1,1.5,2],(s*8.65,-3,161),(s*8.6,-3,166),(s*8.7,-3,171),(s*7,0,176))
if investigator:
    oval(hair,0,3,174,10,10,10)
    oval(hair,0,-1,177,10.1,10.1,6.8)
    oval(lock,-3,-4,177,6.9,7,5.9,-.3)
    oval(lock,0,6,167,9.6,6.3,10)
    oval(hair,0,14,164,7.8,7,7.2)
    for s in [-1,1]:
        for i in range(6):
            line(lock if i%2 else hair,[1.5,2.1,2.4,2.2,.5],
                 (-2,-9+i,174+i),(s*5,-9+i,175+i),(s*8.7,-4+i,171+i),
                 (s*9,4+i,168+i),(s*3,13,163))
            oval(lock,s*(i+.7),17,164,1.75,3,6-i*.35,s*.46)
        line(lock,[1.4,1,.55,.32,.04],(s*7,-7,174),(s*9,-7,169),
             (s*8,-8,163),(s*9,-9,159),(s*8,-8,154))
        line(glint,[.33,.22,.04],(s*9,-6,170),(s*10,-6,166),(s*9,-7,162))
else:
    oval(hair,0,3,173,10,9.5,10)
    oval(lock,0,-1,177,10.2,10.3,6.5)
    oval(hair,0,6,166,9,6,9)
    for i in range(-5,6):
        x=i*1.39
        h=abs(i)**2*.16
        for offset,r,c in [(0,2.48,lock if i%2 else hair),(.8,.28,glint)]:
            line(c,[.08,r*.7,r,r,r,.1],(x-1,-6,172-h),(x-1,-8-offset,175-h),
                 (x-1,-8-offset,179-h),(x+1,-3,182-h+offset),(x+1,5,181-h+offset),(x,11,168-h))
    for s in [-1,1]:
        for j in range(4):
            line(lock,[.1,1.25,1.3,.05],(s*8,-5,174-j),(s*9.2,0,176-j*1.5),(s*9,5,173-j*1.6),(s*7,8,164-j*2))
for s in [-1,1]:
    suffix='.L' if s>0 else '.R'
    def limb(name,parent,start,end):
        bone(name+suffix,parent if parent in ('Spine','Pelvis') else parent+suffix,start,end)
    limb('Arm','Spine',(21*s,0,141),(26*s,0,112))
    loft(shirt,[(111,6,6,0,5*s),(118,6.6,7,0,5*s),(121,6,6,0,4*s),(123,7,7,0,4*s),
        (135,7.6,8,0,2*s),(141,7,7.3),(145,5.4,6),(147,2,3)],21*s)
    for j in range(3):
        loft(seam if j==1 else shirt,[(113+j*2,7,7),(114+j*2,7.6,7.5),(116+j*2,7,7)],26*s)
    if not investigator:
        oval(fold,s*30,0,134,1,4,5)
        oval(brass,s*30.8,0,134,.6,3,3.8)
    limb('Forearm','Arm',(26*s,0,112),(27*s,-3,88))
    loft(skin,[(87,3.4,3.5,-3,s),(96,4,4.4,-2,s),(105,5.7,6,-1),(112,5.7,5.8),(116,5,5)],26*s)
    if s>0:
        loft(leather,[(89,4.2,4.2),(92.5,4.6,4.6)],27,-2.6)
        oval(silver,31,-2.6,91,.85,2.8,2.8)
        oval(dark,31.6,-2.6,91,.44,2.3,2.3)
        line(gold,.14,(32,-4,91),(32,-2.6,91),(32,-2,92))
    limb('Hand','Forearm',(27*s,-3,88),(27*s,-3,74))
    oval(skin,27*s,-3,84,3.1,4.4,6)
    oval(light,s*25,-6.6,82,1.6,1.55,4,s*.35)
    for j in range(4):
        y=-6+j*2
        limb('Finger'+str(j),'Hand',(27*s,y,82),(25*s,y,74))
        line(skin,[1.29,1.11,.8],(s*27,y,82),(s*27,y,77),(s*25,y,74+abs(j-1)))
    limb('Thigh','Pelvis',(10*s,0,94),(11*s,-1,52))
    loft(pant,[(49,6.8,7,-1,s),(55,7,8,-1,s),(59,7.8,8.4,0,s),(62,7.5,8,0,s),
        (77,9,10),(88,9.6,10.7),(94,8,9)],10*s)
    if not investigator:
        box(crease,s*18,0,72,1.8,6,7)
        box(pant,s*19,0,72,1.45,5.8,6.7)
        box('41443d',s*19,0,77,1.8,6,2.3)
    limb('Shin','Thigh',(11*s,-1,52),(11*s,0,10))
    loft(pant,[(15,6,6),(22,7,7),(26,6,6),(35,7.2,8,1),(44,7,7.4),(47,7.6,8,-1),(50,7,7,-1),(54,6.6,7,-1)],11*s)
    for j in range(3):
        line(crease,[.1,.5,.03],(s*6,-5,54-j*3),(s*11,-8.4,52-j*3),(s*17,-5,53-j*3))
    loft(leather,[(7,6.6,7),(16,6.5,7),(23,7,7.6),(24,7.6,8)],11*s)
    for z in range(11,24,3):
        for a in [-1,1]: line(edge,.38,(11*s+3*a,-6.8,z),(11*s-3*a,-7.2,z+2))
    limb('Boot','Shin',(11*s,0,10),(11*s,-15,5))
    loft(dark,[(0,7.3,14,-6),(3,7.6,14.3,-6)],11*s,p=.52)
    loft(leather,[(3,7.3,14,-6),(6,7.2,13.6,-6),(8,7,13,-5.8),(10,6.6,9,-2),(13,6,6)],11*s,p=.61)
from mathutils import Euler
# The local +Y axis of the attachment runs from grip to lens.
bone('Torch','Hand.R',(-23.6,-3,81),(-23.6,-3,65))
def ring(color,z,r,h):
    loft(color,[(z,r,r),(z+h,r,r)],-23.6,-3,1)
ring(dark,66,2.2,19)
ring(crease,65.5,3.7,5)
ring(silver,65.4,3.3,.3)
ring(brass,70.5,3.2,.7)
for z in range(72,85,2): ring(crease,z,2.36,.5)
ring(dark,84,2.5,1.5)

# Fictional solid costume prop with a charcoal silhouette and edge highlights.
bone('DutyProp','Hand.R',(-26,-3,81),(-26,-3,60))
graphite='333940'
box(graphite,-26,-9.4,73.7,1.95,1.8,10.6)
box('202328',-26,-7.05,74,1.79,.92,9.8)
loft('1c2024',[(76.4,1.65,1.8,-1.4),(78,1.8,5.2),
    (81,1.78,6.6,1),(83.7,1.68,6.1,1.4),(84.5,1.4,4.5,2)],-26,-3,.28,16)
box('191c20',-26,4.5,82,1.96,.6,3.25)
for side in (-1,1):
    box('515861',-26+side*1.94,-10.52,73.6,.065,.09,9.8)
    for j in range(5):
        box('21262b',-26+side*1.95,-9.3,79+j*.76,.09,1.02,.13)
    oval(brass,-26+side*1.98,-9.4,76,.09,.52,.52)
bone('Spark','DutyProp',(-26,-9.5,62),(-26,-9.5,58))
oval('ffe1a3',-26,-9.5,61,1.7,1.7,3)
for i in range(5):
    line('ffb35b',[.88,.03],(-26,-9.5,62),(-26+4*cos(i*2*pi/5),-9.5+4*sin(i*2*pi/5),58))

mesh=b.data.meshes.new('Uniform and figure')
mesh.from_pydata(verts,[],faces)
mesh.update()
obj=b.data.objects.new('Investigator' if investigator else 'Deputy',mesh)
b.context.preferences.filepaths.save_version=0
scene=b.context.scene
scene.collection.objects.link(obj)
for mat in palette.values(): mesh.materials.append(mat)
for poly,slot in zip(mesh.polygons,slots):
    poly.material_index=slot
    poly.use_smooth=len(poly.vertices)==4
rig=b.data.objects.new('Officer',b.data.armatures.new('Officer'))
scene.collection.objects.link(rig)
b.context.view_layer.objects.active=rig
b.ops.object.mode_set(mode='EDIT')
for name,(parent,start,end) in bones.items():
    joint=rig.data.edit_bones.new(name)
    joint.head=Vector(start)*.01
    joint.tail=Vector(end)*.01
    if parent: joint.parent=rig.data.edit_bones[parent]
b.ops.object.mode_set(mode='OBJECT')
for name,ids in groups.items(): obj.vertex_groups.new(name=name).add(ids,1,'REPLACE')
obj.parent=rig
obj.modifiers.new('Skeleton','ARMATURE').object=rig
scene.render.fps=24
# Each row is one 24 fps sample. A planted sole travels backward at the
# intended ground speed, rolling about the heel (-) or toe (+).
# Airborne targets are (ankle depth in m, ankle height in m, pitch in degrees).
walk = (1.32, -.345, [-14,-7,-2,0,0,0,0,0,0,0,0,2,7,17,32], [
    (.335,.226,40),(.305,.246,38),(.216,.233,31),(.084,.192,20),
    (-.064,.15,9),(-.203,.127,0),(-.31,.129,-7),(-.366,.139,-13),(-.375,.135,-16)])
run = (3.0, -.285, [-6,0,0,0,5,21,44], [
    (.447,.321,62),(.409,.445,73),(.286,.525,68),(.103,.538,53),
    (-.091,.462,35),(-.267,.342,14),(-.354,.25,-1),(-.38,.191,-10),(-.356,.153,-12)])

def ankle(gait, frame):
    speed, start, planted, swing = gait
    if frame >= len(planted):
        return swing[frame-len(planted)]
    pitch=planted[frame]
    angle=radians(pitch)
    pivot=.08 if pitch<0 else -.20
    depth=start+speed*frame/24 + pivot*(1-cos(angle))-.10*sin(angle)
    return depth, .10*cos(angle)-pivot*sin(angle), pitch

def stride(run_cycle, frame, phase):
    # Solve both legs together so the same hip height can reach both targets.
    gait=run if run_cycle else walk
    period=len(gait[2])+len(gait[3])
    targets=[ankle(gait,(frame+offset)%period) for offset in (0,period//2)]
    hip=.862-.05*cos(2*phase-.75*pi) if run_cycle else .905-.024*cos(2*phase-.24*pi)
    length=hypot(.42,.01)
    rest=degrees(atan2(.01,.42))
    for y,z,_ in targets:
        hip=min(hip,z+sqrt((2*length-.004)**2-y*y))
    lean=(10 if investigator else 13) if run_cycle else (2 if investigator else 4)
    twist=(11 if run_cycle else 6)*cos(phase-.3)*(.8 if investigator else 1.1)
    angles={'Spine':(lean+1.5*sin(2*phase),2*sin(phase),twist),
            'Head':(-lean*.83,-1.5*sin(phase),-.85*twist)}
    for sign,side,(y,z,pitch) in zip((1,-1),('.L','.R'),targets):
        half=degrees(acos(hypot(y,hip-z)/(2*length)))
        thigh=degrees(atan2(y,hip-z))-half+rest
        shin=2*(half-rest)
        angles['Thigh'+side]=(thigh,0,0)
        angles['Shin'+side]=(shin,0,0)
        angles['Boot'+side]=(pitch-thigh-shin,0,0)
        swing=sign*cos(phase-(.18 if investigator else .34))*(.88 if investigator else 1)
        trailing=sign*cos(phase-.62)
        angles['Hand'+side]=(5*trailing,sign*3,3*swing)
        angles['Arm'+side]=((29+36*swing if run_cycle else 9+20*swing)-lean,-sign*4,0)
        angles['Forearm'+side]=(-76+13*trailing if run_cycle else -21+8*trailing,0,0)
    return angles, hip-.94

def pivot(phase):
    """Alternate planted feet. Solve the knees in the pelvis coordinate frame."""
    cycles=phase*4/(2*pi)
    height=-.028+.009*cos(4*pi*cycles)
    sway=-.026*sin(2*pi*cycles)
    angles={'Pelvis':(0,0,degrees(phase)), 'Spine':(4,2*sin(2*pi*cycles),6),
            'Head':(-3,0,10+5*cos(4*pi*cycles))}
    for sign,side in [(1,'.L'),(-1,'.R')]:
        u=(cycles+(0 if sign==1 else .5))%1
        progress=min(1,2*u)
        yaw=(progress**2*(3-2*progress)-u-.25)*pi/2
        lift=(.077 if investigator else .09)*sin(pi*progress)**2
        target=Vector((sign*.11*cos(yaw)-sign*.10-sway,sign*.11*sin(yaw),lift-.84-height))
        upper=Vector((sign*.01,-.01,-.42))
        lower=Vector((0,.01,-.42))
        axis=target.normalized()
        forward=Vector((0,-1,0))
        bend=(forward-axis*forward.dot(axis)).normalized()
        along=(upper.length_squared-lower.length_squared+target.length_squared)/(2*target.length)
        knee=along*axis+sqrt(max(0,upper.length_squared-along**2))*bend
        thigh=upper.rotation_difference(knee)
        shin=lower.rotation_difference(target-knee)
        for part,q in [('Thigh',thigh),('Shin',thigh.inverted()@shin),
                       ('Boot',shin.inverted()@Quaternion((0,0,1),yaw))]:
            angles[part+side]=tuple(map(degrees,q.to_euler()))
        angles['Arm'+side]=(6+sign*10*sin(2*pi*cycles),-sign*5,0)
        angles['Forearm'+side]=(-18,0,0)
    return angles,height,sway

if investigator:
    rig.scale=(.87,.93,.95)
rig.animation_data_create()
clips=[('Idle',96),('Look around',144),('Walk',24),('Run',16),('Crouch',72),('Turn',96),('Radio',96),('Selection',120),('Check watch',96),
                       ('Light scan',144),('Light idle',96),('Light walk',24),
                       ('Light run',16),('Light crouch',72),('Light equip',96)]
for verb in ('Draw','Stow','Fire'):
    for movement in ('Idle','Walk','Run','Crouch','Turn'):
        clips.append((verb+' · '+movement, 96 if verb=='Fire' else 48))

for label,duration in clips:
    act=b.data.actions.new(label)
    act.use_fake_user=True
    rig.animation_data.action=act
    flashlight=label.startswith('Light ')
    motion=label.removeprefix('Light ').capitalize() if flashlight else label
    verb,separator,base=label.partition(' · ')
    if separator:
        motion=base
    for f in range(0,duration+1,1 if separator or motion in ("Walk","Run","Turn") else 2):
        t=f*2*pi/duration
        a=sin(t)
        k=(1-cos(t))/2
        rotations={'Spine':(1+a,0,0),'Head':(-2,1,5*a)}
        height=sway=0
        if motion in ('Idle','Look around','Selection'):
            breath=sin(t+.22*sin(t))
            rotations['Spine']=(2+1.5*breath,1.8*a,2*sin(t+.3))
            rotations['Head']=(-2-breath,1.4*cos(t),(8 if investigator else 4)*sin(t-.45))
            for sign,side in [(1,'.L'),(-1,'.R')]:
                rotations['Arm'+side]=(2+sign*2*a,-sign*(4+breath),0)
                rotations['Forearm'+side]=(-8+2*breath,0,0)
        if label=='Look around': rotations['Head']=(3*sin(2*t),-4*a,52*a)
        if motion=='Turn': rotations,height,sway=pivot(t)
        if label=='Selection':
            rotations.update(Spine=(1,3,14*k),Head=(-8*k,-5,-32*k))
        if label=='Radio':
            rotations.update({'Arm.R':(-24*k,0,-5*k),'Forearm.R':(-139*k,25*k,0),'Head':(14*k,0,-33*k)})
        if label=='Check watch':
            rotations.update({'Arm.L':(-42*k,4*k,0),'Forearm.L':(-56*k,0,-64*k),'Head':(28*k,0,9*k)})
        if motion=='Crouch':
            if separator: k=.9+.04*a
            height=-.38*k
            angle=__import__('math').acos(1+height/.84)*180/pi
            rotations.update(Spine=(32*k,0,0),Head=(-22*k,0,0))
            for side in ['.L','.R']:
                rotations['Thigh'+side]=(-angle,0,0)
                rotations['Shin'+side]=(2*angle,0,0)
                rotations['Boot'+side]=(-angle,0,0)
                rotations['Forearm'+side]=(-55*k,0,0)
        if motion in ('Walk','Run'):
            period=16 if motion=='Run' else 24
            rotations,height=stride(motion=='Run',f,2*pi*f/period)
        pulse=0
        reveal=0
        if separator:
            # Each gesture runs over the existing lower-body cycle.
            progress=f/duration if verb=='Draw' else 1-f/duration
            def ease(x):
                x=min(1,max(0,x))
                return x*x*(3-2*x)
            lift=1 if verb=='Fire' else ease((progress-.16)/.63)
            reveal=1 if verb=='Fire' else ease((progress-.07)/.22)
            if verb=='Fire':
                pulse=max(0,1-abs(f%24-8)/2)**2
            lean,_,turn=rotations['Spine']
            bob=sin(4*pi*f/period) if motion in ('Walk','Run') else a
            arc=sin(pi*lift)
            rotations['Arm.R']=(-lean*lift-38*lift+5*bob*lift,6+18*arc,0)
            rotations['Forearm.R']=(-47*lift-16*arc-8*pulse,0,-turn*.7*lift)
            rotations['Hand.R']=(-5*lift+4*bob*lift-6*pulse,0,0)
            rotations['Head']=(-lean*.8+2*bob,0,-turn*.8)
        if flashlight:
            scan=motion=='Scan'
            lift=min(1,max(0,(k-.06)*2.3)) if motion=='Equip' else 1
            lift=lift*lift*(3-2*lift)
            sway=32*a if scan else 0
            if scan:
                rotations['Spine']=(4,0,10*a)
                rotations['Head']=(8+4*cos(2*t),0,25*sin(t+.18))
            lean,_,turn=rotations['Spine']
            bounce={'Walk':3,'Run':6}.get(motion,1.5)
            pitch=-72+bounce*sin(2*t)+(5*cos(t) if scan else 0)
            upper=-16*lift+3*sin(t)*lift
            rotations['Arm.R']=(upper-lean,5,0)
            rotations['Forearm.R']=((pitch-upper)*lift,0,sway-turn*.65)
            rotations['Hand.R']=(0,0,0)
        for sign,side in [(1,'.L'),(-1,'.R')]:
            if sign==-1 and (flashlight or separator): continue
            for j in range(4):
                curl=8+3*j+(14 if motion=='Run' else 0)+3*sin(t+j*.25)
                rotations['Finger'+str(j)+side]=(0,sign*curl,0)
        for joint in rig.pose.bones:
            basis=joint.bone.matrix_local.to_quaternion()
            joint.rotation_quaternion=basis.inverted() @ Euler(tuple(map(radians,rotations.get(joint.name,(0,0,0))))).to_quaternion() @ basis
            joint.keyframe_insert('rotation_quaternion',frame=f+1)
            if joint.name in ('DutyProp','Spark'):
                size=reveal if joint.name=='DutyProp' else pulse
                joint.scale=(max(.00001,size),)*3
                joint.keyframe_insert('scale',frame=f+1)
            if joint.name=='Torch':
                joint.scale=(1,)*3 if flashlight else (.00001,)*3
                joint.keyframe_insert('scale',frame=f+1)
            if joint.name=='Pelvis':
                joint.location=basis.inverted() @ Vector((sway*cos(t),sway*sin(t),height))
                joint.keyframe_insert('location',frame=f+1)
rig.animation_data.action=b.data.actions['Idle']
scene.frame_set(1)
b.ops.wm.save_as_mainfile(filepath=str(root/'art'/f'{asset}.blend'),compress=True)
b.ops.export_scene.gltf(filepath=str(root/'viewer/public'/f'{asset}.glb'),export_animation_mode='ACTIONS',export_frame_range=False,export_anim_slide_to_zero=True)
