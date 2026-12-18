from PIL import Image, ImageDraw
import random, json
W,H=192,72
C=dict(k='#05090b',n0='#0a1418',n1='#10222a',n2='#17343d',n3='#234a55',n4='#3a6a73',s='#eaf7f5',s2='#a9d8dc',b='#4fc3ff',b2='#1d7fb8',b3='#0f4a70',
 a='#ffb14a',a2='#c9741f',a3='#7a4413',w='#5a3b24',w2='#3a2616',w3='#7d5736',wl='#1c2c30',wl2='#243a40',wl3='#2f4a50',
 r='#d94b4b',r2='#7d2a2a',g='#3f7f58',g2='#25503a',cr='#d8d2b0',y='#51666b',y2='#2f4046',y3='#6d868a')
def col(c): return C[c]
class S:
    def __init__(s,sky=None):
        s.im=Image.new('RGB',(W,H),col('n0'));s.d=ImageDraw.Draw(s.im);s.snow=[]
    def r(s,x,y,w,h,c): s.d.rectangle([x,y,x+w-1,y+h-1],fill=col(c))
    def p(s,x,y,c):
        if 0<=x<W and 0<=y<H: s.im.putpixel((x,y),Image.new('RGB',(1,1),col(c)).getpixel((0,0)))
    def pl(s,pts,c): s.d.polygon(pts,fill=col(c))
    def ln(s,x0,y0,x1,y1,c): s.d.line([x0,y0,x1,y1],fill=col(c))
    def el(s,x,y,w,h,c): s.d.ellipse([x,y,x+w-1,y+h-1],fill=col(c))
    def grad(s,x,y,w,h,cols,dither=True):
        n=len(cols)
        for j in range(h):
            t=j*n/h;i=min(n-1,int(t));f=t-i
            for i2 in range(w):
                c=cols[i]
                if dither and i<n-1 and f>.5 and (i2+j)%2==0: c=cols[i+1]
                elif dither and i<n-1 and f>.78: c=cols[i+1]
                s.p(x+i2,y+j,c)
    def sky(s,x,y,w,h,glow=True):
        s.grad(x,y,w,h,['n0','n1','n2','n3','n4'])
        if glow:
            for i in range(w):
                for j in range(min(h,10)):
                    if (i+j)%3==0 and i>w*0.55 and j<6: s.p(x+i,y+j,'b3')
    def win(s,x,y,w,h,snow=True):
        s.r(x-2,y-2,w+4,h+4,'w2');s.sky(x,y,w,h)
        s.r(x+w//2-1,y,2,h,'w2');s.r(x,y+h//2-1,w,2,'w2')
        if snow: s.snow.append([x,y,w,h])
    def house(s,x,y,w,h,c='wl2',roof='y2',lit=False):
        s.r(x,y,w,h,c);s.pl([(x-2,y),(x+w+1,y),(x+w//2,y-9)],roof)
        for wx in range(x+4,x+w-6,10):
            s.r(wx,y+6,5,6,'a' if lit and random.random()<.4 else 'n1')
        s.r(x+w//2-2,y+h-9,5,9,'w2')
    def tree(s,x,y,h,c='n1'):
        s.r(x,y,2,h,'w2')
        s.el(x-9,y-12,20,16,c);s.el(x-6,y-16,14,12,c)
        for k in range(8): s.p(x-8+random.randint(0,16),y-14+random.randint(0,12),'s2')
    def snowground(s,y):
        s.r(0,y,W,H-y,'s2');
        for i in range(W):
            if (i*7)%5<2: s.p(i,y,'s')
        for i in range(0,W,3): s.p(i,y+2,'s')
    def flakes(s,n=30,rects=None):
        for _ in range(n):
            x=random.randint(0,W-1);y=random.randint(0,H-1)
            s.p(x,y,'s' if random.random()<.6 else 's2')
    def drone(s,x,y):
        s.r(x-4,y,9,2,'y2');s.r(x-1,y-1,3,1,'y');s.p(x,y+2,'b');s.p(x-4,y-1,'y3');s.p(x+4,y-1,'y3')
    def beam(s,x,y,w=14,h=40):
        for j in range(h):
            half=int(1+j*w/h/2)
            for i in range(-half,half+1):
                if (i+j)%2==0: s.p(x+i,y+j,'b2')
    def save(s,name): s.im.save(name+'.png')

random.seed(3)
scenes={}
def living():
    s=S();s.r(0,0,W,58,'wl');s.r(0,56,W,2,'wl3');s.r(0,58,W,14,'w2')
    for i in range(0,W,6): s.p(i,60+(i//6)%3*3,'w')
    # cortinas y ventana
    s.win(26,9,46,34);s.r(18,6,8,42,'r2');s.r(72,6,8,42,'r2');s.r(18,6,62,3,'r2')
    s.beam(60,10,8,20)
    # mueble tv + tv muerto + router
    s.r(112,38,64,10,'w3');s.r(112,48,64,2,'w2');s.r(120,14,40,24,'k');s.r(121,15,38,22,'n0')
    s.ln(124,17,134,34,'n1');s.ln(130,16,144,35,'n1')
    s.r(166,30,12,5,'y2');s.p(168,32,'k');s.p(171,32,'k');s.p(174,32,'k')
    # sillon + mantas
    s.r(84,38,92,26,'g2');s.r(80,44,10,20,'g');s.r(170,44,10,20,'g');s.r(90,46,80,16,'g')
    s.r(96,38,26,12,'a2');s.r(126,40,22,10,'r2');s.r(150,37,18,12,'y2');s.p(100,40,'a');s.p(130,42,'r')
    s.r(94,62,80,2,'g2')
    # mesa ratona con cartas y mate
    s.r(34,56,40,5,'w3');s.r(38,61,3,7,'w2');s.r(68,61,3,7,'w2')
    for i,x in enumerate((40,46,52,58)): s.r(x,54,4,3,'cr'); s.p(x+1,55,'r')
    s.r(64,52,4,5,'a2');s.p(65,51,'cr')
    # lamparita apagada
    s.r(94,6,2,10,'y2');s.r(90,16,10,4,'y2')
    s.save('living');scenes['living']=s.snow
def cocina():
    s=S();s.r(0,0,W,52,'wl');s.r(0,52,W,20,'w2')
    for x in range(0,W,12):
        for y in range(0,52,8): s.r(x,y,11,7,'wl2' if (x//12+y//8)%2 else 'wl3')
    s.win(130,8,30,22)
    # mesada y alacena
    s.r(0,38,120,5,'y3');s.r(0,43,120,22,'w');s.r(0,43,120,2,'w2')
    for x in range(2,118,20): s.r(x,47,16,16,'w3');s.r(x+7,50,2,4,'a')
    s.r(0,6,110,22,'w3')
    for x in range(2,108,18): s.r(x,8,16,18,'w');s.r(x+7,16,2,3,'a')
    # pileta
    s.r(54,34,26,5,'y');s.r(66,28,2,7,'y3');s.p(67,27,'y3')
    # heladera
    s.r(166,12,22,50,'y3');s.r(166,34,22,1,'y2');s.r(184,20,2,8,'y2');s.r(184,40,2,10,'y2')
    # cinta de embalar sobre mesada + cajon
    s.el(14,31,8,8,'a');s.el(16,33,4,4,'wl')
    s.r(30,31,10,7,'cr');s.p(33,34,'k')
    s.r(0,64,W,8,'w2')
    s.save('cocina');scenes['cocina']=s.snow
def escritorio():
    s=S();s.r(0,0,W,56,'wl');s.r(0,56,W,16,'w2')
    # mapa en la pared
    s.r(14,8,34,26,'cr');
    for i in range(30): s.p(16+random.randint(0,29),10+random.randint(0,21),'a2')
    s.ln(18,28,44,12,'r');s.r(14,8,34,1,'a3')
    # estante con libros
    s.r(60,14,50,3,'w3')
    for i,x in enumerate(range(62,108,5)): s.r(x,5+(i%2),4,9-(i%2),['r2','g2','a3','n3','y2'][i%5])
    s.r(60,30,50,3,'w3')
    for i,x in enumerate(range(62,100,6)): s.r(x,22,5,8,['y','a3','g2','r2','n3'][i%5])
    # ventana chica
    s.win(150,10,30,22)
    # escritorio
    s.r(30,44,140,5,'w3');s.r(30,49,4,23,'w2');s.r(166,49,4,23,'w2')
    # equipo de radio (panel con dial anaranjado)
    s.r(64,30,48,15,'y2');s.r(66,32,44,11,'k')
    s.r(68,34,22,6,'a3');
    for x in range(69,89,3): s.p(x,36,'a')
    s.r(76,34,1,6,'r')
    s.el(94,34,6,6,'y');s.el(103,34,6,6,'y');s.p(96,36,'cr');s.p(105,36,'cr')
    # handy + auricular
    s.r(120,36,6,9,'k');s.r(121,37,4,3,'g');s.r(126,40,2,5,'y2')
    # cuaderno abierto y lapiz
    s.r(40,40,18,5,'cr');s.ln(49,40,49,44,'w3');s.r(52,41,5,1,'y2');s.ln(36,43,44,41,'a')
    # lampara de escritorio con luz calida
    s.ln(140,44,146,30,'y');s.ln(146,30,138,24,'y');s.pl([(134,24),(144,24),(150,40),(130,40)],'a3')
    for j in range(8):
        for i in range(-j,j+1):
            if (i+j)%2==0: s.p(140+i,26+j,'a2')
    # cable a antena
    s.ln(112,34,148,18,'y2');s.ln(148,18,150,12,'y2')
    # silla
    s.r(88,52,20,4,'r2');s.r(96,56,3,14,'y2');s.r(88,70,20,2,'y2')
    s.save('escritorio');scenes['escritorio']=s.snow
def pasillo():
    s=S();
    # perspectiva
    s.pl([(0,0),(192,0),(120,22),(72,22)],'n1');s.pl([(0,72),(192,72),(120,50),(72,50)],'w2')
    s.pl([(0,0),(72,22),(72,50),(0,72)],'wl');s.pl([(192,0),(120,22),(120,50),(192,72)],'wl2')
    s.r(72,22,48,28,'k');s.r(74,24,44,24,'n0')
    for i in range(10):
        y=50+i*2
        s.ln(72-i*7,y,120+i*7,y,'w3') if False else None
    # puertas
    s.pl([(10,18),(30,28),(30,56),(10,64)],'w');s.pl([(12,22),(28,30),(28,54),(12,60)],'w3')
    s.pl([(182,18),(162,28),(162,56),(182,64)],'w');s.pl([(180,22),(164,30),(164,54),(180,60)],'w3')
    s.pl([(44,26),(62,32),(62,46),(44,52)],'w');s.pl([(46,29),(60,34),(60,45),(46,50)],'k')
    s.pl([(148,26),(130,32),(130,46),(148,52)],'w');s.pl([(146,29),(132,34),(132,45),(146,50)],'k')
    # cuadros
    s.pl([(34,12),(44,14),(44,22),(34,24)],'a3');s.pl([(150,14),(158,12),(158,24),(150,22)],'a3')
    s.save('pasillo');scenes['pasillo']=s.snow
def dormitorio():
    s=S();s.r(0,0,W,56,'wl');s.r(0,56,W,16,'w2')
    s.win(120,10,40,30);s.r(112,6,10,38,'g2');s.r(158,6,10,38,'g2')
    # cama
    s.r(14,36,92,22,'w');s.r(14,28,6,32,'w2');s.r(100,32,6,26,'w2')
    s.r(20,34,80,14,'n3');s.r(20,34,80,3,'cr');s.r(24,30,22,7,'cr');s.r(50,30,22,7,'cr')
    for x in range(22,98,8): s.r(x,40,4,8,'n2')
    s.r(14,58,92,2,'w2')
    # mesa de luz
    s.r(110,44,16,16,'w3');s.r(112,46,12,5,'w');s.r(114,36,6,8,'a3');s.r(113,34,8,3,'cr')
    # alfombra
    s.r(30,62,60,6,'r2');s.r(34,64,52,2,'a3')
    s.save('dormitorio');scenes['dormitorio']=s.snow
def garage():
    s=S();s.r(0,0,W,52,'wl');s.r(0,52,W,20,'y2')
    for x in range(0,W,16): s.ln(x,52,x+8,72,'y')
    # portón con ranura
    s.r(112,8,70,48,'y2')
    for y in range(12,56,6): s.r(112,y,70,1,'y')
    s.r(118,14,58,3,'n2');s.snow.append([118,14,58,3])
    # auto viejo (silueta)
    s.pl([(8,48),(14,36),(34,30),(60,30),(76,38),(96,42),(98,56),(8,56)],'r2')
    s.pl([(18,38),(36,32),(58,32),(72,39),(18,39)],'n3')
    s.r(38,32,2,7,'r2')
    s.el(18,50,18,18,'k');s.el(22,54,10,10,'y');s.el(68,50,18,18,'k');s.el(72,54,10,10,'y')
    s.r(94,46,4,4,'a')
    # estante con herramientas
    s.r(0,10,26,3,'w3');s.r(0,28,26,3,'w3');s.r(4,3,4,7,'a2');s.r(10,5,6,5,'y3');s.r(18,4,4,6,'g2');s.r(3,21,6,7,'r2');s.r(12,22,8,6,'y')
    s.r(184,14,8,50,'w2')
    s.save('garage');scenes['garage']=s.snow
def patio():
    s=S();s.sky(0,0,W,46);s.snow.append([0,0,W,60])
    s.r(0,40,W,6,'wl2')
    # medianera y casa
    s.r(0,34,W,12,'wl3')
    for x in range(0,W,10): s.r(x,34,1,12,'wl2')
    s.house(120,14,56,30,'wl2','y2')
    s.tree(30,36,20);s.tree(90,38,16,'n2')
    s.snowground(52)
    # tendedero
    s.ln(150,44,186,44,'y');s.r(150,44,2,12,'w2');s.r(186,44,2,12,'w2')
    s.r(160,45,5,7,'cr');s.r(170,45,5,7,'a2')
    s.beam(44,6,12,40);s.drone(44,5)
    s.save('patio');scenes['patio']=[[0,0,W,56]]
def terraza():
    s=S();s.sky(0,0,W,50);
    # ciudad apagada
    for i,x in enumerate(range(0,W,14)):
        h=14+((i*7)%5)*5;s.r(x,50-h,12,h,'n1' if i%2 else 'n2')
        for wy in range(50-h+3,48,5):
            if (i+wy)%4==0: s.p(x+3,wy,'n3')
    s.snowground(56)
    s.r(0,58,W,14,'y2');s.r(0,56,W,2,'y3')
    # tanque de agua
    s.r(130,22,18,22,'y');s.pl([(128,22),(150,22),(139,16)],'y3');s.r(134,44,2,12,'y2');s.r(142,44,2,12,'y2')
    # mastil de antena
    s.r(48,8,2,50,'y3');s.ln(36,20,62,20,'y3');s.ln(40,26,58,26,'y3');s.ln(42,32,56,32,'y3');s.ln(34,14,64,14,'y3');s.p(49,6,'r')
    s.ln(49,10,20,56,'y2');s.ln(49,10,80,56,'y2')
    s.drone(150,10);s.beam(150,12,16,44)
    s.snow.append([0,0,W,60])
    s.save('terraza');scenes['terraza']=[[0,0,W,60]]
def raul():
    s=S();s.r(0,0,W,56,'wl2');s.r(0,56,W,16,'w2')
    # papel pintado
    for x in range(0,W,8): s.r(x,0,1,56,'wl3')
    s.win(14,10,28,24);s.r(8,6,8,30,'a3');s.r(40,6,8,30,'a3')
    # mesa y vela
    s.r(70,44,60,5,'w3');s.r(74,49,4,23,'w2');s.r(122,49,4,23,'w2')
    s.r(98,34,4,10,'cr');s.p(99,32,'a');s.p(100,31,'a');s.p(100,30,'cr')
    for j in range(14):
        for i in range(-j,j+1):
            if (i+j)%3==0: s.p(100+i,30+j,'a3')
    # radio de valvulas
    s.r(140,22,34,24,'w');s.r(142,24,30,20,'w2');s.el(146,27,14,14,'a3');s.el(149,30,8,8,'a');s.r(163,28,6,2,'cr');s.r(163,33,6,2,'cr');s.r(163,38,6,2,'cr')
    s.r(150,46,2,8,'w2');s.r(166,46,2,8,'w2')
    # sillon
    s.r(60,52,16,16,'r2');s.r(56,56,6,12,'r')
    # cuadro
    s.r(84,10,22,16,'a3');s.r(86,12,18,12,'n3');s.p(94,18,'a')
    s.save('raul');scenes['raul']=s.snow
def vereda():
    s=S();s.sky(0,0,W,40);s.snow.append([0,0,W,60])
    s.house(8,14,62,30,'wl2','y2');s.house(122,12,70,32,'wl3','y2')
    s.r(0,44,W,4,'y2');s.snowground(48);s.r(0,60,W,12,'y2');
    for x in range(4,W,20): s.r(x,66,10,1,'y3')
    s.tree(94,44,18)
    # auto cubierto de nieve
    s.pl([(100,56),(106,50),(124,48),(136,50),(146,56)],'s');s.r(98,56,50,6,'n3');s.el(104,59,8,8,'k');s.el(132,59,8,8,'k')
    # farol apagado
    s.r(70,24,2,32,'y2');s.r(66,22,10,3,'y2');s.p(68,25,'k')
    s.beam(40,4,16,48);s.drone(40,3)
    s.save('vereda');scenes['vereda']=[[0,0,W,64]]
def rivadavia():
    s=S();s.sky(0,0,W,36)
    # edificios bajos a ambos lados
    for i,(x,h,c) in enumerate([(0,36,'wl2'),(34,28,'wl3'),(152,32,'wl2'),(176,40,'wl3')]):
        s.r(x,44-h,34 if i<2 else 28,h,c)
        for wy in range(44-h+4,40,8):
            for wx in range(x+3,x+30,9): s.r(wx,wy,5,4,'n0')
    s.r(8,40,20,6,'a3');s.r(156,38,20,6,'r2')
    # calle al fondo
    s.pl([(0,72),(192,72),(120,44),(72,44)],'y2');s.snowground(60) if False else None
    s.r(0,44,W,28,'y2');s.pl([(0,72),(60,44),(132,44),(192,72)],'n2')
    for k in range(6): s.r(94,46+k*5,4,2,'a')
    s.r(0,64,W,8,'s2')
    for i in range(0,W,3): s.p(i,64+(i%2),'s')
    s.r(70,34,2,22,'y3');s.r(66,32,10,2,'y3')
    s.r(130,38,2,18,'y3');s.r(126,36,10,2,'y3')
    s.beam(100,6,16,44);s.drone(100,5)
    s.save('rivadavia');scenes['rivadavia']=[[0,0,W,66]]
def plaza():
    s=S();s.sky(0,0,W,40)
    s.r(0,36,W,6,'wl3')
    s.tree(26,38,22);s.tree(150,38,22);s.tree(176,40,18,'n2')
    s.snowground(44)
    # monumento
    s.r(88,22,16,24,'y');s.r(86,44,20,4,'y3');s.r(92,16,8,8,'y3');s.el(94,10,4,6,'y3')
    # banco
    s.r(40,52,24,3,'w3');s.r(40,56,2,6,'w2');s.r(62,56,2,6,'w2');s.r(40,48,24,2,'w3')
    # caminos
    s.pl([(0,72),(192,72),(104,48),(88,48)],'s2')
    s.r(120,54,28,3,'w3');s.r(120,58,2,6,'w2');s.r(146,58,2,6,'w2')
    s.beam(130,4,16,44);s.drone(130,3)
    s.save('plaza');scenes['plaza']=[[0,0,W,60]]
def escuela():
    s=S();s.sky(0,0,W,30,False)
    # fachada
    s.r(20,14,152,42,'cr');s.r(20,14,152,3,'a3')
    for x in range(30,160,18):
        s.r(x,24,8,12,'n1');s.ln(x+4,24,x+4,35,'a3')
    s.pl([(76,14),(116,14),(96,4)],'y3')
    s.r(88,36,16,20,'w2');s.r(90,38,12,18,'w');s.p(100,48,'a')
    # cartel (apagado)
    s.r(70,17,52,6,'y2')
    # reja y portón
    s.r(0,56,W,3,'y2')
    for x in range(0,W,6): s.r(x,50,1,9,'y2')
    s.snowground(60)
    # linterna con filtro rojo parpadeante
    s.el(97,52,5,4,'r');s.p(98,53,'s')
    for j in range(10):
        for i in range(-j,j+1):
            if (i+j)%3==0: s.p(99+i,56+j,'r2')
    s.snow.append([0,0,W,60])
    s.save('escuela');scenes['escuela']=[[0,0,W,60]]
for f in (living,cocina,escritorio,pasillo,dormitorio,garage,patio,terraza,raul,vereda,rivadavia,plaza,escuela): f()
json.dump(scenes,open('snowrects.json','w'))
# hoja de contacto x4
names=['living','cocina','escritorio','pasillo','dormitorio','garage','patio','terraza','raul','vereda','rivadavia','plaza','escuela']
sheet=Image.new('RGB',(W*3+8,(H*5)+16),'#000')
for i,n in enumerate(names):
    im=Image.open(n+'.png');sheet.paste(im,((i%3)*(W+4),(i//3)*(H+4)))
sheet=sheet.resize((sheet.width*2,sheet.height*2),Image.NEAREST);sheet.save('sheet.png');print(sheet.size)
