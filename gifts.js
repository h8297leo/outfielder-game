/* 家門口的其他獎品，跟 bikes.js 一樣從獎盃數出來，不另外存。由 home3d.js 建立。
   年度 MVP 送牛、總決賽 MVP 送挖土機、總冠軍送戒指，連霸那年休賽季隊友開遊覽車來遊行。
   牛、挖土機、遊行都在門前右邊同一塊空地，一次只出現一組，輪流換，才不會擋住人、房子和車庫。
   座標跟 home3d.js 一樣，單位公尺 */
window.makeGifts=function({K,X,S,sign,busP,rod}){
const{T,bake,at,sph,flat,cl,sfx,noise}=X,{INK}=K,GOLD='#ffcf3a';
/* ==================== 可以調整的數值 ==================== */
const TURN=20,WAIT=10,SLIDE=1.6,// 每一組待幾秒、剛點過就多留幾秒、進場和退場幾秒
 COWS=6,COW=.74,PILE=4,FALL=.4,LOOSE=[11,16],// 最多畫幾頭牛、牛多大、幾頭起疊羅漢、點一下垮掉的機會、垮掉後散步幾秒
 BOX=[1.25,1.7],// 牛散步的範圍，從空地中間往左右、往前後幾公尺
 STACK=5,STEP=.25,// 煙囪上最多疊幾枚戒指、每枚多高
 DIGS=3,DIG=.82,SCOOP=1.9,FILL=1.5,SOAK=8,WALK=1.3,// 最多畫幾台挖土機、多大、挖一下幾秒、填一個洞幾秒、泡溫泉幾秒、走過去幾秒
 HULA=4.5,BUS=.6,BUSV=2.1,BUSES=3;// 搖呼拉圈幾秒、遊覽車多大、一秒幾公尺、最多幾台
const R=(a,b)=>a+Math.random()*(b-a),G=(p=S)=>{const g=new T.Group();p.add(g);return g},box=(w,h,d,x,y,z)=>at(new T.BoxGeometry(w,h,d),x,y,z),ease=u=>u*u*(3-2*u),
 blob=(r,p)=>{const m=new T.Mesh(new T.CircleGeometry(r,18).rotateX(-Math.PI/2),flat({color:'#1d3a2a',transparent:true,opacity:.28,depthWrite:false}));m.position.y=.02;p.add(m);return m},
 board=(p,txt,x,y,z,k=.68)=>{const g=G(p);g.scale.setScalar(k);bake([[at(new T.CylinderGeometry(.06,.06,1.1,10),0,.5,0),'#b0602f'],[box(1.5,.7,.1,0,1.3,0),'#fffdf2']],.06,g,1);const m=sign(1.4,.6,(c,W,H)=>{c.font=`900 ${txt.length>5?66:80}px Huninn,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#17324a';c.fillText(txt,W/2,H/2+4)});m.position.set(0,1.3,.08);g.add(m);g.position.set(x,y,z);return g},
 clear=g=>{g?.traverse(m=>{m.geometry?.dispose();if(m.userData.own){m.material.map.dispose();m.material.dispose()}});g?.removeFromParent()};
let t=0,dt=0,last=0,O={},font=-1,poked=-99;
const moo=()=>{noise(165,9,4,.1,.75);noise(330,10,2,.1,.6)},ding=v=>{noise(3100,45,v,.001,.3);noise(4650,45,v*.6,.001,.25)};

/* ==================== 冠軍戒指 ==================== */
// 平放的戒指，寶石朝前。band 是游泳圈的紅白條紋
const ringP=band=>{const r=.78,P=[[new T.TorusGeometry(r,.1,8,26).rotateX(Math.PI/2),GOLD],[box(.66,.42,.16,0,0,r+.06),'#ffe28a'],[box(.5,.28,.2,0,0,r+.08),'#2b5fb0'],[at(new T.OctahedronGeometry(.13).scale(1,1,.6),0,0,r+.2),'#ffffff'],...[-.2,.2].map(x=>[at(sph(.05),x,0,r+.19),'#ff5a6e',1])];if(band)for(let i=0;i<5;i++)P.push([new T.TorusGeometry(r,.135,8,5,.5).rotateX(Math.PI/2).rotateY(-.45+i*1.1),i%2?'#ffffff':'#ff5a6e']);return P},
 ring=(p,s=1,band)=>{const g=bake(ringP(band),.055/s,p,1);g.scale.setScalar(s);return g};
const hoop=ring(S),swim=ring(S,1,1),post=G(),col=ring(S,.44),pile=[];let roofN=-1,roofG=null,hoopT=-1,wob=-9,dingT=0;
bake([[at(new T.CylinderGeometry(.07,.07,1.2,10),0,.6,0),'#b0602f'],[box(.5,.34,.72,0,1.32,0),'#e8402f'],[at(new T.CylinderGeometry(.25,.25,.72,14,1,false,-Math.PI/2,Math.PI).rotateX(-Math.PI/2),0,1.49,0),'#e8402f'],[box(.05,.34,.05,.29,1.55,.1),'#ffd23e'],[box(.24,.05,.04,0,1.4,.37),INK,1]],.05,post,1);{const g=ring(post,.66);g.position.y=.86;g.rotation.set(.28,.3,.2)}post.position.set(-2.75,.03,8.1);post.rotation.y=.35;
const stackN=n=>Math.min(STACK,(n>2?1:0)+Math.max(0,n-4));
/* 屋頂重蓋時叫一次：把戒指套上去。par 是屋頂那一組，a 是套在哪裡 */
function roof(par,a,n){pile.length=0;roofG=null;const k=stackN(n);if(!k)return;roofG=G(par);roofG.position.set(...a);for(let i=0;i<k;i++){const g=ring(roofG);g.position.set(i%2?.05:-.05,i*STEP,0);g.rotation.y=[.1,-.35,.3,-.15,.4][i];pile.push(g)}if(n>8)board(roofG,`共 ${n} 枚`,0,k*STEP-.45,0,1)}
function rings(c,show){const n=O.ring||0,bob=Math.sin(t*1.6);hoop.visible=n>0&&show;post.visible=n>1&&!c.dog;col.visible=n>1&&c.dog;swim.visible=n>3;
 swim.position.set(c.pool?-3.1:-3.4,c.pool?.33+bob*.03:.14,c.pool?5.4:5.6);swim.rotation.set(c.pool?bob*.05:-.02,c.pool?t*.12:.4,c.pool?Math.cos(t*1.3)*.05:0);
 // 呼拉圈：平常靠在門邊，點了就飛到自己腰上轉
 const u=hoopT<0?-1:t-hoopT;if(u>HULA+1.6)hoopT=-1;const v=u<0?0:u<.8?ease(u/.8):u<HULA+.8?1:ease(cl(1-(u-HULA-.8)/.8,0,1)),a=u*9,w=v>=1?.16:0,[mx,mz]=c.me;
 hoop.position.set(.2+(mx+Math.cos(a)*w-.2)*v,.9+(1.12-.9)*v+Math.sin(v*Math.PI)*1.6,.55+(mz+Math.sin(a)*w-.55)*v);hoop.rotation.set(-(Math.PI/2+.18)*(1-v)+Math.sin(a)*w*.8,v>=1?-a*.7:0,Math.cos(a)*w*.8);
 const d=(t-wob)<1.3?(1.3-(t-wob)):0;pile.forEach((g,i)=>{g.rotation.z=Math.sin(t*17+i)*.1*d;g.position.x=(i%2?.05:-.05)+Math.sin(t*17)*.07*d*(i+1)/2})}
/* 狗脖子上的戒指，走路會叮叮噹噹 */
function collar(trunk,v,on){if(!col.visible||!on)return;if(col.parent!==trunk){trunk.add(col);col.position.set(0,.3,.63)}col.rotation.set(1.05+Math.sin(t*14)*.14*cl(v,0,1),0,Math.sin(t*11)*.1*cl(v,0,1));if(v>.6&&t>dingT){dingT=t+(v>3?.22:.42);ding(.12)}}

/* ==================== 空地：一次一組，輪流 ==================== */
const L={x:5,z:18,lane:18,ls:false,gs:1,E:6};let who='',next='',ph=0,pt=0;// who 現在是誰，ph 0 進場、1 待著、2 退場
const has=()=>[O.run>1&&'bus',O.cow&&'cow',O.dig&&'dig'].filter(Boolean);
const busy=()=>hoopT>=0||!!job;
function turn(){const H=has();if(!H.length){who='';return}if(!H.includes(who)){who=H[0]==='bus'?'bus':H[Math.random()*H.length|0];ph=0;pt=t;if(who==='bus')busT=t}
 if(who==='bus'){if(busT<0){if(t-pt>(H.length>1?0:7)){const K2=H.filter(x=>x!=='bus');if(K2.length)go(K2[turnN++%K2.length]);else busT=t}}return}
 if(ph===0&&t-pt>SLIDE){ph=1;pt=t}else if(ph===1&&H.length>1&&t-pt>TURN&&t-poked>WAIT&&!job&&!(who==='cow'&&loose>0&&t-pt<TURN*2)){ph=2;pt=t}else if(ph===2&&t-pt>SLIDE)go(H[(H.indexOf(who)+1)%H.length])}
let turnN=Math.random()*2|0;function go(k){who=k;ph=0;pt=t;if(k==='bus')busT=t}
// 離原位多遠：1 是完全在畫面外
const off=k=>who!==k?1:ph===0?1-ease(cl((t-pt)/SLIDE,0,1)):ph===2?ease(cl((t-pt)/SLIDE,0,1)):0;

/* ==================== 年度 MVP 的牛 ==================== */
const gCow=G(),herd=[];let tmpl=null,loose=0,cowTag=null,cowN=-1;
function cowM(){const W='#fffdf2',B='#39434f',P='#ffb3c4',g=new T.Group(),trunk=bake([[at(sph(.5).scale(.92,.86,1.42),0,.98,0),W],[at(sph(.3).scale(.7,1,1.15),.27,1.12,.22),B],[at(sph(.3).scale(.8,.9,1.3),-.24,1.1,-.32),B],[at(sph(.2).scale(1.1,.8,1),0,.56,-.3),P],[at(new T.TorusGeometry(.3,.06,8,18).rotateX(.5),0,1.13,.62),'#e8402f'],[at(sph(.13),0,.82,.84),GOLD]],.045,g,1);
 const hd=bake([[at(sph(.33).scale(1,1,1),0,.12,.22),W],[at(sph(.2).scale(.8,1,.7),.17,.2,.38),B],[at(sph(.24).scale(1.15,.75,.85),0,-.02,.5),P],...[-1,1].flatMap(s=>[[at(sph(.035),s*.1,0,.71),INK,1],[at(sph(.055),s*.14,.22,.52),s>0?W:INK,1],[at(sph(.14).scale(1.5,.6,.6),s*.42,.2,.12),s>0?B:W],[at(new T.ConeGeometry(.07,.24,8).rotateZ(-s*.5),s*.2,.48,.16),'#ffe28a']])],.045,g,1);hd.position.set(0,1.18,.66);hd.name='h';
 [[1,-1],[-1,1]].forEach((q,i)=>{const l=bake(q.flatMap((s,j)=>{const z=j?-.42:.42;return[[at(new T.CylinderGeometry(.12,.11,.5,10),s*.25,-.28,z),W],[at(new T.CylinderGeometry(.125,.14,.16,10),s*.25,-.56,z),B]]}),.045,g,1);l.position.y=.66;l.name='l'+i});
 const tl=bake([[rod([0,0,0],[0,-.5,-.12],.035),W],[at(sph(.09),0,-.54,-.13),B]],.04,g);tl.position.set(0,1.15,-.7);tl.name='t';void trunk;return g}
const slot=(i,n)=>{const a=i<3?0:i<5?1:2,w=a===0?[-1,0,1][i]:a===1?(Math.min(n,5)===4?0:i===3?-.5:.5):0;return[w*.98*COW,a*1.22*COW,-a*.04]};
const graze=c=>{for(let k=0;k<14;k++){c.g0=[R(-BOX[0],BOX[0]),R(-BOX[1],BOX[1])];if(herd.every(o=>o===c||Math.hypot(o.g0[0]-c.g0[0],o.g0[1]-c.g0[1])>1.25))break}c.wait=R(3,7)};
function mkCows(n){cowN=n;for(const c of herd)c.m.removeFromParent();herd.length=0;clear(cowTag);cowTag=null;tmpl||=cowM();for(let i=0;i<Math.min(n,COWS);i++){const m=tmpl.clone();m.scale.setScalar(COW);gCow.add(m);const c={m,hd:m.getObjectByName('h'),l:[m.getObjectByName('l0'),m.getObjectByName('l1')],tl:m.getObjectByName('t'),x:0,y:0,z:0,r:R(-.5,.5),vy:0,g0:[0,0],wait:0,run:0,eat:0,moo:-9,i,ph:R(0,6)};herd.push(c);graze(c);if(n<PILE)[c.x,c.z]=c.g0;else[c.x,c.y,c.z]=slot(i,n)}
 if(n>COWS)cowTag=board(gCow,`共 ${n} 頭`,.5,0,1.25);loose=0}
function cows(show){const n=O.cow||0;if(n!==cowN||font!==O.font&&n>COWS)mkCows(n);const o=off('cow');gCow.visible=show&&n>0&&o<1;if(!gCow.visible){if(who!=='cow')loose=0;return}gCow.position.set(L.x+o*L.E,.03,L.z);if(loose>0)loose-=dt;const up=n>=PILE&&loose<=0;
 let wait=0;herd.forEach((c,i)=>{const s=slot(i,n),p=up?[s[0],s[2]]:c.g0,dx=p[0]-c.x,dz=p[1]-c.z,d=Math.hypot(dx,dz),fast=c.run>0?3.4:up?1.7:.7;let v=0,fc=up?Math.sin(i*2.1)*.22:c.r;c.run-=dt;
  // 要上去的牛等下面的先站好
  const mine=up&&s[1]>0&&wait;if(d>.04&&c.y<.02+(up?s[1]:0)){v=Math.min(fast,d/Math.max(dt,.001));if(mine&&d<1.1)v=0;c.x+=dx/d*v*dt;c.z+=dz/d*v*dt;if(d>.15&&v)fc=Math.atan2(dx,dz)}else if(!up){c.run=0;if((c.wait-=dt)<0)graze(c)}
  const top=up&&!mine&&d<.3?s[1]:0;if(c.y<top-.01){c.vy=0;c.y=Math.min(top,c.y+dt*3.2);if(c.y===top)sfx('drop')}else if(c.y>top){c.vy-=dt*14;c.y+=c.vy*dt;if(c.y<=top){c.y=top;if(c.vy<-2)sfx('drop');c.vy=0}}if(up&&(d>.1||Math.abs(c.y-s[1])>.05))wait=1;
  if(o>0){v=2;fc=ph===2?Math.PI/2:-Math.PI/2}
  let a=fc-c.r;a=Math.atan2(Math.sin(a),Math.cos(a));c.r+=a*(1-Math.exp(-dt*6));c.ph+=dt*(3+v*4);const wk=cl(v,0,1),mo=cl(1-(t-c.moo)/1.1,0,1),eat=!up&&!v&&!mo&&c.wait<6.2?1:0;c.eat+=(eat-c.eat)*(1-Math.exp(-dt*4));
  c.m.position.set(c.x+(up?Math.sin(t*1.5)*.025*c.y:0),c.y+Math.abs(Math.sin(c.ph))*.05*wk,c.z);c.m.rotation.set(0,c.r,Math.sin(t*22)*.05*mo);c.l.forEach((l,j)=>l.rotation.x=Math.sin(c.ph+j*Math.PI)*.45*wk);
  c.hd.rotation.set(c.eat*(.95+Math.sin(t*7+i)*.09)-mo*.55,up?Math.sin(t*.8+i)*.3:0,0);c.hd.position.y=1.18-c.eat*.34;c.tl.rotation.set(-.15,0,Math.sin(t*3+i*2)*.5)})}
function pokeCow(){herd.forEach((c,i)=>c.moo=t+i*.12);moo();if(O.cow>=PILE&&loose<=0&&!herd.some(c=>c.y>0&&c.vy)&&Math.random()<FALL)topple()}
function topple(){loose=R(...LOOSE);for(const c of herd){graze(c);c.vy=1.5;c.run=2}sfx('bat')}
// 給狗用的：追哪一頭。狗靠近就跑開
const cowOn=()=>gCow.visible&&who==='cow'&&ph===1,prey=()=>{const c=herd[herd.length>1&&loose<=0&&O.cow>=PILE?0:chaseI%herd.length];return c&&[gCow.position.x+c.x,L.z+c.z]};let chaseI=0;
function scare(){if(O.cow>=PILE&&loose<=0){topple();return}const c=herd[chaseI%herd.length];if(!c||c.run>0)return;graze(c);c.run=3;c.moo=t;if(Math.random()<.4)moo()}

/* ==================== 總決賽 MVP 的挖土機 ==================== */
const gDig=G(),EX=[],holes=[];let digN='',job=null,rush=0,pond=null,steam=[],mound=null,odd=null,shovel=null;
// 每台停在洞旁邊的哪裡：[x, z]，車頭都朝著洞
const EXAT=[[1.3,-1.3],[-1.35,-1.3],[.02,-2.15]],HOLE=[[0,0],[-.62,-.55],[.55,.62]];
function exM(hat){const Y='#ffb81f',D='#39434f',g=new T.Group(),up=G(g),bm=G(up),st=G(bm),q={g,up,bm,st};
 bake([...[-1,1].flatMap(s=>[[box(.42,.46,1.5,s*.56,.27,0),D],...[-.75,.75].map(z=>[at(new T.CylinderGeometry(.23,.23,.42,14).rotateZ(Math.PI/2),s*.56,.27,z),D]),...[-.5,0,.5].map(z=>[at(new T.CylinderGeometry(.12,.12,.46,10).rotateZ(Math.PI/2),s*.56,.25,z),'#c3cdd6',1])]),[box(.8,.2,.9,0,.5,0),'#8d9aa5']],.05,g,1);
 up.position.y=.6;bake([[box(1.35,.55,1.25,0,.3,-.28),Y],[box(1.2,.42,.35,0,.3,-.98),D],[box(.66,.85,.78,-.34,.98,-.05),Y],[box(.52,.52,.84,-.34,1.05,-.05),'#8fd4f5',1],[box(.72,.52,.55,-.34,1.05,-.08),'#8fd4f5',1],[box(.78,.12,.9,-.34,1.44,-.05),D],[at(new T.CylinderGeometry(.06,.06,.4,8),.45,.75,-.6),D],[box(.1,.3,.5,.68,.34,-.3),'#e8402f']],.05,up,1);
 bm.position.set(.3,.5,.3);bake([[rod([0,-.1,0],[0,.95,.5],.15),Y],[rod([0,.95,.5],[0,1,1.05],.13),Y],[rod([.02,.05,.3],[.02,.75,.62],.06),'#dfe7ec']],.05,bm,1);
 st.position.set(0,1,1.05);bake([[rod([0,.12,-.08],[0,-.85,.3],.11),Y],[box(.55,.1,.42,0,-.9,.28),D],[box(.55,.42,.1,0,-1.08,.48),D],[box(.08,.36,.4,-.26,-1.06,.28),D],[box(.08,.36,.4,.26,-1.06,.28),D]],.05,st,1);
 q.soil=bake([[at(sph(.24).scale(1,.7,.8),0,-1.02,.26),'#8a5a33']],.04,st);q.soil.visible=false;
 if(hat){const h=ring(up,.72);h.position.set(-.34,1.62,-.05);h.rotation.set(.1,0,-.16)}blob(1.25,g);return q}
// 一下挖土：u 從 0 到 1，放下去、勾起來、轉到旁邊倒掉
function scoop(q,u,yaw,side=1){const k=(a,b)=>ease(cl((u-a)/(b-a),0,1)),dn=k(0,.25)-k(.42,.62),sw=k(.55,.72)-k(.86,1);q.up.rotation.y=yaw+sw*.95*side;q.bm.rotation.x=dn*.42-.12;q.st.rotation.x=.35*dn+(k(.25,.42)-k(.72,.82))*.75;q.soil.visible=u>.32&&u<.76}
const rest=(q,i)=>{const s=1-Math.exp(-dt*5);q.up.rotation.y*=1-s;q.bm.rotation.x+=(-.1+Math.sin(t*1.3+i*2)*.04-q.bm.rotation.x)*s;q.st.rotation.x+=(.2+Math.sin(t*1.3+i*2+1)*.06-q.st.rotation.x)*s;q.soil.visible=false};
function mkDig(n,hat){clear(gDig);gDig.clear();S.add(gDig);EX.length=holes.length=steam.length=0;pond=mound=odd=null;job=null;const k=Math.min(n,DIGS);
 for(let i=0;i<k;i++){const q=exM(hat&&!i),[x,z]=EXAT[i];q.g.scale.setScalar(DIG);q.g.position.set(x,0,z);q.g.rotation.y=Math.atan2(-x,-z);gDig.add(q.g);EX.push(q)}
 const hole=(r,c='#5b3820')=>{const g=G(gDig);bake([[at(new T.TorusGeometry(r,.15,6,16).rotateX(Math.PI/2).scale(1,.9,1),0,.05,0),'#a06a3c'],[at(new T.CircleGeometry(r,20).rotateX(-Math.PI/2),0,.07,0),c,1]],.05,g,1);return g};
 if(n<3){for(const[x,z]of n>1?[HOLE[0]]:HOLE){const g=hole(n>1?.75:.42);g.position.set(x,0,z);g.v=0;holes.push(g)}mound=bake([[at(new T.ConeGeometry(.6,.6,9),0,.28,0),'#a06a3c'],[at(sph(.2),.35,.12,.3),'#8a5a33'],[at(sph(.16),-.4,.1,.25),'#a06a3c']],.05,gDig,1);mound.position.set(n>1?1.05:1.35,0,n>1?.8:.45);if(n>1)mound.children.forEach(m=>m.scale.setScalar(.75))}
 else{pond=hole(1.02,'#74dcf2');const P=[];for(let i=0;i<11;i++){const a=i/11*6.283;P.push([at(sph(.2+(i*7%3)*.04).scale(1.1,.75,1),Math.cos(a)*1.14,.1,Math.sin(a)*1.1),i%2?'#9fb0bc':'#c3cdd6'])}bake(P,.05,pond,1);const m=flat({color:'#ffffff',transparent:true,opacity:.6,depthWrite:false});for(let i=0;i<5;i++){const s=new T.Mesh(sph(.2),m);gDig.add(s);steam.push(s)}}
 // 第 4 台起挖出來的怪東西
 if(n>3){odd=G(gDig);const B='#fff3dc',b='#d9a13a',P=(a,x,z,r,s=1)=>{const g=bake(a,.05,odd,1);g.position.set(x,0,z);g.rotation.y=r;g.scale.setScalar(s);return g};
  P([[at(sph(.34).scale(.85,.85,1.15),0,.42,0),B],[box(.42,.2,.6,0,.34,.42),B],[box(.4,.12,.55,0,.13,.38),B],[at(sph(.09),-.24,.5,.2),INK,1],[at(sph(.09),.24,.5,.2),INK,1],...[-.14,0,.14].map(x=>[at(new T.ConeGeometry(.05,.14,5).rotateX(Math.PI),x,.21,.72),'#ffffff',1]),[rod([.55,.08,-.1],[.95,.08,.35],.06),B],...[[.52,-.16],[.61,-.1],[.9,.4],[1,.34]].map(([x,z])=>[at(sph(.09),x,.08,z),B])],-1.25,.95,.35,1);
  if(n>4)P([[box(.85,.2,.85,0,.12,0).rotateX(.22),'#d8cdb4'],[box(.04,.03,.5,.1,.24,.05).rotateX(.22),INK,1],[box(.3,.03,.04,.22,.25,-.1).rotateX(.22),INK,1],[at(sph(.16),-.45,.08,.35),'#5fae4e'],[at(sph(.12),.42,.1,-.4),'#5fae4e']],-.3,1.75,.5,1);
  if(n>5)P([[at(new T.CylinderGeometry(.3,.36,.5,12),0,.25,0),b],[at(sph(.36),0,.78,0),b],[at(new T.SphereGeometry(.39,16,8,0,7,0,1.4),0,.83,0),'#b9822a'],[at(new T.CylinderGeometry(.25,.25,.05,14),0,.9,.3),'#b9822a'],[at(sph(.05),-.13,.74,.34),INK,1],[at(sph(.05),.13,.74,.34),INK,1],[box(.16,.04,.04,0,.6,.34),INK,1],[rod([.28,.4,0],[.62,.95,.1],.1),b],[at(sph(.12),.64,1,.1),b],[at(sph(.3).scale(1.6,.5,1.3),0,.06,0),'#a06a3c']],1.5,.95,-.3,1).rotation.z=.16;
  if(n>6)board(odd,`共 ${n} 台`,.95,0,2.1)}
 shovel||=bake([[rod([0,.75,0],[0,-.1,0],.035),'#e0b070'],[box(.24,.05,.05,0,.78,0),INK],[box(.28,.34,.05,0,-.26,0),'#c3cdd6']],.03,S);shovel.visible=false}
const ready=()=>who==='dig'&&ph===1&&gDig.visible;
function digs(show){const n=O.dig||0,k=n+'_'+!!O.hat+(n>6?O.font:'');if(k!==digN){digN=k;mkDig(n,O.hat)}const o=off('dig');gDig.visible=show&&n>0&&o<1;if(shovel)shovel.visible=false;if(!gDig.visible){job=null;return}gDig.position.set(L.x-DX()+o*L.E,.03,L.z);gDig.scale.setScalar(L.gs=L.ls||O.dig<3?1:.8);const u=job?t-job.t:0;rush=Math.max(0,rush-dt);
 if(n===1){const q=EX[0];if(job?.k==='dig'){const i=Math.min(2,u/SCOOP|0),v=u/SCOOP-i;scoop(q,cl(v,0,1),[.05,-.42,.5][i]);holes[i].v=cl((v-.3)/.2,0,1);if(v>.3&&!job['s'+i]){job['s'+i]=1;sfx('drop')}if(u>SCOOP*3)job={k:'go',t}}else rest(q,0);
  if(job?.k==='fill'){holes.forEach((h,i)=>h.v=Math.min(h.v,cl(1-(u/FILL-i),0,1)));const s=Math.floor(u*2);if(s!==job.s){job.s=s;sfx('glove')}}}
 // 兩台搶同一個洞：一台挖、一台填
 if(n===2){const sp=rush>0?2.6:1;dig2+=dt*sp/3.2;const v=dig2%1,w=(v+.5)%1;scoop(EX[0],v,0,1);scoop(EX[1],w,0,-1);EX[1].soil.visible=w>.7||w<.28;holes[0].v=.72+.28*Math.sin((v-.25)*6.283);for(const q of EX)q.g.position.y=rush>0?Math.abs(Math.sin(t*19))*.05:0}
 if(n>2)EX.forEach(rest);
 if(n<3){let m=0;for(const h of holes){h.visible=h.v>.08;h.scale.setScalar(h.v||.01);m+=h.v}m/=holes.length;mound.visible=m>.05;mound.scale.setScalar(m||.01)}
 steam.forEach((s,i)=>{const a=(t*.35+i/5)%1;s.position.set(Math.sin(i*2.4)*.65+Math.sin(t+i)*.1,.2+a*1.7,Math.cos(i*2.4)*.55);s.scale.setScalar(Math.sin(a*Math.PI)*(.6+a)+.01)});
 if(job){if(job.k==='go'&&u>WALK)job={k:n>2?'soak':'fill',t};else if(job.k==='fill'&&u>FILL*3||job.k==='soak'&&u>SOAK)job={k:'back',t};else if(job.k==='back'&&u>WALK)job=null}}
let dig2=0;const DX=()=>L.ls?O.dig===2?-.1:.45:O.dig>2?0:O.dig>1?.3:.6;// 只有一台時往左一點，才不會被畫面切到
function pokeDig(){const n=O.dig;if(n===2){rush=4;sfx('bat');noise(300,4,1.2,.01,.5);return}if(job)return;noise(300,4,1.2,.01,.4);job={k:n>2?'go':'dig',t}}
/* 自己要去哪裡：u 走了多遠，x、z 是目的地，r 是到了以後面向哪裡 */
function man(){if(hoopT>=0){const u=t-hoopT;return{u:0,hula:u>.55&&u<HULA+.9?1:2}}if(!job||job.k==='dig')return null;const n=O.dig>2,u=cl((t-job.t)/WALK,0,1),p={x:gDig.position.x+(n?.3*L.gs:-.95),z:L.z+(n?0:.75),r:n?0:1.9};return job.k==='go'?{...p,u,w:1,d:1,hop:n&&u>.75?1:0}:job.k==='back'?{...p,u:1-u,w:1,d:-1}:{...p,u:1,soak:n?1:0,fill:n?0:1}}
/* 鏟子跟著手走 */
function hold(x,z,r,hx){const s=Math.sin(t*12.5);shovel.visible=true;shovel.position.set(x+Math.sin(r)*.55,.95+s*.16,z+Math.cos(r)*.55+.1);shovel.rotation.set(0,r,0);shovel.rotateX(-.75-s*.35);shovel.scale.setScalar(1.2)}

/* ==================== 連霸遊行 ==================== */
const gBus=G(),BS=[];let busK='',busT=-1,conf=null;const CF=[],CN=70;
function mkBus(k,n,yrs,cap){clear(gBus);gBus.clear();S.add(gBus);BS.length=0;const J=['#ffe0c2','#e9b98f','#c98d5e'];
 for(let i=0;i<k;i++){const g=G(gBus),b=bake(busP(cap),.1,g,1),ppl=[];for(let j=0;j<3;j++){const p=bake([[at(new T.CylinderGeometry(.3,.36,.7,10),0,.1,0),'#ffffff'],[at(sph(.42),0,.82,0),J[(i+j)%3]],[at(new T.SphereGeometry(.45,16,8,0,7,0,1.45),0,.88,0),cap],[at(new T.CylinderGeometry(.29,.29,.06,14),-.32,.92,0),cap],...[-1,1].map(s=>[at(sph(.05),-.4,.78,s*.14),INK,1]),[box(.04,.05,.18,-.41,.62,0),INK,1],...[-1,1].flatMap(s=>[[rod([0,.35,s*.3],[-.05,1,s*.62],.1),'#ffffff'],[at(sph(.13),-.05,1.08,s*.64),J[(i+j)%3]]])],.07,g,1);p.position.set(0,2.9,-1.6+j*1.6);ppl.push(p)}
  // 車身朝玩家那一邊的布條
  const m=sign(4.6,1,(c,W,H)=>{c.fillStyle='#fffdf2';c.fillRect(0,0,W,H);c.strokeStyle='#17324a';c.lineWidth=12;c.strokeRect(6,6,W-12,H-12);c.font='900 76px Huninn,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#e8402f';c.fillText([`${n} 連霸`,'總冠軍','我們最強'][i],W/2,H/2+4)},512);m.position.set(-1.36,1.02,0);m.rotation.y=-Math.PI/2;g.add(m);g.scale.setScalar(BUS);g.rotation.y=Math.PI/2;const s=blob(1,g);s.scale.set(1.5,1,3.1);BS.push({g,b,ppl})}
 if(!conf){conf=new T.InstancedMesh(new T.PlaneGeometry(.17,.1),flat({side:T.DoubleSide}),CN);conf.frustumCulled=false;const C=['#ff5a6e','#ffd23e','#58b9ec','#7fd06a','#c78bff','#ffffff'].map(c=>new T.Color(c));for(let i=0;i<CN;i++){CF.push({a:-i/CN*2.2,x:0,y:-9,z:0,vx:0,vy:0,vz:0});conf.setColorAt(i,C[i%6])}S.add(conf)}}
const OB=new T.Object3D();
function bus(show){const run=O.run||0,k=run>1?Math.min(BUSES,run-1):0,key=k+'_'+run+O.cap+O.font;if(k&&key!==busK){busK=key;mkBus(k,run,0,O.cap)}const on=show&&k>0&&who==='bus'&&busT>=0;gBus.visible=on;if(conf)conf.visible=show&&k>0&&t-busT<99;if(!conf)return;
 const gap=6.6*BUS,X0=L.mid-L.half-2.5,len=L.half*2+5+(k-1)*gap,u=(t-busT)*BUSV;if(on&&u>len){busT=-1;pt=t}
 if(on)BS.forEach((b,i)=>{b.g.position.set(X0+u-i*gap,.03+Math.abs(Math.sin(t*9+i))*.04,L.lane);b.b.rotation.x=Math.sin(t*9+i)*.012;b.ppl.forEach((p,j)=>{p.position.y=2.75+Math.abs(Math.sin(t*6+j*1.3+i))*.5;p.rotation.x=Math.sin(t*6+j)*.12})});
 if(conf.visible){CF.forEach((c,i)=>{c.a+=dt;if(c.a>2.2||c.a>=0&&c.y<-5){c.a=c.a%2.2;const b=on&&BS[i%BS.length];if(b){c.x=b.g.position.x+R(-1.4,1.4);c.y=2.2;c.z=L.lane+R(-.3,.3);c.vx=R(-.6,2);c.vy=R(2.2,4);c.vz=R(-.8,1)}else c.y=-9}if(c.y>.05){c.vy=Math.max(-1.3,c.vy-dt*5);c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.vx*=1-dt}else if(c.y>-5)c.y=.05;OB.position.set(c.x,c.y,c.z);OB.rotation.set(c.y>.06?t*5+i:-1.57,i,c.y>.06?t*3:0);OB.updateMatrix();conf.setMatrixAt(i,OB.matrix)});conf.instanceMatrix.needsUpdate=true}}

/* ==================== 每格畫一次、點擊 ==================== */
/* o 是拿過幾個（house.js 的 gifts()），c 是 {me:[x,z], lot, dog, pool, show} */
function draw(o,c){t=X.time();dt=cl(t-last,0,.1);last=t;O={...o,font:c.font};Object.assign(L,c.lot);if(!c.show){hoopT=-1;job=null;who='';busT=-1}else turn();rings(c,c.show);cows(c.show);digs(c.show);bus(c.show);font=c.font}
/* 點到哪一個，回傳名字。at 把場景裡的位置換成畫面座標和一公尺幾個像素 */
function tap(x,y,at){const In=(px,pz,w,h,lo=.3)=>{const[a,b,s]=at(px,0,pz);return Math.abs(x-a)<Math.max(22,w*s)&&y<b+Math.max(10,lo*s)&&y>b-Math.max(40,h*s)};
 if(gBus.visible&&BS.some(b=>In(b.g.position.x,L.lane,1.7,2.7))){X.cheer(1);poked=t;return'bus'}
 if(gCow.visible&&herd.some(c=>{const[a,b,s]=at(gCow.position.x+c.x,c.y+.7*COW,L.z+c.z);return Math.hypot(x-a,y-b)<Math.max(24,s*.85*COW)})){poked=t;pokeCow();return'cow'}
 if(gDig.visible&&(In(L.x-DX(),L.z,1.2,.5,1)||EX.some((q,i)=>In(L.x-DX()+EXAT[i][0]*L.gs,L.z+EXAT[i][1]*L.gs,1.05,2)))){poked=t;if(ready()&&hoopT<0)pokeDig();return'dig'}
 if(hoop.visible&&hoopT<0&&In(.2,.55,.9,1.9)){if(!job){hoopT=t;sfx('throw')}return'hoop'}
 if(post.visible&&In(post.position.x,post.position.z,.5,1.8))return'ring';
 if(swim.visible&&In(swim.position.x,swim.position.z,1,.4,.6))return'ring';
 if(roofG){const v=roofG.getWorldPosition(new T.Vector3()),[a,b,s]=at(v.x,v.y,v.z);if(Math.abs(x-a)<Math.max(26,s*1.1)&&y<b+20&&y>b-Math.max(30,s*(pile.length*STEP+.6))){wob=t;ding(.5);return'ring'}}
 return''}
return{draw,tap,man,hold,roof,stackN,collar,busy,
 // 給狗用的：有沒有牛可以追、追誰、嚇牠一下、有沒有人在泡溫泉
 cowOn,prey,scare,pickCow(){chaseI=Math.random()*9|0},spa:()=>job?.k==='soak'||job?.k==='go'&&O.dig>2?[L.x-DX()-.5*L.gs,L.z+.12]:null,
 walls:()=>gDig.visible?[[L.x-DX(),L.z,1.6,1.6],...EX.map((_,i)=>[L.x-DX()+EXAT[i][0]*L.gs,L.z+EXAT[i][1]*L.gs,1.5,1.5])]:[],
 // 測試用：直接換到哪一組
 go(k){go(k)},get who(){return who},topple}};
