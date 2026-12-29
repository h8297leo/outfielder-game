# 主畫面圖示：野球大追擊總 logo 裁成正方形，標題完整保留，上下用純色填滿。python3 crop.py logo-main.webp 輸出資料夾
import sys
from PIL import Image,ImageDraw
import numpy as np
from scipy import ndimage as N
import make as K
A=Image.open(sys.argv[1]).convert('RGBA');BLUE=(88,185,236,255);S=1024
def fit(im,w):return im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
def plain(x0=378,x1=1146,w=S):
    I=Image.new('RGBA',(S,S),BLUE);c=fit(A.crop((x0,0,x1,415)),w);I.alpha_composite(c,((S-w)//2,(S-c.height)//2));return I
def bigger(x0=378,x1=1146,w=S,k=2.98,low=70):
    # 同一張 logo 的背景和標題，打者放大站在標題後面
    I=Image.new('RGBA',(S,S),BLUE)
    # 先把原本的小打者擦掉，用旁邊的背景補
    a=np.array(A);h=N.binary_dilation(K.M,iterations=4);h[205:]=False;q=h|(a[...,3]<200);q[205:]=True
    i=N.distance_transform_edt(q,sampling=(6,1),return_distances=False,return_indices=True);f=a[i[0],i[1]];h[:58]=False;a[h]=f[h];a[:58][N.binary_dilation(K.M,iterations=4)[:58]]=0
    c=fit(Image.fromarray(a).crop((x0,0,x1,415)),w);top=S-c.height-low;I.alpha_composite(c,((S-w)//2,top))
    b=K.scale(K.cut(K.M),k);y=round(top+212*w/(x1-x0))-b.height+34;I.alpha_composite(b,((S-b.width)//2-20,max(16,y)))
    t=fit(A.crop((x0,196,x1,415)),w);a=np.array(A.crop((x0,196,x1,415)));p=(a[...,:3].astype(int));gold=(p[...,0]>200)&(p[...,1]>120)&(p[...,2]<110)&(a[...,3]>0)
    # 標題底板最上面的金邊以下才蓋在打者前面
    m=np.zeros(gold.shape,bool)
    t=[(lambda q:q.max()-3 if len(q) else 99)(np.where(gold[:30,x])[0]) for x in range(gold.shape[1])]
    t=N.median_filter(np.minimum(N.minimum_filter1d(t,5),16),size=9)
    for x,v in enumerate(t):m[max(0,v-3):,x]=True
    a[...,3]=np.where(m,a[...,3],0);I.alpha_composite(fit(Image.fromarray(a),w),((S-w)//2,round(top+196*w/(x1-x0))));return I
if __name__=='__main__':
    o=sys.argv[2];I=bigger().convert('RGB');I.save(o+'/icon-1024.png')
    for n,z in[('icon-512',512),('icon-192',192),('apple-touch-icon',180)]:I.resize((z,z),Image.LANCZOS).save(o+f'/{n}.png')
    # Android 會裁成圓形，縮小一點，標題才不會被切到
    bigger(270,1254,k=2.35,low=215).convert('RGB').resize((512,512),Image.LANCZOS).save(o+'/icon-maskable-512.png')
