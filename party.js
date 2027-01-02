/* 奪冠慶祝儀式：賽季、生涯的總冠軍，高中三大盃，還有亞軍。index.html 建好 duel.js 之後呼叫 makeParty(共用工具)。
   run(o,cb) 照順序播一幕一幕，播完呼叫 cb()。畫面和操作跟 scenes.js 一樣用 DL.host() 借。
   o：{win 冠軍還是亞軍, hs 高中盃賽, cup 第幾個盃(0 到 2), c 球隊顏色, t 球隊全名, s 簡稱, title 獎的名字, y 哪一年的文字, oc 對手顏色, ot 對手名字,
       st 連霸幾年, walk 再見贏球, names 隊友名單(第一個是主角), me 主角是不是玩家自己, riv 死對頭, mvp {n 名字, me 是不是玩家選台詞}, save(照片) 要不要存}
   大合照存在 grass3d_photo，{sea:[], car:[]}，一張是 {y, t, n 隊友, s 球隊, i 圖, q 是不是後來補拍的} */
window.makeParty=function(X){
const{T,V,cam,ren,S3,bake,sweep,sph,at,tex,rnd,pick,cl,mix,DT,store,$,toast,cheer,sfx,noise,sun,dome,DG,DL}=X,{guy,pose,pool,burst,stepFx,root}=DG.kit;
/* ==================== 可以調整的數值 ==================== */
const CFG={
  slow:.42,                                        // 最後一個出局數放慢到幾倍速
  lift:{up:.1,down:.24,hold:2.2,drop:4.6,max:15},  // 舉獎盃：按一下升多少、每秒掉多少、舉多久手開始抖、舉多久掉下來、最久幾秒
  spray:{wet:1.1,r:.17,coach:4.5,max:20},          // 噴香檳：噴多快會濕、手指離多近算噴到（畫面高度的幾成）、總教練第幾秒走進來、最久幾秒
  dig:5,                                           // 挖紅土要按幾下
  photo:{w:480,h:360,q:.72,max:24}};               // 大合照的大小，每個模式最多留幾張（第一張一定留著，再來留最新的）
/* ==================== 文字 ==================== */
const TX={
  lazy:['照去年的位置疊就好。','我今年想睡上面。','好啦好啦，來了。','膝蓋不好，慢慢來。','又要洗球衣了。'],
  fell:['「……下個月薪水，全部扣一半。」','「我數過了，你們有十六隻手。」','「剛剛是誰說接住的？」'],
  fellH:['「……明天全隊跑操場一百圈。」','「我數過了，你們有十六隻手。」','「聯絡簿拿來。」'],
  hit:['「你故意的！」','「我只是來看熱鬧的！」','「這也算觸身球吧？」'],
  // 得獎感言：[台詞, 大家的反應, 隊友的動作]
  mvp:[['我要謝謝我自己。','隊友全部轉頭看你','hips'],['謝謝對手，沒有你們我贏不了這麼輕鬆。','對面休息室丟了一隻鞋子過來','laugh'],['獎金我會跟大家分，分我的照片。','隊友的笑容停在臉上','shrug'],
    ['我想說的話很多，先從我出生那天講起。','主持人把麥克風的線拔掉了','sad'],['明年的 MVP 我也先領好了。','頒獎的人真的去找第二座','shrug'],['謝謝裁判，今天有把眼睛帶來。','主審在角落默默記下你的名字','laugh'],
    ['這座獎盃我要拿來裝滷肉飯。','全場最熱烈的掌聲','jump'],['我其實昨天沒睡，現在看到兩座獎盃。','隊友伸手在你面前揮了揮','wave'],['媽，我晚餐不回家吃了。','全場安靜三秒，然後一起喊「媽好」','wave']],
  mate:['「我要謝謝隊友，特別是沒有漏接的那幾個。」','「欸？是我嗎？我還在吃便當。」','「謝謝，獎盃可以換現金嗎？」'],
  cry:['「沒有，是紅土跑進眼睛。」','「誰在這裡切洋蔥？」','「我只是眼睛在流汗。」'],
  lose:['「那個彩帶等一下誰要掃？」','「他們的獎盃看起來很重，不要也好。」','「明年那些彩帶要飄在我們頭上。」'],
  coach:['「誰噴的！」','「這件西裝是租的！」','「站住！不要跑！」']};
/* ==================== 畫面 ==================== */
const INK='#17324a',css=document.createElement('style');css.textContent=`
#pty{position:fixed;inset:0;z-index:2;touch-action:none;overflow:hidden}#pty[hidden],#pty [hidden]{display:none!important}
#pty button{touch-action:none;border:4px solid var(--ink);background:var(--paper);box-shadow:0 5px 0 var(--ink);font-weight:900;border-radius:16px}#pty button:active{transform:translateY(4px);box-shadow:none}
#pty .nx{position:absolute;left:max(14px,env(safe-area-inset-left,0px));bottom:calc(28px + var(--sb));min-height:56px;padding:0 16px;font-size:18px}
#pty .sk{position:absolute;right:max(12px,env(safe-area-inset-right,0px));top:calc(10px + var(--st));min-height:44px;padding:0 12px;font-size:15px;border-width:3px;border-radius:12px;box-shadow:0 3px 0 var(--ink)}
#pty .go{position:absolute;right:max(18px,env(safe-area-inset-right,0px));bottom:calc(28px + var(--sb));width:124px;height:124px;border-radius:50%;border-width:5px;background:var(--sun);font-size:30px}
#pty .cap{position:absolute;left:12px;right:12px;margin:auto;width:fit-content;max-width:calc(100% - 24px);bottom:calc(172px + var(--sb));background:var(--ink);color:#fff;border-radius:11px;padding:5px 14px;font-weight:700;font-size:17px;line-height:1.35;text-align:center}#pty .cap:empty{display:none}#pty.g .cap{right:112px;max-width:calc(100% - 124px)}
#pty .ttl{position:absolute;left:max(12px,env(safe-area-inset-left,0px));top:calc(10px + var(--st));max-width:calc(100% - 130px);background:var(--sun);border:3px solid var(--ink);border-radius:13px;box-shadow:0 3px 0 var(--ink);padding:5px 13px;font-size:17px;font-weight:900;line-height:1.3}
#pty .say{position:absolute;left:0;top:0;width:max-content;max-width:min(250px,64vw);background:#fff;border:3px solid var(--ink);border-radius:14px;padding:5px 11px;font-weight:700;font-size:16px;line-height:1.35;text-align:center}
#pty .pk{position:absolute;left:12px;right:12px;margin:auto;bottom:calc(22px + var(--sb));width:min(460px,calc(100% - 24px));display:grid;gap:10px}#pty .pk button{min-height:56px;padding:6px 12px;font-size:17px;line-height:1.3}
#pty .gau{position:absolute;right:calc(50px + max(18px,env(safe-area-inset-right,0px)));bottom:calc(166px + var(--sb));width:24px;height:150px;border:3px solid var(--ink);border-radius:12px;background:var(--paper);overflow:hidden}#pty .gau i{position:absolute;left:0;right:0;bottom:0;background:var(--red)}
#pty .fl{position:absolute;inset:0;background:#fff;pointer-events:none;animation:ptyf .7s forwards}@keyframes ptyf{to{opacity:0}}
@media(orientation:landscape){#pty .cap{bottom:calc(24px + var(--sb))}}
#pty .pol{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;background:#17324ab8;padding:16px}#pty .pol>div{background:#fff;border:4px solid var(--ink);border-radius:8px;padding:12px 12px 14px;width:min(440px,calc(100vw - 32px));transform:rotate(-2deg);text-align:center;font-weight:700;font-size:15px;line-height:1.45}#pty .pol img{display:block;width:100%;border:3px solid var(--ink);border-radius:4px;margin-bottom:9px}#pty .pol b{display:block;font-size:22px;font-weight:900;line-height:1.3}#pty .pol button{min-height:60px;padding:0 26px;font-size:21px;background:var(--red);color:#fff}`;document.head.append(css);
const el=document.createElement('div');el.id='pty';el.hidden=true;el.innerHTML='<div class="ttl"></div><div class="cap" role="status"></div><div class="say" hidden></div><div class="say" hidden></div><div class="gau" hidden><i></i></div><button class="nx">下一幕</button><button class="sk">全部跳過</button><button class="go" hidden></button><div class="pk" hidden></div>';$('hud').after(el);
const q$=s=>el.querySelector(s),ttl=q$('.ttl'),cap=q$('.cap'),says=[...el.querySelectorAll('.say')].map(e=>({e,q:null,t:0})),gau=q$('.gau'),nx=q$('.nx'),sk=q$('.sk'),go=q$('.go'),pk=q$('.pk');
/* ==================== 道具，第一次慶祝才做 ==================== */
const C=[0,19],ROOM=[0,-240],tv=V(0,0,0);let P=null,S=null;
const TCOL=['#ffd23e','#ffffff'],I4=new T.Matrix4(),Q4=new T.Quaternion(),E4=new T.Euler(),V1=V(1,1,1),VP=V(0,0,0),K4=new T.Color();
const box=(w,h,d,x,y,z)=>at(new T.BoxGeometry(w,h,d),x,y,z);
function props(){if(P)return P;const G=new T.Group();root.add(G);P={G,more:[]};
  const grp=(L,w=.03)=>{const g=bake(L,w,G);g.visible=false;return g};
  // 多出來的隊友，疊起來才夠高
  for(let i=8;i<11;i++)P.more.push(guy(0,i));
  // 總教練：比較胖，有白鬍子，被摔過以後頭上包繃帶
  const c=P.coach=guy(0,4);c.B.add(bake([[at(sweep([[0,-.1,0],[0,.25,0],[0,.57,0]],[.345,.3],.29,{n:10,m:12}),0,0,0),'#39434f'],[at(box(.2,.3,.05,0,0,0),0,.38,.245),'#ffffff'],[at(new T.ConeGeometry(.06,.34,4).rotateZ(Math.PI).scale(1,1,.5),0,.34,.285),'#e8402f'],[sweep([[-.17,.86,.37],[0,.92,.42],[.17,.86,.37]],.05,.05,{ref:[0,1,0],n:8,m:6}),'#f4f4f4']],.022));
  P.band=bake([[at(new T.TorusGeometry(.4,.06,6,20).rotateX(Math.PI/2),0,1.18,0),'#ffffff'],[at(box(.16,.05,.03,0,0,0),.12,1.19,.44),'#ff5a45'],[at(box(.05,.16,.03,0,0,0),.12,1.19,.44),'#ff5a45']],.02);c.B.add(P.band);P.band.visible=false;
  // 獎盃四種：總冠軍、聯賽、神山盃（一座山）、粉紅豹旗
  const base=[[box(.5,.16,.4,0,.08,0),'#8a4f2a']],cupP=(k,c)=>[...base,[at(new T.CylinderGeometry(.07,.13,.2,12),0,.26,0),c],[sweep([[0,.34,0],[0,.5,0],[0,.95,0]],[.13,.36],.13,{n:8,m:14}),c],...[-1,1].map(s=>[at(new T.TorusGeometry(.15,.04,6,14),s*.38,.72,0),c]),[at(sph(.13),0,k?1.06:1.1,0),'#ffffff'],[at(new T.TorusGeometry(.13,.018,5,16).rotateY(.7),0,k?1.06:1.1,0),'#ff5a45',1]];
  P.cups=[grp([...cupP(0,'#ffc93a'),[at(new T.ConeGeometry(.12,.26,5),0,1.33,0),'#ffc93a']]),grp(cupP(1,'#ffc93a')),
    grp([...base,[at(new T.ConeGeometry(.42,.8,6),0,.56,0),'#3fae7c'],[at(new T.ConeGeometry(.2,.37,6),0,.79,0),'#ffffff'],[at(new T.ConeGeometry(.24,.46,6),.33,.39,.06),'#2f8f6b'],...[[-.3,.42,.26],[-.14,.38,.33],[.1,.36,.34]].map(([x,y,z])=>[at(sph(.1),x,y,z),'#ffffff'])]),
    grp([[at(new T.CylinderGeometry(.035,.035,2.3,8),0,1.05,0),'#ffc93a'],[at(sph(.08),0,2.22,0),'#ffc93a'],[sweep([[.04,1.65,0],[.45,1.72,.12],[.9,1.6,-.08],[1.35,1.68,.06]],.03,.5,{ref:[0,1,0],n:14,m:8}),'#ff7fb0']])];
  // 板凳、頒獎台、麥克風、一罐紅土、香檳
  P.bench=grp([[box(6.4,.14,.7,0,.58,0),'#a8693c'],...[-2.8,0,2.8].map(x=>[box(.16,.52,.5,x,.26,0),'#39434f'])],.04);
  P.stand=grp([[box(2,.45,1.5,0,.225,0),'#ffd23e'],[box(1.4,.05,.03,0,.25,.76),'#17324a']],.04);
  P.mic=grp([[at(new T.CylinderGeometry(.025,.025,1.25,8),0,.62,0),'#39434f'],[at(sph(.09),0,1.3,0),'#39434f'],[at(new T.CylinderGeometry(.18,.2,.05,14),0,.03,0),'#39434f']],.02);
  P.jar=grp([[at(new T.CylinderGeometry(.13,.13,.26,12),0,.13,0),'#b5552e'],[at(new T.CylinderGeometry(.14,.14,.06,12),0,.29,0),'#ffd23e']],.02);
  P.hole=new T.Mesh(new T.CircleGeometry(1,20),X.flat({color:'#8f3f22',depthWrite:false,transparent:true}));P.hole.rotation.x=-Math.PI/2;P.hole.visible=false;G.add(P.hole);
  const bot=(a,b)=>[[at(new T.CylinderGeometry(.11,.11,.42,12),0,-.3,0),a],[at(new T.CylinderGeometry(.045,.11,.16,12),0,-.01,0),a],[at(new T.CylinderGeometry(.045,.045,.16,10),0,.14,0),a],[at(new T.CylinderGeometry(.114,.114,.18,12),0,-.32,0),b]];
  P.bot=[grp(bot('#2f8f4f','#ffe28a'),.018),grp(bot('#c9f0ff','#ff5a45'),.018)];
  P.ball=grp([[sph(.13),'#ffffff'],[new T.TorusGeometry(.13,.016,5,18).rotateY(1),'#e8402f',1]],.03);
  // 大螢幕（球場）和紅布條（操場）
  const scr=(w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),X.flat({}));return m};
  P.big=grp([[box(50,23,1.4,0,0,-1),'#39434f'],[box(2,18,1.4,-15,-19,-1.4),'#39434f'],[box(2,18,1.4,15,-19,-1.4),'#39434f']],.4);P.big.position.set(0,24,-119);P.bigS=scr(47,20);P.bigS.position.z=.1;P.big.add(P.bigS);
  P.flag=grp([[at(new T.CylinderGeometry(.09,.09,7,8),-5.3,3.5,0),'#c9a06a'],[at(new T.CylinderGeometry(.09,.09,7,8),5.3,3.5,0),'#c9a06a'],[box(10.5,2.5,.06,0,5.5,-.06),'#e8402f']],.05);P.flag.position.set(0,0,-C[1]-9);P.flagS=scr(10.4,2.4);P.flagS.position.set(0,5.5,.03);P.flag.add(P.flagS);
  // 操場的跑道
  P.track=new T.Group();P.track.visible=false;G.add(P.track);for(const[a,b,c]of[[10.5,15.3,'#c4572f'],...[0,1,2,3,4].map(i=>[10.5+i*1.2-.05,10.5+i*1.2+.05,'#fff6e2'])]){const m=new T.Mesh(new T.RingGeometry(a,b,64),X.flat({color:c,depthWrite:false,transparent:true}));m.rotation.x=-Math.PI/2;m.renderOrder=c==='#c4572f'?0:1;m.position.y=c==='#c4572f'?.03:.04;P.track.add(m)}P.track.position.set(0,0,-C[1]);
  // 休息室：櫃子上掛球衣，還有防水的塑膠布
  const L=[[box(13,.2,11,0,-.1,0),'#5b7fa3'],[box(13,10,.3,0,5,-3.6),'#dfeaf0'],[box(.3,10,11,-6.4,5,0),'#cfdfe8'],[box(.3,10,11,6.4,5,0),'#cfdfe8']];for(let i=-3;i<4;i++)L.push([box(1.5,3,.5,i*1.72,1.5,-3.2),i%2?'#a8693c':'#b87a48'],[box(1.2,2.2,.1,i*1.72,1.6,-2.96),'#7a4b2c'],[box(.8,.9,.08,i*1.72,1.75,-2.88),i%2?'#ffffff':'#ffd23e']);
  P.room=grp(L,.05);P.room.position.set(ROOM[0],0,-ROOM[1]);P.sign=scr(6.4,1.5);P.sign.position.set(0,4.1,-3.4);P.room.add(P.sign);
  // 彩帶和香檳的水珠，各用一個模型複製很多份
  const inst=(g,n)=>{const m=new T.InstancedMesh(g,X.flat({side:T.DoubleSide}),n);m.frustumCulled=false;m.visible=false;m.setColorAt(0,K4.set('#fff'));G.add(m);return m};
  P.conf=inst(new T.PlaneGeometry(.17,.3),300);P.cf=Array.from({length:300},()=>({x:rnd(-9,9),y:rnd(-4,11),z:rnd(0,12),v:rnd(1.3,2.6),a:rnd(0,6),w:rnd(2,7)}));
  P.drop=inst(new T.SphereGeometry(.06,6,5),150);P.dr=Array.from({length:150},()=>({t:9,p:V(0,0,0),v:V(0,0,0)}));P.di=0;return P}
