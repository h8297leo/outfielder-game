/* 特殊賽才有的小場面，畫面和操作都自己來。index.html 建好 duel.js 之後呼叫 makeScenes(共用工具)。
   DL.host(場面) 會把畫面和操作交給它，場面用完叫 DL.free() 交還。場面要有 step、draw、show(v)，ptr、press、key 可以沒有。
   目前有：fan 球迷接殺日（你坐在看台上接球） */
window.makeScenes=function(X){
const{T,V,cam,ren,S3,rnd,pick,cl,mix,hyp,DT,opt,$,toast,cheer,sfx,noise,sun,dome,DG,DL}=X,{guy,pose}=DG.kit;
/* ==================== 可以調整的數值 ==================== */
const CFG={
  // 球迷接球：T 球飛幾秒、hint 飛到幾成才看得到落點、r 手伸出去接得到的範圍、win 按「接」的時間誤差、v 移動速度、push 被旁邊的人擠開的力道
  fan:{T:{foul:2.9,hr:3.5},hint:{easy:.42,mid:.55,pro:.66},r:{easy:.42,mid:.32,pro:.26},win:{easy:.17,mid:.12,pro:.09},v:2.6,push:3.2}
};
const dif=()=>opt.dif,css=document.createElement('style');css.textContent=`
#scn{position:fixed;inset:0;pointer-events:none;z-index:1}#scn button{pointer-events:auto;position:absolute;right:max(18px,env(safe-area-inset-right,0px));bottom:calc(30px + var(--sb));width:122px;height:122px;border-radius:50%;border:5px solid var(--ink);box-shadow:0 6px 0 var(--ink);background:var(--sun);font-weight:900;font-size:30px;touch-action:none}#scn button:active{transform:translateY(4px);box-shadow:none}
#scn p{position:absolute;left:12px;right:12px;margin:auto;width:fit-content;bottom:calc(172px + var(--sb));background:var(--ink);color:#fff;border-radius:9px;padding:3px 12px;font-weight:700;font-size:15px;text-align:center}
@media(orientation:landscape) and (max-height:560px){#scn:not([hidden])~#toast{top:calc(6px + var(--st))}#scn:not([hidden])~#toast b{font-size:32px}#scn button{width:104px;height:104px}#scn p{bottom:calc(14px + var(--sb))}}`;document.head.append(css);
const el=document.createElement('div');el.id='scn';el.hidden=true;el.innerHTML='<p></p><button></button>';$('hud').before(el);const tip=el.firstChild,btn=el.lastChild;
const root=new T.Group();root.visible=false;S3.add(root);
const mat=(c,o=1)=>X.flat({color:c,transparent:true,opacity:o,depthTest:false,depthWrite:false,side:T.DoubleSide});
const ball=X.ball.clone(true),ring=new T.Mesh(new T.RingGeometry(.84,1,40),mat('#ffd23e')),mark=new T.Mesh(new T.RingGeometry(.8,1,40),mat('#ff5a45')),hands=[X.mitt.clone(true)];ring.renderOrder=20;mark.renderOrder=21;root.add(ball,ring,mark,...hands);
const near=[0,1,2,3].map(i=>guy(i%2,i));near.forEach(q=>q.G.visible=false);
const tv=V(0,0,0);let sc=null;
const finish=v=>{const s=sc;sc=null;el.hidden=true;root.visible=false;for(const q of near)q.G.visible=false;toast('');DL.free();s.cb(v)};

/* ==================== 球迷接殺日 ====================
   座標跟場地一樣。c 是你的座位，r 是面向本壘時的右手邊，px 是你往右移了幾公尺，tx 是球會落在哪。
   k 是 foul 界外球或 hr 全壘打 */
function fan(o,cb){const C=CFG.fan,k=o.k,a=(k==='hr'?rnd(-36,36):pick([-1,1])*rnd(58,72))*Math.PI/180,ux=Math.sin(a),uy=Math.cos(a),R=X.fence(ux,uy)+4.2,h=5.65;
  sc={cb,k,t:0,T:C.T[k],c:[ux*R,uy*R],f:[-ux,-uy],r:[-uy,ux],h,px:0,vx:0,tx:pick([-1,1])*rnd(.7,2.1),tz:rnd(2.05,2.6),cv:rnd(-9,9),hi:k==='hr'?30:24,wind:0,nx:rnd(.9,1.3),at:0,done:0,snap:1,
    nb:[-1.25,1.2,-2.5,2.45].map((x,i)=>({x,q:near[i]}))};
  el.hidden=false;tip.textContent='左右移動到紅圈，球到的時候按「接！」';btn.textContent='接！';sfx('bat');cheer(.8,k==='hr');
  DL.host({step,draw,show:v=>{el.hidden=!v||!sc},ptr,press,key:e=>{if(e.code==='Space'||e.code==='KeyJ'){e.preventDefault();press()}},drop(){sc=null;el.hidden=true;root.visible=false;for(const q of near)q.G.visible=false}});
  toast(k==='hr'?'全壘打往看台飛！':'界外球飛進看台！',['你是球迷，接到就算出局'],1700)}
// 世界座標：x 是往右幾公尺，f 是往前幾公尺，z 是離地板的高度
const pt=(x,f,z)=>[sc.c[0]+sc.r[0]*x+sc.f[0]*f,sc.c[1]+sc.r[1]*x+sc.f[1]*f,sc.h+z];
function at(u){const e=pt(sc.tx,1.6,sc.tz),w=4*u*(1-u),s=Math.sin(u*Math.PI)*sc.cv;return[mix(0,e[0],u)+sc.r[0]*s,mix(0,e[1],u)+sc.r[1]*s,mix(1,e[2],u)+w*sc.hi]}
function press(){if(!sc||sc.at||sc.done||sc.t<.5)return;sc.at=sc.t;sfx('throw')}
function ptr(t,e){if(e.pointerType==='mouse'){if(t==='down')press();if(t==='move')sc.mx=(e.clientX/innerWidth-.5)*2;return}return true}
function step(){const s=sc,C=CFG.fan;if(!s)return;s.t+=DT;const u=s.t/s.T;
  let v=X.stick()[0]*C.v;if(!v&&s.mx!==undefined&&matchMedia('(pointer:fine)').matches)v=cl((s.mx*2.4-s.px)*4,-1,1)*C.v;
  // 旁邊的人也想接，會把你擠開
  if(!s.done&&s.t>s.nx&&u<.9){s.nx=s.t+rnd(.75,1.25);s.wind=pick([-1,1])*rnd(.7,1)*C.push;s.bump=.35;sfx('drop')}
  s.bump=(s.bump||0)-DT;s.wind*=.93;if(!s.at)s.px=cl(s.px+(v+s.wind)*DT,-2.6,2.6);
  if(!s.done&&(s.at?s.t>=Math.max(s.T,s.at)+.02||s.at<s.T-.35&&s.t>s.T:s.t>s.T+C.win[dif()])){const e=s.at?Math.abs(s.at-s.T):9,d=Math.abs(s.px-s.tx),ok=e<=C.win[dif()]&&d<=C.r[dif()];s.done=s.t;s.ok=ok;sfx(ok?'glove':'drop');cheer(ok?1.2:.4,!ok);
    toast(ok?'接到了！':'沒接到…',[ok?'打者出局！':!s.at?'要按「接！」':d>C.r[dif()]?'站的位置差 '+(d-C.r[dif()]+.1).toFixed(1)+' 公尺':s.at<s.T?'太早伸手':'太晚伸手',...(ok?[]:[s.k==='hr'?'全壘打照算':'只是界外球，打者繼續打'])],1900);tip.hidden=true}
  if(s.done&&s.t>s.done+1.7){tip.hidden=false;finish(s.ok)}}
function draw(){const s=sc;if(!s)return;const tall=cam.aspect<.8,u=s.t/s.T,b=at(Math.min(u,1)),e=pt(s.px,-1.3,1.75),fl=s.done&&!s.ok;root.visible=true;
  cam.position.set(e[0],e[2],-e[1]);if(s.bump>0)cam.position.y+=Math.sin(s.bump*40)*.03;
  tv.set(b[0],b[2],-b[1]).sub(cam.position);const up=Math.min(.75,Math.atan2(tv.y,Math.hypot(tv.x,tv.z))),fw=[s.f[0],s.f[1]],ya=cl(Math.atan2(tv.x*s.r[0]-tv.z*s.r[1],tv.x*fw[0]-tv.z*fw[1]),-.3,.3)*(u>.8?cl((1-u)*5):1),p=u>.75||s.done?mix(up,.16,cl((u-.75)/.15)):up;s.yaw=s.snap?ya:s.yaw+(ya-s.yaw)*.15;s.pit=s.snap?p:s.pit+(p-s.pit)*.16;s.snap=0;
  const cx=fw[0]*Math.cos(s.yaw)+s.r[0]*Math.sin(s.yaw),cy=fw[1]*Math.cos(s.yaw)+s.r[1]*Math.sin(s.yaw);tv.set(cam.position.x+cx*Math.cos(s.pit),cam.position.y+Math.sin(s.pit),cam.position.z-cy*Math.cos(s.pit));cam.up.set(0,1,0);cam.lookAt(tv);const fv=tall?70:56;if(cam.fov!==fv){cam.fov=fv;cam.updateProjectionMatrix()}cam.updateMatrixWorld();dome.position.copy(cam.position);sun.target.position.set(s.c[0],s.h,-s.c[1]);
  // 旁邊的球迷：球快到時一起跳起來搶
  for(const n of s.nb){const q=n.q,g=pt(n.x+(s.bump>0&&Math.sign(s.wind)!==Math.sign(n.x)?Math.sign(-n.x)*.35:0),1.9,0);q.x=g[0];q.y=g[1];q.z=0;q.face=Math.atan2(s.f[0],-s.f[1]);q.pose=s.done?(s.ok?'jump':'sad'):u>.72?'up':u>.3?'wave':'idle';q.mood=s.done&&s.ok?'happy':'shout';q.G.scale.setScalar(1.15);pose(q,.25);q.G.position.y=s.h-.55}
  // 球：漏接就掉到旁邊
  let q=b;if(s.done){const w=s.t-s.done;q=s.ok?0:pt(s.tx+w*1.5*Math.sign(s.tx-s.px||1),1.6+w*.6,Math.max(.1,s.tz+1.2*w-4.9*w*w))}ball.visible=!!q;if(q){ball.position.set(q[0],q[2],-q[1]);const d=ball.position.distanceTo(cam.position);ball.scale.setScalar(Math.max(1.2,d*.11));ball.rotation.x-=.3}
  // 落點晚一點才出現，圈圈跟著球縮小
  const H=CFG.fan.hint[dif()],m=pt(s.tx,1.6,s.tz);mark.visible=!s.done&&u>H;ring.visible=mark.visible;for(const o of[mark,ring]){o.position.set(m[0],m[2],-m[1]);o.quaternion.copy(cam.quaternion)}mark.scale.setScalar(CFG.fan.r[dif()]*.62);ring.scale.setScalar(CFG.fan.r[dif()]*.62*(1+3*cl(1-u)/(1-H)));
  const g=hands[0],k=s.at?cl((s.t-s.at)/.09):0,lo=pt(s.px+.12*(1-k),mix(.1,1.5,k),mix(.95,s.tz,k));g.visible=true;g.position.set(lo[0],lo[2],-lo[1]);g.quaternion.copy(cam.quaternion);g.rotateX(mix(-.7,-.15,k));g.scale.setScalar(mix(1.9,2.6,k));if(s.ok){ball.visible=true;ball.position.copy(g.position);ball.scale.setScalar(1.7);tv.set(0,.02,.2).applyQuaternion(g.quaternion);ball.position.add(tv)}
  ren.render(S3,cam)}
btn.onpointerdown=e=>{e.preventDefault();X.snd();press()};
return{CFG,fan,get s(){return sc}};
};
