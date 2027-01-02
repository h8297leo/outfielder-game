/* 家門口左邊的球場和右邊的牧場：樣子、站位、點了會做什麼。由 home3d.js 建立，名單和價錢在 house.js 的 HOUSE（bp 是球場、rn 是牧場）。
   買了什麼存在 hm.yd。投手丘和打擊籠可以走進去練（career.js 的 mound()、cage()），不算成績，也不影響能力。
   打擊籠就是原本院子裡的打擊練習網，樣子還畫在 home3d.js 的 mkYard()，這裡只管點了自己走過去揮棒。
   牧場跟著牛的草皮走，草皮多大在 home3d.js 的 lawn()。座標跟 home3d.js 一樣，單位公尺 */
window.makeYard=function({K,X,S,sign,rod}){
const{T,bake,at,sph,flat,cl,sfx,noise}=X,{INK}=K,Z=()=>K.Z;
/* ==================== 可以調整的數值 ==================== */
const RUBX=-14.1,PLX=-11.4,LANE=[6.5,12],TEE=[-6.8,1.7],VIA=[-6.8,8.6],// 投手板和本壘板往左右擺哪裡（斜一點，自己才不會擋住本壘）、投球距離（橫的、直的畫面）、打擊籠的球座、走去打擊籠先繞過游泳池的那一點
 SPEED=11,WALK=[1.1,2.6],// 走過去一秒幾公尺，最快和最慢幾秒
 PIT=1.7,BAT=1.5,TIMES=3,OUT=.8,FLY=.42,HIT=.62;// 投一球、揮一棒幾秒，各做幾次，第幾秒出手、飛幾秒、第幾秒打到
const PEN=[-17.5,-2.6],BOARD=[-12.3,-6.6];
// 點了會說的話
const SAY={
 mound:['自己的投手丘','土是整車載來的，媽媽說鞋子不准穿進門'],net:['打擊籠','鄰居的窗戶終於安全了'],
 pen:[['總教練打來問：「你在家嗎？上來投。」','你說你在放假，他說他知道。'],['打錯電話了，對方要訂三個便當','你照樣點頭，說馬上熱身。'],['電話那頭只有一聲「哞」','牠以為牛棚是給牠住的。']],
 board:['自己的計分板','比數永遠是你家領先'],
 fence:['木柵欄','牛從來不跑，是防狗的'],hay:['乾草堆','躺過的都說刺刺的'],trough:['水槽','牛喝水的時候不准插隊'],pail:['擠奶桶','今天的早餐有著落了'],crow:['稻草人','穿你不要的舊球衣，烏鴉以為是你'],barn:['紅色穀倉','裡面住著一隻很忙的雞'],mill:['風車','吹的風向跟外野一樣準']};
const R=(a,b)=>a+Math.random()*(b-a),box=(w,h,d,x,y,z)=>at(new T.BoxGeometry(w,h,d),x,y,z),cyl=(r,h,x,y,z,r2=r,n=14)=>at(new T.CylinderGeometry(r2,r,h,n),x,y,z),W='#fffdf2',WD='#b0602f',ease=u=>u*u*(3-2*u),
 G=(p=S)=>{const g=new T.Group();p.add(g);return g},
 wipe=g=>{for(const o of[...g.children]){o.traverse(m=>{m.geometry?.dispose();if(m.userData.own){m.material.map.dispose();m.material.dispose()}});g.remove(o)}},
 txt=(w,h,s,c='#fffdf2',bg=0,px=256)=>sign(w,h,(g,A,B)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,A,B)}let z=B*.72;g.textAlign='center';g.textBaseline='middle';do g.font=`900 ${z}px Huninn,sans-serif`;while(g.measureText(s).width>A*.92&&(z-=4)>10);g.fillStyle=c;g.fillText(s,A/2,B*.54)},px);
let RUB=[RUBX,4],PL=[PLX,-2];// 投手板、本壘板，往前後的位置照畫面大小
let t=0,dt=0,last=0,job=null,poke={},key='',rkey='',L={x:12,z:18,w:2,d:2,ls:0};
const on=(k,d)=>{const u=t-(poke[k]??-99);return u<d?u:-1};

