/* 休息室大追擊：看事件判斷要忍住、嘴炮還是衝上去。index.html 建好場景後呼叫 makeDugout(共用工具)。 */
window.makeDugout=function(X){
const{T,V,cam,ren,S3,flat,bake,sweep,sph,at,rnd,pick,cl,mix,hyp,wrap,DT,store,opt,$,toast,cheer,sfx,noise,show,sun,dome}=X;

/* ==================== 可以調整的數值 ==================== */
const CFG={
  // 正式比賽：每局的事件。hold 該忍、talk 該嘴炮、rush 該衝，陣列代表隨機挑一種；final 是兩隊清空板凳
  innings:[
    {n:7,name:'試探',text:'小挑釁比較多，看清楚表情再決定。',ev:['hold','talk',['hold','talk']],shuffle:1},
    {n:8,name:'升溫',text:'開始有觸身球和惡意滑壘，真假更難分。',ev:['rush','hold',['talk','rush']],shuffle:1},
    {n:9,name:'決戰',text:'前面結的仇會回來，最後是全員大對決。',ev:[['hold','talk'],['rush','hold'],'final']}],
  hp:100,heal:5,            // 起始血量、局間回血
  warnMax:2,                // 幾次警告就驅逐出場
  think:{easy:[10,9,8],mid:[8,7,6],pro:[6,5,4.5]},   // 7、8、9 局的選擇秒數，看完一次才開始倒數
  reply:{easy:12,mid:9,pro:7},                         // 嘴炮的選擇秒數
  rounds:2,                 // 每次嘴炮幾回合
  fight:20,finalFight:28,   // 打架秒數
  size:{7:5,8:6,9:6,final:8},
  score:{right:50,perf:50,holdOnTalk:30,talkOnRush:25,talkOnHold:15,reckless:-20,ump:-10,win:50,early:60},
  dmg:{miss:8,reckless:12,wrongTalk:4,me:.8,mate:.4,foe:1.2,foeMe:3,held:.6,final:1.25,best:5,bestTime:2,ok:2,bad:6},
  foe:{easy:{d:.75,w:.75,cd:1.35},mid:{d:1,w:.58,cd:1},pro:{d:1.25,w:.44,cd:.8}}
};
const US='藍莓隊',THEM='番茄隊',FOES=['大茄','阿醬','薯條','披薩','起司','羅勒','辣椒','洋蔥'],MATES=['小藍','優格','鬆餅','布丁','奶昔','果凍','貝果','麻糬'];
// 嘴炮台詞：o 對手說的，a 依序是最好、普通、失誤
const LINES=[
 ['你們板凳坐得很熱喔？','熱好了，等等讓你坐冷板凳','要你管','真的，我屁股好燙'],
 ['我閉著眼睛都能打到！','難怪你揮棒都像在找眼鏡','那你張開試試看','哇，可以教我嗎'],
 ['你們的球比我阿嬤丟的還慢！','那你還揮空，阿嬤會很難過','才沒有很慢','阿嬤缺球隊嗎？我們缺人'],
 ['這支全壘打送你們當紀念！','收好了，你一整年也就這一顆','不需要','可以幫我簽名嗎'],
 ['聽說你們昨天練到半夜？','對啊，在練怎麼安慰輸球的你','練球很正常吧','沒有，我們在找球'],
 ['你的手套是不是有破洞？','有啊，專門漏掉你的廢話','我的手套好得很','你怎麼知道'],
 ['再吵我就要認真囉！','原來你剛剛都在熱身，辛苦了','來啊','先不要好不好'],
 ['我們教練說你們很弱！','他也說過你會打全壘打，結果呢','你們才弱','我們教練也這樣說'],
 ['球飛太遠，找不到了吧？','找到了，就掉在你吹的牛旁邊','有人去撿了','真的找不到，那顆很貴'],
 ['我跑壘快到你看不見！','是看不見，因為你還在一壘','我看得到','我今天忘記戴眼鏡'],
 ['要不要先想好輸球感言？','借我抄你的，你比較有經驗','我們不會輸','我已經寫好三頁了'],
 ['你們的加油聲好小喔！','怕吵醒你們的打線','等等就大聲了','大家都喉嚨痛'],
 ['我一個人就能贏你們！','難怪你的隊友都在滑手機','那就來試試看','可以分我一點嗎'],
 ['你們的帽子好土喔！','土才好，專門種番茄','我覺得很好看','媽媽買的'],
 ['小心點，我脾氣不太好！','沒關係，你的打擊率更不好','我脾氣也不好','那我坐遠一點'],
 ['剛剛那球是我讓你的！','謝謝，下一球也麻煩你繼續讓','少來了','真的嗎？你人真好'],
 ['我的球速快到會冒煙！','那是你的手臂在求救吧','我們打得到','哪裡失火了']];
const OLD=[['剛剛的帳我還記著！','記性這麼好，怎麼老是忘記暗號','記著就記著','可以分期付款嗎'],['你剛剛很會講嘛！','還好，是你太好接了','還可以啦','我背稿的，後面沒了'],['我想了兩局，想到怎麼回你了！','兩局才一句，難怪比賽這麼久','那你說啊','等一下，我去拿紙筆']];

/* ==================== 介面 ==================== */
const css=document.createElement('style');css.textContent=`
#dug{position:fixed;inset:0;pointer-events:none}#dug button{pointer-events:auto;touch-action:manipulation}
#dhp{position:absolute;left:10px;top:calc(8px + var(--st));width:min(400px,calc(100% - 122px));padding:6px 10px;font-weight:700;font-size:14px;line-height:1.2;display:grid;gap:5px;font-variant-numeric:tabular-nums}
.hp{display:grid;grid-template-columns:3.200em 1fr 1.900em;gap:7px;align-items:center}.hp u{height:15px;border-radius:8px;border:2px solid var(--ink);background:#dfeaf0;overflow:hidden;display:block}.hp i{display:block;height:100%;transition:width .25s}.hp em{font-style:normal;text-align:right;font-weight:900}
#dln{display:flex;justify-content:space-between;gap:6px;font-size:13px}#dln s{text-decoration:none;display:inline-block;width:11px;height:15px;border:2px solid var(--ink);border-radius:3px;margin-left:3px;vertical-align:-2px;background:#dfeaf0}#dln s.on{background:var(--sun)}
#dcap{position:absolute;left:12px;right:12px;margin:auto;width:fit-content;max-width:calc(100% - 24px);top:calc(108px + var(--st));padding:4px 16px;text-align:center;font-weight:900;font-size:20px;line-height:1.35}#dcap small{display:block;font-weight:700;font-size:14px}
#dcard{position:absolute;left:16px;right:16px;margin:auto;top:calc(112px + var(--st));width:min(400px,calc(100% - 32px));padding:14px 18px;text-align:center;box-shadow:0 5px 0 var(--ink)}#dcard p{margin-top:5px}#dcard p:last-child{font-weight:900;color:var(--deep)}
.say{position:absolute;left:0;top:0;max-width:min(270px,74vw);width:max-content;padding:7px 14px;background:#fff;border:3px solid var(--ink);border-radius:18px;font-weight:900;font-size:18px;line-height:1.35;text-align:center}.say:after{content:"";position:absolute;left:calc(50% - 8px);bottom:-10px;width:14px;height:14px;background:#fff;border:solid var(--ink);border-width:0 3px 3px 0;transform:rotate(45deg)}
#dbot{position:absolute;left:12px;right:12px;margin:auto;width:min(560px,calc(100% - 24px));bottom:calc(16px + var(--sb));display:grid;gap:9px}
#dtime{height:16px;border:3px solid var(--ink);border-radius:9px;background:var(--paper);overflow:hidden;position:relative}#dtime i{display:block;height:100%;background:var(--red)}
#dtip{justify-self:center;background:var(--ink);color:#fff;border-radius:9px;padding:2px 12px;font-weight:700;font-size:15px;text-align:center}
#dch{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}#dch button{min-height:92px;border:4px solid var(--ink);border-radius:20px;box-shadow:0 5px 0 var(--ink);font-weight:900;font-size:25px;line-height:1.2}#dch small{display:block;font-size:13px;font-weight:700}#dch button:active,#dop button:active,#dbr:active,.fb:active{transform:translateY(4px);box-shadow:none}
#dch [data-c=hold]{background:#bfe6fb}#dch [data-c=talk]{background:var(--sun)}#dch [data-c=rush]{background:var(--deep);color:#fff}
#dbeat{height:26px;border:3px solid var(--ink);border-radius:13px;background:var(--paper);position:relative;overflow:hidden}#dbeat b{position:absolute;top:0;bottom:0;left:38%;width:24%;background:var(--sun);font-size:13px;line-height:20px;text-align:center}#dbeat i{position:absolute;top:0;bottom:0;width:7px;margin-left:-3px;background:var(--red)}
#dop{display:grid;gap:8px}#dop button{min-height:56px;background:var(--paper);border:3px solid var(--ink);border-radius:16px;box-shadow:0 4px 0 var(--ink);font-weight:900;font-size:18px;padding:6px 12px;line-height:1.3}#dop button.best{background:var(--sun)}#dop button.off{opacity:.45}
@media(orientation:landscape) and (max-height:560px){#dop{grid-template-columns:repeat(3,1fr)}#dbot{width:min(760px,calc(100% - 24px))}#dch button{min-height:70px}#dcap,#dcard{top:calc(8px + var(--st));right:122px;left:auto;margin:0;max-width:38vw}#dhp{width:min(340px,44vw)}#dug:not([hidden])~#toast{top:calc(8px + var(--st));left:calc(min(340px,44vw) + 18px);right:122px}#dug:not([hidden])~#toast b{font-size:32px}}
#dbr{justify-self:center;position:relative;width:150px;height:150px;border-radius:50%;background:#bfe6fb;border:5px solid var(--ink);box-shadow:0 5px 0 var(--ink);font-weight:900;font-size:24px;margin:50px 0 36px}#dbr i{position:absolute;inset:-5px;border-radius:50%;border:7px solid var(--red);pointer-events:none}
.fb{position:absolute;border:4px solid var(--ink);border-radius:50%;font-weight:900;box-shadow:0 5px 0 var(--ink);touch-action:none!important}
#fpush{right:max(16px,env(safe-area-inset-right,0px));bottom:calc(28px + var(--sb));width:112px;height:112px;background:var(--deep);color:#fff;font-size:27px}#fpush.j{background:var(--sun);color:var(--ink)}
#fdod{right:calc(max(16px,env(safe-area-inset-right,0px)) + 112px);bottom:calc(20px + var(--sb));width:86px;height:86px;background:#bfe6fb;font-size:22px}
#fclk{position:absolute;right:14px;top:calc(58px + var(--st));text-align:right;font-weight:900;font-size:34px;color:#fff;-webkit-text-stroke:7px var(--ink);paint-order:stroke fill;font-variant-numeric:tabular-nums}
`;document.head.append(css);
const el=document.createElement('div');el.id='dug';el.hidden=true;el.innerHTML=`<div id="dhp" class="box"></div><div id="dcap" class="box" hidden></div><div id="fclk" hidden></div><div class="say" hidden></div><div class="say" hidden></div><div id="dcard" class="box" hidden></div>
<div id="dbot" hidden><span id="dtip"></span><div id="dtime"><i></i></div><div id="dch"><button data-c="hold">忍住<small>不小心的</small></button><button data-c="talk">嘴炮<small>只是挑釁</small></button><button data-c="rush">衝！<small>惡意動手</small></button></div>
<div id="dbeat"><b>時機</b><i></i></div><div id="dop"></div><button id="dbr"><i></i><span>吸氣…</span></button></div>
<button class="fb" id="fpush" hidden>推擠</button><button class="fb" id="fdod" hidden>閃躲</button>`;$('hud').before(el);
const says=el.querySelectorAll('.say'),vis=(id,v)=>{if($(id).hidden===!!v)$(id).hidden=!v},txt=(e,s)=>{if(e.textContent!==s)e.textContent=s};

/* ==================== 角色 ==================== */
const root=new T.Group();root.visible=false;S3.add(root);
const faceT={};for(const k of['normal','angry','smirk','sorry','dizzy','shout','happy'])faceT[k]=flat({transparent:true,depthWrite:false,map:X.tex(256,256,g=>{
  const I='#17324a';g.lineCap='round';g.strokeStyle=g.fillStyle=I;const L=(w,...p)=>{g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()},A=(x,y,r,a,b,w=12)=>{g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke()};
  for(const s of[-1,1]){const x=128+s*50;
    if(k==='dizzy'){L(13,x-19,72,x+19,110);L(13,x+19,72,x-19,110)}else if(k==='happy'||k==='smirk'&&s>0)A(x,104,20,Math.PI*1.1,Math.PI*1.9,13);
    else{g.beginPath();g.ellipse(x,96,14,k==='sorry'?17:23,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+5,88,5,0,7);g.fill();g.fillStyle=I}
    if(k==='angry'||k==='shout')L(15,x+s*30,42,x-s*22,68);if(k==='smirk')L(13,x+s*28,48,x-s*22,s<0?66:46);if(k==='sorry')L(12,x+s*28,68,x-s*20,44)}
  if(k==='normal')A(128,140,26,.6,Math.PI-.6,11);if(k==='angry')A(128,196,34,Math.PI*1.2,Math.PI*1.8);if(k==='sorry')A(128,190,20,Math.PI*1.15,Math.PI*1.85,11);if(k==='dizzy'){g.beginPath();g.ellipse(128,170,17,22,0,0,7);g.fill()}
  if(k==='smirk'){L(13,96,166,130,172,172,146)}
  if(k==='shout'||k==='happy'){g.beginPath();g.ellipse(128,164,k==='shout'?36:32,k==='shout'?32:26,0,0,7);g.fill();g.fillStyle='#ff7a6b';g.beginPath();g.ellipse(128,180,20,12,0,0,7);g.fill()}
  if(k==='sorry'){g.fillStyle='#6cc4f5';g.beginPath();g.ellipse(222,60,11,19,0,0,7);g.fill()}})});
const faceG=new T.SphereGeometry(.392,14,10,Math.PI/2-.85,1.7,1.02,1.2),HEAD=1.62;
function proto(j,pn,cp,sk,sleeve){const P=new T.Group(),W=new T.Group(),B=new T.Group();P.name='P';W.name='W';B.name='B';P.add(W);B.position.y=.62;W.add(B);const O=[];
  O.push([at(sweep([[0,.5,0],[0,.86,0],[0,1.2,0]],[.27,.29],.21,{n:10,m:12}),0,-.62,0),j],[at(new T.CylinderGeometry(.272,.272,.09,14),0,-.02,0),'#17324a'],[at(sph(.39),0,HEAD-.62,0),sk],[at(sph(.085),-.39,HEAD-.66,0),sk],[at(sph(.085),.39,HEAD-.66,0),sk]);bake(O,.032,B);
  const f=new T.Mesh(faceG,faceT.normal);f.name='F';f.position.y=HEAD-.62;f.renderOrder=2;B.add(f);
  const c=bake([[sph(.415,0,7,0,1.4),cp],[at(new T.CylinderGeometry(.27,.27,.045,14),0,.09,.31),cp],[at(sph(.05),0,.41,0),cp]],.032);c.name='C';c.position.y=HEAD-.56;B.add(c);
  for(const s of[-1,1]){const A=bake([[sweep([[0,.02,0],[s*.05,-.2,0]],[.12,.105],.11,{n:6,m:8}),j],[sweep([[s*.04,-.17,0],[s*.06,-.4,0]],[.08,.075],.075,{n:6,m:8}),sleeve],[at(sph(.115),s*.06,-.47,0),sk]],.032,B);A.name=s<0?'AL':'AR';A.position.set(s*.29,.5,0);
    const L=bake([[sweep([[0,.03,0],[0,-.42,0]],[.14,.115],.13,{n:6,m:8}),pn],[sweep([[0,-.5,-.08],[0,-.5,.17]],.1,.08,{ref:[0,1,0],n:6,m:8}),'#17324a']],.032,W);L.name=s<0?'LL':'LR';L.position.set(s*.14,.62,0)}
  return P}
const PR=[proto('#ffffff','#fffdf2','#1d62d8','#ffcfa3','#1d62d8'),proto('#ffffff','#fffdf2','#1d62d8','#c98f62','#1d62d8'),proto('#f0432f','#f6e7d2','#b32614','#ffcfa3','#f0432f'),proto('#f0432f','#f6e7d2','#b32614','#c98f62','#f0432f'),proto('#39434f','#8d99a6','#20272f','#ffd9b8','#39434f')];
const shG=new T.CircleGeometry(.5,16),shM=flat({color:'#1d3a2a',transparent:true,opacity:.3,depthWrite:false});
function guy(team,k){const G=PR[team===2?4:team*2+(k%3===1?1:0)].clone(true),q={G,team,x:0,y:0,face:0,pose:'idle',mood:'normal',z:0,ph:k*1.7,cur:[0,.15,0,.15,0,0,0,0,0,0],cap:1,cz:0};for(const n of['W','B','F','C','AL','AR','LL','LR'])q[n]=G.getObjectByName(n);
  q.sh=new T.Mesh(shG,shM);q.sh.rotation.x=-Math.PI/2;q.sh.position.y=.03;G.add(q.sh);G.scale.setScalar(1.2);G.visible=false;root.add(G);return q}
const pool=[[],[],[]];for(let i=0;i<8;i++){pool[0].push(guy(0,i));pool[1].push(guy(1,i))}pool[2].push(guy(2,0));
// 姿勢：左手 x,z、右手 x,z、左腳、右腳、上身前傾、側傾、整體後倒、高度
const POSE={idle:[0,.18,0,.18,0,0,0,0,0,0],guard:[-1.35,.05,-1.35,.05,.15,-.15,.12,0,0,0],wind:[-.9,.3,.95,.5,-.3,.35,-.3,0,0,0],push:[-1.55,.02,-1.55,.02,.55,-.6,.42,0,0,0],fall:[-2.5,.9,-2.7,.9,-.35,.15,0,0,-1.5,.2],held:[-2.9,.5,-2.6,.6,.2,-.2,.1,.15,0,0],hug:[-1.5,-.1,-1.5,-.1,.3,-.3,.3,0,0,0],
 hips:[.35,.75,.35,.75,0,0,-.18,0,0,0],bow:[.2,.1,-.9,-.1,0,0,.62,0,0,0],point:[.3,.6,-1.6,.1,0,.2,.08,0,0,0],shrug:[-.7,.95,-.7,.95,0,0,-.05,.15,0,0],up:[-2.95,.35,-2.95,.35,0,0,-.05,0,0,0],bat:[-1.2,-.5,-1.5,.15,-.25,.25,.15,0,0,0],lift:[-1.7,.1,-2.4,.2,-1.1,.1,-.15,0,0,0],pitch:[-.3,.5,-1.7,.1,.5,-.5,.6,0,0,0],slide:[-2.2,.9,-1.6,.9,-.2,-.5,.25,0,-1.05,.12],sit:[-.6,.1,-.6,.1,-1.5,-1.5,.1,0,0,-.35],dodge:[-1.2,.4,-1.2,.4,-.5,.6,.5,.5,0,0],sad:[.1,.02,.1,.02,0,0,.45,0,0,0],help:[.1,.2,-1.2,.05,.2,-.2,.55,0,0,0]};
function pose(q,rate=.22){const p=q.pose,t=X.time()+q.ph,c=q.cur;let P=POSE[p]||POSE.idle,o=[0,0,0,0,0,0,0,0,0,0];
  if(p==='run'){const a=Math.sin(t*15);P=[a*1.1,.2,-a*1.1,.2,-a*1.05,a*1.05,.2,0,0,Math.abs(Math.cos(t*15))*.08]}
  if(p==='walk'){const a=Math.sin(t*7);P=[a*.5,.2,-a*.5,.2,-a*.5,a*.5,0,a*.06,0,0]}
  if(p==='limp'){const a=Math.sin(t*6);P=[.1,.1,-.9,-.2,-a*.25,a*.6,.35,.18+a*.12,0,0]}
  if(p==='dance'){const a=Math.sin(t*9);P=[-2.7+a*.3,.7,-2.7-a*.3,.7,a*.35,-a*.35,0,a*.32,0,Math.abs(a)*.16]}
  if(p==='laugh'){P=[-.9,-.25,.35,.75,0,0,-.22+Math.sin(t*17)*.07,0,0,0]}
  if(p==='jump'){const a=Math.abs(Math.sin(t*8));P=[-2.95,.35,-2.95,.35,-a*.4,a*.4,0,0,0,a*.4]}
  if(p==='wave'){P=[-.1,.2,-2.8,.3+Math.sin(t*11)*.45,0,0,0,0,0,0]}
  if(p==='idle'||p==='hips')o[6]=Math.sin(t*2.4)*.03;if(p==='held'){o[0]=Math.sin(t*16)*.4;o[2]=-Math.sin(t*16)*.4}if(p==='bow')o[6]=Math.sin(t*5)*.12;
  for(let i=0;i<10;i++)c[i]+=(P[i]+o[i]-c[i])*rate;
  q.AL.rotation.set(c[0],0,-c[1]);q.AR.rotation.set(c[2],0,c[3]);q.LL.rotation.x=c[4];q.LR.rotation.x=c[5];q.B.rotation.set(c[6],0,c[7]);q.W.rotation.x=c[8];q.W.position.y=c[9]+q.z;
  if(q.F.material!==faceT[q.mood])q.F.material=faceT[q.mood];
  // 帽子：被推倒時飛起來，站起來就戴回去
  if(q.cap<1){q.cap=Math.min(1,q.cap+DT/1.1);const u=q.cap;q.C.position.set(Math.sin(u*3)*.5,HEAD-.56+4.4*u*(1-u),-.8*Math.sin(u*Math.PI));q.C.rotation.set(-u*Math.PI*4,0,u*Math.PI*2)}else if(p==='bow'){q.C.position.set(.34,.05,.5);q.C.rotation.set(.3,0,0)}else{q.C.position.set(0,HEAD-.56,0);q.C.rotation.set(0,0,0)}
  q.G.position.set(q.x,0,-q.y);q.G.rotation.y=q.face;q.G.visible=true}
const lookAt=(q,x,y)=>{q.face=Math.atan2(x-q.x,-(y-q.y))},hideAll=()=>{for(const p of pool)for(const q of p){q.G.visible=false;q.cap=1;q.z=0}bat.visible=ballM.visible=mark.visible=arrow.visible=false;for(const f of fx)f.s.visible=false;for(const b of bangs)b.visible=false};
const bat=bake([[sweep([[0,-.5,0],[0,0,0],[0,.75,0]],[.045,.1],.1,{m:8}),'#e8b266']],.025,root),ballM=bake([[sph(.13),'#ffffff']],.03,root);
const mark=new T.Mesh(new T.RingGeometry(.62,.8,32),flat({color:'#ffd23e',transparent:true,depthWrite:false}));mark.rotation.x=-Math.PI/2;root.add(mark);
const arrow=bake([[new T.ConeGeometry(.28,.45,4).rotateX(Math.PI),'#ffd23e']],.05,root);
/* 煙霧、星星、驚嘆號 */
const spr=(f,o={})=>new T.SpriteMaterial({map:X.tex(128,128,f),transparent:true,depthWrite:false,...o}),I2='#17324a';
const M={puff:spr(g=>{for(const[c,k]of[[I2,6],['#fff6e2',0]]){g.fillStyle=c;for(const[x,y,r]of[[64,70,34],[36,74,22],[92,74,22],[50,46,24],[80,46,24]]){g.beginPath();g.arc(x,y,r+k-4,0,7);g.fill()}}}),
 star:spr(g=>{g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?25:55;g.lineTo(64+Math.cos(a)*r,66+Math.sin(a)*r)}g.closePath();g.fillStyle='#ffd23e';g.strokeStyle=I2;g.lineWidth=9;g.lineJoin='round';g.fill();g.stroke()}),
 bang:spr(g=>{g.font='900 118px sans-serif';g.textAlign='center';g.lineWidth=18;g.strokeStyle=I2;g.lineJoin='round';g.fillStyle='#ff5a45';g.strokeText('!',64,106);g.fillText('!',64,106)},{depthTest:false}),
 sos:spr(g=>{g.fillStyle='#fff';g.strokeStyle=I2;g.lineWidth=8;g.beginPath();g.roundRect(8,26,112,68,24);g.fill();g.stroke();g.fillStyle='#c43524';g.font='900 46px sans-serif';g.textAlign='center';g.fillText('SOS',64,77)},{depthTest:false})};
