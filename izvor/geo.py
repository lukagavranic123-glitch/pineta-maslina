"""Tlocrtni poligoni iz prezentacije (px) -> metri, zidovi s otvorima po visinskim slojevima."""
import json
from shapely.geometry import Polygon, box, MultiPolygon
from shapely.ops import unary_union
from shapely.affinity import translate
R = lambda a, b, c, d: [[a, b], [c, b], [c, d], [a, d]]

# soba: (naziv, površina iz iskaza, stanovi, pod, poligon px)
# otvor: (tip, x0,y0,x1,y1)  dulja stranica = širina otvora; tipovi: v=vrata p=prolaz w=prozor k=kupaonski prozor s=klizna stijena u=ulazna o=otvoreno pročelje t=visoko staklo
def flip(W, items, kind):
    out = []
    for it in items:
        it = list(it)
        if kind == 'room': it[4] = [[W - x, y] for x, y in it[4]]
        else:
            it[1], it[3] = W - it[3], W - it[1]
            if kind == 'furn' and it[5] in (90, 270): it[5] = 360 - it[5]
        out.append(tuple(it))
    return out

jl = [('Kuhinja, blagovaonica, dnevni boravak', 18.0, 'L', 'parket', [[495,110],[840,110],[840,1060],[440,1060],[440,805],[330,805],[330,630],[495,630]]),
      ('Spavaća soba', 10.1, 'L', 'parket', R(95,110,485,615)),
      ('Kupaonica', 5.4, 'L', 'keramika', [[95,630],[330,630],[330,805],[440,805],[440,1060],[95,1060]])]
jlo = [('w',95,270,95,430),('k',95,865,95,935),('s',500,1060,760,1060),('v',352,622,470,622),('v',342,805,430,805),('u',845,790,845,920)]
jlf = [('kuhinja',497,150,582,520,90),('stol',650,360,765,520,0),('kauc',446,835,575,1045,90),('tv',826,935,838,1045,270),('krevet',215,112,444,398,0),('ormar',97,530,330,612,180),
       ('tus',97,632,225,760,0),('wc',97,790,190,845,90),('perilica',97,965,185,1057,90),('umivaonik',250,985,350,1057,180)]
def rn(rs, u): return [(n, a, u, m, p) for n, a, _, m, p in rs]
def jug(lv):
    a, b = ('J1','J2') if lv == 0 else ('J3','J4')
    rooms = rn(jl, a) + rn(flip(2010, jl, 'room'), b) + [('Stubište', 10.6, '', 'kamen', R(850,110,1160,1060))]
    ops = jlo + flip(2010, jlo, 'op') + ([('u',930,1060,1080,1060)] if lv == 0 else [('t',930,1060,1080,1060)])
    return rooms, ops, jlf + flip(2010, jlf, 'furn')
sr = [('Kuhinja, blagovaonica, dnevni boravak', 21.5, 'S', 'parket', [[490,62],[1650,62],[1650,555],[1095,555],[1095,775],[780,775],[780,630],[540,630],[540,330],[490,330]]),
      ('Spavaća soba', 12.9, 'S', 'parket', R(1100,575,1890,1050)),
      ('Kupaonica', 6.0, 'S', 'keramika', [[545,645],[780,645],[780,775],[1090,775],[1090,1050],[545,1050]]),
      ('Natkrivena terasa', 2.6, 'S', 'plocice', R(1660,165,1920,545)),
      ('Stubište', 10.6, '', 'kamen', R(40,60,490,1080))]
so = [('w',690,62,900,62),('s',1655,190,1655,520),('w',1890,610,1890,750),('w',1890,880,1890,1020),('v',1097,635,1097,755),('v',830,775,950,775),
      ('u',490,95,490,245),('t',40,880,40,1010)]
sf = [('kuhinja',600,64,1010,168,0),('stol',780,330,1010,470,0),('kauc',1190,405,1560,550,180),('tv',1250,64,1500,82,0),('krevet',1360,700,1640,1048,180),('ormar',1103,790,1206,1046,90),
      ('tus',548,648,700,800,0),('wc',560,955,630,1048,180),('umivaonik',680,970,810,1048,180),('perilica',980,945,1085,1048,180)]
def sj(lv): return rn(sr[:4], f'S{lv+1}') + [sr[4]], so + [('O' if lv==0 else 'o',1920,175,1920,535)] + ([('u',40,100,40,250)] if lv == 0 else [('k',200,60,320,60)]), sf

