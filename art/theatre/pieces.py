# Every piece of the paper theatre, cut and photographed one by one. The app puts them together from the state.
#   blender -b -P pieces.py -- <folder> [name-prefix,name-prefix]
# Stage units: 412 wide, 446 high, y downwards. A piece is drawn at its reference point; pack.py turns the pictures into sprites.
import sys, os, json, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, paper
from paper import cut, strip, smooth, circ, rect
from rulers import ottoline, radomir, casimir, florian, soldier
args = sys.argv[sys.argv.index('--')+1:]; OUT = args[0]; ONLY = args[1].split(',') if len(args) > 1 else None
RULERS = dict(ottoline=ottoline, radomir=radomir, casimir=casimir, florian=florian)
LAND = dict(ottoline=('#8a3f7c','#a55594'), radomir=('#22687a','#2f8496'), casimir=('#c98a26','#e2a53a'), florian=('#3c4f9c','#566bbd'))      # the far and the near sheet of a country
DARK = dict(ottoline=('#6f3165','#c987bb'), radomir=('#184f5e','#63b3c2'), casimir=('#b57a22','#f0c877'), florian=('#2f3f82','#97a7e4'))        # what stands on it, tone on tone
COAT = dict(ottoline='#d2458c', radomir='#4fc0d6', casimir='#a4560f', florian='#8ea2f0')                                                      # soldiers must stand out from every country
MARK = dict(ottoline='#c2549a', radomir='#3fa0b4', casimir='#e79a14', florian='#5f78d6')                                                      # gates, flags, shields
Z = lambda y: 1.34+(y-180)*.0052                             # whatever stands further forward lies on top
index = {}
def piece(name, ref, box, catch, draw, samples=200):
    """draws one piece and takes its picture; box = x,y,w,h around the reference point"""
    x,y,w,h = ref[0]+box[0], ref[1]+box[1], box[2], box[3]
    index[name] = dict(ref=ref, box=[x,y,w,h], opaque=catch is None)
    if ONLY and not any(name.startswith(p) for p in ONLY): return
    if not ONLY and os.path.exists(f'{OUT}/{name}.png'): return      # without a filter only what is missing
    random.seed(8); draw(); paper.PX = 8 if name.startswith('icon') else 3; paper.shoot(f'{OUT}/{name}.png', x,y,w,h, catch, samples); print('piece', name, flush=True)
paper.fresh()
R0 = (206,250)

# ================= the set =================
def sky():
    for i,(c,y) in enumerate((('#33204c',-40),('#4a2857',92),('#74365f',122),('#a84c5c',150),('#d9774f',174))):
        P=smooth([(-40,y+random.uniform(-3,3)),(60,y-6),(150,y+4),(250,y-5),(340,y+4),(452,y-2)],10,False); cut([(-40,600)]+P+[(452,600)],-1.2+.05*i,c,.10+.09*i)
    cut(circ(206,112,31,n=60),-.8,'#ffd98a',1.0)
    for _ in range(26): x,y=random.uniform(130,285),random.uniform(60,112); cut(circ(x,y,random.uniform(.7,1.4),n=8),-.85,'#ffeec2',2.2)
    cut([(-40,600),(-40,214),(8,176),(40,196),(84,170),(128,196),(166,176),(206,194),(246,174),(286,196),(330,168),(372,194),(406,174),(452,210),(452,600)],-.45,'#8a4260')
piece('sky', (0,0), (0,0,412,446), None, sky, 260)

def pine(x,y,h,c):
    w=h*.26; P=[(x,y-h)]
    for k in (.38,.66,.94): P+=[(x+w*k*1.1,y-h+h*k*.98),(x+w*k*.55,y-h+h*k*.94)]
    P+=[(x+1,y-h*.06),(x+1,y+3)]; P+=[(2*x-a,b) for a,b in P[::-1]][:-1]; cut(P,Z(y),c)
def tree(x,y,r,c): z=Z(y); cut(rect(x-.9,y-r*.8,1.8,r*.8+1),z-.01,'#4a3324'); cut(smooth([(x+r*math.cos(a)*(1+.12*(i%2)),y-r*1.5+r*math.sin(a)*(1+.1*(i%2))) for i,a in enumerate([k*2*math.pi/9 for k in range(9)])],4),z,c)
def mill(x,y,h,d='#b57a22',l='#f0c877',c='#8f5a18'):
    z=Z(y); cut([(x-h*.2,y),(x-h*.13,y-h*.62),(x+h*.13,y-h*.62),(x+h*.2,y)],z,d); cut([(x-h*.17,y-h*.61),(x,y-h*.82),(x+h*.17,y-h*.61)],z+.03,c)
    for q in range(4): a=q*math.pi/2+.5; strip([(x,y-h*.62),(x+h*.46*math.cos(a),y-h*.62+h*.46*math.sin(a))],h*.10,z+.07,l)
