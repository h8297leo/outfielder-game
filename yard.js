/* 家門口左邊的球場和右邊的牧場：樣子、站位、點了會做什麼。由 home3d.js 建立，名單和價錢在 house.js 的 HOUSE（bp 是球場、rn 是牧場）。
   買了什麼存在 hm.yd。投手丘和打擊籠可以走進去練（career.js 的 mound()、cage()），不算成績，也不影響能力。
   打擊籠就是原本院子裡的打擊練習網，樣子還畫在 home3d.js 的 mkYard()，這裡只管點了自己走過去揮棒。
   牧場跟著牛的草皮走，草皮多大在 home3d.js 的 lawn()。座標跟 home3d.js 一樣，單位公尺 */
window.makeYard=function({K,X,S,sign,rod}){
const{T,bake,at,sph,flat,cl,sfx,noise}=X,{INK}=K,Z=()=>K.Z;
/* ==================== 可以調整的數值 ==================== */
// 球場只蓋在家門口往左看到底的那個畫面裡（左邊到畫面邊緣、右邊到門口的小路），不能再往外蓋。D 是鏡頭離房子幾公尺，直的手機遠、電腦近
// rub 投手板、pl 本壘板、pen 牛棚，都是 [往右, 往前]
const CX=-6.9;// 打擊籠的中線，投手丘、本壘和九宮格都排在它的正前方
// near 是裝修房子那一頁：投手丘先擺近一點，才不會被選單擋住看不到樣子
const PLAN=(ls,D,near)=>ls?{rub:near?[CX+.1,Math.max(6.7,D*.41)]:[CX-.1,Math.max(8,D*.5)],pl:[CX,Math.max(4.3,D*.26)],pen:[-9.7,3.7]}:{rub:near?[CX+.2,D*.41]:[CX-.95,D*(innerHeight<760?.63:.69)],pl:[CX,Math.max(4.3,D*.23)],pen:[-4.3,D*.38]},BOARD=[-7.4,-5];
const TS=.76;// 九宮格和本壘那一塊畫多大
const TEE=[-6.8,1.7],// 打擊籠的球座
 SPEED=11,WALK=[1.1,2.6],// 走過去一秒幾公尺，最快和最慢幾秒
 PIT=1.7,BAT=1.5,TIMES=3,OUT=.8,FLY=.42,HIT=.62;// 投一球、揮一棒幾秒，各做幾次，第幾秒出手、飛幾秒、第幾秒打到
const EDGE=60,GAP=.5;// 圍欄往右拉多長、離草皮多遠
// 點了會說的話
const SAY={
 mound:['自己的投手丘','土是整車載來的，媽媽說鞋子不准穿進門'],net:['打擊籠','鄰居的窗戶終於安全了'],
 pen:[['總教練打來問：「你在家嗎？上來投。」','你說你在放假，他說他知道。'],['打錯電話了，對方要訂三個便當','你照樣點頭，說馬上熱身。'],['電話那頭只有一聲「哞」','牠以為牛棚是給牠住的。']],
 board:['自己的計分板','比數永遠是你家領先'],
 fence:['木柵欄','只圍兩邊，牛也懶得跑'],trough:['水槽','牛喝水的時候不准插隊']};
const R=(a,b)=>a+Math.random()*(b-a),box=(w,h,d,x,y,z)=>at(new T.BoxGeometry(w,h,d),x,y,z),cyl=(r,h,x,y,z,r2=r,n=14)=>at(new T.CylinderGeometry(r2,r,h,n),x,y,z),W='#fffdf2',WD='#b0602f',
 G=(p=S)=>{const g=new T.Group();p.add(g);return g},
 wipe=g=>{for(const o of[...g.children]){o.traverse(m=>{m.geometry?.dispose();if(m.userData.own){m.material.map.dispose();m.material.dispose()}});g.remove(o)}},
 txt=(w,h,s,c='#fffdf2',bg=0,px=256)=>sign(w,h,(g,A,B)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,A,B)}let z=B*.72;g.textAlign='center';g.textBaseline='middle';do g.font=`900 ${z}px Huninn,sans-serif`;while(g.measureText(s).width>A*.92&&(z-=4)>10);g.fillStyle=c;g.fillText(s,A/2,B*.54)},px);
let RUB=[0,0],PL=[0,0],PEN=[0,0];// 投手板、本壘板、牛棚，照 PLAN 算
let t=0,dt=0,last=0,job=null,poke={},key='',rkey='',L={x:12,z:18,w:2,d:2,ls:0};
const on=(k,d)=>{const u=t-(poke[k]??-99);return u<d?u:-1};

