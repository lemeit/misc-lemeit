import numpy as np, tinysoundfont, mido, scipy.io.wavfile as w
bpm=120;beat=.5;s16=beat/4;b=beat
Eb=(39,[63,67,70]);Gm=(43,[62,67,70]);Bb=(46,[62,65,70]);F=(41,[60,65,69]);Bb5=(46,[58,62,65,70])
# canales: 0 arp1, 1 bajo, 2 pad, 3 arp2, 4 arp3, 5 lead, 6 armonia
PROG={0:81,1:38,2:89,3:80,4:80,5:81,6:80}   # GM: saw lead, synth bass 1, warm pad, square lead
VOL={0:100,1:105,2:70,3:80,4:70,5:110,6:80}
def events(chords,en,lead,harm,final_hold):
    ev=[];nb=len(chords)
    for i,(root,tri) in enumerate(chords):
        t0=i*4*beat;last=i==nb-1;Ln=4*beat+(final_hold if last else 0)
        for p in range(16 if not last else 8):
            m=tri[[0,1,2,1][p%4]]+12+(12 if p%8>=6 else 0);ev.append((0,t0+p*s16,s16*1.5,m))
        if en['bass']<=i:
            if last: ev.append((1,t0,Ln,root))
            elif i>=en['bass8']:
                for q in range(8): ev.append((1,t0+q*beat/2,beat*.4,root))
            else:
                for q in range(4): ev.append((1,t0+q*beat,beat*.85,root))
        if en['pad']<=i:
            for m in tri: ev.append((2,t0,Ln,m)); ev.append((2,t0,Ln,m-12))
        if en['arp2']<=i:
            for p in range(32 if not last else 16): ev.append((3,t0+p*s16/2,s16*.8,tri[[0,2,1,2][p%4]]+24))
        if en['arp3']<=i:
            for p in range(64 if not last else 24): ev.append((4,t0+p*s16/4,s16*.4,tri[[0,1,2,1,2,1,0,2][p%8]]+36))
    for t,m,d in lead: ev.append((5,t,d,m))
    for t,m,d in harm: ev.append((6,t,d,m))
    return ev
def render(ev,name,tail=1.8):
    sr=44100
    syn=tinysoundfont.Synth(samplerate=sr,gain=-3)
    sf=syn.sfload('/usr/share/sounds/sf2/TimGM6mb.sf2')
    for ch,pr in PROG.items(): syn.program_select(ch,sf,0,pr)
    acts=[]
    for ch,t,d,m in ev:
        acts.append((t,1,ch,m,VOL[ch]));acts.append((t+d,0,ch,m,0))
    acts.sort(key=lambda a:(a[0],a[1]))
    total=max(a[0] for a in acts)+tail;out=[];pos=0
    for t,on,ch,m,v in acts:
        n=int(t*sr)-pos
        if n>0: out.append(np.frombuffer(syn.generate(n),dtype=np.float32).reshape(-1,2).copy());pos+=n
        (syn.noteon(ch,m,v) if on else syn.noteoff(ch,m))
    n=int(total*sr)-pos
    if n>0: out.append(np.frombuffer(syn.generate(n),dtype=np.float32).reshape(-1,2).copy())
    y=np.concatenate(out);y=y/np.max(np.abs(y))*.85
    w.write(name+'.wav',sr,(y*32767).astype(np.int16));return len(y)/sr
def write_mid(ev,fn):
    mid=mido.MidiFile(ticks_per_beat=480);tr=mido.MidiTrack();mid.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(120)))
    for ch,pr in PROG.items(): tr.append(mido.Message('program_change',channel=ch,program=pr,time=0))
    msgs=[]
    for ch,t,d,m in ev:
        msgs.append((t,1,mido.Message('note_on',channel=ch,note=m,velocity=VOL[ch])));msgs.append((t+d,0,mido.Message('note_off',channel=ch,note=m,velocity=0)))
    msgs.sort(key=lambda x:(x[0],x[1]));last=0
    for t,_,msg in msgs:
        tk=int(round(t/beat*480));msg.time=tk-last;last=tk;tr.append(msg)
    mid.save(fn)
leadL=[(8*b,77,b*1.5),(9.5*b,75,b*.5),(10*b,74,b*2),(12*b,72,b*1.5),(13.5*b,74,b*.5),(14*b,69,b*1),(15*b,72,b*1),(16*b,70,b*1.2)]
harmL=[(8*b,81,b*1.5),(9.5*b,79,b*.5),(10*b,77,b*2),(12*b,77,b*1.5),(13.5*b,77,b*.5),(14*b,72,b*1),(15*b,77,b*1),(16*b,74,b*1.2)]
evL=events([Eb,Gm,Bb,F,Bb5],dict(bass=1,bass8=2,pad=2,arp2=2,arp3=3),[(t,m,d) for t,m,d in leadL],harmL,.9)
leadS=[(4*b,77,b*1.5),(5.5*b,74,b*.5),(6*b,77,b*1),(7*b,81,b*1),(8*b,74,b*1.2)]
evS=events([F,Bb,Bb5],dict(bass=0,bass8=1,pad=1,arp2=1,arp3=1),leadS,[(6*b,81,b),(7*b,84,b),(8*b,77,b*1.2)],.9)
print(render(evL,'midiL'),render(evS,'midiS'))
write_mid(evL,'Jingle largo MIDI.mid');write_mid(evS,'Jingle corto MIDI.mid')