def house(x,y,w,c,c2): z=Z(y)-.02; cut(rect(x-w/2,y-w*.6,w,w*.6),z,c); cut([(x-w*.62,y-w*.58),(x,y-w*1.1),(x+w*.62,y-w*.58)],z+.03,c2)
def land_top(k,r):
    c,c2=LAND[r]; d,l=DARK[r]; f=(lambda x:x) if k==0 else (lambda x:412-x)
    a=smooth([(-40,252),(20,254),(58,246),(84,224),(112,202),(156,184),(206,176)],10,False); b=smooth([(-40,270),(24,272),(66,262),(94,240),(120,218),(160,200),(206,192)],10,False)
    cut([(f(x),y) for x,y in [(-40,600)]+a+[(206,600)]],.70+.004*k,c); cut([(f(x),y) for x,y in [(-40,600)]+b+[(206,600)]],.78+.004*k,c2)
    if r in ('radomir','ottoline'):
        for x,y,h in ((30,272,22),(18,276,28),(43,271,18)): pine(f(x),y,h,d)
    else:
        for x,y,w in ((22,277,13),(38,275,15)): house(f(x),y,w,l if r=='florian' else d,d)
for r in LAND:
    for k in (0,1): piece(f'land-{r}-{k}', (0,0), (0,150,212,296) if k==0 else (200,150,212,296), -.2, lambda: land_top(k,r), 140)
def land_front(r):
    c,c2=LAND[r]; d,l=DARK[r]
    cut([(-40,600),(-40,322)]+smooth([(-40,322),(30,316),(96,300),(206,300),(316,300),(382,316),(452,322)],10,False)+[(452,600)],.92,c); cut([(-40,600)]+smooth([(-40,346),(30,340),(100,326),(206,330),(312,326),(382,340),(452,346)],10,False)+[(452,600)],1.0,c2)
    for i in range(7): strip(smooth([(236+i*20,348-i*1.5),(246+i*21,366-i),(250+i*24,398)],8,False),2.6,1.012,c)
    mill(256,388,40,d,l,c)
    for x,y,w in ((186,392,15),(204,396,18),(224,393,13)): house(x,y,w,d,c)
for r in LAND: piece(f'land-{r}-2', (0,0), (0,286,412,160), .75, lambda: land_front(r), 140)
def floor():
    cut([(-40,600)]+smooth([(-40,408),(20,406),(70,407),(120,410),(206,404),(300,398),(452,392)],12,False)+[(452,600)],2.6,'#7a3f6e')
piece('floor', (0,0), (0,380,412,66), 1.9, floor)

def backstage():
    cut(rect(-60,-60,560,700),-.5,'#2b1c3e')
    for k,(y,c) in enumerate(((330,'#33224a'),(420,'#3b2856'))): cut([(-60,700)]+smooth([(-60,y),(60,y-14),(150,y+8),(250,y-12),(340,y+10),(470,y-8)],10,False)+[(470,700)],-.42+.1*k,c)
piece('backstage', (0,0), (0,20,412,460), None, backstage)

# ================= the valley =================
def blob(k,dy=0): return smooth([(206+122*k*math.cos(a)*(1+.035*math.sin(3*a+1)),266+dy+80*k*math.sin(a)*(1+.04*math.sin(4*a))) for a in [i*2*math.pi/22 for i in range(22)]],6)
def valley():
    cut(blob(1.05,1),1.10,'#24563c'); cut(blob(.985),1.18,'#4c9150'); cut(blob(.80,3),1.25,'#6dab54')
    strip(smooth([(96,300),(122,292),(152,298),(180,308),(206,310),(236,306),(266,296),(294,298),(318,288)],10,False),7.5,1.285,'#5bb7cf',.12)
piece('valley', (0,0), (56,170,300,200), .86, valley)
ROAD=[smooth([(192,262),(176,246),(150,234),(126,222),(104,214)],10,False),smooth([(220,262),(236,246),(262,234),(286,222),(308,214)],10,False),smooth([(206,270),(204,296),(208,322),(196,348),(160,368),(122,378)],10,False)]
def road(r,o):
    if o: strip(r,11.5,1.292,'#a87a4c'); strip(r,8.6,1.31,'#fbe6bd')
    else:
        strip(r,11.5,1.292,'#6e6457')
        for i in range(0,len(r)-3,6): strip(r[i:i+4],8.6,1.31,'#a39a86')
for k,b in enumerate(((90,200,112,72),(210,200,112,72),(110,260,110,130))):
    for o in (1,0): piece(f'road-{k}-{"open" if o else "closed"}', (0,0), b, 1.255, lambda: road(ROAD[k],o))
WALL='#fff0d2'; RF='#c4503a'
def win(x,y,z,w=3.4,h=5): cut(rect(x-w/2,y-h,w,h),z,'#ffb84a',1.6)
def base(x,y,w): cut(smooth(circ(x,y+1,w,w*.26,14),2),1.275,'#3f7d45')
def gate(x,y,c):
    z=Z(y+3); [cut(rect(x+d*11-2.4,y-20,4.8,22),z,'#fff0d2') for d in (-1,1)]; cut([(x-16,y-19),(x-13,y-26),(x+13,y-26),(x+16,y-19)],z+.04,c); cut(circ(x,y-27,3.4,n=14),z+.05,'#f0b93e')
