/* 打擊區大追擊（打者）和本壘板大追擊（捕手）。index.html 建好場景後呼叫 makeDuel(共用工具)。
   角色和打架來自 dugout.js 的 kit 與 guest。座標和場地相同：本壘 (0,0)，+y 往中外野，+x 往右外野，z 是高度。 */
window.makeDuel=function(X){
const{T,V,cam,ren,S3,flat,bake,sweep,sph,at,rnd,pick,cl,mix,hyp,DT,store,opt,$,toast,cheer,sfx,noise,show,sun,dome,DG,fly,BASE,HOMEP,POS,person,put,rpos}=X,{guy,pose,burst,stepFx,root,frame}=DG.kit;

/* ==================== 可以調整的數值 ==================== */
const CFG={
  innings:9,extra:11,bench:3,          // 局數、延長上限、板凳人數（先發固定 9 人，板凳用完就不能再衝、不能再砸人）
  turns:[2,2,2,3],                     // 每局輪到你幾次，其他打席快速帶過
  zone:{w:.3,lo:.55,hi:1.3},           // 好球帶：半寬、下緣、上緣（公尺）
  flight:{easy:1.25,mid:1.02,pro:.84}, // 直球從出手到本壘幾秒
  hint:{easy:.3,mid:.52,pro:9},        // 球飛到幾成時提示進壘點，9 是不提示
  bat:{win:{easy:.13,mid:.1,pro:.08},r:{easy:.24,mid:.185,pro:.15},lead:.11,taunts:2,hbpMax:3,hbp:.016},
  rage:{speed:.05,meat:.09,ball:.05,hbp:.024},  // 投手每一格火氣的影響：球速、失投、壞球、觸身球
  // 捕手：arm 傳球球速、run 盜壘秒數（從投手出手算）、back 離壘太遠的跑者幾秒後回壘、first 打者跑到一壘秒數、popR 接高飛球的範圍
  cat:{arm:36,run:{easy:3.75,mid:3.42,pro:3.2},back:{easy:1.35,mid:1.1,pro:.92},first:{easy:4.6,mid:3.8,pro:3.5},popR:{easy:1.6,mid:1.25,pro:1},eject:.35,brawl:.5},
  opp:[0,0,0,0,1,1,1,2,2],             // 打者模式：對手每局得分抽這裡
  ours:[0,0,0,0,0,0,1,1],              // 捕手模式：我們每局得分抽這裡
  grade:{bat:[82,70,55],cat:[90,76,58]}
};
const US=['小藍','優格','鬆餅','布丁','奶昔','果凍','莓果','麻糬','湯圓','可可','抹茶','芋頭'],THEM=['大茄','阿醬','薯條','披薩','起司','羅勒','酸豆','洋蔥','辣椒','培根','蘑菇','橄欖'];
// 球種：t 飛行時間倍數、b 變化量（x 往畫面右邊、z 往上）、a 拋物線
const PT={fast:{n:'直球',t:1,b:[0,.05],a:.04},slider:{n:'滑球',t:1.13,b:[.42,-.14],a:.08},change:{n:'變速球',t:1.34,b:[-.12,-.3],a:.16},curve:{n:'曲球',t:1.42,b:[.16,-.62],a:.3}};
const ARMS=[{n:'大茄',s:'火球型，脾氣很大',v:1.12,c:.6,w:{fast:6,slider:2,change:1},t:.9},{n:'阿醬',s:'愛投曲球',v:.97,c:.64,w:{fast:3,curve:5,change:1},t:.5},{n:'薯條',s:'滑球刁鑽，很冷靜',v:1.02,c:.74,w:{fast:3,slider:5,change:1},t:.2},{n:'披薩',s:'快慢差很多',v:1,c:.66,w:{fast:4,change:5,curve:1},t:.55},{n:'羅勒',s:'什麼都投，沒耐心',v:1.05,c:.6,w:{fast:3,slider:2,change:2,curve:2},t:.75}];
const WILD={n:'酸豆',s:'臨時上場，控球很差',v:1.04,c:.42,w:{fast:5,slider:1,change:1},t:.6};
const OURS=[{n:'芋頭',v:1.03,c:.055},{n:'可可',v:.97,c:.04},{n:'麻糬',v:1.1,c:.075}];
// 對手打者：p 力量、c 碰球、e 選球、r 腳程、t 脾氣
const HIT=[{n:'大茄',s:'大砲，愛揮大棒',p:.2,c:-.08,e:.2,r:0,t:.9},{n:'阿醬',s:'選球很好',p:0,c:.04,e:.9,r:.2,t:.3},{n:'薯條',s:'飛毛腿，愛盜壘',p:-.12,c:.08,e:.4,r:1,t:.4},{n:'披薩',s:'什麼球都想打',p:.05,c:.05,e:0,r:.3,t:.6},{n:'起司',s:'專打紅中球',p:.12,c:0,e:.5,r:.2,t:.5},{n:'羅勒',s:'巧打型',p:-.08,c:.13,e:.6,r:.6,t:.3},{n:'洋蔥',s:'火氣很大',p:.12,c:-.04,e:.2,r:.3,t:1},{n:'辣椒',s:'腳程快',p:-.05,c:.03,e:.4,r:.9,t:.8},{n:'培根',s:'力氣大，怕變化球',p:.16,c:-.1,e:.2,r:.1,t:.5}];
const TAUNT=['就這點球速？','投過來啊！','我阿嬤都打得到！','你手在抖喔？','往中間投，敢不敢！','我先打個哈欠～'],MAD=['你說什麼！','等著瞧！','你完蛋了！','看我三振你！'],CALM=['…（不理你）','嗯嗯，打得到再說','（打哈欠）'];
// 嗆聲：[帥氣的一句, 反而被笑的一句]
const SMACK={
 hr:[['球我幫你寄回家了，不用謝','我自己也嚇一跳'],['記得去外面撿球喔','我眼睛是閉著的'],['這球的機票錢算你的','風好像有點大'],['看清楚，這叫全壘打','我可以再摸一次本壘嗎']],
 hit:[['謝謝你的紅中球！','我本來想打另一邊'],['再投一顆一樣的好不好？','我手好麻'],['你的球我看得一清二楚','運氣啦，運氣'],['這球我收下了','剛剛那球是什麼球？']],
 out:[['下次就飛出去了，等著','太陽太大了啦'],['先讓你高興一下','我鞋帶掉了'],['你的隊友救了你','這支球棒是借來的'],['我已經看穿你了','可以重來嗎']],
 k:[['好球留著，下一次還你','我以為你還沒投'],['你最好祈禱別再遇到我','我剛剛在想晚餐'],['我只是在幫你暖身','球有經過嗎？']]};

/* ==================== 介面 ==================== */
const css=document.createElement('style');css.textContent=`
#duel{position:fixed;inset:0;pointer-events:none}#duel button{pointer-events:auto;touch-action:none}
#lsb{position:absolute;left:10px;top:calc(8px + var(--st));width:min(330px,calc(100% - 122px));padding:5px 10px;font-weight:700;font-size:15px;line-height:1.35;font-variant-numeric:tabular-nums;display:grid;grid-template-columns:1fr 52px;column-gap:6px;align-items:center}#lsb b{font-size:19px;font-weight:900}#lsb svg{width:52px;height:48px;grid-row:1/3;grid-column:2}
#lcn{font-size:13px;white-space:nowrap}#lcn i{display:inline-block;width:11px;height:11px;border-radius:50%;background:#cfd8dc;margin-right:2px;vertical-align:-1px}#lcn i.b{background:#2fae5b}#lcn i.s{background:#f0a500}#lcn i.o{background:var(--red)}#lcn span{margin-right:7px}
#lop{position:absolute;left:10px;top:calc(82px + var(--st));max-width:calc(100% - 20px);padding:2px 11px;font-size:13px;font-weight:700;line-height:1.5}#lop b{font-weight:900;font-size:15px}#lop i{display:inline-block;width:13px;height:9px;border:2px solid var(--ink);border-radius:3px;margin-left:2px;background:#fff}#lop i.on{background:var(--red)}
.lb{position:absolute;border:4px solid var(--ink);font-weight:900;box-shadow:0 5px 0 var(--ink)}.lb:active{transform:translateY(4px);box-shadow:none}
#lgo{right:max(16px,env(safe-area-inset-right,0px));bottom:calc(28px + var(--sb));width:120px;height:120px;border-radius:50%;background:var(--red);color:#fff;font-size:28px}#lgo.y{background:var(--sun);color:var(--ink)}
#lta{left:max(16px,env(safe-area-inset-left,0px));bottom:calc(34px + var(--sb));min-width:104px;height:62px;border-radius:20px;background:var(--sun);font-size:22px;padding:0 14px}#lta:disabled{opacity:.45}
#lth{position:absolute;right:max(12px,env(safe-area-inset-right,0px));bottom:calc(24px + var(--sb));display:flex;gap:10px}#lth button{position:static;width:112px;height:112px;border-radius:50%;background:var(--sun);font-size:24px}
#lpad{position:absolute;right:max(10px,env(safe-area-inset-right,0px));bottom:calc(16px + var(--sb));width:236px;height:236px}#lpad button{width:82px;height:82px;border-radius:50%;background:#fff;font-size:21px}#lpad [data-n="2"]{left:77px;top:0}#lpad [data-n="3"]{left:0;top:77px}#lpad [data-n="1"]{right:0;top:77px}#lpad [data-n="0"]{left:77px;bottom:0;background:#bfe6fb;font-size:18px}#lpad button.y{background:var(--sun)}#lpad button:disabled{opacity:.35}
#lch{position:absolute;left:12px;right:12px;margin:auto;width:min(480px,calc(100% - 24px));bottom:calc(20px + var(--sb));display:grid;gap:9px}#lch p{justify-self:center;background:var(--ink);color:#fff;border-radius:9px;padding:2px 12px;font-weight:700;font-size:16px;text-align:center}#lch u{height:12px;border:3px solid var(--ink);border-radius:8px;background:var(--paper);overflow:hidden;display:block}#lch u i{display:block;height:100%;background:var(--red)}#lch button{position:static;min-height:58px;border-radius:17px;background:var(--paper);font-size:19px;padding:6px 12px;line-height:1.25}#lch button small{display:block;font-size:13px;font-weight:700}#lch button.r{background:var(--deep);color:#fff}#lch button.c{background:#bfe6fb}#lch button.q{min-height:46px;font-size:16px;background:#dfeaf0}
#lbar{position:absolute;left:12px;right:12px;margin:auto;bottom:calc(152px + var(--sb));max-width:420px;height:36px;border:4px solid var(--ink);border-radius:18px;background:var(--paper);overflow:hidden}#lbar b{position:absolute;top:0;bottom:0;left:37%;width:26%;background:var(--sun);text-align:center;font-size:15px;line-height:28px}#lbar i{position:absolute;top:0;bottom:0;width:8px;margin-left:-4px;background:var(--red)}
#lhit{position:absolute;inset:0;background:radial-gradient(#ff5a4500 30%,#ff3a25cc);opacity:0}
#ltip{position:absolute;left:12px;right:12px;margin:auto;width:fit-content;max-width:calc(100% - 24px);bottom:calc(166px + var(--sb));background:var(--ink);color:#fff;border-radius:9px;padding:2px 12px;font-weight:700;font-size:15px;text-align:center}
#lsay{position:absolute;left:0;top:0;max-width:min(260px,70vw);width:max-content;padding:6px 14px;background:#fff;border:3px solid var(--ink);border-radius:18px;font-weight:900;font-size:18px;line-height:1.3;text-align:center}#lme{position:absolute;left:12px;right:12px;margin:auto;width:fit-content;max-width:calc(100% - 24px);bottom:calc(206px + var(--sb));padding:6px 16px;background:#dff3ff;border:3px solid var(--ink);border-radius:18px;font-weight:900;font-size:19px;text-align:center}
#duel:not([hidden])~#toast{top:calc(118px + var(--st))}#duel:not([hidden])~#toast b{font-size:clamp(32px,10vw,54px)}
@media(orientation:landscape) and (max-height:560px){#lgo{width:104px;height:104px;font-size:25px}#ltip{bottom:auto;top:calc(118px + var(--st));left:10px;margin:0}#lme{bottom:calc(48px + var(--sb))}#lch{bottom:calc(10px + var(--sb));width:min(640px,calc(100% - 24px))}#lch.w3{grid-template-columns:1fr 1fr}#lch.w3 p,#lch.w3 u,#lch.w3 .q{grid-column:1/-1}#lch button{min-height:48px}#duel:not([hidden])~#toast{top:calc(8px + var(--st));left:350px;right:122px}#duel:not([hidden])~#toast b{font-size:30px}}
`;document.head.append(css);
const el=document.createElement('div');el.id='duel';el.hidden=true;el.innerHTML=`<div id="lhit"></div><div id="lsb" class="box"><div id="lsc"></div><svg viewBox="0 0 58 54"></svg><div id="lcn"></div></div><div id="lop" class="box"></div><div id="lsay" hidden></div><div id="lme" hidden></div><div id="ltip" hidden></div><div id="lbar" hidden><b>準</b><i></i></div>
<div id="lth" hidden></div><div id="lpad" hidden><button class="lb" data-n="2">二壘</button><button class="lb" data-n="3">三壘</button><button class="lb" data-n="1">一壘</button><button class="lb" data-n="0">不傳</button></div><button class="lb" id="lta" hidden>挑釁</button><button class="lb" id="lgo" hidden>揮棒</button><div id="lch" hidden></div>`;$('hud').before(el);
const vis=(id,v)=>{if($(id).hidden===!!v)$(id).hidden=!v},txt=(e,s)=>{if(e.textContent!==s)e.textContent=s};

/* ==================== 角色和場上物件 ==================== */
const own=new T.Group();own.visible=false;S3.add(own);
const arm=[guy(1,0),guy(0,0)],hitter=guy(1,1),mask=guy(0,2);// 對方投手、我方投手、對方打者、你（捕手，從上方看時）
arm.forEach(q=>q.G.scale.setScalar(1.55));hitter.G.scale.setScalar(1);mask.G.scale.setScalar(1.05);
const stick=new T.Group();hitter.AR.add(stick);stick.position.set(.06,-.47,.04);{const m=DG.kit.tool('bat',stick);m.position.y=.55;m.scale.setScalar(1.15);m.visible=true}
{const m=DG.kit.tool('mask',mask.B);m.position.set(0,1,.3);m.visible=true}
const clone=(p,n)=>{const a=[p];for(let i=1;i<n;i++){const G=p.G.clone(true);S3.add(G);a.push({G,legs:[G.children[0],G.children[1]]})}return a};
// 進場時才建立，沒玩這兩個模式的人不用多花時間
let teams=null;const crew=()=>teams??=[{F:clone(person('#f0432f','#f6e7d2','#b32614',1),8),R:clone(person('#ffffff','#fffdf2','#1d62d8'),4)},{F:clone(person('#ffffff','#fffdf2','#1d62d8',1),8),R:clone(person('#f0432f','#f6e7d2','#b32614'),4)}];
const FP=[...HOMEP.map(p=>[...p]),...['LF','CF','RF'].map(k=>[POS[k].r*Math.sin(POS[k].a*Math.PI/180),POS[k].r*Math.cos(POS[k].a*Math.PI/180)])];
const top=(g,c,o=1,r=20)=>{const m=new T.Mesh(g,flat({color:c,transparent:true,opacity:o,depthTest:false,depthWrite:false,side:T.DoubleSide}));m.renderOrder=r;own.add(m);return m};
const ZN=CFG.zone,zone=new T.Group();own.add(zone);{const h=ZN.hi-ZN.lo,c=(ZN.hi+ZN.lo)/2,ln=(x,y,w,t,o)=>{const m=top(new T.PlaneGeometry(w,t),'#ffffff',o,18);zone.add(m);m.position.set(x,y,0)};for(const s of[-1,1]){ln(s*ZN.w,c,.018,h+.018,.95);ln(0,c+s*h/2,ZN.w*2,.018,.95);ln(s*ZN.w/3,c,.007,h,.45);ln(0,c+s*h/6,ZN.w*2,.007,.45)}}
const pci=top(new T.RingGeometry(.86,1,40),'#17324a',1,22),pci2=top(new T.RingGeometry(.9,.97,40),'#ffd23e',1,23),pcd=top(new T.CircleGeometry(.09,16),'#ffd23e',1,23),hint=top(new T.RingGeometry(.88,1,40),'#ff5a45',1,21),spot=top(new T.CircleGeometry(.05,20),'#ff5a45',.95,24);
const ball=X.ball.clone(true),trl=new T.Mesh(X.trl.geometry,flat({color:'#ffffff',transparent:true,opacity:.5,depthWrite:false})),shd=new T.Mesh(new T.CircleGeometry(1,20),flat({color:'#1d5a2a',transparent:true,opacity:.5,depthWrite:false}));shd.rotation.x=-Math.PI/2;own.add(ball,trl,shd);
const mitt=X.mitt.clone(true),hand=X.hand.clone(true);own.add(mitt,hand);
// 我們是藍莓隊，手套袖子從紅色換成藍色
{const red=new T.Color('#ff5a45'),blu=new T.Color('#1d62d8');for(const q of[mitt,hand])q.traverse(m=>{const a=m.geometry?.attributes.color;if(!a)return;m.geometry=m.geometry.clone();const c=m.geometry.attributes.color;for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-red.r)+Math.abs(c.getY(i)-red.g)+Math.abs(c.getZ(i)-red.b)<.02)c.setXYZ(i,blu.r,blu.g,blu.b)})}
const ringG=new T.Mesh(new T.RingGeometry(.86,1,40),flat({color:'#ffd23e',transparent:true,depthWrite:false}));ringG.rotation.x=-Math.PI/2;own.add(ringG);
/* 第一人稱的球棒和雙手 */
const club=new T.Group();bake([[sweep([[0,-.1,0],[0,.3,0],[0,.55,0],[0,.92,0]],[.022,.052],.05,{m:12,n:22}),'#e8b266'],[at(sph(.034).scale(1,.5,1),0,-.1,0),'#c98a3c'],[at(sph(.055).scale(1.05,.85,1.1),0,-.02,0),'#ffffff'],[at(sph(.055).scale(1.05,.85,1.1),0,.075,0),'#ffffff'],[sweep([[.01,-.03,.04],[.1,-.16,.2],[.2,-.36,.42]],[.045,.07],.05),'#1d62d8'],[sweep([[-.01,.06,.04],[-.06,-.1,.22],[-.04,-.32,.46]],[.045,.07],.05),'#1d62d8']],.007,club);own.add(club);

