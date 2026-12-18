import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
import scipy.io.wavfile as w
sr=44100
rng=np.random.default_rng(7)
def hz(m): return 440*2**((m-69)/12)
def saw(f,n,det=0.0,ph0=0):
    dt=f*2**(det/1200)/sr
    ph=(ph0+dt*np.arange(n))%1
    y=2*ph-1
    # polyBLEP
    t=ph
    m1=t<dt; y[m1]-= (t[m1]/dt)**2*-1*-1 if False else 0
    b=np.zeros(n)
    x=t[m1]/dt; b[m1]=x+x-x*x-1
    m2=t>1-dt; x=(t[m2]-1)/dt; b[m2]=x*x+x+x+1
    return y-b
def lp(y,fc,order=2):
    fc=min(fc,sr*.45); return sosfilt(butter(order,fc/(sr/2),'low',output='sos'),y)
def env(n,a,d,s=0.0,r=0.05,hold=None):
    t=np.arange(n)/sr
    e=np.minimum(1,t/max(a,1e-4))
    e=e*(s+(1-s)*np.exp(-t/max(d,1e-3)))
    rn=int(r*sr); 
    if rn>0 and n>rn: e[-rn:]*=np.linspace(1,0,rn)
    return e
def voice(m,dur,vol,cut0,cut1,fdec,a=.005,d=.3,s=.5,r=.05,dets=(-9,0,9),sub=0):
    n=int(dur*sr);f=hz(m)
    L=sum(saw(f,n,dt,rng.random()) for dt in dets)/len(dets)
    R=sum(saw(f,n,dt*1.07,rng.random()) for dt in dets)/len(dets)
    if sub: 
        t=np.arange(n)/sr;sb=np.sin(2*np.pi*f/2*t)*sub;L=L+sb;R=R+sb
    e=env(n,a,d,s,r)
    t=np.arange(n)/sr;k=np.exp(-t/fdec)
    out=[]
    for ch in (L,R):
        lo=lp(ch,cut1);hi=lp(ch,cut0)
        out.append((lo*(1-k)+hi*k)*e*vol)
    return np.stack(out,1)
def put(buf,x,t):
    i=int(t*sr);j=min(len(buf),i+len(x))
    if i<len(buf): buf[i:j]+=x[:j-i]
def kick(v=.8):
    n=int(.35*sr);t=np.arange(n)/sr
    f=45+120*np.exp(-t/.03);ph=2*np.pi*np.cumsum(f)/sr
    y=np.sin(ph)*np.exp(-t/.12)*v+ (rng.normal(0,1,n)*np.exp(-t/.004))*.15
    return np.stack([y,y],1)
def snare(v=.6,tail=.25):
    n=int(tail*sr);t=np.arange(n)/sr
    nz=sosfilt(butter(2,[900/(sr/2),9000/(sr/2)],'band',output='sos'),rng.normal(0,1,n))
    y=(nz*np.exp(-t/.07)+np.sin(2*np.pi*190*t)*np.exp(-t/.05)*.6)*v
    return np.stack([y,y],1)
def hat(v=.2):
    n=int(.06*sr);t=np.arange(n)/sr
    nz=sosfilt(butter(2,7000/(sr/2),'high',output='sos'),rng.normal(0,1,n))*np.exp(-t/.012)*v
    return np.stack([nz,nz*.8],1)
def reverb(x,sec=2.2,wet=.3,pre=.02,damp=5000):
    n=int(sec*sr);t=np.arange(n)/sr
    ir=np.stack([rng.normal(0,1,n)*np.exp(-t/(sec/4.5)) for _ in range(2)],1)
    ir=np.stack([lp(ir[:,0],damp),lp(ir[:,1],damp)],1)
    ir=np.concatenate([np.zeros((int(pre*sr),2)),ir])
    ir/=np.sqrt((ir**2).sum())
    wet_=np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in (0,1)],1)
    return x*(1-wet)+wet_*wet*3
def master(y,peak=.85):
    y=np.tanh(y*1.3); y=y/np.max(np.abs(y))*peak
    return y
def save(y,name):
    w.write(name+'.wav',sr,(y*32767).astype(np.int16))