def cart(x,y,d=1):
    z=Z(y+4)+.02; q=lambda p:[(x+d*a,y+b) for a,b in p]
    cut(q([(-9,-7),(3,-7),(2,-1),(-8,-1)]),z+.02,'#8a4a22'); cut(smooth(q([(-9,-7),(-6,-11.4),(-1,-11.6),(3,-7)]),4),z,'#f0b93e'); [cut(circ(*q([(a,1)])[0],2.7,n=16),z+.05,'#3a2030') for a in (-6,0)]; cut(q([(5,-6),(12,-7),(14,-11),(17,-9),(15,-5),(14,2),(12.6,2),(12,-2),(7,-2),(6.4,2),(5,2)]),z+.02,'#5a3426')
def palace(x,y):
    z=Z(y); base(x,y,40)
    for d in (-1,1): cut([(x+d*12,y),(x+d*12,y-17),(x+d*34,y-17),(x+d*34,y)],z,WALL); cut([(x+d*9,y-17),(x+d*14,y-25),(x+d*32,y-25),(x+d*37,y-17)],z+.03,RF); [win(x+d*(18+7*i),y-5.6,z+.03) for i in range(3)]
    cut(rect(x-13.5,y-27,27,27),z+.05,WALL); cut([(x-16,y-27),(x,y-36),(x+16,y-27)],z+.08,RF); cut(rect(x-6,y-42,12,8),z+.03,WALL); cut(smooth([(x-8,y-42,1),(x-7,y-50),(x,y-55),(x+7,y-50),(x+8,y-42,1)],8),z+.07,'#3f7f8c'); strip([(x,y-54),(x,y-69)],1.2,z+.06,'#2a1a20'); cut([(x,y-69),(x+13,y-65.6),(x,y-61)],z+.08,'#d23b33'); [win(x+k,y-14,z+.08,4,7) for k in (-8.4,0,8.4)]; cut(smooth([(x-3.4,y,1),(x-3.4,y-7.6),(x,y-10.4),(x+3.4,y-7.6),(x+3.4,y,1)],4),z+.08,'#5a2c22')
def toll(x,y): z=Z(y); base(x,y,20); cut(rect(x-15,y-15,22,15),z,WALL); cut([(x-18,y-15),(x-11,y-25),(x+3,y-25),(x+10,y-15)],z+.04,RF); win(x-10,y-5,z+.03); win(x+1,y-5,z+.03); strip([(x+13,y),(x+13,y-14)],2.4,z+.03,'#5a2c22'); strip([(x+11,y-11),(x+32,y-20)],4,z+.05,'#fff6e8'); [strip([(x+13+7*i,y-11.9-3*i),(x+16.4+7*i,y-13.3-3*i)],4,z+.075,'#d92f2b') for i in range(3)]
def inn(x,y): z=Z(y); base(x,y,20); cut(rect(x-14,y-18,29,18),z,WALL); cut(rect(x+5,y-37,5.4,12),z-.02,'#d8c6a4'); cut([(x-18,y-18),(x-10,y-30),(x+11,y-30),(x+19,y-18)],z+.04,'#a8432e'); [win(x-8+8.4*i,y-9,z+.03,4,5.4) for i in range(3)]; cut(rect(x-2,y-7,4,7),z+.04,'#5a2c22'); strip([(x-14,y-13),(x-23,y-13)],1.6,z+.03,'#5a2c22'); cut(rect(x-25,y-12,7.6,7.6),z+.05,'#f0b93e'); [cut(circ(x+9+4*k,y-41-7*k,3+1.2*k),z+.01*k,'#fff6e8') for k in range(3)]
def opera(x,y): z=Z(y); base(x,y,24); cut(smooth([(x-13,y-19,1),(x-11,y-29),(x,y-36),(x+11,y-29),(x+13,y-19,1)],8),z-.03,'#3f7f8c'); strip([(x,y-35),(x,y-42)],1.4,z-.02,'#f0b93e'); cut(rect(x-19,y-19,38,19),z,WALL); cut([(x-23,y-18),(x,y-28.6),(x+23,y-18)],z+.07,'#f3dfba'); [cut(rect(x-17.8+6.7*i,y-17,3.2,17),z+.05,'#fffaf0') for i in range(6)]; [win(x-12.6+6.7*i,y-3,z+.03,2.6,11) for i in range(5)]
def fortress(x,y,lv=1):
    z=Z(y); base(x,y,25); P=[(x-23,y+1),(x-20,y-15)]
    for i in range(5): P+=[(x-20+8*i,y-19),(x-15.6+8*i,y-19),(x-15.6+8*i,y-15),(x-12+8*i,y-15)]
    cut(P[:-1]+[(x+20,y-15),(x+23,y+1)],z,'#d8c6a4'); cut([(x-8,y-14),(x-8,y-33),(x-5,y-33),(x-5,y-30),(x-1.5,y-30),(x-1.5,y-33),(x+1.5,y-33),(x+1.5,y-30),(x+5,y-30),(x+5,y-33),(x+8,y-33),(x+8,y-14)],z-.04,'#bfa982'); cut(smooth([(x-4,y,1),(x-4,y-7),(x,y-10.4),(x+4,y-7),(x+4,y,1)],4),z+.03,'#5a2c22'); strip([(x,y-33),(x,y-46)],1.2,z-.03,'#2a1a20'); cut([(x,y-46),(x+11,y-43),(x,y-39)],z-.02,'#d23b33'); [win(x+k,y-6,z+.03,2.4,5) for k in (-13,13)]