/* ==================== 左邊球場 ==================== */
const gF=G(),F={},texts=[];let phone=null,lamps=null;
const ball=bake([[sph(.13),'#ffffff'],[new T.TorusGeometry(.13,.014,6,18).rotateY(1.1),'#e8402f',1]],.035,S);ball.visible=false;
function mkField(y){wipe(gF);texts.length=0;phone=lamps=null;for(const k in F)delete F[k];
 const put=(k,x,z,P,w=.07)=>{const g=F[k]=G(gF);g.position.set(x,.03,z);bake(P,w,g,1);return g};
 if(y.mound){const[x,z]=RUB,dx=PL[0]-x,dz=PL[1]-z,len=Math.hypot(dx,dz),r=Math.atan2(dx,dz)+Math.PI;
  // 球場是直的：投手丘靠玩家這邊，本壘在裡面。兩邊用一條紅土連起來
  const g=put('mound',x,z,[[new T.PlaneGeometry(1.1,len).rotateX(-Math.PI/2).translate(0,.02,-len/2),'#d69a63',1],[at(new T.CylinderGeometry(.55,1.5,.34,26),0,.17,0),'#c9824a'],[box(.62,.07,.16,0,.37,0),'#ffffff']]);g.rotation.y=r;
  const h=G(g);h.position.z=-len;bake([[at(new T.CylinderGeometry(1.7,1.7,.05,28),0,.03,0),'#c9824a'],[at(new T.CylinderGeometry(.34,.34,.06,5).rotateY(Math.PI),0,.08,0),'#ffffff'],...[-1,1].flatMap(s=>[[box(.05,.03,1.3,s*.45,.07,0),W,1],[box(.05,.03,1.3,s*1.1,.07,0),W,1],[box(.7,.03,.05,s*.775,.07,.65),W,1],[box(.7,.03,.05,s*.775,.07,-.65),W,1]]),
   // 九宮格：沒有捕手，投進框框就算數
   ...[-1,1].map(s=>[rod([s*.85,0,-1.1],[s*.85,2.3,-1.1],.08),WD]),[rod([-.95,2.3,-1.1],[.95,2.3,-1.1],.08),WD],[box(1.3,1.4,.1,0,1.35,-1.1),'#2b5fb0'],...[0,1,2,3].flatMap(i=>[[box(.06,1.4,.14,-.62+i*.413,1.35,-1.08),W,1],[box(1.3,.06,.14,0,.68+i*.447,-1.08),W,1]])],.07,h,1)}
 if(y.pen){const g=put('pen',...PEN,[[box(4.9,2.3,.22,0,1.15,-1.3),'#3f9b57'],...[-1,1].flatMap(s=>[[box(.2,2.3,2.3,s*2.35,1.15,-.2),'#3f9b57'],[cyl(.09,2.5,s*2.3,1.25,1.15),W]]),[at(box(5.4,.24,3.1,0,0,0).rotateX(.09),0,2.6,-.1),'#d9523c'],[box(5,.62,.16,0,2.62,1.42),'#17324a'],[box(3.3,.16,.62,-.45,.6,-.75),'#e0b070'],[box(.16,.55,.5,-1.8,.28,-.75),WD],[box(.16,.55,.5,.9,.28,-.75),WD],
   [at(sph(.24),-1.5,.88,-.75),'#2b5fb0'],[at(sph(.24),-.9,.88,-.75),'#2b5fb0'],[box(.5,.34,.4,.3,.86,-.75),'#ffcf3a'],
   // 矮圍網，從上面還看得到裡面
   [rod([-2.3,.85,1.2],[.9,.85,1.2],.05),W],[rod([.9,0,1.2],[.9,.85,1.2],.05),W],...Array.from({length:10},(_,i)=>[rod([-2.2+i*.33,0,1.2],[-2.2+i*.33,.85,1.2],.016),W,1]),...[.28,.56].map(h=>[rod([-2.3,h,1.2],[.9,h,1.2],.016),W,1])]);
  const s=txt(1.7,.56,'牛棚');s.position.set(0,2.62,1.52);g.add(s);phone=G(g);phone.position.set(1.65,1.25,-1.05);bake([[box(.5,.7,.16,0,0,0),'#e8402f'],[box(.2,.62,.14,-.1,0,.15),'#39434f'],...[0,1,2].map(i=>[box(.1,.1,.06,.13,.18-i*.18,.1),W,1])],.045,phone)}
 if(y.board){const g=put('board',...BOARD,[...[-1,1].map(s=>[cyl(.14,3,s*1.9,1.5,0),'#8d9aa5']),[box(5.6,2.5,.3,0,3.9,0),'#1f5c43'],[box(5.9,.24,.44,0,5.2,0),W],[box(5.9,.2,.44,0,2.62,0),W],[box(4.9,.9,.1,0,3.35,.18),'#123c2c',1]],.1),me=Z().me;
  const a=txt(4.9,.86,me.n+'的球場','#ffd23e',0,512);a.position.set(0,4.55,.17);g.add(a);for(const s of['我家 9：0 客人',`背號 ${me.no}`,'九局下，加油！']){const m=txt(4.7,.8,s,'#fffdf2',0,512);m.position.set(0,3.35,.25);g.add(m);texts.push(m)}
  lamps=G(g);bake(Array.from({length:7},(_,i)=>[at(sph(.16),-2.4+i*.8,5.5,0),i%2?'#ffd23e':'#ff7f6b']),.04,lamps)}}