KBD = 'Kuhinja, blagovaonica, dnevni boravak'
m0 = ([('Spavaća soba 2',12.7,'M1','parket',[[325,400],[530,400],[530,540],[578,540],[578,620],[325,620]]),('Kupaonica 2',5.9,'M1','keramika',R(540,400,700,540)),
  ('Spavaća soba 3',13.5,'M1','parket',[[705,400],[930,400],[930,625],[660,625],[660,545],[705,545]]),('Spavaća soba 1',14.8,'M1','parket',R(325,635,575,870)),
  ('Hodnik',6.6,'M1','parket',R(583,545,658,870)),('Kupaonica 1',4.0,'M1','keramika',[[670,635],[760,635],[760,712],[800,712],[800,790],[670,790]]),('Ostava',3.7,'M1','keramika',R(670,800,880,865)),
  (KBD,42.0,'M1','parket',[[325,880],[890,880],[890,1210],[505,1210],[505,1070],[325,1070]]),('Ulazni prostor',3.2,'M1','keramika',R(330,1075,500,1150)),('Natkriveni ulaz',2.8,'M1','plocice',R(332,1160,500,1225)),
  ('Zajednički ulaz',3.3,'','kamen',R(805,635,885,790))],
 [('v',580,552,580,612),('v',592,542,648,542),('v',659,555,659,613),('v',579,650,579,708),('v',664,650,664,708),('v',664,808,664,862),('p',588,875,652,875),('p',502,1082,502,1142),('u',385,1155,447,1155),('u',888,645,888,712),
  ('O',345,1225,488,1225),('O',332,1170,332,1215),('w',325,450,325,560),('k',595,400,640,400),('w',770,400,880,400),('w',930,460,930,560),('w',325,690,325,800),('w',325,910,325,1030),('s',580,1210,820,1210),('s',890,950,890,1110)],
 [('krevet',327,450,451,550,90),('ormar',340,584,500,618,180),('tus',642,402,698,460,0),('wc',542,415,580,442,90),('umivaonik',542,480,572,532,90),('krevet',804,455,928,555,270),('ormar',707,402,742,535,90),
  ('krevet',327,700,451,800,90),('ormar',340,832,560,868,180),('tus',702,637,758,692,0),('wc',672,745,710,772,90),('umivaonik',745,752,798,788,180),('kuhinja',680,882,888,920,0),('stol',610,975,665,1085,90),
  ('kauc',335,884,485,942,0),('tv',345,1061,470,1069,180)])
m1 = ([(KBD,42.6,'M2','parket',[[105,55],[690,55],[690,262],[528,262],[528,338],[640,338],[640,412],[25,412],[25,300],[105,300]]),('Lođa',3.5,'M2','plocice',R(25,55,98,292)),('Ostava',2.1,'M2','keramika',R(535,268,690,335)),
  ('Hodnik',2.6,'M2','parket',[[645,340],[695,340],[695,478],[575,478],[575,418],[645,418]]),('WC',1.6,'M2','keramika',R(402,418,570,478)),('Unutarnje stubište',5.3,'M2','parket',R(400,482,665,578)),
  (KBD,26.1,'M3','parket',[[25,425],[305,425],[305,580],[320,580],[320,740],[300,740],[300,872],[25,872]]),('Natkriveni balkon',3.0,'M3','plocice',R(25,882,228,965)),('Ulazni prostor',2.8,'M3','keramika',R(330,582,448,650)),
  ('Unutarnje stubište',5.0,'M3','parket',R(452,582,650,640)),('Predsoblje',2.4,'M3','parket',R(330,652,440,760)),('Kupaonica',5.3,'M3','keramika',R(322,765,440,940)),('Spavaća soba 1',13.1,'M3','parket',R(445,645,650,940)),
  ('Zajednički hodnik',2.4,'','kamen',R(320,415,398,578))],
 [('s',101,90,101,265),('o',25,65,25,285),('w',190,55,320,55),('w',420,55,510,55),('w',25,325,25,395),('v',555,336,612,336),('p',642,350,642,405),('v',430,415,488,415),('p',600,480,655,480),('u',330,413,388,413),('u',335,580,392,580),
  ('p',325,592,325,642),('p',350,651,420,651),('p',450,590,450,632),('v',350,762,408,762),('v',442,680,442,740),('s',50,877,200,877),('o',40,965,220,965),('o',25,892,25,955),('w',25,490,25,600),('w',25,690,25,790),
  ('w',650,790,650,880),('w',500,940,600,940),('k',355,940,400,940)],
 [('kuhinja',530,57,688,100,0),('stol',380,120,455,230,90),('kauc',140,344,310,408,180),('tv',150,57,185,63,0),('wc',535,422,568,450,270),('umivaonik',404,440,434,476,90),('kuhinja',27,427,230,470,0),('stol',130,530,195,630,90),
  ('kauc',27,690,90,850,90),('tv',293,765,299,860,270),('tus',324,880,384,938,180),('wc',400,860,438,888,270),('umivaonik',324,790,354,845,90),('krevet',500,800,610,938,180),('ormar',606,648,648,750,270)])
