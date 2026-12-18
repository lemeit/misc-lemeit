src=open('synth.py').read().split('# ===== 1)')[0]
exec(src)
bpm=120;beat=60/bpm;s16=beat/4;b=beat
def pan(x,p):  # p -1..1
    l=np.sqrt((1-p)/2);r=np.sqrt((1+p)/2);return np.stack([x[:,0]*l*1.414,x[:,1]*r*1.414],1)
def formant(y):
    out=0
    for fc,g,bw in ((800,1,.35),(1150,.6,.3),(2900,.25,.3)):
        sos=butter(2,[fc*(1-bw)/(sr/2),fc*(1+bw)/(sr/2)],'band',output='sos');out=out+sosfilt(sos,y)*g
    return out
def choir(m,dur,vol):
    n=int(dur*sr);f=hz(m);t=np.arange(n)/sr
    vib=1+.004*np.sin(2*np.pi*5.3*t)
    chans=[]
    for k in (0,1):
        s=sum(saw(f,n,dt) for dt in ((-12,0,11) if k==0 else (-9,4,13)))/3
        s=formant(s)
        chans.append(s)
    y=np.stack(chans,1)
    e=np.minimum(1,t/(dur*.45))*np.minimum(1,np.maximum(0,(dur-t)/.5))
    return y*e[:,None]*vol
def build(chords,entries,lead,harm,final_hold,tailsec):
    nb=len(chords);dur=nb*4*beat+final_hold+tailsec
    z=lambda:np.zeros((int(dur*sr),2))
    L={k:z() for k in ('arp1','bass','pad','arp2','lead','harm','coro','sub')}
    for i,(root,tri) in enumerate(chords):
        t0=i*4*beat;last=(i==nb-1);Ln=4*beat+(final_hold if last else 0)
        # voz 1: arpegio solitario (siempre)
        for p in range(16 if not last else 8):
            m=tri[[0,1,2,1][p%4]]+12+(12 if p%8>=6 else 0)
            put(L['arp1'],voice(m,s16*1.7,.10,1500,3800,.1,a=.002,d=.12,s=.05,r=.02,dets=(-8,8)),t0+p*s16)
        if entries['bass']<=i:
            if not last:
                for q in range(4): put(L['bass'],voice(root,beat*.9,.27,450,1300,.2,a=.004,d=.4,s=.3,r=.05,dets=(-5,5),sub=.5),t0+q*beat)
            else: put(L['bass'],voice(root,Ln,.30,450,1300,.2,a=.004,d=3,s=.4,r=.1,dets=(-5,5),sub=.5),t0)
        if entries['pad']<=i:
            for m in tri:
                put(L['pad'],voice(m,Ln+.4,.10,700,3200,1.8,a=.05,d=9,s=.9,r=.6,dets=(-14,-5,0,6,15)),t0)
                put(L['pad'],voice(m-12,Ln+.4,.07,500,1800,1.5,a=.08,d=9,s=.9,r=.6,dets=(-9,0,9)),t0)
        if entries['arp2']<=i:
            for p in range(32 if not last else 16):
                m=tri[[0,2,1,2][p%4]]+24
                put(L['arp2'],voice(m,s16*.9,.055,2500,6000,.06,a=.002,d=.08,s=.05,r=.02,dets=(-6,6)),t0+p*s16/2)
        if entries['coro']<=i:
            for m in tri: put(L['coro'],choir(m+12 if m<62 else m,Ln+.3,.55),t0)
    for t,m,d in lead: put(L['lead'],voice(m,d,.20,1800,3800,.5,a=.01,d=.8,s=.6,r=.15,dets=(-10,0,10)),t)
    for t,m,d in harm: put(L['harm'],voice(m,d,.11,1500,3000,.5,a=.02,d=.8,s=.6,r=.15,dets=(-9,0,9)),t)
    # cada voz en un lugar distinto del espacio: la red se arma alrededor
    mix=pan(L['arp1'],-.55)+pan(L['bass'],0)*1.0+pan(L['pad'],.0)*.85+pan(L['arp2'],.65)+pan(L['lead'],.12)+pan(L['harm'],-.3)+pan(L['coro'],.0)*.9
    return master(reverb(mix,2.8,.3))
Eb=(39,[63,67,70]);Gm=(43,[62,67,70]);Bb=(46,[62,65,70]);F=(41,[60,65,69]);Bb7=(46,[58,62,65,70])
# melodia original: entra recien en el compas 3 (ya hay equipo)
leadL=[(8*b,77,b*1.5),(9.5*b,75,b*.5),(10*b,74,b*2),(12*b,72,b*1.5),(13.5*b,74,b*.5),(14*b,69,b*2),(16*b,70,b*4)]
harmL=[(8*b,81,b*1.5),(9.5*b,79,b*.5),(10*b,77,b*2),(12*b,77,b*1.5),(13.5*b,77,b*.5),(14*b,72,b*2)]
long=build([Eb,Gm,Bb,F,Bb7],dict(bass=1,pad=2,arp2=2,coro=3),leadL,harmL,2.5,3.5)
leadS=[(4*b,77,b*1.5),(5.5*b,74,b*.5),(6*b,77,b*2),(8*b,74,b*4)]
short=build([F,Bb,Bb7],dict(bass=1,pad=1,arp2=2,coro=2),leadS,[(6*b,81,b*2)],1.5,3)
# la corta: 2 compases + cierre
y=np.concatenate([short,np.zeros((int(1.5*sr),2)),long])
save(y,'jingle3');print(len(short)/sr,len(long)/sr,abs(y).max().round(2),np.isnan(y).any())
save(short,'j3S');save(long,'j3L')