const fx=[];for(let i=0;i<60;i++){const s=new T.Sprite(M.puff);s.visible=false;root.add(s);fx.push({s,t:9,l:1})}let fi=0;
function burst(x,y,n=5,st=4,h=1){for(let i=0;i<n+st;i++){const f=fx[fi=(fi+1)%60],a=rnd(0,6.3),v=rnd(1,3.6);f.s.material=i<n?M.puff:M.star;Object.assign(f,{t:0,l:rnd(.45,.85),x,y,z:h,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:i<n?rnd(.3,1.6):rnd(3,5.5),g:i<n?0:9,k:i<n?rnd(.9,1.6):rnd(.45,.75)})}}
function stepFx(){for(const f of fx){f.t+=DT;const u=f.t/f.l;f.s.visible=u<1;if(u>=1)continue;f.vz-=f.g*DT;f.x+=f.vx*DT;f.y+=f.vy*DT;f.z=Math.max(.1,f.z+f.vz*DT);f.s.position.set(f.x,f.z,-f.y);f.s.scale.setScalar(f.k*Math.sin(Math.PI*Math.min(1,.25+u*.75)))}}
const bangs=[];for(let i=0;i<17;i++){const s=new T.Sprite(M.bang);s.visible=false;s.renderOrder=8;root.add(s);bangs.push(s)}
/* 休息室前景：屋簷、欄杆和隊友的後腦勺，跟著鏡頭縮放 */
const frame=new T.Group(),fans=[];root.add(frame);bake([[new T.BoxGeometry(9,.42,.1),'#1b4f9c'],[at(new T.BoxGeometry(9,.07,.12),0,-.24,0),'#ffd23e']],.012,frame).position.set(0,1.12,-1);const rail=bake([[new T.CylinderGeometry(.035,.035,9,8).rotateZ(Math.PI/2),'#ffd23e'],...[-3,-2,-1,0,1,2,3].map(i=>[at(new T.CylinderGeometry(.022,.022,1,8),i*.55+.27,-.5,0),'#ffd23e'])],.01,frame);
for(let i=0;i<4;i++){const g=bake([[sph(.17),i%2?'#c98f62':'#ffcfa3'],[at(sph(.182,0,7,0,1.6),0,.01,0),'#1d62d8'],[at(sph(.02),0,.19,0),'#1d62d8'],[sweep([[0,-.1,0],[0,-.5,0]],[.13,.26],.16,{n:6,m:10}),'#ffffff']],.012,frame);fans.push(g)}