def warehouse(x,y): z=Z(y); base(x,y,24); cut(rect(x-19,y-17,38,17),z,'#e7c48f'); cut([(x-23,y-17),(x-14,y-30),(x+14,y-30),(x+23,y-17)],z+.04,'#7d4a34'); cut(rect(x-7,y-12,14,12),z+.03,'#5a2c22'); strip([(x-7,y-12),(x+7,y)],1.6,z+.05,'#b98f63'); strip([(x+7,y-12),(x-7,y)],1.6,z+.05,'#b98f63'); cut(rect(x+13,y-7,9,8),z+.08,'#b5763f'); cut(rect(x+17,y-13,7,6.4),z+.09,'#cf9050')
def chancery(x,y): z=Z(y); base(x,y,20); cut(rect(x-13,y-27,26,27),z,WALL); cut([(x-16,y-27),(x-13,y-33),(x+13,y-33),(x+16,y-27)],z+.04,'#4a5f8c'); cut(rect(x-4,y-43,8,11),z+.02,WALL); cut([(x-6,y-43),(x,y-53),(x+6,y-43)],z+.05,'#4a5f8c'); cut(circ(x,y-38,2.7,n=14),z+.05,'#f0b93e'); [win(x-7+7*i,y-16,z+.03,3.4,6) for i in range(3)]; [win(x+k,y-4,z+.03,3.4,6) for k in (-7,7)]; cut(rect(x-2.4,y-8,4.8,8),z+.03,'#5a2c22')
def empty_plot(x,y): cut(smooth(circ(x,y-3,21,9,18),2),1.29,'#8fbf6a'); [strip([(x+21*math.cos(a),y-3+9*math.sin(a)),(x+21*math.cos(a+.24),y-3+9*math.sin(a+.24))],1.8,1.31,'#fff0d2') for a in [i*2*math.pi/13 for i in range(13)]]; z=Z(y); strip([(x,y-2),(x,y-15)],1.8,z,'#7b3a22'); cut(rect(x-8,y-20,16,8.6),z+.03,'#fff0d2'); [cut(rect(x-5.4,y-18+3*i,10.8 if i==0 else 7,1.3),z+.055,'#7b5a48') for i in range(2)]

def town():
    [cut(rect(196,y,22,3.4),1.36,'#8a4a22') for y in (302.4,314)]
    palace(206,264)
    for x,y,r in ((160,218,6),(172,212,5),(240,212,5),(252,218,6),(236,326,5.4),(178,326,5),(170,334,4.6),(108,294,4.6),(300,300,4.6),(240,284,4.4),(172,282,4.4)): tree(x,y,r,random.choice(('#2f6b4c','#3a7a45','#28593f')))
piece('town', (0,0), (90,186,230,160), 1.262, town)
for r in LAND: piece(f'gate-{r}', R0, (-26,-36,60,56), 1.40, lambda: gate(*R0,MARK[r]))
piece('cart-right', R0, (-16,-18,42,34), 1.5, lambda: cart(*R0,1)); piece('cart-left', R0, (-24,-18,42,34), 1.5, lambda: cart(*R0,-1))
def barrier():
    x,y=R0; z=1.70; [cut(rect(x+d*17-2,y-12,4,20),z,'#7b3a22') for d in (-1,1)]; cut(rect(x-23,y-11,46,9.4),z+.04,'#fff6e8'); [cut([(x-19+11.6*i,y-11),(x-13+11.6*i,y-11),(x-17+11.6*i,y-1.6),(x-23+11.6*i,y-1.6)],z+.075,'#d92f2b') for i in range(4)]; [cut(circ(x+d*17,y-14,3,n=14),z+.05,'#ffb52e',1.6) for d in (-1,1)]
piece('barrier', R0, (-32,-24,72,50), 1.45, barrier)
def shield(c):
    x,y,h=206,258,21; z=Z(y)+.06; q=lambda r:smooth([(x-h*.42*r,y-h*.5-h*.5*r,1),(x,y-h*.5-h*.58*r),(x+h*.42*r,y-h*.5-h*.5*r,1),(x+h*.40*r,y-h*.5+h*.08*r),(x,y-h*.5+h*.56*r,1),(x-h*.40*r,y-h*.5+h*.08*r)],6); cut(q(1.18),z,'#fff6e8'); cut(q(.92),z+.03,c); cut(circ(x,y-h*.58,3.4,n=16),z+.06,'#fff6e8')