/* ==================== 右邊牧場 ==================== */
const gR=G(),N={};let sail=null,doors=[],hen=null;
function mkRanch(y){wipe(gR);for(const k in N)delete N[k];sail=hen=null;doors=[];const{w,d}=L,put=(k,P,l=.06)=>{const g=N[k]=G(gR);bake(P,l,g,1);return g};
 if(y.fence){const P=[],a=w+.45,b=d+.45,rail=(p,q)=>{for(const h of[.32,.68])P.push([rod([p[0],h,p[1]],[q[0],h,q[1]],.055),W]);const n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/1.1));for(let i=0;i<=n;i++)P.push([box(.16,.95,.16,p[0]+(q[0]-p[0])*i/n,.47,p[1]+(q[1]-p[1])*i/n),W])};rail([-a,-b],[a,-b]);rail([-a,-b],[-a,b]);rail([a,-b],[a,b]);rail([-a,b],[a,b]);put('fence',P,.05)}
 if(y.hay)put('hay',[[at(new T.CylinderGeometry(.42,.42,.8,18).rotateZ(Math.PI/2),0,.42,0),'#f0c04a'],[at(new T.CylinderGeometry(.27,.27,.84,16).rotateZ(Math.PI/2),0,.42,0),'#d9a13a',1],[at(sph(.42).scale(1.5,.5,1),.1,.1,.35),'#ffd970']]);
 if(y.trough)put('trough',[[box(1.35,.42,.62,0,.3,0),'#a9743f'],[box(1.15,.05,.42,0,.52,0),'#4cc3f0',1],...[-.5,.5].map(x=>[box(.14,.2,.74,x,.1,0),WD])]);
 if(y.pail)put('pail',[[cyl(.24,.5,0,.25,0,.32),'#c3cdd6'],[at(new T.CircleGeometry(.27,18).rotateX(-Math.PI/2),0,.505,0),'#ffffff',1],[at(new T.TorusGeometry(.3,.025,6,18,Math.PI),0,.5,0),'#8d9aa5'],[cyl(.3,.1,.85,.42,.05),'#e0b070'],...[0,1,2].map(i=>[rod([.85,.4,.05],[.85+Math.cos(i*2.1)*.24,0,.05+Math.sin(i*2.1)*.24],.05),WD])]);
 if(y.crow){const c=K.kit().cap;put('crow',[[cyl(.07,1.9,0,.95,0),WD],[rod([-.85,1.35,0],[.85,1.35,0],.06),WD],[cyl(.34,.75,0,1.15,0,.28),W],[rod([-.7,1.37,0],[.7,1.37,0],.13),W],[box(.5,.1,.06,0,.95,.3),c,1],...[-1,1].map(s=>[at(new T.ConeGeometry(.14,.3,7).rotateZ(s*Math.PI/2),s*.84,1.36,0),'#ffd970']),[at(sph(.32),0,1.86,0),'#f4d79a'],[at(new T.SphereGeometry(.345,14,7,0,7,0,1.4),0,1.91,0),c],[cyl(.22,.05,0,1.98,.28),c],...[-1,1].map(s=>[at(sph(.045),s*.12,1.84,.3),INK,1]),[box(.2,.03,.04,0,1.7,.3),INK,1]])}
 if(y.barn){const r='#d3402f',g=put('barn',[[at((()=>{const s=new T.Shape();[[-1.6,0],[1.6,0],[1.6,1.9],[1,2.9],[0,3.4],[-1,2.9],[-1.6,1.9]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new T.ExtrudeGeometry(s,{depth:2.6,bevelEnabled:false})})(),0,0,-1.3),r],...[[1.6,1.9,1,2.9],[1,2.9,0,3.4]].flatMap(([a,b,c,e])=>[-1,1].map(s=>[at(box(Math.hypot(c-a,e-b)+.2,.16,3,0,0,0).rotateZ(s*Math.atan2(b-e,a-c)),s*(a+c)/2,(b+e)/2+.08,0),'#39434f'])),[box(1.5,1.6,.06,0,.8,1.3),'#4a2419',1],[box(1.75,.14,.12,0,1.68,1.34),W],[box(.7,.6,.1,0,2.4,1.32),W],[box(.5,.42,.14,0,2.4,1.33),'#4a2419',1]],.09);
  hen=G(g);bake([[at(sph(.2).scale(.9,.9,1.15),0,.26,0),'#ffffff'],[at(sph(.13),0,.52,.15),'#ffffff'],[at(new T.ConeGeometry(.05,.12,6).rotateX(Math.PI/2),0,.51,.31),'#ffb81f'],[at(sph(.06),0,.66,.14),'#e8402f'],...[-1,1].map(s=>[at(sph(.025),s*.08,.55,.24),INK,1])],.04,hen);
  for(const s of[-1,1]){const q=G(g);q.position.set(s*.75,0,1.36);bake([[box(.74,1.56,.1,-s*.37,.8,0),r],[box(.74,.1,.14,-s*.37,.1,0),W],[box(.74,.1,.14,-s*.37,1.5,0),W],[rod([0,.12,.05],[-s*.72,1.48,.05],.04),W]],.05,q,1);doors.push(q)}}
 if(y.mill){const g=put('mill',[...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>[rod([a*.62,0,b*.62],[a*.16,3.9,b*.16],.07),'#8ea1ae']),...[1,2,3].map(i=>{const a=.62-.46*i/3.9*1.15;return[box(a*2,.08,a*2,0,i*1.05,0),'#8ea1ae']}),[box(.34,.34,.7,0,4.05,0),'#e8402f'],[box(.06,.6,.6,0,4.05,-.75),'#ffd23e']]);sail=G(g);sail.position.set(0,4.05,.45);bake([[at(new T.CylinderGeometry(.16,.16,.2,14).rotateX(Math.PI/2),0,0,0),'#ffd23e'],...Array.from({length:8},(_,i)=>[at(new T.BoxGeometry(.34,1,.05),0,.72,0).rotateZ(i*Math.PI/4),i%2?W:'#58b9ec'])],.05,sail)}}
