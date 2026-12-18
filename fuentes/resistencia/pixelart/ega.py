from PIL import Image, ImageDraw
import json,random
random.seed(5)
W,H=96,36
P=dict(K=(0,0,0),B=(0,0,170),G=(0,170,0),C=(0,170,170),R=(170,0,0),M=(170,0,170),N=(170,85,0),L=(170,170,170),D=(85,85,85),b=(85,85,255),g=(85,255,85),c=(85,255,255),r=(255,85,85),m=(255,85,255),Y=(255,255,85),W=(255,255,255))
class S:
    def __init__(s):
        s.im=Image.new('RGB',(W,H),P['K']);s.d=ImageDraw.Draw(s.im);s.sn=[]
    def f(s,x,y,w,h,c,o=0):
        if o: s.d.rectangle([x-1,y-1,x+w,y+h],fill=P['K'])
        s.d.rectangle([x,y,x+w-1,y+h-1],fill=P[c])
    def p(s,x,y,c):
        if 0<=x<W and 0<=y<H: s.im.putpixel((x,y),P[c])
    def l(s,a,b,c,d,col): s.d.line([a,b,c,d],fill=P[col])
    def poly(s,pts,c,o=0):
        if o: s.d.polygon(pts,fill=P['K'],outline=P['K'])
        s.d.polygon(pts,fill=P[c])
    def e(s,x,y,w,h,c,o=0):
        if o: s.d.ellipse([x-1,y-1,x+w,y+h],fill=P['K'])
        s.d.ellipse([x,y,x+w-1,y+h-1],fill=P[c])
    def sky(s,x,y,w,h):
        s.f(x,y,w,h,'B')
        for i in range(x,x+w):
            for j in range(y,y+h):
                if (i+j)%2==0 and j<y+h//3: s.p(i,j,'b') if False else None
        for k in range(max(3,w*h//60)): s.p(x+random.randrange(w),y+random.randrange(h//2+1),'b')
    def win(s,x,y,w,h):
        s.f(x-1,y-1,w+2,h+2,'N',1);s.f(x,y,w,h,'B');s.f(x+w//2,y,1,h,'N');s.f(x,y+h//2,w,1,'N');s.sn.append([x,y,w,h])
    def save(s,n): s.im.save(n+'.png')
    def snow(s,y): 
        s.f(0,y,W,H-y,'W')
        for i in range(0,W,4): s.p(i,y,'c')
    def drone(s,x,y):
        s.f(x-3,y,7,2,'D',1);s.p(x,y+2,'c');s.p(x-3,y-1,'L');s.p(x+3,y-1,'L')
    def beam(s,x,y,h):
        for j in range(h):
            hw=1+j//5
            for i in range(-hw,hw+1):
                if (i+j)%2==0: s.p(x+i,y+j,'c')
    def tree(s,x,y):
        s.f(x,y,2,8,'N',1);s.e(x-4,y-8,10,9,'G',1)
        for k in range(5): s.p(x-3+random.randrange(8),y-7+random.randrange(7),'W')
    def house(s,x,y,w,h,c='C',lit=False):
        s.f(x,y,w,h,c,1);s.poly([(x-1,y),(x+w,y),(x+w//2,y-5)],'R',1)
        for wx in range(x+3,x+w-3,6): s.f(wx,y+3,3,4,'K')
        s.f(x+w//2-1,y+h-5,3,5,'N',1)
def living():
    s=S();s.f(0,0,W,29,'D');s.f(0,29,W,7,'N');s.l(0,29,W,29,'K')
    s.win(14,5,24,16);s.f(8,3,5,20,'R',1);s.f(39,3,5,20,'R',1);s.beam(30,6,8)
    s.f(56,18,34,5,'N',1);s.f(62,6,22,12,'K',1);s.f(63,7,20,10,'D');s.l(64,8,70,16,'K')
    s.f(40,19,50,12,'G',1);s.f(44,15,12,6,'Y',1);s.f(58,16,10,5,'R',1);s.f(70,15,10,5,'C',1)
    s.f(16,28,18,3,'N',1);
    for x in (18,22,26,30): s.f(x,26,2,2,'W')
    s.f(46,3,1,5,'L');s.f(44,8,5,2,'L',1)
    s.sn=[[14,5,24,16]];s.save('living');return s
def cocina():
    s=S();s.f(0,0,W,27,'C');s.f(0,27,W,9,'N')
    for x in range(0,W,6):
        for y in range(0,27,4): s.p(x,y,'K')
    s.win(64,4,16,12);s.f(0,3,52,11,'N',1)
    for x in range(2,50,8): s.f(x,5,6,7,'Y');
    s.f(0,19,58,3,'L',1);s.f(0,22,58,11,'N',1)
    for x in range(2,56,9): s.f(x,24,7,7,'R')
    s.f(25,16,12,3,'D',1);s.f(30,13,1,3,'W')
    s.f(84,6,11,26,'W',1);s.f(84,17,11,1,'K');s.f(92,9,1,5,'D');s.f(92,20,1,6,'D')
    s.e(5,15,5,5,'Y',1);s.save('cocina');return s
def escritorio():
    s=S();s.f(0,0,W,28,'B');s.f(0,28,W,8,'N')
    s.f(5,4,16,12,'Y',1);s.l(7,13,18,6,'R')
    s.f(30,6,26,2,'N',1)
    for i,x in enumerate(range(31,54,3)): s.f(x,1,2,5,'RGYM'[i%4] if False else ['R','G','Y','M'][i%4])
    s.win(74,5,16,12)
    s.f(14,21,76,3,'N',1);s.f(16,24,3,12,'N');s.f(84,24,3,12,'N')
    s.f(32,13,24,8,'D',1);s.f(34,15,11,4,'N');s.f(34,16,11,1,'Y');s.e(47,15,3,3,'L');s.e(52,15,3,3,'L')
    s.f(62,17,3,5,'K',1);s.p(63,18,'g')
    s.f(20,19,9,3,'W',1)
    s.f(66,11,2,10,'L');s.poly([(63,10),(71,10),(74,18),(60,18)],'Y',1)
    s.f(44,26,10,2,'R',1);s.f(48,28,2,7,'L')
    s.save('escritorio');return s
def pasillo():
    s=S();s.poly([(0,0),(96,0),(62,10),(34,10)],'D');s.poly([(0,36),(96,36),(62,26),(34,26)],'N')
    s.poly([(0,0),(34,10),(34,26),(0,36)],'C');s.poly([(96,0),(62,10),(62,26),(96,36)],'C')
    s.f(34,10,28,16,'K',1)
    s.poly([(4,8),(14,13),(14,28),(4,32)],'N',1);s.poly([(92,8),(82,13),(82,28),(92,32)],'N',1)
    s.poly([(20,12),(28,15),(28,23),(20,26)],'K',1);s.poly([(76,12),(68,15),(68,23),(76,26)],'K',1)
    s.f(10,3,4,3,'Y',1);s.f(82,3,4,3,'Y',1)
    s.save('pasillo');return s
def dormitorio():
    s=S();s.f(0,0,W,27,'D');s.f(0,27,W,9,'N')
    s.win(62,4,22,15);s.f(56,2,5,19,'G',1);s.f(85,2,5,19,'G',1)
    s.f(6,16,48,12,'N',1);s.f(3,12,4,18,'N',1);s.f(8,15,38,7,'b',1);s.f(8,15,38,2,'W');s.f(10,12,10,4,'W',1);s.f(22,12,10,4,'W',1)
    s.f(58,22,9,9,'N',1);s.f(60,17,4,5,'Y',1)
    s.f(14,31,34,3,'R',1);s.save('dormitorio');return s
def garage():
    s=S();s.f(0,0,W,26,'D');s.f(0,26,W,10,'L')
    s.f(54,3,38,22,'L',1)
    for y in range(6,24,4): s.f(54,y,38,1,'D')
    s.f(58,7,30,2,'K');s.sn=[[58,7,30,2]]
    s.poly([(3,24),(7,17),(20,14),(32,14),(40,19),(50,21),(50,28),(3,28)],'R',1);s.poly([(9,18),(19,15),(30,15),(37,19),(9,19)],'c',1)
    s.e(8,24,9,9,'K');s.e(10,26,5,5,'L');s.e(36,24,9,9,'K');s.e(38,26,5,5,'L');s.f(48,22,3,3,'Y')
    s.f(0,5,14,2,'N',1);s.f(0,13,14,2,'N',1);s.f(2,1,3,4,'Y');s.f(7,2,4,3,'g');s.f(2,9,4,4,'R');s.f(8,10,5,3,'L')
    s.save('garage');return s
def patio():
    s=S();s.sky(0,0,W,24);s.f(0,18,W,8,'D')
    for x in range(0,W,5): s.f(x,18,1,8,'K')
    s.house(60,8,30,18,'C');s.tree(14,20);s.tree(44,21);s.snow(27)
    s.l(72,24,92,24,'L');s.f(76,24,3,4,'Y');s.f(82,24,3,4,'R')
    s.beam(22,3,22);s.drone(22,2);s.sn=[[0,0,W,30]];s.save('patio');return s
def terraza():
    s=S();s.sky(0,0,W,26)
    for i,x in enumerate(range(0,W,8)):
        h=8+((i*5)%4)*4;s.f(x,26-h,7,h,'D' if i%2 else 'K',1)
        for wy in range(26-h+2,25,3):
            if (i+wy)%3==0: s.p(x+2,wy,'Y')
    s.snow(29);s.f(0,30,W,6,'D',1)
    s.f(66,12,10,12,'L',1);s.poly([(65,12),(77,12),(71,8)],'D',1);s.f(68,24,1,5,'D');s.f(73,24,1,5,'D')
    s.f(24,4,1,25,'L',1);s.l(17,10,32,10,'L');s.l(19,14,30,14,'L');s.l(20,18,29,18,'L');s.p(24,3,'r')
    s.l(24,6,8,28,'D');s.l(24,6,40,28,'D')
    s.beam(80,6,23);s.drone(80,5);s.sn=[[0,0,W,30]];s.save('terraza');return s
def raul():
    s=S();s.f(0,0,W,28,'M');s.f(0,28,W,8,'N')
    for x in range(0,W,6): s.f(x,0,1,28,'m')
    s.win(7,5,14,12);s.f(3,3,4,16,'Y',1);s.f(22,3,4,16,'Y',1)
    s.f(36,22,30,3,'N',1);s.f(39,25,3,11,'N');s.f(60,25,3,11,'N')
    s.f(50,16,2,6,'W',1);s.p(50,14,'Y');s.p(51,13,'r')
    s.f(70,11,20,14,'N',1);s.e(73,13,9,9,'Y',1);s.f(84,13,4,1,'W');s.f(84,16,4,1,'W');s.f(84,19,4,1,'W')
    s.f(30,26,9,9,'R',1);s.f(44,5,11,8,'Y',1);s.f(46,7,7,4,'c')
    s.save('raul');return s
def vereda():
    s=S();s.sky(0,0,W,22);s.house(4,8,32,18,'C');s.house(62,6,32,20,'L')
    s.f(0,26,W,2,'D');s.snow(28);s.f(0,32,W,4,'D',1)
    for x in range(2,W,10): s.f(x,34,5,1,'Y')
    s.tree(47,27)
    s.poly([(50,29),(53,26),(62,25),(68,26),(72,29)],'W',1);s.f(49,29,24,3,'c',1);s.e(52,30,4,4,'K');s.e(66,30,4,4,'K')
    s.f(35,12,1,16,'L',1);s.f(33,11,5,2,'L',1)
    s.beam(20,2,24);s.drone(20,1);s.sn=[[0,0,W,32]];s.save('vereda');return s
def rivadavia():
    s=S();s.sky(0,0,W,20)
    for x,h,c in [(0,22,'C'),(17,16,'L'),(76,17,'L'),(88,22,'C')]:
        w=17 if x<20 else 10 if x==88 else 14
        s.f(x,22-h,w,h,c,1)
        for wy in range(22-h+2,20,4):
            for wx in range(x+2,x+w-2,5): s.f(wx,wy,3,2,'K')
    s.f(0,22,W,14,'D');s.poly([(0,36),(30,22),(66,22),(96,36)],'K');
    for k in range(5): s.f(47,23+k*3,2,1,'Y')
    s.f(0,32,W,4,'W');s.f(35,17,1,12,'L');s.f(65,19,1,10,'L')
    s.beam(50,3,19);s.drone(50,2);s.sn=[[0,0,W,32]];s.save('rivadavia');return s
def plaza():
    s=S();s.sky(0,0,W,20);s.f(0,18,W,3,'D')
    s.tree(13,19);s.tree(75,19);s.tree(89,20);s.snow(22)
    s.f(44,11,8,12,'L',1);s.f(43,21,10,2,'D',1);s.f(46,8,4,4,'D',1);s.e(47,5,2,3,'D')
    s.f(20,26,12,2,'N',1);s.f(20,29,1,3,'N');s.f(31,29,1,3,'N');s.f(20,24,12,1,'N')
    s.f(62,27,12,2,'N',1);s.f(62,30,1,3,'N');s.f(73,30,1,3,'N')
    s.beam(66,3,22);s.drone(66,2);s.sn=[[0,0,W,30]];s.save('plaza');return s
def escuela():
    s=S();s.sky(0,0,W,16);s.f(10,7,76,21,'Y',1);s.f(10,7,76,2,'N')
    for x in range(15,82,9): s.f(x,12,4,6,'K',1)
    s.poly([(38,7),(58,7),(48,2)],'L',1);s.f(35,9,26,3,'D',1)
    s.f(44,19,8,9,'N',1);s.p(50,24,'Y')
    s.f(0,28,W,2,'D')
    for x in range(0,W,3): s.f(x,25,1,5,'D')
    s.snow(30);s.e(48,26,3,3,'R');s.p(48,26,'Y')
    s.sn=[[0,0,W,30]];s.save('escuela');return s
names=['living','cocina','escritorio','pasillo','dormitorio','garage','patio','terraza','raul','vereda','rivadavia','plaza','escuela']
sc={}
for n in names: sc[n]=globals()[n]().sn
json.dump(sc,open('snowrects_ega.json','w'))
sheet=Image.new('RGB',(W*3*3+16,H*5*3+32),'#222')
for i,n in enumerate(names):
    im=Image.open(n+'.png').resize((W*3,H*3),Image.NEAREST);sheet.paste(im,((i%3)*(W*3+8),(i//3)*(H*3+8)))
sheet.save('sheet_ega.png');print(sheet.size)