/* ==================== 鏡頭 ==================== */
const DUG=[-17,4],cf={x:0,y:14,z:1.4,w:7},cw={...cf};let view='dug',snapC=1,over01=0,shake=0;
const focus=(x,y,w=5,z=1.5)=>{cw.x=x;cw.y=y;cw.w=w;cw.z=z};
// 每格更新一次，畫面更新率不同時速度才會一樣
function follow(){const k=snapC?1:.1;for(const n in cf)cf[n]+=(cw[n]-cf[n])*k;over01+=((view==='top'?1:0)-over01)*(snapC?1:.055);snapC=0;if(shake>0)shake-=DT}
function camera(){const a=cam.aspect,P=V(DUG[0],2.3,-DUG[1]),tall=a<.8;
  const low=innerHeight<560,d=hyp(cf.x-DUG[0],cf.y-DUG[1]),h=Math.max(cf.w*(low?.95:a>1?1.2:.62),cf.w/a*.86),f1=cl(2*Math.atan(h/2/d)*180/Math.PI,5,66),vh=2*d*Math.tan(f1*Math.PI/360);
  const L=V(cf.x,cf.z-vh*(tall?(innerHeight<740?.02:.1):low?.13:a>1?-.02:.07),-cf.y),f2=46,W=cf.w,D2=Math.max(W/a,W*.62)/2/Math.tan(f2*Math.PI/360),P2=V(cf.x*.7,D2*.8,-cf.y+D2*.62+(tall?(innerHeight<740?.2:1.2):.5)),L2=V(cf.x*.7,0,-cf.y+(tall?(innerHeight<740?.2:1.2):.5));
  const u=over01<.005?0:over01>.995?1:over01,fv=mix(f1,f2,u);P.lerp(P2,u);L.lerp(L2,u);if(shake>0){P.x+=rnd(-.08,.08);P.y+=rnd(-.08,.08)}
  cam.position.copy(P);cam.up.set(0,1,0);cam.lookAt(L);if(Math.abs(cam.fov-fv)>.005){cam.fov=fv;cam.updateProjectionMatrix()}cam.updateMatrixWorld();dome.position.copy(P);
  frame.visible=u<.35&&M0!=='menu';if(frame.visible){const q=Math.tan(fv*Math.PI/360);frame.position.copy(P);frame.quaternion.copy(cam.quaternion);frame.scale.set(q*2,q*2,2);frame.position.y+=0;rail.position.set(0,a<.8?-.47:-.7,-1.03);frame.children[0].position.y=a<.8?1.13:1.2;const n=a<.8?3:4;fans.forEach((g,i)=>{g.visible=i<n;const wd=Math.min(a,1.5);g.scale.setScalar(.62);g.position.set((i-(n-1)/2)*wd*(n===3?.66:.38),(a<.8?-.4:-.62)+Math.max(0,Math.sin(X.time()*(phase==='banter'?9:3)+i*2))*(phase==='banter'?.07:.025),-1.02-i*.01)})}}
