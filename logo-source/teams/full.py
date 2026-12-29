# 把隊徽加上隊名，寫進遊戲的 teams/。先跑 node r.js，再跑 python3 full.py [隊伍代號…]，不寫代號就是全部
from px import *
def snap(l,cols):
    # antialiased text -> flat palette
    a=l[...,3]>=128;o=np.zeros_like(l);p=np.array([hexc(c) for c in cols]);d=((l[...,None,:3].astype(int)-p)**2).sum(-1).argmin(-1)
    o[a,:3]=p[d][a];o[a,3]=255;return o
def full(k,m):
    H,Wd=212,272;c=np.zeros((H,Wd,4),np.uint8);e=emblem(k,8);x=(Wd-e.shape[1])//2;c[:e.shape[0],x:x+e.shape[1]]=e
    w=np.array(Image.open(f'out/{k}_word.png').resize((256,64),Image.BOX));ac=m[3];dk='#%02x%02x%02x'%tuple(int(v*.82) for v in hexc(ac))
    w=snap(w,['#ffffff','#d5d9ea',ac,dk]);L=np.zeros_like(c);y0=118;L[y0:y0+64,8:264]=w
    t=L[...,3]>0
    ex=t.copy()
    for i in range(1,5):ex|=np.roll(np.roll(t,i,0),i//2,1)      # extrude
    # swoosh
    from PIL import ImageDraw
    im=Image.new('L',(Wd*4,H*4));ImageDraw.Draw(im).polygon([(4*a,4*b) for a,b in[(40,188),(120,180),(232,171),(260,162),(238,180),(150,187),(92,198),(108,189)]],fill=255)
    sw=np.array(im.resize((Wd,H),Image.BOX))>127
    k1=dil(ex,2.2);plate=dil(k1,3)|dil(sw,3.2);plate=~dil(~dil(plate,5),5);blk=dil(plate,1.8)
    c[blk]=K+(255,);c[plate]=hexc(m[1])+(255,)
    low=plate&(np.arange(H)[:,None]>166-0.06*np.arange(Wd)[None]);c[low]=hexc(m[2])+(255,)
    c[dil(sw,1.3)]=K+(255,);c[sw]=hexc(ac)+(255,)
    c[k1]=K+(255,);over(c,L);return c

if __name__=='__main__':
    import os,sys
    # 隊徽直接寫進遊戲的 teams/，總覽圖和 teams.json 留在 out/
    from PIL import ImageDraw,ImageFont
    M=json.load(open('out/meta.json'));D='../../teams/'
    F=lambda z:ImageFont.truetype('fonts/package/900Black/NotoSansTC_900Black.ttf',z)
    ONLY=sys.argv[1:] or list(M);big={};em={}
    try:js=json.load(open('out/teams.json'))
    except FileNotFoundError:js={}
    for k in M:
        e=Image.fromarray(crop(rim(emblem(k),'#ffffff')));n=e.width
        t=Image.new('RGBA',(136,136));assert n<=136,n;t.paste(e,((136-n)//2,)*2);em[k]=t.resize((544,544),0)
        f=Image.fromarray(crop(rim(full(k,M[k]),'#ffffff'),False));big[k]=f
        if k in ONLY:
            em[k].save(D+k+'.png');f.resize((f.width*4,f.height*4),0).save(D+k+'-name.png')
            js[k]=dict(name=M[k][0],color=M[k][1],dark=M[k][2],accent=M[k][3])
    json.dump(js,open('out/teams.json','w'),ensure_ascii=False,indent=1)
    W,CH=2000,520;N=['bangka']+[k for k in M if k!='bangka'];y0=150+CH*4
    S=Image.new('RGB',(W,y0+330),'#f4eedd');d=ImageDraw.Draw(S)
    d.rectangle((0,0,W,130),fill='#141a30');d.text((W//2,62),'野球大追擊　賽季 12 隊隊徽',font=F(64),fill='#ffd35a',anchor='mm')
    for i,k in enumerate(N):
        x,y=i%3*660+20,150+i//3*CH;d.rounded_rectangle((x,y,x+640,y+500),24,fill='#fffaf0' if (i%2)==0 else '#26304f')
        b=big[k];z=min(460/b.height,600/b.width);b=b.resize((b.width*4,b.height*4),0).resize((round(b.width*z),round(b.height*z)),1);S.paste(b,(x+320-b.width//2,y+250-b.height//2),b)
    d.rounded_rectangle((20,y0,W-20,y0+310),24,fill='#141a30');d.text((W//2,y0+42),'戰績表大小',font=F(34),fill='#ffd35a',anchor='mm')
    for i,k in enumerate(N):
        a,b=60+i%4*480,y0+84+i//4*70;t=em[k].resize((60,60),1);S.paste(t,(a,b),t);d.text((a+74,b+30),M[k][0],font=F(32),fill='#fff',anchor='lm')
    S.save('out/all-teams.png')