const word=(m,w,h,bg,L)=>{m.material.map?.dispose();m.material.map=tex(w,h,g=>{if(typeof bg==='string'){g.fillStyle=bg;g.fillRect(0,0,w,h)}else{g.fillStyle=bg[0];g.fillRect(0,0,w,h);g.fillStyle='#ffffff2e';for(let i=0;i<20;i+=2){g.beginPath();g.moveTo(w/2,h/2);g.arc(w/2,h/2,w,i*Math.PI/10,(i+1)*Math.PI/10);g.fill()}}g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';for(const[s,y,z,c]of L){let f=z;do g.font=`${f}px Huninn,"PingFang TC",sans-serif`;while(g.measureText(s).width>w*.93&&(f-=4)>20);g.lineWidth=f/5;g.strokeStyle=INK;g.strokeText(s,w/2,y*h);g.fillStyle=c||'#fff';g.fillText(s,w/2,y*h)}});m.material.needsUpdate=true};
function confetti(on,o=C){P.conf.visible=on;if(!on)return;P.cf.forEach((c,i)=>{c.z-=c.v*DT;c.a+=c.w*DT;if(c.z<0){c.z+=12;c.x=rnd(-9,9)}VP.set(o[0]+c.x+Math.sin(c.a*.5)*.4,c.z,-(o[1]+c.y));I4.compose(VP,Q4.setFromEuler(E4.set(c.a,c.a*.7,0)),V1);P.conf.setMatrixAt(i,I4)});P.conf.instanceMatrix.needsUpdate=true}
function tintC(c){const L=[c,c,...TCOL];for(let i=0;i<300;i++)P.conf.setColorAt(i,K4.set(L[i%L.length]));P.conf.instanceColor.needsUpdate=true}
function stepDrop(){let any=0;P.dr.forEach((d,i)=>{d.t+=DT;const on=d.t<.9;any|=on;if(on){d.v.y-=7*DT;d.p.addScaledVector(d.v,DT)}I4.makeScale(on?1:0,on?1:0,on?1:0).setPosition(d.p);P.drop.setMatrixAt(i,I4)});P.drop.visible=!!any;P.drop.instanceMatrix.needsUpdate=true}
/* ==================== 共用的小動作 ==================== */
// 放一個人：x、y 場地座標，fx、fy 看哪裡，z 離地多高
const put=(q,x,y,f,p,m='normal',z=0,r=.22)=>{q.x=x;q.y=y;if(Array.isArray(f))q.face=Math.atan2(f[0]-x,-(f[1]-y));else if(f!==undefined)q.face=f;q.pose=p;q.mood=m;q.z=z;pose(q,r)};
const all=()=>[...pool[0],...pool[1],...pool[2],...P.more,P.coach],us=()=>[...pool[0],...P.more];
function wipe(){for(const q of all()){q.G.visible=false;q.z=0;q.cap=1}for(const k of['bench','stand','mic','jar','hole','ball','big','flag','track','room','conf','drop'])P[k].visible=false;for(const g of[...P.cups,...P.bot])g.visible=false;for(const d of P.dr)d.t=9;for(const s of says)s.q=null,s.e.hidden=true;gau.hidden=go.hidden=pk.hidden=true;cap.textContent='';toast('')}
const say=(q,t,d=2.6,i=0)=>{const s=says[i];s.q=q;s.t=d;s.e.textContent=t};
/* 鏡頭：對準 to，朝 (dx,dy,dz) 的方向退到寬 W、高 H 都看得到的地方，手機直向會自動退遠一點 */
let cs=null;function view(to,[dx,dy,dz],W,H,rate=1,fov=50){const d=Math.max(H/2,W/2/cam.aspect)/Math.tan(fov*Math.PI/360),l=Math.hypot(dx,dy,dz);look([to[0]+dx/l*d,to[1]+dy/l*d,to[2]+dz/l*d],to,fov,rate)}
function look(p,to,fov,rate=1){const n=[...p,...to];cs=!cs||rate===1?n:cs.map((v,i)=>v+(n[i]-v)*rate);if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}}
const shake=k=>{S.sh=Math.max(S.sh||0,k)};
// 休息室附近跑出來
const gate=i=>[(i%2?1:-1)*(9+i*.25),C[1]-.5+(i%3)*1.3];
const pile=[[5,0,1],[4,.55,.72],[2,1.1,.42],[1,1.62,0]].flatMap(([n,z,r])=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2+z*2;return[Math.sin(a)*r,Math.cos(a)*r,z,a]}));
/* ==================== 每一幕 ====================
   in(a) 開始、st(a) 每一格、hand 有操作的幕（點畫面不會跳過）。a 是這一幕自己的記憶，a.t 是過了幾秒 */
