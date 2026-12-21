"""Build the shared town meshes. blender -b --factory-startup -P art/delta_kit.py"""
from pathlib import Path
import math, random
import bpy
from mathutils import Vector, Euler
from mathutils.bvhtree import BVHTree
base = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
rng=random.Random(601)
verts,faces,colors=[],[],[]
cream='efe0bb'
iron='393832'
wood='855333'
dark='39291f'
rust='994d30'
green='285452'
def surface(points, color):
    faces.append(tuple(range(len(verts),len(verts)+len(points))))
    verts.extend((x,-z,y) for x,y,z in points)
    colors.append(tuple((int(color[j:j+2],16)/255)**2.2 for j in (0,2,4)))
def box(x,y,z,w,h,d,color,rx=0,ry=0,rz=0):
    rot=Euler((rx,ry,rz)).to_matrix()
    v=[Vector((x,y,z))+rot@Vector((a*w/2,b*h/2,c*d/2))
       for c in [-1,1] for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    for f in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(3,7,6,2),(1,2,6,5),(0,4,7,3)]:
        surface([v[i] for i in f],color)
def drum(x,y,z,r,h,col,n=12):
    ring=[(x+r*math.sin(i*math.tau/n),y,z+r*math.cos(i*math.tau/n)) for i in range(n)]
    top=[(a,b+h,c) for a,b,c in ring]
    surface(top,col)
    for i in range(n):surface([ring[i-1],ring[i],top[i],top[i-1]],col)
def finish(name):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    # Short, local hemisphere rays shade crevices only. No baked sun direction.
    tree=BVHTree.FromPolygons(verts,faces)
    layer=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
    mesh.color_attributes.active_color=layer
    for poly,color in zip(mesh.polygons,colors):
        n=poly.normal
        u=n.orthogonal().normalized()
        v=n.cross(u)
        for li in poly.loop_indices:
            pt=mesh.vertices[mesh.loops[li].vertex_index].co
            p=pt.lerp(poly.center,.035)+n*.004
            occlusion=0
            for j in range(8):
                theta=j*2.4
                direction=(n*(.3+.1*j)+u*math.cos(theta)+v*math.sin(theta)).normalized()
                dist=tree.ray_cast(p,direction,.55)[3]
                if dist is not None:occlusion+=1-dist/.55
            layer.data[li].color=(*[c*(1-occlusion*.089) for c in color],1)
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    verts.clear()
    faces.clear()
    colors.clear()
# Ten by four metres with the seams down the slope.
for i in range(18):
    x=(i-8.5)*10/18
    col=rng.choice(['ededeb','d2ccc1','bdbab0','dddaca','ecece5'])
    box(x,0,0,10/18,.045,4,col)
    box(x-.264,.04,0,.033,.063,4,'fcf6e8')
    for j in range(3):
        z=rng.choice([-1,1])*rng.uniform(1.4,1.94)
        box(x+rng.uniform(-.2,.2),.0235,z,rng.uniform(.025,.12),.003,rng.uniform(.07,.48),'9b6040')
box(0,-.036,1.98,10,.14,.08,'8a7766')
finish('Tin')
# Storm windows with sill, louvres and head flashing.
for s in [-1,1]:
    box(.79*s,0,0,.37,1.76,.13,green)
    for j in range(8):box(.79*s,-.62+j*.176,.078,.29,.107,.066,'406963',.3)
    for j in [-1,1]:box(.81*s,j*.59,.12,.32,.06,.036,iron)
    box(.546*s,0,.083,.09,1.63,.12,cream)
box(0,.86,.05,1.39,.14,.32,cream)
box(0,-.855,.07,1.37,.13,.37,'ccb691')
box(0,.96,.025,1.48,.065,.39,'675340')
finish('Shutters')
# Ornamental porch knees and turned column collars.
for y,r,h in [(0,.145,.14),(.14,.113,.24),(.38,.12,.07),(2.16,.11,.09),(2.25,.14,.16),(2.41,.17,.16)]:
    drum(0,y,0,r,h,cream,8)
