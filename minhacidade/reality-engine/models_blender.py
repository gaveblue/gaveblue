"""Original game assets, created from architectural primitives in Blender 4."""
import bpy, math, random
from mathutils import Vector
from pathlib import Path
OUT=Path(__file__).parent/'assets'
OUT.mkdir(exist_ok=True)
MATS={}
def mat(n,c,rough=.72,metal=0):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 MATS[n]=m
for n,c,r,m in [
 ('Plaster',(.70,.65,.56),.88,0),('White',(.82,.81,.76),.72,0),('Brick',(.62,.38,.25),.87,0),('Concrete',(.53,.53,.50),.9,0),('Roof',(.65,.44,.31),.88,0),('DarkRoof',(.21,.26,.28),.68,0),('Metal',(.28,.31,.33),.45,.55),('Glass',(.12,.24,.29),.16,.38),('LitGlass',(.12,.24,.29),.16,.38),('Wood',(.36,.23,.14),.79,0),('Grass',(.26,.34,.16),.95,0),('Bark',(.19,.12,.073),.91,0),('LeafA',(.16,.29,.069),.88,0),('LeafB',(.26,.36,.085),.87,0),('LeafC',(.10,.20,.05),.88,0),('LeafD',(.30,.42,.12),.9,0),('Garage',(.38,.42,.40),.49,.25),('Sign',(.15,.25,.28),.55,.2),('Red',(.48,.12,.083),.55,0)]:
 mat(n,c,r,m)
class Model:
 def __init__(self):self.parts={}
 def poly(self, name, verts, faces, scale=2.5):
  data=self.parts.setdefault(name,[[],[],[]]);start=len(data[0]);data[0].extend(verts)
  for f in faces:
   data[1].append(tuple(start+i for i in f))
   v=[Vector(verts[i]) for i in f]
   n=(v[1]-v[0]).cross(v[2]-v[0]); axis=max(range(3),key=lambda i:abs(n[i]));axes=[i for i in range(3) if i!=axis]
   data[2].append([(p[axes[0]]*scale,p[axes[1]]*scale) for p in v])
 def box(self,n,x,y,z,w,d,h):
  v=[(x+i*w/2,y+j*d/2,z+k*h/2) for k in [-1,1] for j in [-1,1] for i in [-1,1]]
  self.poly(n,v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)])
 def beam(self,n,a,b,r,r2=None,N=8):
  a,b=Vector(a),Vector(b);v=(b-a).normalized();u=v.cross(Vector((0,0,1)))
  if u.length<.001:u=Vector((1,0,0))
  u.normalize();w=v.cross(u);r2=r if r2 is None else r2
  verts=[tuple(c+radius*(math.cos(i*2*math.pi/N)*u+math.sin(i*2*math.pi/N)*w)) for c,radius in [(a,r),(b,r2)] for i in range(N)]
  self.poly(n,verts,[tuple(range(N-1,-1,-1)),tuple(range(N,N*2))]+[(i,(i+1)%N,(i+1)%N+N,i+N) for i in range(N)])
 def roof(self,n,x,y,z,w,d,h,hip=False):
  # wedge with full-thickness eaves and proper normals
  a=w*.24 if hip else w*.5
  v=[(x-w/2,y-d/2,z),(x+w/2,y-d/2,z),(x+w/2,y+d/2,z),(x-w/2,y+d/2,z),(x-a,y,z+h),(x+a,y,z+h)]
  self.poly(n,v,[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4),(0,3,2,1)],3.7)
  self.box('Metal',x,y-d/2,z,.99*w,.015,.013);self.box('Metal',x,y+d/2,z,.99*w,.015,.013)
  self.beam(n,(x-a,y,z+h),(x+a,y,z+h),.012,.012,10)
 def win(self,x,y,z,w,h,side=1,axis=0):
  def p(n,X,Z,W,H,depth,cut):
   if axis:self.box(n,y+side*cut,x+X,z+Z,depth,W,H)
   else:self.box(n,x+X,y+side*cut,z+Z,W,depth,H)
  p('Concrete',0,0,w+.021,h+.022,.018,.005)
  p('LitGlass' if math.sin(x*111+y*93+z*201)>.15 else 'Glass',0,0,w,h,.015,.017)
  for s in [-1,1]:
   p('Metal',s*w/2,0,.008,h+.008,.016,.026);p('Metal',0,s*h/2,w+.009,.008,.016,.026)
  p('Metal',0,0,.007,h,.016,.028)
  p('White',0,-h/2-.016,w+.028,.015,.04,.029)
 def base(self):self.box('Grass',0,0,.011,.99,.99,.022)
 def export(self,name):
  bpy.ops.object.select_all(action='DESELECT')
  for n,(v,f,uvs) in self.parts.items():
   mesh=bpy.data.meshes.new(n);mesh.from_pydata(v,[],f);mesh.update()
   uv=mesh.uv_layers.new(name='UVMap')
   for p,coords in zip(mesh.polygons,uvs):
    for i,c in zip(p.loop_indices,coords):uv.data[i].uv=c
   ob=bpy.data.objects.new(n,mesh);bpy.context.collection.objects.link(ob);ob.data.materials.append(MATS[n]);ob.select_set(True)
  bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',use_selection=True,export_yup=True,export_cameras=False,export_lights=False)
  bpy.ops.object.delete()