/* ==================== 左邊球場 ==================== */
const gF=G(),F={},texts=[];let phone=null,lamps=null;
const ball=bake([[sph(.13),'#ffffff'],[new T.TorusGeometry(.13,.014,6,18).rotateY(1.1),'#e8402f',1]],.035,S);ball.visible=false;
function mkField(y){wipe(gF);texts.length=0;phone=lamps=null;for(const k in F)delete F[k];
 const put=(k,x,z,P,w=.07)=>{const g=F[k]=G(gF);g.position.set(x,.03,z);if(k==='pen')g.scale.setScalar(.9);bake(P,w,g,1);return g};
 if(y.mound){const[x,z]=RUB,dx=PL[0]-x,dz=PL[1]-z,len=Math.hypot(dx,dz),r=Math.atan2(dx,dz)+Math.PI;
  // 球場是直的：投手丘靠玩家這邊，本壘在裡面。兩邊用一條紅土連起來
  const g=put('mound',x,z,[[new T.PlaneGeometry(.9,len).rotateX(-Math.PI/2).translate(0,.02,-len/2),'#d69a63',1],[at(new T.CylinderGeometry(.5,1.3,.34,26),0,.17,0),'#c9824a'],[box(.62,.07,.16,0,.37,0),'#ffffff']]);g.rotation.y=r;
  const h=G(g);h.position.z=-len;h.scale.setScalar(TS);bake([[at(new T.CylinderGeometry(1.45,1.45,.05,28),0,.03,0),'#c9824a'],[at(new T.CylinderGeometry(.34,.34,.06,5).rotateY(Math.PI),0,.08,0),'#ffffff'],...[-1,1].flatMap(s=>[[box(.05,.03,1.3,s*.45,.07,0),W,1],[box(.05,.03,1.3,s*1.1,.07,0),W,1],[box(.7,.03,.05,s*.775,.07,.65),W,1],[box(.7,.03,.05,s*.775,.07,-.65),W,1]]),
   // 九宮格：沒有捕手，投進框框就算數
   ...[-1,1].map(s=>[rod([s*.85,0,-1.1],[s*.85,2.3,-1.1],.08),WD]),[rod([-.95,2.3,-1.1],[.95,2.3,-1.1],.08),WD],[box(1.3,1.4,.1,0,1.35,-1.1),'#2b5fb0'],...[0,1,2,3].flatMap(i=>[[box(.06,1.4,.14,-.62+i*.413,1.35,-1.08),W,1],[box(1.3,.06,.14,0,.68+i*.447,-1.08),W,1]])],.07,h,1)}
 // 牛棚：沒有屋頂，矮矮一張板凳，才不會擋到後面的本壘和打擊籠
 if(y.pen){const g=put('pen',...PEN,[[box(2.7,.8,.14,0,.4,-.4),'#3f9b57'],[box(2.85,.1,.24,0,.84,-.4),W],[box(1.8,.12,.46,-.35,.42,0),'#e0b070'],...[-1.05,.35].map(x=>[box(.12,.4,.38,x,.2,0),WD]),[at(sph(.17),-1,.62,0),'#2b5fb0'],[at(sph(.17),-.62,.62,0),'#2b5fb0'],[box(.36,.26,.3,.25,.6,0),'#ffcf3a'],[box(1.3,.36,.08,-.35,.19,.2),'#17324a']],.055);
  const s=txt(1.1,.32,'牛棚');s.position.set(-.35,.19,.25);g.add(s);phone=G(g);phone.position.set(1,.6,-.26);phone.scale.setScalar(.75);bake([[box(.5,.7,.16,0,0,0),'#e8402f'],[box(.2,.62,.14,-.1,0,.15),'#39434f'],...[0,1,2].map(i=>[box(.1,.1,.06,.13,.18-i*.18,.1),W,1])],.045,phone)}
 if(y.board){const g=put('board',...BOARD,[...[-1,1].map(s=>[cyl(.14,3.9,s*1.9,1.05,0),'#8d9aa5']),[box(5.6,2.5,.3,0,3.9,0),'#1f5c43'],[box(5.9,.24,.44,0,5.2,0),W],[box(5.9,.2,.44,0,2.62,0),W],[box(4.9,.9,.1,0,3.35,.18),'#123c2c',1]],.1),me=Z().me;
  const a=txt(4.9,.86,me.n+'的球場','#ffd23e',0,512);a.position.set(0,4.55,.17);g.add(a);for(const s of['我家 9：0 客人',`背號 ${me.no}`,'九局下，加油！']){const m=txt(4.7,.8,s,'#fffdf2',0,512);m.position.set(0,3.35,.25);g.add(m);texts.push(m)}
  g.position.y+=.9;lamps=G(g);bake(Array.from({length:7},(_,i)=>[at(sph(.16),-2.4+i*.8,5.5,0),i%2?'#ffd23e':'#ff7f6b']),.04,lamps)}}

