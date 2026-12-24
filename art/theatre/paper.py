# Scissors, light and camera for the paper theatre. Imported by pieces.py inside Blender.
import bpy, math, random
from mathutils import Vector
U = 40.0  # stage units (1 unit = 1 px on a 412 px wide phone) per Blender unit
PX = 3    # rendered pixels per stage unit
sc = None; col = None

lin=lambda c:tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c)
def hx(h): return tuple(int(h[i:i+2],16)/255 for i in (1,3,5))
M={}
def paper(h,glow=0,trans=0):
    k=(h,glow,trans)
    if k in M: return M[k]
    m=bpy.data.materials.new(h); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; c=(*lin(hx(h)),1); b.inputs['Base Color'].default_value=c; b.inputs['Roughness'].default_value=.92; b.inputs['Specular IOR Level'].default_value=.15
    if glow: b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=glow
    tc=nt.nodes.new('ShaderNodeTexCoord'); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=26; n.inputs['Detail'].default_value=9; n.inputs['Roughness'].default_value=.7; bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.38; bp.inputs['Distance'].default_value=.016
    nt.links.new(tc.outputs['Object'],n.inputs['Vector']); nt.links.new(n.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal']); M[k]=m; return m
def smooth(pts,n=8,closed=True):
    """a curve through the points; a point given as (x,y,1) stays a corner"""
    P=[(p[0],p[1]) for p in pts]; K=[len(p)>2 for p in pts]; N=len(P); r=[]
    for i in range(N if closed else N-1):
        p0,p1,p2,p3=P[(i-1)%N],P[i],P[(i+1)%N],P[(i+2)%N]
        if not closed: p0=P[max(0,i-1)]; p3=P[min(N-1,i+2)]
        if K[i]: p0=p1
        if K[(i+1)%N]: p3=p2
        if K[i] and K[(i+1)%N]: r.append(p1); continue
        for j in range(n):
            t=j/n; r.append(tuple(.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t**3) for k in (0,1)))
    if not closed: r.append(P[-1])
    return r
def cut(pts,z,c,glow=0,holes=(),th=.018):
    """one sheet of paper, cut out"""
    cu=bpy.data.curves.new('p','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=th; cu.bevel_depth=.004; cu.bevel_resolution=1
    for loop in (pts,*holes):
        s=cu.splines.new('POLY'); s.points.add(len(loop)-1); s.use_cyclic_u=True
        for i,(x,y,*_) in enumerate(loop): s.points[i].co=((x-206)/U,-(y-250)/U,0,1)
    o=bpy.data.objects.new('p',cu); col.objects.link(o); o.location.z=z; cu.materials.append(paper(c,glow)); return o
def strip(pts,w,z,c,glow=0,w1=None):
    L,R=[],[]; n=len(pts); w1=w if w1 is None else w1
    for i,(x,y,*_) in enumerate(pts):
        a,b=pts[max(0,i-1)],pts[min(n-1,i+1)]; dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy) or 1; k=(w+(w1-w)*i/(n-1))/2; L.append((x-dy/l*k,y+dx/l*k)); R.append((x+dy/l*k,y-dx/l*k))
    return cut(L+R[::-1],z,c,glow)
circ=lambda x,y,r,ry=None,n=28:[(x+r*math.cos(i*2*math.pi/n),y+(ry or r)*math.sin(i*2*math.pi/n)) for i in range(n)]
rect=lambda x,y,w,h:[(x,y),(x+w,y),(x+w,y+h),(x,y+h)]

def fresh():
    """an empty stage with the lamps and the camera"""
    global sc, col
    bpy.ops.wm.read_factory_settings(use_empty=True); M.clear(); sc=bpy.context.scene; col=sc.collection
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.30,.26,.46,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
    def area(loc,to,e,size,c):
        l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=c; o=bpy.data.objects.new('a',l); col.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    area((-5,8,11),(0,-.5,0),760,1.6,(1,.86,.68)); area((0,1.2,5),(0,-.4,0),95,2.2,(1,.82,.52)); area((0,-8,9),(0,-3,0),260,4,(1,.78,.55))
    cam=bpy.data.cameras.new('c'); o=bpy.data.objects.new('cam',cam); col.objects.link(o); sc.camera=o; cam.type='ORTHO'; cam.sensor_fit='VERTICAL'
    sc.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='OPTIX'; pr.get_devices(); [setattr(d,'use',True) for d in pr.devices]
    sc.cycles.device='GPU'; sc.cycles.use_denoising=True; sc.cycles.denoising_use_gpu=True; sc.cycles.max_bounces=6; sc.render.use_persistent_data=True
    sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.45

def shoot(path,x,y,w,h,catch=None,samples=200):
    """takes the picture of a piece: the rectangle x,y,w,h of the stage; its shadow falls on a sheet at height `catch`"""
    cam=sc.camera; cam.location=((x+w/2-206)/U,-(y+h/2-250)/U,30); cam.data.ortho_scale=h/U
    sc.render.resolution_x,sc.render.resolution_y=round(w*PX),round(h*PX); sc.render.film_transparent=catch is not None; sc.cycles.samples=samples
    p=None
    if catch is not None:
        me=bpy.data.meshes.new('catch'); me.from_pydata([(-20,-20,0),(20,-20,0),(20,20,0),(-20,20,0)],[],[(0,1,2,3)]); p=bpy.data.objects.new('catch',me); col.objects.link(p); p.location.z=catch; p.is_shadow_catcher=True
    sc.render.filepath=path; bpy.ops.render.render(write_still=True)
    for o in list(col.objects):
        if o.type=='CURVE' or o is p: bpy.data.objects.remove(o)