/* ==================== 狀態 ==================== */
let on=false,M='menu',S=null,phase='',ph=0,A=null,P=null,H=null,W=null,brawl=null,flash=0,shake=0,quiet=0;
const bat=()=>opt.side==='bat',dif=()=>opt.dif,cur={x:0,z:.92},keys=()=>X.stick(),swing={t:9,x:0,z:0};
let armQ=arm[0],eT=0;
const clear=()=>{for(const i of['comp','lgo','lta','lth','lpad','lch','lbar','ltip','lsay','lme'])vis(i,0)};
const go=p=>{phase=p;ph=0};
const shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const base=()=>({n:0,pts:0,sum:[0,0,0],low:{v:999},outs:0,bases:[0,0,0],us:0,opp:0,inn:1,news:[],st:{},hbp:0,line:US.slice(0,9),bench:US.slice(9),ord:0,rage:0,used:[]});
const inc=(k,n=1)=>{S.st[k]=(S.st[k]||0)+n};
const PRAC={bat:{mix:{n:'混合練習',d:'各種球隨機出現，共 10 球'},fast:{n:'直球',d:'最快，抓準時機'},slider:{n:'滑球',d:'快到本壘時往右邊彎'},curve:{n:'曲球',d:'先高後低，掉很多'},change:{n:'變速球',d:'看起來像直球，慢很多'},eye:{n:'選球',d:'好壞球各半，壞球別揮'},angry:{n:'暴躁投手',d:'火氣全滿，失投和觸身球都多'}},
 cat:{mix:{n:'混合練習',d:'各種狀況隨機出現，共 10 次'},steal:{n:'抓盜壘',d:'一有人起跑就傳過去'},pick:{n:'牽制跑者',d:'跑者離壘太遠，傳回去抓他'},bunt:{n:'短打和軟弱滾地球',d:'衝出去撿，選壘包傳'},pop:{n:'本壘高飛球',d:'追界外高飛球'},home:{n:'本壘觸殺',d:'接回傳球，觸殺跑者'},force:{n:'本壘雙殺',d:'滿壘，踩本壘再傳一壘'},dirt:{n:'擋地瓜球',d:'球快落地時按「擋球」'}}};
const total=()=>S.key==='mix'||bat()?10:6,game=()=>S.key==='g';

/* ==================== 流程 ==================== */
function begin(key){crew();M='play';S={key,...base()};A=P=H=W=null;X.enter('play');show('');toast('');clear();hideAll();eT=0;
  if(game()){S.arms=shuf(ARMS).slice(0,3);S.hits=shuf(HIT);S.cat=0;S.spare=US.slice(3,3+CFG.bench);inning()}
  else{S.arm=pick(ARMS);S.hits=shuf(HIT);card(PRAC[opt.side][key].n+'練習',[PRAC[opt.side][key].d+'。',bat()?(key==='eye'?'壞球不揮也能拿分。':'紅圈是進壘點，圈圈縮到最小時揮棒。'):'每次 100 分，共 '+total()+' 次。'],4,nextP)}}
function card(h,l,t,f){go('card');clear();S.ct=t;S.cgo=f;$('sit').replaceChildren();for(const[k,s]of[['h2',h],...l.map(x=>['p',x])]){const n=document.createElement(k);n.textContent=s;$('sit').append(n)}const q=document.createElement('p');q.id='sitN';$('sit').append(q);$('sit').hidden=false;hud()}
function skip(){if(phase==='card'&&ph>.4)S.ct=0;else if(phase==='res'&&ph>.7)ph=99}
const setArm=()=>{armQ=arm[bat()?0:1];armQ.x=0;armQ.y=18.4;armQ.cur=[0,.18,0,.18,0,0,0,0,0,0]};
/* 一局：打者模式我們打下半局，捕手模式我們守上半局 */
function inning(){S.outs=0;S.bases=[0,0,0];S.turn=0;S.max=pick(CFG.turns);if(bat()){const g=pick(CFG.opp);S.opp+=g;S.news.push(g?'對手先攻下 '+g+' 分':'對手沒有得分');if(S.inn>=CFG.innings&&S.us>S.opp){return over()}
    const a=S.fixArm||S.arms[Math.min(2,(S.inn-1)/3|0)];if(S.arm!==a){S.arm=a;S.rage=0;S.newArm=1}}
  else S.arm=OURS[Math.min(2,(S.inn-1)/3|0)];
  others(pick([0,1,1,2]),1);nextPA()}
const side=()=>bat()?'us':'opp',nm=()=>bat()?S.line[S.ord%9]:S.hits[S.ord%9].n;
function force(){const B=S.bases;if(B[0]&&B[1]&&B[2])S[side()]++;else if(B[0]&&B[1])B[2]=1;else if(B[0])B[1]=1;B[0]=1}
// 不是你的打席快速帶過
function others(k,keep){let runs=0;const s=side(),a=S[s];while(k-->0&&S.outs<(keep?2:3)){const q=Math.random(),n=nm(),B=S.bases;S.ord++;let w;
    if(q<.7){S.outs++;w=pick(['三振','滾地球出局','飛球出局'])}else if(q<.8){force();w='保送'}else if(q<.94){S[s]+=B[2]+(B[1]&&Math.random()<.5?(B[1]=0,1):0);S.bases=[1,B[0],B[1]];w='一壘安打'}else if(q<.98){S[s]+=B[2]+B[1];S.bases=[0,1,B[0]];w='二壘安打'}else{S[s]+=1+B[0]+B[1]+B[2];S.bases=[0,0,0];w='全壘打'}
    if(w!=='三振'||S.news.length<2)S.news.push(n+w)}
  return S[s]-a}
const basesT=B=>B[0]&&B[1]&&B[2]?'滿壘':B.some(x=>x)?B.map((x,i)=>x?'一二三'[i]:'').filter(Boolean).join('、')+'壘有人':'壘上無人';
// 捕手要有人在壘上才好玩：快速帶過前面的打席，帶到有跑者的情況
function seed(){const o=JSON.stringify([S.outs,S.bases,S.opp,S.ord,S.news]);for(let i=0;i<40;i++){others(pick([1,1,2,2,3]),1);if(S.bases.some(x=>x))return;[S.outs,S.bases,S.opp,S.ord,S.news]=JSON.parse(o)}}
/* 賽季：一次只打一個打席（或接一個打者），d 帶進比賽狀況和兩隊的人，打完呼叫 cb(S,A) */
function sea(d,cb){crew();M='play';S={key:'g',...base(),...d,sea:cb};A=P=H=W=null;X.enter('play');show('');toast('');clear();hideAll();eT=0;newPA();paCard()}
const foes=()=>S.them||THEM;
function nextPA(){S.turn++;if(!bat()&&!S.bases.some(x=>x)&&Math.random()<.85)seed();newPA();paCard()}
function paCard(){const d=S.us-S.opp,t=bat()?`輪到${A.who}打擊，對上投手${S.arm.n}（${S.arm.s}）。`:`對手${A.who}上場（${A.h.s}）。`;
  card(['無人','一','兩'][S.outs]+'出局，'+basesT(S.bases),[S.inn+' 局'+(bat()?'下':'上')+(S.news.length?'，'+S.news.slice(-3).join('、'):''),(d>0?'領先 '+d+' 分。':d<0?'落後 '+-d+' 分。':'目前平手。')+t],S.n?3.2:6,bat()?ready:catTurn);S.news=[];S.newArm=0}
