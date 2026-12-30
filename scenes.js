/* 特殊賽才有的小場面，畫面和操作都自己來。index.html 建好 duel.js 之後呼叫 makeScenes(共用工具)。
   DL.host(場面) 會把畫面和操作交給它，場面用完叫 DL.free() 交還。場面要有 step、draw、show(v)，ptr、press、key 可以沒有。
   目前有：fan 球迷接殺日（你坐在看台上接球） */
window.makeScenes=function(X){
const{T,V,cam,ren,S3,rnd,pick,cl,mix,hyp,DT,opt,$,toast,cheer,sfx,noise,sun,dome,DG,DL}=X,{guy,pose}=DG.kit;
/* ==================== 可以調整的數值 ==================== */
const CFG={
  // 球迷接球：T 球飛幾秒、hint 飛到幾成才看得到落點、r 手伸出去接得到的範圍、win 按「接」的時間誤差、v 移動速度、push 被旁邊的人擠開的力道
  fan:{T:{foul:2.9,hr:3.5},hint:{easy:.42,mid:.55,pro:.66},r:{easy:.42,mid:.32,pro:.26},win:{easy:.17,mid:.12,pro:.09},v:2.6,push:3.2,body:.62,reach:1.05}, // body 站著的人擋住多寬、reach 踢得到多遠

  // 躲避球：T 對手丟過來幾秒、ramp 每多一個壞球就變快多少、hot 這局每丟一分就變快多少、hint 幾成時出現虛線圈、wide 丟偏的機率、fake 對手做假動作的機率、win 揮棒時間誤差
  // 你丟球時：charge 蓄滿幾秒、ai 打者閃開的機率（球越快越低）、fool 假動作騙到的機率、swing 打者揮棒的機率、aiHit 揮棒打到的機率
  // 板球：T 對手投過來幾秒、on 會打到柱子的機率、slow 慢球機率、win 揮棒時間誤差、ai 對手打到球的機率、run 跑一趟幾秒
  // rope 界線幾公尺、fld 守備的人站多遠、v 守備跑多快、catch 接殺機率、wait 撿到球到丟出去、slowArm 和 arm 傳球多快、var 你打擊時傳回來的誤差
  cricket:{T:{easy:1.25,mid:1.05,pro:.88},on:.6,slow:.2,win:{easy:.2,mid:.155,pro:.12},ai:{easy:.84,mid:.93,pro:.99},run:1.65,rope:60,fld:[21,24,22,25,47,50,47],v:5,catch:.78,wait:.7,slowArm:24,arm:34,var:.3},
  judge:4, // 壘間判決有幾秒可以想
  dodge:{ramp:.86,hot:.96,T:{easy:1.15,mid:.94,pro:.8},hint:{easy:.12,mid:.3,pro:.46},wide:.08,fake:.22,win:{easy:.12,mid:.085,pro:.065},charge:.85,pb:[.32,.13],ai:{easy:.62,mid:.74,pro:.82},fool:.65,swing:.2,aiHit:.4}
};
const dif=()=>opt.dif,css=document.createElement('style');css.textContent=`
#scn{position:fixed;inset:0;pointer-events:none;z-index:1}#scn button{pointer-events:auto;position:absolute;right:max(18px,env(safe-area-inset-right,0px));bottom:calc(30px + var(--sb));width:122px;height:122px;border-radius:50%;border:5px solid var(--ink);box-shadow:0 6px 0 var(--ink);background:var(--sun);font-weight:900;font-size:30px;touch-action:none}#scn button:active{transform:translateY(4px);box-shadow:none}
#scn p{position:absolute;left:12px;right:12px;margin:auto;width:fit-content;bottom:calc(172px + var(--sb));background:var(--ink);color:#fff;border-radius:9px;padding:3px 12px;font-weight:700;font-size:15px;text-align:center}
@media(orientation:landscape) and (max-height:560px){#scn:not([hidden])~#toast{top:calc(6px + var(--st))}#scn:not([hidden])~#toast b{font-size:32px}#scn button{width:104px;height:104px}#scn p{bottom:calc(14px + var(--sb))}}
@media(orientation:landscape){#scn p{bottom:calc(14px + var(--sb))}}
@media(orientation:portrait){#scn.pad p{bottom:calc(204px + var(--sb))}}
#scn button.red{background:var(--red);color:#fff}#shd{position:fixed;z-index:1;left:10px;top:calc(8px + var(--st));width:min(330px,calc(100% - 122px));padding:6px 10px;font-weight:700;font-size:14px;line-height:1.45;font-variant-numeric:tabular-nums;pointer-events:none}#shd b{font-size:19px;font-weight:900}#shd .d{display:inline-flex;gap:3px;margin:0 6px 0 3px;vertical-align:-1px}#shd .d i{width:11px;height:11px;border-radius:50%;background:#cfdbe2}#shd .g .on{background:#2fae5a}#shd .y .on{background:#f0a500}#shd .r .on{background:var(--red)}
#spd{position:fixed;z-index:1;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(26px + var(--sb));pointer-events:none}#spd button{pointer-events:auto;touch-action:none;border:3px solid var(--ink);background:var(--paper);box-shadow:0 4px 0 var(--ink);font-weight:900;font-size:18px}#spd.x{width:204px;height:168px}#spd.x button{position:absolute;width:68px;height:56px;border-radius:15px}#spd.x [data-m=up]{left:68px;top:0}#spd.x [data-m=left]{left:0;top:56px}#spd.x [data-m=right]{left:136px;top:56px}#spd.x [data-m=down]{left:68px;top:112px}#spd button.on{background:var(--sun)}#spd.f button{height:72px;padding:0 18px;border-radius:18px;background:#bfe6fb}
#jd{position:fixed;z-index:4;left:12px;right:12px;margin:auto;width:min(440px,calc(100% - 24px));bottom:calc(20px + var(--sb));padding:10px 14px 14px;text-align:center}#jd>b{display:block;font-size:23px;font-weight:900;line-height:1.25}#jd span{font-weight:700;font-size:15px}#jd u{display:block;height:10px;margin:6px 0 10px;border:3px solid var(--ink);border-radius:8px;overflow:hidden}#jd i{display:block;height:100%;background:var(--red)}#jd div{display:grid;grid-template-columns:1fr 1fr;gap:10px}#jd button{min-height:64px;border:3px solid var(--ink);border-radius:16px;box-shadow:0 4px 0 var(--ink);font-weight:900;font-size:24px;background:#bfe6fb;touch-action:none}#jd button:first-child{background:var(--red);color:#fff}@media(orientation:landscape) and (max-height:560px){#jd{bottom:calc(8px + var(--sb));padding:6px 12px 10px}#jd button{min-height:50px}}
#ckb{position:fixed;z-index:1;left:0;right:0;margin:auto;width:min(330px,calc(100% - 40px));top:calc(120px + var(--st));background:var(--paper);border:3px solid var(--ink);border-radius:12px;padding:5px 10px 8px;font-weight:900;font-size:15px;pointer-events:none}#ckb u{display:block;position:relative;height:14px;margin-top:3px;border-radius:7px;background:#cfdbe2;overflow:hidden}#ckb i{position:absolute;inset:0 auto 0 0}#ckb s{position:absolute;top:0;bottom:0;width:4px;background:var(--ink)}@media(orientation:landscape) and (max-height:560px){#ckb{top:calc(8px + var(--st));left:auto;right:130px;width:260px;margin:0}}
#mnu{position:fixed;inset:0;z-index:1;display:flex;flex-direction:column;align-items:center;gap:8px;padding:calc(108px + var(--st)) 14px calc(20px + var(--sb));text-align:center}#mnu[hidden]{display:none}#mnu h2{color:#fff;font-size:32px;line-height:1.15;-webkit-text-stroke:7px var(--ink);paint-order:stroke fill}#mnu p{background:var(--ink);color:#fff;border-radius:9px;padding:3px 12px;font-weight:700;font-size:15px}#mnu>u{width:min(420px,100%);height:14px;border:3px solid var(--ink);border-radius:8px;background:var(--paper);overflow:hidden}#mnu>u i{display:block;height:100%;background:var(--red)}
#mnu div{margin-top:auto;width:min(420px,100%);display:grid;gap:11px}#mnu button{padding:9px 14px 11px;border:4px solid var(--ink);border-radius:18px;background:var(--paper);box-shadow:0 5px 0 var(--ink);touch-action:none;text-align:center}#mnu button:active{transform:translateY(4px);box-shadow:none}#mnu b{display:block;font-size:23px;font-weight:900;line-height:1.25}#mnu span{display:block;font-size:14px;font-weight:700}#mnu em{display:block;height:12px;margin-top:6px;border:2px solid var(--ink);border-radius:7px;background:#dfeaf0;overflow:hidden}#mnu em i{display:block;height:100%;background:var(--sun)}#mnu .on{background:var(--sun)}#mnu .on em i{background:var(--red)}#mnu .no{opacity:.4}
@media(orientation:landscape){#mnu{padding-top:calc(12px + var(--st))}#mnu div{grid-template-columns:repeat(3,1fr);width:min(900px,100%)}}`;document.head.append(css);
const el=document.createElement('div');el.id='scn';el.hidden=true;el.innerHTML='<p></p><button></button>';$('hud').before(el);const tip=el.firstChild,btn=el.lastChild;
const root=new T.Group();root.visible=false;S3.add(root);
const mat=(c,o=1)=>X.flat({color:c,transparent:true,opacity:o,depthTest:false,depthWrite:false,side:T.DoubleSide});
const ball=X.ball.clone(true),ring=new T.Mesh(new T.RingGeometry(.84,1,40),mat('#ffd23e')),mark=new T.Mesh(new T.RingGeometry(.8,1,40),mat('#ff5a45')),hands=[X.mitt.clone(true)];ring.renderOrder=20;mark.renderOrder=21;root.add(ball,ring,mark,...hands);
const near=[0,1,2,3].map(i=>guy(i%2,i));near.forEach(q=>q.G.visible=false);
const tv=V(0,0,0);let sc=null;
const finish=v=>{const s=sc;sc=null;el.hidden=pad.hidden=true;root.visible=false;for(const q of near)q.G.visible=false;toast('');DL.free();s.cb(v)};

/* ==================== 球迷接殺日 ====================
   座標跟場地一樣。c 是你的座位，r 是面向本壘時的右手邊，px 是你往右移了幾公尺，tx 是球會落在哪。
   k 是 foul 界外球或 hr 全壘打 */
function fan(o,cb){const C=CFG.fan,k=o.k,a=(k==='hr'?rnd(-36,36):pick([-1,1])*rnd(58,72))*Math.PI/180,ux=Math.sin(a),uy=Math.cos(a),R=X.fence(ux,uy)+4.2,h=5.65;
  sc={cb,k,t:0,T:C.T[k],c:[ux*R,uy*R],f:[-ux,-uy],r:[-uy,ux],h,px:0,vx:0,tx:pick([-1,1])*rnd(.7,2.1),tz:rnd(2.05,2.6),cv:rnd(-9,9),hi:k==='hr'?30:24,wind:0,nx:rnd(.9,1.3),at:0,done:0,snap:1,
    nb:[-1.25,1.2,-2.5,2.45].map((x,i)=>({x,q:near[i],k:0})),pad:fanKick,kd:0};
  pad.className='f';pad.innerHTML='<button data-m="kick">踢開</button>';pad.hidden=false;
  el.hidden=false;tip.textContent='移到紅圈，擋路就踢開，球到按「接！」';btn.textContent='接！';sfx('bat');cheer(.8,k==='hr');
  DL.host({step,draw,show:v=>{el.hidden=pad.hidden=!v||!sc},ptr,press,key:e=>{if(e.code==='Space'||e.code==='KeyJ'){e.preventDefault();press()}if(e.code==='KeyK'||e.code==='KeyF')fanKick()},drop(){sc=null;el.hidden=pad.hidden=true;root.visible=false;for(const q of near)q.G.visible=false}});
  toast(k==='hr'?'全壘打往看台飛！':'界外球飛進看台！',['你是球迷，接到就算出局'],1700)}
// 世界座標：x 是往右幾公尺，f 是往前幾公尺，z 是離地板的高度
const pt=(x,f,z)=>[sc.c[0]+sc.r[0]*x+sc.f[0]*f,sc.c[1]+sc.r[1]*x+sc.f[1]*f,sc.h+z];
function at(u){const e=pt(sc.tx,1.6,sc.tz),w=4*u*(1-u),s=Math.sin(u*Math.PI)*sc.cv;return[mix(0,e[0],u)+sc.r[0]*s,mix(0,e[1],u)+sc.r[1]*s,mix(1,e[2],u)+w*sc.hi]}
// 擋路的球迷：站著的人過不去，踢開才能走。只踢得到身邊的人，兩邊都有人就踢你要去的那一邊
const inWay=s=>{const l=s.nb.filter(n=>!n.k&&Math.abs(n.x-s.px)<CFG.fan.reach),d=Math.sign(s.mv||s.tx-s.px);return l.find(n=>Math.sign(n.x-s.px)===d)||l[0]};
function fanKick(){const s=sc;if(!s||s.done||s.at||s.t<.3||s.kd>0)return;s.kd=.35;sfx('throw');const n=inWay(s);if(!n)return toast('旁邊沒有人',[],500);n.k=s.t;n.s=Math.sign(n.x-s.px)||1;sfx('bat');cheer(.4);toast(pick(['踢開！','讓開！','借過！']),[],600)}
function press(){if(!sc||sc.at||sc.done||sc.t<.5)return;sc.at=sc.t;sfx('throw')}
function ptr(t,e){if(e.pointerType==='mouse'){if(t==='down')press();if(t==='move')sc.mx=(e.clientX/innerWidth-.5)*2;return}return true}
function step(){const s=sc,C=CFG.fan;if(!s)return;s.t+=DT;const u=s.t/s.T;
  let v=X.stick()[0]*C.v;if(!v&&s.mx!==undefined&&matchMedia('(pointer:fine)').matches)v=cl((s.mx*2.4-s.px)*4,-1,1)*C.v;
  // 旁邊的人也想接，會把你擠開
  if(!s.done&&s.t>s.nx&&u<.9){s.nx=s.t+rnd(.75,1.25);const l=s.nb.filter(n=>!n.k&&Math.abs(n.x-s.px)<C.reach);if(l.length){s.wind=-Math.sign(pick(l).x-s.px)*rnd(.7,1)*C.push;s.bump=.35;sfx('drop')}}
  s.bump=(s.bump||0)-DT;s.wind*=.93;s.kd-=DT;s.mv=Math.abs(v)>.3?v:0;if(!s.at){const lo=Math.max(-2.6,...s.nb.filter(n=>!n.k&&n.x<s.px).map(n=>n.x+C.body)),hi=Math.min(2.6,...s.nb.filter(n=>!n.k&&n.x>s.px).map(n=>n.x-C.body));s.px=cl(s.px+(v+s.wind)*DT,Math.min(lo,s.px),Math.max(hi,s.px))}{const b=pad.firstChild;if(b)b.classList.toggle('on',!s.done&&!!inWay(s)&&Math.sign(inWay(s).x-s.px)===Math.sign(s.tx-s.px)&&Math.abs(s.tx-s.px)>C.r[dif()])}
  if(!s.done&&(s.at?s.t>=Math.max(s.T,s.at)+.02||s.at<s.T-.35&&s.t>s.T:s.t>s.T+C.win[dif()])){const e=s.at?Math.abs(s.at-s.T):9,d=Math.abs(s.px-s.tx),ok=e<=C.win[dif()]&&d<=C.r[dif()];s.done=s.t;s.ok=ok;sfx(ok?'glove':'drop');cheer(ok?1.2:.4,!ok);
    toast(ok?'接到了！':'沒接到…',[ok?'打者出局！':!s.at?'要按「接！」':d>C.r[dif()]?'站的位置差 '+(d-C.r[dif()]+.1).toFixed(1)+' 公尺':s.at<s.T?'太早伸手':'太晚伸手',...(ok?[]:[s.k==='hr'?'全壘打照算':'只是界外球，打者繼續打'])],1900);tip.hidden=true}
  if(s.done&&s.t>s.done+1.7){tip.hidden=false;finish(s.ok)}}
function draw(){const s=sc;if(!s)return;const tall=cam.aspect<.8,u=s.t/s.T,b=at(Math.min(u,1)),e=pt(s.px,-1.3,1.75),fl=s.done&&!s.ok;root.visible=true;
  cam.position.set(e[0],e[2],-e[1]);if(s.bump>0)cam.position.y+=Math.sin(s.bump*40)*.03;
  tv.set(b[0],b[2],-b[1]).sub(cam.position);const up=Math.min(.75,Math.atan2(tv.y,Math.hypot(tv.x,tv.z))),fw=[s.f[0],s.f[1]],ya=cl(Math.atan2(tv.x*s.r[0]-tv.z*s.r[1],tv.x*fw[0]-tv.z*fw[1]),-.3,.3)*(u>.8?cl((1-u)*5):1),p=u>.75||s.done?mix(up,.16,cl((u-.75)/.15)):up;s.yaw=s.snap?ya:s.yaw+(ya-s.yaw)*.15;s.pit=s.snap?p:s.pit+(p-s.pit)*.16;s.snap=0;
  const cx=fw[0]*Math.cos(s.yaw)+s.r[0]*Math.sin(s.yaw),cy=fw[1]*Math.cos(s.yaw)+s.r[1]*Math.sin(s.yaw);tv.set(cam.position.x+cx*Math.cos(s.pit),cam.position.y+Math.sin(s.pit),cam.position.z-cy*Math.cos(s.pit));cam.up.set(0,1,0);cam.lookAt(tv);const fv=tall?70:56;if(cam.fov!==fv){cam.fov=fv;cam.updateProjectionMatrix()}cam.updateMatrixWorld();dome.position.copy(cam.position);sun.target.position.set(s.c[0],s.h,-s.c[1]);
  // 旁邊的球迷：球快到時一起跳起來搶
  for(const n of s.nb){const q=n.q;if(n.k){const w=Math.min(1,(s.t-n.k)/.35),g=pt(n.x+n.s*.9*w,1.9,0);q.x=g[0];q.y=g[1];q.z=0;q.pose='fall';q.mood='dizzy';pose(q,.3);q.G.position.y=s.h-.55-.35*w;continue}const g=pt(n.x+(s.bump>0&&Math.sign(s.wind)!==Math.sign(n.x)?Math.sign(-n.x)*.35:0),1.9,0);q.x=g[0];q.y=g[1];q.z=0;q.face=Math.atan2(s.f[0],-s.f[1]);q.pose=s.done?(s.ok?'jump':'sad'):u>.72?'up':u>.3?'wave':'idle';q.mood=s.done&&s.ok?'happy':'shout';q.G.scale.setScalar(1.15);pose(q,.25);q.G.position.y=s.h-.55}
  // 球：漏接就掉到旁邊
  let q=b;if(s.done){const w=s.t-s.done;q=s.ok?0:pt(s.tx+w*1.5*Math.sign(s.tx-s.px||1),1.6+w*.6,Math.max(.1,s.tz+1.2*w-4.9*w*w))}ball.visible=!!q;if(q){ball.position.set(q[0],q[2],-q[1]);const d=ball.position.distanceTo(cam.position);ball.scale.setScalar(Math.max(1.2,d*.11));ball.rotation.x-=.3}
  // 落點晚一點才出現，圈圈跟著球縮小
  const H=CFG.fan.hint[dif()],m=pt(s.tx,1.6,s.tz);mark.visible=!s.done&&u>H;ring.visible=mark.visible;for(const o of[mark,ring]){o.position.set(m[0],m[2],-m[1]);o.quaternion.copy(cam.quaternion)}mark.scale.setScalar(CFG.fan.r[dif()]*.62);ring.scale.setScalar(CFG.fan.r[dif()]*.62*(1+3*cl(1-u)/(1-H)));
  const g=hands[0],k=s.at?cl((s.t-s.at)/.09):0,lo=pt(s.px+.12*(1-k),mix(.1,1.5,k),mix(.95,s.tz,k));g.visible=true;g.position.set(lo[0],lo[2],-lo[1]);g.quaternion.copy(cam.quaternion);g.rotateX(mix(-.7,-.15,k));g.scale.setScalar(mix(1.9,2.6,k));if(s.ok){ball.visible=true;ball.position.copy(g.position);ball.scale.setScalar(1.7);tv.set(0,.02,.2).applyQuaternion(g.quaternion);ball.position.add(tv)}
  ren.render(S3,cam)}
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
/* ==================== 躲避球日和板球日共用 ====================
   card 是開場的說明卡（跟其他模式一樣五秒後自動開始，也能交給隊友），box 是左上角的比分，ctl 是右下角的大按鈕和左下角的小按鈕 */
const hudB=document.createElement('div'),pad=document.createElement('div');hudB.id='shd';hudB.className='box';hudB.hidden=true;pad.id='spd';pad.hidden=true;$('hud').before(hudB,pad);
const mine=guy(0,4),his=guy(1,4),pal=guy(0,3),foe2=guy(1,3),cat2=[guy(0,2),guy(1,2)],men=[mine,his,pal,foe2,...cat2],club=new T.Group();men.forEach(q=>q.G.visible=false);{const m=DG.kit.tool('bat',club);m.position.y=.55;m.scale.setScalar(1.15);m.visible=true}for(const q of cat2){const m=DG.kit.tool('mask',q.B);m.position.set(0,1,.3);m.visible=true}club.position.set(.06,-.47,.04);
const txt=(e,t)=>{if(e.textContent!==t)e.textContent=t},dots=(n,m,c)=>`<span class="d ${c}">${Array.from({length:m},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
function card(s,h,l,sec=5){s.ph='card';s.ct=s.c0=sec;const e=$('sit');e.replaceChildren();for(const[k,t]of[['h2',h],...l.map(x=>['p',x])]){const n=document.createElement(k);n.textContent=t;e.append(n)}const p=document.createElement('p');p.id='sitN';e.append(p);e.hidden=false}
// 卡片還在就倒數，回傳 true 表示還沒開始
function cardT(s){if(s.ph!=='card')return false;s.ct-=DT;const n=$('sitN');if(n)txt(n,'點畫面開始（'+Math.max(1,Math.ceil(s.ct))+'）');if(s.ct<=0){$('sit').hidden=true;s.go();return false}return true}
const vis=s=>{const h=!s.sh||sc!==s,c=h||s.ph==='card';if(hudB.hidden!==h)hudB.hidden=h;for(const e of[el,pad])if(e.hidden!==c)e.hidden=c};
const skip=s=>{if(s.ph==='card'){if(s.ct<s.c0-.4)s.ct=0;return true}};
const off=()=>{sc=null;el.hidden=hudB.hidden=pad.hidden=$('sit').hidden=true;root.visible=false;tip.hidden=false;btn.className=el.className='';btn.hidden=false;for(const q of[...men,...near])q.G.visible=false;for(const m of extra)m.visible=false};
const extra=[],mk=(g,c,o=1)=>{const m=new T.Mesh(g,mat(c,o));m.renderOrder=22;m.visible=false;root.add(m);extra.push(m);return m};
const aimR=mk(new T.RingGeometry(.8,1,36),'#ff5a45'),aimD=mk(new T.CircleGeometry(.16,16),'#ffd23e'),shd=mk(new T.CircleGeometry(1,20),'#1d5a2a',.5);shd.rotation.x=-Math.PI/2;shd.renderOrder=1;
// 虛線圈：提示球會打到哪裡
const dash=new T.Group();for(let i=0;i<10;i++){const m=new T.Mesh(new T.RingGeometry(.84,1,6,1,i*Math.PI/5,.42),mat('#ff5a45'));m.renderOrder=23;dash.add(m)}root.add(dash);dash.visible=false;extra.push(dash);
const see=(x,y,z,tx,ty,tz,fv)=>{cam.position.set(x,y,z);cam.up.set(0,1,0);tv.set(tx,ty,tz);cam.lookAt(tv);if(cam.fov!==fv){cam.fov=fv;cam.updateProjectionMatrix()}cam.updateMatrixWorld();dome.position.copy(cam.position);sun.target.position.set(0,.8,0)};
const putB=(x,y,z,k=1)=>{ball.visible=true;ball.position.set(x,z,-y);ball.scale.setScalar(Math.max(1,ball.position.distanceTo(cam.position)*.1)*k);ball.rotation.x-=.3;ball.rotation.y+=.1;shd.visible=true;shd.position.set(x,.03,-y);shd.scale.setScalar(.16*k)};
const bang=(t,l,ms=1300)=>toast(t,l,ms);

/* ==================== 躲避球日 ====================
   打到打者才算好球，打到頭算兩好球，躲開或丟偏都是壞球。三好球三振，四壞球保送，也可以揮棒把球打出去。
   o.bat 是 1 時你是打者：左邊閃、右邊揮棒，一球只能做一個動作。0 是你丟球：瞄準、按住蓄力、放開丟出去，每個打席一次假動作。
   打完呼叫 cb('k' 'bb' 'out' '1b' '2b' 'hr') */
const SPOT={head:[0,2.3],left:[-.5,1.35],right:[.5,1.35],legs:[0,.5]},SAFE={head:'down',left:'right',right:'left',legs:'up'},DN={up:'跳',down:'蹲',left:'左閃',right:'右閃'};
function dodge(o,cb){const s=sc={o,cb,L:DL.handB(o.who),ox:-1.15*DL.handB(o.who),b:0,k:0,t:0,ph:'',ax:0,az:1.35,fk:1,ch:0,n:0,phase:1},me=o.bat;
  s.go=()=>{s.ph='wait';s.t=0;s.w=rnd(.7,1.2);if(me)nextT(s)};hudB.hidden=false;el.hidden=false;root.visible=true;btn.textContent=me?'揮棒':'按住';btn.className=me?'red':'';
  pad.innerHTML=me?'<button data-m="up">跳</button><button data-m="left">左閃</button><button data-m="right">右閃</button><button data-m="down">蹲</button>':'<button data-m="fake">假動作</button>';pad.className=me?'x':'f';el.classList.toggle('pad',!!me);pad.hidden=false;
  txt(tip,me?'頭用蹲，腳用跳，左右往反邊閃':'拖曳瞄準，按住蓄力，放開丟出去');
  (me?mine:his).AR.add(club);club.visible=true;s.hud='';
  DL.host({get phase(){return s.ph},step:()=>dStep(s),draw:()=>dDraw(s),show(v){s.sh=v;vis(s)},drop:off,
    ptr(t,e){if(t==='down'&&skip(s))return false;if(me){if(t==='down'&&e.pointerType==='mouse'){dSwing(s);return false}return true}
      if(e.pointerType==='mouse'){if(t==='move')mAim(s,e);if(t==='down')dHold(s);if(t==='up')dThrow(s);return false}
      if(t==='down')s.dr=[e.pointerId,e.clientX,e.clientY];else if(t==='move'&&s.dr?.[0]===e.pointerId){const k=5.2/innerHeight;s.ax=cl(s.ax+(e.clientX-s.dr[1])*k,-1.5,1.5);s.az=cl(s.az-(e.clientY-s.dr[2])*k,.1,3);s.dr=[e.pointerId,e.clientX,e.clientY]}else if(t==='up')s.dr=0;return false},
    press(){if(!skip(s))me?dSwing(s):dHold(s)},key(e){if(e.code==='Space'||e.code==='KeyJ'){e.preventDefault();this.press()}if(e.code==='KeyF')dFake(s)}});
  card(s,me?`${o.who}打擊，${o.arm}丟球`:`${o.arm}丟球，對付${o.who}`,[o.top,o.line+(me?'被打到算好球，爆頭算兩好球。閃開算壞球，也可以揮棒打出去。':'打到人算好球，爆頭算兩好球，丟偏或被閃開都是壞球。')],o.sec||5)}
const mAim=(s,e)=>{tv.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,.5).unproject(cam).sub(cam.position);const k=-cam.position.z/tv.z;s.ax=cl(cam.position.x+tv.x*k-(s.ox||0),-1.5,1.5);s.az=cl(cam.position.y+tv.y*k,.1,3)};
const D3=()=>CFG.dodge,dHud=s=>{const o=s.o,h=`<div>${o.tn[0]} <b>${o.us}</b>　${o.tn[1]} <b>${o.th}</b></div><div>${o.inn}${o.hf} 壞${dots(s.b,3,'g')} 好${dots(s.k,2,'y')} 出局${dots(o.outs,2,'r')}</div>${o.on?`<div>${o.on}</div>`:''}`;if(h!==s.hud){s.hud=h;hudB.innerHTML=h}};
/* ---- 你是打者 ---- */
function nextT(s){const q=Math.random();s.tg=q<.2?'head':q<.44?'left':q<.68?'right':'legs';s.wide=Math.random()<D3().wide;s.T=D3().T[dif()]*D3().ramp**s.b*D3().hot**Math.min(8,s.o.hot||0)*rnd(.94,1.08);s.mv='';s.sw=0;s.fake=Math.random()<D3().fake;s.w=rnd(.75,1.35);const p=SPOT[s.tg],e=s.wide?[p[0]+(p[0]<0?-1:p[0]>0?1:pick([-1,1]))*rnd(.75,1.1),p[1]]:p;s.e=[e[0]+rnd(-.08,.08),e[1]+rnd(-.08,.08)]}
function dMove(s,m){if(s.ph!=='fly'&&s.ph!=='wait'||s.mv||s.sw||!DN[m])return;if(s.ph==='wait'&&s.t<s.w-.15)return;s.mv=m;s.mt=s.t+(s.ph==='wait'?-s.w:0);sfx('throw');
  // 丟頭和丟腳的球會追著側閃的人，要照規則蹲或跳
  if(!s.wide&&/head|legs/.test(s.tg))s.e[0]+=m==='left'?-1:m==='right'?1:0}
function dSwing(s){if(s.ph!=='fly'||s.sw||s.mv)return;s.sw=s.t+.04;sfx('throw')}
/* ---- 你丟球 ---- */
function dHold(s){if(s.o.bat||s.ph!=='wait'||s.hold)return;s.hold=1;s.ch=0;btn.textContent='放開！'}
function dThrow(s){if(!s.hold)return;s.hold=0;btn.textContent='按住';const c=s.ch>1?Math.max(.35,2-s.ch):s.ch,D=D3(),z=.05+.13*c+(s.ch>1?.12:0),a=rnd(0,6.28),r=z*Math.sqrt(Math.random());s.pw=c;if(s.ck){s.e=[s.ax+Math.cos(a)*r*1.3,Math.max(.1,s.az+Math.sin(a)*r)];s.T=mix(1.1,.62,c)*(s.slow?1.35:1);s.ph='fly';s.t=0;s.sw=0;s.plan=0;sfx('throw');ckTxt(s);return ckAI(s)}s.e=[s.ax+Math.cos(a)*r,s.az+Math.sin(a)*r];s.T=mix(.95,.52,c);s.ph='fly';s.t=0;s.arm=.3;sfx('throw');
  // 打者會看球往哪裡來再決定；球越快越來不及，剛被假動作騙到就更慢
  const w=hitAt(s.e,''),slow=s.fool>0;s.mv='';s.sw=0;if(!w){if(Math.random()<.2)s.plan=[pick(['left','right']),.3]}else if(!slow&&Math.random()<D.swing)s.sw=1;else if(Math.random()<(slow?.12:cl(D.ai[dif()]-c*.3+(w==='head'?.1:0),.1,.9)))s.plan=[w==='body'?(s.e[0]<0?'right':'left'):w==='legs'?'up':'down',Math.max(.08,s.T-.3)];else s.plan=[pick(['up','left','right','down']),s.T-.02]}
function dFake(s){if(s.o.bat||s.ph!=='wait'||s.hold||!s.fk||s.arm>0)return;s.fk=0;s.arm=.45;sfx('throw');pad.firstChild.disabled=true;if(Math.random()<D3().fool){s.fool=.85;s.mv=pick(['up','left','right','down']);s.mt=s.t;bang('騙到了！',['趁現在丟'],700)}else bang('他沒上當',[],600)}
// 球打到打者哪裡；m 是他正在做的動作
function hitAt(e,m){const dx=m==='left'?-1.05:m==='right'?1.05:0,up=m==='up'?1.05:0,dn=m==='down'?.52:1,x=e[0]-dx,z=(e[1]-up)/dn;if(z<0)return'';if(Math.hypot(x,z-2.3)<.56)return'head';if(Math.abs(x)<.72&&z>.85&&z<1.85)return'body';if(Math.abs(x)<.46&&z>=0&&z<=.85)return'legs';return''}
function dDone(s,e,h,l){s.ph='end';s.t=0;s.r=e;bang(h,l,1700)}
function dRes(s){const me=s.o.bat,D=D3();s.ph='call';s.t=0;s.fool=0;
  const act=s.mv&&s.t0-s.mt<.62&&s.t0-s.mt>.03?s.mv:'';
  if(s.sw){const w=me?Math.abs(s.sw-s.T):Math.random()<D.aiHit?.3*D.win.mid:9,W=D.win[me?dif():'mid'];if(w<W&&(!s.wide||!me)){const q=1-w/W,r=Math.random();sfx('bat');s.bt=[rnd(-1,1)*20,rnd(28,60),q];cheer(.6,!me);const g=me?.36+.36*q:.5;const e=r<g*.12?'hr':r<g*.34?'2b':r<g?'1b':'out';s.hit=1;return dDone(s,e,{hr:'全壘打！！','2b':'二壘安打！','1b':'一壘安打！',out:'打出去，被接殺'}[e],[me?'把球打回去了！':s.o.who+'把球打回來'])}}
  const w=hitAt(s.e,s.sw?'':act);s.hw=w;
  if(w){sfx('bat');sfx('drop');s.k+=w==='head'?2:1;if(w==='head')noise(3400,14,1.6,.001,.5);s.ouch=1;cheer(me?.3:.8,me);if(s.k>=3)return dDone(s,'k','三振！',[w==='head'?'爆頭，算兩好球':me?'被打到了':'打中了！']);return bang(w==='head'?'爆頭！':me?'被打到！':'打中！',[w==='head'?'算兩好球':'好球'],1100)}
  if(s.sw){s.k++;if(s.k>=3)return dDone(s,'k','三振！',['揮空']);if(dPass(s))return dLeak(s,'揮空，好球');return bang('揮空！',['好球'],1000)}
  s.b++;if(s.b>=4){sfx('glove');return dDone(s,'bb','四壞球，保送！',[])}if(dPass(s))return dLeak(s,'壞球');sfx('glove');bang(act?'閃開了！':'丟偏了',['壞球，捕手接到'],1000)}
/* 捕逸：沒打到人的球，後面的捕手可能漏接，壘上的人都往前一個壘包。丟偏的球比較難接，丟得越用力也越難接。
   o.pb() 由賽季換算壘包和比分，回傳 [得分, 比分和壘上的新狀況, 比賽是不是結束了] */
const dPass=s=>s.o.any&&s.o.pb&&Math.random()<D3().pb[(s.o.bat?s.wide:!hitAt(s.e,''))?0:1]+(s.pw>.8?.06:0);
function dLeak(s,c){s.leak=1;const[r,n,over]=s.o.pb(),me=s.o.bat;Object.assign(s.o,n);sfx('drop');cheer(.8,!me);const L=[c+'。跑者'+(r?'回本壘，'+(me?'得':'失')+' 1 分':'往前一個壘包')];if(over)return dDone(s,'pb','捕手漏接！',L);s.ph='call';s.t=-.5;bang('捕手漏接！',L,1600)}
function dStep(s){dHud(s);vis(s);if(cardT(s)||!sc)return;const me=s.o.bat,D=D3();s.t+=DT;s.arm=(s.arm||0)-DT;s.fool=(s.fool||0)-DT;
  if(me){const v=X.stick(),m=hyp(v[0],v[1])>.55?Math.abs(v[0])>Math.abs(v[1])?(v[0]<0?'left':'right'):v[1]>0?'up':'down':'';if(m&&m!==s.lm)dMove(s,m);s.lm=m;for(const b of pad.children)b.classList.toggle('on',s.mv===b.dataset.m)}
  else{const v=X.stick();if(!s.dr){s.ax=cl(s.ax+v[0]*DT*1.8,-1.5,1.5);s.az=cl(s.az+v[1]*DT*1.8,.1,3)}if(s.hold)s.ch=Math.min(1.7,s.ch+DT/D.charge);pad.firstChild.style.visibility=s.fk?'':'hidden'}
  if(s.ph==='wait'){if(me){if(s.t>s.w+(s.fake?.75:0)){s.ph='fly';if(s.mv)s.mt-=s.fake?.75:0;s.t=0;sfx('throw')}else if(s.fake&&!s.fd&&s.t>s.w){s.fd=1;sfx('throw')}}else if(s.mv&&s.t-s.mt>.62)s.mv=''}
  else if(s.ph==='fly'){if(s.plan&&s.t>=s.plan[1]){s.mv=s.plan[0];s.mt=s.t;s.plan=0}if(s.t>=s.T+(me&&s.sw>s.T?.1:0)||me&&s.sw&&s.t>=s.T&&s.sw<=s.T||!s.sw&&s.t>=s.T+(me?.02:0)){s.t0=s.t;dRes(s)}else if(me&&!s.sw&&s.t<s.T);}
  else if(s.ph==='call'){if(s.t>1.15){s.mv='';s.sw=0;s.ouch=0;s.leak=0;s.hw='';s.plan=0;s.fd=0;s.ph='wait';s.t=0;if(me)nextT(s)}}
  else if(s.ph==='end'&&s.t>1.8){off();toast('');DL.free();s.cb(s.r)}}
function dDraw(s){const me=s.o.bat,tall=cam.aspect<.8,b=me?mine:his,p=me?his:pal,f=s.ph==='fly',u=f?s.t/s.T:0,ox=s.ox,L=s.L,ex=s.e?s.e[0]+ox:0;root.visible=true;ring.visible=mark.visible=false;hands[0].visible=false;ball.visible=shd.visible=false;for(const m of extra)m.visible=false;
  if(me)see(ox+1.5*L,tall?3.3:3,tall?7.4:6.8,ox*.6-.3*L,tall?.1:.9,-8,tall?56:44);else see(0,2.35,-11.8,ox*.55,tall?1.15:1.35,0,tall?30:24);
  // 打者
  const m=s.mv&&(s.ph!=='wait'||!me||s.t>=0)?s.mv:'',k=m?1:0,wt=.35;b.G.scale.setScalar(1.42);s.bx=(s.bx||0)+((m==='left'?-1.05:m==='right'?1.05:0)-(s.bx||0))*wt;s.bz=(s.bz||0)+((m==='up'?.74:0)-(s.bz||0))*wt;s.bs=(s.bs||1)+((m==='down'?.52:1)-(s.bs||1))*wt;
  b.x=ox+s.bx;b.y=.3;b.z=s.bz;b.face=me?Math.PI-.7*L:.7*L;b.pose=s.ouch?'ouch':m==='up'?'jump':m==='left'||m==='right'?'dodge':'bat';b.mood=s.ouch?'dizzy':f?'shout':'normal';pose(b,.3);b.G.scale.y=1.42*s.bs;club.visible=true;const sw=s.sw&&(f&&(!me||s.t>s.sw-.04)||s.hit)?1:0;s.cr=(s.cr||0)+((sw?1:0)-(s.cr||0))*.4;club.rotation.set(1.35+s.cr*1.5,0,.25-s.cr*1.3);
  // 捕手蹲在本壘後面，球來的時候往球的方向移
  {const c=cat2[me?1:0],go=f&&u>.45||s.ph==='call'&&s.t<.4;s.cx=(s.cx||0)+((go&&s.e?cl(ex*(s.hw?.2:.85),-1.5,1.5):0)-(s.cx||0))*.16;c.x=s.cx+.3*L;c.y=-1.75;c.z=0;c.face=Math.PI;c.pose=s.leak?'ouch':go?'help':'guard';c.mood=s.leak?'shout':'normal';c.G.scale.setScalar(1.3);pose(c,.3);c.G.scale.y=1.3*(s.leak?.95:.72)}
  // 丟球的人
  if(me){p.x=0;p.y=17;p.face=0;p.z=0;p.G.scale.setScalar(1.55);const g=s.ph==='wait'?(s.t>s.w-.35?'lift':'guard'):f&&s.t<.3?'pitch':s.ph==='call'||s.ph==='end'?(s.hw?'laugh':'hips'):'idle';p.pose=s.fake&&s.fd&&s.ph==='wait'&&s.t<s.w+.3?'pitch':g;p.mood=s.hw?'happy':'angry';pose(p,.3)}else p.G.visible=false;
  // 球和提示
  const z0=me?[.5,16.4,2.5]:[.35,11.2,2.1];if(f||s.ph==='call'&&!s.leak&&s.hw===''&&s.t<.12||s.leak&&s.t<.6||s.hit&&s.ph==='end'){if(s.hit){const w=s.t,v=s.bt,q=me?1:1;putB(v[0]*w,v[1]*w*.8*q+.5,Math.max(.1,1.5+15*w-8*w*w),1.3)}else if(s.leak){const w=s.ph==='end'?s.t:s.t+.5;putB(ex+ex*.25*w,-1.2-5*w,.2+Math.abs(Math.cos(w*7))*.7*(1-w*.6),1.35)}else{const q=f?u:1+s.t*2;putB(mix(z0[0],ex,q),mix(z0[1],0,q),Math.max(.1,mix(z0[2],s.e[1],q)+(me?1.6:.5)*q*(1-q)),1.35)}}
  if(me&&(f&&u>D3().hint[dif()]||s.ph==='call'&&s.hw&&s.t<.5)){dash.visible=true;dash.position.set(ex,s.e[1],.6);dash.quaternion.copy(cam.quaternion);dash.rotateZ(s.t*2);dash.scale.setScalar(.5*(1+.8*cl(1-u)))}
  if(!me&&(s.ph==='wait'||f)){aimR.visible=aimD.visible=true;for(const o of[aimR,aimD]){o.position.set(f?ex:s.ax+ox,f?s.e[1]:s.az,.6);o.quaternion.copy(cam.quaternion)}const c=s.hold?s.ch:0;aimR.scale.setScalar(f?.2:.34*(1-.45*Math.min(1,c))+(c>1?.25*(c-1):0));aimR.material.color.set(c>1?'#c43524':c>.75?'#35c96b':'#ff5a45');aimD.scale.setScalar(1)}
  ren.render(S3,cam)}
/* ==================== 板球日 ====================
   一次玩六顆球。o.bat 是 1 時你打擊：太早往左、太晚往右，「平打」安全，「高打」可能過界線也可能被接殺，打出去後自己決定跑不跑。
   0 是你投球：瞄準後面的門柱，球被打出去時，隊友撿到球就按「丟！」。
   o.info() 給左上角的比分，每顆球結束呼叫 o.ball(得分, 出局的原因)，回傳 true 表示這一輪結束，再呼叫 cb() */
const crew=[[],[]],team=t=>{const c=crew[t];while(c.length<8){const q=guy(t,c.length);q.G.visible=false;c.push(q);men.push(q)}return c};
const stp=new T.Group();for(const x of[-.2,0,.2]){const m=new T.Mesh(new T.CylinderGeometry(.045,.045,1.05,8),new T.MeshLambertMaterial({color:'#ffd23e'}));m.position.set(x,.52,0);stp.add(m)}{const m=new T.Mesh(new T.BoxGeometry(.52,.06,.08),new T.MeshLambertMaterial({color:'#ff5a45'}));m.position.y=1.08;stp.add(m)}const stp2=stp.clone();const rope=new T.Mesh(new T.RingGeometry(59.5,60.3,72,1,Math.PI/4-.12,Math.PI/2+.24),new T.MeshBasicMaterial({color:'#fff'}));rope.rotation.x=-Math.PI/2;rope.position.y=.05;for(const m of[stp,stp2,rope]){m.visible=false;root.add(m);extra.push(m)}stp.position.z=.75;stp2.position.set(.9,0,-17);
const bar=document.createElement('div');bar.id='ckb';bar.hidden=true;bar.innerHTML='<span></span><u><i></i><s></s></u>';$('hud').before(bar);
const C3=()=>CFG.cricket;
function cricket(o,cb){const s=sc={o,cb,t:0,ph:'',ax:0,az:.6,ch:0,slo:2,ck:1},me=o.bat;
  s.go=()=>ckNew(s);hudB.hidden=false;root.visible=true;pad.className='f';pad.innerHTML=me?'<button data-m="hi">高打</button>':'<button data-m="slow">慢球</button>';el.classList.toggle('pad',false);btn.className='';(me?mine:his).AR.add(club);club.visible=true;s.hud='';s.btn=()=>ckBtn(s);s.pad=m=>m==='hi'?ckSwing(s,1):ckSlow(s);
  team(0);team(1);
  DL.host({get phase(){return s.ph},step:()=>cStep(s),draw:()=>cDraw(s),show(v){s.sh=v;vis(s);if(!v)bar.hidden=true},drop(){bar.hidden=true;off()},
    ptr(t,e){if(t==='down'&&skip(s))return false;if(me){if(t==='down'&&e.pointerType==='mouse'){ckBtn(s);return false}return true}
      if(e.pointerType==='mouse'){if(t==='move'&&s.ph==='wait')mAim(s,e);if(t==='down')ckBtn(s);if(t==='up'&&s.hold)dThrow(s);return false}
      if(t==='down')s.dr=[e.pointerId,e.clientX,e.clientY];else if(t==='move'&&s.dr?.[0]===e.pointerId){const k=4.6/innerHeight;s.ax=cl(s.ax+(e.clientX-s.dr[1])*k,-1.2,1.2);s.az=cl(s.az-(e.clientY-s.dr[2])*k,.1,2);s.dr=[e.pointerId,e.clientX,e.clientY]}else if(t==='up')s.dr=0;return false},
    press(){if(!skip(s))ckBtn(s)},key(e){if(e.code==='Space'||e.code==='KeyJ'){e.preventDefault();this.press()}if(e.code==='KeyF')s.pad(me?'hi':'slow')}});
  card(s,o.title,[o.top,o.line+(me?'黃色柱子被打倒、被接殺、跑回來太慢都算出局。打出去後按「跑！」，也可以不跑。':'瞄準黃色柱子，投倒就出局。球被打出去時，隊友一撿到球就按「丟！」。')],o.sec||5)}
/* 每顆球開始：守備的人重新站位，縫隙每次都不一樣 */
function ckNew(s){const C=C3();s.ph='wait';s.t=0;s.h=0;s.sw=0;s.miss=0;s.run=0;s.rp=0;s.go2=0;s.q=0;s.dn='';s.slow=0;s.hold=0;s.ch=0;s.bf=0;s.w=rnd(.9,1.5);s.f=C.fld.map((r,i)=>{const a=((i%4)-1.5)*23+(i>3?11:0)+rnd(-7,7);return[r*rnd(.92,1.08)*Math.sin(a/57.3),r*Math.cos(a/57.3)]});
  if(s.o.bat){s.slow=Math.random()<C.slow;s.on=Math.random()<C.on;s.e=[s.on?rnd(-.22,.22):pick([-1,1])*rnd(.38,.6),rnd(.45,.75)];s.T=C.T[dif()]*(s.slow?1.35:1)*rnd(.95,1.06)}ckTxt(s)}
function ckTxt(s){const me=s.o.bat,p=s.ph==='play';txt(btn,p?(me?'跑！':'丟！'):me?'平打':s.hold?'放開！':'按住');btn.className=p?'red':'';pad.firstChild.style.visibility=p?'hidden':'';if(!me)txt(pad.firstChild,'慢球 '+s.slo);
  txt(tip,p?(me?'綠色才夠時間跑一趟':'隊友撿到球就按「丟！」'):me?'圈圈縮到黃點就打。太早往左，太晚往右':s.slow?'慢球：騙對手太早揮棒':'拖曳瞄準柱子，按住蓄力，放開投出去')}
function ckSlow(s){if(s.o.bat||s.ph!=='wait'||s.hold)return;if(!s.slow&&s.slo<=0)return;s.slow=s.slow?0:1;s.slo+=s.slow?-1:1;pad.firstChild.classList.toggle('on',!!s.slow);ckTxt(s);sfx('glove')}
function ckBtn(s){if(s.ph==='wait'&&!s.o.bat){if(!s.hold){s.hold=1;s.ch=0;ckTxt(s)}}else if(s.ph==='fly'&&s.o.bat)ckSwing(s,0);else if(s.ph==='play'){if(s.o.bat){if(s.run<1&&s.rp===0&&!s.go2)s.go2=1;else if(s.rp>.35)s.q=1}else if(!s.th&&s.h.kind==='pick'){if(s.t<s.h.t){if(!s.early){s.early=1;s.tb+=.7;bang('太早按了',['隊友還沒撿到球'],700)}}else{s.th=1;s.tb=Math.min(s.tb,s.t+.2+s.h.d/C3().arm);sfx('throw')}}}}
function ckSwing(s,hi){if(s.ph==='card'||s.ph!=='fly'||s.sw)return;s.sw=s.t;s.hi=hi;sfx('throw');const W=C3().win[dif()]*(hi?.8:1),e=s.t-s.T;if(Math.abs(e)<=W)s.plan=[cl(e/W,-1,1)*40+rnd(-4,4),1-Math.abs(e)/W,hi]}
// 你投出去：打者會不會打到
function ckAI(s){const C=C3(),c=Math.min(1,s.ch),x=Math.abs(s.e[0]),p=cl(C.ai[dif()]-c*.14-(s.slow?.22:0)-(s.e[1]<.35?.1:0)-(x>.55?.25:0),.12,.92);s.sw=s.T-.02;if(x>.75){s.sw=0;return}if(Math.random()<p)s.plan=[rnd(-38,38),cl(rnd(.1,1)-(x>.3?.1:0),0,1),Math.random()<.4?1:0]}
/* 球的路線：先算好誰會接到、什麼時候接到。kind：4 滾過界線、6 飛過界線、out 接殺、pick 撿起來 */
function ckHit(s,[a,q,hi]){const C=C3(),sn=Math.sin(a/57.3),cs=Math.cos(a/57.3),R=24+48*q*rnd(.9,1.12),T1=.9+R/26,v=(14+22*q)*rnd(.92,1.08),k=.42,rad=t=>hi?t<T1?R*t/T1:R+R/T1*.35/.8*(1-Math.exp(-.8*(t-T1))):v/k*(1-Math.exp(-k*t)),hz=t=>hi&&t<T1?.8+4*(R*.2+2)*(t/T1)*(1-t/T1):Math.abs(Math.sin(t*7))*.5*Math.exp(-t*1.5)+.12;
  const h={a,hi,at:t=>[rad(t)*sn,rad(t)*cs,hz(t)],kind:'pick',t:9,i:0};
  for(let t=.3;t<9;t+=.05){if(rad(t)>=C.rope){h.kind=hi&&t<T1?'6':'4';h.t=t;break}if(hz(t)>2.3)continue;const p=h.at(t);let b=-1,bd=99;s.f.forEach((f,i)=>{const d=Math.hypot(f[0]-p[0],f[1]-p[1])-1-C.v*Math.max(0,t-.3);if(d<=0&&d<bd){bd=d;b=i}});if(b>=0){h.i=b;h.t=t;h.kind=hi&&t<=T1&&t>T1*.5?Math.random()<C.catch?'out':'pick':'pick';if(hi&&t<=T1&&h.kind==='pick'){h.slip=1;h.t+=.8}break}}
  h.p=h.at(h.t);h.d=Math.hypot(h.p[0],h.p[1]);s.h=h;s.ph='play';s.t=0;s.th=0;s.early=0;s.est=h.t+C.wait+h.d/C.slowArm;s.tb=s.est+(s.o.bat?rnd(-C.var,C.var):0);s.t9=0;sfx('bat');cheer(.4+q*.5,!s.o.bat);toast('');ckTxt(s)}
function ckEnd(s,r,out,h,l){if(s.ph==='end')return;s.ph='end';s.t=0;s.dn=out||'ok';bar.hidden=true;s.stop=s.o.ball(r,out);bang(h,l,1500);cheer(out||r>3?1:.35,!!out===!!s.o.bat)}
function cStep(s){const C=C3(),me=s.o.bat,o=s.o,I=o.info(),h=`<div>${I.tn[0]} <b>${I.us}</b>　${I.tn[1]} <b>${I.th}</b></div><div>剩 <b>${I.left}</b> 球　出局${dots(I.outs,I.lim,'r')}</div>${I.aim?`<div>${I.aim}</div>`:''}`;if(h!==s.hud){s.hud=h;hudB.innerHTML=h}vis(s);if(cardT(s)||!sc)return;s.t+=DT;
  if(s.ph==='wait'){if(me){if(s.t>s.w){s.ph='fly';s.t=0;sfx('throw')}}else{const v=X.stick();if(!s.dr){s.ax=cl(s.ax+v[0]*DT*1.6,-1.2,1.2);s.az=cl(s.az+v[1]*DT*1.6,.1,2)}if(s.hold)s.ch=Math.min(1.7,s.ch+DT/CFG.dodge.charge)}}
  else if(s.ph==='fly'){if(s.plan&&s.t>=s.T){const p=s.plan;s.plan=0;return ckHit(s,p)}
    if(s.t>s.T+(me?C.win[dif()]:.03)){const x=Math.abs(s.e[0]),hit=x<.3&&s.e[1]<1.15;s.bf=1;if(hit){sfx('bat');return ckEnd(s,0,'bowl','柱子倒了！',['出局'])}sfx('glove');if(!me&&x>.75)return ckEnd(s,1,'','投太偏了',['送對手 1 分']);ckEnd(s,0,'',s.sw?'揮空':'沒打',[me?'還好沒打到柱子':'可惜，沒打到柱子'])}}
  else if(s.ph==='play'){const H=s.h,t=s.t;if(H.kind==='4'||H.kind==='6'){if(t>=H.t)return ckEnd(s,+H.kind,'',H.kind==='6'?'飛過界線！':'滾過界線！',[H.kind+' 分'])}
    else if(H.kind==='out'){if(t>=H.t){sfx('glove');return ckEnd(s,0,'ct','接殺！',['出局'])}}
    else{if(H.slip&&!s.sl&&t>H.t-.8){s.sl=1;sfx('drop')}
      if(!me&&!s.go2&&s.rp===0&&s.run<4&&t+C.run<s.est-rnd(-.12,.4)&&t>.2)s.go2=1;
      if(s.go2){s.rp+=DT/C.run;if(s.rp>=1){s.run++;s.rp=0;s.go2=0;sfx('glove');if(s.q){s.q=0;s.go2=1}}}
      const L=s.tb-t;if(me){bar.hidden=!s.sh;const w=cl(L/6),b=bar.lastChild;b.firstChild.style.width=w*100+'%';b.firstChild.style.background=L>C.run*(s.go2?1-s.rp:1)?'#35c96b':'#ff5a45';b.lastChild.style.left=C.run/6*100+'%';txt(bar.firstChild,'球回來還有 '+Math.max(0,L).toFixed(1)+' 秒　已跑 '+s.run+' 分')}
      if(L<=0){sfx('glove');return s.go2&&s.rp<.97?ckEnd(s,s.run,'ro','跑太慢，出局！',s.run?['前面跑的 '+s.run+' 分還是算']:[]):ckEnd(s,s.run,'',s.run?s.run+' 分':'沒有跑',[])}
      if(!s.go2&&t>H.t&&L<(me?.7:.4))return ckEnd(s,s.run,'',s.run?s.run+' 分':'沒有跑',[])}}
  else if(s.ph==='end'&&s.t>1.6){s.sl=0;pad.firstChild.classList.remove('on');if(s.stop){bar.hidden=true;off();toast('');DL.free();s.cb()}else ckNew(s)}}
function cDraw(s){const me=s.o.bat,tall=cam.aspect<.8,b=me?mine:his,p=me?his:pal,r2=me?pal:foe2,F=crew[me?1:0],H=s.h,play=!!H,t=s.ph==='end'?Math.min(H?.t||0,s.t9||0)+0:s.t;if(s.ph==='play')s.t9=s.t;root.visible=true;ring.visible=mark.visible=false;hands[0].visible=false;ball.visible=shd.visible=false;for(const m of extra)m.visible=false;stp.visible=stp2.visible=rope.visible=true;
  const T0=play?s.t9||0:0,bp=play?H.at(Math.min(T0,H.t)):0,u=s.ph==='fly'?s.t/s.T:0;
  if(play){s.lk=s.lk||[0,10];s.lk[0]+=(bp[0]*.55-s.lk[0])*.12;s.lk[1]+=(Math.max(12,bp[1]*.75)-s.lk[1])*.12;see(s.lk[0]*.3,tall?27:21,tall?22:17,s.lk[0],0,-s.lk[1],tall?62:48)}
  else{s.lk=0;me?see(1.5,tall?3:2.7,tall?7:6,tall?-2.6:-.8,tall?.1:.9,-8,tall?58:44):see(0,2.35,-11.8,tall?-.45:0,tall?1.15:1.35,0,tall?33:24)}
  const run=s.go2?s.rp:0,odd=s.run%2,e=odd?1-run:run;
  // 兩個跑者在兩端交換
  b.G.scale.setScalar(play?2:1.42);b.x=play?mix(-.9,-1.4,1):-.95;b.y=play?e*17:0;b.z=0;b.face=play?(odd^(s.go2?0:1)?Math.PI:0)+(s.go2?Math.PI:0):me?Math.PI:0;if(play)b.face=s.go2?(odd?0:Math.PI):Math.PI;b.pose=s.go2?'run':s.dn==='ro'||s.dn==='bowl'||s.dn==='ct'?'sad':'bat';b.ph+=s.go2?.3:0;b.mood=s.dn&&s.dn!=='ok'?'dizzy':s.go2?'shout':'normal';pose(b,.3);const sw=s.sw&&(s.ph!=='fly'||s.t>=s.sw)&&!s.go2?1:0;s.cr=(s.cr||0)+((sw?1:0)-(s.cr||0))*.4;club.rotation.set(1.35+s.cr*1.5,0,.25-s.cr*1.3);
  r2.G.scale.setScalar(play?2:1.42);r2.x=1.5;r2.y=play?17-e*17:17.6;r2.z=0;r2.face=s.go2?(odd?Math.PI:0):0;r2.pose=s.go2?'run':'idle';r2.ph+=s.go2?.3:0;r2.mood='normal';if(play||me)pose(r2,.3);else r2.G.visible=false;
  if(play||me){p.x=0;p.y=17;p.z=0;p.face=play?Math.atan2(bp[0],-(bp[1]-17)):0;p.G.scale.setScalar(play?2:1.55);p.pose=play?'idle':s.ph==='wait'?(s.t>s.w-.35?'lift':'guard'):s.ph==='fly'&&s.t<.3?'pitch':'idle';p.mood='angry';pose(p,.3)}else p.G.visible=false;
  F.forEach((q,i)=>{const f=s.f?.[i];if(!f||!me&&!play){q.G.visible=false;return}let x=f[0],y=f[1],mv=0;if(play&&H.kind!=='4'&&H.kind!=='6'&&i===H.i){const k=cl((T0-.3)/Math.max(.2,H.t-(H.slip?.8:0)-.3));x=mix(x,H.p[0],k);y=mix(y,H.p[1],k);mv=k>0&&k<1}q.x=x;q.y=y;q.z=0;q.G.scale.setScalar(play?2.2:1.5);q.face=play?Math.atan2(bp[0]-x,-(bp[1]-y)):0;q.pose=mv?'run':play&&i===H.i&&s.th?'pitch':'idle';q.ph+=mv?.3:0;q.mood='normal';pose(q,.3)});
  if(s.dn==='bowl'||s.dn==='ro'&&s.ph==='end'){const k=cl(s.t*4);stp.rotation.x=.9*k;stp.rotation.z=.35*k}else stp.rotation.set(0,0,0);
  if(s.ph==='fly'||s.ph==='end'&&s.bf&&s.t<.25&&!play){const v=s.ph==='end'?1+s.t:u,z0=me?[.5,16.4,2.5]:[.35,11.2,2.1],k=v<.72?v/.72:0,z=v<.72?mix(z0[2],.12,k*k):mix(.12,s.e[1],Math.sin(cl((v-.72)/.28)*1.57));putB(mix(z0[0],s.e[0],v),mix(z0[1],0,v),Math.max(.1,z),1.35)}
  if(play){const w=s.tb-T0;let q=bp;if(H.kind==='pick'&&T0>H.t){const n=.2+H.d/C3().arm,k=me||s.th?cl(1-w/n):cl(1-w/(.1+H.d/C3().slowArm));q=[mix(H.p[0],0,k),mix(H.p[1],0,k),1.4+Math.sin(k*Math.PI)*H.d*.1]}putB(q[0],q[1],q[2],1)}
  if(me&&s.ph==='fly'&&!s.sw){dash.visible=aimD.visible=true;for(const o of[dash,aimD]){o.position.set(s.e[0],s.e[1],.5);o.quaternion.copy(cam.quaternion)}dash.scale.setScalar(.2+1.3*cl(1-u));aimD.scale.setScalar(1)}
  if(!me&&!play&&(s.ph==='wait'||s.ph==='fly')){const f=s.ph==='fly';aimR.visible=aimD.visible=true;for(const o of[aimR,aimD]){o.position.set(f?s.e[0]:s.ax,f?s.e[1]:s.az,.6);o.quaternion.copy(cam.quaternion)}const c=s.hold?s.ch:0;aimR.scale.setScalar(f?.2:.34*(1-.45*Math.min(1,c))+(c>1?.25*(c-1):0));aimR.material.color.set(c>1?'#c43524':c>.75?'#35c96b':'#ff5a45');aimD.scale.setScalar(.8)}
  ren.render(S3,cam)}
pad.onpointerdown=e=>{const b=e.target.closest('button');if(!b||!sc||sc.ph==='card')return;e.preventDefault();X.snd();sc.pad?sc.pad(b.dataset.m):b.dataset.m==='fake'?dFake(sc):dMove(sc,b.dataset.m)};
btn.onpointerdown=e=>{e.preventDefault();X.snd();if(!sc)return;if(sc.o){try{btn.setPointerCapture(e.pointerId)}catch{}sc.btn?sc.btn():sc.o.bat?dSwing(sc):dHold(sc)}else press()};btn.onpointerup=btn.onpointercancel=()=>{if(sc?.hold)dThrow(sc)};addEventListener('keyup',e=>{if((e.code==='Space'||e.code==='KeyJ')&&sc?.hold)dThrow(sc)});
return{CFG,judge,jd,get jo(){return jdO},fan,menu,dodge,cricket,get s(){return sc}};
};