for s in [-1,1]:
    box(.31*s,2.32,0,.76,.09,.115,cream,rz=.77*s)
    for j in range(3):box(s*(.21+.13*j),2.39+.055*j,0,.058,.33-.11*j,.074,'d3b989')
finish('Post')
# Timber crease under the dormer, louvred opening and pitched cap.
box(0,.53,0,2.12,1.06,1.52,'b99261')
for z in [.766,-.766]:
    surface([(-1.06,1,z),(1.06,1,z),(0,1.84,z)],'d3bb8c')
for i in range(11):
    y=.09+i*.145
    box(0,y,.78,min(2.12,(1.85-y)*2.51),.123,.055,'d8c297')
box(0,.76,.844,1.05,1.04,.12,green)
for i in range(7):box(0,.37+i*.13,.927,.88,.074,.12,'668071',.3)
for s in [-1,1]:
    box(s*.56,.75,.87,.094,1.2,.14,cream)
    box(s*.58,1.45,0,1.62,.12,2.06,'6f3924',rz=-s*.665)
    box(s*.58,1.425,1.03,1.65,.15,.11,cream,rz=-s*.665)
    for i in range(6):box(s*.58,1.53,-.93+i*.36,1.61,.055,.047,'a86742',rz=-s*.665)
box(0,.195,.875,1.34,.12,.28,cream)
finish('Dormer')
# Roof condenser with twin fans, grille and conduit.
box(0,.09,0,2.26,.18,1.45,iron)
box(0,.59,0,2.1,.88,1.31,'8d8876')
box(0,1.04,0,2.19,.09,1.41,'b9b095')
for s in [-1,1]:
    drum(.534*s,1.09,0,.472,.045,iron,16)
    for i in range(4):box(.534*s,1.145,0,.82,.024,.13,'827b66',ry=i*.785)
    drum(.534*s,1.17,0,.11,.05,'383933')
    for j in range(7):box(0,.29+j*.098,.68*s,1.91,.051,.08,'363530')
for i in range(2):box(1.48,.16,.29+i*.22,.93,.12,.1,'655444')
finish('Condenser')
# Pallet, framed shipping crate, diagonal planks and steel straps.
for s in [-1,0,1]:box(s*.65,.07,0,.13,.14,1.36,wood)
box(0,.19,0,1.68,.1,1.4,'a8784b')
for j in range(8):box((j-3.5)*.195,.67,0,.187,.91,1.24,rng.choice(['9b673e','b48757','935231']))
for s in [-1,1]:
    for h in [.29,1.08]:box(0,h,s*.65,1.6,.11,.08,'deb37b')
    box(0,.68,s*.65,1.57,.12,.074,'cda476',rz=s*.45)
    box(.54*s,.67,0,.071,.99,1.4,iron)
box(.31,.82,.711,.27,.18,.01,cream)
finish('Freight')
# Galvanized rain barrel and banding.
drum(0,0,0,.35,1,'56635d',16)
for y in [.04,.26,.74,.96]:drum(0,y,0,.367,.043,iron,16)
drum(0,1.005,0,.31,.012,'655b44')
drum(.19,1.017,0,.046,.04,iron)
finish('Barrel')
# Hand-cut porch decking.
for i in range(11):box(0,0,(i-5)*.17,10,.072,.161,rng.choice(['986740','835337','a57348','906145']))
finish('Deck')
# Brick flue and terracotta pots.
box(0,1.23,0,.69,2.46,.69,'a18467')
for j in range(13):
    for s in [-1,1]:
        box(s*.19,.09+j*.19,0,.36,.171,.764,rng.choice(['854636','aa6347','904b32','723626']),ry=0)
box(0,2.51,0,.93,.14,.93,'b39475')
for s in [-1,1]:
    drum(.205*s,2.57,0,.143,.34,'924629')
    drum(.205*s,2.9,0,.167,.084,'b06445')
    drum(.205*s,2.986,0,.121,.01,dark)