m2 = ([('Spavaća soba 2',16.0,'M2','parket',R(25,30,322,278)),('Spavaća soba 1',11.6,'M2','parket',R(25,285,235,540)),('Kupaonica 2',5.2,'M2','keramika',R(330,30,500,165)),('Kupaonica 3',4.7,'M2','keramika',R(330,172,500,315)),
  ('Spavaća soba 3',11.8,'M2','parket',R(507,30,700,315)),('Hodnik',9.1,'M2','parket',[[242,322],[700,322],[700,386],[413,386],[413,540],[350,540],[350,386],[242,386]]),('Kupaonica 1',2.5,'M2','keramika',R(245,394,343,535)),
  ('Praonica',1.7,'M2','keramika',R(420,394,500,460)),('Unutarnje stubište',5.3,'M2','stub',R(507,394,660,540)),
  ('Spavaća soba 2',15.8,'M3','parket',[[25,550],[402,550],[402,683],[285,683],[285,788],[25,788]]),('Kupaonica 2',6.1,'M3','keramika',R(25,796,285,935)),('Kupaonica 3',5.7,'M3','keramika',R(292,691,400,935)),
  ('Spavaća soba 3',11.9,'M3','parket',R(407,693,650,935)),('Predsoblje',1.9,'M3','parket',R(407,590,482,686)),('Unutarnje stubište',5.0,'M3','stub',R(486,555,650,686))],
 [('v',250,300,310,300),('v',238,327,238,382),('v',326,60,326,118),('v',380,318,438,318),('v',560,318,620,318),('v',265,390,323,390),('v',432,390,490,390),('p',580,390,645,390),('w',25,90,25,200),('w',110,30,240,30),('w',25,360,25,470),
  ('k',395,30,445,30),('w',555,30,655,30),('w',700,90,700,190),('k',700,332,700,378),('v',404,602,404,662),('v',418,690,476,690),('v',403,715,403,772),('v',100,792,158,792),('p',484,600,484,662),('w',25,620,25,730),('k',25,840,25,890),
  ('k',320,935,370,935),('w',480,935,590,935),('w',650,790,650,880)],
 [('krevet',27,90,165,200,90),('ormar',110,240,240,276,180),('krevet',27,360,165,470,90),('ormar',50,500,230,538,180),('tus',440,32,498,95,0),('wc',335,132,375,160,90),('umivaonik',445,115,498,163,180),('tus',440,174,498,235,0),
  ('wc',332,195,372,223,90),('umivaonik',332,262,362,312,90),('krevet',560,85,698,195,270),('ormar',509,205,550,313,90),('tus',247,475,341,533,180),('wc',247,430,285,458,90),('umivaonik',313,430,341,470,270),('perilica',422,415,462,458,180),
  ('krevet',27,590,165,700,90),('ormar',180,552,340,590,0),('tus',222,872,283,933,180),('wc',140,895,168,933,180),('umivaonik',190,798,250,828,0),('tus',340,872,398,933,180),('wc',294,800,332,828,90),('umivaonik',294,720,324,775,90),
  ('krevet',470,795,580,933,180),('ormar',606,695,648,770,270)])

SILL = {'w':(.9,2.3),'k':(1.5,2.3),'s':(0,2.3),'v':(0,2.1),'p':(0,2.2),'u':(0,2.15),'o':(0,2.4),'O':(0,2.4),'t':(.5,2.6)}
WALLH = 2.6
def polys(g):
    g = g.buffer(0)
    gs = list(g.geoms) if hasattr(g, 'geoms') else [g]
    r = lambda c: [[round(x,3), round(y,3)] for x, y in list(c)[:-1]]
    return [[r(p.exterior.coords), [r(h.coords) for h in p.interiors]] for p in gs if p.geom_type == 'Polygon' and p.area > .0004]