const ACT={
// 最後一個出局數：慢動作，全隊衝出來疊成一團。連霸時沒有人衝
out:{t:'最後一個出局數',in(a){a.D=S.o.walk?-1:1;a.n=0;a.b=0;toast(S.o.walk?'再見得分！':'最後一個出局數…',[],1700)},st(a){const o=S.o,w=o.walk,T0=1.55,lazy=o.st>1,C1=C;
  a.b+=DT*(a.b<T0?CFG.slow:1);const u=a.b/T0,q=pool[0][1],L=us().filter(x=>x!==q);
  if(u<1){if(w)put(q,C1[0]-3.4*(1-u),C1[1]+2.4*(1-u),C1,'run','shout',0,.12);else{put(q,C1[0],C1[1],[0,0],u>.72?'up':'sky','shout',0,.1);P.ball.visible=true;P.ball.position.set(.15,mix(13,2.75,u*u),-C1[1]+.25);P.ball.rotation.x+=.1}view([0,C1[1],w?1.5:1.9],[.25,-1,.12],3.4,w?4.4:5.2,a.k?.06:1)}
  else{if(!a.k2){a.k2=1;P.ball.visible=false;sfx('glove');cheer(1.4);toast(o.hs?'冠軍！':o.title+'！',[o.walk?'再見贏球':'接到了，比賽結束'],2200);setMood(1)}
    const v=a.b-T0;let all=1;if(lazy){put(q,C1[0],C1[1],[0,0],v<1?'jump':'hips',v<1?'happy':'smirk');if(v>1.3&&!a.s){a.s=1;say(q,'……大家呢？',2.2)}}else{put(q,...slotP(0,C1,cl(v*2)),0,v>.6?'fall':'jump','happy',pile[0][2]);L.forEach((x,i)=>{const s=.15+i*.16,g=gate(i),h=pile[i+1],r=cl((v-s)/1.35),j=cl((v-s-1.35)/.45);if(r<=0){x.G.visible=false;all=0;return}if(r<1){all=0;put(x,mix(g[0],C1[0]+h[0]*1.9,r),mix(g[1],C1[1]+h[1]*1.9,r),C1,'run','happy')}else{if(j<1)all=0;else if(!x.dn){x.dn=1;burst(C1[0]+h[0],C1[1]+h[1],3,1,h[2]+.3);noise(120,1,.9,.001,.15);shake(.05)}put(x,C1[0]+h[0]*mix(1.9,1,j),C1[1]+h[1]*mix(1.9,1,j),h[3],'fall',i%3?'happy':'dizzy',h[2]+Math.sin(j*Math.PI)*.9+Math.sin(X.time()*9+i)*.03)}})}
    view([0,C1[1],lazy?1.3:1.2],[.35,-1,.34],lazy?4:7.2,5.8,.07);if(lazy?v>3.2:all&&(a.e=(a.e||0)+DT)>1.6)next()}a.k=1}},
// 連霸多的一幕：大家用走的去疊
lazy:{t:()=>S.o.st+' 連霸的疊法',in(a){a.n=0;cap.textContent=`第 ${S.o.st} 年了，大家已經懶得衝`;a.L=shuf(TX.lazy)},st(a){const L=us();let all=1;L.forEach((x,i)=>{const s=i*.38,h=pile[i],g=[(i%2?1:-1)*(3.6+(i%4)*.5),C[1]-1+(i%4)*.8],r=cl((a.t-s)/2.4),j=cl((a.t-s-2.4)/.9);if(j<1)all=0;if(r<1)put(x,mix(g[0],C[0]+h[0]*1.5,r),mix(g[1],C[1]+h[1]*1.5,r),C,r>0?'walk':'idle',i%3?'normal':'smirk');else put(x,C[0]+h[0]*mix(1.5,1,j),C[1]+h[1]*mix(1.5,1,j),h[3],j>.3?'fall':'bow',i%3?'normal':'smirk',h[2]*j,.07)});
  const k=Math.floor(a.t/2.3);if(k!==a.n&&k<4){a.n=k;say(L[(k*3+1)%L.length],a.L[k],2)}view([0,C[1],1.1],[-.3,-1,.3],6.8,4.6,.1);if(all&&(a.e=(a.e||0)+DT)>1.5)next()}},
// 灑彩帶：看台變成球隊的顏色，大螢幕打出總冠軍
paper:{t:'灑彩帶',in(){setMood(1)},st(a){confetti(1);const L=us();L.forEach((x,i)=>{const r=i<6?0:1,n=r?5:6;put(x,(i-(r?6:0)-(n-1)/2)*1.25,C[1]+r*1.2,[x.x,C[1]-9],['jump','up','dance','wave'][(i+Math.floor(a.t/1.7))%4],i%4?'happy':'shout')});
  const u=cl(a.t/5),tall=cam.aspect<.8;if(S.o.hs)look([0,C[1]-10.5,1.5],[0,C[1]+3,mix(1.6,3.9,u)],tall?72:50,.08);else look([0,C[1]-11,1.3],[0,C[1]+30,mix(2.2,tall?10:8.5,u)],tall?72:52,.08);if(a.t%1.6<DT)cheer(.9);if(a.t>7)next()}},
// 總教練被拋三次，第三次沒有人接
toss:{t:'拋總教練',in(a){a.k=-1;a.L=S.o.hs?TX.fellH:TX.fell;S.hurt=1},st(a){confetti(!S.o.hs);const c=P.coach,N=pool[0],T1=1.45,k=Math.floor((a.t-.6)/T1),u=((a.t-.6)%T1)/T1,H=[2,2.9,3.9],f=a.t<.6?-1:k;
  const gone=f>2||f===2&&u>.38;if(f>=0&&f<3&&a.k!==f){a.k=f;sfx('throw');cheer(.6+f*.3);toast(['一！','二！','三！'][f],[],800)}
  if(f<3){const z=f<0?1.15:1.15+4*u*(1-u)*(H[f]-1.15);put(c,.95,C[1],Math.PI/2,'fall',f>1&&u>.5?'shout':'happy',f>1?u<.5?z:mix(H[2],0,cl((u-.5)*2)**2):z,.3);if(f===2&&u>.5&&!a.w){a.w=1;say(c,'人呢？',.8)}}
  else{if(!a.d){a.d=1;sfx('bat');noise(90,1,1.6,.001,.4);burst(0,C[1],8,7,.3);shake(.3);toast('沒接到…',[S.o.hs?'大家跑去看獎盃了':'大家跑去搶香檳了'],1700)}put(c,.95,C[1],Math.PI/2,'fall','dizzy',0);P.band.visible=a.t>6.3;if(a.t>6&&!a.s){a.s=1;say(c,pick(a.L),3.4)}}
  N.forEach((x,i)=>{const g=i/8*Math.PI*2+.4,X0=Math.sin(g)*1.45,Y0=C[1]+Math.cos(g)*1.45;if(!gone)put(x,X0,Y0,C,f<0||u>.84||u<.14?'block':'up','happy',0,.35);else{const v=cl((a.t-(.6+T1*2.38))/1.1);put(x,mix(X0,2.5+(i%3)*.7,v),mix(Y0,C[1]+(i-.8)*.6,v),v<1?[9,C[1]]:f>2&&a.t>6.2?C:[9,C[1]],v<1?'run':a.t>6.2?i%2?'laugh':'shrug':'jump',a.t>6.2&&i%3===0?'sorry':'happy')}});
  view(gone&&f>2?[1.35,C[1],1.3]:[0,C[1],2.3],[.1,-1,.16],gone&&f>2?5.8:4.6,gone&&f>2?4.4:5.8,.08);if(a.t>9.6)next()}},
// 舉獎盃：點越快舉越高，舉太久會掉下來砸到死對頭
lift:{t:()=>S.o.hs&&S.o.cup===2?'舉大旗':'舉獎盃',hand:1,in(a){a.h=0;a.hi=0;a.end=0;a.f=0;go.hidden=gau.hidden=false;go.textContent='舉！';cap.textContent='一直按，按越快舉越高';say(pool[1][0],S.o.riv+'：「哼，我來看看而已。」',3,1)},tap(a){if(a.end||a.fall)return;a.h=Math.min(1,a.h+CFG.lift.up);a.n=1;sfx('throw');if(a.h>.3)noise(300+a.h*900,3,.3,.001,.08)},
  st(a){confetti(1);const F=CFG.lift,q=pool[0][0],g=P.cups[S.o.hs?S.o.cup+1:0],r=pool[1][0],rx=1.75;if(!a.fall&&!a.end){a.h=Math.max(0,a.h-F.down*DT);if(a.t>F.max-2&&!a.top)a.h=Math.min(1,a.h+1.2*DT);/* 隊友來幫忙 */
    if(a.h>.8){a.hi+=DT;if(!a.top){a.top=1;cheer(1.5);toast('舉起來了！',[S.o.title],1700);cap.textContent='可以繼續舉，不過手會痠'}}if(a.hi>F.hold&&!a.w&&a.h>.8){a.w=1;cap.textContent='手開始抖了…'}
    if(a.hi>F.drop){a.fall=.001;go.hidden=gau.hidden=true;cap.textContent='';toast('手滑了！',[],900)}else if(a.top&&a.h<.45||a.top&&a.t>F.max+4){a.end=a.t;go.hidden=gau.hidden=true;cap.textContent='舉完了，輕輕放下'}}
  if(a.end)a.h=Math.max(.15,a.h-DT*.5);const sk=a.hi>F.hold&&!a.end?Math.sin(a.t*46)*.045:0;gau.firstChild.style.height=a.h*100+'%';
  put(q,0,C[1],[0,-20],'idle',a.fall?'sorry':a.h>.75?'happy':a.h>.3?'shout':'normal');const up=a.fall?0:a.h,ar=-mix(1.15,2.95,up);q.AL.rotation.set(ar,0,-.22);q.AR.rotation.set(ar,0,.22);q.cur[0]=q.cur[2]=ar;
  g.visible=true;const y=mix(.5,2.55,up),z=mix(.72,.12,up),s=1.15;g.scale.setScalar(s);if(!a.fall){g.position.set(sk+(S.o.hs&&S.o.cup===2?0:0),y,-C[1]+z);g.rotation.set(0,0,sk*1.6)}
  else{const o=a.fall;a.fall+=DT;const u=cl(a.fall/.7);if(u<1){g.position.set(mix(0,rx,u),2.55+2.6*u*(1-u)-.5*u,-C[1]+.15);g.rotation.z=-u*2.6}else{if(!a.hit){a.hit=1;sfx('bat');noise(900,6,1.2,.001,.3);burst(rx,C[1],5,6,2);shake(.16);toast('砸到'+S.o.riv+'了！',[],1500);cheer(1)}const w=cl((a.fall-.7)/.5);g.position.set(rx+w*.95,mix(2.05,.3,w*w),-C[1]+mix(.15,.9,w));g.rotation.z=-2.6-w*2.1;if(w>=1&&!a.s){a.s=1;say(r,pick(TX.hit),2.6,1)}}}
  put(r,rx,C[1],a.hit?-.5:[0,C[1]-1],a.hit?'fall':'hips',a.hit?'dizzy':'smirk');pool[0].slice(1,7).forEach((x,i)=>put(x,(i%2?1:-1)*(1.1+(i>>1)*1.15)-(i%2?0:.3),C[1]+1.9+(i>>1)*.15,[0,C[1]],a.h>.7?'jump':a.h>.3?'up':'wave','happy'));
  view([.35,C[1],2.2],[.05,-1,.08],4.6,6.4,.08);if(a.fall>4||a.end&&a.t>a.end+1.9)next()}},
// 頒 MVP：是玩家就選一句話講
mvp:{t:'頒 MVP',hand:1,in(a){const o=S.o,m=o.mvp;cap.textContent='';toast(o.mvpT||'總決賽 MVP',[m.n],2200);a.q=m.me&&o.me?pool[0][0]:pool[0][m.me?0:2];if(m.me){const L=shuf(TX.mvp).slice(0,3);pk.hidden=false;nx.hidden=true;pk.replaceChildren(...L.map((x,i)=>{const b=document.createElement('button');b.textContent='「'+x[0]+'」';b.dataset.i=i;b.onclick=e=>{e.stopPropagation();if(a.p)return;a.p=x;a.pt=a.t;pk.hidden=true;nx.hidden=false;say(a.q,'「'+x[0]+'」',4);noise(700,1,.5,.01,.3)};return b}));a.k=0}else{a.p=[pick(TX.mate),'全隊笑到站不起來','laugh'];a.pt=1.6;a.auto=1}},
  st(a){confetti(1);P.stand.visible=P.mic.visible=true;P.stand.position.set(0,0,-C[1]);P.mic.position.set(.42,.45,-C[1]+.5);const q=a.q,v=a.p?a.t-a.pt:-1;if(a.auto&&v>0&&!a.s){a.s=1;say(q,a.p[0],3.6)}
  put(q,0,C[1],[0,-20],v>=0&&v<2.4?'point':v>0?'flex':a.t<1.5?'wave':'hips','happy');q.G.position.y=.54;if(v>2&&!a.r){a.r=1;cap.textContent=a.p[1];cheer(a.p[2]==='jump'?1.5:.7)}
  pool[0].filter(x=>x!==q).slice(0,6).forEach((x,i)=>put(x,(i%2?1:-1)*(1.75+(i>>1)*.95),C[1]+.35+(i>>1)*.5,[0,C[1]],v>2?a.p[2]:i%2?'up':'wave',v>2&&/hips|shrug|sad/.test(a.p[2])?'angry':'happy'));put(P.coach,-1.5,C[1]-.9,[0,C[1]],'hips','normal');P.band.visible=!!S.hurt;
  view([0,C[1],cam.aspect>=.8?pk.hidden?2.3:1.6:pk.hidden?1.6:.9],[.12,-1,.1],4.6,6.2,.08);if(v>5)next()}},
// 高中：挖一把紅土帶走
dig:{t:'挖紅土',hand:1,in(a){a.n=0;go.hidden=false;go.textContent='挖！';cap.textContent='挖一把球場的紅土帶回家'},tap(a){if(a.e)return;a.n++;sfx('drop');burst(.5,C[1]-.6,3,0,.35);shake(.04);if(a.n>=CFG.dig){a.e=a.t;go.hidden=true;cap.textContent='';toast('裝滿了！',['放在床頭，阿嬤以為是辣椒粉'],2000);cheer(1)}},
  st(a){const q=pool[0][0],w=pool[2][0],v=a.e?a.t-a.e:0;P.hole.visible=P.jar.visible=true;P.hole.position.set(.5,.045,-C[1]+.6);P.hole.scale.setScalar(.25+Math.min(a.n,9)*.1);P.jar.position.set(-.55,v?1.35:0,-C[1]+.55);P.jar.scale.setScalar(1.5);
  put(q,0,C[1],[v?0:.3,-20],v?'flex':'squat',v>1.8?'sorry':v?'happy':'shout');if(v)P.jar.position.set(.2,2.62,-C[1]+.1);
  pool[0].slice(1,5).forEach((x,i)=>put(x,(i%2?1:-1)*(1.7+(i>>1)*.9),C[1]+.9+(i>>1)*.5,[.5,C[1]-.6],v>1.8?'shrug':a.n>i?'bow':'idle',v>1.8?'sorry':'happy'));
  if(v>1.4){const u=cl((v-1.4)/1.2);put(w,mix(5.5,1.9,u),C[1]-.7,[0,C[1]],u<1?'run':'point','angry');if(u===1&&!a.s){a.s=1;say(w,'場務阿伯：「那是我早上剛鋪平的！」',3,1)}}
  view([.3,C[1],1.35],[.1,-1,.28],4.4,4.2,.08);if(v>5.4)next();if(!a.e&&a.t>14)a.n=CFG.dig-1,ACT.dig.tap(a)}},
// 噴香檳（高中噴汽水）：手指按著滑，噴到總教練會被追
pop:{t:()=>S.o.hs?'噴汽水':'休息室噴香檳',hand:1,in(a){const o=S.o;a.o=o.hs?C:ROOM;a.w=Array(6).fill(0);a.cw=0;a.a=[.5,.5];a.nd=0;cap.textContent='按住畫面，滑到隊友身上噴他';sfx('bat');noise(500,1,1.5,.001,.3);toast('啵！',[],700);for(let i=0;i<150;i++)P.drop.setColorAt(i,K4.set(o.hs?['#ffffff','#ffb066'][i%2]:['#fff6c8','#ffffff','#ffe28a'][i%3]));P.drop.instanceColor.needsUpdate=true},
  st(a){const o=a.o,F=CFG.spray,hs=S.o.hs,b=P.bot[hs?1:0];P.room.visible=!hs;const sx=X.stick();if(sx[0]||sx[1]){a.a[0]=cl(a.a[0]+sx[0]*DT*.9);a.a[1]=cl(a.a[1]-sx[1]*DT*.9)}if(S.ptr)a.a=[...S.ptr];const on=(S.ptr||a.key)&&!a.g,cy=o[1]-4.6;
  if(!a.g)look([o[0],cy,1.75],[o[0],o[1]+2,1.45],cam.aspect<.8?74:52,a.t<.1?1:.2);
  // 隊友：被噴到就躲，噴濕了就投降
  const tall=cam.aspect<.8,sp=tall?.72:1.35;let wet=0;a.w.forEach((w,i)=>{const q=pool[0][i+1],x=o[0]+(i-2.5)*sp+Math.sin(a.t*1.3+i*2)*.3,y=o[1]+(i%2)*1.5-.3,h=a.hit===i;put(q,x,y,[o[0],cy],w>=1?'laugh':h?'dodge':i%3?'dance':'jump',w>=1?'dizzy':h?'shout':'happy');if(w>=1)wet++});
  // 總教練穿西裝走進來
  const c=P.coach;let cx=0,cY=0;if(a.t>F.coach){const u=cl((a.t-F.coach)/2.2);cx=o[0]+mix(tall?3.2:5.5,tall?.5:1.1,u);cY=o[1]-1.5;if(!a.g){put(c,cx,cY,u<1?[-9,cY]:[o[0],cy],u<1?'walk':'hips','normal');if(u===1&&!a.cs){a.cs=1;say(c,'「恭喜大家，那個，不要噴我。」',2.8,1)}}}
  a.hit=-1;a.ch=0;const P2=(x,y,h)=>{tv.set(x,h,-y).project(cam);return[(tv.x*.5+.5),.5-tv.y*.5]},near=q=>{const p=P2(q.x,q.y,1.35);return Math.hypot((p[0]-a.a[0])*cam.aspect,(p[1]-a.a[1])*.75)<F.r*(tall?.62:1)};
  if(on){if(a.t>F.coach+.6&&near(c)){a.ch=1;a.cw+=F.wet*DT*1.4}else for(const i of[0,2,4,1,3,5])if(near(pool[0][i+1])){a.hit=i;if(a.w[i]<1){a.w[i]+=F.wet*DT;if(a.w[i]>=1){cheer(.6);say(pool[0][i+1],pick(['好冰！','我投降！','跑進鼻子了！','隱形眼鏡掉了！']),1.4)}}break}
    for(let n=0;n<2;n++){const d=P.dr[P.di=(P.di+1)%150];tv.set(a.a[0]*2-1,1-a.a[1]*2,.5).unproject(cam).sub(cam.position).normalize();d.t=0;d.p.copy(cam.position).add(VP.set(.28,-.42,-.7).applyQuaternion(cam.quaternion));const e=VP.copy(cam.position).addScaledVector(tv,4.4).sub(d.p);d.v.copy(e).multiplyScalar(1/.42);d.v.y+=7*.21;d.v.x+=rnd(-.9,.9);d.v.y+=rnd(-.9,.9)}if(a.t%.14<DT)noise(3200,.8,.28,.01,.14)}
  // 手上的瓶子
  b.visible=!a.g;VP.set(.28,-.5,-.85).applyQuaternion(cam.quaternion);b.position.copy(cam.position).add(VP);b.quaternion.copy(cam.quaternion);b.rotateX(-.85);b.rotateZ((.5-a.a[0])*.9);b.scale.setScalar(.8);
  if(!a.g){if(wet&&!a.all)cap.textContent=`噴濕 ${wet}／6 個`;if(wet===6&&!a.all){a.all=1;toast('全隊都濕了！',[],1500);cheer(1.3);cap.textContent=a.t<F.coach+3?'總教練還是乾的…':'只剩總教練是乾的…'}if(a.cw>=1){a.g=a.t;cap.textContent='';toast('噴到總教練了！',['快跑！'],1500);say(c,pick(TX.coach),2.4,1)}else if(a.t>F.max||a.all&&a.t>F.coach+9)next()}
  else{/* 被追：往後退，總教練越來越近 */const v=a.t-a.g,u=cl((v-.5)/2.6);put(c,mix(cx,o[0],cl(u*2)),mix(cY,cy+1.5,u*u),[o[0],cy],v<.5?'point':'run','angry');look([o[0]+Math.sin(v*9)*.12,cy,1.75+Math.abs(Math.sin(v*11))*.1],[o[0],o[1],1.6],cam.aspect<.8?74:52,.3);if(u===1&&!a.c){a.c=1;shake(.25);sfx('drop');toast('被抓到了！',[S.o.hs?'罰你把地板拖乾':'西裝的錢從薪水扣'],1900)}if(v>5)next()}}},
// 全隊大合照，存進收藏櫃
photo:{t:'全隊大合照',hand:1,in(a){a.k=4;if(S.J){if(S.i)a.t=1.4;/* 補拍好幾張時，後面的少數幾秒 */S.bg=1;S.mood=-1;setMood(1)}cap.textContent='';nx.hidden=true},st(a){if(a.done)return;confetti(1);const L=[...pool[0],...P.more].slice(1),q=pool[0][0],g=P.cups[S.o.hs?S.o.cup+1:0],f=i=>[C[0],C[1]-12],snap=a.t>3.3;
  const fg=S.o.hs&&S.o.cup===2;put(q,0,C[1]-.5,f(),'flex','happy');g.visible=true;g.scale.setScalar(.95);g.position.set(fg?.62:0,.06,-C[1]+1.25);g.rotation.set(0,0,0);
  L.slice(0,4).forEach((x,i)=>put(x,[-2.15,-1.1,1.1,2.15][i],C[1]-.3,f(),['flex','hips','point','flex'][i],i%2?'smirk':'happy'));L.slice(4,10).forEach((x,i)=>put(x,(i-2.5)*1.02,C[1]+1,f(),['up','wave','jump','up','wave','flex'][i],['happy','shout','happy','smirk','happy','dizzy'][i],.55));
  put(P.coach,-3.2,C[1]-.1,f(),'hips',S.hurt?'sorry':'normal');P.band.visible=!!S.hurt;put(pool[1][0],3.15,C[1]-.1,[9,C[1]-3],'shrug','angry');view([0,C[1],2.15],[0,-1,.1],7.6,5.9,a.t<.1?1:.2);
  const k=Math.ceil(3.3-a.t);if(k<a.k&&k>0&&k<4){a.k=k;cap.textContent='看這邊　'+k;noise(900,8,.6,.001,.1)}if(snap&&!a.snap){cap.textContent='';a.snap=1}}},
// 亞軍：看別人灑彩帶
lose:{t:'亞軍',in(a){setMood(0);toast('差一步…',[S.o.ot+'是冠軍'],2400)},st(a){confetti(1,[0,C[1]+5]);P.bench.visible=true;P.bench.position.set(0,0,-C[1]+6);pool[1].forEach((x,i)=>put(x,(i%4-1.5)*1.5,C[1]+5+(i>>2)*1.4,[x.x,0],['jump','dance','up','wave'][(i+Math.floor(a.t/1.6))%4],'happy'));
  pool[0].slice(0,6).forEach((x,i)=>put(x,(i-2.5)*1.02,C[1]-6.1,[0,C[1]+5],'sit','sorry',0));pool[0].slice(0,6).forEach(x=>x.G.position.y=.42);if(a.t>2.4&&!a.s){a.s=1;say(pool[0][4],pick(TX.lose),3.2)}if(a.t%1.8<DT)cheer(.5,1);
  view([0,C[1]-1,1.9],[.25,-1,.3],6.6,5,.1);if(a.t>7)next()}},
cry:{t:'板凳上',in(a){cap.textContent='有人躲在旁邊偷哭'},st(a){P.bench.visible=true;P.bench.position.set(0,0,-C[1]+6);const L=pool[0].slice(0,5),y=C[1]-6.1;L.forEach((x,i)=>{const c=i===3,h=i===(S.o.me?0:2);if(c)put(x,2.1,y,a.t<3?Math.PI*.5:[0,-20],'sad','sorry');else if(h&&a.t>4.6)put(x,mix(-.4,1.05,cl((a.t-4.6)/1)),y-.55,[2.1,y],a.t<5.6?'walk':'help','normal');else put(x,(i-2)*.95-.6,y,[0,-20],'sit','sorry');if(!c&&!(h&&a.t>4.6))x.G.position.y=.42});
  if(a.t>2.9&&!a.s){a.s=1;cap.textContent='';say(L[3],pick(TX.cry),3)}if(a.t>6.2&&!a.s2){a.s2=1;say(S.o.me?L[0]:L[2],'「明年換我們灑。」',3,1);cheer(.4)}view([.5,y,1.35],[.1,-1,.14],4.5,3.6,.1);if(a.t>9.6)next()}}};
