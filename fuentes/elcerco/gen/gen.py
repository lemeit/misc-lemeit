import json, math, re
U='/mnt/user-data/uploads/'
osm=json.load(open(U+'eternauta-saladillo/mapa-osm-saladillo.json',encoding='utf-8'))
vial=json.load(open(U+'a430ead6-vial_nacional.geojson.json',encoding='utf-8'))
rp51=json.load(open(U+'f2aae75e-rp51_traza_completa.geojson',encoding='utf-8'))
LON0,LAT0=-59.84,-35.49
KX=111320*math.cos(math.radians(35.64)); KY=110574
def P(c): return (round((c[0]-LON0)*KX),round((LAT0-c[1])*KY))
def dp(pts,tol):
    if len(pts)<3: return pts
    a,b=pts[0],pts[-1]; dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy); m=-1;mi=0
    for i in range(1,len(pts)-1):
        p=pts[i]; d=abs(dy*(p[0]-a[0])-dx*(p[1]-a[1]))/L if L else math.hypot(p[0]-a[0],p[1]-a[1])
        if d>m: m=d;mi=i
    if m>tol: return dp(pts[:mi+1],tol)[:-1]+dp(pts[mi:],tol)
    return [a,b]
def path(pts,close=False):
    s='M'+' '.join('%d %d'%p for p in pts)
    return s+('Z' if close else '')
def lines(g):
    t=g['type']; c=g['coordinates']
    if t=='LineString': return [c]
    if t=='MultiLineString': return c
    return []
def length(pts): return sum(math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]) for i in range(len(pts)-1))
# OSM bbox
xs=[];ys=[]
for f in osm['features']:
    g=f['geometry']; cs=g['coordinates'] if g['type']=='LineString' else g['coordinates'][0]
    for c in cs: xs.append(c[0]); ys.append(c[1])
BB=(min(xs),min(ys),max(xs),max(ys))
bx0,by1=P((BB[0],BB[1])); bx1,by0=P((BB[2],BB[3]))
ALL=[bx0,by0,bx1,by1]
D={'all':ALL}
cls={k:[] for k in ('res','ter','sec','pri','foot','rail','water','park','sport','bld','cem','ind')}
labels={}; named={}
town=[]
for f in osm['features']:
    p=f['properties']; g=f['geometry']
    if g['type']=='LineString':
        pts=dp([P(c) for c in g['coordinates']],1.0)
        if len(pts)<2: continue
        if 'highway' in p:
            h=p['highway']; ref=str(p.get('ref',''))
            if 'RN205' in ref: key='rn'
            elif h in ('primary','primary_link','secondary','secondary_link'): key='sec'
            elif h in ('tertiary','tertiary_link'): key='ter'
            elif h in ('footway','path','pedestrian','track','proposed'): key='foot'
            else: key='res'
            if key=='rn': cls.setdefault('rn',[]).append(path(pts)); continue
            cls[key].append(path(pts))
            if h in('residential','unclassified','service','living_street'): town+=pts
            nm=p.get('name')
            if nm and (key in('sec','ter') or h in('residential','unclassified','living_street')):
                L=length(pts)
                if nm not in named or L>named[nm][0]: named[nm]=(L,pts,key if key!='foot' else 'res')
        elif 'railway' in p: cls['rail'].append(path(pts))
        elif 'waterway' in p: cls['water'].append(path(pts))
    elif g['type']=='Polygon':
        ring=[P(c) for c in g['coordinates'][0]]; ring=dp(ring,0.8)
        d=path(ring,True)
        nm=p.get('name')
        if 'building' in p:
            cls['bld'].append(d)
            if p['building']=='train_station':
                cx=sum(q[0] for q in ring)/len(ring); cy=sum(q[1] for q in ring)/len(ring); D.setdefault('estaciones',[]).append([round(cx),round(cy)])
        elif p.get('landuse')=='cemetery': cls['cem'].append(d)
        elif p.get('landuse')=='industrial': cls['ind'].append(d)
        elif p.get('landuse')=='grass': cls['park'].append(d)
        elif p.get('leisure') in('park','garden','playground'): cls['park'].append(d)
        elif 'leisure' in p: cls['sport'].append(d)
        if nm and ('leisure' in p):
            cx=sum(q[0] for q in ring)/len(ring); cy=sum(q[1] for q in ring)/len(ring)
            D.setdefault('lugares',[]).append({'n':nm,'x':round(cx),'y':round(cy),'d':d})