/* 牧場的東西擺哪裡，[往右, 往前]，從草皮中間算。直的手機草皮後面有空位，橫的放在右邊 */
function spots(){const{w,d,ls}=L;return{fence:[0,0],hay:[-w+.75,-d+.5],trough:[w-.85,-d+.45],pail:[w*.35,d+1],barn:ls?[w+2.7,-d+1]:[-w+1.3,-d-2.4],mill:ls?[w+5.6,-d+1.2]:[w-.3,-d-2.3],crow:ls?[w+4.75,-d+2.6]:[w-1.75,-d-1.1]}}

/* ==================== 自己走過去投球、揮棒 ==================== */
function go(k,me){const m=k==='mound',to=m?[...RUB]:[TEE[0]-.95,TEE[1]+.05],P=[me,m?[(me[0]+to[0])/2,(me[1]+to[1])/2]:VIA,to],d=P.slice(1).map((p,i)=>Math.hypot(p[0]-P[i][0],p[1]-P[i][1])),len=d[0]+d[1];job={k,t,P,d,len,w:cl(len/SPEED,...WALK),n:-1}}
const actT=()=>TIMES*(job.k==='mound'?PIT:BAT);
// 家門口的自己現在在哪、做什麼。v 是這一球或這一棒過了幾秒
function man(){if(!job)return null;const u=t-job.t,{w,P,d,len}=job,a=actT(),walk=(s,b)=>{const l=s*len,i=l<d[0]?0:1,f=cl((l-(i?d[0]:0))/d[i],0,1),p=P[i],q=P[i+1],x=p[0]+(q[0]-p[0])*f,z=p[1]+(q[1]-p[1])*f;return{u:1,x,z,w:1,free:1,r:Math.atan2((q[0]-p[0])*b,(q[1]-p[1])*b)}};
 if(u<w)return walk(u/w,1);if(u<w+a){const c=job.k==='mound'?PIT:BAT;return{u:1,x:P[2][0],z:P[2][1],r:job.k==='mound'?Math.atan2(PL[0]-RUB[0],PL[1]-RUB[1]):Math.PI/2,up:0,act:job.k,v:(u-w)%c,y:job.k==='mound'?.3:0}}if(u<w*2+a)return walk(1-(u-w-a)/w,-1);job=null;return null}
