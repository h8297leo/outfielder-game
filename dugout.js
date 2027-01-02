/* 休息室大追擊：看事件判斷要忍住、嘴炮還是衝上去。index.html 建好場景後呼叫 makeDugout(共用工具)。 */
window.makeDugout=function(X){
const{T,V,cam,ren,S3,flat,bake,sweep,sph,at,rnd,pick,cl,mix,hyp,wrap,DT,store,opt,$,toast,cheer,sfx,noise,show,sun,dome}=X;

/* ==================== 可以調整的數值 ==================== */
const CFG={
  // 正式比賽 9 局，每 3 局一個階段。ev 是這階段的事件，洗牌後照 per 分到三局；hold 該忍、talk 該嘴炮、rush 該衝，陣列代表隨機挑一種
  // 最後一個階段的最後一件固定是 final，兩隊清空板凳
  phases:[
    {name:'試探',text:'小挑釁比較多，看清楚表情再決定。',per:[1,1,2],ev:['hold','talk',['hold','talk'],['hold','talk']]},
    {name:'升溫',text:'開始有觸身球和惡意滑壘，真假更難分。',per:[1,1,2],ev:['rush','hold',['talk','rush'],['hold','talk']]},
    {name:'決戰',text:'前面結的仇會回來，最後是全員大對決。',per:[1,1,2],ev:[['hold','talk'],['rush','hold'],['talk','rush'],'final']}],
  guard:{n:4,p:.5},          // 生涯請的保鑣：一場架最多幫你擋幾下、每一下擋住的機率
  men:6,hpEach:30,          // 每隊人數、每個人的血量，球隊血量是全隊相加
  heal:3,revive:10,         // 局間每人回血、暈倒的人下一局帶多少血回來
  warnMax:2,                // 幾次警告就驅逐出場
  think:{easy:[10,9,8],mid:[8,7,6],pro:[6,5,4.5]},   // 試探、升溫、決戰的選擇秒數，看完一次才開始倒數
  reply:{easy:12,mid:9,pro:7},                         // 嘴炮的選擇秒數
  rounds:2,                 // 每次嘴炮幾回合
  fight:20,finalFight:28,   // 打架秒數
  // 球具數量是每場打架兩隊共用的上限，斷掉或用完不再補，球落地可以再撿；finalStock 是最後大對決
  stock:{bat:2,ball:3,mask:1,bucket:1},finalStock:{bat:3,ball:4,mask:2,bucket:1},
  drop:[2.6,4.2],uses:{bat:4,ball:1,bucket:1,mask:4},      // 掉落間隔秒數、可用次數（面罩是擋幾下）
  mult:{bat:1.5,ball:1.2,bucket:1},                           // 傷害是揮拳的幾倍
  knock:{bat:10},                                             // 擊退力道，只有球棒會擊退
  stun:{fist:.42,ball:.7,bucket:1.7,parry:1.3,dodge:.9},      // 被打中停頓幾秒（不位移）
  reach:{bat:2.6,bucket:3.6},grab:[.45,.4],                   // 範圍、隊友和對手去撿的機率
  score:{right:50,perf:50,holdOnTalk:30,talkOnRush:25,talkOnHold:15,reckless:-20,ump:-10,win:50,early:60},
  // miss、reckless、wrongTalk、breath 是全隊每個人各扣（回）多少，其他是扣到那一個人
  dmg:{miss:3,reckless:4,wrongTalk:1,breath:1,me:2.6,mate:.45,foe:1.6,foeMe:3.2,held:1.1,final:1.2,best:8,bestTime:3,ok:3,bad:7},
  // 防禦：受傷倍數、按下後幾秒內被打算完美格擋、每秒耗耐力、每擋一下耗耐力、每秒回復、移動速度
  block:{cut:.2,parry:.24,drain:.3,hit:.16,regen:.28,speed:2.1},
  mad:{d:1.15,w:.9,cd:.88,cut:.9},   // 位置大風吹那天的對手：傷害、出手前搖、間隔的倍數，cut 是我們打他們的傷害剩幾成
  foe:{easy:{d:.75,w:.75,cd:1.35},mid:{d:1,w:.58,cd:1},pro:{d:1.25,w:.44,cd:.8}}
};
const TN=['藍莓隊','番茄隊'];let tn=TN;let FOES=['大茄','阿醬','薯條','披薩','起司','羅勒'].map(NAMES.full),MATES=['小藍','優格','鬆餅','布丁','奶昔','果凍'].map(NAMES.full);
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
 ['我的球速快到會冒煙！','那是你的手臂在求救吧','我們打得到','哪裡失火了'],
 ...TALK.BANTER];