/* ==================== 右邊牧場 ==================== */
const gR=G(),N={};
/* 圍欄只圍後面和左邊，右邊一路到地圖邊邊，前面也不圍，牛再多都住得下。矮一點才不會擋到後面停的車 */
function mkRanch(y){wipe(gR);for(const k in N)delete N[k];const put=(k,P,l=.06)=>{const g=N[k]=G(gR);bake(P,l,g,1);return g};
 if(y.fence){const P=[],rail=(p,q)=>{for(const h of[.27,.58])P.push([rod([p[0],h,p[1]],[q[0],h,q[1]],.05),W]);const n=Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/1.2);for(let i=0;i<=n;i++)P.push([box(.15,.8,.15,p[0]+(q[0]-p[0])*i/n,.4,p[1]+(q[1]-p[1])*i/n),W])};rail([0,0],[EDGE,0]);rail([0,1.2],[0,30]);put('fence',P,.05)}
 if(y.trough)put('trough',[[box(2.5,.42,.62,0,.3,0),'#a9743f'],[box(2.3,.05,.42,0,.52,0),'#4cc3f0',1],...[-1,0,1].map(x=>[box(.14,.2,.74,x,.1,0),WD])])}
/* 擺在哪裡，[往右, 往前]，從草皮中間算。圍欄的原點是左後方的角 */
const spots=()=>({fence:[-L.w-GAP,-L.d-GAP],trough:[-L.w+1.9,-L.d+.35]});

/* ==================== 自己走過去投球、揮棒 ==================== */
function go(k,me){const m=k==='mound',to=m?[...RUB]:[TEE[0]-.95,TEE[1]+.05],P=[me,m?[(me[0]+to[0])/2,(me[1]+to[1])/2]:[PL[0]+2,PL[1]-1],/* 打擊籠前面有九宮格，從旁邊繞進去 */to],d=P.slice(1).map((p,i)=>Math.hypot(p[0]-P[i][0],p[1]-P[i][1])),len=d[0]+d[1];job={k,t,P,d,len,w:cl(len/SPEED,...WALK),n:-1}}
const actT=()=>TIMES*(job.k==='mound'?PIT:BAT);
// 家門口的自己現在在哪、做什麼。v 是這一球或這一棒過了幾秒
function man(){if(!job)return null;const u=t-job.t,{w,P,d,len}=job,a=actT(),walk=(s,b)=>{const l=s*len,i=l<d[0]?0:1,f=cl((l-(i?d[0]:0))/d[i],0,1),p=P[i],q=P[i+1],x=p[0]+(q[0]-p[0])*f,z=p[1]+(q[1]-p[1])*f;return{u:1,x,z,w:1,free:1,r:Math.atan2((q[0]-p[0])*b,(q[1]-p[1])*b)}};
 if(u<w)return walk(u/w,1);if(u<w+a){const c=job.k==='mound'?PIT:BAT;return{u:1,x:P[2][0],z:P[2][1],r:job.k==='mound'?Math.atan2(PL[0]-RUB[0],PL[1]-RUB[1]):Math.PI/2,up:0,act:job.k,v:(u-w)%c,y:job.k==='mound'?.3:0}}if(u<w*2+a)return walk(1-(u-w-a)/w,-1);job=null;return null}
function play(){ball.visible=false;if(!job)return;const u=t-job.t-job.w;if(u<0||u>=actT())return;const M=job.k==='mound',c=M?PIT:BAT,n=u/c|0,v=u%c,k=(s,f)=>{if(v>=s&&!job[n+f]){job[n+f]=1;return 1}};
 if(M){const L0=Math.hypot(PL[0]-RUB[0],PL[1]-RUB[1]),q=(L0+TS)/L0,E=[RUB[0]+(PL[0]-RUB[0])*q+(n-1)*.3,RUB[1]+(PL[1]-RUB[1])*q];if(k(OUT,'a'))sfx('throw');const f=(v-OUT)/FLY;if(f>=0&&f<1){ball.visible=true;ball.position.set(RUB[0]+(E[0]-RUB[0])*f,2.3+((1.35+(n-1)*.3)*TS-2.3)*f+Math.sin(f*Math.PI)*.25,RUB[1]+(E[1]-RUB[1])*f);ball.rotation.x+=.6}else if(f>=1){if(k(OUT+FLY,'b'))sfx('glove');const g=Math.min(1,(f-1)*1.6);ball.visible=f<2;ball.position.set(E[0]-g*.1,Math.max(.14,1.35*TS*(1-g*g)),E[1]+g*.5)}}
 else{if(k(HIT,'a'))sfx('bat');const f=(v-HIT)/.35;if(f>=0&&f<1){ball.visible=true;ball.position.set(TEE[0]+(n-1)*.5*f,1.38+f*1.1,TEE[1]-f*5.3)}}}

