# Modela la luna (Knowhere) siguiendo el dibujo de Guardians of Knowhere #1.
# Uso: blender -b -P herramientas/luna.py            -> src/luna.glb
#      blender -b -P herramientas/luna.py -- ver.png -> además una vista de control
import bpy, bmesh, random, math, sys, os
from mathutils import Vector, Matrix
R=random.Random(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
HUESO=(.20,.34,.38); SOMBRA=(.07,.09,.12); METAL=[(.035,.03,.055),(.07,.06,.10),(.12,.11,.16),(.16,.09,.12)]

def nuevo(nombre,bm):
    m=bpy.data.meshes.new(nombre);bm.to_mesh(m);bm.free()
    o=bpy.data.objects.new(nombre,m);bpy.context.collection.objects.link(o);return o
def esfera(c,s,rot=(0,0,0),sub=4):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1);o=nuevo('e',bm)
    o.location=c;o.scale=s;o.rotation_euler=rot;return o
def caja(c,s,rot=(0,0,0)):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);o=nuevo('c',bm);o.location=c;o.scale=s;o.rotation_euler=rot;return o
def cilindro(a,b,r,lados=6):
    a,b=Vector(a),Vector(b);d=b-a;bm=bmesh.new()
    bmesh.ops.create_cone(bm,cap_ends=True,segments=lados,radius1=r,radius2=r,depth=d.length);o=nuevo('t',bm)
    o.location=(a+b)/2;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o