for r in LAND: piece(f'shield-{r}', (206,258), (-18,-30,44,46), 1.62, lambda: shield(dict(MARK,casimir='#d98a0a')[r]))
def fortress2(x,y):
    fortress(x,y); z=Z(y)
    for d in (-1,1): w=5.4; q=x+d*18; cut([(q-w,y+1),(q-w,y-26),(q-w+3,y-26),(q-w+3,y-23),(q-1.4,y-23),(q-1.4,y-26),(q+1.4,y-26),(q+1.4,y-23),(q+w-3,y-23),(q+w-3,y-26),(q+w,y-26),(q+w,y+1)],z+.05,'#cbb994'); win(q,y-12,z+.09,2.4,6); strip([(q,y-26),(q,y-35)],1.1,z+.04,'#2a1a20'); cut([(q,y-35),(q+8,y-32.6),(q,y-30)],z+.06,'#d23b33')
for n,f in dict(toll=toll,inn=inn,opera=opera,fortress=fortress,warehouse=warehouse,chancery=chancery,empty=empty_plot,fortress2=fortress2).items(): piece(f'plot-{n}', R0, (-42,-62,96,96), 1.268, lambda: f(*R0))

# ================= borders: the colour of the mountains is the tension =================
def ramp(t):
    a,b,k=((.50,.66,.86),(.96,.66,.14),max(0,t-15)/40) if t<55 else ((.96,.66,.14),(.90,.16,.10),min(1,(t-55)/30)); return '#%02x%02x%02x'%tuple(int(255*(a[i]+(b[i]-a[i])*k)) for i in range(3))
def peak(x,y,h,z,c,t):
    w=h*.60; M_=[(x-w,y+5),(x-w*.42,y-h*.58),(x-w*.2,y-h*.72),(x,y-h),(x+w*.36,y-h*.60),(x+w*.6,y-h*.40),(x+w,y+5)]; r=1+3.6/h*1.6
    cut([(x+(a-x)*(1+4.4/w),y+5-(y+5-b)*r) for a,b in M_],z-.03,c,.05 if t<35 else .25 if t<70 else .6)
    cut(M_,z,'#4b3b5e' if t<70 else '#5a2733'); cut([(x-w*.27,y-h*.67),(x-w*.2,y-h*.72),(x,y-h),(x+w*.26,y-h*.70),(x+w*.1,y-h*.60),(x-w*.06,y-h*.70)],z+.03,'#f6ead8')
def flame(x,y,r):
    q=smooth([(x-r*.6,y+3),(x-r*.7,y-r*.6),(x-r*.2,y-r*1.1),(x,y-r*2.1),(x+r*.35,y-r*1.1),(x+r*.75,y-r*.7),(x+r*.6,y+3)],5); cut(q,Z(y)+.05,'#ff5a12',.75); cut([(x+(a-x)*.5,y+(b-y)*.55) for a,b in q],Z(y)+.085,'#ffb52e',1.1)
EDGE=[([(206,182,40),(182,188,27),(230,188,29)],None),([(10,303,22),(32,303,27),(56,301,24),(78,297,19)],[(92,292),(62,301),(36,304),(-4,306)]),([(402,303,22),(380,303,27),(357,301,24),(334,297,19)],[(320,292),(350,301),(376,304),(416,306)])]
LEVEL=(10,27,42,56,85,100)                                  # <20 <35 <50 <65, from 65 a war can break out, war
def border(i,q):
    pk,line=EDGE[i]; t=LEVEL[q]; c=ramp(t)
    if line: strip(smooth(line,14,False),13,1.30,c,(.05,.05,.15,.25,.6,.6)[q],13)
    for x,y,h in pk: peak(x,y,h if q<5 or i==0 else h*.84,Z(y)-.1,c,t)
for i,b in enumerate(((158,130,104,74),(0,264,108,60),(306,264,106,60))):
    for q in range(6): piece(f'border-{i}-{q}', (0,0), b, 1.02, lambda: border(i,q))
def flame(v):
    x,y=R0; r=(9,8)[v]; w=(1,-1)[v]; z=1.7; q=smooth([(x-w*r*.6,y+3),(x-w*r*.7,y-r*.6),(x-w*r*.2,y-r*1.1),(x,y-r*2.1),(x+w*r*.35,y-r*1.1),(x+w*r*.75,y-r*.7),(x+w*r*.6,y+3)],5); cut(q,z,'#ff5a12',.75); cut([(x+(a-x)*.5,y+(b-y)*.55) for a,b in q],z+.035,'#ffb52e',1.1)
for v in (0,1): piece(f'flame-{v}', R0, (-14,-26,28,34), 1.6, lambda: flame(v))

# ================= rulers and armies =================
for r,f in RULERS.items():
    for d in (0,1): piece(f'ruler-{r}-{"left" if d else "right"}', R0, (-62,-48,124,200), -.45, lambda: f(*R0,1,.10,bool(d)), 260)