def build(src, tf, foot=None, ext=.34):
    """tf: px -> m (y gore)."""
    rooms, ops, furn = src
    RP = [(n, a, u, m, Polygon([tf(*q) for q in p]).buffer(-.03, join_style=2)) for n, a, u, m, p in rooms]
    un = unary_union([r[4] for r in RP])
    fp = foot or un.buffer(ext + .5, join_style=2).buffer(-.5, join_style=2)
    if fp.geom_type != 'Polygon': fp = max(fp.geoms, key=lambda g: g.area)
    fp = Polygon(fp.exterior).simplify(.08)
    wall = fp.difference(un)
    O = []
    for t, x0, y0, x1, y1 in ops:
        a, b = tf(x0, y0), tf(x1, y1)
        hor = abs(x1 - x0) >= abs(y1 - y0)
        cx, cy = (a[0]+b[0])/2, (a[1]+b[1])/2; w = abs(b[0]-a[0]) if hor else abs(b[1]-a[1])
        d = .62 if t in 'wkstuoO' else .34
        rect = box(cx-w/2, cy-d, cx+w/2, cy+d) if hor else box(cx-d, cy-w/2, cx+d, cy+w/2)
        cut = rect.intersection(wall)
        if cut.is_empty: print('PRAZAN OTVOR', t, x0, y0); continue
        # samo dio zida kroz sredinu
        parts = list(cut.geoms) if hasattr(cut, 'geoms') else [cut]
        mx = box(cx-w/2, cy-.22, cx+w/2, cy+.22) if hor else box(cx-.22, cy-w/2, cx+.22, cy+w/2)
        cut = unary_union([p for p in parts if p.intersects(mx)])
        bx = cut.bounds
        s, h = SILL[t]
        O.append(dict(t=t, h=int(hor), b=[round(v,3) for v in bx], s=s, e=h, _r=box(*bx)))
    zs = sorted({0, WALLH} | {o['s'] for o in O} | {o['e'] for o in O})
    layers = []
    for z0, z1 in zip(zs, zs[1:]):
        g = wall
        act = [o['_r'] for o in O if o['s'] <= z0 and o['e'] >= z1]
        if act: g = g.difference(unary_union(act).buffer(.002, join_style=2))
        layers.append([z0, z1, polys(g)])
    F = []
    for t, x0, y0, x1, y1, r in furn:
        a, b = tf(x0, y0), tf(x1, y1)
        F.append([t, *[round(v,3) for v in (min(a[0],b[0]), min(a[1],b[1]), max(a[0],b[0]), max(a[1],b[1]))], r])
    un_units = {}
    for n, a, u, m, p in RP:
        if u: un_units.setdefault(u, []).append(p)
    uv = {}; taken = Polygon()
    for u, ps in un_units.items():
        rest = unary_union([p for n, a, v, m, p in RP if v != u]).buffer(.05, join_style=2)
        g = unary_union(ps).buffer(.42, join_style=2).intersection(fp.buffer(.05, join_style=2)).difference(rest).difference(taken)
        g = g.buffer(-.02, join_style=2).buffer(.02, join_style=2); taken = taken.union(g.buffer(.01)); uv[u] = polys(g.simplify(.02))
    return dict(fp=polys(fp)[0][0], layers=layers, ops=[{k:v for k,v in o.items() if k != '_r'} for o in O], furn=F, units=uv,
                rooms=[dict(n=n, a=a, u=u, m=m, p=polys(p)[0][0], c=[round(v,3) for v in p.representative_point().coords[0]]) for n, a, u, m, p in RP]), fp