function newPA(){setArm();A={who:nm(),h:S.hits[S.ord%9],b:0,s:0,dec:[],q:0,ta:0,vs:[],hd:[],opp0:S.opp,add:0,notes:[],np:0,last:''};cur.x=0;cur.z=.92}
function endPA(){if(!A.nob)S.ord++;if(S.sea)return S.sea(S,A);if(!game())return nextP();
  if(bat()&&S.inn>=CFG.innings&&S.us>S.opp){S.walk=1;return over()}
  if(S.outs<3){if(S.turn<S.max){others(pick([0,0,1]),0);if(bat()&&S.inn>=CFG.innings&&S.us>S.opp){S.walk=1;return over()}if(S.outs<3)return nextPA()}
    while(S.outs<3){others(1,0);if(bat()&&S.inn>=CFG.innings&&S.us>S.opp){S.walk=1;return over()}}}
  if(!bat()){// 換我們打
    if(S.inn>=CFG.innings&&S.us>S.opp)return over();const g=pick(CFG.ours);S.us+=g;S.news=[...S.news.slice(-1),g?'隊友攻下 '+g+' 分':'隊友沒有得分'];if(S.inn>=CFG.innings&&S.us>S.opp){S.walk=1;return over()}}
  if(S.inn>=CFG.innings&&S.us!==S.opp||S.inn>=CFG.extra)return over();S.inn++;inning()}
function nextP(){if(S.n>=total())return over();S.outs=0;S.bases=[0,0,0];S.ord=S.n;
  let k=S.key;if(k==='mix'){if(!S.deck?.length)S.deck=shuf(bat()?['fast','slider','curve','change','fast']:['steal','pick','bunt','pop','home','force','dirt','steal']);k=S.deck.pop()}S.k=k;
  if(bat()){S.rage=k==='angry'?3:0;newPA();return ready()}
  newPA();S.bases=k==='steal'?pick([[1,0,0],[1,0,0],[0,1,0]]):k==='pick'?pick([[1,0,0],[0,1,0]]):k==='bunt'?pick([[0,0,0],[1,0,0],[1,1,0]]):k==='home'?[0,1,0]:k==='force'?[1,1,1]:k==='dirt'?[1,0,0]:[0,0,0];S.outs=k==='force'?1:0;A.k=k==='bunt'?pick(['bunt','drib']):k;if(S.tut){S.bases=k==='steal'?[1,0,0]:[0,0,0];if(k==='bunt')A.k='bunt'}ready()}

/* ==================== 投球 ==================== */
function pathOf(k,px,pz,T0){const b=PT[k].b,a=PT[k].a,x0=-.42,z0=2.3;return{k,px,pz,T:T0,t:0,at(u){const w=Math.pow(Math.max(0,u),2.4);let z=mix(z0,pz-b[1],u)+b[1]*w+a*4*u*(1-u);if(z<.06)z=.06+Math.abs(Math.sin((u-1)*30))*.12*(u>1?1:0);return[mix(x0,px-b[0],u)+b[0]*w,17*(1-u),z]}}}
const wpick=w=>{let s=0;for(const k in w)s+=w[k];s*=Math.random();for(const k in w)if((s-=w[k])<=0)return k;return'fast'};
const inZone=(x,z,m=.04)=>Math.abs(x)<=ZN.w+m&&z>=ZN.lo-m&&z<=ZN.hi+m;
const edge=(x,z)=>Math.max(Math.abs(x)/ZN.w,Math.abs(z-(ZN.lo+ZN.hi)/2)/((ZN.hi-ZN.lo)/2));
function outside(m0=.1,m1=.3){const a=rnd(0,6.28),d=rnd(m0,m1),c=Math.cos(a),s=Math.sin(a),k=1/Math.max(Math.abs(c)/ZN.w,Math.abs(s)/.375);return[cl(c*(k+d),-.68,.68),cl(.925+s*(k+d),.16,1.75)]}
function ready(){go('wait');clear();toast('');A.wait=game()?1.5:1.2;hud();P=null;swing.t=9;
  if(bat()){txt($('lta'),'挑釁');vis('lgo',1);txt($('lgo'),'揮棒');$('lgo').classList.remove('y');if(S.trash&&!A.np&&Math.random()<.45){armQ.mood='smirk';say(pick(S.trash),2.4)}vis('lta',game());$('lta').disabled=A.ta>=CFG.bat.taunts;if(S.n<1&&!A.np){vis('ltip',1);txt($('ltip'),matchMedia('(pointer:fine)').matches?'滑鼠移動瞄準，按一下揮棒':'拖曳畫面瞄準，圈圈縮到最小時揮棒')}}
  else{A.wait=A.vs.length||A.seen?1.2:1.9;A.seen=1;const c=game()&&spare()>0&&!A.end;vis('lta',c);if(c){txt($('lta'),'故意砸他');$('lta').disabled=false}
    if(S.n<2){vis('ltip',1);txt($('ltip'),{steal:'注意跑者，起跑就傳過去',pick:'注意跑者，離壘太遠就傳回去',dirt:'球快落地時按「擋球」'}[A.k]||'準備衝出去處理球')}}}
function throwIt(){go('wind');vis('ltip',0);vis('lta',0);let k,x,z,T0=CFG.flight[dif()],hb=0,dirt=0;const D=CFG.rage,r=S.rage;
  if(bat()){const a=S.arm;k=S.key==='g'||['eye','angry'].includes(S.k)?wpick(a.w):S.k;const q=Math.random(),meat=.07+D.meat*r;let ps=a.c-D.ball*r+(A.b===3?.16:0)-(A.s===2?.1:0);if(S.k==='eye')ps=.5;if(!game()&&S.k!=='eye'&&S.k!=='angry')ps=.85;
    const ph0=game()?CFG.bat.hbp+D.hbp*r:S.k==='angry'?.13:0;
    if(S.hbp<CFG.bat.hbpMax&&(game()?S.n>0||A.np>1:1)&&Math.random()<ph0){hb=1;k='fast';x=rnd(-.12,.12);z=rnd(1.62,1.78)}
    else if(q<meat){x=rnd(-.1,.1);z=rnd(.82,1.05)}else if(Math.random()<ps){x=rnd(-.27,.27);z=rnd(.6,1.25)}else[x,z]=outside(...(A.s===2?[.07,.2]:[.1,.32]));if(S.tut){hb=0;k='fast';[x,z]=S.tut}
    T0*=PT[k].t/a.v/(1+D.speed*r)}
  else{const a=S.arm;k=pick(['fast','fast','slider','change','curve']);x=rnd(-.3,.3);z=rnd(.6,1.2);if(A.hb){hb=1;k='fast';x=-.8;z=rnd(1.1,1.6);A.hb=0}else if(A.k==='dirt'){dirt=1;x=rnd(-.5,.5);z=.05}else if(RUNK(A.k))k='fast';
    T0*=PT[k].t/a.v}
  P=pathOf(k,x,z,T0);P.hb=hb;P.dirt=dirt;P.zone=!dirt&&!hb&&inZone(x,z);P.km=Math.round(148/Math.pow(PT[k].t,.75)*(bat()?S.arm.v:S.arm.v)*(1+.02*r)+rnd(-2,2));
  if(!bat()){P.ai={sw:hb||dirt||RUNK(A.k)?0:3};P.blk=0;if(dirt){vis('lgo',1);txt($('lgo'),'擋球');$('lgo').classList.remove('y')}}}
function taunt(){if(phase==='wait'&&!bat()&&A&&game()&&spare()>0&&!A.hb&&!A.end){A.hb=1;$('lta').disabled=true;vis('ltip',1);txt($('ltip'),'砸到人可能被驅逐，也可能打起來');return}if(phase!=='wait'||!bat()||A.ta>=CFG.bat.taunts||A.wait-ph<.15)return;A.ta++;inc('ta');$('lta').disabled=true;A.wait=ph+1.7;me(pick(TAUNT));const mad=Math.random()<.35+.6*S.arm.t;setTimeout0(.7,()=>{if(phase!=='wait')return;armQ.mood=mad?'angry':'smirk';say(pick(mad?S.trash||MAD:CALM),2);if(mad){S.rage=Math.min(3,S.rage+1);noise(200,1,.7,.03,.3)}hud()})}
let timers=[];const setTimeout0=(t,f)=>timers.push([t,f]);
function me(s){txt($('lme'),s);vis('lme',1);setTimeout0(1.6,()=>vis('lme',0))}
let sayS='',sayT=0;const say=(s,t=1.5)=>{sayS=s;sayT=t};

/* ==================== 打者 ==================== */
function swingNow(){if(!bat()||swing.t<.5||!['wait','wind','fly'].includes(phase))return;swing.t=0;swing.x=cur.x;swing.z=cur.z;sfx('throw');if(phase==='fly'&&!P.sw)P.sw={t:P.t+CFG.bat.lead,x:cur.x,z:cur.z}}
function cross(){// 球到本壘
  const sw=P.sw;A.np++;if(P.hb&&!sw)return hitByPitch();
  if(sw){const w=CFG.bat.win[dif()],R=CFG.bat.r[dif()],e=sw.t-P.T,r=hyp(sw.x-P.px,(sw.z-P.pz)*1.1)/R;A.dec.push(P.zone?1:0);
    if(P.hb||Math.abs(e)>w||r>1.5)return pitchEnd('miss',Math.abs(e)>w?(e<0?'揮太早':'揮太晚'):r>1.5?'沒瞄準':'');
    const te=e/w,q=cl((1-te*te*.7)*(1-Math.pow(r/1.5,2)*.75));A.q=Math.max(A.q,q);A.te=te;A.r=r;const az=te*52+rnd(-4,4),th=18-(sw.z-P.pz)/R*30+rnd(-5,5);
    sfx('bat');shake=.12+q*.12;burstBall(q);if(Math.abs(az)>44||r>1.4)return foul(te,q);
    return inPlay(fly((20+38*Math.pow(q,1.1))*(S.pw||1),cl(th,-22,72)*Math.PI/180,az*Math.PI/180,th<6?{g:1}:{}),q)}
  A.dec.push(P.zone?0:1);pitchEnd(P.zone?'take':'ball','')}
const burstBall=q=>{const b=P.at(1);burst(b[0],b[1],2,q>.8?9:4,b[2])};
function foul(te,q){const s=te>=0?1:-1;H={foul:1,b:fly(rnd(20,34),rnd(30,62)*Math.PI/180,s*rnd(52,75)*Math.PI/180,{}),t:0};go('foul');clear();if(A.s<2)A.s++;toast('界外球',[(te<-.4?'早了一點':te>.4?'晚了一點':'沒咬中')],1000);A.pr=[1,.35,.1];hud()}
function pitchEnd(k,why){go('call');const K=PT[P.k].n+' '+P.km+' 公里';spot.userData.t=1.2;A.last=k;vis('lta',0);
  if(k==='miss'||k==='take'){A.s++;noise(k==='miss'?1200:500,1,.4,.02,.12);if(A.s>=3&&game()){hud();S.outs++;A.end='k'}else toast(k==='miss'?'揮空！':'好球！',[K,...(why?[why]:[])],1000)}
  else{A.b++;if(A.b>=4&&game()){A.end='bb'}else toast('壞球',[K],1000)}
  A.pr=k==='ball'?[1,.65,.6]:k==='miss'?[P.zone?1:0,0,0]:[0,0,0];sfx('glove');hud()}
function hitByPitch(){go('hbp');clear();S.hbp++;inc('hbp');flash=1;shake=.6;sfx('bat');sfx('drop');toast('觸身球！',['好痛！'],1500);A.last='hbp'}
function hbpAsk(){toast('');const can=S.bench.length>0&&game();if(!game()){A.pr=[1,.6,.6];return result('觸身球','上一壘')}
  armQ.mood=S.rage>1?'smirk':'sorry';say(S.rage>1?'哎呀，手滑了～':'對不起，手滑了！',3);
  ask(can?'要衝上去嗎？板凳還有 '+S.bench.length+' 人':'只剩 9 個人，不能再衝了',[{t:'忍住',s:'乖乖上一壘',c:'c',f:()=>{force();hud();A.end='hbp';finishPA('忍住了','上一壘')}},...(can?[{t:'衝上去！',s:A.who+'會被驅逐，這場不能再打',c:'r',f:charge}]:[])],7,0)}
function charge(){clear();toast('衝啊！',[A.who+'衝向投手丘'],1200);cheer(1);noise(500,.6,1,.1,1.2);inc('rush');go('rush')}
function rushed(){fight([A.who,...S.line.filter(n=>n!==A.who)].slice(0,6),[S.arm.n,...foes().filter(n=>n!==S.arm.n)].slice(0,6),r=>{
  const i=S.line.indexOf(A.who),sub=S.bench.shift();S.line[i]=sub;force();A.end='rush';A.fight=r;const L=[A.who+'被驅逐，換'+sub+'上一壘'];if(r.win){S.arm=S.fixArm={...WILD,n:S.wild||WILD.n};L.push('投手也打到退場，換上'+S.arm.n)}L.push(...ptL(r));S.rage=0;setArm();hud();finishPA(r.win?'打贏了！':r.tie?'打成平手':'打輸了…',...L)})}