finish('Flue')
# Porch Lane gallery, local origin at the upper landing's back edge.
box(0,-.11,.91,8.3,.22,1.89,'6c4632')
box(0,-.14,1.87,8.35,.2,.13,cream)
for j in range(12):
    box(0,.018,.079+j*.153,8.26,.044,.146,rng.choice(['996443','ac734e','845438']))
for x in [-3.81,-.99,.99,3.81]:
    box(x,1.29,1.64,.16,2.58,.16,cream)
    for y in [.15,2.39]:box(x,y,1.64,.25,.26,.25,'d0b385')
    for s in [-1,1]:
        if abs(x+s*.47)<4:box(x+s*.28,2.23,1.64,.84,.085,.095,cream,rz=.77*s)
for y in [.16,.99]:
    box(0,y,1.66,7.72,.09,.14,'2d4c47')
    for s in [-1,1]:box(s*3.81,y,.82,.14,.09,1.64,'2d4c47')
for i in range(37):box((i-18)*.201,.56,1.66,.068,.8,.069,cream)
for s in [-1,1]:
    for i in range(8):box(s*3.81,.56,.15+i*.19,.068,.8,.069,cream)
    # Clay boxes and trailing foliage.
    x=s*2.4
    box(x,.84,1.83,1.46,.29,.29,'8f442a')
    box(x,.96,1.83,1.52,.075,.34,'be744f')
    for i in range(9):
        box(x+(i-4)*.164,1.052,1.87,.18,rng.uniform(.14,.3),.25,rng.choice(['516536','748344','455630']),rz=i*.36)
        if i%3==0:box(x+(i-4)*.164,.91,2,.125,.39,.1,'536b37',rz=.3)
finish('Gallery')
# Stripped porch. Only the sheets still nailed down remain over the rafters.
for z in [.08,1.64]:
    box(0,0,z,9.48,.18,.21,'62412b')
for j in range(17):
    x=(j-8)*.57
    length=1.38 if j==12 else 2.31
    box(x,.26-.09*length,length/2-.11,.125,.16,length,'7c5b44',rx=.18)
    if j in [10,11,12,15]:continue
    tilt=.38 if j==13 else .18
    box(x,.42-tilt*1.18,1,.569,.056,2.44,rng.choice(['924c31','804932','694233','75412b','936344']),rx=tilt)
    box(x-.255,.47-tilt*1.18,1,.035,.069,2.44,'562e21',rx=tilt)
for j in [1,2,3,5,7]:
    box((j-8)*.57,.35,.94,.45,.055,1.47,'455859',rx=.18)
finish('Rafters')
# Rusted pump stand on its concrete footing with a bent handle and spout.
box(0,.075,0,.88,.15,.72,'837766')
for y,r,h,c in [(.15,.29,.09,iron),(.24,.145,.85,'396157'),(1.09,.22,.1,'73432e'),(1.19,.19,.38,'34574d'),(1.57,.225,.09,iron)]:
    drum(0,y,0,r,h,c)
