"""Blender 4.5 background export. Authored in local X/right, Y/up, Z/front."""
from pathlib import Path
import bpy, math, bmesh
from mathutils import Vector
root=Path(__file__).resolve().parents[2]/'public/models'
root.mkdir(parents=True,exist_ok=True)
mats={}
def mat(name, color, rough=.66, metal=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    shader=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    shader.inputs['Base Color'].default_value=tuple((v/255)**2.2 for v in bytes.fromhex(color))+(1,)
    shader.inputs['Roughness'].default_value=rough
    shader.inputs['Metallic'].default_value=metal
    mats[name]=m
mat('limestone','f1ebdd')
mat('edge','d2c9bc')
mat('shadow','363f49')
mat('bronze','9c5d38',.4,.18)
mat('frame','233340',.42,.12)
mat('blue','52728a',.26,.14)
mat('sky','78959f',.25,.15)
mat('slate','405b70',.33,.15)
mat('green','748452')
mat('ebony','382823')
mat('porcelain','fffaea')
def start():
    global parts
    parts={}
def prism(outline,z,d,m):
    v,f=parts.setdefault(m,([],[]))
    n=len(outline)
    k=len(v)
    for side in [-1,1]:
        v.extend((x,-z-side*d/2,y) for x,y in outline)
    f.append(list(range(k,k+n)))
    f.append(list(range(k+n,k+n+n))[::-1])
    for i in range(n):
        a=k+i;b=k+(i+1)%n
        f.append([a,b,b+n,a+n])
def box(x,y,z,w,h,d,m):
    prism([(x+a*w/2,y+b*h/2) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]],z,d,m)
def save(name,bevel=0):
    scene=bpy.context.scene
    bpy.ops.object.select_all(action='DESELECT')
    objs=[]
    for color,(verts,faces) in parts.items():
        mesh=bpy.data.meshes.new(name+'-'+color)
        mesh.from_pydata(verts,[],faces)
        mesh.materials.append(mats[color])
        bm=bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()
        obj=bpy.data.objects.new(mesh.name,mesh)
        scene.collection.objects.link(obj)
        objs.append(obj)
        obj.select_set(True)
        if bevel:
            mod=obj.modifiers.new('Soft reveals','BEVEL')
            mod.width=bevel
            mod.segments=2
    bpy.ops.export_scene.gltf(filepath=str(root/(name+'.glb')),export_format='GLB',
        use_selection=True,export_apply=True,export_yup=True)
    for obj in objs: bpy.data.objects.remove(obj,do_unlink=True)

start()
# Library: progressively recessed podium and offset upper ribbon, hollow atrium.
for i in range(7):
    y=4*i
    right=[30.5,30.5,30.5,29,25,25,25][i]
    left=-30.5
    width=right-left
    mid=(left+right)/2
    depth=17.5 if i<3 else 15.7
    for side in [-1,1]:
        z=side*depth
        for a,b,count in ([(-30.5,-4,8),(4,30.5,8)] if i==0 and side==-1 else [(left,right,18)]):
            unit=(b-a)/count
            for j in range(count):
                x=a+(j+.5)*unit
                c=['blue','slate','sky','blue','blue','slate'][(j+3*i)%6]
                box(x,y+1.78,z,unit,3.56,.2,c)
                box(x-unit/2,y+1.8,z+side*.13,.13,3.6,.18,'frame')
                box(x,y+2.58,z+side*.12,unit,.075,.09,'frame')
                if j%3==0 or side<0:
                    box(x+.39*unit,y+1.7,z+side*.13,.24*unit,3.4,.22,'shadow')
        box(mid,y+3.6,z+side*.32,width+1.9,.81,1.35,'limestone')
        box(mid,y+3.1,z+side*.26,width+.6,.15,.82,'frame')
        box(mid,y+.32,z+side*.12,width,.56,.44,'edge') if i else None
    for x,s in [(left,-1),(right,1)]:
        box(x,y+1.77,0,.26,3.54,2*depth,'slate')
        for j in range(12):box(x+s*.18,y+1.8,-depth+j*depth/6,.28,3.6,.14,'frame')
        box(x+s*.32,y+3.6,0,1.33,.81,2*depth+1.9,'limestone')
        box(x+s*.28,y+3.13,0,.83,.17,2*depth,'shadow')
    if i==2:box(0,11.78,16.8,61,.44,2.95,'edge')
    if i in (3,4):box(right-1,y+3.8,0,4.3,.4,31.4,'edge')
