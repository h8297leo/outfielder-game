# 用野球大追擊總 logo 重排成方形主畫面圖示。python3 make.py logo-main.webp 輸出資料夾
import sys,math,numpy as np
from PIL import Image
from scipy import ndimage as N
src,out=sys.argv[1:3]
A=np.array(Image.open(src).convert('RGBA'));R,G,B,AL=[A[...,i].astype(int) for i in range(4)]
def keep(m,lo):
    l,n=N.label(m,np.ones((3,3)));s=N.sum(m,l,range(1,n+1));return np.isin(l,[i+1 for i,v in enumerate(s) if v>=lo])
def cut(m,rgb=A):
    y,x=np.where(m);b=(x.min(),y.min(),x.max()+1,y.max()+1);o=rgb.copy();o[...,3]=m*255;return Image.fromarray(o).crop(b)
# 字：紅字和米色字都比底板亮
def word(x0,x1,red):
    m=np.zeros(R.shape,bool);y0,y1=200,365
    p=(R>172)&(G<150)&(B<150)&(R-G>95) if red else (R>150)&(G>120)&(B>80)
    m[y0:y1,x0:x1]=p[y0:y1,x0:x1];m=keep(m,90);return m
W1=word(402,706,True);W2=word(694,1122,False)
# 米色字：去掉外框金邊（貼著上下邊的長條）和星星
def drop(m,f):
    l,n=N.label(m,np.ones((3,3)))
    for i,s in enumerate(N.find_objects(l)):
        if f(s[0].start,s[0].stop,s[1].start,s[1].stop):m[l==i+1]=False
    return m
W1=drop(W1,lambda a,b,c,d:b<222 or a>345);W2=drop(W2,lambda a,b,c,d:a<205 or a>325 or b<214)
# 打者：從外面淹進來，被黑色外框擋住的就是打者
sub=np.s_[0:204,575:895];dark=(R+G+B<120)&(AL>200);d=N.binary_closing(dark[sub],iterations=1)
free=~d;l,n=N.label(free);edge=set(l[0])|set(l[:,0])|set(l[:,-1])|set(l[150:,:12].ravel());edge.discard(0)
body=~np.isin(l,list(edge));body=N.binary_opening(body,np.ones((3,3)));l,n=N.label(body);s=N.sum(body,l,range(1,n+1));body=l==1+int(np.argmax(s))
M=np.zeros(R.shape,bool);M[sub]=body
S=1024
def bg():
    n=128;y,x=np.mgrid[0:n,0:n]+.5;a=np.arctan2(y-62,x-64);r=np.hypot(x-64,y-62)/90;ray=(np.floor((a+math.pi)/(2*math.pi)*28)%2)
    t=np.clip(r,0,1)[...,None];c=np.array([255,214,84])*(1-t)+np.array([238,92,36])*t;c=c+ray[...,None]*np.array([0,24,10])*1.0-(1-ray[...,None])*np.array([4,14,10]);c=np.round(c/6)*6
    return Image.fromarray(np.clip(c,0,255).astype('uint8')).resize((S,S),0).convert('RGBA')
def ring(im,r,col):
    a=np.array(im);p=r+2;a=np.pad(a,((p,p),(p,p),(0,0)));d=N.distance_transform_edt(a[...,3]<128);o=np.zeros_like(a);o[d<=r]=(*col,255);o=Image.fromarray(o);o.alpha_composite(Image.fromarray(a));return o
def scale(im,k):
    im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS);a=np.array(im);a[...,3]=(a[...,3]>127)*255;return Image.fromarray(a)
def make(k=1.0,pad=0):
    I=bg();L=Image.new('RGBA',(S,S))
    b=ring(scale(cut(M),2.95),7,(255,244,214));L.alpha_composite(b,((S-b.width)//2-26,14))
    w1=scale(cut(W1),2.18);w2=scale(cut(W2),2.12);T=Image.new('RGBA',(S,S));T.alpha_composite(w1,((S-w1.width)//2,498));T.alpha_composite(w2,((S-w2.width)//2,722))
    a=np.array(T);d=N.distance_transform_edt(a[...,3]<128)
    o=np.zeros_like(a);o[d<=33]=(255,196,58,255);o[d<=25]=(24,8,8,255);o[(d<=15)&(a[...,3]<128)]=(112,14,14,255);o[(d<=7)&(a[...,3]<128)]=(24,8,8,255)
    o=Image.fromarray(o);o.alpha_composite(T);L.alpha_composite(o)
    if k!=1:q=L.resize((round(S*k),)*2,Image.LANCZOS);L=Image.new('RGBA',(S,S));L.alpha_composite(q,((S-q.width)//2,)*2)
    I.alpha_composite(L);return I.convert('RGB')
if __name__=='__main__':
    I=make();I.save(out+'/icon-1024.png');I.resize((512,512),Image.LANCZOS).save(out+'/icon-512.png');I.resize((192,192),Image.LANCZOS).save(out+'/icon-192.png');I.resize((180,180),Image.LANCZOS).save(out+'/apple-touch-icon.png');make(.78).resize((512,512),Image.LANCZOS).save(out+'/icon-maskable-512.png')