// 打架積分：打贏 3 分、贏的時候剩一半以上血量加 1 分、打輸扣 1 分
const brawlPt=r=>r.win?r.hp>=.5?4:3:r.tie?0:-1,ptL=r=>S.sea?['打架積分 '+(brawlPt(r)>0?'+':'')+brawlPt(r)]:[];
function fight(us,them,cb){hideAll();clear();toast('');brawl=cb;own.visible=false;DG.guest({us,them,names:S.tn},r=>{brawl=null;own.visible=true;hideAll();DG.kit.root.visible=true;X.enter('play',1);show('');cb(r)});show('')}

/* ==================== 打出去的球：九個守備員各自去追，誰最快誰處理 ==================== */
const D2=(p,b)=>hyp(p[0]-b[0],p[1]-b[1]),B4=[BASE[0],BASE[1],BASE[2],BASE[3],BASE[0]];
function resolve(b,o={}){const Q=b.P,B=S.bases,outs=S.outs,R={b,mv:[],outs:0,runs:0,f:-1,j:Q.length-1,bases:0};
  const stay=()=>B.forEach((x,i)=>{if(x)R.mv.push({f:i+1,t:i+1})});
  if(b.hr>0){R.k='hr';R.bases=4;R.j=b.hr;R.mv=[{f:0,t:4},...B.flatMap((x,i)=>x?[{f:i+1,t:4}]:[])];return R}
  const run=(i,j,fl)=>{const v=(i>5?7.5:6.4)*(S.gl||1),rc=i===4?.5:i===5?.9:i>5?.5:.3;return D2(Q[j],FP[i])-(fl?1:.85)<=v*(j*DT-rc)};
  const ld=b.land>0?b.land:Q.length-1;
  for(let j=14;j<=ld&&R.f<0;j++)if(Q[j][2]<2.5)for(let i=0;i<9;i++)if(run(i,j,1)){R.f=i;R.j=j;break}
  if(R.f>=0){const p=Q[R.j],d=hyp(p[0],p[1]);R.k='fly';R.outs=1;R.mv.push({f:0,t:1,out:1,at:R.j*DT});
    if(outs+1<3)B.forEach((x,i)=>{if(!x)return;const up=i===2?d>62:i===1?d>85&&!B[2]&&Math.random()<.5:0;R.mv.push({f:i+1,t:i+1+(up?1:0),tag:up?1:0,close:up&&i===2&&d<98?1:0})});else stay();return fin(R,o)}
  for(let j=ld;j<Q.length&&R.f<0;j++)if(Q[j][2]<1.5)for(let i=0;i<9;i++)if(run(i,j,0)){R.f=i;R.j=j;break}
  if(R.f<0){const p=Q.at(-1);let m=99;FP.forEach((f,i)=>{const t=.4+D2(p,f)/7.4;if(t<m){m=t;R.f=i}});R.j=Math.max(Q.length-1,m/DT|0)}
  const p=Q[Math.min(R.j,Q.length-1)],t=R.j*DT;
  if(R.f<6&&t+.6+D2(p,B4[1])/33<4.05){const t2=t+.5+D2(p,B4[2])/33;R.k='ground';R.outs=1;R.to=1;
    if(B[0]&&outs<2&&t2<3.1&&Math.random()<.7){R.k='dp';R.outs=2;R.to=2;R.mv.push({f:0,t:1,out:1},{f:1,t:2,out:1});if(outs+2<3)for(const i of[1,2])if(B[i])R.mv.push({f:i+1,t:i+2});return fin(R,o)}
    R.mv.push({f:0,t:1,out:1});if(outs+1<3){const f=[B[0],B[0]&&B[1],B[0]&&B[1]&&B[2]];B.forEach((x,i)=>{if(x)R.mv.push({f:i+1,t:i+1+(f[i]||i<2&&!B[i+1]&&Math.random()<.6||i===2&&Math.random()<.45?1:0)})})}else stay();return fin(R,o)}
  let n=1;if(R.f>5||t>3)for(const k of[2,3])if(.4+3.6*k<t+.8+D2(p,B4[k])/31)n=k;R.k='hit';R.bases=n;R.to=Math.min(3,n+1);R.mv.push({f:0,t:n});
  B.forEach((x,i)=>{if(!x)return;let to=i+1+n,c=0;if(n===1&&i===1){if(R.f>5&&(outs===2||t>2.2||Math.random()<.5)){to=4;c=1}}else if(n===1&&i===0&&t>3.4&&!B[1]&&Math.random()<.35)to=3;else if(n===2&&i===0&&(outs===2||Math.random()<.4)){to=4;c=1}R.mv.push({f:i+1,t:Math.min(4,to),close:c&&to>=4?1:0})});return fin(R,o)}
// 沒人占用同一個壘；只有捕手模式會留下本壘攻防給玩家自己處理
function fin(R,o){R.mv.sort((a,b)=>b.f-a.f);let lim=4;for(const m of R.mv){if(m.out)continue;if(m.t<4){m.t=Math.max(m.f,Math.min(m.t,lim));lim=m.t-1}}
  const c=R.mv.find(m=>m.close&&m.t===4);if(o.plate&&c&&S.outs+R.outs<3){R.plate=c;R.to=4}return R}
function apply(R){if(S.outs+R.outs>=3&&R.outs&&R.k!=='hit'){S.outs=3;R.runs=0;return}S.outs+=R.outs;const B=[0,0,0];for(const m of R.mv){if(m.out)continue;if(m.t>=4)R.runs++;else if(m.t>0)B[m.t-1]=1}S.bases=B;S[side()]+=R.runs}
function inPlay(b,q){clear();const R=resolve(b,{plate:!bat()});R.q=q;H={R,b,t:0,pos:FP.map(p=>[...p])};go('hit');A.last='play';cheer(q*.7);if(R.k==='hr')setTimeout0(1.2,()=>{X.homer?.();toast('全壘打！！',[Math.round(hyp(b.P[b.hr][0],b.P[b.hr][1])*1.12)+' 公尺'],2200);cheer(1.2)})}
const LB={fly:'接殺出局',ground:'滾地球出局',dp:'雙殺…',hit:['','一壘安打！','二壘安打！','三壘安打！'],hr:'全壘打！！'};
function hitDone(){const R=H.R;if(R.plate&&!H.pl){H.pl=1;return homePlay(R)}
  if(bat()&&!game()){A.pr=[A.dec[0]?1:.4,A.q,R.k==='hr'?1:R.k==='hit'?.65+.12*R.bases:R.k==='fly'?.25:.15];return result(R.k==='hit'?LB.hit[R.bases]:LB[R.k],PT[P.k].n+' '+P.km+' 公里')}
  apply(R);A.R=R;A.end=R.k;if(R.sac=R.k==='fly'&&R.runs>0)A.sac=1;hud();const h=R.k==='hit'?LB.hit[R.bases]:R.k==='dp'&&!bat()?'雙殺！':R.k==='hr'?LB.hr:LB[R.k];finishPA(h,...(R.runs?[(bat()?'打回 ':'失 ')+R.runs+' 分']:[]),...(R.tagged?['本壘觸殺！']:[]))}

/* ==================== 打席結算 ==================== */
function finishPA(h,...L){clear();const e=A.end,R=A.R;let v;
  if(bat()){const d=A.dec.length?A.dec.reduce((a,b)=>a+b,0)/A.dec.length:1,con=e==='bb'?.65:e==='hbp'||e==='rush'?.6:A.q,out=e==='hr'?1:e==='hit'?[0,.75,.88,.95][R.bases]:e==='bb'?.7:e==='hbp'?.75:e==='rush'?.5:e==='fly'?(R.runs?.6:.15):e==='k'?0:.12;v=[d*30,con*30,out*40];
    if(R?.runs&&e!=='hr')bonus(8*R.runs,'打點');if(e==='hr'&&R.runs>1)bonus(8*(R.runs-1),'打點');if(e==='rush'){bonus(Math.round(A.fight.perf*.5),'打架');inc('win',A.fight.win?1:0);inc('bp',brawlPt(A.fight))}
    if(e==='hit'||e==='hr')inc('h');if(e==='hr')inc('hr');if(e==='bb')inc('bb');if(e==='k')inc('k');if(R?.runs)inc('rbi',R.runs);A.lab=['選球','擊球','結果'];A.v=v.map(Math.round)}
  else{const a=A.vs.length?A.vs:[[20,10,10]];v=[0,1,2].map(i=>a.reduce((t,x)=>t+x[i],0)/a.length);A.lab=['接球','傳球','反應'];const x=S.opp-A.opp0;if(x>0)bonus(-6*x,'失分')}
  A.v=v.map(Math.round);A.head=h;A.L=L;if(bat()&&game()&&e!=='hbp'&&e!=='rush'&&(e!=='bb'))return smack();result(h,...L)}
const bonus=(n,s)=>{if(!n)return;A.add+=n;A.notes.push(s+(n>0?' +':' -')+Math.abs(n))};
// 打完嗆聲：一句帥、一句會被笑
function smack(){const e=A.end,k=e==='hr'?'hr':e==='hit'?'hit':e==='k'?'k':'out',f=[...SMACK[k],...(X.smack?.(k)||[])].filter(l=>!S.used.includes(l)),l=pick(f.length?f:SMACK[k]);S.used.push(l);if(S.used.length>8)S.used.shift();toast(A.head,A.L,1800);if(k==='hr'||k==='hit')cheer(.8);armQ.mood=k==='hr'||k==='hit'?'angry':'smirk';armQ.pose=k==='hr'?'sad':k==='hit'?'hips':'laugh';
  H=null;const o=shuf([0,1]).map(i=>({t:l[i],f:()=>{toast('');me(l[i]);if(i===0){bonus(6,'嗆聲');inc('sm');const m=S.rage<3;S.rage=Math.min(3,S.rage+1);armQ.mood='angry';armQ.pose='hips';setTimeout0(.8,()=>say(pick(S.trash||MAD),2));A.L=[...A.L,m?'投手火氣上升':'投手氣炸了']}else{S.rage=Math.max(0,S.rage-1);armQ.mood='happy';armQ.pose='laugh';setTimeout0(.8,()=>say('哈哈哈哈！'));A.L=[...A.L,'反而被笑了']}hud();go('smk')}}));
  ask('嗆他一句？',[...o,{t:'不說話',c:'q',f:()=>result(A.head,...A.L)}],6,2,1)}
function result(h,...L){clear();sayT=0;H=null;let v=A.v,lab=A.lab;if(!game()){if(bat()){lab=['選球','擊球','結果'];v=[A.pr[0]*30,A.pr[1]*30,A.pr[2]*40].map(Math.round)}else{lab=['接球','傳球','反應'];v=A.pv.map(Math.round)}}
  const t=Math.max(0,v[0]+v[1]+v[2]+A.add);S.n++;S.pts+=t;v.forEach((x,i)=>S.sum[i]+=x);if(t<S.low.v)S.low={v:t,n:game()?S.inn+' 局'+A.who+'的打席':'第 '+S.n+' 球',h};
  go('res');toast(h,S.sea&&bat()?L:[t+' 分　'+lab.map((l,i)=>l+' '+v[i]).join('・'),...L,...A.notes],9000);hud();if(t>=70)cheer(.7)}
function ask(s,o,t,def,w3){go('ask');clear();A.ask={o,t,T:t,def};const e=$('lch');e.innerHTML='<p></p><u><i></i></u>';e.classList.toggle('w3',!!w3);e.firstElementChild.textContent=s;o.forEach((x,i)=>{const b=document.createElement('button');b.className='lb '+(x.c||'');b.dataset.i=i;b.textContent=x.t;if(x.s){const m=document.createElement('small');m.textContent=x.s;b.append(m)}e.append(b)});vis('lch',1)}
function choose(i){if(phase!=='ask'||ph<.35||!A.ask.o[i])return;const f=A.ask.o[i].f;vis('lch',0);f()}