def army(c,d):
    x0,y0=R0
    for row in range(2):
        for i in range(5): x,y=x0+d*(-36+i*14.5+row*6),y0-13+row*13-i*3.2; soldier(x,y,30,Z(y)+.02+.006*i,c,d,-6)
    x,y=x0+d*40,y0-23; strip([(x,y),(x,y-46)],1.8,Z(y)+.05,'#2a1a20'); cut(smooth([(x,y-46,1),(x-d*10,y-42),(x-d*21,y-46),(x-d*21,y-31),(x-d*10,y-27),(x,y-31,1)],6),Z(y)+.06,c)
def line(c,d):
    x0,y0=R0
    for i in range(4): x,y=x0+d*(-22+i*15),y0-i*1.2; soldier(x,y,27,Z(y)+.01*i,c,d,-4)
for r in RULERS:
    for d in (1,-1):
        n='right' if d>0 else 'left'; piece(f'army-{r}-{n}', R0, (-64,-78,140,112), 1.05, lambda: army(COAT[r],d)); piece(f'line-{r}-{n}', R0, (-42,-44,96,70), 1.35, lambda: line(COAT[r],d))

# ================= lanterns, curtain =================
def lantern(v):
    x,y=R0; z=2.9; r=14.6; c,g=('#ffb312',.95) if v==2 else ('#9a6a3e',.12) if v else ('#3b3346',0)
    cut(smooth([(x-r*.62,y-r,1),(x-r,y-r*.45),(x-r,y+r*.45),(x-r*.62,y+r,1),(x+r*.62,y+r,1),(x+r,y+r*.45),(x+r,y-r*.45),(x+r*.62,y-r,1)],6),z,c,g)
    for q in (-1,1): cut(rect(x-r*.72,y+q*r-(3.4 if q>0 else 0)-(0 if q>0 else 1.6),r*1.44,4.6),z+.06,'#8a3a22' if v else '#241e2e')
    [strip([(x+k,y+r+2),(x+k*1.3,y+r+9)],1.2,z+.02,'#d23b33' if v else '#4a4053') for k in (-3,0,3)]
for v,n in enumerate(('off','flicker','on')): piece(f'lantern-{n}', R0, (-22,-22,48,56), 2.62, lambda: lantern(v))
CUR,CU2,CU3='#8f1f2b','#a82a34','#6d1522'
def curtain():
    # one half of the curtain; its right edge is the one you see when it is open. Folds keep the shape when it closes.
    for k,(w,c) in enumerate(((17,CU3),(11,CUR),(5.5,CU2))): P=smooth([(-460,30),(w+7,30),(w+3,110),(w-3,190),(w-2,214),(w+2,300),(w+4,400),(w+6,470),(-460,470)],8,False); cut(P,3.0+.12*k,c)
    for i in range(9):
        x=-14-i*26; w=7+3*(i%2); cut(smooth([(x-w,30,1),(x+w,30,1),(x+w+2,160),(x+w-1,300),(x+w+3,470,1),(x-w-3,470,1),(x-w+1,300),(x-w-2,160)],8),3.3+.02*(i%2),(CUR,CU2)[i%2])
piece('curtain', (0,0), (-232,0,262,446), 2.6, curtain)
def valance():
    W=412/6
    for k,(c,dy,z) in enumerate(((CU3,9,3.45),(CUR,3,3.6))):
        P=[(-80,-20)]
        for i in range(-1,7):
            for j in range(13): t=j/12; P.append((i*W+t*W,49+dy+10*math.sin(t*math.pi)))
        cut(P+[(500,-20)],z,c)
    P=[]
    for i in range(-1,7):
        for j in range(13): t=j/12; P.append((i*W+t*W,53.4+10*math.sin(t*math.pi)))
    strip(P,2.6,3.65,'#f0b93e'); [cut(smooth([(i*W-2.6,53),(i*W+2.6,53),(i*W+3.6,65),(i*W,68),(i*W-3.6,65)],4),3.7,'#f0b93e') for i in range(0,7)]
piece('valance', (0,0), (206-412/12,0,412/6,84), 3.0, valance)

