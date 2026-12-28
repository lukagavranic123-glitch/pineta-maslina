"""Pineta iz glavnih projekata OK-1031/25 (Jug, 202/20) i OK-1030/25 (Sjever, 202/12). Metri.
Sustav: x uz os zgrada (JI), y okomito (SI), ishodište = zapadni prednji ugao zgrade Jug. z = m n.v. - 20,1."""
import json, sys, io, contextlib
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
from shapely.affinity import translate
from geo import polys
R = lambda a,b,c,d: [[a,b],[c,b],[c,d],[a,d]]
KBD='Kuhinja, blagovaonica, dnevni boravak'
def build(rooms, ops, furn, fp, slab, hole=None, stairs=None, off=(0,0), extra_wall=()):
    T = lambda g: translate(g, *off)
    RP = [(n,a,u,m,T(Polygon(p))) for n,a,u,m,p in rooms]
    fpP = T(Polygon(fp)); inner = unary_union([r[4] for r in RP])
    wall = fpP.difference(inner)
    for e in extra_wall: wall = wall.union(T(Polygon(e)))
    O = []
    for o in ops:
        t,x0,y0,x1,y1,s,e = o[:7]; bx = T(box(x0,y0,x1,y1)).bounds
        O.append(dict(t=t,h=int(o[7]) if len(o)>7 and o[7] is not None else int(x1-x0>y1-y0),b=[round(v,3) for v in bx],s=s,e=e,**(o[8] if len(o)>8 else {}),_r=box(*bx)))
    zs = sorted({0,2.6}|{o['s'] for o in O}|{o['e'] for o in O}); L=[]
    for z0,z1 in zip(zs,zs[1:]):
        act=[o['_r'] for o in O if o['s']<=z0 and o['e']>=z1]
        L.append([z0,z1,polys(wall.difference(unary_union(act).buffer(.001,join_style=2)) if act else wall)])
    plo=[]
    for n,a,u,m,pp in RP:
        if n!='Kupaonica': continue
        ring=pp.difference(pp.buffer(-.012,join_style=2))
        for z0,z1 in zip(zs,zs[1:]):
            act=[box(*o['_r'].bounds).buffer(.02,join_style=2) for o in O if o['s']<=z0 and o['e']>=z1]
            plo.append([z0,z1,polys(ring.difference(unary_union(act)) if act else ring)])
    un={}; uv={}; taken=Polygon()
    for n,a,u,m,p in RP:
        if u: un.setdefault(u,[]).append(p)
    for u,ps in un.items():
        rest=unary_union([p for n,a,v,m,p in RP if v!=u]).buffer(.05,join_style=2)
        g=unary_union(ps).buffer(.42,join_style=2).intersection(fpP.union(unary_union(ps)).buffer(.04,join_style=2)).difference(rest).difference(taken)
        g=g.buffer(-.02,join_style=2).buffer(.02,join_style=2); taken=taken.union(g.buffer(.01)); uv[u]=polys(g.simplify(.01))
    sl=T(Polygon(slab)) 
    if hole: sl=sl.difference(T(Polygon(hole)))
    F=[[t,*[round(v,3) for v in T(box(a,b,c,d)).bounds],r] for t,a,b,c,d,r in furn]
    return dict(plo=plo,fp=polys(fpP)[0][0],layers=L,ops=[{k:v for k,v in o.items() if k!='_r'} for o in O],furn=F,units=uv,slab=polys(sl),
        stairs=[dict(t='T',s=[polys(T(Polygon(p)))[0][0] for p in stairs])] if stairs else [],
        rooms=[dict(n=n,a=a,u=u,m=m,p=polys(p)[0][0],c=[round(v,3) for v in p.representative_point().coords[0]]) for n,a,u,m,p in RP])
mir=lambda p:[[14.7-x,y] for x,y in p][::-1]
def flipR(it): it=list(it); it[1],it[3]=14.7-it[3],14.7-it[1]; return it
# ---------------- JUG ----------------
liv=[[2.95,.35],[6,.35],[6,6.45],[3.35,6.45],[3.35,2.85],[2.15,2.85],[2.15,1.85],[2.95,1.85]]
bed=R(.35,2.95,3.25,6.45); bath=[[.35,.35],[2.85,.35],[2.85,1.75],[2.05,1.75],[2.05,2.85],[.35,2.85]]
FR=dict(f=1)
def jops(lv):
    g=lv==0
    return [('w' if g else 's',3.45,0,5.25,.35,1. if g else 0,2.4 if g else 2.2),('w' if g else 'g',0,3.75,.35,5.55,1. if g else 0,2.4 if g else 2.2),
      ('k',0,.65,.35,1.45,1.6 if g else 1.4,2.4 if g else 2.2,None,FR),('v',2.25,2.85,3.15,2.95,0,2.05),('v',2.05,1.95,2.15,2.75,0,2.05),('u',6,2.35,6.25,3.35,0,2.2)]
