import numpy as np,glob,json
from PIL import Image
G=128;K=(20,15,26)
def mode(a):  # 8x8 block majority colour
    a=a.astype(np.uint32);v=(a[...,0]<<24)|(a[...,1]<<16)|(a[...,2]<<8)|a[...,3]
    v[a[...,3]<128]=0
    h,w=v.shape;s=np.sort(v.reshape(h//8,8,w//8,8).transpose(0,2,1,3).reshape(h//8,w//8,64),-1)
    best=np.zeros(s.shape[:2],int);out=s[...,0].copy();run=np.ones(s.shape[:2],int)
    for i in range(1,64):
        run=np.where(s[...,i]==s[...,i-1],run+1,1);m=run>best;best=np.where(m,run,best);out=np.where(m,s[...,i],out)
    return np.stack([(out>>24)&255,(out>>16)&255,(out>>8)&255,out&255],-1).astype(np.uint8)
def dil(m,r):
    o=m.copy();R=int(np.ceil(r))
    p=np.pad(m,R)
    for y in range(-R,R+1):
        for x in range(-R,R+1):
            if x*x+y*y<=r*r+.5:o|=p[R+y:R+y+m.shape[0],R+x:R+x+m.shape[1]]
    return o
def hexc(h):return tuple(int(h[i:i+2],16) for i in(1,3,5))
def over(c,l):
    m=l[...,3]>0;c[m]=l[m]
def emblem(k,pad=8):
    fs=sorted(glob.glob(f'out/{k}_[0-9].png'));c=np.zeros((G+2*pad,)*2+(4,),np.uint8)
    for f in fs:
        l=np.pad(mode(np.array(Image.open(f))),((pad,pad),(pad,pad),(0,0)));l[...,3]=np.where(l[...,3]>0,255,0)
        d=dil(l[...,3]>0,1.4);c[d]=K+(255,);over(c,l)
    return c
def rim(c,col,r=2,ink=0):
    a=c[...,3]>0;o=c.copy();d=dil(a,r);d2=dil(d,ink) if ink else d
    o[d2&~a]=K+(255,);o[d&~a]=hexc(col)+(255,);return o
def crop(c,sq=True):
    ys,xs=np.where(c[...,3]>0);c=c[ys.min():ys.max()+1,xs.min():xs.max()+1]
    if sq:
        n=max(c.shape[:2]);o=np.zeros((n,n,4),np.uint8);y=(n-c.shape[0])//2;x=(n-c.shape[1])//2;o[y:y+c.shape[0],x:x+c.shape[1]]=c;c=o
    return c
if __name__=='__main__':
    M=json.load(open('out/meta.json'));S=Image.new('RGB',(4*420,3*440+90),'#f2efe8')
    for i,k in enumerate(M):
        im=Image.fromarray(crop(rim(emblem(k),'#ffffff')));im.save(f'out/e_{k}.png')
        x,y=i%4*420+10,i//4*440+10;b=im.resize((im.width*3,)*2,0).resize((400,400),0);S.paste(b,(x,y),b)
        for j,(z,bg) in enumerate([(32,None),(48,None)]):
            t=im.resize((z,z),3);S.paste(t,(i*145+10+j*50,1340),t)
    S.save('out/sheet.png')