def home(style):
 m=Model();m.base()
 m.box('Concrete',0,-.34,.027,.22,.30,.025)
 m.box('Concrete',0,.045,.047,.75,.64,.077)
 if style==2:
  m.box('White',-.057,.04,.243,.64,.65,.39)
  m.box('Brick',.23,.065,.257,.21,.60,.41)
  m.box('DarkRoof',-.057,.04,.459,.69,.70,.045)
  m.box('Plaster',-.15,.09,.58,.42,.44,.24)
  m.box('DarkRoof',-.15,.09,.716,.47,.49,.032)
  m.win(-.15,-.132,.58,.31,.14,-1)
  m.box('Metal',-.15,-.20,.49,.485,.1,.025)
  for j in range(6):m.box('Wood',.16+j*.027,-.24,.22,.014,.027,.36)
 else:
  m.box('Brick' if style==1 else 'Plaster',0,.04,.255,.70,.59,.405)
  m.box('White',0,.04,.441,.736,.625,.04)
  m.roof('Roof' if style==0 else 'DarkRoof',0,.04,.453,.79,.69,.24,style==0)
  m.box('Brick',-.21,.18,.65,.084,.10,.25)
  m.box('Concrete',-.21,.18,.785,.104,.12,.018)
  m.box('Wood',0,-.266,.22,.119,.026,.31)
  m.box('White',0,-.331,.37,.27,.17,.036)
  for s in [-1,1]:m.box('White',s*.112,-.403,.196,.018,.018,.33)
  m.box('Concrete',0,-.358,.06,.255,.19,.035)
 for s in [-1,1]:
  m.win(s*.21,-.257,.27,.139,.145,-1)
  m.win(s*.17,.337,.27,.17,.14,1)
  for q in [-.13,.16]:m.win(q,s*.35,.27,.17,.15,s,1)
  m.box('Wood',s*.443,.10,.105,.024,.73,.155)
  for j in range(7):m.box('White',s*.443,-.205+j*.10,.136,.037,.016,.22)
 for s in [-1,1]:
  m.box('Concrete',s*.265,-.36,.055,.25,.105,.065)
  for j in range(7):m.box('Grass',s*.265+(j-3)*.032,-.36,.12,.03,.08,.082)
 m.export('home'+str(style))
def shop():
 m=Model();m.base();m.box('Concrete',0,0,.03,.96,.96,.06);m.box('Brick',0,.09,.32,.84,.65,.55)
 m.box('Concrete',0,.09,.61,.87,.68,.04)
 m.box('Metal',0,.09,.647,.80,.61,.035)
 for side in [-1,1]:
  m.box('Concrete',side*.43,.09,.67,.026,.68,.098);m.box('Concrete',0,.09+side*.33,.67,.86,.026,.098)
 for j in [-1,0,1]:
  m.win(j*.265,-.235,.259,.231,.345,-1)
  m.box('Metal',j*.265,-.29,.47,.246,.125,.022)
  m.box('White',j*.265,-.37,.438,.246,.018,.066)
  m.box('Concrete',j*.265,-.246,.101,.22,.05,.058)
 m.box('Sign',0,-.268,.535,.75,.035,.114)
 for j in range(8):m.box('White',-.29+j*.082,-.289,.535,.042,.012,.023+.026*(j%2))
 for x in [-.24,.19]:
  m.box('Metal',x,.18,.707,.22,.24,.11)
  for j in range(5):m.box('Garage',x-.081+j*.04,.18,.77,.01,.18,.006)
 for j in [-1,1]:m.win(.075,j*.42,.33,.30,.20,j,1)
 m.export('retail')