const shuf=L=>{L=[...L];for(let i=L.length;i>1;){const j=Math.random()*i--|0;[L[i],L[j]]=[L[j],L[i]]}return L};
function slotP(i,c,u){return[c[0]+pile[i][0]*u,c[1]+pile[i][1]*u]}
// 看台換成贏家的顏色，掛上大螢幕或紅布條
function setMood(w){const o=S.o;if(S.mood===w)return;S.mood=w;S.bg=1;X.fans(w?1:2,w?o.c:o.oc,w?'#ffd23e':o.oc);tintC(w?o.c:o.oc);const t=w?o.t:o.ot;if(o.hs)word(P.flagS,1040,240,'#e8402f',[['狂賀　'+t,.3,92,'#ffe28a'],['榮獲'+o.title,.72,92]]);else word(P.bigS,1128,480,[w?o.c:o.oc],[[o.title,.37,230,'#ffd23e'],[t,.8,100]])}
/* ==================== 播放 ==================== */
function start(k){wipe();el.querySelectorAll('.pol,.fl').forEach(e=>e.remove());if(S.J){S.o=S.J[S.i];S.o.wear()}const A=ACT[k];S.k=k;S.a={t:0};S.ptr=null;S.sh=0;cs=null;for(const q of all())q.dn=0;nx.hidden=false;nx.textContent=S.i<S.L.length-1?'下一幕':'結束';ttl.textContent=S.J?`補拍 ${S.i+1}／${S.J.length}　${S.o.y}${S.o.title}`:typeof A.t==='function'?A.t():A.t;sk.textContent=S.J?'下次再拍':'全部跳過';P.band.visible=!!S.hurt&&k!=='toss';A.in?.(S.a);scenery()}
// 掛在後面的東西：冠軍是我們就從開場掛到最後，室內看不到
function scenery(){const hs=S.o.hs,on=S.bg;const far=!!on&&/paper|photo/.test(S.k);/* 近的幾幕不掛，字才不會疊在一起 */P.big.visible=far&&!hs;P.flag.visible=far&&hs;/* 大合照裁成橫的，背景的字要放低一點才拍得到 */const ph=S.k==='photo';{const k=ph&&cs?(119-cs[1])/(C[1]-cs[1]):0;P.big.position.y=k?cs[2]+(2.15+1.5-cs[2])*k:24;P.big.scale.setScalar(k?k*6.4/50:1)}P.flag.position.y=ph?-.75:0;P.track.visible=hs}
function next(){if(!S)return;if(S.i>=S.L.length-1)return finish();start(S.L[++S.i])}
function close(){wipe();P.band.visible=false;el.hidden=true;el.querySelectorAll('.pol,.fl').forEach(e=>e.remove());for(const q of all())q.cur=[0,.15,0,.15,0,0,0,0,0,0];S=null;toast('')}
function finish(){const cb=S.cb;close();DL.free();cb()}
function run(o,cb){props();S={o,cb,i:0,L:o.win?['out',...(o.st>1?['lazy']:[]),'paper','toss','lift',o.hs?'dig':'mvp','pop','photo']:['lose','cry'],k:'',hurt:0,mood:-1};if(o.win&&!o.hs)word(P.sign,820,192,[o.c],[[o.title,.5,130,'#ffd23e']]);
  DL.host({step,draw,show:v=>{el.hidden=!v||!S},ptr:()=>false,key,drop:close});el.hidden=false;start(S.L[0])}
