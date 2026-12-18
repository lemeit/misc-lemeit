import cv2,numpy as np,json,base64,io
from PIL import Image
d=json.load(open('photos.json'))
keys=['fest_noche','aereo_noche','feria','aereo_dia','plaza1','estacion1','hospital','industrial','lab2']
def dec(u):
    raw=base64.b64decode(u.split(',')[1]);return cv2.cvtColor(np.array(Image.open(io.BytesIO(raw)).convert('RGB')),cv2.COLOR_RGB2BGR)
def toon(img,K=9,eth=7):
    h,w=img.shape[:2];s=1000/max(h,w)
    if s!=1:img=cv2.resize(img,(int(w*s),int(h*s)),interpolation=cv2.INTER_CUBIC if s>1 else cv2.INTER_AREA)
    c=img.copy()
    for _ in range(4):c=cv2.bilateralFilter(c,9,55,9)
    c=cv2.edgePreservingFilter(c,flags=1,sigma_s=40,sigma_r=0.35)
    lab=cv2.cvtColor(c,cv2.COLOR_BGR2LAB);Z=lab.reshape(-1,3).astype(np.float32)
    sub=Z[::7]
    _,_,cen=cv2.kmeans(sub,K,None,(cv2.TERM_CRITERIA_EPS+cv2.TERM_CRITERIA_MAX_ITER,20,1.0),2,cv2.KMEANS_PP_CENTERS)
    dist=((Z[:,None,:]-cen[None,:,:])**2).sum(2);idx=dist.argmin(1)
    q=cen[idx].reshape(lab.shape).astype(np.uint8);q=cv2.cvtColor(q,cv2.COLOR_LAB2BGR)
    q=cv2.addWeighted(q,.78,c,.22,0)
    g=cv2.medianBlur(cv2.cvtColor(img,cv2.COLOR_BGR2GRAY),5)
    e=cv2.adaptiveThreshold(g,255,cv2.ADAPTIVE_THRESH_MEAN_C,cv2.THRESH_BINARY,11,eth)
    e=cv2.erode(e,np.ones((2,2),np.uint8))
    out=cv2.bitwise_and(q,q,mask=e)
    out=cv2.addWeighted(out,.92,np.full_like(out,18),.08,0)
    hsv=cv2.cvtColor(out,cv2.COLOR_BGR2HSV).astype(np.float32);hsv[...,1]=np.clip(hsv[...,1]*1.25,0,255);hsv[...,2]=np.clip(hsv[...,2]*1.04,0,255)
    return cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2BGR)
tot=0
for k in keys:
    src=dec(d[k]);o=toon(src,K=10 if k=='lab2' else 9,eth=9 if k=='lab2' else 7)
    o=cv2.addWeighted(o,.45,cv2.resize(src,(o.shape[1],o.shape[0]),interpolation=cv2.INTER_AREA),.55,0)
    b=io.BytesIO();Image.fromarray(cv2.cvtColor(o,cv2.COLOR_BGR2RGB)).save(b,'JPEG',quality=72,optimize=True,progressive=True)
    d['s_'+k]='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode();tot+=len(d['s_'+k])
    Image.fromarray(cv2.cvtColor(o,cv2.COLOR_BGR2RGB)).save('/tmp/toon_%s.png'%k)
json.dump(d,open('photos.json','w'));print(tot)
ims=[Image.open('/tmp/toon_%s.png'%k).resize((330,248)) for k in ['lab2','aereo_noche','plaza1','hospital','fest_noche','industrial']]
W=Image.new('RGB',(330*3,248*2))
for i,im in enumerate(ims):W.paste(im,((i%3)*330,(i//3)*248))
W.save('/tmp/toons.png')