box(-.29,1.33,0,.4,.13,.14,'3a544e',rz=.17)
box(-.46,1.24,0,.125,.21,.14,'623e27')
box(.25,1.68,0,.86,.072,.084,iron,rz=-.31)
box(.7,1.42,0,.36,.08,.105,'764124',rz=-.86)
finish('Pump')
# Single-wide trailer. Long axis along X, door facing +Z. All dimensions in metres.
enamel='d3c7a8'
stripe='39736b'
glass='293b3d'
box(0,1.98,-1,10,2.7,4.25,enamel)
box(0,.58,-1,9.95,.19,4.18,iron)
for s in [-1,1]:
    z=-1+s*2.14
    for j in range(15):
        y=.71+j*.18
        box(0,y,z,10.02,.04,.053,'b1a789')
        box(s*5.01,y,-1,.054,.04,4.27,'b1a789')
    for y,h in [(1.19,.27),(1.45,.075),(3.12,.16)]:
        box(0,y,z+s*.038,10.13,h,.052,stripe)
        box(s*5.048,y,-1,.058,h,4.35,stripe)
    for x in [-4.98,4.98]:
        box(x,1.96,z,.128,2.74,.15,'aa9d87')
        box(x*.92,.25,z-s*.28,.37,.5,.48,'736655')
    # Twin axles with polygonal tires and inset hubs.
    for x in [1.65,2.55]:
        for r,d,col in [(.405,.235,'272421'),(.223,.261,'a49c86'),(.111,.288,'513b30')]:
            for k in range(12):box(x+r*.5*math.sin(k*math.pi/6),.406+r*.5*math.cos(k*math.pi/6),z-s*.22,.54*r,r,d,col,rz=-k*math.pi/6)
    for x in [-3.23,1.57,3.86]:
        box(x,2.24,z+s*.08,1.61,1.25,.126,cream)
        box(x,2.24,z+s*.15,1.45,1.1,.045,glass)
        for k in range(4):box(x,2.66-.22*k,z+s*.19,1.47,.078,.12,'908f82',rx=-s*.35)
        box(x,2.24,z+s*.22,.058,1.13,.055,cream)
    box(s*5.08,2.26,-1,.12,1.27,1.82,cream)
    box(s*5.16,2.26,-1,.06,1.12,1.65,glass)
    for j in range(5):box(s*5.2,1.82+j*.22,-1,.09,.057,1.66,'a99c88')
# Shallow folded metal roof, patch seams and vent boots.
for s in [-1,1]:
    box(0,3.42,-1+s*1.14,10.38,.155,2.33,'908e81',rx=s*.084)
    for j in range(15):box((j-7)*.72,3.5,-1+s*1.14,.05,.063,2.33,'b2b099',rx=s*.084)
for x in [-3.7,3.1]:
    drum(x,3.45,-1.45,.14,.44,'59493c')
    drum(x,3.87,-1.45,.23,.08,'aba795')
# Screen door, striped canvas and freestanding stoop.
box(-.85,1.8,1.245,1.14,2.37,.154,iron)
box(-.85,1.8,1.334,1.02,2.27,.055,cream)
box(-.85,2.23,1.381,.87,1.22,.054,glass)
box(-.44,1.68,1.445,.07,.21,.08,iron)
for j in range(10):
    col=stripe if j%2 else 'e1cd9f'
    box(-.85+(j-4.5)*.32,2.99,2,.318,.068,1.91,col,rx=.21)
    box(-.85+(j-4.5)*.32,2.7,2.92,.318,.22,.065,col)
box(-.85,.611,1.97,2.89,.135,1.58,wood)
for j in range(3):box(-.85,.49-.18*j,2.9+j*.278,1.53,.112,.29,'9d7852')
for s in [-1,1]:
    for z in [1.4,2.72]:box(-.85+s*1.34,1.42,z,.089,2.84,.089,'655846')
    for y in [.91,1.55]:box(-.85+s*1.34,y,2.07,.09,.075,1.42,iron)
    box(-.85+s*.8,.92,3.12,.08,.09,1.21,iron,rx=.575)
    box(-.85+s*.8,.4,3.56,.077,.8,.077,iron)
finish('SingleWide')
# Collapsing porch screen, vines and buckled storm boards on the right bay.
box(1.25,1.26,0,2.38,2.47,.055,'403e30')
for j in range(12):
    h=rng.uniform(.51,1.29)
    box(.18+j*.194,h/2,.052,.184,h,.065,rng.choice(['71553b','63533f','927450']),rz=rng.uniform(-.055,.055))
for x in [.06,1.2,2.46]:box(x,1.29,.112,.086,2.51,.088,'978467')
for y in [.09,1.23,2.47]:box(1.24,y,.12,2.5,.1,.08,'948063')
box(1.22,1,.21,2.68,.163,.069,'aa875b',rz=.41)
box(1.74,1.82,.18,1.39,.134,.058,'65503c',rz=-.69)
for j in range(8):
    x=2.5-j*.222
    for k in range(2+(j*7)%8):
        box(x+.065*math.cos(k*2),2.6-k*.18,.26,.203,.224,.125,rng.choice(['344427','667539','505a32']),rz=k*1.74+j)