out = {}
# ---- Pineta: Jug ishodište JZ kut, Sjever pomaknut sjeverno. Mjerilo iz iskazanih površina: ~143 px/m i ~172 px/m
def jt(x, y): return ((x-95)/143.0+.34, (1060-y)/143.0+.34)
SX, SY = 0, 7.28
def st(x, y): return ((x-40)/172.0+.34+SX, (1080-y)/172.0+.34+SY)
J = [build(jug(k), jt)[0] for k in (0, 1)]
S = [build(sj(k), st)[0] for k in (0, 1, 2)]
# Jug, razina 2: krovne terase i stubišna kućica
core = ([('Stubište', 10.6, '', 'kamen', R(850,110,1160,1060))], [('t',930,1060,1080,1060),('u',850,790,850,920),('u',1160,790,1160,920)], [])
T, corefp = build(core, jt, ext=.2)
jf = Polygon(J[0]['fp']); bx = jf.bounds; cb = corefp.bounds
T['terr'] = [dict(id='T1', sold=1, b=[bx[0]+.2, bx[1]+.2, cb[0], bx[3]-.2]), dict(id='T2', sold=0, b=[cb[2], bx[1]+.2, bx[2]-.2, bx[3]-.2])]
for t in T['terr']: t['b'] = [round(v,3) for v in t['b']]
out['pineta'] = dict(jug=J+[T], sjever=S)
# ---- Maslina: sva tri tlocrta svedena na isti unutarnji gabarit 9,77 x 13,17 (+ zidovi = 10,45 x 13,85)
IW, IH = 9.77, 13.17
def mt(x0, x1, y0, y1): return lambda x, y: ((x-x0)/(x1-x0)*IW+.34, (y1-y)/(y1-y0)*IH+.34)
g0 = mt(325,930,400,1225)
b = lambda pts: Polygon(pts)
mfp = b([(0,0),(9.8,0),(9.8,9.65),(10.45,9.65),(10.45,13.85),(0,13.85)])
M = []
for src, tf in ((m0,g0),(m1,mt(25,695,55,965)),(m2,mt(25,700,30,935))):
    d, fp = build(src, tf); M.append(d); print('gabarit', [round(v,2) for v in fp.bounds], fp.area)
gard = [[[15,330],[60,170],[160,70],[305,15],[305,845],[15,845]], [[900,800],[1175,800],[1175,1465],[735,1465],[735,1350],[1025,1350],[1025,1150],[900,1150]]]
G = [[[round(v,2) for v in g0(*q)] for q in p] for p in gard]
G = [[[-6.3,14.2],[-5.4,17.2],[-3.4,19.0],[.02,19.66],[.02,6.41],[-6.3,6.41]], [[9.63,7.12],[15.8,7.12],[15.8,-6.6],[6.96,-6.6],[6.96,-1.66],[11.64,-1.66],[11.64,1.54],[9.63,1.54]]]
G = [polys(Polygon(p).difference(mfp.buffer(.02)))[0][0] for p in G]
print('vrt px->m2', [round(Polygon(p).area,1) for p in G], G)
out['maslina'] = dict(zgrada=M, garden=G)
for k, B in (('jug',J),('sjever',S)): print(k, [round(v,2) for v in Polygon(B[0]['fp']).bounds])
print([t['b'] for t in T['terr']])
for nm, B in (('J',J[:1]),('S',S[:1]),('M',M)):
    for f in B:
        for r in f['rooms']: print(nm, r['n'][:22], r['u'], r['a'], round(Polygon(r['p']).area,1), end=' | ')
        print()

# ---- stubišta i rupe u pločama
def rb(d, name, u=None): return [Polygon(r['p']).bounds for r in d['rooms'] if r['n']==name and (u is None or r['u']==u)][0]
def slabs(B, holes):
    for k, d in enumerate(B):
        g = Polygon(d['fp']); h = holes.get(k)
        if h is not None: g = g.difference(h)
        d['slab'] = polys(g)
SOUTH, RUN = 1.3, 2.7
for B in (J+[T], S):
    c = rb(B[0], 'Stubište'); fl = int(B[-1] is T); hole = box(c[0], c[3]-SOUTH-RUN, c[2], c[3]) if fl else box(c[0], c[1], c[2], c[1]+SOUTH+RUN); hh = {1: hole, 2: hole}
    if B[-1] is T: T['fp'] = J[0]['fp']
    slabs(B, hh)
    for k in (0, 1): B[k]['stairs'] = [dict(t='U', b=c, ax='y', s=SOUTH, r=RUN, f=fl)]
o = rb(M[0], 'Ostava'); M[0]['stairs'] = [dict(t='I', b=[o[0], o[1], o[2], o[3]], up='-x')]
a2, a3 = rb(M[1], 'Unutarnje stubište', 'M2'), rb(M[1], 'Unutarnje stubište', 'M3'); c2, c3 = rb(M[2], 'Unutarnje stubište', 'M2'), rb(M[2], 'Unutarnje stubište', 'M3')
M[1]['stairs'] = [dict(t='U', b=a2, ax='x', s=.75, r=2.5), dict(t='I', b=a3, up='+x')]
slabs(M, {2: unary_union([box(*a2).intersection(box(*c2)), box(*a3).intersection(box(*c3))])})
if __name__=='__main__':
  s = json.dumps(out, ensure_ascii=False, separators=(',',':')); open('geo.json','w').write(s); print(len(s))