const pv=V(0,0,0);function bubble(i,q,s){const e=says[i];if(!s){if(!e.hidden)e.hidden=true;return}txt(e,s);pv.set(q.x,q.z+2.75,-q.y).project(cam);const w=innerWidth,h=innerHeight;if(e.hidden)e.hidden=false;const bw=e.offsetWidth,bh=e.offsetHeight,low=h<560,x=cl((pv.x*.5+.5)*w-bw/2,low?Math.min(340,w*.44)+18:8,w-bw-(low?118:8)),y=cl((.5-pv.y*.5)*h-bh-10,low?8:h<740&&w<h?100:176,h*.62);e.style.transform=`translate(${x|0}px,${y|0}px)`}

/* ==================== 場上事件 ====================
   play(t,c) 依時間擺出畫面，重播時從 0 開始。c.o 對手、c.m 我方、c.u 裁判；c.quiet 時不顯示台詞，只能看動作 */
// 從休息室看一壘時，side 往畫面右邊，back 往遠處
const b1=(side,back=0)=>[19.4+.39*side+.92*back,19.6-.92*side+.39*back];
const MD=[0,18.4],HM=[-.9,.3],B3=[-19.4,19.4],B1=[19.4,19.4],seg=(t,a,b)=>cl((t-a)/(b-a)),put=(q,x,y,fx,fy,p,m='normal')=>{q.x=x;q.y=y;if(fx!==undefined)lookAt(q,fx,fy);q.pose=p;q.mood=m;q.on=1};
const say=(c,q,s)=>{c.say=[q,c.quiet?'':s]};
const ballAt=(x,y,z)=>{ballM.visible=true;ballM.position.set(x,z,-y)},batAt=(x,y,z,r)=>{bat.visible=true;bat.position.set(x,z,-y);bat.rotation.set(r,0,r*.6+.5)};
// 投打對決：1.1 秒出手，1.55 秒到本壘
function pitch(t,c,aim,after){const p=c.o,b=c.m,u=c.u;put(u,.3,-3.2,0,10,'guard');put(p,...MD,0,0,t<.45?'idle':t<1.05?'lift':t<1.7?'pitch':'idle','angry');put(b,...HM,0,18,'bat');if(t<1.7||!after)batAt(HM[0]+.25,HM[1]-.3,2.5,-.5);
  if(t<1.05)focus(0,17,5);else if(t<2.3)focus(-.6,.6,5.5);if(t>1.1&&t<1.6){const k=seg(t,1.1,1.55);ballAt(mix(0,aim[0],k),mix(18,aim[1],k),mix(2.1,aim[2],k))}}
const EV={
 hbpBad:{k:'rush',n:'觸身球！',a:'投手',why:'投手砸完人還叉腰偷笑，這是故意的',play(t,c){pitch(t,c,[-.8,.3,1.5],1);if(t>1.55){put(c.m,-1.4-.5*seg(t,1.55,1.9),.2,0,18,'fall','dizzy');if(t<2.3){const k=t-1.55;ballAt(-.8+k*3,.5+k*2,1.5+k*3-k*k*4)}}if(t>2.3){focus(0,18,4.2);put(c.o,...MD,...DUG,'laugh','smirk');say(c,c.o,'哎呀，我手「滑」了一下～')}}},
 hbpSorry:{k:'hold',n:'觸身球！',a:'投手',why:'投手馬上脫帽鞠躬，這球是失手',play(t,c){pitch(t,c,[-.8,.3,1.5],1);if(t>1.55)put(c.m,-1.4-.5*seg(t,1.55,1.9),.2,0,18,'fall','dizzy');if(t>2.3){focus(0,18,4.2);put(c.o,...MD,-1,0,'bow','sorry');say(c,c.o,'對不起！真的對不起！')}}},
 graze:{k:'hold',n:'球擦到衣服！',a:'投手',why:'球只擦到袖子，打者自己都說沒事',play(t,c){pitch(t,c,[-.5,.3,1.3],1);if(t>1.55&&t<2.2){const k=t-1.55;ballAt(-.5-k*1.5,.3-k*7,1.3-k)}if(t>2.1){focus(-.6,1,4.2);put(c.m,HM[0]+seg(t,3.6,5.4)*2.4,HM[1]+seg(t,3.6,5.4)*2,...DUG,t>3.6?'walk':'wave','happy');say(c,c.m,'沒事沒事，只擦到袖子')}}},
 slideBad:{k:'rush',n:'滑壘撞倒三壘手！',a:'跑者',why:'跑者抬腳撞人，還站著嗆聲',play(t,c){slide(t,c,1);if(t>2.2){focus(B3[0]-.5,B3[1],5.4);put(c.o,B3[0]+.9,B3[1]-.2,c.m.x,c.m.y,'point','smirk');say(c,c.o,'誰叫你要站在這裡！')}}},
 slideOk:{k:'hold',n:'滑壘撞倒三壘手！',a:'跑者',why:'跑者馬上彎腰伸手扶人，只是煞不住',play(t,c){slide(t,c,0);if(t>2.2){focus(B3[0]-.5,B3[1],5.4);put(c.o,B3[0]-.1,B3[1]+.2,c.m.x,c.m.y,'help','sorry');say(c,c.o,'你還好嗎？我煞不住')}}},
 flipBad:{k:'talk',n:'全壘打甩棒！',a:'打者',why:'他對著我們甩棒炫耀，用講的回敬就好',play(t,c){flip(t,c);if(t>2.4){focus(c.o.x,c.o.y,4.4);put(c.o,-1.2,.6,...DUG,'point','smirk');say(c,c.o,'有沒有看到？飛很遠喔～')}}},
 flipOk:{k:'hold',n:'全壘打甩棒！',a:'打者',why:'他是跟自己的隊友慶祝，沒有針對我們',play(t,c){flip(t,c);if(t>2.4){focus(.3,1.1,5.2);put(c.o,-.1,1.7,.3,-.2,'jump','happy');put(c.o2,.3,-.1,-.1,1.7,'jump','happy');say(c,c.o,'媽！我打到了！')}}},
 tagBad:{k:'rush',n:'一壘出事了！',a:'一壘手',why:'對手先動手推人，要去挺隊友',play(t,c){run1(t,c);if(t>1.9){focus(...b1(.2),5.6);put(c.m,...b1(.2+1.1*seg(t,2,2.4)),...b1(-1),t>2?'fall':'idle','dizzy');put(c.o,...b1(-1),c.m.x,c.m.y,t<2.4?'push':'hips','angry');say(c,c.o,'走開啦！擋到我了！')}}},
 tripOk:{k:'hold',n:'一壘出事了！',a:'一壘手',why:'旁邊沒有人碰他，是隊友自己絆倒',play(t,c){run1(t,c);if(t>1.6){focus(...b1(-.2),6);put(c.o,...b1(-2,.6),...b1(1),'shrug','normal');put(c.m,...b1(.9),...DUG,t<2.6?'fall':'sit',t<2.6?'dizzy':'sorry');say(c,c.m,t<2.6?'哎唷！':'我自己踩到鞋帶…')}}},
 outBad:{k:'talk',n:'隊友被判出局！',a:'一壘手',why:'對手跳舞說掰掰，回一句就好，不用動手',play(t,c){run1(t,c);if(t>1.6)call(t,c);if(t>2.8){focus(...b1(-.6),5);put(c.o,...b1(-.8),...DUG,'dance','smirk');say(c,c.o,'出局囉～掰掰～')}}},
 outOk:{k:'hold',n:'隊友被判出局！',a:'一壘手',why:'隊友自己都承認慢了一步，判得沒錯',play(t,c){run1(t,c);if(t>1.6)call(t,c);if(t>2.8){focus(...b1(.5),5);put(c.m,...b1(.6),...DUG,'shrug','sorry');say(c,c.m,'真的慢了一步啦')}}},
 slowBad:{k:'talk',n:'他跑壘好慢…',a:'打者',why:'他故意慢慢走還揮手，最適合用嘴炮回',play(t,c){const k=seg(t,0,5.6),x=mix(-19,-9.5,k),y=mix(20,10.5,k);put(c.o,x,y,...(t>1.8?DUG:[-6,7]),t>1.8?'wave':'walk','smirk');focus(x,y,4.8);if(t>1.8)say(c,c.o,'慢慢走，你們才看得清楚～')}},
 slowOk:{k:'hold',n:'他跑壘好慢…',a:'打者',why:'他抱著腿一拐一拐，是真的抽筋',play(t,c){const k=seg(t,0,5.6),x=mix(-19,-11,k),y=mix(20,12,k);put(c.o,x,y,-6,7,t>1.4?'limp':'walk',t>1.4?'sorry':'normal');focus(x,y,4.8);if(t>1.8)say(c,c.o,'等一下…腿抽筋了…')}},
 charge:{k:'rush',n:'投手衝過來了！',a:'投手',why:'投手摔手套衝向打者，全隊都要上',play(t,c){charge(t,c);if(t>2.2){focus(-.3,1,5.6);put(c.o,.1,2.2,...HM,t%.8<.4?'push':'wind','shout');put(c.m,-1.2-.5*seg(t,2.2,2.8),-.2,.1,2.2,'guard','sorry');say(c,c.o,'你剛剛瞪我是不是！')}}},
 hug:{k:'hold',n:'投手衝過來了！',a:'投手',why:'投手是跑去抱自己的捕手慶祝三振',play(t,c){charge(t,c,1);if(t>2.2){focus(.4,.7,6.8);put(c.o,.35,.6,.4,-1.5,'hug','happy');put(c.o2,.4,-.75,.35,.4,'hug','happy');put(c.m,.8,2.9,...DUG,'shrug');say(c,c.o,'三振了！你接得超好！')}}},
 final:{k:'rush',n:'他推了我們教練！',a:'打者',final:1,why:'連教練都推，全員清空板凳',play(t,c){const k=seg(t,0,1.5),x=mix(-4,-11,k),y=mix(8,5.7,k);put(c.m,-11.2,4.1-.3*seg(t,1.8,2.1),x,y,t>1.8?'fall':'shrug',t>1.8?'dizzy':'normal');put(c.o,x,y,-11.2,4,t<1.5?'run':t<2?'push':'hips',t<2?'shout':'angry');put(c.o2,mix(-1,-8.8,k),mix(10,7.6,k),-12,5,t<1.6?'run':'guard','angry');focus(-11,4.7,6.9);if(t>1.9)say(c,c.o,'新仇舊恨，今天一次算！')}}
};
function slide(t,c,bad){const k=seg(t,0,1.5),x=mix(-12,B3[0]+.5,k),y=mix(26.8,B3[1]+.5,k);put(c.m,B3[0]-.4,B3[1]-.3,-10,28,'guard');put(c.o,x,y,...B3,t<.95?'run':'slide',bad?'angry':'shout');if(t>1.45)put(c.m,B3[0]-.6-.9*seg(t,1.45,1.8),B3[1]-.6,...B3,'fall','dizzy');if(t<1.5)focus(x,y,6);else focus(B3[0],B3[1],5.5)}
function flip(t,c){put(c.u,.3,-3.2,0,10,'guard');put(c.o,-.9,.3,0,18,t<.9?'bat':t<1.5?'pitch':'up',t<1.5?'angry':'happy');focus(-.7,1,5.6);if(t<.8)ballAt(0,mix(18,.8,t/.8),1.6);else if(t<2){const k=t-.8;ballAt(k*9,.8+k*30,1.6+k*14)}if(t<1.5)batAt(-.6,.1,t<.9?2.5:1.6,t<.9?-.5:1.5);else if(t<2.6){const k=t-1.5;batAt(-.6-k*1.2,.1+k*.8,2+k*7-k*k*7,k*13)}}
function run1(t,c){const k=seg(t,0,1.55),x=mix(13,B1[0]+.2,k),y=mix(13,B1[1]+.6,k);put(c.o,...b1(-1),0,20,'guard');put(c.m,x,y,x+1,y+1,'run','shout');focus(mix(x,B1[0],.5),mix(y,B1[1],.5),6);if(t<1.4)ballAt(mix(0,B1[0]-.6,t/1.4),mix(30,B1[1]+.9,t/1.4),1.6)}
function call(t,c){put(c.u,...b1(2.3,.3),...b1(0),'point','shout');put(c.m,...b1(.6),c.u.x,c.u.y,'idle','sorry');focus(...b1(.8),6.2)}
function charge(t,c,cel){put(c.u,2.6,-2.6,0,3,'idle');put(c.m,...HM,0,18,t<1.1?'bat':'idle');if(cel)put(c.o2,.4,-1.5,0,10,'guard');const k=seg(t,.9,2.2);put(c.o,mix(0,.2,k),mix(18.4,cel?1:2.4,k),0,0,t<.9?(cel?'up':'hips'):'run',t<.9&&!cel?'angry':'shout');focus(mix(0,-.2,k),mix(18,2,k),5.2)}
const KEYS=k=>Object.keys(EV).filter(e=>EV[e].k===k&&!EV[e].final),DUR=6.2;