/* 補拍：只演大合照那一幕，一個冠軍拍一張。J 每一格跟 run 的 o 一樣，多一個 wear()（換成那一年的球衣） */
function album(J,cb){props();S={o:J[0],J,cb,i:0,L:J.map(()=>'photo'),k:'',hurt:0,mood:-1};DL.host({step,draw,show:v=>{el.hidden=!v||!S},ptr:()=>false,key,drop:close});el.hidden=false;start('photo')}
// 還沒有照片的冠軍，舊的在前。T 一格是 {y 哪一年的文字, title, own 同一個人（傳家以後櫃子裡有上一代的照片）}；放不下的先補最近的
function lack(k,T){const L=photos(k),n=CFG.photo.max-L.length;return n>0?T.filter(t=>!L.some(p=>p.y===t.y&&p.t.split('　')[0]===t.title&&mine(p,t.own))).slice(-n):[]}
const mine=(p,own)=>!own||p.n[0]===own,ord=p=>{const i='一二三'.indexOf((/^高中(.)/.exec(p.y)||[])[1]||'x');return i<0?10+(+(/\d+/.exec(p.y)||[0])[0]):i};
const again=n=>n?`<button class="pha" data-phx>補拍以前的大合照（${n} 張）</button>`:'';
let bad=0;function step(){if(!S)return;S.a.t+=DT;stepFx();stepDrop();S.sh*=.9;try{ACT[S.k].st(S.a);if(S)scenery();bad=0}catch(e){console.error(e);if(++bad>5){bad=0;next()}}}
function draw(){if(!S||!cs)return;const k=S.sh||0;cam.position.set(cs[0]+rnd(-k,k),Math.max(.5,cs[2]+rnd(-k,k)),-cs[1]);cam.up.set(0,1,0);tv.set(cs[3],cs[5],-cs[4]);cam.lookAt(tv);cam.updateMatrixWorld();dome.position.copy(cam.position);const s=S.k==='pop'&&!S.o.hs?ROOM:C;sun.target.position.set(s[0],.8,-s[1]);sun.position.set(s[0]-7,17,-s[1]+9);
  for(const b of says){if(b.q){b.t-=DT;if(b.t<0||!b.q.G.visible)b.q=null}const on=!!b.q;el.classList.toggle('g',!gau.hidden);if(b.e.hidden===on)b.e.hidden=!on;if(on){tv.copy(b.q.G.position);tv.y+=b.q.pose==='fall'?1.3+b.q.z:b.q.pose==='sit'?1.9:2.75;tv.project(cam);const w=b.e.offsetWidth,h=b.e.offsetHeight,x=cl((tv.x*.5+.5)*innerWidth-w/2,10,innerWidth-w-10),y=cl((.5-tv.y*.5)*innerHeight-h,70,innerHeight-240);b.e.style.transform=`translate(${x|0}px,${y|0}px)`}}
  ren.render(S3,cam);if(S.a.snap&&!S.a.done){S.a.done=1;shot()}}