xt=sorted(q[0] for q in town); yt=sorted(q[1] for q in town)
D['town']=[xt[int(len(xt)*.03)],yt[int(len(yt)*.03)],xt[int(len(xt)*.97)],yt[int(len(yt)*.97)]]
# nombres de calles
def mid(pts):
    L=length(pts)/2;a=0
    for i in range(len(pts)-1):
        s=math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1])
        if a+s>=L:
            t=(L-a)/s if s else 0; x=pts[i][0]+t*(pts[i+1][0]-pts[i][0]); y=pts[i][1]+t*(pts[i+1][1]-pts[i][1])
            ang=math.degrees(math.atan2(pts[i+1][1]-pts[i][1],pts[i+1][0]-pts[i][0]))
            if ang>90: ang-=180
            if ang<-90: ang+=180
            return round(x),round(y),round(ang)
        a+=s
    return pts[0][0],pts[0][1],0
D['calles']=[]
for nm,(L,pts,k) in named.items():
    if L<180: continue
    x,y,a=mid(pts); D['calles'].append({'n':nm,'x':x,'y':y,'a':a,'k':k})
# RN205 fuera de la caja de OSM (Vialidad Nacional)
m=250
def inside(p): return bx0+m<p[0]<bx1-m and by0+m<p[1]<by1-m
rn_all=[]
for f in vial['features']:
    if f['properties'].get('rtn')!='205': continue
    for ln in lines(f['geometry']):
        pts=[P(c) for c in ln]; run=[]
        for p in pts:
            if not inside(p): run.append(p)
            else:
                if len(run)>1: rn_all.append(dp(run,6))
                run=[]
        if len(run)>1: rn_all.append(dp(run,6))
cls.setdefault('rn',[]).extend(path(r) for r in rn_all)
# tramo de la 205 que OSM no trae (hasta la rotonda con la RP51): se toma de Vialidad Nacional dentro de la caja
def _dseg(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]; L=dx*dx+dy*dy
    t=0 if L==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L))
    return math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)
_osm205=[]
for f in osm['features']:
    if 'RN205' in str(f['properties'].get('ref','')) and f['geometry']['type']=='LineString': _osm205.append([P(c) for c in f['geometry']['coordinates']])
def _cerca(p): return any(_dseg(p,l[i],l[i+1])<60 for l in _osm205 for i in range(len(l)-1))
fill=[]
for f in vial['features']:
    if f['properties'].get('rtn')!='205': continue
    for ln in lines(f['geometry']):
        run=[]
        for c in ln:
            p=P(c)
            if inside(p) and not _cerca(p): run.append(p)
            else:
                if len(run)>1: fill.append(dp(run,6))
                run=[]
        if len(run)>1: fill.append(dp(run,6))
print('tramos 205 completados:',len(fill),[round(length(r)) for r in fill])
cls['rn'].extend(path(r) for r in fill); rn_all.extend(fill)
# RP51
rp=[];rpgap=[]
for f in rp51['features']:
    pts=dp([P(c) for c in f['geometry']['coordinates']],8)
    (rpgap if f['properties'].get('es_gap') else rp).append(path(pts))
    if not f['properties'].get('es_gap'): D.setdefault('_rp',[]).append(pts)
D['rp51']=rp; D['rp51gap']=rpgap
# etiquetas de ruta
cx,cy=P((-59.78099,-35.63581)); D['centro']=[cx,cy]
def labelpt(ptsets,dist):
    best=None
    for pts in ptsets:
        for p in pts:
            d=abs(math.hypot(p[0]-cx,p[1]-cy)-dist)
            if best is None or d<best[0]: best=(d,p)
    return list(best[1])
rn_osm_pts=[]
for f in osm['features']:
    p=f['properties']
    if 'RN205' in str(p.get('ref','')) and f['geometry']['type']=='LineString': rn_osm_pts.append([P(c) for c in f['geometry']['coordinates']])
D['rutas']=[{'t':'RN 205','c':'rn','p':labelpt(rn_osm_pts+rn_all,d)} for d in (3200,9000)]+[{'t':'RP 51','c':'rp','p':labelpt(D['_rp'],d)} for d in (3200,9000)]
del D['_rp']
D['cls']={k:' '.join(v) for k,v in cls.items()}
D['k']=0.25
js='const MAPDATA='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';'
open('mapdata.js','w',encoding='utf-8').write(js)
print(len(js)//1024,'KB', ALL, D['town'], D['centro'], {k:len(v) for k,v in cls.items()}, len(D['calles']),len(D.get('lugares',[])), D.get('estaciones'), len(rp))