finish('VineScreen')
# Storm patch tied to the slope with battens. Local Z runs downhill.
for i in range(8):
    length=2.68+rng.uniform(-.36,.21)
    box((i-3.5)*.31,.069,(length-2.7)*.5,.32,.036,length,rng.choice(['345360','3e6068','385052']),rz=.065*math.sin(i))
for x in [-1.06,.87]:box(x,.123,0,.094,.086,2.69,'876548',ry=.062)
for z in [-1.05,1.02]:box(0,.181,z,2.6,.063,.105,'65513e',ry=-.035)
finish('StormPatch')
# Enamel fuel dispenser, meter faces on both sides and a sagging rubber hose.
red='a33929'
silver='b3aea0'
rubber='262628'
box(0,.084,0,1.12,.168,.69,iron)
box(0,.65,0,.99,1.03,.57,red)
box(0,1.59,0,1.08,.96,.66,'ebdab0')
box(0,2.09,0,1.11,.13,.7,red)
box(0,2.18,0,.94,.07,.59,'813525')
for s in [-1,1]:
    box(0,1.69,s*.338,.91,.52,.042,iron)
    for y in [1.61,1.78]:
        box(0,y,s*.369,.67,.12,.04,'b6c8a1')
        for j in range(6):box((j-2.5)*.094,y,s*.396,.044,.082,.015,'423e32')
    for j,c in enumerate(['c8973e','537455',red]):
        box((j-1)*.24,1.264,s*.35,.186,.126,.062,c)
    box(0,.92,s*.293,.94,.06,.031,cream)
    for i in range(5):box(0,.31+i*.064,s*.291,.56,.026,.025,'663629')
    for i in range(11):
        box(rng.uniform(-.42,.42),rng.uniform(.19,.98),s*.292,.064,.032,.018,'724136')
def hose(points):
    for (x,y),(a,b) in zip(points,points[1:]):
        box((x+a)/2,(y+b)/2,0,.062,math.hypot(a-x,b-y)+.03,.064,rubber,rz=math.atan2(x-a,b-y))
hose([(.5,1.88),(.76,1.83),(.87,1.58),(.86,.52),(.78,.32),(.64,.29),(.583,.47),(.63,1.2)])
box(.63,1.32,0,.13,.39,.148,iron,rz=-.27)
box(.59,1.53,0,.22,.055,.08,silver,rz=-.43)
finish('Dispenser')
# A dented outdoor ice merchandiser with twin insulated doors.
box(0,.79,0,1.96,1.53,.88,'ccc8b2')
box(0,1.59,0,2.08,.14,.96,'618590')
box(0,.09,0,2,.16,.92,'465352')
for s in [-1,1]:
    box(s*.465,.68,.455,.861,.965,.061,iron)
    box(s*.465,.68,.495,.794,.885,.057,'f2e8d0')
    box(s*.174,.702,.551,.073,.24,.09,silver)
    for y in [.39,.96]:box(s*.86,y,.552,.134,.058,.07,iron)
    for j in range(7):box(s*.986,.52+j*.084,0,.035,.036,.58,'646357')
finish('IceBox')
# Stacked glass soda bottles in returnable painted timber cases.
for layer in range(3):
    y=.04+layer*.37
    col=['913d26','af8232','366056'][layer]
    box(0,y,0,1.08,.08,.7,wood)
    for s in [-1,1]:
        box(0,y+.16,s*.325,1.08,.26,.054,col)
        box(s*.51,y+.16,0,.06,.26,.6,col)
        box(0,y+.16,s*.359,.63,.059,.016,'dcc791')
    for j in range(5):
        for k in [-1,1]:
            x=(j-2)*.18
            drum(x,y+.08,k*.14,.074,.22,'254e37',6)
            drum(x,y+.3,k*.14,.045,.082,'5a773f',6)
            drum(x,y+.38,k*.14,.051,.026,'dfbc63',6)