/* 拍照：把剛畫好的畫面中間那一塊縮小存成圖 */
function shot(){const o=S.o,F=CFG.photo,src=ren.domElement,w=Math.min(src.width,src.height*F.w/F.h),h=w*F.h/F.w,c=document.createElement('canvas');c.width=F.w;c.height=F.h;c.getContext('2d').drawImage(src,(src.width-w)/2,(src.height-h)/2,w,h,0,0,F.w,F.h);const p={y:o.y,t:o.title+(o.st>1?'　'+o.st+' 連霸':''),n:o.names.slice(0,10),s:o.t,i:c.toDataURL('image/jpeg',F.q)};if(S.J)p.q=1;
  sfx('glove');noise(4000,2,.8,.001,.12);const f=document.createElement('div');f.className='fl';const d=document.createElement('div');d.className='pol';d.append(card(p));const b=document.createElement('button');b.textContent=S.J&&S.i<S.J.length-1?'拍下一張':o.keep?'收進'+(o.keep==='sea'?'獎盃室':'收藏櫃'):'好了';b.onclick=e=>{e.stopPropagation();if(S)next()};d.append(b);el.append(d,f);if(o.keep)keep(o.keep,p,o.own)}
function card(p){const d=document.createElement('div'),i=new Image,b=document.createElement('b'),s=document.createElement('span');i.src=p.i;i.alt='全隊大合照';b.textContent=p.y+p.t;s.textContent=who(p);d.append(i,b,s);return d}
// 補拍的不知道當年有哪些隊友，不寫名單，也註明是補拍的
const who=p=>p.s+'：'+(p.q?(p.n[0]?p.n[0]+'和':'全隊')+(p.n[0]?'隊友們':'')+'（補拍）':p.n.join('、'));
// 照片另外存一格，存不下就把舊的拿掉，不會影響存檔
const photos=k=>store.get('photo',{})[k]||[];
function keep(k,p,own){const A=store.get('photo',{}),L=A[k]=[...(A[k]||[])];let j=L.length;if(p.q)while(j&&mine(L[j-1],own)&&ord(L[j-1])>ord(p))j--;/* 補拍的照年份插進去 */L.splice(j,0,p);while(L.length>CFG.photo.max)L.splice(1,1);for(;;){try{localStorage.setItem('grass3d_photo',JSON.stringify(A));return}catch{if(L.length<2)return;L.splice(L.length>2?1:0,1)}}}
function forget(k){const A=store.get('photo',{});delete A[k];store.set('photo',A)}
/* ==================== 操作 ==================== */
const pt=e=>[e.clientX/innerWidth,e.clientY/innerHeight];
el.addEventListener('pointerdown',e=>{X.snd();if(!S||e.target.closest('button,.pk,.pol'))return;const A=ACT[S.k];if(S.k==='pop'){S.ptr=pt(e);S.pid=e.pointerId;try{el.setPointerCapture(e.pointerId)}catch{}}else if(A.tap)A.tap(S.a);else if(!A.hand&&S.a.t>.5)next()});
el.addEventListener('pointermove',e=>{if(S?.ptr&&e.pointerId===S.pid)S.ptr=pt(e)});for(const k of['pointerup','pointercancel'])el.addEventListener(k,e=>{if(S&&e.pointerId===S.pid)S.ptr=null});
go.onpointerdown=e=>{e.preventDefault();e.stopPropagation();X.snd();if(S)ACT[S.k].tap?.(S.a)};nx.onclick=()=>{if(S&&S.a.t>.3)next()};sk.onclick=()=>{if(S)finish()};
function key(e){if(!S||e.repeat)return;if(e.code==='Space'||e.code==='KeyJ'||e.code==='Enter'){if(e.target?.closest?.('#pty button'))return;e.preventDefault();const A=ACT[S.k];if(S.k==='pop')S.a.key=!S.a.key;else if(A.tap)A.tap(S.a);else if(S.a.done)next();else if(!A.hand&&S.a.t>.5)next()}const n=+(/^Digit([1-3])$/.exec(e.code)||[])[1];if(n&&S&&!pk.hidden)pk.children[n-1]?.click()}
/* 收藏櫃和獎盃室的照片牆。sel 是正在看第幾張 */
function wall(k,sel){const L=photos(k);if(!L.length)return'';const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),p=L[sel];return`<div class="phw">${L.map((x,i)=>`<button data-pho="${i}" aria-pressed="${i===sel}"><img src="${x.i}" alt="">${esc(x.y+x.t)}</button>`).reverse().join('')}</div>${p?`<div class="php"><img src="${p.i}" alt="全隊大合照"><b>${esc(p.y+p.t)}</b><span>${esc(who(p))}</span></div>`:''}`}
{const c=document.createElement('style');c.textContent=`.phw{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:9px}.phw button{background:#fff!important;color:var(--ink)!important;border:3px solid var(--ink)!important;border-radius:8px!important;padding:5px 5px 7px!important;font-weight:700;font-size:13px;line-height:1.3}.phw button[aria-pressed=true]{background:var(--sun)!important}.phw img{display:block;width:100%;border-radius:3px;margin-bottom:4px}.pha{display:block;width:100%;min-height:48px;margin:0 0 9px!important;background:var(--sun)!important;color:var(--ink)!important;border:3px solid var(--ink)!important;border-radius:12px!important;font-weight:900;font-size:17px}.php{margin-top:9px;background:#fff;color:var(--ink);border:3px solid var(--ink);border-radius:10px;padding:10px;text-align:center;font-weight:700;font-size:15px;line-height:1.45}.php img{display:block;width:100%;max-width:480px;margin:0 auto 8px;border-radius:4px}.php b{display:block;font-size:19px;font-weight:900}`;document.head.append(c)}
return{CFG,run,album,lack,again,wall,photos,forget,get s(){return S},next}};