/* ==================== 流程 ==================== */
let M0='menu',S=null,phase='',ph=0,E=null,B=null,busy=0;
const D=()=>opt.dif;
function clear(){for(const i of['dcap','dcard','dbot','fpush','fdod','fclk'])vis(i,0);says[0].hidden=says[1].hidden=true;hideAll()}
function to(p){phase=p;ph=0;clear()}
const base=()=>({hp:[CFG.hp,CFG.hp],rage:0,warn:0,n:0,pts:0,jud:0,perf:0,pn:0,grudge:{},used:[],lines:[],st:{ko:0,dodge:0,res:0,best:0,right:0,rush:0},low:{v:999},ej:0});
const TOTAL=()=>S.key==='g'?9:S.key==='see'?8:S.key==='talk'?4:S.key==='fight'?2:6;
function begin(key){M0='play';S={key,ii:0,q:[],...base()};X.enter('play');show('');toast('');if(key==='g')inning();else nextP()}
const shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
function card(h,l,t,go){to('card');S.ct=t;S.cgo=go;$('dcard').innerHTML=`<h2>${h}</h2>${l.map(x=>`<p>${x}</p>`).join('')}<p id="dcn"></p>`;vis('dcard',1);view='dug';focus(0,12,16,2);snapC=1;hud()}
function inning(){const I=CFG.innings[S.ii];S.q=I.ev.map(e=>Array.isArray(e)?pick(e):e);if(I.shuffle)S.q=shuf(S.q);S.ei=0;card(`${I.n} 局　${I.name}`,[I.text,S.ii?`休息一下，兩隊各回 ${CFG.heal} 格血。`:'血量歸零，或吃到兩次警告就輸了。'],6,nextG)}
function nextG(){if(S.hp[0]<=0||S.hp[1]<=0||S.ej)return over();
  if(S.ei>=S.q.length){S.ii++;if(S.ii>=CFG.innings.length)return over();S.hp=S.hp.map(h=>Math.min(CFG.hp,h+CFG.heal));return inning()}
  event(S.q[S.ei++])}
function nextP(){if(S.n>=TOTAL())return over();S.hp=S.key==='mix'?S.hp.map(h=>Math.max(h,40)):[CFG.hp,CFG.hp];
  const go=()=>{if(S.key==='talk'){E={ev:{n:'對手在嗆你！',k:'talk',final:0},who:pick(FOES),j:0};banter()}else if(S.key==='fight'){E={ev:{n:'打架練習',k:'rush'},who:pick(FOES),j:0};fight()}else{if(!S.q.length)S.q=shuf(['hold','hold','talk','rush','talk','rush']);event(S.q.pop())}};
  if(S.n)return go();card(PRAC[S.key].n,[PRAC[S.key].t],6,go)}
const PRAC={mix:{n:'混合練習',d:'看事件、嘴炮、打架隨機出現，共 6 個事件',t:'判斷完就直接上場，共 6 個事件。'},see:{n:'看事件',d:'只練判斷，看表情和動作選忍住、嘴炮或衝',t:'畫面會重播，看清楚表情和動作再選，共 8 個事件。'},talk:{n:'嘴炮',d:'抓時機，挑最好的一句回嗆',t:'紅線走到黃色區塊時選，會更有力，共 4 場。'},fight:{n:'打架',d:'推擠、閃躲、拉開隊友',t:'左邊拖曳跑位。看到頭上的驚嘆號就閃躲，再推回去，共 2 場。'}};
function event(k){to('event');let id;if(k==='final')id='final';else{const a=KEYS(k),f=a.filter(e=>!S.used.includes(e));id=pick(f.length?f:a);if(!f.length)S.used=S.used.filter(e=>!a.includes(e));S.used.push(id)}
  const g=Object.keys(S.grudge),old=S.ii===2&&g.length&&(k==='final'||Math.random()<.75),who=old?g.sort((a,b)=>S.grudge[b]-S.grudge[a])[0]:pick(FOES),dl=D(),lv=S.key==='g'?S.ii:1;
  E={id,ev:EV[id],who,old,t:0,loop:0,lim:CFG.think[dl][lv],left:CFG.think[dl][lv],j:0,quiet:dl==='pro'?lv>0:dl==='mid'&&lv>1,c:{o:pool[1][0],o2:pool[1][1],m:pool[0][1],u:pool[2][0],say:null}};E.c.quiet=E.quiet&&k!=='final';
  view='dug';snapC=1;$('dcap').innerHTML='';const s=document.createElement('small');s.textContent=(S.key==='g'?CFG.innings[S.ii].n+' 局　':'')+`第 ${S.key==='g'?S.ei:S.n+1} 個事件`+(old?'　上次的'+who+'又來了':'');$('dcap').append(s,E.ev.n);vis('dcap',1);bot('dch');hud();for(const p of pool)for(const q of p)q.on=0}