def office(apartment):
 m=Model();m.box('Concrete',0,0,.029,.98,.98,.058)
 m.box('Concrete' if apartment else 'Metal',0,0,.72,.73,.73,1.37)
 for f in range(6):
  z=.17+f*.205
  for s in [-1,1]:
   for j in [-1,0,1]:
    m.win(j*.23,s*.365,z,.192,.161,s)
    m.win(j*.23,s*.365,z,.192,.161,s,1)
   if apartment:
    m.box('White',0,s*.411,z-.094,.69,.125,.027)
    m.box('Glass',0,s*.473,z-.043,.67,.012,.075)
    for k in [-1,1]:m.box('Metal',k*.332,s*.437,z-.043,.014,.084,.075)
   else:
    m.box('Concrete',0,s*.39,z-.107,.77,.055,.025)
    m.box('Concrete',s*.39,0,z-.107,.055,.77,.025)
 for s in [-1,1]:
  for j in [-1,1]:
   m.box('Concrete',s*.365,j*.365,.718,.047,.047,1.42)
  m.box('Concrete',s*.37,0,1.438,.035,.77,.087)
  m.box('Concrete',0,s*.37,1.438,.77,.035,.087)
 m.box('DarkRoof',0,0,1.417,.72,.72,.025)
 m.box('Concrete',-.16,.10,1.514,.25,.26,.176);m.box('Metal',-.16,.10,1.611,.28,.29,.021)
 for j in range(2):
  m.box('Garage',.17,-.14+j*.20,1.473,.18,.14,.1)
  m.beam('Metal',(.17,-.14+j*.20,1.523),(.17,-.14+j*.20,1.54),.063,.063,12)
 m.box('Metal',0,-.405,.215,.42,.17,.027)
 m.export('apartments' if apartment else 'office')
def industry():
 m=Model();m.box('Concrete',0,0,.025,.99,.99,.05);m.box('Brick',0,.1,.265,.85,.65,.45)
 m.roof('DarkRoof',0,.1,.49,.88,.69,.15)
 for j in range(18):
  x=-.4+j*.046
  m.box('Metal',x,-.246,.32,.008,.018,.23)
 for j in [-1,0,1]:
  m.box('Metal',j*.264,-.237,.208,.235,.024,.32)
  m.box('Garage',j*.264,-.256,.21,.21,.019,.29)
  for i in range(8):m.box('Metal',j*.264,-.268,.08+i*.035,.21,.009,.006)
  m.box('Concrete',j*.264,-.325,.065,.249,.135,.073)
 for j in [-1,1]:
  m.beam('Concrete',(j*.28,.22,.38),(j*.28,.22,.99),.052,.035,12)
  m.beam('Metal',(j*.28,.22,.99),(j*.28,.22,1.012),.047,.047,12)
  m.beam('Red',(j*.28,.22,.81),(j*.28,.22,.87),.042,.042,12)
 m.box('Metal',-.30,-.40,.15,.15,.16,.14)
 m.export('factory')
def tree(kind):
 rng=random.Random(32+kind);m=Model();m.beam('Bark',(0,0,0),(0,0,.79),.031,.008,8)
 clusters=[]
 for i in range(12):
  t=.29+i*.048;angle=i*2.399;rad=(.29 if kind==0 else .18)*math.sin(i/12*math.pi)**.6
  end=(rad*math.cos(angle),rad*math.sin(angle),t+.16)
  m.beam('Bark',(0,0,t),end,.009,.003,5);clusters.append(end)
 clusters.append((0,0,.91))
 for i,C in enumerate(clusters):
  for j in range(6 if kind==0 else 5):
   az=j*2.399+i*.92
   angle=rng.uniform(-.7,.7)
   c=Vector((C[0]+rng.uniform(-.065,.065),C[1]+rng.uniform(-.065,.065),C[2]+rng.uniform(-.07,.07)))
   u=Vector((math.cos(az),math.sin(az),rng.uniform(-.2,.2))).normalized()*(.115 if kind==0 else .094)
   v=Vector((-math.sin(az)*math.sin(angle),math.cos(az)*math.sin(angle),math.cos(angle))).normalized()*.175
   pts=[tuple(c-u-v),tuple(c+u-v),tuple(c+u+v),tuple(c-u+v)]
   m.poly('LeafA',pts,[(0,1,2,3)])
   m.parts['LeafA'][2][-1]=[(0,0),(1,0),(1,1),(0,1)]
 m.export('tree'+str(kind))
for k in range(3):home(k)
shop();office(False);office(True);industry();tree(0);tree(1)
