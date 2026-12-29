# 火球大追擊 logo 去背。python3 -I cut.py 原圖 輸出.webp [標記圖]
import sys,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as N
A=np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)
w=(A.min(2)>=243)&(A.max(2)-A.min(2)<=7)
l,n=N.label(w);edge=set(l[0])|set(l[-1])|set(l[:,0])|set(l[:,-1]);edge.discard(0);bg=np.isin(l,list(edge))
s=N.sum(w,l,range(1,n+1));ob=N.find_objects(l);keep=[]
for i in range(n):
    if i+1 in edge or s[i]<150:continue
    y,x=ob[i];keep.append((i+1,int(s[i]),x.start,y.start,x.stop,y.stop))
print(keep)
DROP=[int(v) for v in sys.argv[4].split(',')] if len(sys.argv)>4 and sys.argv[4] else []
bg|=np.isin(l,DROP)
fg=~bg;q,m=N.label(fg,np.ones((3,3)));z=N.sum(fg,q,range(1,m+1));fg=np.isin(q,[i+1 for i,v in enumerate(z) if v>=60])
d=N.distance_transform_edt(fg);wh=A.min(2)
al=np.where(fg,255,0).astype(float);e=fg&(d<=2.5)&(wh>200);al[e]=np.clip((255-wh[e])/55*255,0,255)
o=np.dstack([A,al]).astype('uint8');im=Image.fromarray(o);im=im.crop(im.getchannel('A').getbbox());print(im.size)
im.thumbnail((720,720),Image.LANCZOS);im.save(sys.argv[2],quality=88,method=6)
if len(sys.argv)>3 and sys.argv[3]:
    p=Image.new('RGBA',im.size,(40,190,90,255));p.alpha_composite(im);p=p.resize((im.width*2,im.height*2));p.convert('RGB').save(sys.argv[3])
# 用法：python3 -I cut.py original.png logo-fire.webp "" 255（255 是火焰下面那塊白色）