/* ==================== 捕手 ==================== */
const RUNK=k=>k==='steal'||k==='pick',LAST=()=>S.bases.every(x=>x);
// 這種狀況現在會不會發生
const can=(k,B=S.bases,o=S.outs)=>({steal:B[0]&&!B[1]||B[1]&&!B[2],pick:B[0]||B[1],dirt:B.some(x=>x),bunt:!B[2]&&o<2&&(B[0]||B[1]||Math.random()<.3),drib:!B.every(x=>x),pop:1,home:B[1]||B[2]&&o<2,force:B.every(x=>x)})[k];
const wk=w=>{const a=Object.entries(w).filter(([k])=>can(k));return a.length?wpick(Object.fromEntries(a)):null};
// 一個打者：壘上有人時先抓跑者，再處理打出去的球
function catTurn(one){A.vs=[];A.hd=[];A.opp0=S.opp;A.plan=one?[one]:S.bases.some(x=>x)&&Math.random()<.8?(Math.random()<.75?['pre','post']:['pre']):['post'];nextEv()}
function nextEv(){if(S.outs>=3||A.end||!A.plan.length)return catEnd();const t=A.plan.shift(),k=t==='pre'?wk({steal:6,pick:2.5,dirt:1.5}):t==='post'?wk({bunt:1.8,drib:1.6,pop:1,home:6,force:9}):t;if(!k)return nextEv();A.k=k;ready()}
function evDone(v,h,...L){clear();hud();if(!game()){A.pv=v;return result(h,...L)}A.vs.push(v);A.hd.push(h);A.L=L;if(A.end||S.outs>=3||!A.plan.length)return catEnd();toast(h,L,1700);go('evd')}
function catEnd(){const h=A.hd.at(-1)||'';let L=A.L||[];if(!A.end&&(S.outs>=3||S.sea))A.nob=1;if(!A.end&&S.outs<3&&!S.sea){others(1,0);S.ord--;L=[...L,S.news.pop()||''].filter(Boolean)}hud();finishPA(h,...L)}
function blockNow(){if(phase!=='fly'||P.blk||!P.dirt)return;P.blk=P.t;sfx('throw')}
function catCross(){A.np++;if(P.hb){flash=.4;sfx('bat');sfx('drop');hitter.cap=0;burst(hitter.x,hitter.y+1.5,2,5,1.4);return hbCall()}
  if(RUNK(A.k)||P.dirt)return;sfx('bat');shake=.12;A.end='play';if(A.k==='pop')return popUp();if(A.k==='home')return homePlay();if(A.k==='force')return forcePlay();buntPlay()}
function mittCross(){vis('lgo',0);
  if(P.dirt){const ok=P.blk&&P.t-P.blk<.7&&P.t-P.blk>.02,B=S.bases;sfx(ok?'glove':'drop');if(ok){P.in=1;inc('blk')}else{P.by=1;S.opp+=B[2];S.bases=[0,B[0],B[1]]}return evDone(ok?[40,40,20]:[0,20,P.blk?8:0],ok?'擋下來了！':'沒擋住…',ok?'跑者不敢動':P.blk?'按太早或太晚':'要按「擋球」')}
  sfx('glove');P.in=1;runGo()}
/* 阻殺和牽制：看跑者要跑還是離壘太遠，紅線在黃色區塊時傳才準 */
function runGo(){go('steal');clear();const B=S.bases;W={r:W0.r,go:W0.go,t:0,rt:P.T,run:CFG.cat.run[dif()]-(A.h.r>.7?.12:0),back:CFG.cat.back[dif()]};vis('lbar',1);const e=$('lth');e.innerHTML=[W.r+1,W.r].map(n=>`<button class="lb" data-n="${n}">傳${'　一二三'[n]}壘</button>`).join('');vis('lth',1)}
let W0={r:1,go:1};
function pickRunner(){const B=S.bases,r=A.k==='steal'?(B[0]&&!B[1]?1:2):B[0]?1:2;W0={r,go:A.k==='steal'}}
function stealThrow(n){if(phase!=='steal'||W.th||W.t<.08)return;if(!n)n=W.go?W.r+1:W.r;W.th=W.t;W.n=n;const e=Math.abs(W.bar-.5);W.e=e;W.wild=e>.38;W.arr=W.t+.22+D2([0,0],B4[n])/CFG.cat.arm+(e<.14?0:.1+e*.85);clear();sfx('throw')}
function stealEnd(){const g=W.go,right=W.n===(g?W.r+1:W.r),o=W.th&&right&&!W.wild&&(g?W.arr+W.rt<W.run:W.th<W.back&&W.e<.24),B=S.bases,i=W.r-1,nm=g?'盜壘':'牽制';
  if(o){S.outs++;B[i]=0;inc(g?'cs':'pk');cheer(1)}else if(g||W.wild&&W.th){B[i]=0;const to=Math.min(4,W.r+1+(W.wild&&W.th&&g?1:0));if(to>3)S.opp++;else B[to-1]=1}
  const why=!W.th?(g?'沒有傳':'跑者回壘了'):W.wild?'傳歪了':!right?(g?'傳錯壘包了':'他沒有要跑'):o?'':g?'慢了一點':W.th>=W.back?'跑者已經回壘':'不夠準';
  evDone([40,o?40:W.th&&right?16:0,o?20:W.th&&right?cl(1.4-W.th)*14:0],o?(g?'阻殺成功！':'牽制出局！'):g?'盜壘成功…':W.wild&&W.th?'暴傳…':'跑者安全',...(why?[why]:[]))}
function hbCall(){go('hb2');clear();S.hbp++;inc('hb');toast('砸中了！',[A.who+'倒在地上'],1500);A.end='hbp'}
const spare=()=>S.spare?.length||0;
function hbNext(){const b=Math.random()<CFG.cat.brawl*(.6+.7*A.h.t),e=Math.random()<CFG.cat.eject;force();S.fear=3;hud();const me0=US[S.cat],done=(r,ej)=>{const L=[A.who+'上一壘'];if(r){bonus(Math.round(r.perf*.4),'打架');inc('win',r.win?1:0);inc('bp',brawlPt(r));L.push(...ptL(r))}if(ej){const sub=S.spare.shift(),i=S.line.indexOf(me0);S.cat=US.indexOf(sub);if(i>=0)S.line[i]=sub;bonus(-20,'驅逐');L.push(me0+'被驅逐，換'+sub+'蹲捕');noise(2600,8,.8,.02,.5)}else L.push('裁判只給警告');inc('ej',ej?1:0);finishPA(r?(r.win?'打贏了！':r.tie?'打成平手':'打輸了…'):ej?'驅逐出場！':'逃過一劫',...L)};
  if(!b)return done(null,e);toast('板凳清空！',[A.who+'衝過來了'],1300);cheer(1);go('rush2');A.go2=()=>fight([me0,...US.filter(n=>n!==me0)].slice(0,6),[A.who,...foes().filter(n=>n!==A.who)].slice(0,6),r=>done(r,e||Math.random()<.4))}
/* 從上方看的狀況：追高飛球、本壘觸殺、短打、本壘封殺 */
function popUp(){go('pop');clear();hud();let x,y;do{x=rnd(-5.5,5.5);y=rnd(-7,2.5)}while(hyp(x,y+1.2)<3);W={x:0,y:-1.2,bx:x,by:y,t:0,T:{easy:3.3,mid:2.9,pro:2.55}[dif()],m:0};toast('高飛球！',['跟著箭頭跑到落點'],1300);sfx('bat')}
function popEnd(ok){sfx(ok?'glove':'drop');if(ok){S.outs++;inc('pop')}else if(game())A.end='';evDone(ok?[40,40,20]:[0,20,6],ok?'接殺！':'沒接到，界外球')}
function homePlay(){go('home');clear();const e={easy:.35,mid:.12,pro:0}[dif()],T0=rnd(1.5,1.9);W={sac:!S.bases[1],x:0,y:-.5,t:0,T:T0,bx:rnd(-1.7,1.7),by:rnd(.3,1.9),sx:rnd(-30,30),sy:rnd(55,72),has:0,run:T0+rnd(.75,1.2)+e,cd:0,m:0,lu:0};if(W.sac)S.outs++;hud();vis('lgo',1);txt($('lgo'),'觸殺');$('lgo').classList.remove('y');toast(W.sac?'高飛犧牲打！':'跑者衝本壘！',['先接回傳球，再觸殺跑者'],1300)}
const homeRun=()=>{const u=Math.max(0,(W.run-W.t)*7.6/27.4);return[-19.4*u,19.4*u]};
/* 短打、軟弱滾地球：跑去撿起來，選壘包傳。本壘封殺：踩著本壘接球，再傳一壘 */
function buntPlay(){go('field');clear();const B=S.bases,bu=A.k==='bunt',a=rnd(-38,38)*Math.PI/180,d=bu?rnd(3.5,7.5):rnd(6,10.5),f=CFG.cat.first[dif()]-(A.h.r-.4)*.3;W={x:0,y:-.7,t:0,ax:Math.sin(a)*d,ay:Math.cos(a)*d,T:bu?1.3:1.6,m:0,has:0,arr:{1:f+(bu?.1:0),2:B[0]?f-(bu?.75:.55):0,3:B[0]&&B[1]?f-(bu?.75:.55):0},ball:[0,0,1]};toast(bu?'短打！':'軟弱滾地球！',['衝出去撿，選壘包傳'],1200)}
function forcePlay(){go('field');clear();const s=pick([-1,1]);W={force:1,x:0,y:-.8,t:0,T:2.1,sx:s*rnd(8,15),sy:rnd(21,27),ax:rnd(-.9,.9),ay:rnd(.1,.9),m:0,has:0,arr:{1:CFG.cat.first[dif()]+.1,2:0,3:0},home:2.1+{easy:.8,mid:.6,pro:.45}[dif()],ball:[0,0,1]};toast('滿壘滾地球！',['踩著本壘接球，再傳一壘'],1300)}
function padOn(){vis('lpad',1);for(const b of $('lpad').children){const n=+b.dataset.n;b.disabled=n>0&&!W.arr[n];const q=n>0&&W.arr[n]&&W.t+.5+D2([W.x,W.y],B4[n])/CFG.cat.arm<W.arr[n];b.classList.toggle('y',dif()==='easy'&&n>0&&q&&![3,2,1].some(m=>m>n&&W.arr[m]&&W.t+.5+D2([W.x,W.y],B4[m])/CFG.cat.arm<W.arr[m]))}}
function padThrow(n){if(phase!=='field'||!W.has||W.th||W.hold||n&&!W.arr[n])return;vis('lpad',0);if(!n){W.hold=W.t;return}W.th=W.t;W.n=n;W.fx0=W.x;W.fy0=W.y;W.at=W.t+.22+D2([W.x,W.y],B4[n])/CFG.cat.arm+(W.m>.75?.12:0);sfx('throw')}
function stepField(){W.t+=DT;const t=W.t;if(!W.th)walk(W.force?4.6:6);else gaze();
  if(W.force){const g=[W.sx,W.sy];if(t<1.15){const u=t/1.15;W.ball=[g[0]*u,g[1]*u,.15]}else{const u=(t-1.15)/(W.T-1.15);W.ball=[mix(g[0],W.ax,u),mix(g[1],W.ay,u),Math.max(.15,1.4+3*u*(1-u))];if(!W.has&&u>=1){if(u<1.3&&hyp(W.x-W.ax,W.y-W.ay)<1.5){W.has=t;sfx('glove');if(t<W.home&&hyp(W.x,W.y)<1.9){W.fo=1;S.outs++;inc('fh');toast('本壘封殺！',['快傳一壘'],900);cheer(.6);hud();if(S.outs>=3)W.hold||=t}}else if(u>1.6)W.hold||=t}}}
  else{const u=cl(t/W.T),k=1-(1-u)*(1-u);if(!W.has)W.ball=[W.ax*k,W.ay*k,.1+Math.abs(Math.sin(u*9))*.35*(1-u)];if(!W.has&&t>.4&&hyp(W.x-W.ball[0],W.y-W.ball[1])<1.3){W.has=t;sfx('glove')}if(!W.has&&t>3.4)W.hold||=t}
  if(W.has&&!W.th&&!W.hold){W.ball=[W.x+.4,W.y+.1,1.4];padOn();if(t>Math.max(W.arr[1],W.arr[2],W.arr[3]))W.hold||=t}
  if(W.th){const u=cl((t-W.th-.1)/(W.at-W.th-.1)),b=B4[W.n];W.ball=[mix(W.fx0,b[0],u),mix(W.fy0,b[1],u),1.6+4*u*(1-u)*1.1];if(u>=1&&!W.gl){W.gl=1;sfx('glove')}if(t>W.at+.45)fieldEnd()}else if(W.hold&&t>W.hold+.6)fieldEnd()}
function fieldEnd(){vis('lpad',0);const B=S.bases,n=W.th?W.n:0,o=n&&W.at<W.arr[n],sp=W.has?cl(1.5-((W.th||9)-W.has))*20:0;
  if(W.force){let h;if(!W.fo){S.opp++;h='沒守住本壘…'}if(o&&S.outs<3){S.outs++;B[0]=0;if(W.fo)inc('dp')}if(W.fo)h=o?'本壘雙殺！':'本壘封殺！';else if(o)h='抓到打者';if(o)cheer(1);return evDone([W.fo?40:W.has?20:0,o||S.outs>=3?40:n?18:8,sp],h,...(!W.has?['要站到黃圈裡接球']:n&&!o?['一壘慢了一點']:[]))}
  const a=[1,B[0]?1:0,B[1]&&(B[0]||!B[2])?1:B[2]];if(B[1]&&!B[0]&&B[2])a[1]=1;
  if(o){S.outs++;if(n===1)a[0]=0;else if(n===2)a[1]=0;else a[2]=0;inc('bu');cheer(.8)}S.bases=a;if(!B[0]&&!o&&!W.th&&!W.has)S.bases=[1,B[0],B[1]||B[2]];
  evDone([W.has?40:0,o?(n>1?40:34):n?14:0,sp],o?B4N[n]+(n>1?'封殺！':'出局！'):'安全上壘',...(!W.has?['沒撿到球']:!n?['沒有傳']:!o?['慢了一點']:n>1?['抓到前面的跑者']:[]))}