finish('Returns')
# Courthouse parapet, standing seam pediment and brass six-point star.
stone='dfcda4'
brass='dca54c'
forest='25443d'
box(0,.22,0,6.6,.44,.64,stone)
for j in range(15):
    box(0,.46+j*.147,0,6.1-j*.39,.15,.38,forest)
for s in [-1,1]:
    box(s*1.61,1.47,0,4.07,.25,.86,stone,rz=-s*.637)
    box(s*1.65,1.64,0,4.23,.123,1,'53665b',rz=-s*.637)
    for j in range(5):box(s*(.63+j*.52),.099,.37,.26,.29,.16,'aa9471')
# Raised star with a round enamel centre.
for k in range(6):
    a=k*math.pi/3
    def radial(r,t,depth):
        return (r*math.sin(t),1.27+r*math.cos(t),depth)
    p=radial(.84,a,.33)
    m=radial(.41,a,.49)
    l=radial(.43,a-math.pi/6,.33)
    r=radial(.43,a+math.pi/6,.33)
    c=radial(0,0,.44)
    for triangle,col in [([c,m,l],brass),([l,m,p],'f8cf76'),([p,m,r],'b77b2d'),([r,m,c],brass)]:
        surface(triangle,col)
    box(*p,.112,.112,.11,brass,rz=a)
for radius,depth,col in [(.335,.51,brass),(.265,.52,forest),(.142,.53,'efbc61')]:
    surface([(radius*math.cos(j*math.pi/8),1.27+radius*math.sin(j*math.pi/8),depth) for j in range(16)],col)
finish('CountyCrest')
# Rusticated limestone entrance pier and bronze hurricane lamp.
box(0,1.97,0,.435,3.94,.435,'aa9576')
for j in range(10):box(0,.64+j*.31,0,.489,.297,.49,stone)
for y,w,h in [(.21,.71,.42),(.461,.63,.099),(3.73,.61,.2),(3.92,.74,.18)]:
    box(0,y,0,w,h,w,stone)
box(0,2.68,.31,.346,.78,.225,iron)
box(0,2.7,.436,.245,.51,.068,'ffdb81')
for y in [2.39,3.01]:box(0,y,.36,.434,.092,.4,'51402e')
finish('EntryPier')
# Steel intake door and observation grille, faces +Z.
box(0,1.55,0,2.13,3.1,.23,iron)
box(0,1.47,.135,1.85,2.92,.106,'45635c')
box(0,.24,.219,1.75,.41,.06,'969584')
box(0,1.96,.22,1.1,.63,.095,'202827')
for j in range(6):box((j-2.5)*.177,1.96,.281,.043,.67,.05,'887a64')
box(.71,1.19,.248,.08,.51,.123,iron)
box(1.24,1.36,.037,.27,.49,.15,'292e30')
box(1.24,1.47,.132,.19,.11,.064,'86b98f')
finish('IntakeDoor')
# Bald cypress. Irregular tapered sections, fluted knees and flattened crowns.
def limb(start,end,r1,r2,palette,n=6):
    a,b=Vector(start),Vector(end)
    axis=(b-a).normalized()
    u=axis.orthogonal().normalized()
    v=axis.cross(u)
    ring=[u*math.cos(i*math.tau/n)+v*math.sin(i*math.tau/n) for i in range(n)]
    for i,p in enumerate(ring):
        q=ring[i-1]
        surface([a+q*r1,a+p*r1,b+p*r2,b+q*r2],rng.choice(palette))
    surface([b+p*r2 for p in ring],palette[0])
def crown(x,y,z,r):
    offset=rng.random()
    rim=[]
    for i in range(8):
        a=i*math.pi/4+offset
        length=r*rng.uniform(.74,1.24)
        rim.append((x+math.cos(a)*length,y+rng.uniform(-.14,.15),z+.79*math.sin(a)*length))
    for i,p in enumerate(rim):
        surface([rim[i-1],(x+.27,y+r*.54,z),p],rng.choice(['657135','52652e','737a3e','4c5b2e','53682f']))
        surface([rim[i-1],p,(x,y-r*.33,z)],rng.choice(['324122','3f4f26','384323']))