# ================= pictures for the actions =================
RED,GOLD,GOLD2,CREAM,WOOD='#c4354a','#f0b93e','#d98f24','#fff3dc','#7b4a2a'
def at(pts): return [(206+p[0],250+p[1],*p[2:]) for p in pts]
def disc(x,y,r,z,c,g=0): cut(circ(206+x,250+y,r,n=40),z,c,g)
def coin(x,y,r,z): disc(x,y,r,z,GOLD2); disc(x,y,r*.76,z+.05,GOLD); cut(at([(x-r*.16,y-r*.46),(x+r*.16,y-r*.46),(x+r*.16,y+r*.46),(x-r*.16,y+r*.46)]),z+.09,GOLD2)
def box(x,y,w,h,z,c): cut(at(rect(x,y,w,h)),z,c)
def line_(pts,w,z,c,w1=None): strip(at(pts),w,z,c,0,w1)
def shape(pts,z,c,n=6,g=0): cut(smooth(at(pts),n),z,c,g)
def gift():
    box(-26,-6,52,38,0,RED); box(0,-6,26,38,.02,'#a82a3e'); box(-31,-18,62,15,.08,'#d9485c'); box(-6,-18,12,50,.12,GOLD)
    for d in (-1,1): cut(smooth(at([(0,-18),(d*10,-37),(d*28,-39),(d*30,-26),(d*14,-19)]),6),.14,GOLD,holes=[smooth(at([(d*8,-22),(d*13,-31),(d*23,-33),(d*23,-26),(d*14,-22)]),5)[::-1]])
    disc(0,-20,6,.2,'#ffd36b')
def scroll(seal=True):
    box(-24,-34,48,64,0,CREAM); shape([(-30,-40),(30,-40),(32,-34),(28,-29),(-28,-29),(-32,-34)],.08,'#ecd9b2',5); shape([(-30,26),(30,26),(32,32),(28,37),(-28,37),(-32,32)],.08,'#ecd9b2',5)
    for i in range(5): box(-17,-22+7*i,34 if i<4 else 16,2.4,.03,'#5b3a4c')
    if seal: cut(at([(8,16),(4,42),(10,38),(15,43),(16,16)]),.12,'#2f93a6'); disc(12,16,10.5,.16,RED); disc(12,16,6.4,.2,'#e0637a'); disc(12,16,3,.23,RED)
def rings():
    for d,z in ((-1,0),(1,.08)): cut(circ(206+d*13,262,21,n=48),z,GOLD,holes=[circ(206+d*13,262,14.5,n=48)[::-1]])
    cut(at([(3,-24),(9,-32),(19,-32),(25,-24),(14,-10)]),.16,'#bfe7ee'); cut(at([(3,-24),(25,-24),(14,-10)]),.2,'#8fd0dd')
def purse():
    shape([(-10,-16),(-24,2),(-31,20),(-24,33),(0,36),(22,33),(29,20),(22,2),(9,-16)],0,'#b5763f'); shape([(-12,-32),(-4,-27),(0,-33),(5,-27),(13,-32),(8,-17),(-9,-17)],.03,'#cf9050',4); line_([(-13,-17),(12,-17)],5,.08,RED); line_([(-9,-15),(-17,-3)],2.4,.1,RED); coin(0,12,11,.1); coin(24,28,10,.2); coin(-26,31,9,.17)
def spyglass():
    line_([(-31,27),(-8,7)],11,0,WOOD,13); line_([(-10,9),(11,-9)],15,.07,GOLD,17); line_([(9,-7),(27,-23)],20,.14,'#54366b',24); line_([(24,-20),(31,-26)],28,.2,GOLD); line_([(-33,29),(-28,24.6)],15,.1,GOLD); shape([(22,-35),(33,-35),(41,-24),(39,-16),(30,-22)],.24,'#bfe7ee',6)
def envelope(z=0): box(-32,-20,64,44,z,CREAM); cut(at([(-32,24),(-4,-1),(4,-1),(32,24)]),z+.03,'#f3dfba'); cut(at([(-32,-20),(32,-20),(0,10)]),z+.07,'#ecd3a4')
def sell(): envelope(); disc(0,6,8.6,.14,RED); disc(0,6,5,.18,'#e0637a'); coin(25,26,13,.22)
def dagger():
    scroll(False); cut(at([(3,-14),(11,-14),(9,22),(7,31),(5,22)]),.2,'#dfe6ea'); cut(at([(7,-14),(11,-14),(9,22),(7,31)]),.22,'#aebbc4'); box(-5,-18,24,5,.26,GOLD); box(3.6,-35,7,17,.24,'#54366b'); disc(7,-37,5,.27,GOLD)
def quill():
    shape([(-31,33),(-34,16),(-27,8),(-24,0),(-9,0),(-6,8),(1,16),(-2,33)],0,'#3a2f66'); box(-25,-6,17,8,.05,'#54366b'); shape([(-27,18),(-7,18),(-5,28),(-29,28)],.05,'#5a4c94',4)
    shape([(-14,-6),(-7,-20),(4,-34),(24,-44),(34,-42),(30,-26),(16,-12),(2,-6),(-8,-2)],.14,'#fffaf0'); line_([(-17,2),(2,-17),(28,-40)],2,.18,'#cdbfa0'); line_([(6,30),(14,26),(20,31),(27,26),(35,30)],2.4,.02,'#fff3dc')