const B4N=['','一壘','二壘','三壘'];
function tagNow(){if(phase!=='home'||W.end||W.cd>0)return;W.cd=.55;W.lu=.25;const[x,y]=homeRun(),d=hyp(x-W.x,y-W.y);sfx('throw');if(!W.has)return toast('還沒接到球！',[],500);if(d<2.1){W.end=.01;W.out=1;sfx('glove');{const k=hyp(x-W.x,y-W.y)||1;burst(x+(x-W.x)/k*2.5,y+(y-W.y)/k*2.5,2,4,1.6)}cheer(1);toast('觸殺出局！',[],1300)}else toast('太早了！',[],450)}
function homeEnd(){const o=W.out,B=S.bases;if(o){S.outs++;inc('tag')}else S.opp++;if(W.sac)S.bases=[B[0],B[1],0];else{if(B[2]&&S.outs<3)S.opp++;S.bases=[1,B[0],0]}evDone([W.got?40:0,o?40:0,o?20:W.got?6:0],o?'本壘觸殺！':'跑者得分…',...(W.got?[]:['回傳球要先接到']))}

/* ==================== 每格更新 ==================== */
function step(){if(brawl){DG.step();return}
  try{tick();eT=0}catch(e){console.error(e);if(M==='play'&&S&&++eT>20){eT=0;H=W=null;S.n++;toast('');endPA()}}}
function pitcherPose(){const q=armQ;q.x=0;q.y=18.4;q.face=0;if(phase==='wind')q.pose=ph<.5?'lift':ph<.62?'wind':'pitch';else if(phase==='fly')q.pose=P.t<.35?'pitch':'idle';else if(['wait','card'].includes(phase))q.pose=ph<.3?'idle':S.rage>1&&bat()?'hips':'guard';
  if(phase==='wait'&&ph<.05)q.mood=bat()&&S.rage>1?'angry':'normal';pose(q,.2)}
function tick(){stepFx();ph+=DT;flash=Math.max(0,flash-DT*1.4);shake=Math.max(0,shake-DT);sayT-=DT;swing.t+=DT;
  for(let i=timers.length;i--;){const t=timers[i];if((t[0]-=DT)<=0){timers.splice(i,1);if(M==='play')t[1]()}}
  if(M==='menu')return demo();if(!S)return;
  const k=keys(),mv=1.15*DT;if(bat()&&(k[0]||k[1])){cur.x+=k[0]*mv;cur.z+=k[1]*mv}
  // 新手有輕微的吸附，圈圈會自己往進壘點靠一點
  if(!bat()&&aimV()){const g=phase==='fly'?P.at(1.027):[0,0,.8],a=phase==='fly'?.1:.05;cur.x+=(g[0]-cur.x)*a;cur.z+=(Math.max(.25,g[2])-cur.z)*a}
  if(bat()&&phase==='fly'&&dif()==='easy'&&P.t/P.T>CFG.hint.easy&&!P.hb&&!P.sw){cur.x+=(P.px-cur.x)*.018;cur.z+=(P.pz-cur.z)*.018}
  cur.x=cl(cur.x,-.75,.75);cur.z=cl(cur.z,.12,1.85);
  if(phase==='card'){S.ct-=DT;const n=$('sitN');if(n)txt(n,'點畫面開始（'+Math.max(1,Math.ceil(S.ct))+'）');if(S.ct<=0){$('sit').hidden=true;S.cgo()}}
  else if(phase==='wait'){if(ph>A.wait){if(!bat()&&RUNK(A.k))pickRunner();throwIt();if(!bat()&&RUNK(A.k))P.rs=W0}}
  else if(phase==='wind'){if(ph>.66){go('fly');sfx('throw');if(bat()&&swing.t<.5)P.sw={t:-9,x:0,z:0}}}
  else if(phase==='fly'){P.t+=DT;const u=P.t/P.T;if(bat()){if(u>=(P.hb&&!P.sw?1.2:1)&&!P.cr){if(!P.sw||P.sw.t<=P.t||P.sw.t>P.T+.2){P.cr=1;cross()}else if(P.t>P.T+.13){P.cr=1;cross()}}}
    else{if(!P.dn&&P.dirt&&u>.3&&dif()!=='pro'){P.dn=1;toast('要落地了！',[],700)}if(P.ai.sw&&!P.sm&&P.t>P.T-.13){P.sm=1;P.st=0}if(u>=1&&!P.cr){P.cr=1;catCross()}if(phase==='fly'&&u>=1.027)mittCross()}}
  else if(phase==='call'){P.t+=DT;if(ph>(A.end?.55:1.05)){if(!game())return result(...(bat()?[A.last==='ball'?'選得好！':A.last==='take'?'好球沒揮':'揮空…',PT[P.k].n+' '+P.km+' 公里']:[A.h1,...(A.L||[])]));if(A.end==='k')return finishPA(bat()?'三振…':'三振！');if(A.end==='bb'){force();hud();return finishPA(bat()?'四壞保送！':'保送…')}if(A.end==='cs')return finishPA('三出局！');ready()}}
  else if(phase==='foul'){H.t+=DT*1.2;if(ph>1.15){H=null;if(!game())return result('界外球',PT[P.k].n+' '+P.km+' 公里');ready()}}
  else if(phase==='hit')stepHit();
  else if(phase==='hbp'){if(ph>1.5)hbpAsk()}
  else if(phase==='rush'){armQ.mood='shout';if(ph>1.2)rushed()}
  else if(phase==='hb2'){if(ph>1.6)hbNext()}else if(phase==='rush2'){if(ph>1.3)A.go2()}
  else if(phase==='ask'){A.ask.t-=DT;$('lch').children[1].firstElementChild.style.width=cl(A.ask.t/A.ask.T)*100+'%';if(A.ask.t<=0)choose(A.ask.def)}
  else if(phase==='smk'){if(ph>2)result(A.head,...A.L)}
  else if(phase==='steal'){W.t+=DT;P.t+=DT;W.bar=.5-.5*Math.cos((W.t+.12)*5.2);$('lbar').lastElementChild.style.left=W.bar*100+'%';if(W.go?W.t+W.rt>Math.max(W.run,W.th?W.arr+W.rt:0)+.25:W.t>Math.max(W.back+.35,W.th?W.arr+.3:0))stealEnd()}
  else if(phase==='evd'){P.t+=DT;if(ph>1.7)nextEv()}
  else if(phase==='field')stepField()
  else if(phase==='pop'){W.t+=DT;walk(5.4);if(W.t>=W.T)popEnd(hyp(W.x-W.bx,W.y-W.by)<CFG.cat.popR[dif()])}
  else if(phase==='home'){W.t+=DT;W.cd-=DT;W.lu-=DT;if(W.end){W.end+=DT;gaze();if(W.end>1.1)homeEnd();return}walk(5);if(!W.has){const u=W.t/W.T;if(u>=1&&u<1.35&&hyp(W.x-W.bx,W.y-W.by)<1.5){W.has=W.got=1;sfx('glove');toast('接到了！',[],400)}}const[x,y]=homeRun(),d=hyp(x-W.x,y-W.y);$('lgo').classList.toggle('y',W.has&&d<2.1);if(W.t>=W.run){W.end=.01;toast('安全得分…',[],1000)}}
  else if(phase==='res'&&ph>(game()?3:2.4)){toast('');endPA()}
  if(S?.fear>0&&phase==='res'&&ph<DT*1.5)S.fear--}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// 第一人稱：推上就是往看的方向跑。按住不動時維持原本的跑動方向，手指改方向才重新對齊
function walk(v){W.yaw??=0;W.pit??=0;const k=keys(),m=W.m=hyp(k[0],k[1]);if(m<.15)W.fa=null;else{const a=Math.atan2(k[0],k[1]);if(W.fa==null||Math.abs(wrap(a-W.fa))>.45){W.frm=W.yaw;W.fa=a}
    const s=Math.sin(W.frm),c=Math.cos(W.frm),x=s*k[1]+c*k[0],y=c*k[1]-s*k[0];W.x=cl(W.x+x*v*DT,-8,8);W.y=cl(W.y+y*v*DT,-8.5,phase==='field'?11:6);W.ph=(W.ph||0)+m*v*DT}gaze()}
const popBall=u=>[mix(0,W.bx,u),mix(0,W.by,u),1.2+52*u*(1-u)],homeBall=u=>[mix(W.sx,W.bx,u),mix(W.sy,W.by,u),Math.max(.15,1.2+26*u*(1-u))];
// 眼睛看哪裡：沒接到看球，接到後看要傳的壘包或跑者
function gaze(){W.yaw??=0;W.pit??=0;let g,z=1.2;if(phase==='pop'){const b=popBall(cl(W.t/W.T));g=[W.bx,W.by];z=b[2];if(hyp(b[0]-W.x,b[1]-W.y)>2&&W.t<W.T*.6)g=b}
  else if(phase==='home'){if(W.has||W.end)g=homeRun();else{const b=homeBall(Math.min(1.2,W.t/W.T));g=b;z=b[2]}}
  else if(W.th){g=W.ball;z=W.ball[2]}else if(W.has)g=B4[W.force?1:[3,2,1].find(n=>W.arr[n]&&W.t<W.arr[n])||1];else{g=W.ball;z=W.ball[2]}
  const x=g[0]-W.x,y=g[1]-W.y,d=hyp(x,y);if(d>.7)W.yaw+=cl(wrap(Math.atan2(x,y)-W.yaw)*.14,-.1,.1);W.pit+=(cl(Math.atan2(z-1.55,Math.max(phase==='pop'?3:.9,d)),-.75,.6)-W.pit)*.12}
function stepHit(){const R=H.R,b=R.b,Q=b.P,sp=R.k==='hr'?1.15:1.3;H.t+=DT*sp;const t=H.t,tj=R.j*DT;
  if(R.f>=0){const p=Q[Math.min(R.j,Q.length-1)],f=FP[R.f],k=cl((t-.25)/Math.max(.2,tj-.25)),h=H.pos[R.f];h[0]=mix(f[0],p[0],k);h[1]=mix(f[1],p[1],k);h[2]=k>0&&k<1?1:0;
    // 隊友去補壘
    for(const[n,c]of[[1,R.f===0?4:0],[2,R.f===3||R.f===2?1:3],[3,R.f===2?3:2]]){if(c===R.f)continue;const g=B4[n],h=H.pos[c],d=D2(h,g);h[2]=d>.8&&t>.3?1:0;if(h[2]){h[0]+=(g[0]-h[0])/d*6*DT*sp;h[1]+=(g[1]-h[1])/d*6*DT*sp}}
    if(t>=tj&&!H.c){H.c=1;sfx('glove');if(R.k==='fly'){toast(R.f>5?'接殺！':'接殺！',[],900)}}
    if(!H.th&&R.to&&t>tj+.4){H.th=t;sfx('throw')}}
  const e=R.k==='hr'?R.j*DT+1.9:R.plate?tj+.5:R.k==='fly'?tj+(R.runs||R.mv.some(m=>m.tag)?2.2:.7):R.k==='dp'?tj+2.1:R.k==='ground'?Math.max(4.1,tj+1.5):Math.min(9,Math.max(tj+1.3,.4+3.6*R.bases));if(t>e)hitDone()}
/* 主選單背景：投手一直投、球一直飛出去 */
let dm=0;function demo(){dm+=DT;const q=armQ,t=dm%3.6;q.x=0;q.y=18.4;q.face=0;q.mood='normal';q.pose=t<.8?'guard':t<1.3?'lift':t<1.42?'wind':t<1.8?'pitch':'idle';pose(q,.2);if(t<DT){P=pathOf(pick(Object.keys(PT)),rnd(-.25,.25),rnd(.65,1.2),1.1);P.t=0;P.in=0}if(P&&t>1.45){P.t=t-1.45;if(P.t>P.T*1.02&&!P.in){P.in=1;burst(P.px,0,1,4,P.pz)}}}

/* ==================== 畫面 ==================== */
const tv=V(0,0,0),q0=new T.Quaternion(),up0=V(0,1,0),look=V(0,0,0),cp=V(0,0,0),dir=V(0,1,0);let snap=1,lastV='';
function hideAll(){frame.visible=false;for(const q of[...arm,hitter,mask])q.G.visible=false;if(teams)for(const t of teams)for(const q of[...t.F,...t.R])q.G.visible=false;for(const m of[zone,pci,pci2,pcd,hint,spot,ball,trl,shd,mitt,hand,club,ringG])m.visible=false}
function setBall(x,y,z,k=1,prev){ball.visible=true;ball.position.set(x,z,-y);const d=ball.position.distanceTo(cam.position),s=Math.max(1,d*.1)*k;ball.scale.setScalar(s);ball.rotation.x-=.3;ball.rotation.y+=.1;shd.visible=true;shd.position.set(x,.03,-y);shd.scale.setScalar(Math.max(.06,.06*s));
  if(prev){tv.set(prev[0],prev[2],-prev[1]);const q=tv.distanceTo(ball.position);if(q>.15){trl.visible=true;trl.position.lerpVectors(tv,ball.position,.5);trl.lookAt(ball.position);trl.scale.set(.04*s,.04*s,q)}}}