def tubo(puntos,radios,lados=10,pasos=8):
    """Tubo liso por los puntos dados (curva Catmull-Rom). radios: (ancho, alto) por punto."""
    P=[Vector(p) for p in puntos];P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]];Q=[radios[0]]+list(radios)+[radios[-1]]
    cam,rad=[],[]
    for i in range(1,len(P)-2):
        for k in range(pasos+(1 if i==len(P)-3 else 0)):
            t=k/pasos;a,b,c,d=P[i-1],P[i],P[i+1],P[i+2]
            cam.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
            rad.append((Q[i][0]*(1-t)+Q[i+1][0]*t,Q[i][1]*(1-t)+Q[i+1][1]*t))
    bm=bmesh.new();anillos=[]
    for i,c in enumerate(cam):
        t=(cam[min(i+1,len(cam)-1)]-cam[max(i-1,0)]).normalized()
        u=t.cross(Vector((0,0,1)))
        u=(u if u.length>.05 else Vector((1,0,0))).normalized();v=u.cross(t).normalized()
        anillos.append([bm.verts.new(c+u*math.cos(a)*rad[i][0]+v*math.sin(a)*rad[i][1]) for a in (j/lados*math.tau for j in range(lados))])
    for a,b in zip(anillos,anillos[1:]):
        for j in range(lados): bm.faces.new((a[j],a[(j+1)%lados],b[(j+1)%lados],b[j]))
    bm.faces.new(anillos[0][::-1]);bm.faces.new(anillos[-1]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return nuevo('tubo',bm)
def biselar(o,ancho,pasos=1):
    fijar(o)
    if max(o.dimensions)<.13 and pasos==1: return o
    modificar(o,'BEVEL',width=ancho,segments=pasos,limit_method='ANGLE');return o
def activar(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def fijar(o): activar(o);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
def unir(obs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();return obs[0]
def modificar(o,tipo,**k):
    m=o.modifiers.new('m',tipo)
    for a,v in k.items(): setattr(m,a,v)
    activar(o);bpy.ops.object.modifier_apply(modifier=m.name)
def restar(o,cortes):
    for c in cortes:
        antes=o.data.copy()
        fijar(c);modificar(o,'BOOLEAN',operation='DIFFERENCE',object=c,solver='EXACT');bpy.data.objects.remove(c)
        if len(o.data.polygons)<.6*len(antes.polygons): o.data=antes   # el recorte falló: se descarta
def pintar(o,color,varia=.12):
    a=o.data.color_attributes.new('Col','BYTE_COLOR','CORNER')
    for p in o.data.polygons:
        k=1+R.uniform(-varia,varia)
        for i in p.loop_indices: a.data[i].color=(color[0]*k,color[1]*k,color[2]*k,1)
    return o

# cráneo: bóveda, frente, pómulos y maxilar fundidos en una sola pieza
partes=[esfera((0,.12,.3),(.8,.98,.84)),esfera((0,-.38,.33),(.7,.52,.55)),esfera((0,-.55,-.3),(.43,.42,.46))]
for s in (-1,1):
    partes+= [esfera((s*.5,-.56,-.16),(.22,.25,.17)),esfera((s*.34,-.8,.25),(.36,.17,.11),(0,s*.3,s*.2))]
for p in partes: fijar(p)
craneo=unir(partes);modificar(craneo,'REMESH',mode='VOXEL',voxel_size=.04)
# cuencas, nariz, sienes y mejillas: se hunde la superficie (más estable que recortar)
def cuenca(v):   # 0 afuera, 1 en el centro; rasgada: el borde de afuera sube
    if v.y>-.35: return 0
    x=abs(v.x); u=(x-.38)/.33; w=(v.z-.01-.36*(x-.38))/.265
    r=(abs(u)**2.6+abs(w)**2.6)**(1/2.6); return max(0,min(1,(1-r)*4))
def nariz(v):
    if v.y>-.6 or not -.52<v.z<-.18: return 0
    return 1 if abs(v.x)<.02+.15*(-.18-v.z)/.34 else 0
def hueco(v,c,r): return max(0,1-((Vector((abs(v.x),v.y,v.z))-Vector(c)).length/r)**2)
hundido={}
for v in craneo.data.vertices:
    e,n=cuenca(v.co),nariz(v.co); t=hueco(v.co,(.86,-.36,-.08),.36); m=hueco(v.co,(.56,-.74,-.55),.27)
    if e or n: hundido[v.index]=max(e,n)
    v.co.y+=.34*e+.24*n+.12*m; v.co.x*=1-.2*t-.12*m
modificar(craneo,'SMOOTH',iterations=5,factor=.6)
oscuros=[craneo.data.vertices[i].co.copy() for i,k in hundido.items() if k>.3]
modificar(craneo,'DECIMATE',ratio=min(1,6500/max(1,len(craneo.data.polygons))))
bm=bmesh.new();bm.from_mesh(craneo.data)
def abierta(c): return c.y > -.24+.3*max(0,c.z-.3)+.5*max(0,c.z-.85)+R.uniform(-.13,.13)
bmesh.ops.delete(bm,geom=[f for f in bm.faces if abierta(f.calc_center_median())],context='FACES')
bm.to_mesh(craneo.data);bm.free()
pintar(craneo,HUESO,0)
for p in craneo.data.polygons:                                                 # la parte de atrás, ennegrecida
    y=p.center.y
    if y>.05:
        k=min(1,(y-.05)*1.6)
        for i in p.loop_indices:
            c=craneo.data.color_attributes['Col'].data[i].color
            craneo.data.color_attributes['Col'].data[i].color=tuple(c[j]*(1-k)+METAL[1][j]*k for j in range(3))+(1,)
from mathutils.kdtree import KDTree
arbol=KDTree(len(oscuros))
for i,v in enumerate(oscuros): arbol.insert(v,i)
arbol.balance()
col=craneo.data.color_attributes['Col']
for p in craneo.data.polygons:
    for i,vi in zip(p.loop_indices,p.vertices):
        d=arbol.find(craneo.data.vertices[vi].co)[2] if oscuros else 9
        k=max(0,min(1,(.09-d)/.07)); c=col.data[i].color
        col.data[i].color=tuple(c[j]*(1-k)+(.012,.012,.022)[j]*k for j in range(3))+(1,)
piezas=[craneo]
# núcleo oscuro: lo que se ve dentro de las roturas y las cuencas
piezas.append(pintar(esfera((0,.2,.26),(.58,.66,.62),sub=3),METAL[0],.3))
# ceja en relieve, casi fundida con el hueso
for k in (-1,1):
    piezas.append(pintar(tubo([(k*.07,-.9,.13),(k*.3,-.9,.25),(k*.55,-.79,.31),(k*.69,-.6,.23)],[(.03,.03),(.06,.055),(.055,.05),(.015,.015)]),HUESO,0))
# dientes superiores e inferiores, con la mandíbula abierta
def diente(c,s,giro,abajo):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:
        punta=(v.co.z<0)==abajo
        v.co.x*=s[0]*(.6 if punta else 1);v.co.y*=s[1]*(.6 if punta else 1);v.co.z*=s[2]
    o=nuevo('d',bm);o.location=c;o.rotation_euler=(0,0,giro);return biselar(o,.02,2)
def arco(t,cy,rx,ry): return (math.sin(t)*rx,cy-math.cos(t)*ry)
for i in range(13):
    t=(i-6)*.17; x,y=arco(t,-.56,.39,.39)
    piezas.append(pintar(diente((x,y,-.74),(.064,.085,.19),t,abajo=True),(.42,.55,.56),0))
    x2,y2=arco(t,-.52,.36,.4)
    piezas.append(pintar(diente((x2,y2,-1.04),(.058,.08,.155),t,abajo=False),(.36,.48,.5),0))
for z,cy,rx,ry,r,col in ((-.62,-.56,.39,.39,.07,(.2,.32,.36)),(-1.12,-.52,.36,.4,.055,HUESO)):
    pts=[(math.sin(t)*rx,cy-math.cos(t)*ry,z) for t in (i*.3 for i in range(-4,5))]
    piezas.append(pintar(tubo(pts,[(r*.5,r*.6)]+[(r,r*1.05)]*7+[(r*.5,r*.6)]),col,0))
lado=[(.6,.1,-.5),(.57,-.04,-.78),(.52,-.2,-1.05),(.43,-.5,-1.17),(.27,-.79,-1.17)]
grosor=[(.075,.09),(.05,.105),(.075,.13),(.065,.095),(.07,.11)]
pts=lado+[(0,-.91,-1.2)]+[(-x,y,z) for x,y,z in lado[::-1]]
quijada=[tubo(pts,grosor+[(.085,.13)]+grosor[::-1],12,7)]
for s in (-1,1): quijada.append(esfera((s*.6,.1,-.49),(.095,.095,.095),sub=3))
for q in quijada: piezas.append(pintar(q,HUESO,0))
# maquinaria: cajas y tubos sobre la nuca, torres arriba y cables colgando
for _ in range(430):
    d=Vector((R.uniform(-1,1),R.uniform(-.32,1),R.uniform(-.95,.95))).normalized()
    p=Vector((d.x*.73,.1+d.y*.9,.28+d.z*.77)); rot=d.to_track_quat('Z','Y').to_euler()
    piezas.append(pintar(biselar(caja(p,(R.uniform(.05,.22),R.uniform(.04,.17),R.uniform(.03,.2)),rot),.012),R.choice(METAL)))
for _ in range(22):
    x,y=R.uniform(-.55,.55),R.uniform(-.05,.75); z=.3+.84*math.sqrt(max(.05,1-(x/.8)**2-((y-.12)/.98)**2))
    h=R.uniform(.08,.34); piezas.append(pintar(biselar(caja((x,y,z+h/2-.06),(R.uniform(.05,.16),R.uniform(.05,.2),h),(R.uniform(-.3,0),0,0)),.015),R.choice(METAL)))
for z,y0 in ((1.17,.22),(1.04,.5)):                                            # plataformas
    piezas.append(pintar(caja((0,y0,z),(.6,.34,.045),(-.28,0,0)),METAL[2]))
for _ in range(16):
    x=R.uniform(-.55,.55); a=(x,R.uniform(-.05,.6),R.uniform(-.4,-.1)); b=(x*R.uniform(.7,1.3),a[1]+R.uniform(-.1,.3),R.uniform(-1.45,-.8))
    piezas.append(pintar(cilindro(a,b,R.uniform(.018,.05)),R.choice(METAL)))
for s in (-1,1):
    for r,c in ((.3,METAL[2]),(.2,METAL[0]),(.1,METAL[3])):                     # engranajes laterales
        piezas.append(pintar(cilindro((s*.66,.28,.02),(s*(.83+.1*(.3-r)),.28,.02),r,12),c))
for p in piezas: fijar(p)
cuerpo=unir(piezas);cuerpo.name='cuerpo'

# luces: ventanas de la ciudad, ojos y destellos
luces=[]
NARANJA,BLANCO,AZUL,ROSA=(1,.32,.07),(1,.82,.6),(.1,.4,1),(1,.12,.3)
def luz(p,t,c,rot=(0,0,0)): luces.append(pintar(caja(p,t,rot),c,0))
def rayo(o,d):
    ok,pos,n,_=cuerpo.ray_cast(Vector(o),Vector(d).normalized()); return (pos,n) if ok else (None,None)
n=0
while n<420:
    d=Vector((R.uniform(-1,1),R.uniform(-.15,1),R.uniform(-1,.9))).normalized()
    pos,nor=rayo(Vector((0,.2,.2))+d*4,-d)
    if pos is None or pos.y<-.12: continue
    c=R.choice([NARANJA]*5+[BLANCO]*3+[AZUL,ROSA])
    lado=nor.orthogonal().normalized()
    for k in range(R.randint(1,4)):                                            # filas de ventanas
        luz(pos+nor*.008+lado*.04*k,(.022,.022,.011),c,nor.to_track_quat('Z','Y').to_euler());n+=1
for s in (-1,1):
    cx,cz=s*.35,.01
    for i in range(14):
        a=i/14*math.tau; luz((cx+math.cos(a)*.11,-.66,cz+math.sin(a)*.09),(.038,.02,.038),NARANJA)
    luces.append(pintar(esfera((cx,-.65,cz),(.05,.03,.045),sub=2),BLANCO,0))
    luz((cx+s*.07,-.7,cz+.03),(.24,.015,.022),(1,.55,.25),(0,-s*.25,0))
for p,c,r in (((-.5,.72,.5),AZUL,.06),((-.5,.15,-.42),ROSA,.06),((-.12,.1,-.95),NARANJA,.06),((.72,.55,.1),AZUL,.045),((-.77,.35,.1),AZUL,.035)):
    luces.append(pintar(esfera(p,(r,r,r),sub=2),c,0))
for p in luces: fijar(p)
brillo=unir(luces);brillo.name='luz'

def material(o,emite):
    m=bpy.data.materials.new(o.name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    a=nt.nodes.new('ShaderNodeAttribute');a.attribute_name='Col'
    nt.links.new(a.outputs['Color'],b.inputs['Base Color'])
    if emite:
        nt.links.new(a.outputs['Color'],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=2.5
    b.inputs['Roughness'].default_value=.65
    o.data.materials.clear();o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True;p.material_index=0
    o.data.use_auto_smooth=True;o.data.auto_smooth_angle=math.radians(48)
material(cuerpo,False);material(brillo,True)

raiz=os.path.dirname(os.path.abspath(__file__))
bpy.ops.export_scene.gltf(filepath=os.path.join(raiz,'..','src','luna.glb'),export_format='GLB',export_normals=False,export_texcoords=False,export_yup=True)
print('triangulos',sum(len(p.vertices)-2 for o in (cuerpo,brillo) for p in o.data.polygons))

if '--' in sys.argv:
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False
    s.render.resolution_x=s.render.resolution_y=900
    mundo=bpy.data.worlds.new('w');s.world=mundo;mundo.use_nodes=True
    bg=mundo.node_tree.nodes['Background'];bg.inputs[0].default_value=(.012,.008,.02,1)
    for e,c,d in ((4,(1,.95,.9),(-2,-3,2)),(2.5,(.2,.9,.9),(3,-1,1)),(2,(1,.25,.3),(1,-1,-3))):
        l=bpy.data.lights.new('l','SUN');l.energy=e;l.color=c;o=bpy.data.objects.new('l',l);s.collection.objects.link(o)
        o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler()
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=3.1;o=bpy.data.objects.new('c',cam);s.collection.objects.link(o);s.camera=o
    d=Vector((math.sin(math.radians(58)),-math.cos(math.radians(58)),.08)).normalized()*8   # tres cuartos, mirando a la derecha
    d.x=-d.x
    o.location=d+Vector((0,0,-.03));o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    s.render.filepath=sys.argv[sys.argv.index('--')+1];bpy.ops.render.render(write_still=True)