jf=[('krevet',1,4.44,2.6,6.45,0),('ormar',.35,2.95,2.16,3.55,180),('kuhinja',3.35,5.85,6,6.45,0),('stol',3.4,3.85,4.5,4.65,0),('kauc',5.16,.48,5.96,2.08,270),('tv',2.96,.45,3.04,1.7,90),
    ('tus',2.05,.35,2.85,1.75,90),('perilica',.35,1.62,.98,2.2,90),('perilica',.35,2.22,.98,2.8,90),('wc',.35,.88,.95,1.3,90),('umivaonik',1.25,.35,1.85,.8,180)]
def fjf(): 
    o=[]
    for f in jf: f=flipR(f); f[5]={90:270,270:90}.get(f[5],f[5]); o.append(tuple(f))
    return o
jfp=[[0,0],[6.35,0],[6.35,1.3],[8.35,1.3],[8.35,0],[14.7,0],[14.7,6.8],[0,6.8]]
jhole=R(6.25,3.55,8.45,6.45)
wx,wy=7.35,5.35
def jst(n1): # 16 gazišta: 6 + 4 kosa + 6 (kat->krov 7. gazište u drugom kraku)
    s=[R(7.4,3.55+.3*i,8.45,3.85+.3*i) for i in range(6)]
    s+=[[[wx,wy],[8.45,wy],[8.45,6.45]],[[wx,wy],[8.45,6.45],[wx,6.45]],[[wx,wy],[wx,6.45],[6.25,6.45]],[[wx,wy],[6.25,6.45],[6.25,wy]]]
    return s+[R(6.25,5.05-.3*i,7.3,5.35-.3*i) for i in range(n1)]
def jug(lv):
    l,r=('J2','J1') if lv==0 else ('J4','J3')
    rooms=[(KBD,18.,l,'parket',liv),('Spavaća soba',10.1,l,'parket',bed),('Kupaonica',5.4,l,'keramika',bath),(KBD,18.,r,'parket',mir(liv)),('Spavaća soba',10.1 if lv==0 else 10.2,r,'parket',mir(bed)),('Kupaonica',5.4,r,'keramika',mir(bath)),
      ('Ulazni hodnik',7.4 if lv==0 else 4.2,'','kamen',R(6.25,1.65,8.45,3.55)),('Stubište',6.4,'','kamen',R(6.25,3.55,8.45,6.45))]
    if lv: rooms+=[('Balkon',.9,l,'plocice',R(3.27,-.48,5.43,0)),('Balkon',.9,r,'plocice',R(9.27,-.48,11.43,0))]
    a=jops(lv); ops=a+[tuple(flipR(o)) for o in a]+[('U' if lv==0 else 'G',6.5,1.3,8.2,1.65,0,2.2)]
    return build(rooms,ops,jf+fjf(),jfp,jfp,jhole if lv else None,jst(6 if lv==0 else 7))
core=build([('Ulazni hodnik',3.9,'','kamen',R(6.25,1.65,8.45,3.55)),('Stubište',6.7,'','kamen',R(6.25,3.55,8.45,6.45))],
  [('G',6.5,1.3,8.2,1.65,0,2.2),('u',5.9,2.05,6.25,3.05,0,2.2),('u',8.45,2.05,8.8,3.05,0,2.2)],[],R(5.9,1.3,8.8,6.8),jfp,jhole)