function play(){ball.visible=false;if(!job)return;const u=t-job.t-job.w;if(u<0||u>=actT())return;const M=job.k==='mound',c=M?PIT:BAT,n=u/c|0,v=u%c,k=(s,f)=>{if(v>=s&&!job[n+f]){job[n+f]=1;return 1}};
 if(M){const L0=Math.hypot(PL[0]-RUB[0],PL[1]-RUB[1]),q=(L0+.9)/L0,E=[RUB[0]+(PL[0]-RUB[0])*q+(n-1)*.3,RUB[1]+(PL[1]-RUB[1])*q];if(k(OUT,'a'))sfx('throw');const f=(v-OUT)/FLY;if(f>=0&&f<1){ball.visible=true;ball.position.set(RUB[0]+(E[0]-RUB[0])*f,2.3+(1.35+(n-1)*.3-2.3)*f+Math.sin(f*Math.PI)*.25,RUB[1]+(E[1]-RUB[1])*f);ball.rotation.x+=.6}else if(f>=1){if(k(OUT+FLY,'b'))sfx('glove');const g=Math.min(1,(f-1)*1.6);ball.visible=f<2;ball.position.set(E[0]-g*.1,Math.max(.14,1.35*(1-g*g)),E[1]+g*.5)}}
 else{if(k(HIT,'a'))sfx('bat');const f=(v-HIT)/.35;if(f>=0&&f<1){ball.visible=true;ball.position.set(TEE[0]+(n-1)*.5*f,1.38+f*1.1,TEE[1]-f*5.3)}}}

/* ==================== 每格畫一次、點擊 ==================== */
/* y 是 hm.yd，c 是 {lot, show 在門口, ranch 要不要畫牧場, cow 幾頭牛, font, me} */
function draw(y,c){t=X.time();dt=cl(t-last,0,.1);last=t;L={...c.lot.lawn,ls:c.lot.ls};const mz=c.lot.mz;RUB=[RUBX,mz];PL=[PLX,mz-LANE[L.ls?0:1]];const a=[y.mound&&mz.toFixed(1),y.pen,y.board].join()+(y.board?Z().me.n+Z().me.no:'')+(y.pen||y.board?c.font:'');if(a!==key){key=a;mkField(y)}
 const b=['fence','hay','trough','pail','barn','mill','crow'].map(k=>y[k]?1:0).join('')+(y.fence?L.w.toFixed(2)+L.d.toFixed(2):'')+(y.crow?K.kit().cap:'');if(b!==rkey){rkey=b;mkRanch(y)}
 if(!c.show)job=null;gF.visible=c.field;play();
 if(phone){const u=on('pen',1.8),v=u>=0&&u%.9<.55?1:0;phone.rotation.z=v*Math.sin(t*55)*.16;phone.scale.setScalar(1+v*.12)}
 if(texts.length){const i=Math.floor(t/5+(poke.bn||0))%3;texts.forEach((m,j)=>m.visible=i===j);lamps.visible=on('board',2)<0||Math.sin(t*26)>0}
 gR.visible=c.ranch;if(!c.ranch)return;gR.position.set(L.x,.03,L.z);const Q=spots();for(const k in N){const u=on(k,.9),g=N[k];g.position.set(Q[k][0],0,Q[k][1]);g.rotation.set(0,k==='barn'&&L.ls?-.12:0,u<0||k==='barn'||k==='mill'||k==='fence'?0:Math.sin(u*22)*.09*(1-u/.9))}
 if(N.crow&&on('crow',.9)<0)N.crow.rotation.z=Math.sin(t*1.2)*.03;
 if(sail)sail.rotation.z-=dt*(on('mill',3)>=0?11:1.1);
 if(hen){const u=on('barn',4.5),o=u<0?0:ease(cl(u/.4,0,1))-ease(cl((u-3.9)/.5,0,1));doors.forEach((q,i)=>q.rotation.y=(i?1:-1)*1.9*o);const v=u<0?0:cl((u-.3)/1.2,0,1)-cl((u-2.5)/1.2,0,1);hen.visible=u>.15&&u<4.1;hen.position.set(Math.sin(v*3)*.35,Math.abs(Math.sin(t*14))*.1,.8+v*1.5);hen.rotation.y=u>2.5?Math.PI:Math.sin(t*3)*.4}}