function draw(){if(brawl)return DG.draw();const w=innerWidth,h=innerHeight,a=w/h,tall=a<.8,cat=!bat(),play=M==='play'&&S;hideAll();
  /* 鏡頭 */
  let v='plate',fv;if(play&&(phase==='hit'||phase==='foul'))v='hit';else if(play&&(['pop','home','field'].includes(phase)))v='top';else if(play&&phase==='steal'&&W.th)v='throw';if(v!==lastV)snap=1;lastV=v;
  if(v==='plate'){const d=cat?3:4.2,vh=cat?(tall?1.5/a:2.5):(tall?1.36/a:2.35);fv=2*Math.atan(Math.min(vh,cat?3.3:3)/2/d)*180/Math.PI;cp.set(0,cat?1.45:1.62,d);const pt=(cat?-.03:-.055)*(tall?1:.8);look.set(0,cp.y+pt*10-(cat?.35:0),d-10)}
  else if(v==='hit'){const Q=H.b.P,i=Math.min(Q.length-1,H.t/DT|0),B=hitBall()||Q[i],d=hyp(B[0],B[1]);tv.set(B[0],Math.max(1,B[2]*.8),-B[1]);if(snap)look.set(0,2,-20);look.lerp(tv,.14);fv=mix(tall?62:50,tall?34:26,cl((d-15)/75));cp.set(0,5.2,8.5)}
  else if(v==='top'){const bob=Math.sin((W.ph||0)*2.6)*.04*(W.m>.2?1:0),y=W.yaw||0,p=W.pit||0;cp.set(W.x,1.55+bob,-W.y);look.set(W.x+Math.sin(y)*Math.cos(p)*10,1.55+bob+Math.sin(p)*10,-W.y-Math.cos(y)*Math.cos(p)*10);fv=tall?68:54}
  else{const b=B4[W.n];cp.set(-b[0]*.12+.5,2.1,4);look.set(b[0],1.2,-b[1]);fv=tall?36:25}
  snap=0;cam.position.copy(cp);if(shake>0){cam.position.x+=rnd(-.05,.05)*shake*4;cam.position.y+=rnd(-.05,.05)*shake*4}cam.up.set(0,1,0);cam.lookAt(look);if(Math.abs(cam.fov-fv)>.005){cam.fov=fv;cam.updateProjectionMatrix()}cam.updateMatrixWorld();dome.position.copy(cam.position);{const x=v==='top'?W.x:0,z=v==='top'?-W.y:0;sun.target.position.set(x,.8,z);sun.position.set(x-9,17,z-5)}
  /* 守備員和跑者 */
  if(teams){const tm=teams[cat?1:0],h1=phase==='hit'&&play;let n=0;FP.forEach((p,i)=>{if(i===4||i===5&&!(h1&&!cat))return;const q=tm.F[n++%8],o=h1?H.pos[i]:p;if(i===5)return;const Q=h1?hitBall():null;put(q,o[0],o[1],Q?Q[0]:0,Q?Q[1]:0,h1&&o[2]?1:0)});
    if(play){let k=0;if(h1){for(const m of H.R.mv){const q=tm.R[k++%4],wt=m.f===0?.45:m.tag?H.R.j*DT+.1:.15,pr=cl((H.t-wt)*(H.R.k==='hr'?.38:.278),0,m.t-m.f),x=m.f+pr;if(m.out&&(pr>=m.t-m.f||H.R.k==='fly'&&H.t>H.R.j*DT)||x>=4)continue;const[a1,b1]=rpos(Math.min(3.999,x)),[c1,d1]=rpos(Math.min(3.9999,x+.02));put(q,a1+(m.f===0&&pr===0?-1:0),b1,c1,d1,pr>0&&pr<m.t-m.f?1:0)}}
      else if(v!=='top')S.bases.forEach((x,i)=>{if(!x)return;let p=i+1,m=0;const q=P?.rs;if(q&&q.r===i+1&&['fly','steal'].includes(phase)){const t=phase==='steal'?W.t+W.rt:P.t;if(q.go){p=i+1+cl(t/CFG.cat.run[dif()]);m=p<i+2?1:0}else{const bk=phase==='steal'?cl((W.t-(W.th?Math.min(W.th+.2,W.back-.3):W.back-.3))/.4):0;p=i+1+.2*cl(t/.7)*(1-bk);m=t<.7||bk>0&&bk<1?1:0}}const[a1,b1]=rpos(p),[c1,d1]=rpos(p+.02);put(tm.R[k++],a1+(m?0:.6),b1+(i?-.3:.9),m?c1:0,m?d1:0,m)})}}
  if(play){pitcherPose();if(v==='throw')armQ.G.visible=false}else if(M==='menu')armQ.G.visible=true;
  if(phase==='hit'&&play&&H.R.f===4)armQ.x=H.pos[4][0],armQ.y=H.pos[4][1],armQ.G.position.set(armQ.x,0,-armQ.y);
  /* 對方打者 */
  const seeH=play&&cat&&v==='plate'&&!(phase==='res'&&A?.end);if(seeH){const q=hitter,s=P?.sm?P.t-(P.T-.13):-1,hb=phase==='hb2'||phase==='rush2';q.x=-1.1;q.y=.95;if(hb){q.x=-1.15;q.pose=phase==='rush2'?'wind':'fall';q.mood=phase==='rush2'?'shout':'dizzy'}else{q.pose='bat';q.mood=A?.s===2?'angry':'normal'}
    const sw=s>=0&&!hb?cl(s/.26):0;q.face=2.5-sw*3.4;stick.rotation.x=sw>0?2.9:.9;stick.visible=!hb;pose(q,.25)}
  /* 好球帶、準星、提示 */
  const aim=play&&v==='plate'&&['wait','wind','fly','call','card'].includes(phase);zone.visible=M==='menu'||aim||play&&['ask','hbp','smk'].includes(phase)&&!cat&&phase!=='smk';
  const R=CFG.bat.r[dif()],dz=0;
  if(play&&!cat&&aim&&phase!=='card'){for(const m of[pci,pci2]){m.visible=true;m.position.set(cur.x,cur.z,0);m.scale.setScalar(m===pci?R*1.04:R)}pcd.visible=true;pcd.position.set(cur.x,cur.z,0);pcd.scale.setScalar(R)}
  if(aim&&!cat&&phase==='fly'&&P&&!P.hb){const u=P.t/P.T,h0=CFG.hint[dif()];if(u>h0&&u<1.03){const p=cat?P.at(1.027):[P.px,0,P.pz];hint.visible=true;hint.position.set(p[0],Math.max(.08,p[2]),dz);hint.scale.setScalar((cat?.13:.1)+cl(1-u)*.75);hint.material.opacity=cl((u-h0)*8)}}
  if(spot.userData.t>0&&phase==='call'&&!cat){spot.visible=true;spot.position.set(P.px,P.pz,0);spot.userData.t-=1/60}
  /* 球 */
  if(M==='menu'&&P&&dm%3.6>1.45&&!P.in||play&&P&&(phase==='fly'||phase==='call'&&(P.by||!cat&&P.t<P.T*1.06)||phase==='evd'&&P.by)){const u=P.t/P.T;if(u<1.3){const p=P.at(u);setBall(p[0],p[1],p[2],1.25,u<1.02?P.at(Math.max(0,u-.05)):0)}}
  else if(play&&v==='hit'){const B=hitBall(1);if(B)setBall(...B,H.t*1<9?1.3:1,H.pv)}
  else if(play&&v==='throw'){const u=cl((W.t-W.th-.12)/(W.arr-W.th-.12)),f=u=>[mix(.2,W.wild?3.4:0,u),mix(0,38.8,u),1.7+3.6*u*(1-u)-.9*u];const p=f(u);setBall(...p,1.4,f(Math.max(0,u-.07)))}
  /* 手套、球棒 */
  if(play&&cat&&v==='plate'&&!['hb2','rush2','ask'].includes(phase)){mitt.visible=true;const b=P?.blk&&phase==='fly'?1:0,g=P?.in&&phase!=='wait'&&ph<.25?.05*Math.sin(ph*30):0;mitt.position.set(cur.x,cur.z-(b?.12:0)-.02+g,.42);mitt.rotation.set(b?-1:-.35,.06,-.06);mitt.scale.setScalar(1.6*(b?1.5:1));if(P?.in&&['call','steal','evd'].includes(phase)){ball.visible=true;ball.position.set(cur.x-.01,cur.z+.03+g,.52);ball.scale.setScalar(1)}}
  if(play&&!cat&&v==='plate'&&!['smk','ask','res','rush'].includes(phase)){club.visible=true;const s=swing.t,x=swing.x*.714,y=(swing.z-cam.position.y)*.714+.17*(tall?1:.8),L=.62,wd=Math.min(1.5,a/.5),r0=[.36*wd,tall?-.62:-.66,-3],r1=[x+.6,y-.13,-2.85],r2=[-.35,.05,-2.7];let H0,D0;const e=u=>u*u*(3-2*u);
    if(s<CFG.bat.lead){const u=e(s/CFG.bat.lead);H0=r0.map((q,i)=>mix(q,r1[i],u));D0=[mix(.12,-.97,u),mix(1,.2,u),mix(.1,-.25+Math.sin(u*3.14)*.8,u)]}else if(s<.42){const u=e(cl((s-CFG.bat.lead)/.2));H0=r1.map((q,i)=>mix(q,r2[i],u));D0=[mix(-.97,-.7,u),mix(.2,.75,u),mix(-.25,.8,u)]}else{const u=e(cl((s-.42)/.3));H0=r2.map((q,i)=>mix(q,r0[i],u));D0=[mix(-.7,.12,u),mix(.75,1,u),mix(.8,.1,u)]}
    const b=Math.sin(X.time()*3)*.012;tv.set(H0[0],H0[1]+b,H0[2]).applyMatrix4(cam.matrixWorld);club.position.copy(tv);dir.set(...D0).normalize().applyQuaternion(cam.quaternion);club.quaternion.setFromUnitVectors(up0,dir);club.scale.setScalar(.76)}
  /* 第一人稱守備：球、跑者、自己的手套和傳球的手 */
  if(v==='top'){const bu=W.t/W.T;if(phase==='field')topField();else{const pop=phase==='pop';ringG.visible=!W.has&&!W.end;ringG.position.set(W.bx,.05,-W.by);ringG.scale.setScalar((pop?CFG.cat.popR[dif()]:1.4)+cl(1-bu)*1.2);
      if(pop){const u=cl(bu);setBall(...popBall(u),1.7,popBall(Math.max(0,u-.03)))}
      else{if(!W.has&&bu<1.5)setBall(...homeBall(bu),1.6,homeBall(Math.max(0,bu-.05)));const r=homeRun(),k=teams[1].R[0];put(k,r[0],r[1],0,0,W.end?0:1);k.G.rotation.order='YXZ';k.G.rotation.x=W.end?-1.1:0}}
    hands();guide()}
  else vis('comp',0);
  if(teams)for(const t of teams)if(t.R[0].G.rotation.x&&v!=='top'){t.R[0].G.rotation.x=0;t.R[0].G.scale.setScalar(1.3)}
  if(v!=='top'&&teams)teams[1].R[0].G.scale.setScalar(1.3);
  /* 字幕 */
  $('lhit').style.opacity=flash;const so=play&&sayT>0&&v==='plate';vis('lsay',so);if(so){const e=$('lsay');txt(e,sayS);tv.set(0,4.2,-18.4).project(cam);e.style.transform=`translate(${cl((tv.x*.5+.5)*w-e.offsetWidth/2,8,w-e.offsetWidth-8)|0}px,${cl((.5-tv.y*.5)*h-e.offsetHeight,118,h)|0}px)`}
  ren.render(S3,cam)}