const OLD=[['剛剛的帳我還記著！','記性這麼好，怎麼老是忘記暗號','記著就記著','可以分期付款嗎'],['你剛剛很會講嘛！','還好，是你太好接了','還可以啦','我背稿的，後面沒了'],['我想了兩局，想到怎麼回你了！','兩局才一句，難怪比賽這麼久','那你說啊','等一下，我去拿紙筆'],...TALK.OLDS];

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
#fpush{right:max(16px,env(safe-area-inset-right,0px));bottom:calc(28px + var(--sb));width:112px;height:112px;background:var(--deep);color:#fff;font-size:27px}#fpush span,#fpush small{display:block;line-height:1.15}#fpush small{font-size:13px}#fpush.it{background:#ff9d2e;color:var(--ink)}#fpush.j{background:var(--sun);color:var(--ink)}
#fdod{right:calc(max(16px,env(safe-area-inset-right,0px)) + 126px);bottom:calc(22px + var(--sb));width:92px;height:92px;background:#bfe6fb;font-size:22px}
#fblk{right:max(18px,env(safe-area-inset-right,0px));bottom:calc(156px + var(--sb));width:100px;height:100px;font-size:24px;background:linear-gradient(0deg,#7fe0a0 var(--s,100%),#fffdf2 var(--s,100%))}#fblk.on{border-color:#fff;transform:translateY(4px);box-shadow:none}
#fclk{position:absolute;right:14px;top:calc(58px + var(--st));text-align:right;font-weight:900;font-size:34px;color:#fff;-webkit-text-stroke:7px var(--ink);paint-order:stroke fill;font-variant-numeric:tabular-nums}
`;document.head.append(css);
const el=document.createElement('div');el.id='dug';el.hidden=true;el.innerHTML=`<div id="dhp" class="box"></div><div id="dcap" class="box" hidden></div><div id="fclk" hidden></div><div class="say" hidden></div><div class="say" hidden></div><div id="dcard" class="box" hidden></div>
<div id="dbot" hidden><span id="dtip"></span><div id="dtime"><i></i></div><div id="dch"><button data-c="hold">忍住<small>不小心的</small></button><button data-c="talk">嘴炮<small>只是挑釁</small></button><button data-c="rush">衝！<small>惡意動手</small></button></div>
<div id="dbeat"><b>時機</b><i></i></div><div id="dop"></div><button id="dbr"><i></i><span>吸氣…</span></button></div>
<button class="fb" id="fpush" hidden><span>揮拳</span><small>攻擊</small></button><button class="fb" id="fblk" hidden><span>防禦</span></button><button class="fb" id="fdod" hidden>閃躲</button>`;$('hud').before(el);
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
function proto(j,pn,cp,sk,sleeve,shoe='#17324a'){const P=new T.Group(),W=new T.Group(),B=new T.Group();P.name='P';W.name='W';B.name='B';P.add(W);B.position.y=.62;W.add(B);const O=[];
  O.push([at(sweep([[0,.5,0],[0,.86,0],[0,1.2,0]],[.27,.29],.21,{n:10,m:12}),0,-.62,0),j],[at(new T.CylinderGeometry(.272,.272,.09,14),0,-.02,0),'#17324a'],[at(sph(.39),0,HEAD-.62,0),sk],[at(sph(.085),-.39,HEAD-.66,0),sk],[at(sph(.085),.39,HEAD-.66,0),sk]);bake(O,.032,B);
  const f=new T.Mesh(faceG,faceT.normal);f.name='F';f.position.y=HEAD-.62;f.renderOrder=2;B.add(f);
  const c=bake([[sph(.415,0,7,0,1.4),cp],[at(new T.CylinderGeometry(.27,.27,.045,14),0,.09,.31),cp],[at(sph(.05),0,.41,0),cp]],.032);c.name='C';c.position.y=HEAD-.56;B.add(c);
  for(const s of[-1,1]){const A=bake([[sweep([[0,.02,0],[s*.05,-.2,0]],[.12,.105],.11,{n:6,m:8}),j],[sweep([[s*.04,-.17,0],[s*.06,-.4,0]],[.08,.075],.075,{n:6,m:8}),sleeve],[at(sph(.115),s*.06,-.47,0),sk]],.032,B);A.name=s<0?'AL':'AR';A.position.set(s*.29,.5,0);
    const L=bake([[sweep([[0,.03,0],[0,-.42,0]],[.14,.115],.13,{n:6,m:8}),pn],[sweep([[0,-.5,-.08],[0,-.5,.17]],.1,.08,{ref:[0,1,0],n:6,m:8}),shoe]],.032,W);L.name=s<0?'LL':'LR';L.position.set(s*.14,.62,0)}
  // 蹲下時換這雙彎起來的腿，捕手用
  const Q=[];for(const s of[-1,1])Q.push([sweep([[s*.13,.64,-.04],[s*.3,.76,.2],[s*.38,.74,.3],[s*.37,.6,.26],[s*.35,.44,.16]],[.14,.1],.12,{n:12,m:8}),pn],[sweep([[s*.34,.42,.06],[s*.4,.42,.32]],.1,.08,{ref:[0,1,0],n:6,m:8}),shoe]);const q=bake(Q,.032,W);q.name='LQ';q.visible=false;
  return P}
const PR=[proto('#ffffff','#fffdf2','#1d62d8','#ffcfa3','#1d62d8'),proto('#ffffff','#fffdf2','#1d62d8','#c98f62','#1d62d8'),proto('#f0432f','#f6e7d2','#b32614','#ffcfa3','#f0432f'),proto('#f0432f','#f6e7d2','#b32614','#c98f62','#f0432f'),proto('#39434f','#8d99a6','#20272f','#ffd9b8','#39434f')];
const shG=new T.CircleGeometry(.5,16),shM=flat({color:'#1d3a2a',transparent:true,opacity:.3,depthWrite:false});
function guy(team,k){const G=PR[team>4?team:team===2?4:team*2+(k%3===1?1:0)].clone(true),q={G,team,x:0,y:0,face:0,pose:'idle',mood:'normal',z:0,ph:k*1.7,cur:[0,.15,0,.15,0,0,0,0,0,0],cap:1,cz:0};for(const n of['W','B','F','C','AL','AR','LL','LR','LQ'])q[n]=G.getObjectByName(n);
  q.sh=new T.Mesh(shG,shM);q.sh.rotation.x=-Math.PI/2;q.sh.position.y=.03;G.add(q.sh);G.scale.setScalar(1.2);G.visible=false;root.add(G);return q}
/* 生涯主角：o 是自己捏的臉（膚色 sk、球衣 j、褲子 pn、帽子 cp、體型 w、頭髮 hair(bake, sph, at)、表情 draw(g, mood)、帽子上的字 l），
   站在我們這隊的第 slot 個位置；o 是 null 就換回原本的隊友 */
let mine0=null,mineK='';const old0=[];function hero(o,slot=0){for(const i of[0,1])if(old0[i]){pool[0][i].G.visible=false;pool[0][i]=old0[i];old0[i]=null}if(!o)return;
  if(mineK!==o.key){if(mine0){mine0.G.removeFromParent();for(const k in mine0.fT){mine0.fT[k].map.dispose();mine0.fT[k].dispose()}}mineK=o.key;PR[5]=proto(o.j,o.pn,o.cp,o.sk,o.sl,o.shoe);const q=mine0=guy(5,0);q.team=0;q.mine=1;q.fT={};for(const k in faceT)q.fT[k]=flat({transparent:true,depthWrite:false,map:X.tex(256,256,g=>o.draw(g,k))});q.F.material=q.fT.normal;q.F.scale.setScalar(1.012);
    const h=o.hair(bake,sph,at);if(h){h.position.y=HEAD-.62;q.B.add(h)}if(o.bare)for(const m of q.C.children)m.visible=false;/* 脫帽只藏球帽，頭上的裝飾照樣戴著 */o.add?.(q,bake,sph,at);if(o.neck){const n=bake(o.neck(T,sph,at),.02);q.B.add(n)}q.W.scale.set(o.w,1,o.w);
    if(o.l&&!o.bare){const m=new T.Mesh(new T.PlaneGeometry(.27,.27),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:X.tex(128,128,g=>{g.font='900 92px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=14;g.strokeStyle='#17324a';g.lineJoin='round';g.strokeText(o.l,64,68);g.fillStyle='#fff';g.fillText(o.l,64,68)})}));m.position.set(0,.235,.365);m.rotation.x=-.55;m.renderOrder=3;q.C.add(m)}}
  mine0.act=o.act||'';old0[slot]=pool[0][slot];pool[0][slot].G.visible=false;pool[0][slot]=mine0}
/* 生涯請的保鑣（X.mo.guard）：不算在兩隊裡，跟在玩家旁邊擋拳頭，擋滿次數就躺下。B.gd 是 {n 還能擋幾次, t 剛擋完多久, x, y} */
let GD=null;function guard(){if(GD)return GD;PR[6]=proto('#39434f','#39434f','#20272f','#e8b88a','#39434f','#17324a');const q=GD=guy(6,3);for(const m of q.C.children)m.visible=false;q.B.add(bake([[at(new T.BoxGeometry(.3,.17,.08),-.17,1.03,.36),'#17324a'],[at(new T.BoxGeometry(.3,.17,.08),.17,1.03,.36),'#17324a'],[at(new T.BoxGeometry(.1,.05,.08),0,1.06,.38),'#17324a'],[at(new T.ConeGeometry(.07,.32,4).rotateZ(Math.PI),0,.36,.24),'#e8402f']],.015));q.G.scale.setScalar(1.42);return q}
function stepG(m){const g=B.gd;if(!g)return;const q=guard();g.t-=DT;const a=g.t>0?g.a:m.face+2.4,d=g.t>0?.85:1.25,x=m.x+Math.sin(a)*d,y=m.y-Math.cos(a)*d,w=hyp(x-g.x,y-g.y),k=g.t>0?.4:.12;if(g.n>0){g.x+=(x-g.x)*k;g.y+=(y-g.y)*k}q.x=g.x;q.y=g.y;q.pose=g.n<=0?'fall':g.t>0?'block':B.end?'hips':w>.5?'run':'guard';q.mood=g.n<=0?'dizzy':g.t>0?'angry':'normal';q.face=g.t>0?g.a:g.n<=0?q.face:w>.5?Math.atan2(x-g.x,-(y-g.y)):m.face;pose(q,.3)}
const pool=[[],[],[]];for(let i=0;i<8;i++){pool[0].push(guy(0,i));pool[1].push(guy(1,i))}pool[2].push(guy(2,0));
// 姿勢：左手 x,z、右手 x,z、左腳、右腳、上身前傾、側傾、整體後倒、高度
const POSE={idle:[0,.18,0,.18,0,0,0,0,0,0],guard:[-1.35,.05,-1.35,.05,.15,-.15,.12,0,0,0],wind:[-.9,.3,.95,.5,-.3,.35,-.3,0,0,0],push:[-1.55,.02,-1.55,.02,.55,-.6,.42,0,0,0],fall:[-2.5,.9,-2.7,.9,-.35,.15,0,0,-1.5,.2],held:[-2.9,.5,-2.6,.6,.2,-.2,.1,.15,0,0],ouch:[.5,.5,.5,.5,.2,-.2,-.5,.1,0,0],punchL:[-1.6,-.2,.7,.3,.3,-.4,.3,.12,0,0],punchR:[.7,.3,-1.6,-.2,-.4,.3,.3,-.12,0,0],block:[-2.05,-.5,-2.05,-.5,.2,-.25,.22,0,0,-.04],hug:[-1.5,-.1,-1.5,-.1,.3,-.3,.3,0,0,0],
 hips:[.35,.75,.35,.75,0,0,-.18,0,0,0],bow:[.2,.1,-.9,-.1,0,0,.62,0,0,0],point:[.3,.6,-1.6,.1,0,.2,.08,0,0,0],shrug:[-.7,.95,-.7,.95,0,0,-.05,.15,0,0],up:[-2.95,.35,-2.95,.35,0,0,-.05,0,0,0],bat:[-1.2,-.5,-1.5,.15,-.25,.25,.15,0,0,0],squat:[-.55,.3,-1.45,-.05,0,0,.3,0,0,-.3],lift:[-1.7,.1,-2.4,.2,-1.1,.1,-.15,0,0,0],pitch:[-.3,.5,-1.7,.1,.5,-.5,.6,0,0,0],slide:[-2.2,.9,-1.6,.9,-.2,-.5,.25,0,-1.05,.12],sit:[-.6,.1,-.6,.1,-1.5,-1.5,.1,0,0,-.35],dodge:[-1.2,.4,-1.2,.4,-.5,.6,.5,.5,0,0],flex:[0,1.75,0,1.75,0,0,-.1,0,0,0],sky:[.35,.75,-3,.2,0,0,-.1,0,0,0],sad:[.1,.02,.1,.02,0,0,.45,0,0,0],help:[.1,.2,-1.2,.05,.2,-.2,.55,0,0,0]};
function pose(q,rate=.22){const p=q.pose,t=X.time()+q.ph,c=q.cur;let P=POSE[p]||POSE.idle,o=[0,0,0,0,0,0,0,0,0,0];
  if(p==='run'){const a=Math.sin(t*15);P=[a*1.1,.2,-a*1.1,.2,-a*1.05,a*1.05,.2,0,0,Math.abs(Math.cos(t*15))*.08]}
  if(p==='walk'){const a=Math.sin(t*7);P=[a*.5,.2,-a*.5,.2,-a*.5,a*.5,0,a*.06,0,0]}
  if(p==='limp'){const a=Math.sin(t*6);P=[.1,.1,-.9,-.2,-a*.25,a*.6,.35,.18+a*.12,0,0]}
  if(p==='dance'){const a=Math.sin(t*9);P=[-2.7+a*.3,.7,-2.7-a*.3,.7,a*.35,-a*.35,0,a*.32,0,Math.abs(a)*.16]}
  if(p==='laugh'){P=[-.9,-.25,.35,.75,0,0,-.22+Math.sin(t*17)*.07,0,0,0]}
  if(p==='dizzy'){const a=Math.sin(t*6);P=[-.2,.5,-.2,.5,.1,-.1,.1,a*.3,0,0]}
  if(p==='jump'){const a=Math.abs(Math.sin(t*8));P=[-2.95,.35,-2.95,.35,-a*.4,a*.4,0,0,0,a*.4]}
  if(p==='spin'){P=[0,1.5,0,1.5,0,0,0,0,0,.05];q.face=t*8}
  if(p==='wave'){P=[-.1,.2,-2.8,.3+Math.sin(t*11)*.45,0,0,0,0,0,0]}
  if(p==='idle'||p==='hips')o[6]=Math.sin(t*2.4)*.03;if(p==='held'){o[0]=Math.sin(t*16)*.4;o[2]=-Math.sin(t*16)*.4}if(p==='bow')o[6]=Math.sin(t*5)*.12;
  for(let i=0;i<10;i++)c[i]+=(P[i]+o[i]-c[i])*rate;
  q.AL.rotation.set(c[0],0,-c[1]);q.AR.rotation.set(c[2],0,c[3]);q.LL.rotation.x=c[4];q.LR.rotation.x=c[5];q.B.rotation.set(c[6],0,c[7]);q.W.rotation.x=c[8];q.W.position.y=c[9]+q.z;{const d=p==='squat'&&c[9]<-.14;if(q.LQ.visible!==d){q.LQ.visible=d;q.LL.visible=q.LR.visible=!d}}
  if(q.F.material!==(q.fT||faceT)[q.mood])q.F.material=(q.fT||faceT)[q.mood];
  // 帽子：被推倒時飛起來，站起來就戴回去
  if(q.cap<1){q.cap=Math.min(1,q.cap+DT/1.1);const u=q.cap;q.C.position.set(Math.sin(u*3)*.5,HEAD-.56+4.4*u*(1-u),-.8*Math.sin(u*Math.PI));q.C.rotation.set(-u*Math.PI*4,0,u*Math.PI*2)}else if(p==='bow'){q.C.position.set(.34,.05,.5);q.C.rotation.set(.3,0,0)}else{q.C.position.set(0,HEAD-.56,0);q.C.rotation.set(0,0,0)}
  q.G.position.set(q.x,0,-q.y);q.G.rotation.y=q.face;q.G.visible=true}
const lookAt=(q,x,y)=>{q.face=Math.atan2(x-q.x,-(y-q.y))},hideAll=()=>{if(GD)GD.G.visible=false;for(const b of bars)b[0].visible=b[1].visible=false;for(const p of[...props,...shots])p.on=0,p.G.visible=false;for(const p of pool)for(const q of p){q.G.visible=false;q.it=null;q.mask=0;q.spin=0;gear(q);q.cap=1;q.z=0}bat.visible=ballM.visible=mark.visible=arrow.visible=false;for(const f of fx)f.s.visible=false;for(const b of bangs)b.visible=false};
const bat=bake([[sweep([[0,-.5,0],[0,0,0],[0,.75,0]],[.045,.1],.1,{m:8}),'#e8b266']],.025,root),ballM=bake([[sph(.13),'#ffffff']],.03,root);
const mark=new T.Mesh(new T.RingGeometry(.62,.8,32),flat({color:'#ffd23e',transparent:true,depthWrite:false}));mark.rotation.x=-Math.PI/2;root.add(mark);
const arrow=bake([[new T.ConeGeometry(.28,.45,4).rotateX(Math.PI),'#ffd23e']],.05,root);arrow.children.forEach((m,i)=>{m.material=i?flat({color:'#17324a',depthTest:false,transparent:true}):flat({color:'#ffd23e',depthTest:false,transparent:true});m.renderOrder=i?9:10;if(i)m.scale.set(1.35,1.3,1.35)});
/* 煙霧、星星、驚嘆號 */
const spr=(f,o={})=>new T.SpriteMaterial({map:X.tex(128,128,f),transparent:true,depthWrite:false,...o}),I2='#17324a';
const M={puff:spr(g=>{for(const[c,k]of[[I2,6],['#fff6e2',0]]){g.fillStyle=c;for(const[x,y,r]of[[64,70,34],[36,74,22],[92,74,22],[50,46,24],[80,46,24]]){g.beginPath();g.arc(x,y,r+k-4,0,7);g.fill()}}}),
 star:spr(g=>{g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?25:55;g.lineTo(64+Math.cos(a)*r,66+Math.sin(a)*r)}g.closePath();g.fillStyle='#ffd23e';g.strokeStyle=I2;g.lineWidth=9;g.lineJoin='round';g.fill();g.stroke()}),
 bang:spr(g=>{g.font='900 118px sans-serif';g.textAlign='center';g.lineWidth=18;g.strokeStyle=I2;g.lineJoin='round';g.fillStyle='#ff5a45';g.strokeText('!',64,106);g.fillText('!',64,106)},{depthTest:false}),
 sos:spr(g=>{g.fillStyle='#fff';g.strokeStyle=I2;g.lineWidth=8;g.beginPath();g.roundRect(8,26,112,68,24);g.fill();g.stroke();g.fillStyle='#c43524';g.font='900 46px sans-serif';g.textAlign='center';g.fillText('SOS',64,77)},{depthTest:false})};
M.wet=spr(g=>{g.beginPath();g.moveTo(64,10);g.bezierCurveTo(130,90,96,118,64,118);g.bezierCurveTo(32,118,-2,90,64,10);g.fillStyle='#6cc4f5';g.strokeStyle=I2;g.lineWidth=8;g.fill();g.stroke()});
M.dizzy=[0,1,2].map(k=>new T.SpriteMaterial({map:X.tex(192,120,g=>{for(let n=0;n<3;n++){const a=(n+k/3)*Math.PI*2/3,cx=96+Math.cos(a)*62,cy=60+Math.sin(a)*28;g.beginPath();for(let i=0;i<10;i++){const b=i*Math.PI/5-Math.PI/2,r=i%2?12:26;g.lineTo(cx+Math.cos(b)*r,cy+Math.sin(b)*r)}g.closePath();g.fillStyle='#ffd23e';g.strokeStyle=I2;g.lineWidth=6;g.lineJoin='round';g.stroke();g.fill()}}),transparent:true,depthWrite:false}));
/* 頭上的小血條 */
const barM=c=>new T.SpriteMaterial({color:c,depthTest:false,depthWrite:false,transparent:true}),BM=[barM('#17324a'),barM('#4b9bff'),barM('#ff5a45')],bars=[];for(let i=0;i<CFG.men*2;i++)bars.push([BM[0],BM[i<CFG.men?1:2]].map((m,k)=>{const s=new T.Sprite(m);s.visible=false;s.renderOrder=6+k;root.add(s);return s}));
/* 球具：地上的和拿在手上的共用外型 */
const TOOL={bat:bat,ball:ballM,bucket:bake([[new T.CylinderGeometry(.34,.25,.5,14),'#35a7e8'],[at(new T.CylinderGeometry(.37,.37,.07,14),0,.25,0),'#fffdf2']],.03),
 mask:bake([[new T.TorusGeometry(.36,.06,8,18),'#39434f'],[sweep([[-.3,.1,.02],[0,.1,.2],[.3,.1,.02]],.035,.035,{ref:[0,1,0],n:8,m:6}),'#39434f'],[sweep([[-.3,-.12,.02],[0,-.12,.2],[.3,-.12,.02]],.035,.035,{ref:[0,1,0],n:8,m:6}),'#39434f'],[sweep([[0,.34,0],[0,.1,.2],[0,-.12,.2],[0,-.34,0]],.035,.035,{ref:[1,0,0],n:10,m:6}),'#39434f'],[at(new T.BoxGeometry(.5,.13,.1),0,.36,0),'#ff9d2e']],.02)};
const props=[],shots=[],copy=(k,par)=>{const g=TOOL[k].clone(true);g.visible=false;par.add(g);return g};
for(let i=0;i<11;i++){const G=new T.Group(),p={on:0,G,R:new T.Mesh(new T.RingGeometry(.75,.92,28),flat({color:'#ffffff',transparent:true,opacity:.9,depthWrite:false}))};for(const k in TOOL)p[k]=copy(k,G);p.bat.scale.setScalar(1.35);p.bat.rotation.z=.9;p.ball.scale.setScalar(2.4);p.bucket.scale.setScalar(1.3);p.mask.scale.setScalar(1.4);p.R.rotation.x=-Math.PI/2;G.add(p.R);G.visible=false;root.add(G);props.push(p)}
for(let i=0;i<6;i++){const G=copy('ball',root);G.scale.setScalar(1.9);shots.push({on:0,G})}
for(const t of[0,1])for(const q of pool[t]){q.tl={};for(const k of['bat','ball','bucket'])q.tl[k]=copy(k,q.AR);q.tl.bat.position.set(.06,-.5,.5);q.tl.bat.rotation.x=Math.PI/2;q.tl.bat.scale.setScalar(1.25);q.tl.ball.position.set(.06,-.62,.06);q.tl.ball.scale.setScalar(1.6);q.tl.bucket.position.set(.02,-.8,.05);q.tl.mask=copy('mask',q.B);q.tl.mask.position.set(0,HEAD-.64,.3)}
function gear(q){if(q.tl)for(const k in q.tl)q.tl[k].visible=k==='mask'?q.mask>0:q.it===k}
const fx=[];for(let i=0;i<60;i++){const s=new T.Sprite(M.puff);s.visible=false;root.add(s);fx.push({s,t:9,l:1})}let fi=0;
function burst(x,y,n=5,st=4,h=1,mt=M.puff){for(let i=0;i<n+st;i++){const f=fx[fi=(fi+1)%60],a=rnd(0,6.3),v=rnd(1,3.6);f.s.material=i<n?mt:M.star;Object.assign(f,{t:0,l:rnd(.45,.85),x,y,z:h,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:i<n?rnd(.3,1.6):rnd(3,5.5),g:i<n?0:9,k:i<n?rnd(.9,1.6):rnd(.45,.75)})}}
function stepFx(){for(const f of fx){f.t+=DT;const u=f.t/f.l;f.s.visible=u<1;if(u>=1)continue;f.vz-=f.g*DT;f.x+=f.vx*DT;f.y+=f.vy*DT;f.z=Math.max(.1,f.z+f.vz*DT);f.s.position.set(f.x,f.z,-f.y);f.s.scale.setScalar(f.k*Math.sin(Math.PI*Math.min(1,.25+u*.75)))}}
const bangs=[];for(let i=0;i<17;i++){const s=new T.Sprite(M.bang);s.visible=false;s.renderOrder=8;root.add(s);bangs.push(s)}
/* 休息室前景：屋簷、欄杆和隊友的後腦勺，跟著鏡頭縮放 */
const frame=new T.Group(),fans=[];root.add(frame);bake([[new T.BoxGeometry(9,.42,.1),'#1b4f9c'],[at(new T.BoxGeometry(9,.07,.12),0,-.24,0),'#ffd23e']],.012,frame).position.set(0,1.12,-1);const rail=bake([[new T.CylinderGeometry(.035,.035,9,8).rotateZ(Math.PI/2),'#ffd23e'],...[-3,-2,-1,0,1,2,3].map(i=>[at(new T.CylinderGeometry(.022,.022,1,8),i*.55+.27,-.5,0),'#ffd23e'])],.01,frame);
for(let i=0;i<4;i++){const g=bake([[sph(.17),i%2?'#c98f62':'#ffcfa3'],[at(sph(.182,0,7,0,1.6),0,.01,0),'#1d62d8'],[at(sph(.02),0,.19,0),'#1d62d8'],[sweep([[0,-.1,0],[0,-.5,0]],[.13,.26],.16,{n:6,m:10}),'#ffffff']],.012,frame);fans.push(g)}

// 生涯買的座位（X.mo.chair，造型在 chairs.js）：取代最右邊那個隊友，那是你的位置，跟隊友一樣面向球場，所以看到的是椅背。只在休息室往外看的畫面出現，打架時收起來
const SQ=new T.Quaternion().setFromEuler(new T.Euler(.32,Math.PI-.5,0,'XYZ')),seat=new T.Group();seat.visible=false;root.add(seat);

/* ==================== 鏡頭 ==================== */
const DUG=[-17,4],cf={x:0,y:14,z:1.4,w:7},cw={...cf};let view='dug',snapC=1,over01=0,shake=0;
const focus=(x,y,w=5,z=1.5)=>{cw.x=x;cw.y=y;cw.w=w;cw.z=z};
// 每格更新一次，畫面更新率不同時速度才會一樣
function follow(){const k=snapC?1:.1;for(const n in cf)cf[n]+=(cw[n]-cf[n])*k;over01+=((view==='top'?1:0)-over01)*(snapC?1:.055);snapC=0;if(shake>0)shake-=DT}
function camera(){const a=cam.aspect,P=V(DUG[0],2.3,-DUG[1]),tall=a<.8;
  const low=innerHeight<560,d=hyp(cf.x-DUG[0],cf.y-DUG[1]),h=Math.max(cf.w*(low?.95:a>1?1.2:.62),cf.w/a*.86),f1=cl(2*Math.atan(h/2/d)*180/Math.PI,5,66),vh=2*d*Math.tan(f1*Math.PI/360);
  const L=V(cf.x,cf.z-vh*(tall?(innerHeight<740?.02:.1):low?.13:a>1?-.02:.07),-cf.y),f2=46,W=cf.w,D2=Math.max(W/a,W*.62)/2/Math.tan(f2*Math.PI/360),P2=V(cf.x*.7,D2*.8,-cf.y+D2*.62+(tall?(innerHeight<740?.2:1.2):low?-1.3:-.6)),L2=V(cf.x*.7,0,-cf.y+(tall?(innerHeight<740?.2:1.2):low?-1.3:-.6));
  const u=over01<.005?0:over01>.995?1:over01,fv=mix(f1,f2,u);P.lerp(P2,u);L.lerp(L2,u);if(shake>0){P.x+=rnd(-.08,.08);P.y+=rnd(-.08,.08)}
  cam.position.copy(P);cam.up.set(0,1,0);cam.lookAt(L);if(Math.abs(cam.fov-fv)>.005){cam.fov=fv;cam.updateProjectionMatrix()}cam.updateMatrixWorld();dome.position.copy(P);
  frame.visible=u<.35&&M0!=='menu';const sit=frame.visible&&M0==='play'&&X.mo.chair?X.chairs.put(seat,X.mo.chair,.035):null;seat.visible=!!sit;if(frame.visible){const q=Math.tan(fv*Math.PI/360);frame.position.copy(P);frame.quaternion.copy(cam.quaternion);frame.scale.set(q*2,q*2,2);frame.position.y+=0;rail.position.set(0,a<.8?-.47:-.7,-1.03);frame.children[0].position.y=a<.8?1.13:1.2;const n=a<.8?3:4;if(sit){const k=q*1.75,sz=a<.8?.2:.27;seat.scale.setScalar(k*sz);pv.set(Math.min(a,1.5)*(a<.8?.62:.6)*k,(a<.8?-.6:-.9)*k,-1.75).applyQuaternion(cam.quaternion);seat.position.copy(P).add(pv);seat.quaternion.copy(cam.quaternion).multiply(SQ)}
  fans.forEach((g,i)=>{g.visible=i<n-(sit?1:0);const wd=Math.min(a,1.5);g.scale.setScalar(.62);g.position.set((i-(n-1)/2)*wd*(n===3?.66:.38),(a<.8?-.4:-.62)+Math.max(0,Math.sin(X.time()*(phase==='banter'?9:3)+i*2))*(phase==='banter'?.07:.025),-1.02-i*.01)})}}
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
let M0='menu',S=null,phase='',ph=0,E=null,B=null,busy=0,guestCb=null;const OWN=[MATES,FOES];
const byD=X.byD,D=X.dif;
function clear(){for(const i of['dcap','dcard','dbot','fpush','fdod','fblk','fclk'])vis(i,0);says[0].hidden=says[1].hidden=true;hideAll()}
function to(p){phase=p;ph=0;clear()}
const full=()=>[0,1].map(()=>Array(CFG.men).fill(CFG.hpEach)),sum=a=>a.reduce((x,y)=>x+y,0),MAX=CFG.men*CFG.hpEach;
const base=()=>({men:full(),rage:0,warn:0,n:0,pts:0,jud:0,perf:0,pn:0,grudge:{},spot:{},used:[],lines:[],st:{ko:0,par:0,dodge:0,res:0,out:0,best:0,right:0,rush:0},low:{v:999},ej:0});
const TOTAL=()=>S.key==='g'?sum(CFG.phases.flatMap(p=>p.per)):S.key==='see'?8:S.key==='talk'?4:S.key==='fight'?2:S.key==='bench'?1:6;
function begin(key){M0='play';S={key,ii:0,q:[],...base()};Object.defineProperty(S,'hp',{get(){return this.men.map(sum)}});// 球隊血量＝全隊相加
  X.enter('play');show('');toast('');if(key==='g')inning();else nextP()}
// 打者和捕手模式借用這裡的打架：傳入兩隊名字，打完用 cb 回報
// 生涯模式：MO.hp、MO.fhp 決定兩隊每個人上場時的血量
// 打架統計：S.fs[隊][第幾個人] = {fh 打中, ft 被打中, fk 擊倒, fw 投擲, fb 球棒打飛, fu 水桶潑中, fm 最高連擊}。打完把名字填上，交給 heard 裡登記的每個模式，也放進 cb 的 r.fs。tag 是這場架從哪裡來
const heard=[],note=(q,k)=>{if(live()&&S.fs){const o=S.fs[q.team][q.k]||={};o[k]=(o[k]||0)+1}},
  // 連擊：1.8 秒內接著打中就往上加，被打中就歸零，和畫面上跳的「連擊」同一種算法
  combo=(q,o)=>{q.cb=B.t<q.cbT?q.cb+1:1;q.cbT=B.t+1.8;o.cbT=0;if(live()&&S.fs&&q.cb>1){const a=S.fs[q.team][q.k];a.fm=Math.max(a.fm||0,q.cb)}},fsOut=()=>{const t=S.tag,fs=[MATES,FOES].map((l,i)=>Object.fromEntries(Object.entries(S.fs[i]).map(([k,v])=>[l[k],v]).filter(x=>x[0])));for(const f of heard)f(fs,t);return fs};
const mob=()=>{const m=X.mo;if(m.hp)S.men[0]=MATES.slice(0,CFG.men).map(m.hp);if(m.fhp)S.men[1]=FOES.slice(0,CFG.men).map(m.fhp)};
const foeC=()=>{const f=byD(CFG.foe),m=S?.mad&&CFG.mad;return m?{d:f.d*m.d,w:f.w*m.w,cd:f.cd*m.cd}:f};
function guest({us,them,final,names,hp=1,tough=1,mad=0,ref=1,sec=0,tag=''},cb){tn=names||TN;guestCb=cb;MATES=us;FOES=them;M0='play';S={key:'guest',ii:0,q:[],...base(),fs:[{},{}],tag};mob();S.mad=mad;S.sec=sec;/* 打幾秒，沒給就照平常 */if(sec)S.fc=CFG.hpEach*hp;if(!ref){S.nref=1;S.fc=CFG.hpEach*hp}/* 對手就是裁判的時候，場上沒有另外勸架的裁判 */if(tough!==1){S.cap=CFG.hpEach*tough;S.men=S.men.map(m=>m.map(()=>S.cap))}/* 自由心證日比較難打倒 */if(hp!==1)S.men[1]=S.men[1].map(h=>Math.round(h*hp));// 血量比較多的球隊，賽季才有
  Object.defineProperty(S,'hp',{get(){return this.men.map(sum)}});X.enter('play');root.visible=true;
  E={ev:{n:'清空板凳',k:'rush',why:'',final:final?1:0},who:them[0],j:0};hs='';$('dhp').innerHTML='';/* 隊名每次都要換 */rush();{const i=S.men[1].findIndex(h=>h<=0);if(i>=0)toast('清空板凳！',[FOES[i]+'抱著肚子，爬不起來'],1800)}hud()}
function guestEnd(perf){const h=S.hp,cb=guestCb,ex={fs:fsOut(),pts:S.pts,st:S.st,jud:S.jud,ran:E?.c0},mx=(S.cap||CFG.hpEach)*CFG.men,ko=[MATES,FOES].map((l,i)=>l.filter((n,j)=>S.men[i][j]<=0));guestCb=null;if(GD)GD.G.visible=false;clear();toast('');M0='menu';phase='';S=null;B=null;[MATES,FOES]=OWN;tn=TN;hs='';cb({...ex,perf:Math.round(perf),win:h[0]>h[1],tie:h[0]===h[1],hp:h[0]/mx,ko})}
// 坐板凳：只看一個事件，打完用 cb 回報
function bench({us,them,names,k},cb){tn=names||TN;guestCb=cb;MATES=us;FOES=them;M0='play';S={key:'bench',ii:0,q:[],...base(),fs:[{},{}],tag:'game'};mob();Object.defineProperty(S,'hp',{get(){return this.men.map(sum)}});X.enter('play');show('');root.visible=true;hs='';event(k||pick(['hold','talk','rush']))}
const shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
function card(h,l,t,go){to('card');S.ct=t;S.cgo=go;$('dcard').innerHTML=`<h2>${h}</h2>${l.map(x=>`<p>${x}</p>`).join('')}<p id="dcn"></p>`;vis('dcard',1);view='dug';focus(0,12,16,2);snapC=1;hud()}
// 現在是第幾個階段
const stage=()=>Math.min(2,S.ii/3|0);
function inning(){const I=CFG.phases[stage()],k=S.ii%3;if(!k){const a=I.ev.map(e=>Array.isArray(e)?pick(e):e),f=a.includes('final');S.pool=shuf(a.filter(e=>e!=='final'));if(f)S.pool.push('final')}
  S.q=S.pool.splice(0,I.per[k]);S.ei=0;card(`${S.ii+1} 局　${I.name}`,[...(k?[]:[I.text]),S.ii?`休息一下，每人回 ${CFG.heal} 格血，暈倒的人也醒了。`:'全隊都暈倒，或吃到兩次警告就輸了。'],k?3:6,nextG)}
function nextG(){if(S.hp[0]<=0||S.hp[1]<=0||S.ej)return over();
  if(S.ei>=S.q.length){S.ii++;if(S.ii>=CFG.phases.length*3)return over();S.men=S.men.map(M=>M.map(h=>h<=0?CFG.revive:Math.min(CFG.hpEach,h+CFG.heal)));return inning()}
  event(S.q[S.ei++])}
function nextP(){if(S.key==='bench')return guestEnd(S.perf);if(S.n>=TOTAL())return over();S.men=S.key==='mix'?S.men.map(M=>M.map(h=>Math.max(h,CFG.hpEach/2))):full();
  const go=()=>{if(S.key==='talk'){E={ev:{n:'對手在嗆你！',k:'talk',final:0},who:pick(up()),j:0};banter()}else if(S.key==='fight'){E={ev:{n:'打架練習',k:'rush'},who:pick(up()),j:0};fight()}else{if(!S.q.length)S.q=shuf(['hold','hold','talk','rush','talk','rush']);event(S.q.pop())}};
  if(S.n)return go();card(PRAC[S.key].n,[PRAC[S.key].t],6,go)}
const PRAC={mix:{n:'混合練習',d:'看事件、嘴炮、打架隨機出現，共 6 個事件',t:'判斷完就直接上場，共 6 個事件。'},see:{n:'看事件',d:'只練判斷，看表情和動作選忍住、嘴炮或衝',t:'畫面會重播，看清楚表情和動作再選，共 8 個事件。'},talk:{n:'嘴炮',d:'抓時機，挑最好的一句回嗆',t:'紅線走到黃色區塊時選，會更有力，共 4 場。'},fight:{n:'打架',d:'揮拳、防禦、閃躲、撿球具，還要救隊友',t:'左邊拖曳跑位，靠近球具會自動撿。看到驚嘆號就閃躲或防禦，再打回去，共 2 場。'}};
// 還站著的對手
const up=()=>{const a=FOES.filter((n,i)=>S.men[1][i]>0);return a.length?a:FOES};
function event(k){to('event');let id;if(k==='final')id='final';else{const a=KEYS(k),f=a.filter(e=>!S.used.includes(e));id=pick(f.length?f:a);if(!f.length)S.used=S.used.filter(e=>!a.includes(e));S.used.push(id)}
  const g=Object.keys(S.grudge).filter(n=>up().includes(n)),old=S.key==='g'&&stage()===2&&g.length&&(k==='final'||Math.random()<.75),who=old?g.sort((a,b)=>S.grudge[b]-S.grudge[a])[0]:pick(up()),dl=D(),lv=S.key==='g'?stage():1;
  E={id,ev:EV[id],who,old,t:0,loop:0,lim:byD(CFG.think)[lv],left:byD(CFG.think)[lv],j:0,quiet:dl==='pro'?lv>0:dl==='mid'&&lv>1,c:{o:pool[1][0],o2:pool[1][1],m:pool[0][1],u:pool[2][0],say:null}};E.c.quiet=E.quiet&&k!=='final';
  view='dug';snapC=1;$('dcap').innerHTML='';const s=document.createElement('small');s.textContent=(S.key==='g'?S.ii+1+' 局　':'')+`第 ${S.key==='g'?S.ei:S.n+1} 個事件`+(old?'　上次的'+who+'又來了':'');$('dcap').append(s,E.ev.n);vis('dcap',1);bot('dch');hud();for(const p of pool)for(const q of p)q.on=0}
// 底部面板只顯示需要的部分
function bot(...ids){for(const i of['dtip','dtime','dch','dbeat','dop','dbr'])vis(i,ids.includes(i)||i==='dtip'||i==='dtime'&&!ids.includes('dbr'));vis('dbot',1);$('dtime').firstElementChild.style.width='100%'}
function stepEvent(){const e=E;e.t+=DT;if(e.t>DUR){e.t=0;e.loop++;snapC=1;for(const p of pool)for(const q of p){q.on=0;q.cur=[...POSE.idle]}}
  bat.visible=ballM.visible=false;e.c.say=null;e.ev.play(e.t,e.c);for(const p of pool)for(const q of p){if(q.on)pose(q);else q.G.visible=false}
  if(Math.abs(e.t-1.55)<DT/2&&/hbp|slide/.test(e.id)&&!e.loop){const m=e.c.m;burst(m.x,m.y,4,4,1.4);sfx('glove')}if(Math.abs(e.t-.8)<DT/2&&/flip/.test(e.id)&&!e.loop)sfx('bat');
  // 第一次看到關鍵動作後才開始倒數
  if(e.loop||e.t>3.6){e.left-=DT;txt($('dtip'),'重播中，看表情和動作');$('dtime').firstElementChild.style.width=cl(e.left/e.lim)*100+'%';if(e.left<=0)choose('hold',1)}else txt($('dtip'),'看清楚再選，還沒開始倒數')}
function grudge(n){S.grudge[E.who]=(S.grudge[E.who]||0)+n}
// 全隊每個還站著的人各扣 d；或只扣一個人，回傳有沒有暈倒
function team(i,d){S.men[i]=S.men[i].map(h=>h<=0?0:cl(h-d,0,S.cap||CFG.hpEach));hud()}
function one(i,k,d){const M=S.men[i],w=M[k];M[k]=cl(w-d,0,S.cap||CFG.hpEach);hud();return w>0&&M[k]<=0}
const mine=()=>Math.max(0,S.men[0].findIndex(h=>h>0));
function choose(c,late){if(phase!=='event'||E.done||E.t<.7&&!E.loop)return;E.done=1;E.c0=c;const k=E.ev.k,s=CFG.score,L=E.L=[];const seeOnly=S.key==='see';
  if(late)L.push('時間到，當作忍住');
  if(c===k){E.j=s.right;S.st.right++;if(seeOnly)return result('判斷正確！',s.perf);if(c==='hold'){E.head='忍得好！';return breath()}grudge(c==='rush'?2:1);return c==='rush'?rush():banter()}
  if(c==='rush'){E.j=s.reckless;S.warn++;grudge(1);team(0,CFG.dmg.reckless);L.push('亂衝扣 '+-s.reckless+' 分，全隊每人扣 '+CFG.dmg.reckless+' 格血，吃一次警告');if(S.key==='g'&&S.warn>=CFG.warnMax)S.ej=1;noise(2600,8,.8,.02,.5);return result(S.ej?'驅逐出場！':'亂衝！裁判攔下',0)}
  if(c==='talk'&&k==='hold'){E.j=s.talkOnHold;team(0,CFG.dmg.wrongTalk);L.push('人家不是故意的，嗆錯人了');return result('嗆錯了…',0)}
  if(c==='talk'){E.j=s.talkOnRush;grudge(1);L.push('該挺隊友的時候只動了嘴');return seeOnly?result('該衝沒衝',0):banter()}
  if(k==='talk'){E.j=s.holdOnTalk;L.push('可以回嗆，不過忍住也不錯');return seeOnly?result('可以嗆回去',0):(E.head='忍下來了',breath())}
  E.j=0;team(0,CFG.dmg.miss);L.push('隊友被欺負卻沒人上，士氣掉了');result('該衝沒衝…',0)}
function result(h,perf){if(S.key==='guest')return guestEnd(perf);to('result');for(const p of pool)for(const q of p)if(q.on)q.G.visible=true;perf=Math.round(perf);const tot=E.j+perf,L=E.L||[];S.n++;S.pts+=tot;S.jud+=Math.max(0,E.j);S.perf+=perf;if(tot<S.low.v)S.low={v:tot,n:E.ev.n,why:E.ev.why||'嘴炮和時機還可以更準'};
  const only=S.key==='talk'||S.key==='fight';toast(h,[only?`${tot} 分`:`${tot} 分　判斷 ${E.j}・表現 ${perf}`,...(E.ev.why&&!only?[E.ev.why]:[]),...L],9000);hud();if(E.j<0||h.includes('輸'))noise(200,1,.8,.05,.5);else cheer(tot>=75?.9:.4)}
/* 忍住：深呼吸三次，圈圈合起來時按 */
function breath(){to('breath');E.b=[];E.bt=0;bot('dbr');txt($('dtip'),'紅圈和按鈕重疊時按下去');view='dug';focus(E.c.o.x,E.c.o.y,5);for(const p of pool)for(const q of p)if(q.on)q.G.visible=true}
function tapB(){if(phase!=='breath'||E.wait>0||E.bt<.35)return;const r=E.br,e=Math.abs(r-1),p=e<.13?17:e<.3?12:5;E.b.push(p);E.wait=.7;E.wt=p>15?'完美！':p>10?'不錯':'岔氣了';noise(p>10?700:250,1,.5,.1,.4)}
function stepB(){const i=$('dbr').firstElementChild,l=$('dbr').lastElementChild;if(E.wait>0){E.wait-=DT;txt(l,E.wt);if(E.wait<=0){E.bt=0;if(E.b.length>=3){team(0,-CFG.dmg.breath);const p=Math.min(50,E.b.reduce((a,b)=>a+b,0)-(E.b.every(x=>x===17)?1:0));return result(E.head,p)}}return}
  E.bt+=DT;E.br=2.1-E.bt/1.5*1.1;i.style.transform=`scale(${Math.max(.4,E.br)})`;txt(l,E.b.length%2?'吐氣…':'吸氣…');if(E.br<.55){E.b.push(5);E.wait=.7;E.wt='太慢了'}for(const p of pool)for(const q of p)if(q.on&&q.G.visible)pose(q)}
/* 嘴炮 */
function banter(){to('banter');E.ko=0;E.r=0;E.p=0;view='dug';snapC=1;ask()}
function ask(){const l=TALK.fresh(E.old&&!E.r?OLD:LINES);E.l=l;E.bl=E.lt=byD(CFG.reply);E.pick=null;E.op=shuf([1,2,3]);bot('dop','dbeat');$('dop').innerHTML='';E.op.forEach((i,n)=>{const b=document.createElement('button');b.textContent=l[i];b.dataset.i=n;$('dop').append(b)});txt($('dtip'),E.who+'在嗆你！紅線到黃色時選最好的一句')}
function reply(n){if(phase!=='banter'||E.pick||E.lt-E.bl<.35)return;const i=n<0?0:E.op[n],on=i&&Math.abs(E.beat-.5)<.12;E.pick={i,on,t:0};let p=i===1?17:i===2?9:0;if(on&&i<3)p+=8;E.p+=p;
  if(i===1){S.st.best++;S.rage=cl(S.rage+12+(on?6:0),0,100);E.ko=one(1,FOES.indexOf(E.who),CFG.dmg.best+(on?CFG.dmg.bestTime:0));if(E.ko)S.st.out++;shake=.25;cheer(.6);const q=pool[1][0];burst(q.x,q.y,3,6,2)}else if(i===2){E.ko=one(1,FOES.indexOf(E.who),CFG.dmg.ok+(on?CFG.dmg.bestTime:0));if(E.ko)S.st.out++}else{if(one(0,mine(),CFG.dmg.bad))E.L=[...(E.L||[]),'你被嗆到暈倒了'];noise(200,1,.7,.03,.4)}
  [...$('dop').children].forEach((b,k)=>{b.disabled=true;b.className=E.op[k]===1?'best':k===n?'':'off'});txt($('dtip'),E.ko?E.who+'被你嗆暈了！':i===1?(on?'神回覆，時機也剛好！':'神回覆！'):i===2?'普通，黃色那句更好':i?'反而被笑了，黃色那句更好':'沒接上話…')}
function stepT(){const q=pool[1][0],p=E.pick;focus(-8.5,7,3.6,1.7);put(q,-8.5,7,...DUG,'point','smirk');put(pool[1][1],-7,8.6,...DUG,'hips','smirk');put(pool[1][2],-10,9,...DUG,'hips','angry');
  if(!p){E.bl-=DT;E.beat=.5-.5*Math.cos((E.lt-E.bl)*2.3);$('dbeat').lastElementChild.style.left=E.beat*100+'%';$('dtime').firstElementChild.style.width=cl(E.bl/E.lt)*100+'%';if(E.bl<=0)reply(-1)}
  else{p.t+=DT;if(p.i===1){q.pose=p.t<.25?'shrug':'fall';q.mood='dizzy';if(p.t>.2&&q.cap===1&&!p.c){p.c=1;q.cap=0}pool[1][1].pose='laugh';pool[1][1].mood='happy'}else if(p.i===2){q.pose='shrug';q.mood='normal'}else{q.pose='laugh';q.mood='happy';pool[1][2].pose='laugh';pool[1][2].mood='happy'}
    if(p.t>2.3){E.r++;if(S.hp[0]<=0||S.hp[1]<=0||E.ko||E.r>=CFG.rounds){const v=Math.min(50,E.p*2/E.r);return result(E.ko?'嗆暈了！':v>=40?'嗆贏了！':v>=20?'平分秋色':'嗆輸了…',S.key==='talk'?v*2:v)}ask()}}
  for(let i=0;i<3;i++)pose(pool[1][i])}

/* ==================== 打架。座標和場地相同，中心在投手丘前 ====================
   每個人有自己的血（B.men[隊][編號]），球隊血量是全隊相加。歸零就暈在原地 */
const AC=[0,13],AR=7.2,ITEM={bat:{n:'球棒',use:'揮擊'},ball:{n:'球',use:'投擲'},bucket:{n:'水桶',use:'潑水'},mask:{n:'捕手面罩'}};
function rush(){to('rush');S.st.rush++;toast('清空板凳！',[],1500);cheer(1);noise(500,.6,1,.1,1.2);fight()}
function fight(){const f=!!E.ev.final;to('fight');sim(S.sec||(f?CFG.finalFight:CFG.fight),f);view='top';snapC=S.key==='fight'?1:0;vis('fpush',1);vis('fdod',1);vis('fblk',1);vis('fclk',1)}
const live=()=>M0==='play'&&!!S,dn=q=>q.st==='down'||q.st==='out';
function sim(T0,final){const G=[],n=CFG.men,men=live()?S.men:[0,1].map(()=>Array(n).fill(CFG.hpEach));for(const t of[0,1])for(let i=0;i<n;i++){const q=pool[t][i],out=men[t][i]<=0,s=live()&&S.spot[t+'-'+i]||[(t?1:-1)*4,AC[1]-4+i];Object.assign(q,{k:i,st:out?'out':'free',t:0,cd:rnd(.8,2.4),vx:0,vy:0,z:0,on:1,tg:null,wp:null,rt:0,me:0,dc:0,by:null,hold:null,it:null,use:0,mask:0,spin:0,sta:1,bt:9,cb:0,cbT:0,pz:'punchL',inv:0,t0:0,foe:t&&live()&&S.grudge[FOES[i]]?1:0,x:out?s[0]:AC[0]+(t?1:-1)*rnd(4.6,6.6),y:out?s[1]:AC[1]+(i-(n-1)/2)*(10/n)+rnd(-.4,.4),cur:[...POSE.idle]});G.push(q)}
  const u=pool[2][0];Object.assign(u,{st:'free',t:0,vx:0,vy:0,z:0,x:0,y:AC[1]+6,wx:0,wy:AC[1]+4,rt:0,on:1,me:0});for(const p of props)p.on=0;for(const s of shots)s.on=0;
  B={G,u,men,t:0,T:T0,final,ko:0,dodge:0,par:0,res:0,hurt:0,out:0,ump:0,combo:0,ct:0,mdx:1,mdy:0,end:0,sp:1.2,stock:shuf(Object.entries(final?CFG.finalStock:CFG.stock).flatMap(([k,n])=>Array(n).fill(k))),me:G.find(q=>q.mine&&q.st!=='out')||G.find(q=>!q.team&&q.st!=='out')||G[0]};B.me.me=1;if(live()&&S.nref){B.nu=1;u.st='no';u.G.visible=false}if(live()&&X.mo.guard&&B.me.mine)B.gd={n:CFG.guard.n,t:0,a:0,x:B.me.x-1.5,y:B.me.y};for(let i=0;i<2;i++)spawn()}
const foes=q=>B.G.filter(o=>o.team!==q.team&&!dn(o)),dst=(a,b)=>hyp(a.x-b.x,a.y-b.y);
/* 球具：從天上掉下來，靠近就自動撿 */
function lay(k,x,y,z,use){const p=props.find(p=>!p.on);if(!p)return;const r=hyp(x-AC[0],y-AC[1]),m=Math.min(1,(AR-.6)/(r||1));Object.assign(p,{on:1,k,use,x:AC[0]+(x-AC[0])*m,y:AC[1]+(y-AC[1])*m,z,t:0})}
function spawn(){const k=B.stock.pop();if(!k)return;const a=rnd(0,6.3),r=rnd(1,4.6);lay(k,AC[0]+Math.cos(a)*r,AC[1]+Math.sin(a)*r,7,CFG.uses[k])}
function stepP(){B.sp-=DT;if(B.sp<=0&&!B.end){B.sp=rnd(...CFG.drop);spawn()}
  for(const p of props){p.G.visible=!!p.on;if(!p.on)continue;p.t+=DT;p.z=Math.max(0,p.z-DT*11);for(const k in ITEM)p[k].visible=k===p.k;p.G.position.set(p.x,p.z+.55+Math.sin(p.t*5)*.1,-p.y);p.G.rotation.y=p.t*2;p.R.position.y=.05-p.G.position.y;p.R.visible=p.z<=0;
    if(p.z>1||B.end)continue;for(const q of B.G)if(q.st==='free'&&hyp(q.x-p.x,q.y-p.y)<(q.me?1.25:.9)&&(p.k==='mask'?!q.mask:!q.it)){p.on=0;p.G.visible=false;if(p.k==='mask')q.mask=p.use;else{q.it=p.k;q.use=p.use}if(q.me&&live()){toast('撿到'+ITEM[p.k].n+'！',p.k==='mask'?['受傷減半']:[],900);noise(1500,3,.6,.01,.12)}break}}
  for(const s of shots){s.G.visible=!!s.on;if(!s.on)continue;s.x+=s.vx*DT;s.y+=s.vy*DT;s.t+=DT;s.G.position.set(s.x,1.5,-s.y);s.G.rotation.x+=.4;if(s.t>1.1||B.end||hyp(s.x-AC[0],s.y-AC[1])>AR+1){land(s);continue}
    for(const o of B.G)if(o.team!==s.q.team&&!dn(o)&&hyp(o.x-s.x,o.y-s.y)<.85){if(o.st==='dodge'){if(o.me&&!s.d){s.d=1;dodged()}continue}land(s);strike(s.q,o,'ball',s);break}}}
const land=s=>{s.on=0;lay('ball',s.x,s.y,1.2,1)};// 球落地後可以再撿
/* 扣個人的血 */
function dmg(q,d,quiet,by){const M=B.men[q.team],was=M[q.k];if(was<=0||B.end)return;if(d>0){if(q.mask&&!quiet){d*=.5;if(--q.mask<=0){burst(q.x,q.y,2,2,2);if(q.me&&live())toast('面罩掉了',[],700)}}d*=B.final?CFG.dmg.final:1}M[q.k]=cl(was-d,0,q.team&&S?.fc||S?.cap||CFG.hpEach);if(M[q.k]<=0){if(q.mine&&q.me&&X.mo.wake&&!B.wake&&live()){B.wake=1;M[q.k]=12;q.inv=1.6;setTimeout(()=>{if(S)toast('裝死成功！',['騙你的，我又起來了'],1500)},700)}else{if(by)note(by,'fk');faint(q)}}if(live())hud()}
function faint(q){free(q);if(q.it)lay(q.it,q.x+.6,q.y,1,q.use);if(q.mask>0)lay('mask',q.x-.6,q.y,1,q.mask);q.st='out';q.vx=q.vy=0;q.z=0;if(live())S.spot[q.team+'-'+q.k]=[q.x,q.y];q.it=null;q.mask=0;q.cap=0;q.spin=0;burst(q.x,q.y,5,7,1.6);if(live())noise(240,1,1.3,.001,.3);if(q.team)B.out++;
  if(live()&&q.team){S.st.out++;toast(FOES[q.k]+'暈倒了！',[],1000);cheer(.8)}
  if(q.me){const g=B.G.filter(o=>!o.team&&o.st!=='out').sort((a,b)=>dst(a,q)-dst(b,q))[0];if(g){q.me=0;g.me=1;free(g);if(g.st!=='down')g.st='free';g.cd=0;B.me=g;if(live())toast('你暈倒了！',['換你操控'+MATES[g.k]],1600)}}else if(live()&&!q.team)toast(MATES[q.k]+'暈倒了…',[],1000)}
function free(q){if(q.by){if(q.by.hold===q)q.by.hold=null;if(q.by.st==='hold')q.by.st='free';q.by=null}if(q.hold){const h=q.hold;if(h.st==='held')h.st='free';h.by=null;q.hold=null}}
// 停在原地不位移
function stun(q,t){free(q);if(q.st!=='stun'||t>q.t){q.st='stun';q.t=q.t0=t}q.spin=0;q.vx=q.vy=0;q.cd=Math.max(q.cd,t+rnd(.1,.5))}
function down(q,from,v=6,t=1.25){free(q);const d=dst(q,from)||1;q.st='down';q.t=t;q.spin=0;q.vx=(q.x-from.x)/d*v;q.vy=(q.y-from.y)/d*v;q.cap=0;q.cd=rnd(.6,1.4);lookAt(q,from.x,from.y);burst(q.x,q.y,3,4,1.3);if(live())noise(320,1.2,q.me||from.me?1.2:.4,.001,.12)}
// 攻擊者決定基本傷害，球具再加倍
function strike(q,o,k='fist',from=q){const C=CFG.dmg,f=foeC(),m=(CFG.mult[k]||1)*(S?.mad&&!q.team?CFG.mad.cut:1);if(dn(o)||o.inv>0)return;
  {const g=B.gd;if(g&&g.n>0&&o.me&&o.mine&&o.st!=='block'&&Math.random()<CFG.guard.p){g.n--;g.t=.7;g.a=Math.atan2(from.x-o.x,-(from.y-o.y));o.inv=.6;burst(o.x+Math.sin(g.a)*.9,o.y-Math.cos(g.a)*.9,2,3,1.7);noise(260,2,.8,.001,.1);toast(g.n?'保鑣幫你擋下來！':'保鑣也倒下了！',[],900);return}}
  if(o.st==='block'){if(o.bt<CFG.block.parry){B.par++;S.st.par++;toast('完美格擋！',['對手暈頭轉向'],900);shake=.2;noise(2100,4,1,.001,.2);burst(o.x,o.y,0,6,1.6);if(k!=='ball'||dst(q,o)<3.2)stun(q,CFG.stun.parry);return}
    o.sta-=CFG.block.hit*m;burst(o.x,o.y,2,2,1.4);noise(260,2,.8,.001,.1);if(o.sta>0)return dmg(o,m*C.foeMe*f.d*CFG.block.cut,1,q);toast('防禦被打破！',[],800)}
  note(q,'fh');note(o,'ft');combo(q,o);if(k==='bat')note(q,'fb');if(k==='bucket')note(q,'fu');
  // 只有球棒會把人打飛，其他都在原地停一下
  if(CFG.knock[k])down(o,from,CFG.knock[k]);else if(k==='bucket')down(o,from,0,CFG.stun.bucket);else{lookAt(o,from.x,from.y);stun(o,CFG.stun[k]);burst(o.x,o.y,1,3,1.7);if(live())noise(420,1.4,q.me||o.me?1.1:.35,.001,.09)}
  if(q.me&&live()){B.combo=B.ct>0?B.combo+1:1;B.ct=1.8;B.ko++;S.st.ko++;shake=k==='bat'?.28:.12;if(B.combo>1)toast(B.combo+' 連擊！',[],700)}
  if(o.me&&live()){o.inv=.9;B.hurt++;B.combo=0;shake=.2;S.rage=cl(S.rage+4,0,100)}
  dmg(o,m*(q.team?(o.me?C.foeMe:C.foe)*f.d*(q.foe?1.2:1):q.me&&live()?C.me*(1+S.rage/100)*(q.mine&&X.mo.dmg||1):C.mate),0,q)}
function dodged(){if(!live())return;B.dodge++;S.st.dodge++;toast('閃得漂亮！',[],800)}
/* 用手上的球具，回傳有沒有用出去 */
function useItem(q,o){const k=q.it;if(!k)return 0;const L=foes(q).map(e=>[dst(e,q),e]).sort((a,b)=>a[0]-b[0]);
  if(k==='bat'){q.st='swing';q.t=.36;q.spin=.36;for(const[d,e]of L)if(d<CFG.reach.bat){if(e.st==='dodge'){if(e.me)dodged();continue}strike(q,e,'bat')}if(live())noise(700,.8,q.me?.8:.3,.03,.16)}
  else if(k==='ball'){const e=o&&!dn(o)?o:q.me?(L.map(([d,e])=>[d-((e.x-q.x)*B.mdx+(e.y-q.y)*B.mdy)/(d||1)*3,e]).sort((a,b)=>a[0]-b[0])[0]||[])[1]:L[0]?.[1],s=shots.find(s=>!s.on);if(!e||!s)return 0;lookAt(q,e.x,e.y);const d=dst(q,e)||1,x=(e.x-q.x)/d,y=(e.y-q.y)/d;Object.assign(s,{on:1,q,t:0,d:0,x:q.x+x*.7,y:q.y+y*.7,vx:x*15,vy:y*15});q.pz='punchR';q.st='push';q.t=.28;note(q,'fw');if(live())sfx('throw')}
  else{const e=o&&!dn(o)?o:L[0]?.[1];if(e)lookAt(q,e.x,e.y);const fx0=Math.sin(q.face),fy0=-Math.cos(q.face);for(let i=0;i<3;i++)burst(q.x+fx0*(1+i*.9),q.y+fy0*(1+i*.9),3,0,1,M.wet);for(const[d,e]of L)if(d<CFG.reach.bucket&&(d<1||((e.x-q.x)*fx0+(e.y-q.y)*fy0)/d>.35)){if(e.st==='dodge'){if(e.me)dodged();continue}strike(q,e,'bucket')}q.pz='push';q.st='push';q.t=.3;if(live())noise(1700,.5,.8,.03,.35)}
  if(--q.use<=0){q.it=null;if(k==='bat'){burst(q.x,q.y,2,3,1.6);if(q.me&&live())toast('球棒斷了！',[],700)}}return 1}
const rescue=()=>{const m=B.me;return m.st==='free'?B.G.find(q=>!q.team&&q.st==='held'&&dst(q,m)<2.6):null};
function push(){if(phase!=='fight'||B.end)return;const m=B.me;if(m.st!=='free'||m.cd>0)return;const r=rescue();
  if(r){const h=r.by;lookAt(m,h.x,h.y);stun(h,.9);B.res++;S.st.res++;dmg(r,-2);toast('拉開了！',[],700);m.st='push';m.pz='push';m.t=.25;return}
  if(m.it){if(useItem(m))m.cd=.75;return}
  // 自動轉向最近的對手
  let b=null,bd=9;for(const o of foes(m)){const d=dst(o,m),f=(o.x-m.x)*B.mdx+(o.y-m.y)*B.mdy,s=d-(f>0?.7:0);if(d<2.4&&s<bd){b=o;bd=s}}
  m.st='push';punch(m);m.t=.26;m.cd=.7/(m.mine&&X.mo.jab||1);if(!b){const u=B.u;if(u.st==='free'&&dst(u,m)<1.8){down(u,m,0);B.ump++;toast('打到裁判了！',['扣 '+-CFG.score.ump+' 分'],1100)}else noise(900,.8,.2,.02,.1);return}
  lookAt(m,b.x,b.y);const d=dst(b,m)||1;m.vx=(b.x-m.x)/d*4;m.vy=(b.y-m.y)/d*4;strike(m,b)}
function block(v){if(!v){B&&(B.hold=0);return}if(phase!=='fight'||B.end||B.hold)return;B.hold=1;B.fresh=1}
function dodge(){if(phase!=='fight'||B.end)return;const m=B.me;if(!['free','push','block'].includes(m.st)||m.dc>0)return;m.st='dodge';m.t=.42;m.dc=.85;const j=X.stick();let x=j[0],y=j[1],h=hyp(x,y);if(h<.2){x=-B.mdx;y=-B.mdy;h=1}m.vx=x/h*9;m.vy=y/h*9;noise(1100,1,.3,.05,.14)}
const punch=q=>{q.pz=q.pz==='punchR'?'punchL':'punchR'};
function hit(q,o){punch(q);if(dst(q,o)>2.1||dn(o)||o.by===q)return;if(o.st==='dodge'){stun(q,CFG.stun.dodge);if(o.me)dodged();return}
  if(!o.me&&!q.me&&Math.random()<.3){burst(o.x,o.y,2,0);return}strike(q,o)}
function stepF(auto){const b=B,f=foeC();b.t+=DT;b.ct-=DT;const goT=1.3,gone=[0,1].map(t=>b.men[t].every(h=>h<=0));
  if(!b.end&&(b.t>b.T+goT||gone[0]||gone[1])){b.end=.01;if(!auto){toast(gone[1]?'對手全暈倒了！':gone[0]?'我們全暈倒了…':b.nu?'時間到！':'裁判把兩隊分開！',[],1500);noise(2600,8,1,.02,.7);for(const i of['fpush','fdod','fblk'])vis(i,0)}}
  if(b.end){b.end+=DT;if(b.end>1.7){if(auto)return sim(16,0);S.rage=0;const p=50*cl((b.ko*4+b.out*6+b.dodge*6+b.par*7+b.res*8-b.hurt*3)/(Math.min(b.T,b.t+4)*2)),L=E.L=E.L||[];L.push(`打中 ${b.ko}・擊暈 ${b.out}・閃過 ${b.dodge}・格擋 ${b.par}・救隊友 ${b.res}・被打倒 ${b.hurt}`);if(b.ump){E.j+=CFG.score.ump*b.ump;L.push('打到裁判 '+CFG.score.ump*b.ump)}const h=p>=40?'打得漂亮！':p>=22?'互有來回':'被壓著打…';return result(h,S.key==='fight'?p*2:p)}}
  stepP();stepG(b.me);
  for(const q of b.G){q.t-=DT;q.cd-=DT;q.inv-=DT;q.spin=Math.max(0,q.spin-DT);if(q.dc)q.dc=Math.max(0,q.dc-DT);let mx=0,my=0;
    if(q.st==='out'){q.pose='fall';q.mood='dizzy';if(q.cap>.55&&q.cap<1)q.cap=1;continue}
    if(q.me&&!auto){const K=CFG.block;q.bt+=DT;if(q.st==='block'){q.sta-=K.drain*DT;if(!b.hold||q.sta<=0||b.end){if(q.sta<=0&&b.hold){b.hold=0;toast('沒力了，先放開防禦',[],800)}q.st='free'}}else{q.sta=Math.min(1,q.sta+K.regen*DT);if(b.hold&&q.st==='free'&&q.sta>.12&&!b.end){q.st='block';q.bt=b.fresh?0:9;if(b.fresh)q.sta-=.06;b.fresh=0}}q.sta=cl(q.sta)}
    if(q.st==='block'){const j=X.stick();mx=j[0]*CFG.block.speed;my=j[1]*CFG.block.speed;const n=foes(q).sort((x,y)=>dst(x,q)-dst(y,q))[0];if(n)lookAt(q,n.x,n.y)}
    else if(q.st==='down'){if(q.t<=0){q.st='free';q.cap=1}}
    else if(q.st==='push'||q.st==='stun'||q.st==='dodge'||q.st==='swing'){if(q.t<=0)q.st='free'}
    else if(q.st==='wind'){if(q.tg)lookAt(q,q.tg.x,q.tg.y);if(q.t<=0){q.st='push';q.t=.3;if(q.tg&&!dn(q.tg)){if(!(q.it&&useItem(q,q.tg))){const d=dst(q,q.tg)||1;q.vx=(q.tg.x-q.x)/d*5;q.vy=(q.tg.y-q.y)/d*5;hit(q,q.tg)}}if(!dn(q)&&q.st!=='stun')q.cd=rnd(1.3,2.7)*(q.team?f.cd:1.05)}}
    else if(q.st==='hold'){const o=q.hold;if(!o||o.by!==q||q.t<=0||b.end){free(q);q.st='free';q.cd=rnd(1.5,3)}else{lookAt(q,o.x,o.y);dmg(o,CFG.dmg.held*DT,1,q)}}
    else if(q.st==='held'){if(!q.by||q.by.hold!==q)q.st='free';else{q.x+=(q.by.x+Math.sin(q.by.face)*.75-q.x)*.2;q.y+=(q.by.y-Math.cos(q.by.face)*.75-q.y)*.2}}
    else if(!b.end){
      if(q.me&&!auto){const j=X.stick();const v=5.4*(q.mine&&X.mo.foot||1);mx=j[0]*v;my=j[1]*v;if(hyp(mx,my)>.6){const h=hyp(mx,my);b.mdx=mx/h;b.mdy=my/h;q.face=Math.atan2(mx,-my)}}
      else{q.rt-=DT;if(!q.tg||dn(q.tg)||q.rt<=0){q.rt=rnd(.7,1.5);let g=null,s=99;for(const o of foes(q)){let v=dst(q,o)+Math.abs(o.k-q.k)*.7+rnd(0,2.5);const n=b.G.filter(k=>k!==q&&k.team===q.team&&!dn(k)&&k.tg===o).length;v+=n*2.2;if(o.me&&q.team&&!auto){if(n>=(D()==='pro'?3:D()==='mid'?2:1))v+=30;else v-=q.foe?4:1.5}if(v<s){s=v;g=o}}q.tg=g;
          // 附近有球具就先去撿
          q.wp=Math.random()<CFG.grab[q.team]?props.find(p=>p.on&&p.z<1&&hyp(p.x-q.x,p.y-q.y)<4&&(p.k==='mask'?!q.mask:!q.it)):null}
        const o=q.tg,w=q.wp?.on?q.wp:null;if(w){const d=hyp(w.x-q.x,w.y-q.y)||1;lookAt(q,w.x,w.y);mx=(w.x-q.x)/d*3.8;my=(w.y-q.y)/d*3.8}
        else if(o){const d=dst(q,o)||1,R=q.it==='ball'?6:q.it==='bat'?2:q.it==='bucket'?2.2:1.5;lookAt(q,o.x,o.y);if(d>R){const v=b.t<goT?4.6:3.4;mx=(o.x-q.x)/d*v;my=(o.y-q.y)/d*v}else if(q.cd<=0&&b.t>goT){if(!q.it&&!o.me&&!q.me&&o.st==='free'&&Math.random()<.2){q.st='hold';q.t=5;q.hold=o;o.st='held';o.by=q}else{q.st='wind';q.t=(q.team&&o.me?f.w:.45)*(q.it?1.25:1)}}}}}
    const k=q.st==='down'?.93:q.st==='dodge'?.97:.8;q.vx*=k;q.vy*=k;q.x+=(mx+q.vx)*DT;q.y+=(my+q.vy)*DT;q.mv=hyp(mx,my);bound(q);if(q.st==='out')continue;
    q.pose=b.end?(q.st==='down'?'fall':/* 生涯打贏時做自己的招牌動作 */q.mine&&q.act&&gone[1]?q.act:'guard'):{down:'fall',push:q.pz,swing:'push',block:'block',stun:q.t0>.6?'dizzy':'ouch',dodge:'dodge',wind:'wind',hold:'hug',held:'held'}[q.st]||(q.mv>.6?'run':'guard');q.mood=q.st==='down'||q.st==='stun'?'dizzy':q.st==='held'?'sorry':q.st==='push'||q.st==='wind'||q.st==='swing'?'shout':q.me?'normal':'angry'}
  const u=b.u,m=b.me;u.t-=DT;u.rt-=DT;if(u.st==='down'){u.x+=u.vx*DT;u.y+=u.vy*DT;u.vx*=.93;u.vy*=.93;if(u.t<=0)u.st='free';u.pose='fall';u.mood='dizzy'}else{if(u.rt<=0){u.rt=rnd(1.5,3);u.wx=rnd(-5,5);u.wy=AC[1]+rnd(-4,5)}if(b.end){u.wx=AC[0];u.wy=AC[1]}const d=hyp(u.wx-u.x,u.wy-u.y);u.pose=d>.4?'run':'up';u.mood='shout';if(d>.4){u.x+=(u.wx-u.x)/d*2.6*DT;u.y+=(u.wy-u.y)/d*2.6*DT;lookAt(u,u.wx,u.wy)}else lookAt(u,u.x,0)}bound(u);
  const all=b.nu?[...b.G]:[...b.G,u];for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const p=all[i],q=all[j];if(p.by===q||q.by===p||dn(p)||dn(q))continue;const x=q.x-p.x,y=q.y-p.y,d=hyp(x,y)||.01;if(d<1.4){const s=(1.4-d)*(d<.95?.5:.09)/d;p.x-=x*s;p.y-=y*s;q.x+=x*s;q.y+=y*s}}
  all.forEach((q,i)=>{const F=q.face;if(q.spin)q.face+=(1-q.spin/.36)*Math.PI*2;pose(q,.3);q.face=F;gear(q);
    const s=bangs[i],w=q.st==='wind'&&q.team===1&&q.tg?.me,h=q.st==='held'&&!q.team,o=q.st==='out',z=q.st==='stun'&&q.t0>.8;s.visible=o||z||!auto&&!b.end&&(w||h);if(s.visible){s.material=o||z?M.dizzy[(X.time()*7+i|0)%3]:w?M.bang:M.sos;s.position.set(q.x,o?1.35:z?2.7:3.6,-q.y);if(o||z)s.scale.set(1.5,.95,1);else s.scale.setScalar(w?1.5:1.35)}
    if(i<b.G.length){const[bg,fg]=bars[i],v=Math.min(1,b.men[q.team][q.k]/(S?.cap||CFG.hpEach)),on=!auto&&q.st!=='out';bg.visible=on;fg.visible=on&&v>0;if(on){const W=q.me?1.5:.95,H=q.me?.27:.15,y=(q.st==='down'?1.5:2.95)+q.z;bg.position.set(q.x,y,-q.y);bg.scale.set(W+.12,H+.12,1);fg.position.copy(bg.position);fg.center.set(W/2/(W*v),.5);fg.scale.set(W*v,H,1)}}});
  if(auto){cw.w=innerWidth<innerHeight?11:20;cw.x=0;cw.y=AC[1]+(innerWidth<innerHeight?1:0)}
  else{mark.visible=arrow.visible=m.st!=='out';mark.position.set(m.x,.05,-m.y);arrow.position.set(m.x,3.6+Math.sin(X.time()*6)*.12,-m.y);focus(cl(mix(AC[0],m.x,.7),-5,5),mix(AC[1],m.y,.55),innerWidth<innerHeight?10:17,0);
    const r=rescue(),p=$('fpush'),it=!r&&m.it;p.classList.toggle('j',!!r);p.classList.toggle('it',!!it);txt(p.firstElementChild,r?'拉開':it?ITEM[it].use:'揮拳');txt(p.lastElementChild,it?'剩 '+m.use+' 次':r?'救隊友':'攻擊');$('fblk').style.setProperty('--s',Math.round(m.sta*100)+'%');$('fblk').classList.toggle('on',m.st==='block');txt($('fclk'),b.t<goT?'準備！':b.end?'':b.T%1?Math.max(0,b.T+goT-b.t).toFixed(1):String(Math.max(1,Math.ceil(b.T+goT-b.t))))}}
function bound(q){const x=q.x-AC[0],y=q.y-AC[1],r=hyp(x,y);if(r>AR){q.x=AC[0]+x/r*AR;q.y=AC[1]+y/r*AR}}

/* ==================== 結算與畫面更新 ==================== */
let hs='';function hud(){if(!S)return;const g=S.key==='g',h=S.hp.map(v=>Math.ceil(v)),bar=(n,v,c)=>`<div class="hp"><span>${n}</span><u><i style="width:${Math.min(100,v/MAX*CFG.hpEach/(S.cap||CFG.hpEach)*100)}%;background:${c}"></i></u><em>${v}</em></div>`,
  s=bar(tn[0],h[0],'#1d62d8')+bar(tn[1],h[1],'#f0432f')+`<div id="dln"><span>${g?Math.min(9,S.ii+1)+' 局':S.key==='guest'?'清空板凳！血多的贏':`${Math.min(TOTAL(),S.n+1)} / ${TOTAL()}`}${S.key==='guest'?'':`　${S.pts} 分`}</span><span>怒氣 ${Math.round(S.rage)}</span>${g?`<span>警告${[0,1].map(i=>`<s class="${i<S.warn?'on':''}"></s>`).join('')}</span>`:''}</div>`;if(s!==hs){hs=s;const e=$('dhp');if(e.children.length!==3||!!e.querySelector('s')!==g)e.innerHTML=s;else{const t=document.createElement('div');t.innerHTML=s;[0,1].forEach(i=>{e.children[i].querySelector('i').style.width=h[i]/MAX*100+'%';e.children[i].querySelector('em').textContent=h[i]});e.children[2].innerHTML=t.children[2].innerHTML}}}
function over(){const g=S.key==='g',s=CFG.score,win=g&&!S.ej&&S.hp[0]>0&&S.hp[0]>S.hp[1],tie=g&&!S.ej&&S.hp[0]===S.hp[1],left=g?Math.max(0,TOTAL()-S.n):0,ex=win?s.win+left*s.early:0,n=Math.max(1,S.n),avg=S.pts/n,tot=Math.max(0,S.pts+ex);
  let gr=avg>=85?'S':avg>=70?'A':avg>=50?'B':'C';if(g&&!win&&gr<'B'||g&&!win&&gr==='S')gr='B';if(S.ej)gr='C';
  const b=store.get('best',{}),k=g?'gd9':'p_d_'+S.key,rec=!b[k]||tot>b[k].p;if(rec){b[k]={p:tot,g:gr};store.set('best',b)}if(g)X.record('DUG',tot,gr);
  const only=S.key==='talk'||S.key==='fight',m=only?100:50,bars=(t,v,m)=>`<div class="pt"><span>${t}</span><u><i style="width:${Math.round(cl(v/n/m)*100)}%"></i></u><em>${Math.round(v/n)} / ${m}</em></div>`,h=S.hp.map(v=>Math.ceil(v));
  const hd=!g?PRAC[S.key].n.replace('練習','')+'練習結束':S.ej?'兩次警告，驅逐出場':(win?'打贏了，':tie?'平手，':'打輸了，')+h[0]+'：'+h[1];
  clear();toast('');M0='menu';phase='';X.enter('over');$('over').innerHTML=`<h2>${hd}</h2><div class="panel box"><div class="score"><div><p>總分</p><strong>${tot}</strong><p>${ex?`含贏球加分 ${ex}。`:''}平均每個事件 ${Math.round(avg)} 分。${rec?'新紀錄！':'最高 '+b[k].p}</p></div><div class="gr">${gr}</div></div>
  ${only?'':bars('判斷',S.jud,50)}${bars('表現',S.perf,m)}<p><b>判對 ${S.st.right}　神回覆 ${S.st.best}　打中 ${S.st.ko}　擊暈 ${S.st.out}　閃過 ${S.st.dodge}　格擋 ${S.st.par}　救隊友 ${S.st.res}</b></p>
  ${S.low.v<75?`<p>最可惜的是「${S.low.n}」（${S.low.v} 分）：${S.low.why}。</p>`:'<p>每個事件都處理得很好。</p>'}${g&&!win&&!S.ej?'<p>要打贏才能拿 S 或 A。</p>':''}<button class="big" id="again">再來一次</button><button class="big alt" data-home>回主選單</button></div>`;
  const key=S.key;$('again').onclick=()=>begin(key);show('over');cheer(win?1:.3);sim(16,0);view='top';snapC=1}
function skip(){if(phase==='card'&&ph>.4)S.ct=0;else if(phase==='result'&&ph>.8)ph=99}
// 某一格出錯時不讓遊戲停住：主選單重排背景，比賽中連續出錯就跳到下一個事件
let bad=0;function step(){try{tick();bad=0}catch(e){console.error(e);if(M0==='menu')sim(16,0);else if(++bad>20){bad=0;toast('');S.n++;(S.key==='g'?nextG:nextP)()}}follow()}
function tick(){stepFx();
  if(M0==='menu')return B&&stepF(1);ph+=DT;
  if(phase==='card'){S.ct-=DT;txt($('dcn'),`點畫面開始（${Math.max(1,Math.ceil(S.ct))}）`);if(S.ct<=0)S.cgo()}
  else if(phase==='event')stepEvent();else if(phase==='breath')stepB();else if(phase==='banter')stepT();else if(phase==='fight')stepF(0);
  else if(phase==='result'&&ph>4.2){toast('');(S.key==='g'?nextG:nextP)()}}
function draw(){if(M0==='play'&&phase==='event')vis('dcap',!(innerHeight<(innerWidth<innerHeight?740:560)&&E.c.say?.[1]));sun.target.position.set(0,.8,-13);sun.position.set(-9,17,-18);camera();
  const c=M0==='play'&&phase==='event'?E.c.say:null;bubble(0,c?.[0],c?.[1]||'');bubble(1,pool[1][0],M0==='play'&&phase==='banter'?(E.pick&&E.pick.t>1?(E.pick.i===1?'可…可惡！':E.pick.i===2?'喔，是喔':'哈哈哈哈哈！'):E.l[0]):'');ren.render(S3,cam)}
$('dch').onclick=e=>{const b=e.target.closest('button');if(b)choose(b.dataset.c)};$('dop').onclick=e=>{const b=e.target.closest('button');if(b)reply(+b.dataset.i)};
$('dbr').onpointerdown=e=>{e.preventDefault();X.snd();tapB()};$('fpush').onpointerdown=e=>{e.preventDefault();X.snd();push()};const fb=$('fblk');fb.onpointerdown=e=>{e.preventDefault();X.snd();try{fb.setPointerCapture(e.pointerId)}catch{}block(1)};fb.onpointerup=fb.onpointercancel=fb.onlostpointercapture=()=>block(0);addEventListener('blur',()=>block(0));addEventListener('keyup',e=>{if(/^Key[FL]$/.test(e.code))block(0)});
$('fdod').onpointerdown=e=>{e.preventDefault();dodge()};
return{CFG,EV,LINES,PRAC,props,shots,step,draw,begin,choose,reply,tapB,push,dodge,block,skip,
  guest,bench,heard,hero,kit:{PR,pool,frame,guy,pose,burst,stepFx,root,tool:(k,par)=>copy(k,par)},
  on(v){root.visible=v;if(!v){M0='menu';S=null;phase='';guestCb=null;[MATES,FOES]=OWN;tn=TN;clear()}},
  menu(){M0='menu';S=null;phase='';clear();sim(16,0);view='top';snapC=1},
  show(v){el.hidden=!v;if(!v)block(0)},
  // 碰畫面：先處理跳過，回傳搖桿能不能用
  tap(){skip();return phase==='fight'},
  key(e){const n=+(/^Digit([1-3])$/.exec(e.code)||[])[1];if(phase==='event'&&n)choose(['hold','talk','rush'][n-1]);else if(phase==='banter'&&n)reply(n-1);else if(phase==='fight'){if(e.code==='Space'||e.code==='KeyJ')push();if(/^Shift|^KeyK$/.test(e.code))dodge();if(/^Key[FL]$/.test(e.code))block(1)}else if(e.code==='Space')phase==='breath'?tapB():skip();if(e.code==='Space')e.preventDefault()},
  get s(){return{M0,S,phase,E,B,ph}}};
};
