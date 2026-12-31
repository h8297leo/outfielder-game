/* 特殊賽才有的小場面，畫面和操作都自己來。index.html 建好 duel.js 之後呼叫 makeScenes(共用工具)。
   DL.host(場面) 會把畫面和操作交給它，場面用完叫 DL.free() 交還。場面要有 step、draw、show(v)，ptr、press、key 可以沒有。
   目前有：fan 球迷接殺日（你坐在看台上接球）、derby 全壘打大賽換對手打，你在看台上搶球、menu 觀眾點菜、judge 壘間判決 */
window.makeScenes=function(X){
const{T,V,cam,ren,S3,rnd,pick,cl,mix,hyp,DT,opt,$,toast,cheer,sfx,noise,sun,dome,DG,DL}=X,{guy,pose}=DG.kit;
/* ==================== 可以調整的數值 ==================== */
const CFG={
  // 球迷接球：T 球飛幾秒、hint 飛到幾成才看得到落點、r 手伸出去接得到的範圍、win 按「接」的時間誤差、v 移動速度、push 被旁邊的人擠開的力道
  fan:{T:{foul:2.9,hr:3.5},hint:{easy:.42,mid:.55,pro:.66},r:{easy:.42,mid:.32,pro:.26},win:{easy:.17,mid:.12,pro:.09},v:2.6,push:3.2,body:.62,reach:1.05}, // body 站著的人擋住多寬、reach 踢得到多遠
  /* 全壘打大賽的對手：wall 全壘打被外野手沒收的機率、mine 飛到你這邊看台的機率、fan 飛到別邊時被那邊球迷接走的機率、
     sim 你不去接、自動打完時全壘打被接走的機率、out 出局的球飛幾秒、far 飛到別邊的球飛幾秒 */
  derby:{wall:.08,mine:.75,fan:.13,sim:.25,out:1.5,far:2.6},
  judge:4 // 壘間判決有幾秒可以想
};
const dif=()=>X.dif(),css=document.createElement('style');css.textContent=`
#scn{position:fixed;inset:0;pointer-events:none;z-index:1}#scn button{pointer-events:auto;position:absolute;right:max(18px,env(safe-area-inset-right,0px));bottom:calc(30px + var(--sb));width:122px;height:122px;border-radius:50%;border:5px solid var(--ink);box-shadow:0 6px 0 var(--ink);background:var(--sun);font-weight:900;font-size:30px;touch-action:none}#scn button:active{transform:translateY(4px);box-shadow:none}
#scn>b{position:absolute;top:44%;background:var(--sun);border:4px solid var(--ink);border-radius:16px;box-shadow:0 5px 0 var(--ink);padding:6px 14px;font-size:26px;font-weight:900;animation:arw .5s infinite alternate}#scn>b.l{left:max(14px,env(safe-area-inset-left,0px))}#scn>b.r{right:max(14px,env(safe-area-inset-right,0px))}@keyframes arw{to{transform:scale(1.08)}}
#scn p{position:absolute;left:12px;right:12px;margin:auto;width:fit-content;bottom:calc(172px + var(--sb));background:var(--ink);color:#fff;border-radius:9px;padding:3px 12px;font-weight:700;font-size:15px;text-align:center}
@media(orientation:landscape) and (max-height:560px){#scn:not([hidden])~#toast{top:calc(6px + var(--st))}#scn:not([hidden])~#toast b{font-size:32px}#scn button{width:104px;height:104px}#scn p{bottom:calc(14px + var(--sb))}}
@media(orientation:landscape){#scn p{bottom:calc(14px + var(--sb))}}
@media(orientation:portrait){#scn.pad p{bottom:calc(204px + var(--sb))}}
#scn h3{position:absolute;margin:0;left:max(12px,env(safe-area-inset-left,0px));top:calc(10px + var(--st));max-width:calc(100% - 136px);background:var(--paper);border:3px solid var(--ink);border-radius:14px;box-shadow:0 4px 0 var(--ink);padding:4px 14px;font-size:17px;line-height:1.3;font-weight:900}#scn h3 b{font-size:21px}
#scn button.red{background:var(--red);color:#fff}
#spd{position:fixed;z-index:1;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(26px + var(--sb));pointer-events:none}#spd button{pointer-events:auto;touch-action:none;border:3px solid var(--ink);background:var(--paper);box-shadow:0 4px 0 var(--ink);font-weight:900;font-size:18px}#spd button.on{background:var(--sun)}#spd.f button{height:72px;padding:0 18px;border-radius:18px;background:#bfe6fb}
#jd{position:fixed;z-index:4;left:12px;right:12px;margin:auto;width:min(440px,calc(100% - 24px));bottom:calc(20px + var(--sb));padding:10px 14px 14px;text-align:center}#jd>b{display:block;font-size:23px;font-weight:900;line-height:1.25}#jd span{font-weight:700;font-size:15px}#jd u{display:block;height:10px;margin:6px 0 10px;border:3px solid var(--ink);border-radius:8px;overflow:hidden}#jd i{display:block;height:100%;background:var(--red)}#jd div{display:grid;grid-template-columns:1fr 1fr;gap:10px}#jd button{min-height:64px;border:3px solid var(--ink);border-radius:16px;box-shadow:0 4px 0 var(--ink);font-weight:900;font-size:24px;background:#bfe6fb;touch-action:none}#jd button:first-child{background:var(--red);color:#fff}@media(orientation:landscape) and (max-height:560px){#jd{bottom:calc(8px + var(--sb));padding:6px 12px 10px}#jd button{min-height:50px}}
#mnu{position:fixed;inset:0;z-index:1;display:flex;flex-direction:column;align-items:center;gap:8px;padding:calc(108px + var(--st)) 14px calc(20px + var(--sb));text-align:center}#mnu[hidden]{display:none}#mnu h2{color:#fff;font-size:32px;line-height:1.15;-webkit-text-stroke:7px var(--ink);paint-order:stroke fill}#mnu p{background:var(--ink);color:#fff;border-radius:9px;padding:3px 12px;font-weight:700;font-size:15px}#mnu>u{width:min(420px,100%);height:14px;border:3px solid var(--ink);border-radius:8px;background:var(--paper);overflow:hidden}#mnu>u i{display:block;height:100%;background:var(--red)}
#mnu div{margin-top:auto;width:min(420px,100%);display:grid;gap:11px}#mnu button{padding:9px 14px 11px;border:4px solid var(--ink);border-radius:18px;background:var(--paper);box-shadow:0 5px 0 var(--ink);touch-action:none;text-align:center}#mnu button:active{transform:translateY(4px);box-shadow:none}#mnu b{display:block;font-size:23px;font-weight:900;line-height:1.25}#mnu span{display:block;font-size:14px;font-weight:700}#mnu em{display:block;height:12px;margin-top:6px;border:2px solid var(--ink);border-radius:7px;background:#dfeaf0;overflow:hidden}#mnu em i{display:block;height:100%;background:var(--sun)}#mnu .on{background:var(--sun)}#mnu .on em i{background:var(--red)}#mnu .no{opacity:.4}
@media(orientation:landscape){#mnu{padding-top:calc(12px + var(--st))}#mnu div{grid-template-columns:repeat(3,1fr);width:min(900px,100%)}}`;document.head.append(css);
const el=document.createElement('div');el.id='scn';el.hidden=true;el.innerHTML='<p></p><b hidden></b><h3 hidden></h3><button></button>';$('hud').before(el);const tip=el.firstChild,arw=el.children[1],bar=el.children[2],btn=el.lastChild;
const root=new T.Group();root.visible=false;S3.add(root);
const mat=(c,o=1)=>X.flat({color:c,transparent:true,opacity:o,depthTest:false,depthWrite:false,side:T.DoubleSide});
const ball=X.ball.clone(true),ring=new T.Mesh(new T.RingGeometry(.84,1,40),mat('#ffd23e')),mark=new T.Mesh(new T.RingGeometry(.8,1,40),mat('#ff5a45')),hands=[X.mitt.clone(true)];ring.renderOrder=20;mark.renderOrder=21;root.add(ball,ring,mark,...hands);
const near=[0,1,2,3].map(i=>guy(i%2,i));near.forEach(q=>q.G.visible=false);
const tv=V(0,0,0);let sc=null;
const finish=v=>{const s=sc;sc=null;el.hidden=pad.hidden=true;root.visible=false;for(const q of near)q.G.visible=false;toast('');DL.free();s.cb(v)};

/* ==================== 球迷接殺日 ====================
   座標跟場地一樣。c 是你的座位，r 是面向本壘時的右手邊，px 是你往右移了幾公尺，tx 是球會落在哪。
   k 是 foul 界外球或 hr 全壘打 */
function fan(o,cb){const C=CFG.fan,k=o.k,a=o.a??(k==='hr'?rnd(-36,36):pick([-1,1])*rnd(58,72))*Math.PI/180,ux=Math.sin(a),uy=Math.cos(a),R=X.fence(ux,uy)+4.2,h=5.65;
  sc={cb,k,o,end:o.end,t:-(o.wait||0),T:o.T||C.T[k],c:[ux*R,uy*R],f:[-ux,-uy],r:[-uy,ux],h,px:0,vx:0,tx:pick([-1,1])*rnd(.7,2.1),tz:rnd(2.05,2.6),cv:0,hi:k==='hr'?30:24,wind:0,nx:rnd(.9,1.3),at:0,done:0,snap:1,
    nb:[-1.25,1.2,-2.5,2.45].map((x,i)=>({x,q:near[i],k:0})),pad:fanKick,kd:0};
  sc.cv=Math.sign(sc.tx)*rnd(3,9);/* 球從會落下的那一邊飛過來，看球就知道左右 */
  pad.className='f';pad.innerHTML='<button data-m="kick">踢開</button>';btn.hidden=pad.hidden=!!o.end;
  el.hidden=false;bar.hidden=!o.bar;bar.innerHTML=o.bar||'';tip.hidden=!!o.end;tip.textContent='照箭頭移到紅圈，擋路就踢開，球到按「接！」';btn.textContent='接！';
  DL.host({step,draw,show:v=>{el.hidden=!v||!sc;pad.hidden=el.hidden||!!sc.end},ptr,press,key:e=>{if(e.code==='Space'||e.code==='KeyJ'){e.preventDefault();press()}if(e.code==='KeyK'||e.code==='KeyF')fanKick()},drop(){sc=null;el.hidden=pad.hidden=true;root.visible=false;for(const q of near)q.G.visible=false}});
  sc.fly=()=>{sfx('bat');if(!o.end){cheer(.8,k==='hr');toast(o.h||(k==='hr'?'全壘打往看台飛！':'界外球飛進看台！'),['你是球迷，接到就算出局'],1700)}};
  if(sc.t<0){toast(...(o.pre||['']))}else sc.fly()}
// 世界座標：x 是往右幾公尺，f 是往前幾公尺，z 是離地板的高度
const pt=(x,f,z)=>[sc.c[0]+sc.r[0]*x+sc.f[0]*f,sc.c[1]+sc.r[1]*x+sc.f[1]*f,sc.h+z];
function at(u){u=Math.max(0,u);if(sc.end){const[x,y,z,h]=sc.end;return[x*u,y*u,mix(1,z,u)+4*u*(1-u)*h]}const e=pt(sc.tx,1.6,sc.tz),w=4*u*(1-u),s=Math.sin(u*Math.PI)*sc.cv;return[mix(0,e[0],u)+sc.r[0]*s,mix(0,e[1],u)+sc.r[1]*s,mix(1,e[2],u)+w*sc.hi]}
// 擋路的球迷：站著的人過不去，踢開才能走。只踢得到身邊的人，兩邊都有人就踢你要去的那一邊
const inWay=s=>{const l=s.nb.filter(n=>!n.k&&Math.abs(n.x-s.px)<CFG.fan.reach),d=Math.sign(s.mv||s.tx-s.px);return l.find(n=>Math.sign(n.x-s.px)===d)||l[0]};
function fanKick(){const s=sc;if(!s||s.end||s.done||s.at||s.t<.3||s.kd>0)return;s.kd=.35;sfx('throw');const n=inWay(s);if(!n)return toast('旁邊沒有人',[],500);n.k=s.t;n.s=Math.sign(n.x-s.px)||1;sfx('bat');cheer(.4);toast(pick(['踢開！','讓開！','借過！']),[],600)}
function press(){if(!sc||sc.end||sc.at||sc.done||sc.t<.5)return;sc.at=sc.t;sfx('throw')}
function ptr(t,e){if(e.pointerType==='mouse'){if(t==='down')press();if(t==='move')sc.mx=(e.clientX/innerWidth-.5)*2;return}return true}
function step(){const s=sc,C=CFG.fan;if(!s)return;const t0=s.t;s.t+=DT;if(t0<0&&s.t>=0)s.fly();const u=s.t/s.T;
  let v=X.stick()[0]*C.v;if(!v&&s.mx!==undefined&&matchMedia('(pointer:fine)').matches)v=cl((s.mx*2.4-s.px)*4,-1,1)*C.v;
  // 旁邊的人也想接，會把你擠開
  if(!s.done&&s.t>s.nx&&u<.9){s.nx=s.t+rnd(.75,1.25);const l=s.nb.filter(n=>!n.k&&Math.abs(n.x-s.px)<C.reach);if(l.length){s.wind=-Math.sign(pick(l).x-s.px)*rnd(.7,1)*C.push;s.bump=.35;sfx('drop')}}
  s.bump=(s.bump||0)-DT;s.wind*=.93;s.kd-=DT;s.mv=Math.abs(v)>.3?v:0;if(!s.at){const lo=Math.max(-2.6,...s.nb.filter(n=>!n.k&&n.x<s.px).map(n=>n.x+C.body)),hi=Math.min(2.6,...s.nb.filter(n=>!n.k&&n.x>s.px).map(n=>n.x-C.body));s.px=cl(s.px+(v+s.wind)*DT,Math.min(lo,s.px),Math.max(hi,s.px))}{const b=pad.firstChild;if(b)b.classList.toggle('on',!s.done&&!!inWay(s)&&Math.sign(inWay(s).x-s.px)===Math.sign(s.tx-s.px)&&Math.abs(s.tx-s.px)>C.r[dif()])}
  if(s.end){if(!s.done&&s.t>s.T){s.done=s.t;const[h,l,g]=s.o.land;sfx(g?'glove':'drop');cheer(g?.4:.9,!g);toast(h,l,1300)}if(s.done&&s.t>s.done+1.15)finish(false);return}
  if(!s.done&&(s.at?s.t>=Math.max(s.T,s.at)+.02||s.at<s.T-.35&&s.t>s.T:s.t>s.T+C.win[dif()])){const e=s.at?Math.abs(s.at-s.T):9,d=Math.abs(s.px-s.tx),ok=e<=C.win[dif()]&&d<=C.r[dif()];s.done=s.t;s.ok=ok;sfx(ok?'glove':'drop');cheer(ok?1.2:.4,!ok);
    toast(ok?'接到了！':'沒接到…',[ok?s.o.ok||'打者出局！':!s.at?'要按「接！」':d>C.r[dif()]?'站的位置差 '+(d-C.r[dif()]+.1).toFixed(1)+' 公尺':s.at<s.T?'太早伸手':'太晚伸手',...(ok?[]:[s.k==='hr'?'全壘打照算':'只是界外球，打者繼續打'])],1900);tip.hidden=true}
  if(s.done&&s.t>s.done+1.7){tip.hidden=false;finish(s.ok)}}
// 球在你的左邊還是右邊，從一開始就用箭頭講（作者要的）。走到差不多的位置就收起來
function arrow(s){const d=s.tx-s.px,h=s.end||s.t<0||s.done||!!s.at||Math.abs(d)<CFG.fan.r[dif()]*.9,c=d<0?'l':'r';if(arw.hidden!==h)arw.hidden=h;if(!h&&arw.className!==c){arw.className=c;arw.textContent=d<0?'◀ 往左':'往右 ▶'}}
function draw(){const s=sc;if(!s)return;arrow(s);const tall=cam.aspect<.8,u=s.t/s.T,b=at(Math.min(u,1)),e=pt(s.px,-1.3,1.75);root.visible=true;
  cam.position.set(e[0],e[2],-e[1]);if(s.bump>0)cam.position.y+=Math.sin(s.bump*40)*.03;
  tv.set(b[0],b[2],-b[1]).sub(cam.position);const up=Math.min(.75,Math.atan2(tv.y,Math.hypot(tv.x,tv.z))),fw=[s.f[0],s.f[1]],ya=cl(Math.atan2(tv.x*s.r[0]-tv.z*s.r[1],tv.x*fw[0]-tv.z*fw[1]),-.3,.3)*(u>.8?cl((1-u)*5):1),p=u>.75||s.done?mix(up,.16,cl((u-.75)/.15)):up;s.yaw=s.snap?ya:s.yaw+(ya-s.yaw)*.15;s.pit=s.snap?p:s.pit+(p-s.pit)*.16;s.snap=0;
  const cx=fw[0]*Math.cos(s.yaw)+s.r[0]*Math.sin(s.yaw),cy=fw[1]*Math.cos(s.yaw)+s.r[1]*Math.sin(s.yaw);tv.set(cam.position.x+cx*Math.cos(s.pit),cam.position.y+Math.sin(s.pit),cam.position.z-cy*Math.cos(s.pit));cam.up.set(0,1,0);cam.lookAt(tv);const fv=tall?70:56;if(cam.fov!==fv){cam.fov=fv;cam.updateProjectionMatrix()}cam.updateMatrixWorld();dome.position.copy(cam.position);sun.target.position.set(s.c[0],s.h,-s.c[1]);
  // 旁邊的球迷：球快到時一起跳起來搶
  for(const n of s.nb){const q=n.q;if(n.k){const w=Math.min(1,(s.t-n.k)/.35),g=pt(n.x+n.s*.9*w,1.9,0);q.x=g[0];q.y=g[1];q.z=0;q.pose='fall';q.mood='dizzy';pose(q,.3);q.G.position.y=s.h-.55-.35*w;continue}const g=pt(n.x+(s.bump>0&&Math.sign(s.wind)!==Math.sign(n.x)?Math.sign(-n.x)*.35:0),1.9,0);q.x=g[0];q.y=g[1];q.z=0;q.face=Math.atan2(s.f[0],-s.f[1]);q.pose=s.done?(s.ok?'jump':'sad'):u>.72?'up':u>.3?'wave':'idle';q.mood=s.done&&s.ok?'happy':'shout';q.G.scale.setScalar(1.15);pose(q,.25);q.G.position.y=s.h-.55}
  // 球：漏接就掉到旁邊
  let q=b;if(s.done){const w=s.t-s.done;q=s.ok?0:pt(s.tx+w*1.5*Math.sign(s.tx-s.px||1),1.6+w*.6,Math.max(.1,s.tz+1.2*w-4.9*w*w))}if(s.end&&s.done)q=at(1);if(s.t<0)q=0;ball.visible=!!q;if(q){ball.position.set(q[0],q[2],-q[1]);const d=ball.position.distanceTo(cam.position);ball.scale.setScalar(Math.max(1.2,d*.11));ball.rotation.x-=.3}
  // 落點晚一點才出現，圈圈跟著球縮小
  const H=CFG.fan.hint[dif()],m=pt(s.tx,1.6,s.tz);mark.visible=!s.end&&!s.done&&u>H;ring.visible=mark.visible;for(const o of[mark,ring]){o.position.set(m[0],m[2],-m[1]);o.quaternion.copy(cam.quaternion)}mark.scale.setScalar(CFG.fan.r[dif()]*.62);ring.scale.setScalar(CFG.fan.r[dif()]*.62*(1+3*cl(1-u)/(1-H)));
  const g=hands[0],k=s.at?cl((s.t-s.at)/.09):0,lo=pt(s.px+.12*(1-k),mix(.1,1.5,k),mix(.95,s.tz,k));g.visible=true;g.position.set(lo[0],lo[2],-lo[1]);g.quaternion.copy(cam.quaternion);g.rotateX(mix(-.7,-.15,k));g.scale.setScalar(mix(1.9,2.6,k));if(s.ok){ball.visible=true;ball.position.copy(g.position);ball.scale.setScalar(1.7);tv.set(0,.02,.2).applyQuaternion(g.quaternion);ball.position.add(tv)}
  ren.render(S3,cam)}
/* ==================== 全壘打大賽換對手打（作者定的：你是球迷，可以去接他們的全壘打） ====================
   一次一個人，o.n 名字、o.p 每次打出去的機率、o.out 幾次出局、o.top 寫在名字旁邊的小字。打完呼叫 cb(幾支, 你接到幾支)。
   simD 是不去接、直接算完，回傳幾支 */
function simD(p,out){let k=0,o=0;while(o<out)Math.random()<p*(1-CFG.derby.sim)?k++:o++;return k}
function derby(o,cb){const C=CFG.derby,a=rnd(-26,26),L=v=>Math.random()<v,LF=(d,r,z,h)=>{const q=d*Math.PI/180;return[Math.sin(q)*r,Math.cos(q)*r,z,h]};let hr=0,out=0,ct=0,first=1;
  const next=()=>{if(out>=o.out)return cb(hr,ct);
    const c={k:'hr',a,wait:first?1.9:.7,pre:first?[o.n+'上場！',['你在看台上，搶走他的全壘打！'],1700]:[''],bar:`${o.n}${o.top?`<small>　${o.top}</small>`:''}<br>全壘打 <b>${hr}</b>　出局 <b>${out}</b> / ${o.out}`};first=0;
    const O=()=>'出局 '+out+'／'+o.out,off=(h,l)=>{out++;c.land=[h,[...l,O()],1]};
    if(!L(o.p)){const f=L(.6);c.T=C.out;c.end=LF(rnd(-38,38),f?rnd(55,88):rnd(22,40),f?1.5:.2,f?rnd(13,22):rnd(1,3));off(f?'沒飛出去':'滾地球',f?['外野手接走了']:['內野手撿起來了'])}
    else if(L(C.wall)){const d=rnd(-34,34),r=X.fence(Math.sin(d*Math.PI/180),Math.cos(d*Math.PI/180));c.T=C.far;c.end=LF(d,r-.5,3.5,24);off('沒收全壘打！',['外野手跳上牆接走了'])}
    else if(!L(C.mine)){const d=cl(a+(a>0?-1:1)*rnd(24,38),-42,42),r=X.fence(Math.sin(d*Math.PI/180),Math.cos(d*Math.PI/180));c.T=C.far;c.end=LF(d,r+7,7,28);if(L(C.fan))off('那邊的球迷接到了！',['全壘打不算']);else{hr++;c.land=['全壘打！',[L(.5)?'飛到另一邊看台，你搆不到':'另一邊的球迷漏接了'],0]}}
    else{c.ok='全壘打不算，'+o.n+'出局 '+(out+1)+'／'+o.out;return fan(c,ok=>{if(ok){out++;ct++}else hr++;next()})}
    fan(c,next)};next()}
/* ==================== 觀眾點菜 ====================
   o.list 是三種規則 {n,d}，連點其中一個幫它加油，五秒後聲音越大的越容易選中 */
const mnu=document.createElement('div');mnu.id='mnu';mnu.hidden=true;$('hud').before(mnu);
function menu(o,cb){const s=sc={cb,t:0,v:o.list.map(()=>rnd(1,2.4)),add:o.list.map(()=>0),w:o.list.map(()=>rnd(0,6)),pick:-1};
  mnu.innerHTML=`<h2>${o.inn} 局，觀眾點菜！</h2><p>連點你想要的，幫它加油</p><u><i></i></u><div>${o.list.map((x,i)=>`<button data-i="${i}"><b>${x.n}</b><span>${x.d}</span><em><i></i></em></button>`).join('')}</div>`;mnu.hidden=false;cheer(.8);
  const yell=i=>{if(s.pick>=0||!o.list[i])return;s.add[i]+=.34;sfx('glove');if(s.add[i]*3%1<.34)cheer(.25)};
  mnu.onpointerdown=e=>{const b=e.target.closest('button');if(b){e.preventDefault();X.snd();yell(+b.dataset.i)}};
  const hide=()=>{mnu.hidden=true;for(const q of near)q.G.visible=false};
  DL.host({step(){s.t+=DT;const B=mnu.querySelectorAll('button');mnu.querySelector('u i').style.width=cl(1-s.t/5)*100+'%';if(s.pick<0){s.now=s.v.map((v,i)=>v*(1+.25*Math.sin(s.t*3+s.w[i]))*cl(s.t+.3)+s.add[i]);s.now.forEach((v,i)=>B[i].querySelector('em i').style.width=cl(v/7)*100+'%');
      if(s.t>=5){const p=s.v.map((v,i)=>(v+s.add[i])**2);let q=rnd(0,p.reduce((a,b)=>a+b,0));s.pick=Math.max(0,p.findIndex(x=>(q-=x)<0));B.forEach((b,i)=>b.classList.add(i===s.pick?'on':'no'));mnu.querySelector('h2').textContent='就決定是'+o.list[s.pick].n+'！';mnu.querySelector('p').textContent=o.list[s.pick].d;cheer(1.3)}}
      else if(s.t>7){hide();sc=null;DL.free();cb(s.pick)}},
    draw(){const tall=cam.aspect<.8,a=Math.sin(s.t*.35)*.25;cam.position.set(0,1.9,-2);tv.set(Math.sin(a)*10,tall?1.6:2.4,-2-Math.cos(a)*10);cam.up.set(0,1,0);cam.lookAt(tv);const fv=tall?66:50;if(cam.fov!==fv){cam.fov=fv;cam.updateProjectionMatrix()}cam.updateMatrixWorld();dome.position.copy(cam.position);root.visible=false;
      near.forEach((q,i)=>{q.x=(i-1.5)*(tall?1.15:1.9);q.y=7.5+(i%2)*.8;q.z=0;q.face=0;q.pose=['jump','wave','dance','jump'][i];q.mood='shout';q.G.scale.setScalar(1.15);pose(q,.25)});ren.render(S3,cam)},
    show(v){mnu.hidden=!v||!sc},ptr:()=>false,key(e){const n=+(/^Digit([1-3])$/.exec(e.code)||[])[1];if(n)yell(n-1)},drop(){sc=null;hide()}});toast('')}
/* ==================== 自由心證日的壘間判決 ====================
   球到壘包就停下來，讓玩家喊出局或安全。o.n 是地點，o.ang 對手火氣，o.m 差幾秒，o.out 是真正的結果（時間到就照實判），o.b 可以換按鈕文字 */
const jdE=document.createElement('div');jdE.id='jd';jdE.className='box';jdE.hidden=true;$('hud').before(jdE);let jdO=null;
function judge(o,cb){if(jdO)return cb(o.out);jdO={...o,cb,t:0};const b=o.b||[['出局！',''],['安全','']];jdE.innerHTML='<b></b><span></span><u><i></i></u><div><button data-v="1"></button><button data-v="0"></button></div>';txt(jdE.children[0],o.h||o.n+'，你來判！');txt(jdE.children[1],o.s||(o.m<.15?'幾乎同時到，看不清楚':o.out?'球先到':'跑者先到')+'　對手火氣 '+Math.round((o.ang||0)*100)+'%');[...jdE.querySelectorAll('button')].forEach((x,i)=>{x.textContent=b[i][0]});jdE.hidden=false;sfx('glove')}
const jdGo=v=>{if(!jdO||jdO.t<.3)return;const o=jdO;jdO=null;jdE.hidden=true;o.cb(!!v)};
// 每格呼叫：out 是離開比賽，off 是暫停。回傳 true 表示停在判決，其他東西先不要動
function jd(out,off){if(!jdO)return false;if(out){jdO=null;jdE.hidden=true;return false}if(jdE.hidden!==!!off)jdE.hidden=!!off;if(off)return true;jdO.t+=DT;const T=CFG.judge;jdE.querySelector('i').style.width=cl(1-jdO.t/T)*100+'%';if(jdO.t>=T)jdGo(jdO.def??jdO.out);return true}
jdE.onpointerdown=e=>{const b=e.target.closest('button');e.stopPropagation();if(b){e.preventDefault();X.snd();jdGo(+b.dataset.v)}};
addEventListener('keydown',e=>{if(!jdO||jdE.hidden||e.code==='Escape')return;e.stopImmediatePropagation();e.preventDefault();if(e.code==='Digit1')jdGo(1);if(e.code==='Digit2')jdGo(0)},true);
const pad=document.createElement('div'),txt=(e,t)=>{if(e.textContent!==t)e.textContent=t};pad.id='spd';pad.hidden=true;$('hud').before(pad);
pad.onpointerdown=e=>{const b=e.target.closest('button');if(!b||!sc)return;e.preventDefault();X.snd();sc.pad?.(b.dataset.m)};
btn.onpointerdown=e=>{e.preventDefault();X.snd();if(sc)press()};
return{CFG,derby,simD,judge,jd,get jo(){return jdO},fan,menu,get s(){return sc}};
};