// 底部面板只顯示需要的部分
function bot(...ids){for(const i of['dtip','dtime','dch','dbeat','dop','dbr'])vis(i,ids.includes(i)||i==='dtip'||i==='dtime'&&!ids.includes('dbr'));vis('dbot',1);$('dtime').firstElementChild.style.width='100%'}
function stepEvent(){const e=E;e.t+=DT;if(e.t>DUR){e.t=0;e.loop++;snapC=1;for(const p of pool)for(const q of p){q.on=0;q.cur=[...POSE.idle]}}
  bat.visible=ballM.visible=false;e.c.say=null;e.ev.play(e.t,e.c);for(const p of pool)for(const q of p){if(q.on)pose(q);else q.G.visible=false}
  if(Math.abs(e.t-1.55)<DT/2&&/hbp|slide/.test(e.id)&&!e.loop){const m=e.c.m;burst(m.x,m.y,4,4,1.4);sfx('glove')}if(Math.abs(e.t-.8)<DT/2&&/flip/.test(e.id)&&!e.loop)sfx('bat');
  // 第一次看到關鍵動作後才開始倒數
  if(e.loop||e.t>3.6){e.left-=DT;txt($('dtip'),'重播中，看表情和動作');$('dtime').firstElementChild.style.width=cl(e.left/e.lim)*100+'%';if(e.left<=0)choose('hold',1)}else txt($('dtip'),'看清楚再選，還沒開始倒數')}
function grudge(n){S.grudge[E.who]=(S.grudge[E.who]||0)+n}
function hurt(i,d){S.hp[i]=cl(S.hp[i]-d,0,CFG.hp);hud()}
function choose(c,late){if(phase!=='event'||E.done||E.t<.7&&!E.loop)return;E.done=1;E.c0=c;const k=E.ev.k,s=CFG.score,L=E.L=[];const seeOnly=S.key==='see';
  if(late)L.push('時間到，當作忍住');
  if(c===k){E.j=s.right;S.st.right++;if(seeOnly)return result('判斷正確！',s.perf);if(c==='hold'){E.head='忍得好！';return breath()}grudge(c==='rush'?2:1);return c==='rush'?rush():banter()}
  if(c==='rush'){E.j=s.reckless;S.warn++;grudge(1);hurt(0,CFG.dmg.reckless);L.push('亂衝扣 '+-s.reckless+' 分，吃一次警告');if(S.key==='g'&&S.warn>=CFG.warnMax)S.ej=1;noise(2600,8,.8,.02,.5);return result(S.ej?'驅逐出場！':'亂衝！裁判攔下',0)}
  if(c==='talk'&&k==='hold'){E.j=s.talkOnHold;hurt(0,CFG.dmg.wrongTalk);L.push('人家不是故意的，嗆錯人了');return result('嗆錯了…',0)}
  if(c==='talk'){E.j=s.talkOnRush;grudge(1);L.push('該挺隊友的時候只動了嘴');return seeOnly?result('該衝沒衝',0):banter()}
  if(k==='talk'){E.j=s.holdOnTalk;L.push('可以回嗆，不過忍住也不錯');return seeOnly?result('可以嗆回去',0):(E.head='忍下來了',breath())}
  E.j=0;hurt(0,CFG.dmg.miss);L.push('隊友被欺負卻沒人上，士氣掉了');result('該衝沒衝…',0)}
function result(h,perf){to('result');for(const p of pool)for(const q of p)if(q.on)q.G.visible=true;perf=Math.round(perf);const tot=E.j+perf,L=E.L||[];S.n++;S.pts+=tot;S.jud+=Math.max(0,E.j);S.perf+=perf;if(tot<S.low.v)S.low={v:tot,n:E.ev.n,why:E.ev.why||'嘴炮和時機還可以更準'};
  const only=S.key==='talk'||S.key==='fight';toast(h,[only?`${tot} 分`:`${tot} 分　判斷 ${E.j}・表現 ${perf}`,...(E.ev.why&&!only?[E.ev.why]:[]),...L],9000);hud();if(E.j<0||h.includes('輸'))noise(200,1,.8,.05,.5);else cheer(tot>=75?.9:.4)}
/* 忍住：深呼吸三次，圈圈合起來時按 */
function breath(){to('breath');E.b=[];E.bt=0;bot('dbr');txt($('dtip'),'紅圈和按鈕重疊時按下去');view='dug';focus(E.c.o.x,E.c.o.y,5);for(const p of pool)for(const q of p)if(q.on)q.G.visible=true}
function tapB(){if(phase!=='breath'||E.wait>0||E.bt<.35)return;const r=E.br,e=Math.abs(r-1),p=e<.13?17:e<.3?12:5;E.b.push(p);E.wait=.7;E.wt=p>15?'完美！':p>10?'不錯':'岔氣了';noise(p>10?700:250,1,.5,.1,.4)}
function stepB(){const i=$('dbr').firstElementChild,l=$('dbr').lastElementChild;if(E.wait>0){E.wait-=DT;txt(l,E.wt);if(E.wait<=0){E.bt=0;if(E.b.length>=3){hurt(0,-3);const p=Math.min(50,E.b.reduce((a,b)=>a+b,0)-(E.b.every(x=>x===17)?1:0));return result(E.head,p)}}return}
  E.bt+=DT;E.br=2.1-E.bt/1.5*1.1;i.style.transform=`scale(${Math.max(.4,E.br)})`;txt(l,E.b.length%2?'吐氣…':'吸氣…');if(E.br<.55){E.b.push(5);E.wait=.7;E.wt='太慢了'}for(const p of pool)for(const q of p)if(q.on&&q.G.visible)pose(q)}
/* 嘴炮 */
function banter(){to('banter');E.r=0;E.p=0;view='dug';snapC=1;ask()}
function ask(){const src=E.old&&!E.r?OLD:LINES,f=src.filter(l=>!S.lines.includes(l)),l=pick(f.length?f:src);if(!f.length)S.lines=[];S.lines.push(l);E.l=l;E.bl=E.lt=CFG.reply[D()];E.pick=null;E.op=shuf([1,2,3]);bot('dop','dbeat');$('dop').innerHTML='';E.op.forEach((i,n)=>{const b=document.createElement('button');b.textContent=l[i];b.dataset.i=n;$('dop').append(b)});txt($('dtip'),E.who+'在嗆你！紅線到黃色時選最好的一句')}
function reply(n){if(phase!=='banter'||E.pick||E.lt-E.bl<.35)return;const i=n<0?0:E.op[n],on=i&&Math.abs(E.beat-.5)<.12;E.pick={i,on,t:0};let p=i===1?17:i===2?9:0;if(on&&i<3)p+=8;E.p+=p;
  if(i===1){S.st.best++;S.rage=cl(S.rage+12+(on?6:0),0,100);hurt(1,CFG.dmg.best+(on?CFG.dmg.bestTime:0));shake=.25;cheer(.6);const q=pool[1][0];burst(q.x,q.y,3,6,2)}else if(i===2)hurt(1,CFG.dmg.ok+(on?CFG.dmg.bestTime:0));else{hurt(0,CFG.dmg.bad);noise(200,1,.7,.03,.4)}
  [...$('dop').children].forEach((b,k)=>{b.disabled=true;b.className=E.op[k]===1?'best':k===n?'':'off'});txt($('dtip'),i===1?(on?'神回覆，時機也剛好！':'神回覆！'):i===2?'普通，黃色那句更好':i?'反而被笑了，黃色那句更好':'沒接上話…')}
function stepT(){const q=pool[1][0],p=E.pick;focus(-8.5,7,3.6,1.7);put(q,-8.5,7,...DUG,'point','smirk');put(pool[1][1],-7,8.6,...DUG,'hips','smirk');put(pool[1][2],-10,9,...DUG,'hips','angry');
  if(!p){E.bl-=DT;E.beat=.5-.5*Math.cos((E.lt-E.bl)*2.3);$('dbeat').lastElementChild.style.left=E.beat*100+'%';$('dtime').firstElementChild.style.width=cl(E.bl/E.lt)*100+'%';if(E.bl<=0)reply(-1)}
  else{p.t+=DT;if(p.i===1){q.pose=p.t<.25?'shrug':'fall';q.mood='dizzy';if(p.t>.2&&q.cap===1&&!p.c){p.c=1;q.cap=0}pool[1][1].pose='laugh';pool[1][1].mood='happy'}else if(p.i===2){q.pose='shrug';q.mood='normal'}else{q.pose='laugh';q.mood='happy';pool[1][2].pose='laugh';pool[1][2].mood='happy'}
    if(p.t>2.3){E.r++;if(S.hp[0]<=0||S.hp[1]<=0||E.r>=CFG.rounds){if(S.hp[0]>0&&S.hp[1]>0&&E.r<CFG.rounds)return ask();const v=Math.min(50,E.p*2/CFG.rounds);return result(v>=40?'嗆贏了！':v>=20?'平分秋色':'嗆輸了…',S.key==='talk'?v*2:v)}ask()}}
  for(let i=0;i<3;i++)pose(pool[1][i])}