def torch():
    line_([(26,38),(-13,-20)],4.4,0,WOOD); [line_([(-13+a,-20+b),(-24+a*1.25,-37+b*1.25)],2.8,.02,'#cfd6dc') for a,b in ((-8,5.4),(0,0),(8,-5.4))]; line_([(-21,-14.6),(-5,-25.4)],3,.04,'#cfd6dc')
    line_([(-24,38),(9,-6)],7,.12,'#5a2c22',9); line_([(4,1),(13,-11)],13,.17,GOLD); shape([(3,-8),(3,-22),(13,-30),(16,-45),(26,-31),(32,-20),(26,-8),(15,-3)],.2,'#ff5a12',5,.75); shape([(9,-9),(10,-18),(17,-24),(19,-32),(24,-20),(22,-10),(15,-6)],.24,'#ffb52e',5,1.1)
def tolls():
    box(-29,-24,8,60,0,WOOD); disc(-25,-28,7,.06,GOLD); line_([(-33,-6),(37,-24)],12,.1,CREAM); [cut(at([(-26+17*i,-13.8-4.4*i),(-17+17*i,-16.1-4.4*i),(-19+17*i,-3.7-4.4*i),(-28+17*i,-1.4-4.4*i)]),.14,RED) for i in range(4)]; coin(6,24,12,.14); coin(25,27,10,.2)
def bricks():
    for r in range(4):
        for i in range(4):
            x=-33+i*17-(8.5 if r%2 else 0); a,b=max(x,-33),min(x+15.4,17+(8.5 if r==0 else 0))
            if b-a>3: box(a,26-r*10,b-a,8.4,0+.012*((i+r)%3),('#c4503a','#b5432f','#d3624a')[(i+r)%3])
    line_([(36,30),(6,-22)],6,.16,WOOD); cut(at([(-14,-20),(8,-37),(21,-28),(17,-22),(9,-23),(-5,-10)]),.22,'#8d99a5')
for n,f in dict(gift=gift,guarantee=scroll,marriage=rings,lend=purse,gather=spyglass,sell=sell,blackmail=dagger,forge=quill,rebels=torch,tolls=tolls,build=bricks).items(): piece(f'prop-{n}', R0, (-48,-50,96,96), -.22, f, 160)

# ================= the app's icon: two layers of 108 units; the launcher cuts any shape out of the middle 72 =================
def icon_back():
    for i,(c,y) in enumerate((('#4a2f7a',150),('#6a3585',222),('#a0407c',239),('#d95a63',253),('#f58a4a',266))):
        cut([(130,400)]+smooth([(130,y+2),(165,y-3),(206,y+2),(247,y-3),(282,y+2)],10,False)+[(282,400)],-1.2+.12*i,c,.30+.08*i)
    cut(circ(206,243,22.5,n=60),-.55,'#ffc02e',1.0)
piece('icon-back', R0, (-54,-54,108,108), None, icon_back, 300)
def icon_front():
    cut([(100,400)]+smooth([(100,292),(150,274),(206,266),(262,274),(312,292)],10,False)+[(312,400)],.55,'#24563c'); cut([(100,400)]+smooth([(100,302),(150,281),(206,271),(262,281),(312,302)],10,False)+[(312,400)],.75,'#5aa24f')
    x,y,z,g=206,274,1.0,.86; q=lambda p:[(x+a*g,y+b*g) for a,b in p]                                                      # the palace again, with fewer and larger parts
    for d in (-1,1): cut(q([(d*6,0),(d*6,-11),(d*21,-11),(d*21,0)]),z,WALL); cut(q([(d*5,-11),(d*8,-17.5),(d*19.5,-17.5),(d*23.5,-11)]),z+.05,RF); cut(q([(d*13.5-2.6,-2),(d*13.5-2.6,-7.6),(d*13.5+2.6,-7.6),(d*13.5+2.6,-2)]),z+.05,'#ffb84a',1.4)
    cut(q([(-9,0),(-9,-18),(9,-18),(9,0)]),z+.08,WALL); cut(q([(-11.4,-18),(0,-26),(11.4,-18)]),z+.13,RF); cut(q([(-4.6,-24),(-4.6,-30),(4.6,-30),(4.6,-24)]),z+.04,WALL)
    cut(smooth(q([(-6,-30)])+q([(-5.2,-35.6),(0,-39.6),(5.2,-35.6)])+q([(6,-30)]),8),z+.12,'#3f7f8c'); cut(smooth([(x-3.2,y,1),(x-3.2,y-6),(x,y-9),(x+3.2,y-6),(x+3.2,y,1)],4),z+.13,'#5a2c22')
    strip(q([(0,-38),(0,-51)]),1.5,z+.1,'#2a1a20'); cut(q([(0,-51),(12,-47.4),(0,-43.4)]),z+.14,'#e2483c')
    for d in (-1,1):
        for k,(w,c) in enumerate(((29,CU3),(25.5,CUR),(21,CU2))): cut([(206+d*90,150)]+[(206+d*(54-u),v) for u,v in smooth([(w+9,180),(w+4,212),(w-2,240),(w-4,258),(w,284),(w+5,330)],8,False)]+[(206+d*90,340)],1.7+.16*k,c)
piece('icon-front', R0, (-54,-54,108,108), -.3, icon_front, 300)

if __name__ == '__main__': json.dump(index, open(f'{OUT}/index.json','w'))
