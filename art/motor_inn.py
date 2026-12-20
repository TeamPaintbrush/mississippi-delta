"""Blender 4.3: blender -b --factory-startup -P art/motor_inn.py"""
import bpy, math, pathlib

base=pathlib.Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
materials={}
def material(color):
 if color not in materials:
  m=bpy.data.materials.new(color)
  m.diffuse_color=tuple((int(color[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
  materials[color]=m
 return materials[color]
def piece(x,y,z,w,h,d,col,tilt=0,turn=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y),rotation=(tilt,0,turn))
 o=bpy.context.object
 o.scale=(w,d,h)
 o.data.materials.append(material(col))
cream='d9bc8c'
iron='3c4142'
rust='964832'
# Folded metal roofs, rolled fascia and raised seams
for x,z,w,d,y in [(0,-4,40.6,10.4,6.86),(-16,6.7,8.7,14.5,6.62),(16,6.7,8.7,14.5,6.62)]:
 for s in [-1,1]:
  a=s*.19
  piece(x,y+.48,z+s*d/4,w,.23,d*.515,'714136',a)
  for i in range(int(w/.68)+1):
   piece(x-w/2+i*.68,y+.61,z+s*d/4,.05,.07,d*.515,'a15c40',a)
  piece(x,y+.48-d*.048,z+s*d/2,w,.31,.15,cream)
 piece(x,y+.5+d*.048,z,w+.1,.24,.34,rust)
# Weathered room sunshades and wall coolers
for i in range(6):
 x=(i-2.5)*25/6+.82
 for y in [0,3.1]:
  for j in range(7):
   piece(x+(j-3)*.29,y+2.51,.5,.29,.09,.96,cream if j%2 else rust,.3)
   piece(x+(j-3)*.29,y+2.31,.94,.29,.18,.07,cream if j%2 else rust)
  piece(x,y+.61,.28,1.15,.51,.47,'b4aa91')
  for j in range(5):piece(x-.09,y+.45+j*.076,.526,.83,.037,.024,iron)
# Chrome pool ladders
for s in [-1,1]:
 for z in [9.66,10.34]:
  pts=[(s*4.16,-.02,z)]+[(s*(4.48-.32*math.cos(i*math.pi/8)),.52+.32*math.sin(i*math.pi/8),z) for i in range(9)]+[(s*4.8,0,z)]
  curve=bpy.data.curves.new('Rail','CURVE')
  curve.dimensions='3D';curve.bevel_depth=.045;curve.bevel_resolution=1
  spline=curve.splines.new('POLY');spline.points.add(len(pts)-1)
  for p,(x,y,v) in zip(spline.points,pts):p.co=(x,-v,y,1)
  o=bpy.data.objects.new('Pool ladder',curve);bpy.context.collection.objects.link(o)
  curve.materials.append(material('e4dfcc'))
 # Sun bleached sling chairs along the pool walls
 for z in [6.33,13.67]:
  x=s*3.54
  for j in range(10):
   piece(x+s*(j-4.5)*.18,.45+max(0,j-6)*.13,z,.17,.09,.69,'398580' if j%3 else cream)
  for k in [-1,1]:piece(x+k*.58,.21,z,.08,.42,.63,cream)
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active=bpy.context.selected_objects[0]
bpy.ops.object.convert(target='MESH')
bpy.ops.object.join()
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.context.object.name='Bayou Motor Inn'
bpy.ops.wm.save_as_mainfile(filepath=str(base/'motor_inn.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(base.parent/'viewer/public/motor-inn.glb'),export_format='GLB')
