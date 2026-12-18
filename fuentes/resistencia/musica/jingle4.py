src=open('synth.py').read().split('# ===== 1)')[0]
exec(src)
bpm=120;beat=60/bpm;s16=beat/4;b=beat
def pan(x,p):
    l=np.sqrt((1-p)/2);r=np.sqrt((1+p)/2);return np.stack([x[:,0]*l*1.414,x[:,1]*r*1.414],1)
def build(chords,en,lead,harm,final_hold,tailsec):
    nb=len(chords);dur=nb*4*beat+final_hold+tailsec
    z=lambda:np.zeros((int(dur*sr),2))
    L={k:z() for k in ('arp1','bass','pad','arp2','arp3','lead','harm','riser')}
    for i,(root,tri) in enumerate(chords):
        t0=i*4*beat;last=(i==nb-1);Ln=4*beat+(final_hold if last else 0)
        op=min(i,4)  # el filtro se abre compas a compas
        for p in range(16 if not last else 8):
            m=tri[[0,1,2,1][p%4]]+12+(12 if p%8>=6 else 0)
            put(L['arp1'],voice(m,s16*1.7,.10,1500+300*op,3800+500*op,.1,a=.002,d=.12,s=.05,r=.02,dets=(-8,8)),t0+p*s16)
        if en['bass']<=i:
            if not last:
                for q in range(8): put(L['bass'],voice(root,beat*.45,.25,450,1300+100*op,.2,a=.004,d=.25,s=.3,r=.04,dets=(-5,5),sub=.5),t0+q*beat/2) if i>=en['bass8'] else (put(L['bass'],voice(root,beat*.9,.27,450,1300,.2,a=.004,d=.4,s=.3,r=.05,dets=(-5,5),sub=.5),t0+(q%4)*beat) if q<4 else None)
            else: put(L['bass'],voice(root,Ln,.32,450,1500,.2,a=.003,d=.35,s=.2,r=.12,dets=(-5,5),sub=.6),t0)
        if en['pad']<=i:
            for m in tri:
                put(L['pad'],voice(m,Ln+.3,.10,700+200*op,3200+400*op,1.8,a=.05,d=9,s=.9,r=.25 if last else .6,dets=(-14,-5,0,6,15)),t0)
                put(L['pad'],voice(m-12,Ln+.3,.07,500,1800,1.5,a=.08,d=9,s=.9,r=.25 if last else .6,dets=(-9,0,9)),t0)
        if en['arp2']<=i:
            for p in range(32 if not last else 16):
                m=tri[[0,2,1,2][p%4]]+24
                put(L['arp2'],voice(m,s16*.9,.055,2500,6000,.06,a=.002,d=.08,s=.05,r=.02,dets=(-6,6)),t0+p*s16/2)
        if en['arp3']<=i:  # el frenesi: fusas, dos octavas arriba, ida y vuelta
            n3=64 if not last else 24
            for p in range(n3):
                m=tri[[0,1,2,1,2,1,0,2][p%8]]+36
                put(L['arp3'],voice(m,s16*.5,.04,3000,7000,.05,a=.001,d=.05,s=.05,r=.01,dets=(-5,5)),t0+p*s16/4)
        if en['riser']<=i and not last:  # barrido ascendente que empuja
            n=int(4*beat*sr);t=np.arange(n)/sr
            nz=rng.normal(0,1,n);fcs=np.linspace(400,9000,n)
            seg=np.zeros(n);bl=2048
            for s0 in range(0,n,bl):
                fc=float(fcs[min(s0,n-1)]);sos=butter(2,[fc*.8/(sr/2),min(fc*1.25,sr*.45)/(sr/2)],'band',output='sos')
                seg[s0:s0+bl]=sosfilt(sos,nz[s0:s0+bl])
            e=(t/(4*beat))**2*.12;y=seg*e;put(L['riser'],np.stack([y,y],1),t0)
    for t,m,d in lead: put(L['lead'],voice(m,d,.20,1800,4200,.5,a=.01,d=.8,s=.6,r=.1,dets=(-10,0,10)),t)
    for t,m,d in harm: put(L['harm'],voice(m,d,.11,1500,3200,.5,a=.02,d=.8,s=.6,r=.1,dets=(-9,0,9)),t)
    mix=pan(L['arp1'],-.55)*2.4+pan(L['bass'],0)+pan(L['pad'],0)*.85+pan(L['arp2'],.65)+pan(L['arp3'],-.2)*1.8+pan(L['lead'],.12)+pan(L['harm'],-.3)+pan(L['riser'],0)*1.6
    y=reverb(mix,1.8 ,.22)
    y=y*(1+0.5*np.linspace(0,1,len(y))[:,None])
    return master(y,.88)
Eb=(39,[63,67,70]);Gm=(43,[62,67,70]);Bb=(46,[62,65,70]);F=(41,[60,65,69]);Bb5=(46,[58,62,65,70])
leadL=[(8*b,77,b*1.5),(9.5*b,75,b*.5),(10*b,74,b*2),(12*b,72,b*1.5),(13.5*b,74,b*.5),(14*b,69,b*1),(15*b,72,b*1),(16*b,70,b*1.2)]
harmL=[(8*b,81,b*1.5),(9.5*b,79,b*.5),(10*b,77,b*2),(12*b,77,b*1.5),(13.5*b,77,b*.5),(14*b,72,b*1),(15*b,77,b*1),(16*b,74,b*1.2)]
long=build([Eb,Gm,Bb,F,Bb5],dict(bass=1,bass8=2,pad=2,arp2=2,arp3=3,riser=2),leadL,harmL,.9,1.8)
save(long,'j4L')
leadS=[(4*b,77,b*1.5),(5.5*b,74,b*.5),(6*b,77,b*1),(7*b,81,b*1),(8*b,74,b*1.2)]
short=build([F,Bb,Bb5],dict(bass=0,bass8=1,pad=1,arp2=1,arp3=1,riser=1),leadS,[(6*b,81,b),(7*b,84,b),(8*b,77,b*1.2)],.9,1.8)
save(short,'j4S')
print(len(long)/sr,len(short)/sr,np.isnan(long).any(),np.isnan(short).any())