core['terr']=[dict(id='T2',b=[.05,.05,5.9,6.4]),dict(id='T1',b=[8.8,.05,14.65,6.4])]
# --------------- SJEVER ---------------
SO=(-3.12,6.82)
sliv=[[2.7,6.15],[2.7,4.64],[3,4.64],[3,2.85],[4.3,2.85],[4.3,3.25],[4.4,3.25],[4.4,2.05],[6.1,2.05],[6.1,3.15],[5.6,3.15],[5.6,3.25],[9.4,3.25],[9.4,6.15]]
sbath=[[3,.35],[6.1,.35],[6.1,1.95],[4.3,1.95],[4.3,2.75],[3,2.75]]
sfp=[[0,0],[11.15,0],[11.15,3.5],[9.75,3.5],[9.75,6.5],[2.35,6.5],[2.35,5.2],[0,5.2]]
sroof=[[0,0],[11.15,0],[11.15,5.6],[9.75,5.6],[9.75,6.5],[0,6.5]]
score=[[.35,.35],[2.75,.35],[2.75,4.3],[2.45,4.3],[2.45,4.85],[.35,4.85]]
shole=[[.35,.35],[2.75,.35],[2.75,2.95],[1.5,2.95],[1.5,3.85],[.35,3.85]]
sst=[R(.35,3.55-.3*i,1.4,3.85-.3*i) for i in range(8)]+[R(.35,.35,1.4,1.45),R(1.4,.35,1.62,1.45),R(1.62,.35,2.75,1.45)]+[R(1.62,1.45+.3*i,2.75,1.75+.3*i) for i in range(5)]
sfu=[('kuhinja',2.7,5.55,5.9,6.15,0),('stol',5.1,4.35,5.9,5.5,90),('kauc',7,5.27,9.2,6.07,0),('tv',7.37,3.26,8.9,3.34,180),('krevet',8.2,.38,9.8,2.35,180),('ormar',6.2,.45,6.8,2.05,90),('ormar',3,2.87,4.28,3.2,180),
  ('tus',3,1.97,4.3,2.75,180),('wc',3,1.2,3.6,1.6,90),('umivaonik',3.8,.35,4.4,.8,180),('perilica',5.48,.4,6.1,.95,270),('perilica',5.48,1,6.1,1.55,270)]
def sj(lv):
    u=f'S{lv+1}'
    rooms=[(KBD,21.5,u,'parket',sliv),('Spavaća soba',12.9,u,'parket',R(6.2,.35,10.8,3.15)),('Kupaonica',6.,u,'keramika',sbath),('Natkrivena terasa',2.6,u,'plocice',R(9.75,3.5,11,5.6)),
      ('Ulazni hodnik i stubište' if lv==0 else 'Hodnik i stubište',7. if lv==0 else 10.6,'','kamen',score)]
    ops=[('k',3.9,6.15,5.9,6.5,.9,1.5,None,FR),('s',9.4,3.6,9.75,5.6,0,2.2),('g1',9.85,3.15,11.05,3.5,.5,2.2,1),('g1',10.8,1.25,11.15,3.4,.5,2.2,0),
      ('U' if lv==0 else 'G',.45,4.85,2.14,5.2,0,2.4),('g1',0,1,.35,1.85,.76 if lv==0 else 0,2.6 if lv<2 else 2.4),('u',2.75,3.3,3,4.3,0,2.2),('v',6.1,2.15,6.2,3.05,0,2.05),('v',4.5,1.95,5.3,2.05,0,2.05)]
    return build(rooms,ops,sfu,sfp,sroof,shole if lv else None,sst if lv<2 else None,SO,[R(0,6.15,.35,6.5)])
J=[jug(0),jug(1),core]; S=[sj(0),sj(1),sj(2)]
# spot kote iz situacije (m n.v.), pretvorene u sustav zgrade
sys.path.insert(0,'/home/claude/pdf')
def kote():
    import os; cwd=os.getcwd(); os.chdir('/home/claude/pdf')
    with contextlib.redirect_stdout(io.StringIO()): import site2
    import fitz,re
    o=[]
    for f,pg,off in (('J.pdf',151,(0,0)),('S.pdf',148,(53.5,-20.3))):
        for w in fitz.open(f)[pg-1].get_text('words'):
            if re.fullmatch(r'(1[89]|2[01])\.\d\d',w[4]):
                x,y=(w[0]+w[2])/2+off[0],(w[1]+w[3])/2+off[1]; u=site2.loc((y*.0705556-1.2,x*.0705556+.9)); k=[round(u[0],1),round(u[1],1),round(float(w[4])-20.1,2)]
                if not any(abs(k[0]-q[0])<.6 and abs(k[1]-q[1])<.6 for q in o): o.append(k)
    os.chdir(cwd); return o
d=json.load(open('geo.json')); d['pineta']=dict(jug=J,sjever=S,off=SO,sroof=[[x+SO[0],y+SO[1]] for x,y in sroof],kote=kote())
s=json.dumps(d,ensure_ascii=False,separators=(',',':')); open('geo.json','w').write(s); print(len(s), len(d['pineta']['kote']), d['pineta']['kote'][:6])
from shapely.geometry import Polygon as Pg
for nm,B in (('J',J[:2]),('S',S[:1])):
    for f in B: print(nm,[(r['n'][:12],r['u'],r['a'],round(Pg(r['p']).area,2)) for r in f['rooms']])