# ===== 1) Estilo "Stranger Things" (Am F Dm E), version sintetizador analogico =====
def stranger():
    step=.2; bars=15; dur=bars*16*step+4
    buf=np.zeros((int(dur*sr),2))
    ch=[[57,60,64],[53,57,60],[50,53,57],[52,56,59]];root=[33,29,26,28]
    pad=np.zeros_like(buf);bass=np.zeros_like(buf);arp=np.zeros_like(buf);drm=np.zeros_like(buf)
    for b in range(bars):
        c=b%4;t0=b*16*step
        # pad: saw desafinados con filtro que respira
        for i,m in enumerate(ch[c]):
            for o in (0,-12):
                put(pad,voice(m+o,16*step+.8,.10,500,1700+250*min(b,7),1.8,a=.9,d=9,s=.9,r=.8,dets=(-12,-4,5,13)),t0)
        # bajo secuenciado, corcheas
        for p in range(0,16,2):
            put(bass,voice(root[c]+(12 if p%8==6 else 0),.2,.30,300,900+60*min(b,7),.12,a=.003,d=.12,s=.2,r=.03,dets=(-6,6),sub=.5),t0+p*step)
        # arpegio, cada vez mas abierto
        seq=[0,1,2,1,2,1,0,2]
        for p in range(16):
            m=ch[c][seq[p%8]]+12+(12 if p%8==7 else 0)
            put(arp,voice(m,.22,.10,700,1200+int(300*min(b,7)),.12+.02*min(b,7),a=.003,d=.14,s=.1,r=.04,dets=(-7,7)),t0+p*step)
        if b>=2:
            for p in (0,8): put(drm,kick(.55),t0+p*step)
        if b>=4:
            put(drm,snare(.35,.3),t0+12*step)
            for p in range(0,16,2): put(drm,hat(.10),t0+p*step)
    mix=pad*.9+bass*1.0+arp*(0.0+1.0)+drm
    # arpegio entra gradualmente
    t=np.arange(len(mix))/sr
    g=np.clip((t-3)/10,0,1)[:,None]
    mix=pad*.9+bass*1.0+arp*g+drm
    mix=reverb(mix,2.6,.28)
    return master(mix)
# ===== 2) Original ochentosa (Am F C G), lead + gated snare =====
def ochentas():
    bpm=108;beat=60/bpm;s16=beat/4;bars=18;dur=bars*4*beat+4
    buf=np.zeros((int(dur*sr),2))
    ch=[[57,60,64],[53,57,60],[60,64,67],[55,59,62]];root=[33,29,36,31]
    pad=np.zeros_like(buf);bass=np.zeros_like(buf);lead=np.zeros_like(buf);drm=np.zeros_like(buf);ar=np.zeros_like(buf)
    mel=[[81,0,0,0,0,0,76,0,79,0,0,0,76,0,0,0],[77,0,0,0,0,0,81,0,84,0,0,0,81,0,0,0],[79,0,0,0,0,0,84,0,83,0,81,0,79,0,0,0],[74,0,0,0,76,0,79,0,81,0,0,0,0,0,0,0]]
    for b in range(bars):
        c=b%4;t0=b*16*s16
        for m in ch[c]:
            put(pad,voice(m,16*s16+.5,.09,800,2600,1.5,a=.2,d=9,s=.9,r=.5,dets=(-11,0,11)),t0)
        for p in range(16):
            if p%2==0 or p==15:
                put(bass,voice(root[c]+(12 if p in(6,14) else 0),s16*1.8,.34,500,1500,.1,a=.003,d=.15,s=.3,r=.03,dets=(-5,5),sub=.5),t0+p*s16)
        if b>=2:
            for p in range(16):
                m=ch[c][[0,1,2,1][p%4]]+24
                put(ar,voice(m,s16*1.4,.06,1200,3500,.08,a=.002,d=.1,s=.05,r=.02,dets=(-8,8)),t0+p*s16)
        if b>=4:
            for p,m in enumerate(mel[c]):
                if m: put(lead,voice(m,beat*.9,.17,1500,3400,.4,a=.01,d=.6,s=.5,r=.12,dets=(-10,0,10)),t0+p*s16)
        if b>=1:
            for p in (0,4,8,12): put(drm,kick(.55),t0+p*s16)
        if b>=3:
            for p in (4,12): put(drm,snare(.55,.35),t0+p*s16)
            for p in range(0,16,2): put(drm,hat(.09),t0+p*s16)
    # snare con reverb "gated": reverb larga y corte
    dg=reverb(drm,.5,.45,0.0,6000)
    mix=pad*.9+bass+lead+ar*.9+dg
    mix=reverb(mix,2.0,.22)
    return master(mix)
a=stranger()[:int(50*sr)];b=ochentas()[:int(42*sr)]
save(a,'st');save(b,'ochentas')
print(len(a)/sr,len(b)/sr)