/* ==================== 打架。座標和場地相同，中心在投手丘前 ==================== */
const AC=[0,13],AR=7.2;
function rush(){to('rush');S.st.rush++;toast('清空板凳！',[],1500);cheer(1);noise(500,.6,1,.1,1.2);fight()}
function fight(){const f=!!E.ev.final,n=CFG.size[f?'final':S.key==='g'?CFG.innings[S.ii].n:8];to('fight');sim(n,f?CFG.finalFight:CFG.fight,f);view='top';snapC=S.key==='fight'?1:0;vis('fpush',1);vis('fdod',1);vis('fclk',1)}
function sim(n,T0,final){const G=[];for(const t of[0,1])for(let i=0;i<n;i++){const q=pool[t][i];Object.assign(q,{st:'free',t:0,cd:rnd(.8,2.4),vx:0,vy:0,on:1,tg:null,rt:0,me:!t&&!i,dc:0,by:null,hold:null,foe:t&&S?.grudge?.[FOES[i]]?1:0,x:AC[0]+(t?1:-1)*rnd(5.5,8),y:AC[1]+(i-(n-1)/2)*(9/n)+rnd(-.4,.4),cur:[...POSE.idle]});G.push(q)}
  const u=pool[2][0];Object.assign(u,{st:'free',t:0,vx:0,vy:0,x:0,y:AC[1]+6,wx:0,wy:AC[1]+4,rt:0,on:1,me:0});B={G,u,t:0,T:T0,final,ko:0,dodge:0,res:0,hurt:0,ump:0,combo:0,ct:0,mdx:1,mdy:0,end:0}}
const foes=q=>B.G.filter(o=>o.team!==q.team&&o.st!=='down'),dst=(a,b)=>hyp(a.x-b.x,a.y-b.y);
const dm=()=>(B.final?CFG.dmg.final:1),bhurt=(i,d)=>{if(M0==='play')hurt(i,d*dm())};
function down(q,from,v=6){if(q.by){q.by.st='free';q.by.hold=null;q.by=null}if(q.hold){q.hold.st='free';q.hold.by=null;q.hold=null}const d=dst(q,from)||1;q.st='down';q.t=1.25;q.vx=(q.x-from.x)/d*v;q.vy=(q.y-from.y)/d*v;q.cap=0;q.cd=rnd(.6,1.4);lookAt(q,from.x,from.y);burst(q.x,q.y,3,4,1.3);if(M0==='play')noise(320,1.2,q.me||from.me?1.2:.4,.001,.12)}
const rescue=()=>{const m=B.G[0];return m.st==='free'?B.G.find(q=>!q.team&&q.st==='held'&&dst(q,m)<2.6):null};
function push(){if(phase!=='fight'||B.end)return;const m=B.G[0];if(m.st!=='free'||m.cd>0)return;const r=rescue();
  if(r){const h=r.by;lookAt(m,h.x,h.y);down(h,m);B.res++;S.st.res++;bhurt(0,-2);toast('拉開了！',[],700);m.st='push';m.t=.25;return}
  // 自動轉向最近的對手
  let b=null,bd=9;for(const o of foes(m)){const d=dst(o,m),f=(o.x-m.x)*B.mdx+(o.y-m.y)*B.mdy,s=d-(f>0?.7:0);if(d<2.4&&s<bd){b=o;bd=s}}
  m.st='push';m.t=.26;m.cd=.7;if(!b){const u=B.u;if(u.st==='free'&&dst(u,m)<1.8){down(u,m,4);B.ump++;toast('推到裁判了！',['扣 '+-CFG.score.ump+' 分'],1100)}else noise(900,.8,.2,.02,.1);return}
  lookAt(m,b.x,b.y);const d=dst(b,m)||1;m.vx=(b.x-m.x)/d*4;m.vy=(b.y-m.y)/d*4;B.combo=B.ct>0?B.combo+1:1;B.ct=2.2;B.ko++;S.st.ko++;down(b,m,7);bhurt(1,CFG.dmg.me*(1+S.rage/100));shake=.18;if(B.combo>1)toast(B.combo+' 連推！',[],700)}
function dodge(){if(phase!=='fight'||B.end)return;const m=B.G[0];if(m.st!=='free'&&m.st!=='push'||m.dc>0)return;m.st='dodge';m.t=.42;m.dc=.85;const j=X.stick();let x=j[0],y=j[1],h=hyp(x,y);if(h<.2){x=-B.mdx;y=-B.mdy;h=1}m.vx=x/h*9;m.vy=y/h*9;noise(1100,1,.3,.05,.14)}
function hit(q,o){const C=CFG.dmg,f=CFG.foe[D()];if(dst(q,o)>2.1||o.st==='down'||o.by===q)return;if(o.st==='dodge'){down(q,o,5);if(o.me&&M0==='play'){B.dodge++;S.st.dodge++;bhurt(1,2);toast('閃得漂亮！',[],800)}return}
  if(!o.me&&!q.me&&Math.random()<.3){burst(o.x,o.y,2,0);return}
  down(o,q);if(o.me){B.hurt++;B.combo=0;shake=.25;if(M0==='play')S.rage=cl(S.rage+4,0,100);bhurt(0,C.foeMe*f.d*(q.foe?1.35:1))}else bhurt(o.team,o.team?C.mate:C.foe*f.d)}
function stepF(auto){const b=B,m=b.G[0],f=CFG.foe[D()];b.t+=DT;b.ct-=DT;const goT=1.3;
  if(!b.end&&(b.t>b.T+goT||!auto&&(S.hp[0]<=0||S.hp[1]<=0))){b.end=.01;if(!auto){toast(S.hp[1]<=0?'對手全累趴了！':S.hp[0]<=0?'我們全累趴了…':'裁判把兩隊分開！',[],1500);noise(2600,8,1,.02,.7);for(const i of['fpush','fdod'])vis(i,0)}}
  if(b.end){b.end+=DT;if(b.end>1.7){if(auto)return sim(6,16,0);S.rage=0;const p=50*cl((b.ko*4+b.dodge*6+b.res*8-b.hurt*3)/(b.T*1.3)),L=E.L=E.L||[];L.push(`推倒 ${b.ko}・閃過 ${b.dodge}・救隊友 ${b.res}・被推倒 ${b.hurt}`);if(b.ump){E.j+=CFG.score.ump*b.ump;L.push('推到裁判 '+CFG.score.ump*b.ump)}const h=p>=40?'打得漂亮！':p>=22?'互有來回':'被壓著打…';return result(h,S.key==='fight'?p*2:p)}}
  for(const q of b.G){q.t-=DT;q.cd-=DT;if(q.dc)q.dc=Math.max(0,q.dc-DT);let mx=0,my=0;
    if(q.st==='down'){if(q.t<=0){q.st='free';q.cap=1}}
    else if(q.st==='push'||q.st==='dodge'){if(q.t<=0)q.st='free'}
    else if(q.st==='wind'){if(q.tg)lookAt(q,q.tg.x,q.tg.y);if(q.t<=0){q.st='push';q.t=.3;if(q.tg){const d=dst(q,q.tg)||1;q.vx=(q.tg.x-q.x)/d*5;q.vy=(q.tg.y-q.y)/d*5;hit(q,q.tg)}if(q.st==='push')q.cd=rnd(1.3,2.7)*(q.team?f.cd:1.05)}}
    else if(q.st==='hold'){const o=q.hold;if(!o||o.by!==q||q.t<=0||b.end){if(o){o.st='free';o.by=null}q.hold=null;q.st='free';q.cd=rnd(1.5,3)}else{lookAt(q,o.x,o.y);bhurt(o.team,CFG.dmg.held*DT)}}
    else if(q.st==='held'){if(!q.by||q.by.hold!==q)q.st='free';else{q.x+=(q.by.x+Math.sin(q.by.face)*.75-q.x)*.2;q.y+=(q.by.y-Math.cos(q.by.face)*.75-q.y)*.2}}
    else if(!b.end){
      if(q.me&&!auto){const j=X.stick();mx=j[0]*5.4;my=j[1]*5.4;if(hyp(mx,my)>.6){const h=hyp(mx,my);b.mdx=mx/h;b.mdy=my/h;q.face=Math.atan2(mx,-my)}}
      else{q.rt-=DT;if(!q.tg||q.tg.st==='down'||q.rt<=0){q.rt=rnd(.7,1.5);let g=null,s=99;for(const o of foes(q)){let v=dst(q,o)+rnd(0,2.5);const n=b.G.filter(k=>k!==q&&k.team===q.team&&k.tg===o).length;v+=n*2.2;if(o.me&&q.team&&!auto){if(n>=(D()==='pro'?3:D()==='mid'?2:1))v+=30;else v-=q.foe?4:1.5}if(v<s){s=v;g=o}}q.tg=g}
        const o=q.tg;if(o){const d=dst(q,o)||1;lookAt(q,o.x,o.y);if(d>1.35){const v=b.t<goT?4.6:3.4;mx=(o.x-q.x)/d*v;my=(o.y-q.y)/d*v}else if(q.cd<=0){if(!o.me&&!q.me&&o.st==='free'&&Math.random()<.2){q.st='hold';q.t=5;q.hold=o;o.st='held';o.by=q}else{q.st='wind';q.t=q.team&&o.me?f.w:.45}}}}}
    const k=q.st==='down'?.93:q.st==='dodge'?.97:.8;q.vx*=k;q.vy*=k;q.x+=(mx+q.vx)*DT;q.y+=(my+q.vy)*DT;q.mv=hyp(mx,my);bound(q);
    q.pose=b.end?(q.st==='down'?'fall':'guard'):{down:'fall',push:'push',dodge:'dodge',wind:'wind',hold:'hug',held:'held'}[q.st]||(q.mv>.6?'run':'guard');q.mood=q.st==='down'?'dizzy':q.st==='held'?'sorry':q.st==='push'||q.st==='wind'?'shout':q.me?'normal':'angry'}
  const u=b.u;u.t-=DT;u.rt-=DT;if(u.st==='down'){u.x+=u.vx*DT;u.y+=u.vy*DT;u.vx*=.93;u.vy*=.93;if(u.t<=0)u.st='free';u.pose='fall';u.mood='dizzy'}else{if(u.rt<=0){u.rt=rnd(1.5,3);u.wx=rnd(-6,6);u.wy=AC[1]+rnd(-5,6)}if(b.end){u.wx=AC[0];u.wy=AC[1]}const d=hyp(u.wx-u.x,u.wy-u.y);u.pose=d>.4?'run':'up';u.mood='shout';if(d>.4){u.x+=(u.wx-u.x)/d*2.6*DT;u.y+=(u.wy-u.y)/d*2.6*DT;lookAt(u,u.wx,u.wy)}else lookAt(u,u.x,0)}bound(u);
  const all=[...b.G,u];for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const p=all[i],q=all[j];if(p.by===q||q.by===p||p.st==='down'||q.st==='down')continue;const x=q.x-p.x,y=q.y-p.y,d=hyp(x,y)||.01;if(d<.95){const s=(.95-d)/2/d;p.x-=x*s;p.y-=y*s;q.x+=x*s;q.y+=y*s}}
  all.forEach((q,i)=>{pose(q,.3);const s=bangs[i],w=q.st==='wind'&&q.team===1&&q.tg?.me,h=q.st==='held'&&!q.team;s.visible=!auto&&!b.end&&(w||h);if(s.visible){s.material=w?M.bang:M.sos;s.position.set(q.x,3.1,-q.y);s.scale.setScalar(w?1.5:1.35)}});
  if(auto){cw.w=innerWidth<innerHeight?11:20;cw.x=0;cw.y=AC[1]+(innerWidth<innerHeight?1:0)}
  else{mark.visible=arrow.visible=true;mark.position.set(m.x,.05,-m.y);arrow.position.set(m.x,3.05+Math.sin(X.time()*6)*.12,-m.y);focus(cl(mix(AC[0],m.x,.7),-5,5),mix(AC[1],m.y,.55),innerWidth<innerHeight?10:17,0);
    const r=rescue(),p=$('fpush');p.classList.toggle('j',!!r);txt(p,r?'拉開':'推擠');txt($('fclk'),b.t<goT?'準備！':b.end?'':String(Math.ceil(b.T+goT-b.t)))}}