const PK=V(-.004,.02,.03),qa=new T.Quaternion(),qb=new T.Quaternion(),Eu=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ')),GP={m0:[V(-.165,-.36,-.52),Eu(-.75,.45,-.5)],m1:[V(-.02,-.17,-.6),Eu(-.62,.1,-.06)],mT:[V(0,-.1,-.8),Eu(-.9,0,0)],h0:[V(.27,-.42,-.5),Eu(-.9,-.3,.35)],hT:[V(.12,-.02,-.62),Eu(-1.2,.1,.1)]};let reach=0;
// 手套：球快到就伸出去，接到後球在手套裡，觸殺時往前伸；傳球時右手甩出去
function hands(){let b,near=0;if(phase==='pop')near=hyp(W.x-W.bx,W.y-W.by)<2.4&&W.t>W.T-.5;else if(phase==='home')near=!W.has&&W.t>W.T-.35&&W.t<W.T*1.35&&hyp(W.x-W.bx,W.y-W.by)<2.4;else near=!W.has&&hyp(W.x-W.ball[0],W.y-W.ball[1])<2.6&&W.ball[2]<2.6;
  reach+=((near?1:W.has&&!W.th?.3:0)-reach)*.22;const wd=cl(cam.aspect/.5,.85,1.6),tg=W.lu>0||W.out?1:0,sw=W.th?Math.sin(cl((W.t-W.th)/.4)*Math.PI):0,bob=Math.sin((W.ph||0)*2.6)*.012;
  mitt.visible=hand.visible=true;mitt.scale.setScalar(1);tv.lerpVectors(GP.m0[0],GP.m1[0],reach);tv.x*=1+(wd-1)*(1-reach);tv.y+=bob-sw*.1;qa.slerpQuaternions(GP.m0[1],GP.m1[1],reach);if(tg){tv.lerp(GP.mT[0],.8);qa.slerp(GP.mT[1],.8)}
  mitt.position.copy(tv).applyMatrix4(cam.matrixWorld);mitt.quaternion.copy(cam.quaternion).multiply(qa);
  tv.copy(GP.h0[0]);tv.x*=wd;tv.y-=bob;tv.lerp(GP.hT[0],sw);qb.slerpQuaternions(GP.h0[1],GP.hT[1],sw);hand.position.copy(tv).applyMatrix4(cam.matrixWorld);hand.quaternion.copy(cam.quaternion).multiply(qb);
  if(W.has&&!W.th){ball.visible=true;trl.visible=shd.visible=false;ball.position.copy(PK).applyQuaternion(mitt.quaternion).add(mitt.position);ball.scale.setScalar(1)}}
// 落點箭頭，和外野守備同一個
function guide(){const g=W.has||W.end||W.th||W.hold?null:phase==='field'?(W.force?[W.ax,W.ay]:W.ball):[W.bx,W.by];vis('comp',!!g);if(!g)return;const x=g[0]-W.x,y=g[1]-W.y,d=hyp(x,y),on=d<(phase==='pop'?CFG.cat.popR[dif()]*.75:1),e=$('comp');e.firstElementChild.style.display=on?'none':'';e.firstElementChild.style.transform=`rotate(${wrap(Math.atan2(x,y)-(W.yaw||0))}rad)`;txt(e.lastElementChild,on?'站好等球':d<9.5?d.toFixed(d<3?1:0)+' 公尺':Math.round(d)+' 公尺')}
function topField(){const b=W.ball,u=W.t/W.T;ringG.visible=!W.has;ringG.position.set(W.force?W.ax:b[0],.05,-(W.force?W.ay:b[1]));ringG.scale.setScalar(W.force?1.4+cl(1-u)*1.4:1.2);if(!W.has||W.th)setBall(b[0],b[1],b[2],1.6);
  if(!W.force&&!W.has&&W.t<.1)return;const R=teams[1].R;let k=0;const go=(f,arr,wt)=>{const x=f+cl((W.t-wt)/(arr-wt)),[a,c]=rpos(Math.min(3.999,x)),[d,e]=rpos(Math.min(3.9999,x+.02));put(R[k++],a,c,d,e,x<f+1?1:0)};
  go(0,W.arr[1],.45);const B=W.b0??=[...S.bases];B.forEach((x,i)=>{if(!x)return;if(W.force)go(i+1,i===2?W.home:W.arr[1]-.3,.1);else if(W.arr[i+2]||i===1&&!B[2])go(i+1,W.arr[i+2]||4,.1);else{const[a,c]=rpos(i+1);put(R[k++],a,c+.8,0,0,0)}})
  teams[1].F.forEach((q,i)=>{if(i<4){const h=W.n===i+1&&W.th||i<3&&W.t>1?B4[Math.min(3,i+1)]:FP[i];if(i<3)put(q,mix(FP[i][0],h[0],cl(W.t-.6)),mix(FP[i][1],h[1],cl(W.t-.6)),b[0],b[1],W.t>.6&&W.t<1.6?1:0)}})}
// 打出去的球現在在哪：先照軌跡飛，守備員接到後拿在手上，再傳出去
function hitBall(tr){const t=H.t,Q=H.b.P,i=Math.min(Q.length-1,t/DT|0);if(tr)H.pv=null;if(H.foul||!H.R||H.R.k==='hr'){if(tr)H.pv=Q[Math.max(0,i-6)];return Q[i]}const R=H.R;if(i<R.j){if(tr&&i<Q.length-1)H.pv=Q[Math.max(0,i-6)];return Q[i]}
  const p=H.pos[R.f];if(!H.th)return[p[0],p[1],1.5];const g=(a,b,t0)=>{const d=D2(a,b),u=cl((t-t0)/(d/33)),f=u=>[mix(a[0],b[0],u),mix(a[1],b[1],u),1.6+Math.min(6,d*.06)*4*u*(1-u)];if(tr&&u<1)H.pv=f(Math.max(0,u-.08));return[f(u),u,t0+d/33]};
  const a=g(p,B4[R.to],H.th);if(R.k==='dp'&&a[1]>=1)return g(B4[2],B4[1],a[2]+.3)[0];return a[0]}

/* ==================== 記分板與結算 ==================== */
let hs='';function hud(){if(!S)return;const d=(n,m,c)=>Array.from({length:m},(_,i)=>`<i class="${i<n?c:''}"></i>`).join(''),g=game(),B=S.bases,
  s=[S.tn?`${S.tn[0]} <b>${S.us}</b>　${S.tn[1]} <b>${S.opp}</b>`:g?`${S.inn} 局${bat()?'下':'上'}　我 <b>${S.us}</b>　敵 <b>${S.opp}</b>`:`第 ${Math.min(total(),S.n+1)} / ${total()} 球　<b>${S.pts}</b> 分`,g&&A?(S.tn?`<span>${S.inn}${bat()?'下':'上'}</span>`:'')+(bat()?`<span>壞 ${d(A.b,3,'b')}</span><span>好 ${d(A.s,2,'s')}</span>`:'')+`<span>出局 ${d(S.outs,2,'o')}</span>`:PRAC[opt.side][S.key]?.n||'',
   '<path d="M29 7L49 27L29 47L9 27Z" fill="none" stroke="#17324a" stroke-width="3"/><rect x="24.5" y="42.5" width="9" height="9" fill="#17324a"/>'+[[49,27],[29,7],[9,27]].map(([x,y],i)=>B[i]?`<circle cx="${x}" cy="${y}" r="6" fill="#ff5a45" stroke="#17324a" stroke-width="2"/>`:'').join(''),
   bat()?`投手 <b>${S.arm?.n}</b>　火氣 ${d(S.rage,3,'on')}`+(g&&A?`　打者 <b>${A.who}</b>`:''):g&&A?`打者 <b>${A.who}</b>　${A.h.s}`:''];const k=s.join('|')+(phase==='card');if(k===hs)return;hs=k;$('lsc').innerHTML=s[0];$('lcn').innerHTML=s[1];$('lsb').querySelector('svg').innerHTML=s[2];$('lop').innerHTML=s[3];vis('lop',!!s[3]&&phase!=='card')}
function over(){const g=game(),win=g&&S.us>S.opp,n=Math.max(1,S.n),avg=S.pts/n,tot=Math.round(S.pts+(win?50:0)),G=CFG.grade[opt.side],gr=avg>=G[0]?'S':avg>=G[1]?'A':avg>=G[2]?'B':'C',b=store.get('best',{}),k=g?(bat()?'gb9':'gc10'):'p_'+(bat()?'b_':'c_')+S.key,rec=!b[k]||tot>b[k].p,st=S.st,c=k=>st[k]||0;if(rec){b[k]={p:tot,g:gr};store.set('best',b)}if(g)X.record(bat()?'BAT':'C',tot,gr);
  const bars=(t,v,m)=>`<div class="pt"><span>${t}</span><u><i style="width:${Math.round(cl(v/n/m)*100)}%"></i></u><em>${Math.round(v/n)} / ${m}</em></div>`,lab=bat()?[['選球',30],['擊球',30],['結果',40]]:[['接球',40],['傳球',40],['反應',20]];
  const s=bat()?`安打 ${c('h')}　全壘打 ${c('hr')}　保送 ${c('bb')}　三振 ${c('k')}　打點 ${c('rbi')}　衝投手丘 ${c('rush')}`:`阻殺 ${c('cs')}　牽制 ${c('pk')}　本壘觸殺 ${c('tag')}　本壘封殺 ${c('fh')}　雙殺 ${c('dp')}　短打出局 ${c('bu')}　接高飛 ${c('pop')}　擋球 ${c('blk')}`,key=S.key,low=S.low;
  M='menu';clear();toast('');$('sit').hidden=true;X.enter('over');$('over').innerHTML=`<h2>${g?(win?(S.walk?'再見勝利，':'贏球，'):S.us===S.opp?'平手，':'輸球，')+S.us+'：'+S.opp:PRAC[opt.side][key].n.replace('練習','')+'練習結束'}</h2><div class="panel box"><div class="score"><div><p>${bat()?'打擊':'捕手'}總分</p><strong>${tot}</strong><p>${win?'含贏球加分 50。':''}平均每${g?'個打席':'次'} ${Math.round(avg)} 分。${rec?'新紀錄！':'最高 '+b[k].p}</p></div><div class="gr">${gr}</div></div>
  ${lab.map((l,i)=>bars(l[0],S.sum[i],l[1])).join('')}<p><b>${s}</b></p>${low.v<60?`<p>最可惜的是${low.n}（${low.v} 分）：${low.h.replace(/[！…]/g,'')}。</p>`:''}<button class="big" id="again">再來一次</button><button class="big alt" data-home>回主選單</button></div>`;
  $('again').onclick=()=>begin(key);show('over');cheer(win?1:.3);S=null;P=null}

/* ==================== 操作 ==================== */
const press=()=>{if(phase==='card'||phase==='res')return skip();if(bat())return swingNow(); if(phase==='fly')blockNow();else if(phase==='steal')stealThrow();else if(phase==='home')tagNow()};
$('lgo').onpointerdown=e=>{e.preventDefault();X.snd();press()};$('lta').onpointerdown=e=>{e.preventDefault();X.snd();taunt()};for(const i of['lth','lpad'])$(i).onpointerdown=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;e.preventDefault();X.snd();(i==='lth'?stealThrow:padThrow)(+b.dataset.n)};$('lch').onclick=e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.i)};
const aimV=()=>['wait','wind','fly'].includes(phase);let drag=null;const topV=()=>['pop','home','field'].includes(phase);
// 觸控用相對拖曳，手指不會擋到準星；滑鼠直接指到哪瞄到哪，按下就揮棒
function ptr(t,e){const f=$('c').clientHeight;if(topV())return true;
  const d=bat()?4.2:2.55,s=2*d*Math.tan(cam.fov*Math.PI/360)/f;
  if(t==='down'){if(phase==='card'||phase==='res'){skip();return}if(!bat())return;if(e.pointerType==='mouse'){if(bat())press();return}drag={id:e.pointerId,x:e.clientX,y:e.clientY};try{$('c').setPointerCapture(e.pointerId)}catch{}}
  else if(t==='move'){if(e.pointerType==='mouse'){if(M!=='play'||lastV!=='plate'||!bat())return;tv.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,.5).unproject(cam).sub(cam.position);const k=(cam.position.z-(bat()?0:.45))/-tv.z;cur.x=cam.position.x+tv.x*k;cur.z=cam.position.y+tv.y*k;return}
    if(drag?.id===e.pointerId){cur.x+=(e.clientX-drag.x)*s*1.3;cur.z-=(e.clientY-drag.y)*s*1.3;drag.x=e.clientX;drag.y=e.clientY}}
  else if(drag?.id===e.pointerId)drag=null}
return{CFG,PRAC,cur,step,draw,begin,ptr,press,taunt,choose,sea,cast:{arm,hitter,mask,mitt,hand,club,crew},US,ARMS,HIT,throwTo:n=>phase==='steal'?stealThrow(n):padThrow(n),
  get brawl(){return!!brawl},
  on(v){on=v;own.visible=v;if(v)crew();clear();hideAll();M='menu';S=null;P=null;brawl=null;timers=[];sayT=0;flash=0;setArm();if(v){DG.on(false);root.visible=true}},
  show(v){el.hidden=!v;drag=null},
  key(e){if(e.code==='Space'||e.code==='KeyJ'){e.preventDefault();press()}const n=+(/^Digit([1-5])$/.exec(e.code)||[])[1];if(n&&phase==='ask')choose(n-1);else if(n&&n<4&&phase==='steal'){if(n===W.r||n===W.r+1)stealThrow(n)}else if(phase==='field'){if(n&&n<4)padThrow(n);else if(n)padThrow(0)}if(e.code==='KeyT'||e.code==='KeyF')taunt()},
  get s(){return{M,S,phase,ph,A,P,H,W,swing}}};
};