# Interlocking white frame on south facade and vertical fins on corner.
for x,y,w,h in [(-18,16,1,9),(-11,20,15,1),(-4,22,1,5),(5,12,1,8),(12,8,15,1),(19,12,1,9)]:
    box(x,y,16.88,w,h,.52,'limestone')
for i in range(12):box(19+i*.5,20,17,.19,15.9,.82,'bronze')
for i in range(8):box(26,20,15.5-i*.5,1,15.9,.19,'bronze')
for z in [-16.3,16.3]:box(-2.75,28.39,z,57,.8,.22,'limestone')
for x in [-30.8,25.3]:box(x,28.39,0,.22,.8,32.6,'limestone')
for x in [-21,17]:
    box(x,28.12,0,11,.21,26,'green')
    box(x,29,8,8,1.8,4,'edge')
    for j in range(6):box(x-3+j*1.2,29,10.05,.94,1.25,.15,'shadow')
for z in [-10,-5,0,5,10]:box(0,28,z,21,.36,.22,'limestone')
save('international')
start()
for s in [-1,1]:
    x=27*s
    box(x,3.15,0,13.6,6.3,3.8,'edge')
    box(x,2.73,2,11.9,5.45,.24,'slate')
    for j in range(12):
        box(x-5.5+j,2.68,2.16,.072,5.36,.16,'frame')
    for j in range(4):
        w=14-j*.58
        h=7-j*.26
        z=1.88-j*.28
        box(x,h,z,w,.24,1.36,'limestone')
        for a in [-1,1]:box(x+a*(w/2-.13),h/2,z,.26,h,1.36,'limestone')
    box(x,3.88,2.19,12,.085,.2,'frame')
    for i in range(3):box(x,5.58+i*.25,2.22,11.7,.14,.34,'bronze')
for j in range(10):box(0,.48+j*.235,0,14,.228,1.66,'limestone')
box(0,.18,0,14.65,.36,2,'shadow')
box(0,2.81,0,14.12,.15,1.83,'edge')
save('gate',.026)
start()
# Carved silhouette with waist and paired bouts, in front of the garden.
r=[(.06,.22),(.12,.51),(.24,.72),(.4,.83),(.68,.86),(.88,.81),(1.03,.7),(1.09,.76),(1.13,.58),(1.24,.46),(1.42,.44),(1.55,.51),(1.59,.67),(1.7,.61),(1.92,.68),(2.12,.64),(2.29,.51),(2.41,.27),(2.45,.09)]
prism([(x,y) for y,x in r]+[(-x,y) for y,x in r[::-1]],0,.43,'porcelain')
prism([(-.11,1.53),(.11,1.53),(.057,3.52),(-.057,3.52)],.24,.12,'ebony')
prism([(-.05,.02),(.05,.02),(.14,.68),(-.14,.68)],.25,.1,'ebony')
for s in [-1,1]:
    for y in [3.24,3.41]:box(.1*s,y,0.24,.17,.053,.09,'ebony')
    for i in range(20):
        t=i/19
        box(s*(.31+.043*math.sin(6.28*t)),.82+.56*t,.23,.026,.045,.034,'ebony')
box(0,3.61,.24,.2,.23,.16,'bronze')
box(0,.93,.27,.39,.065,.14,'bronze')
for j in range(4):box((j-1.5)*.025,1.96,.343,.007,2.65,.01,'edge')
save('cello',.018)