function bound(q){const x=q.x-AC[0],y=q.y-AC[1],r=hyp(x,y);if(r>AR){q.x=AC[0]+x/r*AR;q.y=AC[1]+y/r*AR}}

/* ==================== 結算與畫面更新 ==================== */
let hs='';function hud(){if(!S)return;const g=S.key==='g',h=S.hp.map(v=>Math.ceil(v)),bar=(n,v,c)=>`<div class="hp"><span>${n}</span><u><i style="width:${v}%;background:${c}"></i></u><em>${v}</em></div>`,
  s=bar(US,h[0],'#1d62d8')+bar(THEM,h[1],'#f0432f')+`<div id="dln"><span>${g?CFG.innings[Math.min(2,S.ii)].n+' 局':`${Math.min(TOTAL(),S.n+1)} / ${TOTAL()}`}　${S.pts} 分</span><span>怒氣 ${Math.round(S.rage)}</span>${g?`<span>警告${[0,1].map(i=>`<s class="${i<S.warn?'on':''}"></s>`).join('')}</span>`:''}</div>`;if(s!==hs){hs=s;const e=$('dhp');if(e.children.length!==3||!!e.querySelector('s')!==g)e.innerHTML=s;else{const t=document.createElement('div');t.innerHTML=s;[0,1].forEach(i=>{e.children[i].querySelector('i').style.width=h[i]+'%';e.children[i].querySelector('em').textContent=h[i]});e.children[2].innerHTML=t.children[2].innerHTML}}}
function over(){const g=S.key==='g',s=CFG.score,win=g&&!S.ej&&S.hp[0]>0&&S.hp[0]>S.hp[1],tie=g&&!S.ej&&S.hp[0]===S.hp[1],left=g?Math.max(0,TOTAL()-S.n):0,ex=win?s.win+left*s.early:0,n=Math.max(1,S.n),avg=S.pts/n,tot=Math.max(0,S.pts+ex);
  let gr=avg>=85?'S':avg>=70?'A':avg>=50?'B':'C';if(g&&!win&&gr<'B'||g&&!win&&gr==='S')gr='B';if(S.ej)gr='C';
  const b=store.get('best',{}),k=g?'gd':'p_d_'+S.key,rec=!b[k]||tot>b[k].p;if(rec){b[k]={p:tot,g:gr};store.set('best',b)}
  const only=S.key==='talk'||S.key==='fight',m=only?100:50,bars=(t,v,m)=>`<div class="pt"><span>${t}</span><u><i style="width:${Math.round(cl(v/n/m)*100)}%"></i></u><em>${Math.round(v/n)} / ${m}</em></div>`,h=S.hp.map(v=>Math.ceil(v));
  const hd=!g?PRAC[S.key].n.replace('練習','')+'練習結束':S.ej?'兩次警告，驅逐出場':(win?'打贏了，':tie?'平手，':'打輸了，')+h[0]+'：'+h[1];
  clear();toast('');M0='menu';phase='';X.enter('over');$('over').innerHTML=`<h2>${hd}</h2><div class="panel box"><div class="score"><div><p>總分</p><strong>${tot}</strong><p>${ex?`含贏球加分 ${ex}。`:''}平均每個事件 ${Math.round(avg)} 分。${rec?'新紀錄！':'最高 '+b[k].p}</p></div><div class="gr">${gr}</div></div>
  ${only?'':bars('判斷',S.jud,50)}${bars('表現',S.perf,m)}<p><b>判對 ${S.st.right}　神回覆 ${S.st.best}　推倒 ${S.st.ko}　閃過 ${S.st.dodge}　救隊友 ${S.st.res}</b></p>
  ${S.low.v<75?`<p>最可惜的是「${S.low.n}」（${S.low.v} 分）：${S.low.why}。</p>`:'<p>每個事件都處理得很好。</p>'}${g&&!win&&!S.ej?'<p>要打贏才能拿 S 或 A。</p>':''}<button class="big" id="again">再來一次</button><button class="big alt" data-home>回主選單</button></div>`;
  const key=S.key;$('again').onclick=()=>begin(key);show('over');cheer(win?1:.3);sim(6,16,0);view='top';snapC=1}
function skip(){if(phase==='card'&&ph>.4)S.ct=0;else if(phase==='result'&&ph>.8)ph=99}
// 某一格出錯時不讓遊戲停住：主選單重排背景，比賽中連續出錯就跳到下一個事件
let bad=0;function step(){try{tick();bad=0}catch(e){console.error(e);if(M0==='menu')sim(6,16,0);else if(++bad>20){bad=0;toast('');S.n++;(S.key==='g'?nextG:nextP)()}}follow()}
function tick(){stepFx();
  if(M0==='menu')return B&&stepF(1);ph+=DT;
  if(phase==='card'){S.ct-=DT;txt($('dcn'),`點畫面開始（${Math.max(1,Math.ceil(S.ct))}）`);if(S.ct<=0)S.cgo()}
  else if(phase==='event')stepEvent();else if(phase==='breath')stepB();else if(phase==='banter')stepT();else if(phase==='fight')stepF(0);
  else if(phase==='result'&&ph>4.2){toast('');(S.key==='g'?nextG:nextP)()}}
function draw(){if(M0==='play'&&phase==='event')vis('dcap',!(innerHeight<(innerWidth<innerHeight?740:560)&&E.c.say?.[1]));sun.target.position.set(0,.8,-13);sun.position.set(-9,17,-18);camera();
  const c=M0==='play'&&phase==='event'?E.c.say:null;bubble(0,c?.[0],c?.[1]||'');bubble(1,pool[1][0],M0==='play'&&phase==='banter'?(E.pick&&E.pick.t>1?(E.pick.i===1?'可…可惡！':E.pick.i===2?'喔，是喔':'哈哈哈哈哈！'):E.l[0]):'');ren.render(S3,cam)}
$('dch').onclick=e=>{const b=e.target.closest('button');if(b)choose(b.dataset.c)};$('dop').onclick=e=>{const b=e.target.closest('button');if(b)reply(+b.dataset.i)};
$('dbr').onpointerdown=e=>{e.preventDefault();X.snd();tapB()};$('fpush').onpointerdown=e=>{e.preventDefault();X.snd();push()};$('fdod').onpointerdown=e=>{e.preventDefault();dodge()};
return{CFG,EV,LINES,PRAC,step,draw,begin,choose,reply,tapB,push,dodge,skip,
  on(v){root.visible=v;if(!v){M0='menu';S=null;phase='';clear()}},
  menu(){M0='menu';S=null;phase='';clear();sim(6,16,0);view='top';snapC=1},
  show(v){el.hidden=!v},
  // 碰畫面：先處理跳過，回傳搖桿能不能用
  tap(){skip();return phase==='fight'},
  key(e){const n=+(/^Digit([1-3])$/.exec(e.code)||[])[1];if(phase==='event'&&n)choose(['hold','talk','rush'][n-1]);else if(phase==='banter'&&n)reply(n-1);else if(phase==='fight'){if(e.code==='Space'||e.code==='KeyJ')push();if(/^Shift|^KeyK$/.test(e.code))dodge()}else if(e.code==='Space')phase==='breath'?tapB():skip();if(e.code==='Space')e.preventDefault()},
  get s(){return{M0,S,phase,E,B,ph}}};
};