bark=['594434','654c3b','493c30','785f44']
limb((0,-.25,0),(0,1.8,0),.88,.36,bark,10)
limb((0,1.79,0),(-.19,6,0),.37,.235,bark,9)
limb((-.19,5.94,0),(.16,8.86,.22),.24,.087,bark)
for j in range(9):
    a=j*math.tau/9
    u,v=math.cos(a),math.sin(a)
    limb((1.16*u,-.1,1.16*v),(.26*u,rng.uniform(1.5,2.55),.26*v),.285,.095,bark,5)
    r=rng.uniform(1.48,2.12)
    limb((u*r,-.2,v*r),(u*(r+.08),rng.uniform(.28,.73),v*r),.177,.042,bark,5)
# Lower forks carry the three moss curtains placed by wetlands.js.
for j in range(7):
    a=j*math.tau/3+(0 if j<3 else .95)
    u,v=math.cos(a),math.sin(a)
    y=5.65+j*.42
    r=2.36 if j<3 else 1.68
    fork=(r*u,y,r*v)
    limb((-.13,y-1.27,0),fork,.183,.088,bark)
    for s in [-1,1]:
        tip=(u*(r+.33)-v*s*.68,y+.83+.24*s,v*(r+.33)+u*s*.68)
        limb(fork,tip,.09,.043,bark,4)
        crown(*tip,rng.uniform(1.16,1.84))
crown(.24,9.31,.18,1.86)
finish('Cypress')
# Double-sided ribbons start at the branch. Their depth below it controls wind.
for j in range(14):
    x=(j-6.5)*.082
    z=rng.uniform(-.14,.14)
    length=rng.uniform(.93,3.48)*(1-abs(x)*.74)
    width=rng.uniform(.049,.11)
    tone=rng.choice(['a7ab82','888e69','6d7759','959d7d'])
    last=None
    for i in range(5):
        t=i/4
        dx=x+math.sin(j+i*1.56)*.065
        dz=z+.11*math.sin(j-i)
        w=width*(1-.9*t)
        pair=[(dx+s*w,-t*length,dz+s*w*math.cos(j)) for s in [-1,1]]
        if last:surface([*last,*reversed(pair)],tone)
        last=pair
finish('SpanishMoss')
# Sedge blades and three tall cattails, kept as one instanced clump.
for i in range(34):
    a=i*2.4
    u,v=math.cos(a),math.sin(a)
    r=rng.uniform(.025,.56)
    h=rng.uniform(.35,1.18)
    surface([(u*r-v*.057,0,v*r+u*.057),(u*r+v*.057,0,v*r-u*.057),
             (u*(r+.24)+v*.044,h*.73,v*(r+.24)-u*.044),(u*(r+.56),h,v*(r+.56))],
             rng.choice(['55602c','667330','979343','7e813c']))
for j in [-1,0,1]:
    h=1.38+j*.17
    drum(j*.22,0,j*.16,.022,h,'757838',5)
    drum(j*.22,h-.21,j*.16,.059,.31,'6c3d1d',6)
finish('Cattails')
# A discarded tire with an open centre and a pair of worn tread bands.
profile=[(.236,0),(.354,0),(.428,.044),(.428,.182),(.352,.232),(.236,.232)]
def tirepoint(a,p):
    r,h=p
    return (math.sin(a)*r,h,math.cos(a)*r)
for i in range(14):
    a,b=i*math.tau/14,(i+1)*math.tau/14
    for j,p in enumerate(profile):
        q=profile[j-1]
        surface([tirepoint(a,q),tirepoint(b,q),tirepoint(b,p),tirepoint(a,p)],'343131' if j%2 else '242324')
finish('Tire')
bpy.ops.wm.save_as_mainfile(filepath=str(base/'delta_kit.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(base.parent/'viewer/public/delta-kit.glb'),export_format='GLB',export_attributes=True,export_vertex_color='ACTIVE')