/* 點到哪一個，回傳代號。at2 把場景裡的位置換成畫面座標和一公尺幾個像素。busy 是自己正在忙別的 */
function tap(x,y,at2,yd,busy,me){const In=(px,pz,w,h)=>{const[a,b,s]=at2(px,0,pz);return Math.abs(x-a)<Math.max(22,w*s)&&y<b+Math.max(10,.3*s)&&y>b-Math.max(40,h*s)};
 const hit=k=>{poke[k]=t;return k},walk=k=>{if(!busy&&!job)go(k,me);return hit(k)};
 if(gR.visible){const Q=spots();for(const[k,w,h]of[['pail',.8,.9],['hay',.6,.9],['trough',.75,.7],['crow',.8,2.3],['barn',1.7,3.4],['mill',1,4.9]])if(N[k]&&In(L.x+Q[k][0],L.z+Q[k][1],w,h)){if(k==='barn')noise(900,9,1,.02,.18);else sfx(k==='pail'||k==='trough'?'drop':'glove');return hit(k)}
  if(N.fence&&Math.abs(x-at2(L.x,0,L.z)[0])<(L.w+.6)*at2(L.x,0,L.z+L.d)[2]&&Math.abs(y-at2(L.x,.4,L.z+L.d+.45)[1])<18)return hit('fence')}
 if(!gF.visible)return'';
 if(F.mound&&(In(...RUB,1.7,.75)||In(PL[0],PL[1],1.3,2.3)))return walk('mound');if(yd.net&&In(-6.9,1,1.7,3.6))return walk('net');
 if(F.pen&&In(...PEN,2.6,2.9)){for(const d of[0,900])setTimeout(()=>{noise(1900,30,1,.01,.45);noise(2300,30,.7,.01,.45)},d);return hit('pen')}
 if(F.board&&In(...BOARD,2.9,5.4)){poke.bn=(poke.bn||0)+1;sfx('throw');return hit('board')}return''}
const info=k=>{const s=SAY[k];if(k!=='pen')return[s[0],s.slice(1)];const n=gR.visible?3:2,p=s[Math.random()*n|0];return['牛棚的電話響了',p]};
/* 牛要去哪裡吃喝：[代號, 往右, 往前]，站在東西前面、臉朝後面。有買才有 */
const feed=()=>gR.visible?['hay','trough'].filter(k=>N[k]).map(k=>{const[a,b]=spots()[k];return[k,a,b+1.05]}):[];
/* 狗跳過柵欄：靠近柵欄時要跳多高 */
function hop(x,z){if(!gR.visible||!N.fence)return 0;const a=Math.abs(x-L.x)-L.w-.45,b=Math.abs(z-L.z)-L.d-.45,e=Math.abs(Math.max(a,b));return e<1?Math.cos(e*Math.PI/2)*1.05:0}
return{draw,tap,man,info,feed,hop,busy:()=>!!job,stop(){job=null}}};