/* ==================== 每格畫一次、點擊 ==================== */
/* y 是 hm.yd，c 是 {lot, show 在門口, ranch 要不要畫牧場, cow 幾頭牛, font, me} */
function draw(y,c){t=X.time();dt=cl(t-last,0,.1);last=t;L={...c.lot.lawn,ls:c.lot.ls};const D=c.lot.D,p=PLAN(L.ls,D,c.near);RUB=p.rub;PL=p.pl;PEN=p.pen;const a=[(y.mound||y.pen)&&D.toFixed(1)+L.ls+!!c.near,y.mound,y.pen,y.board].join()+(y.board?Z().me.n+Z().me.no:'')+(y.pen||y.board?c.font:'');if(a!==key){key=a;mkField(y)}
 const b=[y.fence,y.trough].join();if(b!==rkey){rkey=b;mkRanch(y)}
 if(!c.show)job=null;gF.visible=c.field;play();
 if(phone){const u=on('pen',1.8),v=u>=0&&u%.9<.55?1:0;phone.rotation.z=v*Math.sin(t*55)*.16;phone.scale.setScalar(.75+v*.12)}
 if(texts.length){const i=Math.floor(t/5+(poke.bn||0))%3;texts.forEach((m,j)=>m.visible=i===j);lamps.visible=on('board',2)<0||Math.sin(t*26)>0}
 gR.visible=c.ranch;if(!c.ranch)return;gR.position.set(L.x,.03,L.z);const Q=spots();for(const k in N){const u=on(k,.9);N[k].position.set(Q[k][0],0,Q[k][1]);N[k].rotation.z=u<0||k==='fence'?0:Math.sin(u*22)*.05*(1-u/.9)}}
/* 點到哪一個，回傳代號。at2 把場景裡的位置換成畫面座標和一公尺幾個像素。busy 是自己正在忙別的 */
function tap(x,y,at2,yd,busy,me){const In=(px,pz,w,h)=>{const[a,b,s]=at2(px,0,pz);return Math.abs(x-a)<Math.max(22,w*s)&&y<b+Math.max(10,.3*s)&&y>b-Math.max(40,h*s)};
 const hit=k=>{poke[k]=t;return k},walk=k=>{if(!busy&&!job)go(k,me);return hit(k)};
 if(gR.visible){const Q=spots(),[a,b]=Q.fence;if(N.trough&&In(L.x+Q.trough[0],L.z+Q.trough[1],1.4,.8)){sfx('drop');return hit('trough')}
  if(N.fence){const p=at2(L.x+a,0,L.z+b);if(x>p[0]-12&&y<p[1]+8&&y>p[1]-p[2]*.8-8)return hit('fence')}}
 if(!gF.visible)return'';
 if(F.pen&&In(...PEN,1.4,1.1)){for(const d of[0,900])setTimeout(()=>{noise(1900,30,1,.01,.45);noise(2300,30,.7,.01,.45)},d);return hit('pen')}
 if(F.mound&&(In(...RUB,1.3,1)||In(PL[0],PL[1]-.8,.8,1.8)))return walk('mound');
 // 計分板在打擊籠後面，只算露出來的上半截
 if(F.board&&In(...BOARD,2.9,6.5)&&y<at2(BOARD[0],yd.net?3.3:2.4,BOARD[1])[1]){poke.bn=(poke.bn||0)+1;sfx('throw');return hit('board')}
 if(yd.net&&In(-6.9,1,1.7,3.6))return walk('net');return''}
const info=k=>{const s=SAY[k];if(k!=='pen')return[s[0],s.slice(1)];const n=gR.visible?3:2,p=s[Math.random()*n|0];return['牛棚的電話響了',p]};
/* 牛去哪裡喝水：[代號, 往右, 往前]，站在水槽前面、臉朝後面，一次兩頭。有買才有 */
const feed=()=>{if(!gR.visible||!N.trough)return[];const[a,b]=spots().trough;return[['t0',a-.65,b+1.3],['t1',a+.65,b+1.3]]};
/* 狗跳過圍欄：靠近圍欄時要跳多高 */
function hop(x,z){if(!gR.visible||!N.fence)return 0;const[a,b]=spots().fence,u=x-L.x-a,v=z-L.z-b,e=Math.min(u>-.9?Math.abs(v):9,v>-.9?Math.abs(u):9);return e<.9?Math.cos(e/.9*Math.PI/2)*.9:0}
return{draw,tap,man,info,feed,hop,busy:()=>!!job,stop(){job=null}}};
