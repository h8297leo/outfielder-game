/* 生涯模式的職棒：球季、明星賽、季後賽、合約、花錢、變老、退休和名人堂。career.js 呼叫 makePro(K)，K 是生涯共用的存檔和工具。
   一季 30 場，每 3 場挑最有戲的一場自己打，其他用隱藏能力和你自己打的成績算。隱藏能力絕對不顯示在畫面上。 */
window.makePro=function(K){
const SP=window.makeSpend({K,X:K.X});/* 花錢那一頁，在 spend.js */
const{X,CFG:C0,TR,CL,NM,F8,PN,AW,NICK,V,HD,TN}=K,{opt,$,rnd,pick,cl,show,toast,cheer,sfx,DG,DL,SN,SX}=X;

/* ==================== 可以調整的數值 ==================== */
const CFG={
  nat:{cap:[35,.1],trust:[70,.03],bro:.7,foe:-1,ej:-.7,bad:-.5,bn:-3,max:4,good:2}, // 高中做人好不好，當成能力多了或少了多少來算能不能一畢業就先發，能力為主、這個為輔（作者定的）：帶隊、教練信任（各是 [從多少算起, 倍率]）、好兄弟、死對頭、被驅逐、打隊友、愛坐板凳，最多 max
  two:{ab:6,avg:.25,o:12,ra:3}, // 兼做另一邊的替補，一季打幾個打數、打擊率多少，或拿幾個出局數、每 5 局丟幾分以內，隔年才能先發
  games:30,every:3,star:15,innings:5,starInn:3,   // 一季幾場、每幾場自己打一場、第幾場後明星賽、局數
  semi:2,final:3,                                 // 準決賽和總決賽要贏幾場
  age:19,old:35,max:45,                           // 第一季幾歲、幾歲起可能沒人續約、最多打到幾歲
  pay:{base:120,pw:2.1,k:.16},top:5000,    // 年薪行情：底薪、成績的次方和倍率，再乘球隊多有錢；聯盟最高年薪。怎麼談在 deal.js
  fine:20,fine2:10,                               // 被驅逐、亂揍裁判的罰款（萬元）
  wear:{bl:1.8,bw:.4,hbp:.6,pit:.7,back:2,mass:10,year:1,old:.75,rest:14}, // rest 年輕時每年冬天自己會恢復，36 歲後沒有； 身體耗損：打輸架、打贏架、被砸、先發投球、閃到腰；推拿師傅恢復多少；每年、32 歲後每多一歲
  trait:{rate:.35,up:13,down:-9},                 // 三圍以外的特性，每年往這一季的表現靠近多少，最多加減多少。有做到的只加不減
  brawl:{fan:3,per:3,max:45},                     // 35 歲後愛看打架的球隊有幾隊，近兩季每打贏一場架多想要你幾分，最多幾分
  vote:{kind:55,nick:.02,nickM:.16,bro:.03,broM:.15,foe:.04,foeM:.12,fan:.3}, // 你的票：特性多高算有個性、每個綽號、好兄弟、死對頭加減多少和上限、事件卡的球迷票
  hand:{k:.85,old:.7,idle:.95,full:10,ab:15,o:30}, // 系統幫你打時，打到你自己打的成績的幾倍（作者定的）；每過一季，以前的成績比重剩多少、那一季都沒自己打時剩多少、自己打滿幾場算一整季；累積幾個打數、幾個出局數時，和隱藏能力各算一半
  skip:{rel:.2,ace:.012,bad:.01},           // 自動打半季：投手沒先發那天後援的機率、比平均好（差）一分少（多）丟分的機率
  clo:.6,rel:[.8,.25],                      // 小幅領先時，每隊固定的終結者出來關門的機率；玩家選後援時，自動打的比賽上場的機率 [差 3 分以內, 差更多]
  derby:5,lose:.25,seats:12                                // 全壘打大賽每個人幾次出局、自動打的全壘打被接走的比例、每區明星賽野手和投手人數
};
/* 花錢：前 USE 類是有功能的，在「花錢」買，名單和效果都在 spend.js。後面都是外觀，只在家裡買（house.js），第 5 格是同一格只能用一個 */
const USE=SP.SHOP.length;
const SHOP=[
 ...SP.SHOP,// 收買人心、請人幫忙、嘴砲補習班、亂花錢
 ['穿在身上（只換外觀）',[['neck','粗金項鍊',500,'',  'neck'],['shades','墨鏡',120,'','shades'],['shoeP','螢光粉紅球鞋',80,'','shoe','#ff3fa4'],['shoeY','會發光的黃球鞋',200,'','shoe','#fff23a'],['phone','大耳機',60,'','head'],['prop','螺旋槳',90,'','head'],['crown','皇冠',600,'','head'],['cape','紅披風',150,'','back'],['wing','天使翅膀',700,'','back']]],
 ['球具（只換外觀）',[['batIce','冰棒棍球棒',100,'','bat',['#f3d9a6','#c98f4a'],'pop'],['batHot','熱狗球棒',150,'','bat',['#c4472b','#7e2415'],'hot'],['batGold','金箍棒',900,'','bat',['#ffcf3a','#d8301f'],'rod'],['glOven','隔熱手套',100,'','glove',['#e8554d','#f3efe2'],'oven'],['glPan','平底鍋手套',180,'','glove',['#3a4048','#1d2126'],'pan'],['glCat','招財貓手套',800,'','glove',['#fff4dc','#e0a21c'],'cat'],['batBam','翠竹球棒',120,'','bat',['#8fc75a','#4f8a2c'],'bam'],['batCane','甘蔗球棒',150,'','bat',['#6d3553','#43203a'],'cane'],['batSaus','烤香腸球棒',150,'','bat',['#c2452b','#7d2515'],'saus'],['batCone','三角錐球棒',180,'','bat',['#ff7a1f','#c44f08'],'cone'],['batCandy','糖葫蘆球棒',200,'','bat',['#e0202f','#e9c98f'],'candy'],['glMelon','西瓜手套',180,'','glove',['#3f9d46','#ec4a4f'],'melon'],['glEgg','荷包蛋手套',180,'','glove',['#fffaf0','#ffb81f'],'egg'],['glPine','鳳梨手套',180,'','glove',['#ffc72e','#5f9a35'],'pine'],['baCrk','板球',150,'打球時用的球，只是樣子不同','ball',['#b3202a','#fff3e2'],'crk'],['baDodge','躲避球',200,'打球時用的球，看起來比較大顆','ball',['#ff7a2f','#b8420c'],'dodge',1.45]]],
 ['休息室的座位',X.chairs.LIST.map(([k,n,p])=>[k,n,p,'','chair'])],
 ['交通工具（回家的車庫可以換顏色）',[['car1','機車',30,'🛵','car'],['car2','二手車',150,'🚗','car'],['car7','計程車',250,'🚕','car'],['car8','牽引機',400,'🚜','car'],['car4','敞篷車',600,'🚘','car'],['car9','雞排餐車',700,'🍗','car'],['car10','投手接送車',800,'🧢','car'],['car5','露營車',900,'🚐','car'],['car11','垃圾車',1000,'🚛','car'],['car6','跑車',1500,'🏎️','car'],['car12','消防車',1800,'🚒','car'],['car3','自己的遊覽車',2500,'🚌','car']]]];
// 其他裝飾品和動作在 wear.js。送對象的禮物在 sweet.js
const ITEM=Object.fromEntries([...SHOP.flatMap(x=>x[1]),...K.WX.LIST].map(x=>[x[0],x]));
const CO=['大鬍子','瞇瞇眼','保溫杯','拖鞋','大嗓門','養生','墨鏡','碎碎念','泡茶','紅臉','散步','便當'];
const WEAR=['身體跟新的一樣','早上起床有點痠','全身喀喀作響','靠貼布撐著在打'],wearL=()=>Z().wear>=75?3:Z().wear>=48?2:Z().wear>=22?1:0;
const REC=[['h','安打','鐵支仔',430],['hr','全壘打','大支伯',190],['rbi','打點','送貨仔',460],['sb','盜壘','落跑仔',120],['w','勝投','老金手',110],['bw','打贏的架','角頭師',90],['uo','揍到改判','正義哥',40],['fn','罰款','歹子',900]];

/* ==================== 小工具 ==================== */
const Z=()=>K.Z,me=()=>Z().me.n,hs=(...a)=>K.hash(Z().id+a.map(NAMES.base).join('/')),add=K.add,g3=SX.v;
const mi=()=>Z().T.findIndex(t=>t.f===Z().club),teams=()=>Z().T.map(t=>({...t,q:SN.POOL.find(p=>p.f===t.f).t})),div=i=>i<6?0:1,DIV=['北區','南區'];
const line=()=>Z().sx?.[mi()]?.[me()]||{},ros=i=>Z().ros[i];
// 對手出場的 12 個人：9 個打者，再來是今天的先發、後援、備用投手
const crew=i=>{const r=ros(i),k=Z().g+(Z().po?.n||0);return[...r.slice(0,9),...[0,3,1].map(x=>r[9+(k+x)%6])]};
// 我們隊的先發名單，你站在自己的位置
const nine=i=>{const b=ros(i).slice(0,9);if(i===mi()&&!K.noBat())b[Z().me.pos==='P'?8:F8.indexOf(Z().me.pos)]=me();return b};
const T=(n,p)=>{let k=0;while(n-->0)if(Math.random()<p)k++;return k},lot=(a,f)=>{const W=a.map(f);let q=Math.random()*W.reduce((x,y)=>x+y,0);return a[W.findIndex(x=>(q-=x)<0)]||a[0]},gift=(n,k)=>n&&n===K.ST.rn&&'pcg'.includes(k)?Math.max(K.ST.CFG.gift,hs('v',n,k)):hs('v',n,k);
const news=s=>{if(!Z().news?.includes(s))K.news(s)},wan=n=>n+' 萬';
const coach=()=>CO[mi()]+'總教練';
const mates=()=>Z().mates;

/* ==================== 從選秀接到職棒 ==================== */
function start(){const z=Z(),cs=K.clubs(),US=DL.US;
  z.T=cs.map(c=>({f:c.f,n:c.n,s:c.s,c:c.c,l:c.l,own:c.own?1:0}));
  // 你在賽季模式的球隊用自己的隊友，順序換成和其他隊一樣：先發 9 人、投手 6 人、替補
  z.ros=cs.map(c=>c.own?[...US.slice(0,9),...US.slice(11,17),...US.slice(9,11),...US.slice(17)]:[...c.r]);
  const used=new Set([z.me.n]);z.ros.forEach(r=>r.forEach((n,i)=>{let k=n;for(let q=0;used.has(k);q++)k=q<NM.length?NM[(i*7+q)%NM.length]:n+q;used.add(k);r[i]=k}));
  z.fe={};for(const m of z.mates)if(m.a>=2||m.f>=3||m.foe||m.bro)z.fe[m.n]={a:m.a,f:m.f,h:m.h,bad:m.bad,bro:m.bro||0,foe:m.foe||0,hs:1};
  // 一起被選走的高中同學真的會在那一隊
  for(const p of z.draft?.L||[]){if(p.me)continue;const i=z.T.findIndex(t=>t.f===p.f),old=z.fe[p.n];if(i>=0&&(old||p.foe)&&!used.has(p.n)){z.ros[i][p.foe?3:5+(p.k%3)]=p.n;used.add(p.n)}}
  K.ST.toPro();z.ts=z.T.map((t,i)=>({s:.4+hs('s',t.f)*.3,r:.6+hs('r',t.f)*1.1}));z.py=0;z.wear=0;z.money=(z.bonus||0)+(z.inh||0);z.own={...K.HR.cars(),...(K.HR.fam().length?z.own:{})};z.eq=Object.fromEntries(Object.entries(z.eq||{}).filter(([,v])=>v==='bare'||z.own[v]));z.help={};z.hd={c:{},p:{}};z.pp=[];z.car={};z.seen=[];z.love||={};z.fa0=0;z.cx=[];z.dl=null;z.con={left:1,sal:z.back?100:z.rk?.sal||120+Math.round((z.bonus||0)*.4),cl:z.rk?.cl||'',v:z.rk?.v||1};z.stage='pro';const na=nature(),rd=K.SK.ready(na),top=Math.random()<rd;z.trust=top?50:z.back?20:20+(4-(z.pick?.r||3))*3;/* 夠強才會第一季就固定先發，其他人先坐板凳贏得信任 */z.wk=0;z.G=null;join(z.club);season();LV.grad();news(top?na>=CFG.nat.good?'總教練：「你高中隊友打電話來，說你人很好，還會請客。今天就先發！」':'總教練：「新來的，今天就先發，不要緊張。」':rd>.2&&na<0?'總教練：「你很會打球，但是你高中教練跟我講了一整晚你的事。先坐板凳，把脾氣收一收。」':'總教練：「新來的，先坐板凳，順便幫大家提行李。」')}
function mk(n,p){const o=Z().fe[n];return{n,p,a:o?.a||0,f:o?.f||0,h:o?.h||0,bad:o?.bad||0,bro:o?.bro||0,foe:o?.foe||0}}
const keepF=m=>{if(m.a>=2||m.f>=2||m.foe||m.bro)Z().fe[m.n]={a:m.a,f:m.f,h:m.h,bad:m.bad,bro:m.bro||0,foe:m.foe||0};else delete Z().fe[m.n]},sync=()=>mates().forEach(keepF);
const slotP=i=>i<9?F8[i]:i<15?'P':'B';
function join(f){const z=Z();if(z.T.some(t=>t.f===z.club)&&z.py)sync();z.club=f;if(!z.seen.includes(f))z.seen.push(f);z.mates=ros(mi()).slice(0,21).map((n,i)=>mk(n,slotP(i)));K.mods()}
// 換隊：這一季的成績跟著走
function move(f){const z=Z(),a=mi(),L=z.sx?.[a]?.[me()];if(L)delete z.sx[a][me()];join(f);if(L)z.sx[mi()][me()]=L}
function swap(i,a,j,b){const z=Z(),n=ros(i)[a],m=ros(j)[b],w=mi();for(const[k,x,o,s]of[[i,a,m,n],[j,b,n,m]]){ros(k)[x]=o;const L=z.sx?.[k]?.[s];if(k===w&&x<21){keepF(mates()[x]);mates()[x]=mk(o,slotP(x))}}
  const p=z.sx?.[i]?.[n],q=z.sx?.[j]?.[m];if(z.sx){delete z.sx[i][n];delete z.sx[j][m];if(p)z.sx[j][n]=p;if(q)z.sx[i][m]=q}return[n,m]}

const sub=(i,k,n)=>{ros(i)[k]=n;if(i===mi()&&k<21)mates()[k]=mk(n,slotP(k))};// 換掉名單上的一個人

/* ==================== 新的一季 ==================== */
function season(){const z=Z(),uh=z.py?UMPD.healN(UMPD.heal(UMPD.book(z,X.store))):'';if(uh)K.news(uh);if(z.py)K.news(UMPD.rotate(z));handY();z.py++;z.age=CFG.age+z.py-1;z.g=0;z.G=null;z.po=null;z.star=null;z.st=K.st0();z.sx=z.T.map(()=>({}));z.rec=z.T.map(()=>({w:0,l:0,t:0}));z.tm=z.T.map(()=>({rs:0,ra:0}));z.ph='reg';z.blk={};z.au=0;z.met=0;z.soc=1;z.wk=0;z.tr1=0;z.warn=0;z.lg=[];LV.seasonS();K.cards().season();AL.begin();
  z.ts.forEach((t,i)=>{if(z.py>1)t.s=cl(t.s+rnd(-.09,.09)+(.55-t.s)*.15,.36,.74)});DE.wage();
  // 同區 5 隊各 4 場，另一區 6 隊共 10 場
  const w=mi(),A=z.T.map((_,i)=>i).filter(i=>i!==w),same=A.filter(i=>div(i)===div(w)),far=K.shuf(A.filter(i=>div(i)!==div(w)));{/* 宿敵在另一區的話，也一定會碰到兩次 */const r=K.ST.rn?far.indexOf(K.ST.team()):-1;if(r>3)far.unshift(...far.splice(r,1))}z.sch=K.shuf([...same,...same,...same,...same,...far,...far.slice(0,4)]);plan();K.mods()}
/* 每 3 場挑一場自己打 */
function hot(k){const z=Z(),o=z.sch[k],r=ros(o),L=[];if(!k)L.push([12,'開幕戰']);if(k===CFG.games-1)L.push([4,'例行賽最後一場']);
  if(K.ST.rn&&o===K.ST.team())L.push([z.sch.slice(0,k).filter(x=>x===o).length<3?13:7,'宿敵'+K.ST.rn+'在對面等你']);const f=r.find(n=>z.fe[n]?.foe);if(f)L.push([8,'死對頭'+f+'在對面等你']);if(z.py>1&&z.pp.at(-1).f!==z.club&&z.pp.at(-1).f===z.T[o].f)L.push([9,'對手是你的老東家']);
  const b=r.find(n=>z.fe[n]?.bro);if(b)L.push([4,'以前的好兄弟'+b+'在對面']);
  if(k>=21){const R=rank(div(mi())),p=R.indexOf(mi());if(p<4)L.push([p===R.indexOf(o)+1||p===R.indexOf(o)-1?7:5,'搶季後賽的關鍵戰'])}
  const t=R1(o);if(t===0&&z.g>5)L.push([3,'對手是分區第一名']);return L.sort((a,b)=>b[0]-a[0])[0]||[0,'']}
const rate=i=>{const r=Z().rec[i],n=r.w+r.l+r.t;return n?(r.w+r.t/2)/n:0},rank=d=>Z().T.map((_,i)=>i).filter(i=>div(i)===d).sort((a,b)=>rate(b)-rate(a)||(Z().tm[b].rs-Z().tm[b].ra)-(Z().tm[a].rs-Z().tm[a].ra)||a-b),R1=i=>rank(div(i)).indexOf(i);
function plan(b=Math.floor(Z().g/CFG.every)*CFG.every){const z=Z(),L=[0,1,2].map(i=>b+i).filter(k=>k>=z.g&&k<CFG.games).map(k=>{const h=hot(k);return[h[0]+Math.random()*3,k,h[1]]}).sort((x,y)=>y[0]-x[0])[0];z.blk=L?{b,k:L[1],t:L[2]}:{b,k:CFG.games,t:''}}

/* ==================== 你的隱藏能力和手感 ==================== */
/* 你在職棒自己打的成績，系統打的不算。存檔的 hd：c 是這一季、p 是以前的，每過一季比重變小，所以越近的球季越重要（作者定的）。
   舊存檔沒有 hd：z.tot 只記自己打的比賽，扣掉高中就是職棒自己打的；分不出是哪一季，就當成平均分在每一季 */
const HK=['g','ab','h','hr','po','pr','pk'];
function hand(){const z=Z();if(z.hd)return z.hd;const C=CFG.hand,o=z.hs||{},c={},p={},hs=k=>g3(o,{po:'o'}[k]||k),n=z.pp.length-(z.pp.at(-1)?.y===z.py?1:0);let f=0;for(let i=1;i<=n;i++)f+=C.old**i/n;
  for(const k of HK){c[k]=z.st?.[k]||0;p[k]=Math.max(0,(z.tot[k]||0)-hs(k)-c[k])*f}return z.hd={c,p}}
// 換季
function handY(){const d=hand(),C=CFG.hand,f=cl(1-(1-C.old)*(d.c.g||0)/C.full,C.old,C.idle);for(const k of HK)d.p[k]=((d.p[k]||0)+(d.c[k]||0))*f;d.c={}}
// 自己打的累積成績。w 是可信度：場次少的時候靠隱藏能力，打得越多越照你自己的成績
const handN=k=>{const d=hand();return(d.c[k]||0)+(d.p[k]||0)},handW=(n,k)=>n*n/(n*n+k*k);
function odds(){const z=Z(),a=z.ab,C=CFG.hand,w=1-z.wear*.0012-Math.max(0,z.age-33)*.008,h0=(.2+a.bat*.0013)*w,p0=(.05+K.SK.hitP()*.0028)*w,n=handN('ab'),u=handW(n,C.ab),f=(k,x)=>u*C.k*handN(k)/(n||1)+(1-u)*x,h=cl(f('h',h0),.1,.85);
  return{h,hr:cl(f('hr',h0*p0)/h,.01,.95),bb:.06+a.eye*.0009,k:.36-a.eye*.0016}}
function roll(){const o=odds();if(Math.random()<o.bb)return'bb';if(Math.random()<o.h)return Math.random()<o.hr?'hr':(q=>q<.22?'d2':q<.22+K.d3(me())?'d3':'h')(Math.random());return Math.random()<o.k?'k':'out'}
const fightP=()=>cl(.3+(K.fightN('s')+K.fightN('d')+K.fightN('m'))/300*.6,.3,.9);

/* ==================== 一場自己打的比賽：每個人的紀錄 ==================== */
// g.bx = [我們, 對手]，每個球員一份 stats.js 的代號，另外 bp 是打架積分、fc fs 是守備次數和分數
function gameOn(g){const z=Z();g.bx=[{},{}];g.po=z.ph==='po'?1:0;g.ms=(z.ts[mi()].s-.5)*.2;g.N=CFG.innings;if(z.age>=45)g.slow=.86;const h=hot0(g.opp);g.riv=h?1:0;if(h)g.rage=Math.min(2,(g.rage||0)+1);LV.gameOn(g);g.xf=0;XG=g;SP.gameOn(g);XG=null;
  if(g.po&&!g.pin&&!g.first&&!z.bn&&z.trust>=20){/* 季後賽一定先發 */const i=g.line.indexOf(g.old);if(g.nb&&g.pos==='P'){if(!g.job){g.in=g.first=1;g.pit=me()}}else if(i>=0&&!g.line.includes(me())){g.line[i]=me();g.in=1;g.first=1;g.bench.unshift(g.old);if(g.pos==='P'&&!g.job)g.pit=me()}}}
// 高中一路做人好不好，正的是大家都說你好話
function nature(){const z=Z(),N=CFG.nat,t=z.tot||{},M=z.mates||[],f=(v,[a,b])=>(v-a)*b;return cl(f(z.ab.cap,N.cap)+f(z.trust,N.trust)+M.filter(m=>m.bro).length*N.bro+M.filter(m=>m.foe).length*N.foe+(t.ej||0)*N.ej+(t.bad||0)*N.bad+(z.bn?N.bn:0),-N.max,N.max)}
const hot0=i=>ros(i).find(n=>Z().fe[n]?.a>=3);
const G1=(g,s,n,o)=>SX.add(g.bx[s],n,o),foeP=g=>K.foeArm(g);
function plus(i,n,v){const g=Z().G;if(!g?.bx)return;const s=i===mi()?0:1,u=v[8]||0,o={bp:v[3],uo:u>0?u:0,ux:u<0?-u:0};if(s||n!==me())Object.assign(o,{h:v[0],hr:v[1],rbi:v[2],fc:v[4],fs:v[5],ab:v[9],sb:v[11]});G1(g,s,n,o)}
// 打架統計，s 是 0 我們、1 對手
function fight(s,n,d){const g=Z().G;if(g?.bx)G1(g,s,n,d)}
// 明星賽打架榜上那個人是哪一隊的。全部打完才顯示
const who=n=>{const i=Z().T.findIndex((_,i)=>ros(i).includes(n)||n===me()&&i===mi());return i<0?{s:'裁判'}:{s:Z().T[i].n,me:n===me()}},fiH=()=>SX.starH(Z().star?.fi,who);
const KEY={三振:'k',保送:'bb',二壘安打:'d2',三壘安打:'d3'};
function sim(g,h,n,w,runs,outs){const s=h?0:1,k=KEY[w],hit=/安打|全壘打/.test(w);G1(g,s,n,{pa:1,[k||'x']:k?1:0});G1(g,1-s,h?foeP(g):g.pit,{bf:1,o:outs,pr:runs,pk:k==='k'?1:0,pbb:k==='bb'?1:0,ph:hit?1:0,phr:w==='全壘打'?1:0})}
function autoBat(g){const r=roll(),t=g.t,a=g.us,o=g.outs,u=g.au||={ab:0,h:0,hr:0};/* 這一場系統幫你打的打席，不算你自己打的 */t.pa++;if(r==='bb'){t.bb++;K.force(g,'us')}else{t.ab++;u.ab++;if(r!=='k'&&r!=='out')u.h++;if(r==='hr')u.hr++;if(r==='k'||r==='out'){g.outs++;if(r==='k')t.k++}else{t.h++;if(r==='hr')t.hr++;if(r==='d2'||r==='d3'){G1(g,0,me(),{[r]:1});add(t,r)}K.adv(g,{h:1,d2:2,d3:3,hr:4}[r],'us')}}
  const q=g.us-a;t.rbi+=q;K.arms(g,1,g.outs-o,q,r==='k'?1:0);G1(g,1,foeP(g),{bf:1,o:g.outs-o,pr:q,pk:r==='k'?1:0,pbb:r==='bb'?1:0,ph:/^(h|d2|d3|hr)$/.test(r)?1:0,phr:r==='hr'?1:0});g.news.push(me()+{bb:'保送',k:'三振',out:'出局',h:'一壘安打',d2:'二壘安打',d3:'三壘安打',hr:'全壘打'}[r]);g.news=g.news.slice(-3);g.ord++}
function bat(g,S,A,runs,outs,su){const e=A.end,b=A.R?.bases,hit=e==='hit'||e==='hr';if(!su&&e==='hr')LV.hr(g);if(!su&&e==='hit')G1(g,0,me(),{d2:b===2?1:0,d3:b===3?1:0});if(!su&&A.sac)G1(g,0,me(),{sf:1});G1(g,1,foeP(g),{bf:A.nob?0:1,o:Math.max(0,outs),pr:Math.max(0,runs),ph:hit?1:0,phr:e==='hr'?1:0,pk:e==='k'?1:0,pbb:e==='bb'||e==='cs'&&!A.nob?1:0,phb:e==='hbp'||e==='rush'?1:0})}
// 突發事件和盜壘出局，算在當時的投手身上
function ev(g,o,b){G1(g,g.half?1:0,g.half?foeP(g):g.pit,o);if(b)G1(g,g.half?0:1,b,{pa:1,ab:o.pbb?0:1,h:o.ph,k:o.pk,bb:o.pbb})}
// L 是每個投手各抓幾個出局、丟幾分，見 career.js 的 parts()
function foe(g,S,A,n,runs,outs,L){let k,err=0;if(A){const e=A.end;if(e==='hbp'&&S.st.hbp)g.t.hbp=Math.max(0,g.t.hbp-S.st.hbp);k=A.nob?'':e==='k'?'k':e==='bb'?'bb':e==='hbp'?'hb':!A.bto?'out':A.er?'er':A.hit||!A.bo?['','1b','2b','3b','hr'][A.bto]:'out';err=A.er?1:0}
  else{const q=S.play,b=q?.mv.find(m=>!m[0])?.[1]??0;err=q&&(q.eu||q.et!==undefined)?1:0;k=!q?'out':q.hr?'hr':!b?(q.ca||q.inf?'out':'1b'):q.inf&&err?'er':q.inf&&outs>0&&!q.ca?'out':['','1b','2b','3b','hr'][b];if(q?.eu)G1(g,0,me(),{e:1})}
  runs=Math.max(0,runs);outs=Math.max(0,outs);const hit=/^(1b|2b|3b|hr)$/.test(k);if(k)G1(g,1,n,{pa:1,ab:k==='bb'||k==='hb'?0:1,h:hit?1:0,d2:k==='2b'?1:0,d3:k==='3b'?1:0,hr:k==='hr'?1:0,k:k==='k'?1:0,bb:k==='bb'?1:0,hb:k==='hb'?1:0,rbi:err?0:runs});
  for(const[p,o,r,f]of L)G1(g,0,p,{o,pr:r,...(f?{bf:k?1:0,ph:hit?1:0,phr:k==='hr'?1:0,pk:k==='k'?1:0,pbb:k==='bb'?1:0,phb:k==='hb'?1:0}:{})})}
// 打完：得分、勝敗、守備補齊
const fineG=t=>SP.due(t.ej*CFG.fine+(t.uk-t.ukr)*CFG.fine2);// 請了律師會打折
function closeG(g){const t=g.t,z=Z(),m=me(),w=g.us-g.th;if(g.in||t.pa)G1(g,0,m,{g:1,pa:t.pa,ab:t.ab,h:t.h,hr:t.hr,bb:t.bb,k:t.k,rbi:t.rbi,sb:t.sb,cs:t.sx,hb:t.hbp,bw:t.bw,bl:t.bl,sl:t.sl,ej:t.ej,fn:fineG(t)+(g.xf||0),fc:t.fn,fs:t.fp,ch:t.fn});
  g.line.forEach((n,i)=>{if(n!==m)G1(g,0,n,{g:1,ch:i<8?1:0,fc:i<8&&Math.random()<.6?1:0});});K.crewG(g).slice(0,9).forEach((n,i)=>G1(g,1,n,{g:1,ch:i<8?1:0,fc:i<8&&Math.random()<.6?1:0}));
  for(const s of[0,1]){const D=g.bx[s];let left=s?g.th:g.us;for(const n in D){const q=D[n];q.pa=Math.max(q.pa||0,(q.ab||0)+(q.bb||0)+(q.hb||0));if(q.fc&&n!==m)q.fs=q.fc*fieldQ(n);const r=Math.min(left,q.hr||0);if(r){q.r=r;left-=r}}
    const on=[];for(const n in D){const q=D[n];for(let i=(q.h||0)-(q.hr||0)+(q.bb||0)+(q.hb||0);i-->0;)on.push(n)}while(left-->0)G1(g,s,on.length?on.splice(Math.random()*on.length|0,1)[0]:lot(Object.keys(D),n=>D[n].pa||0),{r:1});
    const P=Object.keys(D).filter(n=>D[n].bf||D[n].o);P.forEach(n=>D[n].pg=1);if(g.pb){/* 照上場順序 */const at=n=>g.pb[s].findIndex(x=>x[0]===n);P.sort((a,b)=>at(a)-at(b))}else if(!s&&g.rel)P.sort((a,b)=>(a===m)-(b===m));if(P.length){const a=P[0];D[a].gs=1;if(P.length<2){D[a].cg=1;if(!(s?g.us:g.th))D[a].sho=1}}const mine=s?-w:w;if(g.pb){const q=K.result(g);for(const k of['w','l','sv'])if(D[q[k]]&&P.includes(q[k]))D[q[k]][k]=1}else if(mine>0&&P.length){const a=P.slice().sort((x,y)=>(D[y].o||0)-(D[x].o||0))[0];D[a].w=1;const l=P.at(-1);if(l!==a&&mine<4)D[l].sv=1}else if(mine<0&&P.length)D[P.slice().sort((x,y)=>(D[y].pr||0)-(D[x].pr||0))[0]].l=1}}
const fieldQ=n=>cl(58+gift(n,'g')*28+rnd(-20,20),0,100);

/* ==================== 模擬的比賽 ==================== */
// i 隊打一場得 R 分：打者的紀錄。mine 是你自己已經算好的那一行
const ext=(n,p)=>{const q=Math.random();return{d2:q<p?1:0,d3:q>=p&&q<p+K.d3(n)?1:0}};
function box(i,R,mine){const D={},A=(n,o)=>SX.add(D,n,o),b=nine(i),bs=mine?b.filter(n=>n!==me()):b,rv=(n,k)=>n===K.ST.rn?K.ST.CFG.pro[k]:1,pw=n=>(.35+gift(n,'p')**4*2.6)*rv(n,'p'),ct=n=>(.85+gift(n,'c')**2*.45)*rv(n,'c');let left=R;if(mine){A(me(),mine);left-=mine.rbi||0}
  while(left>0){if(Math.random()<.3){const k=Math.min(left,pick([1,1,1,2,2,3]));A(lot(bs,pw),{h:1,hr:1,rbi:k});left-=k}else{const n=lot(bs,ct);A(n,{h:1,rbi:1,...ext(n,.3)});left--}}
  for(let k=pick([0,1,1,2,3]);k-->0;){const n=lot(bs,ct);A(n,{h:1,...ext(n,.15)})}
  bs.forEach((n,k)=>{const q=D[n]?.h||0,ab=Math.max(q,k<4?3:2),bb=T(ab,.08),hb=T(ab,.015);A(n,{g:1,ab,bb,hb,k:T(ab-q,.33),pa:ab+bb+hb})});
  const on=[];let r=R;for(const n in D){const h=Math.min(r,D[n].hr||0);if(h)A(n,{r:h});r-=h}for(const n in D)for(let x=(D[n].h||0)-(D[n].hr||0)+(D[n].bb||0)+(D[n].hb||0);x-->0;)on.push(n);while(r-->0){if(!on.length){/* 沒有人在壘上就不會得分，補一次保送 */const n=pick(bs);A(n,{bb:1,pa:1});on.push(n)}A(on.splice(Math.random()*on.length|0,1)[0],{r:1})}
  if(Math.random()<.5)A(lot(bs,n=>.05+gift(n,'s')**4*2),Math.random()<.72?{sb:1}:{cs:1});const q=Math.random();if(q<.16)A(lot(bs,n=>.2+gift(n,'f')**3*2),q<.1?{bw:1,bp:pick([3,4])}:{bl:1,bp:-1});if(Math.random()<.05)A(lot(bs,n=>.1+gift(n,'u')**5*3),Math.random()<.75?{uo:1}:{ux:1,ej:1,fn:CFG.fine});
  b.slice(0,8).forEach(n=>{if(n===me()&&mine)return;const f=Math.random()<.6?1:0;A(n,{ch:1+T(1,.4),fc:f,fs:f*fieldQ(n)})});if(Math.random()<.14)A(pick(b.slice(0,8).filter(n=>n!==me())),{ch:1,e:1});return D}
const SUM=(D,k)=>Object.values(D).reduce((a,x)=>a+(x[k]||0),0);
// 你後援的時候，三圍決定分到多少三振、保送和安打。平均是三分之一
const share=a=>{const A=Z().ab,L=K.SK.lv();return cl(.34+(a==='pk'?K.SK.pitP()-L:a==='pbb'?L-A.ctl:a==='ph'?L-A.spin:0)*.004,.1,.65)};
// 投手：先發投三分之二，後援投完。D 是對手的打擊，own 是你自己有上去投
function hurl(i,D,ra,w,own,hp){const r=ros(i),k=Z().g,P=[r[9+k%6],r[9+(k+3)%6]],out={};if(w>0&&w<4&&r[14]!==P[0]&&Math.random()<CFG.clo)P[1]=r[14];if(own)P[own-1]=me();let x=0;for(let q=ra;q-->0;)if(Math.random()<.62)x++;if(hp)x=own===1?Math.min(ra,hp.pr):ra-Math.min(ra,hp.pr);const y=[{pr:x,o:10},{pr:ra-x,o:5}];for(const[a,b]of[['pk','k'],['pbb','bb'],['phb','hb'],['ph','h']]){const n=SUM(D,b);y[0][a]=T(n,own===1?share(a)+.32:own?1-share(a):.66);y[1][a]=n-y[0][a]}if(hp){/* 你的三振照自己投的算，打者的三振也要對得起來 */const m=y[own-1],q=Math.min(hp.pk,m.o);for(let d=q-m.pk;d;d-=Math.sign(d)){const L=Object.keys(D).filter(n=>d>0?(D[n].ab||0)-(D[n].h||0)>(D[n].k||0):D[n].k>0);if(!L.length)break;const n=lot(L,()=>1);add(D[n],'k',Math.sign(d));m.pk+=Math.sign(d)}}{const n=SUM(D,'hr');SX.even(y);const x=cl(T(n,.66),Math.max(0,n-Math.min(y[1].ph,y[1].pr)),Math.min(n,y[0].ph,y[0].pr));y[0].phr=x;y[1].phr=n-x;y[0].gs=1}
  const wi=w>0?(Math.random()<.7?0:1):-1,li=w<0?(y[1].pr>y[0].pr?1:0):-1;P.forEach((n,q)=>SX.add(out,n,{pg:1,...y[q],bf:y[q].o+y[q].ph+y[q].pbb+y[q].phb,w:wi===q?1:0,l:li===q?1:0,sv:q&&w>0&&w<4&&!wi?1:0,sl:T(1,.12)}));return out}
const RUN=[0,1,1,2,2,2,3,3,4,5,6];
function score(i,j){const f=d=>Math.max(0,pick(RUN)+Math.round(d*3+rnd(-.5,.5))),d=Z().ts[i].s-Z().ts[j].s;let a=f(d),b=f(-d);if(a===b&&Math.random()<.85)Math.random()<.5+d?a++:b++;return[a,b]}
function tally(i,j,a,b,home){for(const[k,x,y,h]of[[i,a,b,home],[j,b,a,!home]]){const r=Z().rec[k],t=Z().tm[k],q=x>y?'w':x<y?'l':'t';r[q]++;t.rs+=x;t.ra+=y;add(t,(h?'h':'a')+q)}}
// 模擬的架：有一隊打架，兩隊都會有人上場。你有沒有上場在 mySim() 就決定好了
function riot(i,j,A,B){const F=[A,B].map(D=>Object.keys(D).find(n=>D[n].bw||D[n].bl));if(!F[0]&&!F[1])return;[i,j].forEach((t,s)=>{const L=F[s]?[F[s]]:[],r=ros(t).filter(n=>n!==me());while(L.length<6)L.push(lot(r.filter(n=>!L.includes(n)),n=>.2+gift(n,'f')**3*2));const D=SX.riot(L);bank(t,D);if(D[me()])for(const k of SX.FK)add(Z().tot,k,D[me()][k]||0)})}
const bank=(i,D)=>{for(const n in D)SX.add(Z().sx[i],n,D[n])};
function match(i,j,[a,b]=score(i,j),ha=Math.random()<.5){const A=box(i,a),B=box(j,b);bank(i,A);bank(j,B);riot(i,j,A,B);bank(i,hurl(i,B,b,a-b));bank(j,hurl(j,A,a,b-a));tally(i,j,a,b,ha)}
// 今天其他隊的比賽
function others(o){const z=Z(),L=K.shuf(z.T.map((_,i)=>i).filter(i=>i!==mi()&&i!==o));for(let i=0;i<L.length;i+=2)match(L[i],L[i+1])}
// 系統幫你投的一場：o 個出局數丟幾分、幾個三振，照你自己投的成績。場次少的時候常常回傳空的，照隱藏能力算
function hillH(o){const n=handN('po'),C=CFG.hand;if(!n||Math.random()>=handW(n,C.o))return null;const r=handN('pr')/n/C.k*o;return{pr:T(40,Math.min(1,r/40)),pk:T(o,handN('pk')/n*C.k)}}
// 你沒有自己操作的一場。au 是自動打半季的時候（投手會先發、教練照樣看勝敗）
function mySim(au){const z=Z(),o=z.sch[z.g],s=au?habit():z.st,n=Math.max(1,s.g),up0=K.starts(),nb=K.noBat(),P0=z.me.pos==='P',jb=P0&&z.job&&!z.bn;let own=jb?2:au&&P0&&up0&&z.g%CFG.every===0?1:up0&&P0&&Math.random()<(au?CFG.skip.rel:.45)?2:0;const ph=nb&&!K.two()&&!own&&!z.bn&&Math.random()<.8,L={g:1,pa:nb?(ph?1:0):up0?pick([2,3,3,3,4]):1},a=z.ab,ev=[];let w=0;const c=k=>L[k]=(L[k]||0)+1;
  for(let i=0;i<L.pa;i++){const r=roll();if(r==='bb')c('bb');else{c('ab');if(r==='k')c('k');else if(r!=='out'){c('h');if(r==='hr'){c('hr');L.rbi=(L.rbi||0)+pick([1,1,2])}else{if(r==='d2'||r==='d3')c(r);if(Math.random()<.3)c('rbi')}}}}
  const on=(L.h||0)-(L.hr||0)+(L.bb||0);if(on&&Math.random()<.05+a.spd*.004+Math.min(.3,(s.sb+s.sx)/n*.4))c(Math.random()<.58+a.spd*.003?'sb':'cs');
  let[us,th]=score(mi(),o);let hp=own===1?hillH(10):null;if(hp)th=hp.pr+T(th,.38);else if(own===1)th=ace(th);us=Math.max(us+T(1,((L.h||0)-.8)*.3),L.rbi||0);if(us===th)us+=Math.random()<.5?1:0;w=Math.sign(us-th);if(jb&&Math.random()>=CFG.rel[Math.abs(us-th)<4?0:1])own=0;if(own===2)hp=hillH(5);
  if(Math.random()<.015+Math.min(.3,(s.bw+s.bl)/n*.35)){if(Math.random()<fightP()){c('bw');L.bp=3;z.wear+=CFG.wear.bw;ev.push('打贏一場架')}else{c('bl');L.bp=-1;hurt(CFG.wear.bl);ev.push('打架打輸了')}}
  if(Math.random()<.012+Math.min(.2,s.uk/n*.25)){UMPD.hit(UMPD.book(z,X.store),pick(UMPD.list(z,'pro')));if(Math.random()<(s.uk?s.ukr/s.uk:.6)*.6+.2){c('uo');ev.push('還揍了一個主審，改判成功')}else{c('ux');c('ej');L.fn=SP.due(CFG.fine+CFG.fine2);pay(L.fn);ev.push('亂揍主審被趕出去，罰 '+wan(L.fn))}}
  if(up0&&z.me.pos!=='P'&&Math.random()<.7){L.fc=L.ch=1;L.fs=cl((s.fn?s.fp/s.fn:58+a.dive*.2)*.7+(58+a.dive*.25)*.3+rnd(-16,16),0,100);if(L.fs<38)c('e')}else L.ch=1;
  const A=box(mi(),us,L),B=box(o,th),P=hurl(mi(),B,th,w,own,hp);bank(mi(),A);bank(o,B);riot(mi(),o,A,B);bank(mi(),P);bank(o,hurl(o,A,us,-w));tally(mi(),o,us,th,z.g%2===0);others(o);
  const p=own&&P[me()];if(ph)tw({ab:L.ab,h:L.h});K.SK.play({...L,...(p?{po:p.o,pk:p.pk,pbb:p.pbb,ph:p.ph}:{})});K.trust((L.h||0)*.8+(L.hr||0)*1.2);if(p?.sv)K.trust(1);if(au){if(w>0)K.trust(3/CFG.every);if(own===1){hurt(CFG.wear.pit);if((p.pr||0)<3)K.trust(2)}}
  const txt=`${ph?'代打 '+(L.ab||0)+' 打數 '+(L.h||0)+' 安打':nb?(p?'專心投球':'沒有上場'):(L.ab||0)+' 打數 '+(L.h||0)+' 安打'}${L.hr?'，'+L.hr+' 支全壘打':''}${L.rbi?'，'+L.rbi+' 分打點':''}${L.sb?'，盜壘成功':''}${p?`，${own===1?'先發':'後援'} ${SX.ip(p.o)} 局丟 ${p.pr||0} 分${p.sv?'，救援成功':''}`:''}${ev.length?'，'+ev.join('，'):''}`;z.g++;return{n:z.g,o,us,th,txt,w}}
// 瀉藥便當被抓到：你不能上場，其他人照打。R 的 h 是體育報最上面那一句
function banned(h){const z=Z(),o=z.sch[z.g];let[us,th]=score(mi(),o);if(us===th)Math.random()<.5?us++:th++;const w=Math.sign(us-th),A=box(mi(),us,{}),B=box(o,th);delete A[me()];bank(mi(),A);bank(o,B);riot(mi(),o,A,B);bank(mi(),hurl(mi(),B,th,w));bank(o,hurl(o,A,us,-w));tally(mi(),o,us,th,z.g%2===0);others(o);K.trust(-4);z.g++;plan(z.blk.b+CFG.every);K.R={h,L:[{n:z.g,o,us,th,txt:'被禁賽，在家看轉播',w}]};K.save();K.go('rec')}
// 比賽開始前就被罰的錢，也算進你的罰款紀錄
let XG=null;const fined=f=>{if(XG)XG.xf+=f;else{SX.add(Z().sx[mi()],me(),{fn:f})}};
function skip(){const z=Z(),L=[];while(z.g<z.blk.k&&z.g<CFG.games)L.push(mySim());K.R={L};K.ST.skipped();K.save()}
const pay=n=>{Z().money=Math.max(0,Z().money-n)};
function hurt(n){Z().wear=cl((Z().wear||0)+n,0,100)}

// 兼做另一邊的替補成績，季末看能不能先發
function tw(o){const q=Z().tw||={ab:0,h:0,o:0,r:0};for(const k in o)q[k]+=o[k]||0}
function twEnd(){const z=Z(),q=z.tw,C=CFG.two;z.tw=null;if(K.two()||!q)return;if(z.me.pos==='P'?q.ab>=C.ab&&q.h/q.ab>=C.avg:q.o>=C.o&&q.r*15/q.o<=C.ra){z.two=1;K.news(coach()+'：「'+(z.me.pos==='P'?'你打得不錯，明年想打擊就從第一局打起。':'你投得不錯，明年想投就讓你先發。')+'」')}}
/* ==================== 自己打的一場結束 ==================== */
function finish(){const z=Z(),g=z.G,t=g.t,w=g.us>g.th,d=g.us===g.th,hm=g.aw?1:0;if(g.ls[hm].length<g.ls[1-hm].length)g.ls[hm].push(K.walked(g)&&(g.aw?g.th:g.us)!==g.from?(g.aw?g.th:g.us)-g.from:'x');t.won=w?1:0;if(g.star)return starEnd(g,w,d);const hd=hand();
  closeG(g);if(t.pg){const q=g.bx[0][me()]||{};t.pw=q.w||0;t.pl=q.l||0;for(const k of['gs','cg','sho','sv'])t[k]=q[k]||0}if(!g.po){K.SK.play(t);K.hillPro(t)}t.g=1;t.w=w?1:0;t.l=!w&&!d?1:0;t.t=d?1:0;for(const k in K.st0())add(z.tot,k,t[k]||0);for(const k of HK)add(hd.c,k,Math.max(0,(t[k]||0)-(g.au?.[k]||0)));
  if(!K.two())tw(z.me.pos==='P'?g.pin?{ab:t.ab,h:t.h}:{}:{o:t.po,r:t.pr});
  const f=fineG(t);if(f)pay(f);hurt(t.bl*CFG.wear.bl+t.bw*CFG.wear.bw+t.hbp*CFG.wear.hbp+(g.job?t.pg?CFG.wear.pit*.5:0:g.pos==='P'&&g.first?CFG.wear.pit:0));
  if(z.age>=40&&t.k&&Math.random()<.35){hurt(CFG.wear.back);news('你揮空閃到腰，隊友扶你下場，還幫你貼藥布')}else if(z.age>=CFG.old&&t.sb+t.h>1&&Math.random()<.4)news('對手喊：「阿伯，慢慢跑，等你！」');
  K.trust(w?3:0);if(t.sv)K.trust(3);if(g.pit===me()&&g.first&&!g.job&&t.po>=9&&t.pr<3)K.trust(2);/* 先發投得好，輸球也算，和自動打的場一樣 */K.trust(t.h*1.2+t.hr*2+(t.fn&&t.fp/t.fn>=70?2:0)-t.ej*5);
  if(g.po){inPO(()=>{bank(mi(),g.bx[0]);bank(g.opp,g.bx[1]);tally(mi(),g.opp,g.us,g.th,!g.aw)});SX.add(z.po.sx,me(),g.bx[0][me()]);if(z.po.r)for(const n in g.bx[0])SX.add(z.po.fx,n,g.bx[0][n]);poWin(w,g.us,g.th)}
  else{for(const k in K.st0())add(z.st,k,t[k]||0);bank(mi(),g.bx[0]);bank(g.opp,g.bx[1]);tally(mi(),g.opp,g.us,g.th,!g.aw);others(g.opp);z.g++;plan(z.blk.b+CFG.every);}
  for(const m of mates()){if(m.a>0)m.a=Math.max(0,m.a-.5);if(m.foe&&m.a<3)m.foe=0}for(const k of['eye','bump'])if(z.fx[k]>0)z.fx[k]--;z.soc=1;
  K.R={g,w,d,ups:[],nk:K.nicks(),sc:[],co:K.coachSay(g,w),x:[f?'💸 聯盟寄來罰單 '+wan(f):'',K.ST.after(g,w,d),LV.after(g)].filter(Boolean).join('</span><span>')};const wk=w&&K.walked(g),ga=g.po&&z.po.end&&z.po.me>1;z.G=null;K.mods();K.save();const end=()=>{K.back();K.go('res');show('car');cheer(w?1:.3)};ga?K.gala(wk,1,end):end()}
// 模擬到下一場要自己打的比賽之前，先看有沒有事情發生
function step(){const z=Z();spc();if(z.ph!=='reg')return;if(z.g>=CFG.games)return;if(z.g>=CFG.star&&!z.star){vote();z.ph='star';return K.save()}
  if(z.blk.k===undefined||z.blk.k<z.g)plan();
  if(z.g>=18&&z.g<24&&!z.tr1){z.tr1=1;const a=mates().filter(m=>m.a>=3).length,p=.05+a*.07+(z.trust<30?.12:0);if(Math.random()<p){const L=K.shuf(z.T.map((_,i)=>i).filter(i=>i!==mi())),j=L[0],b=Math.random()*9|0;z.deal={j,n:ros(j)[b],b,why:a>1?'你揍太多隊友了，大家一起連署。':z.trust<30?'總教練覺得你坐板凳坐得很熟練。':'對方開了很好的條件。'};z.ph='trade'}}if(z.ph==='reg'){LV.tick();K.events?.()?.tick()}K.save()}

/* ==================== 季後賽 ==================== */
const semis=()=>{const N=rank(0),S=rank(1);return[{a:N[0],b:S[1],w:[0,0],g:[]},{a:S[0],b:N[1],w:[0,0],g:[]}]};
function poStart(){const z=Z();z.po={r:0,n:0,sx:{},fx:{},ser:semis()};poS();z.ph='po';if(!z.po.ser.some(has)){z.po.ser.forEach(simS);poNext()}}
/* 季後賽的統計：po.ss、po.rec、po.tm，格式和例行賽的 sx、rec、tm 一樣（po.sx 只有你自己的，po.fx 是總決賽 MVP 用的）。late 是這個功能以前就開打的，前面幾場沒有記。
   inPO() 裡面把例行賽的暫時換掉，戰績和排行榜才不會變。k 是第幾場，決定輪到哪個投手 */
function poS(){const p=Z().po;if(!p.ss)Object.assign(p,{late:p.n||p.ser.some(s=>s.w[0]+s.w[1])?1:0,ss:Z().T.map(()=>({})),rec:Z().T.map(()=>({w:0,l:0,t:0})),tm:Z().T.map(()=>({rs:0,ra:0}))});return p}
function inPO(f,k=0){const z=Z(),p=poS(),o=[z.sx,z.rec,z.tm,z.g];z.sx=p.ss;z.rec=p.rec;z.tm=p.tm;z.g+=k;try{f()}finally{[z.sx,z.rec,z.tm,z.g]=o}}
const has=s=>s.a===mi()||s.b===mi(),need=()=>Z().po.r?CFG.final:CFG.semi,myS=()=>Z().po?.ser.find(s=>has(s)&&Math.max(...s.w)<need()),other=s=>s.a===mi()?s.b:s.a;
function sim1(s){if(Math.max(...s.w)>=need())return;const q=score(s.a,s.b),n=s.w[0]+s.w[1];if(q[0]===q[1])q[Math.random()<.5?0:1]++;inPO(()=>match(s.a,s.b,q,n%2===0),n+(Z().po.r?3:0));(s.g||=[]).push(q);s.w[q[0]>q[1]?0:1]++}
function simS(s){while(Math.max(...s.w)<need())sim1(s)}
// 你打完一場，另一邊的準決賽也打一場
function poWin(w,us,th){const z=Z(),s=myS(),A=s.a===mi();s.w[A===w?0:1]++;(s.g||=[]).push(A?[us,th]:[th,us]);z.po.n++;for(const q of z.po.ser)if(q!==s)sim1(q);if(Math.max(...s.w)>=need()){for(const q of z.po.ser)simS(q);poNext()}}
function poNext(){const z=Z(),p=z.po,W=p.ser.map(s=>s.w[0]>s.w[1]?s.a:s.b);if(!p.r){if(p.ser.some(has))p.me=W.includes(mi())?2:1;p.semi=p.ser;p.r=1;p.ser=[{a:W[0],b:W[1],w:[0,0],g:[]}];if(!has(p.ser[0])){simS(p.ser[0]);return poNext()}return}p.champ=W[0];if(W[0]===mi())p.me=3;p.end=1}
const opp=()=>Z().ph==='po'?other(myS()):Z().sch[Z().g],aw=()=>{const z=Z();if(z.ph!=='po')return z.g%2;const s=myS(),n=s.w[0]+s.w[1];return(s.a===mi())===(n%2===0)?0:1};

/* ==================== 特殊賽 ====================
   賽季的 16 種特殊賽借來打（SN.guest）。每年開季先抽三種：季前熱身、明星賽、季後賽熱身（作者定的）。都不算例行賽和戰績。
   z.spc：y 哪一年、k 三種編號、d 三場的狀況（0 還沒、1 剛打完看結果、2 結束）、r 剛打完的結果 */
const SPS=window.SPECIALS||{},SPW=['季前熱身賽','明星賽','季後賽熱身賽'];
function spc(){const z=Z();if(z.spc?.y===z.py)return z.spc;const old=z.spc?.k||[],A=K.shuf(Object.keys(SPS).filter(k=>+k).map(Number)),L=[...A.filter(k=>!old.includes(k)),...A.filter(k=>old.includes(k))];return z.spc={y:z.py,k:L.slice(0,3),d:[z.g?2:0,0,0]}}
// 現在是不是該打熱身賽，回傳第幾場，沒有就是 -1
const warmI=()=>{const z=Z();if(z.G||!z.T)return-1;const d=spc().d;return z.ph==='reg'&&!z.g&&d[0]<2?0:z.ph==='po'&&z.po&&!z.po.n&&!z.po.end&&myS()&&d[2]<2?2:-1};
const spT=k=>`<h3>${SPS[k].n}怎麼打</h3><ul>${SPS[k].t.filter(t=>!/ 元/.test(t)).map(t=>`<li>${t}</li>`).join('')}</ul>`;
// 22 人名單，順序和其他隊一樣，把你放到自己的位置
function seat22(L){const r=[...L],s=Z().me.pos==='P'?9:F8.indexOf(Z().me.pos),j=r.indexOf(me());if(j<0)r[s]=me();else[r[j],r[s]]=[r[s],r[j]];return r}
function spGo(i,us,foe,them,str,team,cb){const z=Z(),m=K.SK.mound();SN.guest({k:spc().k[i],me:me(),pos:z.me.pos,bat:K.noBat()?0:1,sq:i!==1&&fans1()?1:0,v:m.v,us:seat22(us),them,foe,team,str,aw:i===2?0:Math.random()<.5?1:0},r=>{K.back();K.dress();if(r){if(r.fs){const m=r.fs[0][me()];if(m)for(const k of SX.FK)add(z.tot,k,m[k]||0);if(i===1&&z.star)SX.fold(z.star.fi||={},r.fs)}add(z.tot,'bw',r.t.bw);add(z.tot,'bl',r.t.bl);hurt(r.t.bl*CFG.wear.bl);K.nicks()}cb(r);K.save();show('car')})}
const club1=i=>{const t=Z().T[i];return{n:t.n,s:t.s,c:t.c,l:t.l,f:t.f,d:SN.POOL.find(p=>p.f===t.f)?.d,t:SN.POOL.find(p=>p.f===t.f)?.t||[]}};
function warmGo(){const z=Z(),i=warmI();if(i<0)return;const P=z.po?.ser.flatMap(s=>[s.a,s.b])||[],A=z.T.map((_,k)=>k).filter(k=>k!==mi()&&!P.includes(k)),o=pick(A),c=club1(mi());spGo(i,ros(mi()),club1(o),[...ros(o)],z.ts[o].s,{n:c.s,c:c.c,l:c.l},r=>{if(r){spc().d[i]=1;spc().r={...r,o};cheer(r.w?1:.3)}K.go('warm')})}
const lineT=t=>[t.ab?`${t.ab} 打數 ${t.h} 安打`:'',t.hr?t.hr+' 支全壘打':'',t.rbi?t.rbi+' 分打點':'',t.o?`投 ${SX.ip(t.o)} 局，三振 ${t.pk} 次`:'',t.sp?'美技 '+t.sp+' 次':'',t.bw?'打贏 '+t.bw+' 場架':''].filter(Boolean).join('、');
/* 打架冠軍，規則在 champ.js */
const CH=window.makeChamp?.(X),chN=()=>[starT(0).s,starT(1).s],chQ=()=>{const z=Z();return z.star.ch||=(()=>{const d=div(mi()),A=poll(d,1),B=poll(1-d,1),V=Object.fromEntries([...A,...B].map(x=>[x.n,x.v]));return CH.vote({us:A.map(x=>x.n),them:B.map(x=>x.n),me:me(),um:UMPD.list(z,'pro'),hot:n=>V[n]||0})})()};
function chGo(){const z=Z(),q=chQ(),a=starT(0),b=starT(1);K.side('dug');K.hero(0);CH.go(q,chN(),u=>SN.dress(0,{c:a.c,l:a.l,o:u?'#2b2f3c':b.c,aw:0,ph:'night',f:''}),r=>{SX.fold(z.star.fi||={},r.fs);if(r.win)add(z.tot,'bw');else if(!r.tie){add(z.tot,'bl');hurt(CFG.wear.bl)}if(q.end==='win')trophy('打架冠軍');K.nicks();K.mods();K.save();K.back();K.dress();K.go('star');show('car')})}
/* 明星賽的兩份名單各補到 22 人 */
function star22(L,d){const z=Z(),pt=n=>n!==me()&&z.sx.some(D=>D[n]?.pg),A=[...new Set(L)],B=A.filter(n=>!pt(n)&&n!==me()),P=A.filter(pt),no=new Set([...z.star.us,...z.star.th,me()]),R=K.shuf(z.T.map((_,i)=>i).filter(i=>div(i)===d).flatMap(i=>ros(i).map((n,k)=>[n,k])).filter(([n])=>!no.has(n)));while(P.length<6)P.push(R.splice(R.findIndex(x=>x[1]>8&&x[1]<15),1)[0][0]);while(B.length<16)B.push(R.splice(R.findIndex(x=>x[1]<9),1)[0][0]);return[...B.slice(0,9),...P.slice(0,6),...B.slice(9,16)]}
function starGo(){const z=Z(),d=div(mi()),a=starT(0),b=starT(1);z.G=null;spGo(1,star22(z.star.us,d),{...b,f:'',d:'#30136e',t:b.q},star22(z.star.th,1-d),.6,{n:a.s,c:a.c,l:a.l},r=>{if(r){const v=r.t.h+r.t.hr*2+r.t.rbi+r.t.sp+r.t.bw*2+Math.max(0,r.t.o/3-r.t.pr),mvp=r.w&&v>=3;if(mvp)trophy('明星賽 MVP');z.star.res={us:r.us,th:r.th,w:r.w,d:r.d,mvp,note:r.note,n:mvp?me():pick(r.w?z.star.us.slice(0,6):z.star.th.slice(0,6))};z.star.step=4;spc().d[1]=2;cheer(r.w?1:.3)}K.go('star')})}

/* ==================== 明星賽 ==================== */
// 球迷票選，票數算法在 votes.js，賽季也用同一套。你自己的性格看你平常怎麼打球，人緣和綽號另外加
function myKind(){const a=Z().ab,k=Object.entries({cap:'熱血',talk:'愛現',fake:'搞笑',fist:'火爆'}).sort((x,y)=>a[y[0]]-a[x[0]])[0];return a[k[0]]>=CFG.vote.kind?k[1]:'冷靜'}
function myBonus(){const z=Z(),V=CFG.vote,M=mates();return Math.min(V.nickM,z.nick.length*V.nick)+Math.min(V.broM,M.filter(m=>m.bro||m.f>=4).length*V.bro)-Math.min(V.foeM,M.filter(m=>m.foe||m.a>=3).length*V.foe)+(z.fan===z.py?V.fan:0)+(SP.on('ad')?SP.CFG.ad:0)}
// 一區的票，由多到少。投手和野手的成績分開比；fight 是選誰出來打架
function poll(d,fight){const z=Z(),L=[];z.sx.forEach((D,i)=>{if(div(i)===d)for(const n in D)if(ros(i).includes(n)||n===me()&&i===mi()){const q=D[n];L.push({n,i,p:q.pg?Math.max(0,(q.o||0)*.35-(q.pr||0)*.8+(q.w||0)*3+(q.sv||0)*2):0,b:K.batV(arr(q)),f:g3(q,'bw')*3+g3(q,'uo')*2+g3(q,'hr')})}});
  const m=k=>Math.max(.01,...L.map(x=>x[k])),P=m('p'),B=m('b'),F=m('f');return L.map(x=>{const I=x.n===me();return{...x,v:VOTES.count({perf:fight?x.f/F:Math.max(x.p/P,x.b/B),kind:I?myKind():VOTES.kind(x.n),win:rate(x.i),luck:hs('vt'+z.py,x.n),fight,pull:fight&&x.n===K.ST.rn?1:0,bonus:I?myBonus():0})}}).sort((a,b)=>b.v-a.v)}
function vote(){const z=Z(),d=div(mi()),L=poll(d),O=poll(1-d),r=L.findIndex(x=>x.n===me()),pt=x=>x.p>0||x.b<=0&&ros(x.i).indexOf(x.n)>8&&ros(x.i).indexOf(x.n)<15;
  const us=L.filter(x=>x.n!==me()).map(x=>x.n).slice(0,15),foe=us.find(n=>mates().some(m=>m.n===n&&m.a>=3)||z.fe[n]?.foe)||'',B=O.filter(x=>!pt(x)).slice(0,9),P=O.filter(pt).slice(0,3);while(P.length<3)P.push({n:'神祕投手'+P.length});
  z.star={in:r>=0&&r<CFG.seats?1:0,r:r+1,top:L.slice(0,CFG.seats).map(x=>[x.n,x.i,x.v]),mine:r>=0?L[r].v:0,us,foe,th:[...B,...P].map(x=>x.n),step:0,hr:0,at:0,log:[]}}
const starT=k=>{const d=div(mi())^k;return{n:DIV[d]+'明星隊',s:DIV[d]+'明星',l:'星',c:k?'#7b45e0':'#e0a21c',q:['我票數比你多','等等要不要合照？','我是來領車馬費的','你怎麼選上的？灌票喔']}};
function starG(g){const z=Z(),S=[...z.star.us],N={},f=n=>n===me()?n:N[n]||=S.shift()||pick(NM);g.line=g.line.map(f);g.bench=g.bench.map(f);g.pit=f(g.pit);g.old=f(g.old);g.star=1;g.N=CFG.starInn;g.foes=z.star.th;g.str=.6;return g}
// 全壘打大賽：慢速球，每個人 5 次出局。沒打成全壘打就算一次，o 是幾次出局，舊存檔沒有就用次數算
const outD=q=>q.o??q.at-q.hr,rateD=n=>.38+gift(n,'p')*.26;
function derby(){const z=Z(),q=z.star;if(outD(q)>=CFG.derby){z.G=null;q.rv||=[q.th[0],q.th[1],q.us.find(n=>n!==q.foe)].map(n=>[n,-1]);return starV()}
  K.free();const g=z.G=K.newGame('star');g.derby=1;g.half=1;K.dress();K.side('bat');K.hero(0);K.save();q.play=1;
  DL.sea({...K.common(g),ord:K.slot,outs:0,bases:[0,0,0],n:q.at,db:[outD(q),CFG.derby,q.hr],pw:1.02,gl:.8,rage:0,max:0,wo:0,arm:{n:'餵球阿伯',s:'慢慢投，隨便你打',t:0,v:.8,c:.95},news:[]},(S,A)=>{swung(q,S.st.hr,A?.R?.rob||A?.R?.fan,!['bb','wp','hbp'].includes(A?.end));K.save();derby()})}
const swung=(q,hr,ct,out)=>{const o=outD(q);q.at++;if(hr)q.hr++;else if(ct)q.ct=(q.ct||0)+1;q.o=o+(!hr&&out?1:0)},starV=()=>{K.save();K.back();K.go('star');show('car')};
function derbyAuto(all){const q=Z().star;do{const h=Math.random()<.2+K.SK.hitP()*.004,c=h&&Math.random()<CFG.lose;swung(q,h&&!c,c,1)}while(all&&outD(q)<CFG.derby);K.free();derby()}
// 換其他人打，你到看台上搶球，一次一個人（畫面在 scenes.js）。all 是不接了，全部自動打完
function rival(all){const z=Z(),q=z.star,r=q.rv.find(x=>x[1]<0),SC=X.scenes;if(!r)return derbyEnd();if(all||!SC){r[1]=SC?SC.simD(rateD(r[0]),CFG.derby):1;return rival(all)}
  z.G=K.newGame('star');K.dress();z.G=null;K.side('bat');SC.derby({n:r[0],p:rateD(r[0]),out:CFG.derby,top:'你 '+q.hr+' 支'},(hr,ct)=>{r[1]=hr;q.fc=(q.fc||0)+ct;if(q.rv.every(x=>x[1]>=0))derbyEnd();else starV()})}
function derbyEnd(){const z=Z(),q=z.star;z.G=null;q.dr=[[me(),q.hr],...q.rv].sort((a,b)=>b[1]-a[1]||(b[0]===me())-(a[0]===me()));if(q.dr[0][0]===me())trophy('全壘打大賽冠軍');q.step=2;starV()}
function starEnd(g,w,d){const z=Z(),t=g.t,v=t.h+t.hr*2+t.rbi+t.sp+t.bw*2,mvp=w&&v>=3;if(mvp)trophy('明星賽 MVP');z.star.res={us:g.us,th:g.th,w,d,mvp,n:mvp?me():pick(w?z.star.us.slice(0,6):z.star.th.slice(0,6))};z.star.step=4;for(const k of['bw','bl','uk','ukr','hbp','sm','odd',...SX.FK])add(z.tot,k,t[k]||0);hurt(t.bl*CFG.wear.bl);K.nicks();z.G=null;K.save();K.back();K.go('star');show('car');cheer(w?1:.3)}
// 拿獎送的東西會出現在家門口，見 gifts.js
const giftB=y=>{const L=[y.me===3&&'一枚冠軍戒指',y.got.includes('年度 MVP')&&'一頭牛',y.got.includes('總決賽 MVP')&&'一台挖土機'].filter(Boolean);return L.length?`<div class="nw"><span>獎品是${L.join('、')}，已經送到你家門口了。</span></div>`:''};
const trophy=n=>Z().tro.push({n,y:Z().py,p:1});

/* ==================== 自動打半季 ====================
   前半季打到明星賽前、後半季打到例行賽結束，都用 mySim() 算。明星賽和季後賽留給玩家打（作者定的）。z.au 是這一季系統打了幾場 */
// 打架、揍主審和盜壘照你的習慣：這一季自己打不到 3 場就看去年
function habit(){const z=Z(),L=z.pp.at(-1)?.L,v=k=>g3(L,k);return z.st.g>2||!L?z.st:{...z.st,g:v('g'),bw:v('bw'),bl:v('bl'),uk:v('uo')+v('ux'),ukr:v('uo'),sb:v('sb'),sx:v('cs')}}
// 你先發的那天，投得比平均好會少丟幾分
function ace(r){const a=Z().ab,d=(K.SK.pitP()+a.ctl+a.spin)/3-K.SK.lv(),C=CFG.skip;return d>0?r-T(r,Math.min(.5,d*C.ace)):r+T(3,-d*C.bad)}
const halfTo=()=>Z().g<CFG.star?CFG.star:CFG.games,halfT=()=>Z().g<CFG.star?'前半季':'後半季';
function halfYear(){const z=Z(),L=[],to=halfTo();if(z.G||z.ph!=='reg'||z.g>=CFG.games)return;if(warmI()===0){spc().d[0]=2;delete spc().r}
  while(z.g<to)L.push(mySim(1));z.au=(z.au||0)+L.length;K.ST.skipped();plan();K.R={L};K.save();K.go('rec')}
const halfB=()=>{const z=Z();return z.G||z.ph!=='reg'||z.g>=CFG.games?'':`<button class="link" data-phalf>${halfT()}讓系統打</button>`};

/* ==================== 一季結束 ==================== */
const arr=q=>[g3(q,'h'),g3(q,'hr'),g3(q,'rbi'),g3(q,'bp'),g3(q,'fc'),g3(q,'fs'),g3(q,'o')/3,g3(q,'pr'),g3(q,'uo')-g3(q,'ux'),g3(q,'ab'),g3(q,'h'),g3(q,'sb'),g3(q,'w'),g3(q,'pk'),g3(q,'sv'),...SX.FK.map(k=>g3(q,k))];
const rows=()=>(Z().sx||[]).map(D=>Object.fromEntries(Object.entries(D).map(([n,q])=>[n,arr(q)])));
// 總決賽 MVP：奪冠慶祝和一季結束都用這個
const finMvp=()=>{const F=Z().po.fx||{};return Object.keys(F).sort((a,b)=>K.mvpV(arr(F[b]))-K.mvpV(arr(F[a]))||(b===me())-(a===me()))[0]||me()};
// 一季的成績分，0 到 100，年薪、仲裁和續約都看這個。投手看局數、失分、三振、勝投、救援，王牌和強打者差不多（作者同意的）
const perf=q=>cl((g3(q,'h')+g3(q,'hr')*3+g3(q,'rbi')*1.6+g3(q,'sb')*1.2+g3(q,'bp')*.8+g3(q,'w')*3+g3(q,'sv')*3+g3(q,'pk')*1.3+Math.max(0,g3(q,'o')*.8-g3(q,'pr')*2))*.37+(g3(q,'fc')?q.fs/q.fc*.1:0),0,100);
// 以前投球的分數算太低：舊存檔打過的球季重新算一次，只會變高
function repf(){const z=Z();if(z.pv)return;z.pv=1;for(const x of z.pp||[])if(x.L)x.pf=Math.max(x.pf||0,Math.round(perf(x.L)))}
function book(q){const z=Z(),L=line();SX.add(z.car,'me',L);z.pp.push({y:z.py,age:z.age,f:z.club,L:{...L},pf:Math.round(perf(L)),c:AL.snap(),...q})}
function yearEnd(){const z=Z(),A=K.awards(),got=A.cats.filter(c=>c.top[0]?.me&&!SX.FK.includes(c.k)/* 打架統計沒有獎盃 */).map(c=>c.n),p=z.po,L=line(),S=z.st,n0=Object.fromEntries(TR.map(t=>[t.k,K.lvOf(z.ab[t.k])]));got.forEach(trophy);K.ST.year(A);
  if(p.me===3){trophy('總冠軍');const b=finMvp();p.mvp=b;if(b===me()){trophy('總決賽 MVP');got.push('總決賽 MVP')}}
  if(p.me===2)trophy('亞軍');
  // 特性往這一季的表現靠近：做什麼就變成怎樣的人
  const r=z.rec[mi()],bro=mates().filter(m=>m.f>=4).length,Q={spd:g3(L,'sb')*8,cap:r.w/CFG.games*85+bro*5,dive:(S.sp-(z.hl?.sp||0))*7+(S.good-(z.hl?.good||0))*1.5,talk:S.sm*4,fist:g3(L,'bw')*8+(K.fightN('s')+K.fightN('d')+K.fightN('m'))/6,fake:S.hbp*16+S.act*8},
    did={spd:g3(L,'sb'),cap:r.w*2>=CFG.games||bro,dive:S.sp+S.good,talk:S.sm,fist:g3(L,'bw'),fake:S.hbp+S.act};/* 這一季有做到的就不會退，整季都沒做才往下掉（作者定的） */
  if(z.au){/* 自動打的比賽沒有美技、嗆聲和假摔的紀錄，只照自己打過的比例調整，不然自動打就會變差 */const f=cl(S.g*CFG.every/CFG.games,0,1);for(const k of['dive','talk','fake'])Q[k]=z.ab[k]+(Q[k]-z.ab[k])*f}
  const M=CFG.trait,o=Math.max(0,z.age-32),B=z.help.mass===z.py?.6:1,old=o*.55*B*(.6+z.wear/80);K.SK.season(old,L);z.used={};z.hl=null;twEnd();/* 三圍看成績，見 skill.js */for(const k in Q){z.ab[k]=cl(z.ab[k]+cl((cl(Q[k],0,100)-z.ab[k])*M.rate,did[k]?0:M.down,M.up),C0.floor,100);if(['spd','dive'].includes(k))z.ab[k]=Math.max(C0.floor,z.ab[k]-old);if(z.age>=CFG.old&&k==='talk')z.ab[k]=Math.min(100,z.ab[k]+4)}
  hurt((CFG.wear.year+o*CFG.wear.old)*B-cl(36-z.age,0,CFG.wear.rest)-(z.help.mass===z.py?CFG.wear.mass:0)-(z.house?K.cards().CFG.house:0));
  const ch=TR.filter(t=>t.k!=='fist'&&K.lvOf(z.ab[t.k])!==n0[t.k]).map(t=>[K.lvOf(z.ab[t.k])>n0[t.k]?1:0,t.k]);book({got,r:p.me||0,rk:R1(mi())+1,w:r.w,l:r.l,t:r.t,ch:p.champ,po:p.sx[me()]});const bo=DE.bonus(L);z.con.left--;
  K.R=null;z.yr={got,bo,ch,champ:p.champ,mvp:p.mvp||'',me:p.me||0,au:z.au||0};z.ph='yr';K.nicks();K.mods();K.save();K.go('yr')}
const lastPf=()=>{const L=Z().pp.slice(-2).map(x=>x.pf);return L.length?L.reduce((a,b)=>a+b,0)/L.length:40};
/* 35 歲後有沒有人要你：成績、身體、人緣、鬧事，畫面上會先講原因 */
const brawls=()=>Z().pp.slice(-2).reduce((s,x)=>s+(x.L.bw||0),0);
// 艋舺一定愛看打架，另外兩隊每個生涯不一樣
const fans=()=>Z().T.map((t,i)=>[CL[t.f]?.[0]==='fight'?-1:hs('fan',t.f),i]).sort((a,b)=>a[0]-b[0]).slice(0,CFG.brawl.fan).map(x=>x[1]);
function want(i){const z=Z(),a=z.age+1,bro=mates().filter(m=>m.f>=4).length,foe=mates().filter(m=>m.a>=3).length,ej=z.pp.slice(-2).reduce((s,x)=>s+(x.L.ej||0),0);return lastPf()+(fans().includes(i)?Math.min(CFG.brawl.max,brawls()*CFG.brawl.per):0)-z.wear*.35+bro*3-foe*5-ej*2.5+(hs('w',z.py,i)-.5)*10+(.55-z.ts[i].s)*16+(i===mi()?5:0)-14-(a-CFG.old)*3.2}
function why(){const z=Z(),p=lastPf(),bro=mates().filter(m=>m.f>=4).length,foe=mates().filter(m=>m.a>=3).length,ej=z.pp.slice(-2).reduce((s,x)=>s+(x.L.ej||0),0);return[
  [p>=48?2:p>=30?1:0,'最近兩年的成績',['球隊覺得不夠好，多打幾支安打','還可以','球隊很滿意'][p>=48?2:p>=30?1:0]],[z.wear<30?2:z.wear<60?1:0,'身體',WEAR[wearL()]+(z.wear>=30?'，季後可以去保養，也可以請推拿師傅':'')],
  [foe?0:bro?2:1,'人緣',foe?'有 '+foe+' 個隊友不想跟你同隊，請他們喝飲料':bro?'好兄弟會幫你說話':'沒有人討厭你'],[ej>3?0:ej?1:2,'鬧事',ej>3?'被驅逐 '+ej+' 次，老闆很頭痛':ej?'被驅逐過 '+ej+' 次':'很乖']]}
const pre=(lab=1)=>{const n=Z().T.filter((_,i)=>want(i)>0).length;return n>3?'照現在看，很多隊都要你':n?'照現在看，只剩 '+n+' 隊還有興趣':'照現在看，沒有球隊會續約！'};
const pays=(i,p)=>cl(Math.round((CFG.pay.base+Math.pow(p,CFG.pay.pw)*CFG.pay.k)*(.7+Z().ts[i].r*.4)/10)*10,60,CFG.top);
// 開價那一行的介紹，照今年的戰績挑：[戰績好, 普通, 很慘]
const OFR={rich:['錢很多，戰績也很好，老闆笑到合不攏嘴','錢很多，戰績普通，老闆很想自己上去代打','錢很多，戰績很慘，老闆自己也打第四棒'],save:['很強，但是很省，便當沒有雞腿','戰績普通，也很省，便當沒有雞腿','戰績很慘，也很省，便當只有白飯'],bro:['球隊很強','戰績普通','戰績很慘'],
  more:[['戰績很好，老闆說就差你一個','今年很會贏球，置物櫃已經先寫上你的名字','戰績很好，只是休息室有一點擠'],['戰績普通，想靠你多賣幾張票','不好也不壞，總教練說你來就會變好','戰績普通，但是球場旁邊的滷肉飯很好吃'],['戰績很慘，很需要你','今年一直輸，球迷都帶枕頭來看球','戰績很慘，老闆說輸球可以，打架不能輸']]};
const recN=i=>{const r=Z().rec[i],n=r.w+r.l,p=n?r.w/n:.5;return p>=.57?0:p>=.43?1:2};
// 誰來開價。n 是 FA 市場至少要有幾隊（包含原球隊）
function offers(n=0){const z=Z(),old=z.age+1>=CFG.old,p=lastPf(),ok=i=>!old||want(i)>0,L=[],I=z.T.map((_,i)=>i).filter(i=>i!==mi()&&ok(i)),put=(i,t)=>{if(i!==undefined&&!L.some(x=>x.i===i))L.push({i,sal:pays(i,p),t})};
  if(ok(mi())&&(old||z.trust>=16||p>=40))put(mi(),'留下來，跟大家再拚幾年');const rich=I.slice().sort((a,b)=>(z.ts[b].r-z.ts[b].s*.8)-(z.ts[a].r-z.ts[a].s*.8));const ri=rich[z.py%2]??rich[0];if(ri!==undefined)put(ri,OFR.rich[recN(ri)]);
  const S=I.slice().sort((a,b)=>z.ts[b].s-z.ts[a].s),b=S.find(i=>ros(i).some(n=>z.fe[n]?.bro)),si=b??S[z.py%2]??S[0];if(si!==undefined)put(si,b!==undefined?'你的好兄弟'+ros(b).find(n=>z.fe[n]?.bro)+'在這裡，'+OFR.bro[recN(b)]:OFR.save[recN(si)]);
  if(old&&brawls()>3){const b=I.find(i=>fans().includes(i)&&!L.some(x=>x.i===i));put(b,'老闆最愛看打架，板凳第一個位子留給你')}
  for(const i of K.shuf(I.filter(i=>!L.some(x=>x.i===i)))){if(L.length>=n)break;put(i,OFR.more[recN(i)].find(t=>!L.some(x=>x.t===t)))}
  for(const x of L){const f=ros(x.i).find(n=>z.fe[n]?.foe);if(f&&x.i!==mi())x.t+='。小心，死對頭'+f+'也在'}return L}
// 季後一步一步來：退休年齡、合約、交易消息、特訓
function next(){const z=Z();if(z.age>=CFG.max)return retire('age');z.slot=z.help.box===z.py?1:0;z.ph='off';z.ask=z.age>=38&&lastPf()<34?1:0;LV.offS();
  // 休賽季會有兩筆交易，跟你最不合的人比較容易走
  z.tn=[];for(let k=0;k<2;k++){const w=mi(),f=mates().findIndex(m=>m.foe||m.a>=4),i=k?K.shuf(z.T.map((_,i)=>i).filter(x=>x!==w))[0]:w,a=k||f<0||Math.random()<.4?Math.random()*20|0:f,j=K.shuf(z.T.map((_,i)=>i).filter(x=>x!==i))[0],b=a<9?Math.random()*9|0:a<15?9+(Math.random()*6|0):15+(Math.random()*6|0),[n,m]=swap(i,a,j,b);z.tn.push(`${n}（${z.T[i].s}）和${m}（${z.T[j].s}）互換球隊${z.fe[n]?.foe?'，你的死對頭走了':z.fe[m]?.foe&&j!==w&&i===w?'，你的死對頭來了！':''}`)}
  K.ST.off();DE.begin();K.save();K.go(home())}
function sign(k,con){const z=Z(),o=z.of[k],f=z.T[o.i].f,mv=f!==z.club;z.con=con;if(mv){join(f);z.mvd=z.py;z.trust=cl(34+lastPf()*.3,30,70);news('你加入'+z.T[o.i].n+'，總教練說：「聽說你很會打…架？」')}else K.trust(6);z.of=null;z.ph='off';cheer(1);K.save();K.go(home())}
function trained(){const z=Z();if(z.stage==='pro'&&z.ph==='off'&&!K.cards().punched())z.slot=Math.max(0,z.slot-1)}
/* 名人堂看累積數據和累積榮譽（作者定的），只會增加。stat 是每一項一次幾分，aw 是每座獎盃幾分，沒寫到的個人獎是 each */
const FAME={stat:{h:.3,hr:1,rbi:.3,sb:.3,bw:.5,o:.05,pk:.4,w:1.5,sv:2},aw:{'年度 MVP':30,總冠軍:25,'總決賽 MVP':15,亞軍:5,'明星賽 MVP':5,全壘打大賽冠軍:5,打架冠軍:5,打架王:5,裁判收集者:5},each:12};
const fameV=()=>{const z=Z(),a=z.car.me||{};return Math.round(Object.entries(FAME.stat).reduce((s,[k,v])=>s+g3(a,k)*v,0)+z.tro.filter(t=>t.p).reduce((s,t)=>s+(FAME.aw[t.n]??FAME.each),0))};
const HOF=[[1100,'第一票就進名人堂','全部的人都投給你，連死對頭都投了。'],[650,'進入名人堂','你的銅像站在門口，鴿子很喜歡。'],[300,'名人堂候補','銅像做到一半，預算用完，只有兩隻腳。'],[0,'名人堂門口賣雞排','生意很好，每個球迷都認得你。']];
const hofT=x=>HOF.findIndex(h=>h[1]===x.hof.t);// 以前的分數算法不同，先比是哪一級
function retire(w){const z=Z();if(LV.last(w))return;/* 訂了婚就先辦婚禮，辦完再回來退休 */if(!['yr','off','deal','none'].includes(z.ph)&&z.g)book({got:[],r:0,rk:R1(mi())+1,w:z.rec[mi()].w,l:z.rec[mi()].l,t:z.rec[mi()].t,ch:-1});const a=z.car.me||{},n=z.pp.length,s=fameV(),h=HOF.find(x=>s>=x[0]);
  sync();z.hof={t:h[1],d:h[2],s,w,n,age:z.age,club:z.club,rec:REC.filter(([k,,,v])=>g3(a,k)>v).map(x=>x[1]),L:{h:g3(a,'h'),hr:g3(a,'hr'),rbi:g3(a,'rbi'),w:g3(a,'w')}};K.ST.retire(w);z.stage='ret';AL.start();z.G=null;z.last=0;K.R=null;K.save();K.mods();K.back();K.go('ret');show('car');cheer(1)}
function lastTry(ok,f){const z=Z();z.last=0;z.stage='pro';if(!ok)return retireQ();if(f!==z.club){join(f);z.mvd=z.py;z.trust=36}z.con={left:1,sal:80,v:1};z.ph='off';news('測試會考過了，再拚一年！')}
function retireQ(){const z=Z();z.ph='none';retire('cut')}

/* ==================== 花錢 ==================== */
const eqv=s=>{const k=Z().eq?.[s];return k&&ITEM[k]};
function look(){const z=Z(),a=z.age||0,o={};for(const k of['neck','shades','paint','wrist'])if(z.eq?.[k])o[k]=z.eq[k];const s=eqv('shoe');if(s)o.shoe=s[5];if(z.eq?.head)o.hat=z.eq.head;if(z.eq?.back)o.bk=z.eq.back;if(a>=36)o.old=a>=41?2:1;if(a>=42)o.hc=4;return o}
/* 頭上和背後的東西，加在 3D 的自己身上：家門口、打架和坐板凳看得到。帽子被打飛時皇冠和螺旋槳會跟著飛 */
const gear=f=>f.hat||f.bk||f.neck||f.wrist?(q,bake,sph,at)=>{const T=X.T;if(f.bare&&f.hat){const C=new T.Group();C.position.y=K.WX.lift(f);if(f.hr===3&&f.hat==='mask')C.position.z=.12;/* 爆炸頭比較蓬，面罩往前、耳機放大才不會埋在頭髮裡 */q.C.add(C);q={...q,C}}const big=f.bare&&f.hr===3?1.22:1;K.WX.gear(f,T,q,bake,sph,at,K.kit().cap);const P=[],B=(a,p)=>p.add(bake(a,.022));
  if(f.hat==='crown'){for(let i=0;i<8;i++){const a=i*Math.PI/4;P.push([at(new T.ConeGeometry(.085,.24,6),Math.sin(a)*.27,.56,Math.cos(a)*.27),'#ffcf3a'],[at(sph(.04),Math.sin(a)*.27,.7,Math.cos(a)*.27),'#ff5a45'])}P.push([at(new T.CylinderGeometry(.3,.29,.17,20),0,.4,0),'#ffcf3a']);B(P,q.C)}
  if(f.hat==='prop'){if(f.bare)/* 沒戴球帽就給它一頂小圓帽，不然螺旋槳會插在頭上 */B([[at(sph(.3,0,7,0,1.5).scale(1,.62,1),0,.26,0),'#3f8fe8']],q.C);B([[at(new T.CylinderGeometry(.025,.025,.2,8),0,.5,0),'#dfe7ec'],[at(new T.BoxGeometry(.42,.03,.13).rotateX(.25),.23,.61,0),'#ff5a45'],[at(new T.BoxGeometry(.42,.03,.13).rotateX(-.25),-.23,.61,0),'#ffd23e'],[at(sph(.05),0,.63,0),'#2b5fb0']],q.C)}
  if(f.hat==='phone')B([[at(new T.TorusGeometry(.47,.04,8,24,Math.PI),0,1.04,0),'#39434f'],...[-1,1].flatMap(s=>[[at(new T.CylinderGeometry(.17,.17,.13,18).rotateZ(Math.PI/2),s*.47,1,0),'#ff5a45'],[at(new T.CylinderGeometry(.1,.1,.16,14).rotateZ(Math.PI/2),s*.48,1,0),'#fffdf2']])].map(([g,c])=>[g.translate(0,-1,0).scale(big,big,big).translate(0,1,0),c]),q.HB||q.B);
  if(f.bk==='cape')B([[at(new T.CylinderGeometry(.34,.78,1.08,18,1,true,Math.PI*.6,Math.PI*.8),0,-.03,-.06),'#e0301f'],...[-1,1].map(s=>[X.sweep([[s*.36,.45,-.1],[s*.3,.5,.1],[s*.16,.46,.22],[0,.39,.26]],[.085,.05],.05,{n:10,m:8}),'#e0301f']),[at(sph(.065).scale(1,1,.6),0,.39,.29),'#ffcf3a']],q.B);
  if(f.bk==='wing')for(const s of[-1,1])B([[.62,.62,.2],[.8,.4,.19],[.72,.17,.17],[.5,0,.15]].map(([x,y,r])=>[at(sph(r).scale(1.9,.8,.5).rotateZ(s*.45),s*x,y,-.36),'#ffffff']).concat([[at(sph(.17).scale(1.6,1.1,.6),s*.3,.35,-.32),'#ffffff']]),q.B)}:null;
/* 這一季請了啦啦隊：看台前有人跳舞（squad.js），客場看台也換成我們的人 */const fans1=()=>Z().help?.cheer===Z().py;
function dress(g,t){const z=Z(),q=s=>{const x=eqv(s);return x?{c:x[5],m:x[6],b:x[7]}:null};return{sq:fans1()&&!g?.star?1:0,eq:{bat:q('bat'),glove:q('glove'),ball:q('ball')},f:g&&!g.pk&&g.aw?t.f:'',ad:SP.board(g),aw:g?.aw&&!fans1()&&!g.chk?1:0,ph:g?.star?'night':g&&!g.aw?['','dusk','night'][z.g%3]:''}}
const fadd=k=>{const o=Math.max(0,(Z().age||0)-32);return{s:-o*.8,d:Z().age>=40?10:0,m:-o*1.4}[k]};
function mods(M){const z=Z(),o=Math.max(0,(z.age||0)-32),w=z.wear||0,p=1-o*.006-w*.0008;M.run*=p;M.steal*=p;M.pow*=1-o*.004-w*.0005;M.jab=Math.max(.8,M.jab+fadd('s')*.008);M.dmg+=fadd('d')*.009;M.foot=Math.max(.8,M.foot+fadd('m')*.0045);if(z.age>=40)M.talk=Math.min(.95,M.talk+.25);SP.mods(M)}

/* ==================== 畫面 ==================== */
NICK.push(['uncle','國民阿伯','打到 40 歲還沒退休',()=>Z().age>=40],['atm','聯盟提款機','職棒罰款超過 200 萬',()=>g3(Z().car?.me,'fn')>200],['bye','流浪漢','待過 4 支職棒球隊',()=>Z().seen?.length>=4],['knee','算盤大師','被趕出場後在家跪過 5 次',()=>Z().love?.kn>=5],['wed','婚禮擂台主','在自己的婚禮上打贏',()=>Z().love?.wb],['derby','煙火師傅','贏過全壘打大賽',()=>Z().tro.some(t=>t.n==='全壘打大賽冠軍')],/* 嗆聲大賽已經拿掉，留給以前拿過的人 */['mic','麥克風殺手','贏過以前的嗆聲大賽',()=>Z().tro.some(t=>t.n==='嗆聲大賽冠軍')]);
const css=document.createElement('style');css.textContent=`#car .mo{justify-self:start;background:var(--sun);border:3px solid var(--ink);border-radius:12px;padding:3px 12px;font-weight:900;font-size:17px}#car .tb.t6{grid-template-columns:repeat(3,1fr)}#car .kd{width:100%;border:3px solid var(--ink);border-radius:14px}#car .rp{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;border-top:2px solid #dfeaf0;padding:8px 0;font-weight:700;font-size:15px;align-items:baseline}#car .rp:first-child{border:0}#car .rp b{font-weight:900;font-size:19px;font-variant-numeric:tabular-nums}#car .rp span{grid-column:1/-1}#car .rp.w b{color:#137a3c}
#car .ag{display:grid;gap:4px;font-weight:700;font-size:15px}#car .ag i{display:block;height:18px;border:3px solid var(--ink);border-radius:10px;background:#fff;overflow:hidden}#car .ag i::after{content:'';display:block;height:100%;width:var(--w);background:var(--red)}#car tr.my td{background:#fff0b8}#car .yt{overflow-x:auto}#car .yt td{white-space:nowrap;font-size:14px;padding:5px 6px}#car .yt td:last-child{font-size:14px}
@media(orientation:landscape) and (max-height:560px){#car .tb.t6{grid-template-columns:repeat(6,1fr)}}`;document.head.append(css);
const {seg,ops,fc}=K,A3=()=>`${Z().age} 歲`,ST=(q,ip=CFG.innings)=>`<div class="st"><div>打擊率<b>${SX.r3(SX.F.avg(q))}</b></div><div>安打<b>${g3(q,'h')}</b></div><div>全壘打<b>${g3(q,'hr')}</b></div><div>二壘安打<b>${g3(q,'d2')}</b></div><div>打點<b>${g3(q,'rbi')}</b></div><div>盜壘<b>${g3(q,'sb')}</b></div><div>守備率<b>${SX.r3(SX.F.fp(q))}</b></div><div>打贏架<b>${g3(q,'bw')}</b></div>${g3(q,'d3')?`<div>三壘安打<b>${g3(q,'d3')}</b></div>`:''}${K.fkH(q)}</div>${g3(q,'o')||g3(q,'bf')?K.pitBox(q,ip):''}`;
const lg=i=>K.logo(K.club(Z().T[i].f)),nm=i=>Z().T[i].n,rec=i=>{const r=Z().rec[i];return`${r.w} 勝 ${r.l} 敗${r.t?' '+r.t+' 和':''}`};
const table=()=>[0,1].map(d=>`<h3>${DIV[d]}</h3><table><tr><th>球隊</th><th>勝</th><th>敗</th><th>和</th><th>勝率</th></tr>${rank(d).map((i,k)=>`<tr class="${i===mi()?'my':''}"><td>${k+1} ${Z().T[i].s}</td><td>${Z().rec[i].w}</td><td>${Z().rec[i].l}</td><td>${Z().rec[i].t}</td><td style="font-size:15px">${SX.r3(rate(i))}</td></tr>`).join('')}</table>`).join('')+'<p>兩區前 2 名進季後賽，準決賽 3 戰 2 勝，總決賽 5 戰 3 勝。</p>';
// 季後賽對戰表。還沒打季後賽時用目前的戰績排
const tree=P=>SX.tree({...P,ch:P.champ,n:[CFG.semi,CFG.final],team:i=>({s:Z().T[i].s,cap:lg(i),me:i===mi()})}),
 bracket=()=>Z().ph==='po'&&Z().po?`<div class="box"><h3>第 ${Z().py} 季季後賽</h3>${tree(Z().po)}<button class="big alt" data-psx="1">看季後賽數據</button></div>`:'',
 preT=()=>Z().po||!Z().g?'':`<h3>季後賽對戰表</h3><p>照目前的戰績排的，打完 ${CFG.games} 場才會確定。</p>${tree({r:0,ser:semis()})}`;
// 職棒生涯加總：打完的球季加上正在打的這一季（季末 book() 之後就不用再加）
function carT(){const z=Z(),D={};SX.add(D,'me',z.car.me);if(z.pp.at(-1)?.y!==z.py)SX.add(D,'me',line());return D.me?.g?D.me:null}
// 從高中到現在的累積：[高中, 打完的每一季, 這一季]。收藏櫃的里程碑用的，跟「成績」分頁的高中總計加職棒生涯一樣
function sums(){const z=Z();return z.car?[z.hs||{},z.pp||[],z.pp?.at(-1)?.y===z.py?{}:line()]:[hsLine(z.tot||{}),[],{}]}
// 你自己的季後賽成績：這一季的，和整個職棒生涯加起來的（以前的球季沒有記）
function poMine(){const z=Z(),now=z.ph==='po'&&z.po?.sx[me()],D={};for(const x of z.pp)if(x.po)SX.add(D,'me',x.po);if(now)SX.add(D,'me',now);return(now?`<h3>第 ${z.py} 季季後賽</h3>${ST(now)}`:'')+(D.me&&z.pp.some(x=>x.po)?`<h3>生涯季後賽</h3>${ST(D.me)}`:'')+(D.me&&z.pp.some(x=>x.r&&!x.po)?'<p>季後賽成績從更新後才開始留，更早的球季沒有算進來。</p>':'')}
const years=()=>Z().pp.length?`<div class="yt"><table><tr><th>球季</th><th>球隊</th><th>打擊率</th><th>全壘打</th><th>打點</th><th>結果</th></tr>${Z().pp.slice().reverse().map(x=>`<tr><td>${x.y}（${x.age} 歲）</td><td>${Z().T.find(t=>t.f===x.f).s}</td><td>${SX.r3(SX.F.avg(x.L))}</td><td>${g3(x.L,'hr')}</td><td>${g3(x.L,'rbi')}</td><td>${['第 '+x.rk+' 名','四強','亞軍','總冠軍'][x.r]}</td></tr>`).join('')}</table></div>${Z().pp.some(x=>g3(x.L,'o'))?`<div class="yt"><table><tr><th>球季</th><th>勝敗</th><th>防禦率</th><th>局數</th><th>三振</th><th>WHIP</th></tr>${Z().pp.filter(x=>g3(x.L,'o')).reverse().map(x=>`<tr><td>${x.y}（${x.age} 歲）</td><td>${g3(x.L,'w')}勝${g3(x.L,'l')}敗</td><td>${SX.r2(SX.F.era(x.L,CFG.innings))}</td><td>${SX.ip(x.L.o)}</td><td>${g3(x.L,'pk')}</td><td>${SX.r2(SX.F.whip(x.L))}</td></tr>`).join('')}</table></div>`:''}`:'';
const nickL=()=>NICK.filter(x=>x[0]!=='mic'||Z().nick.includes('mic')).map(([k,n,d])=>{const z=Z(),h=z.nick.includes(k);return`<div class="ln"><span>${h?n:'？？？'}<small>${d}</small></span>${h?`<button data-ti="${k}" ${z.title===k?'disabled':''}>${z.title===k?'使用中':'換這個'}</button>`:''}</div>`}).join('');
const wearT=()=>`<h3>身體</h3><div class="nw"><span>${WEAR[wearL()]}${Z().age>=CFG.old?'。'+(Z().age>=40?'爬樓梯要休息兩次，但是嗆人越來越準':'跑一壘會喘，對手開始叫你阿伯'):''}</span></div>`;
const conT=()=>{const z=Z();return z.con.left>1?`合約還有 ${z.con.left} 年，年薪 ${wan(z.con.sal)}${DE.conX()}`:`合約今年到期，年薪 ${wan(z.con.sal)}${DE.conX()}`};
const alarm=()=>{const z=Z(),ed=z.age+1>=CFG.old&&z.con.left<=1&&z.age<CFG.max&&z.pp.length;if(z.age>=CFG.max)return'<div class="nw"><span>你 45 歲了，這是最後一季。隊友幫你準備了拐杖，投手也不敢投太快。</span></div>';return ed?`<div style="display:grid;gap:4px"><h3>明年還有沒有球打？</h3><p class="q" style="font-size:16px">${pre()}</p>${why().map(([v,t,d])=>`<div class="ln"><span>${['😟','😐','😀'][v]} ${t}<small>${d}</small></span></div>`).join('')}</div>`:''};
function hub(){const z=Z();step();K.ST.tick();K.HR.tick();if(home()!=='hub'){K.view=home();return V[K.view]()}const w=mi(),end=z.g>=CFG.games&&z.ph==='reg',s=z.ph==='po'&&myS();if(K.tab!=='play')return K.pages(body);let m;
  if(z.G)m=`<p class="q">比賽打到一半，${z.G.inn} 局${K.bot(z.G)?'下':'上'}</p><button class="big" data-play>繼續比賽</button>`;
  else if(z.ph==='po')m=z.po.end?`<p class="q">${z.po.champ===w?'你們是總冠軍！':'總冠軍是'+nm(z.po.champ)}</p><button class="big" data-pend>結束這一季</button>${z.po.me>1&&X.party?`<button class="link" data-gala>再看一次${z.po.me===3?'慶祝':'頒獎'}</button>`:''}`:`<p class="q">${z.po.r?'總決賽':'準決賽'}第 ${s.w[0]+s.w[1]+1} 戰，對${nm(other(s))}</p><div class="vs2">${lg(other(s))}</div><p>目前 ${s.a===w?s.w[0]+' 勝 '+s.w[1]:s.w[1]+' 勝 '+s.w[0]} 敗，先贏 ${need()} 場。季後賽全部自己打。</p>${K.ST.vs(other(s))}${K.tips(other(s))}${SP.pre(other(s))}${K.role()}<button class="big" data-play>去比賽</button>`;
  else if(end){const k=R1(w);m=`<p class="q">例行賽打完，${DIV[div(w)]}第 ${k+1} 名</p>${k<2?'<button class="big" data-ppo>打季後賽</button>':'<p>今年沒有進季後賽，在家看電視。</p><button class="big" data-ppo>看誰拿冠軍</button>'}`}
  else{const n=z.blk.k-z.g,o=z.sch[z.g];m=n>0?`<p class="q">${z.blk.k<CFG.games?`下一場重頭戲在第 ${z.blk.k+1} 場`:`例行賽剩 ${n} 場`}</p><p>${z.blk.t?z.blk.t+'。':''}${z.blk.k<CFG.games?'中間':'最後'} ${n} 場也會照常出賽，算進你的成績。</p>${z.me.pos==='P'||z.bn?K.role():''}<button class="big" data-pskip>先打完這 ${n} 場</button>`:`<div class="me">${lg(o)}<div><p class="q">${z.g%2?'客場':'主場'}　對${nm(o)}</p><span>${rec(o)}</span></div></div>${z.blk.t?`<span class="tag">${z.blk.t}</span>`:''}${K.ST.vs(o)}${K.tips(o)}${SP.pre(o)}${K.role()}<button class="big" data-play>去比賽</button>`}
  const[q,go]=K.sink(m);return X.topB(HD,1)+`<div class="box"><div class="me">${fc('fs',z.fx.eye?'sorry':'normal',184)}<div><b>${z.me.no} 號　${z.me.n}</b><span>${K.title()} ${nm(w)}</span><span>職棒第 ${z.py} 季，${A3()}</span><span>${rec(w)}，第 ${Math.min(CFG.games,z.g+1)} / ${CFG.games} 場</span><span>${K.trustT()}</span></div></div>${q}</div>
  ${bracket()}${K.newsB()}${go}${halfB()}`+K.nav()}
const body=t=>{const z=Z();return t==='me'?`<canvas class="kd" id="crK" width="800" height="420" role="img" aria-label="球員卡"></canvas><p>${conT()}，存款 ${wan(z.money)}</p><p>${DE.faT()}</p>${DE.hist()}`+alarm()+K.ST.box()+K.levels()+wearT()+LV.text():t==='mate'?K.mates():t==='st'?`<h3>第 ${z.py} 季</h3>${ST(line())}<div class="two2"><button class="big alt" data-psx>完整數據</button><button class="big alt" data-aw>排行榜</button></div>${carT()?`<h3>職棒生涯</h3>${ST(carT())}`:''}${poMine()}${years()}${AL.shelf()}<h3>高中總計</h3>${z.hs?ST(z.hs,5):''}${z.tro.length?`<h3>獎盃</h3><div class="nw">${z.tro.slice().reverse().map(t=>`<span>${/亞軍$/.test(t.n)?'🥈':'🏆'} ${t.p||t.n==='結婚證書'?'職棒第 '+t.y+' 季':'高中'+'一二三'[t.y-1]+'年級'} ${t.n}</span>`).join('')}</div>`:''}${K.ST.story()}`:t==='rk'?table()+preT():t==='shop'?SP.page():nickL()};
const foot=()=>`<button class="link" data-pret>宣布退休</button><button class="link" data-hzh>回家</button><button class="link" data-words>棒球小知識</button><button class="link" data-exit>回首頁</button>`;
Object.assign(V,{
 rec(){const L=K.R?.L||[];return`<h2>體育報</h2><div class="box">${K.R?.h?`<p class="q">${K.R.h}</p>`:''}${L.map(x=>`<div class="rp ${x.w>0?'w':''}"><b>${x.us}：${x.th}</b><em style="font-style:normal">第 ${x.n} 場 對${Z().T[x.o].s}，${x.w>0?'贏':x.w<0?'輸':'平手'}</em><span>你今天 ${x.txt}。</span></div>`).join('')}</div><button class="big" data-hub>回球隊</button>`},
 star(){const z=Z(),q=z.star,d=DIV[div(mi())];
  if(!q.in)return`<h2>明星賽投票結果</h2><div class="box"><div class="me">${fc('fs','sorry',184)}<p class="q">你拿到 ${q.mine.toLocaleString('en-US')} 票，排第 ${q.r} 名，沒有選上。</p></div>${q.top.map(([n,i,v],k)=>`<div class="ln"><span>${k+1} ${n}<small>${z.T[i].s}</small></span><em>${v.toLocaleString('en-US')} 票</em></div>`).join('')}<p>球迷看的是成績、個性，還有球隊贏不贏。隊友越挺你，幫你拉票的人越多。</p></div><button class="big" data-stx>在看台吃雞排，等下半季</button>`;
  if(q.step===0)return`<h2>${d}明星隊</h2><div class="box"><div class="me">${fc('fs','happy',184)}<p class="q">你選上明星賽了！第 ${q.r} 名，${q.mine.toLocaleString('en-US')} 票。</p></div>${K.ST.rn&&[...q.us,...q.th].includes(K.ST.rn)?`<div class="nw"><span>⚡ ${K.ST.rn}也選上了：「${q.us.includes(K.ST.rn)?'今天先跟你同一隊，明天就不算。':'明星賽？我是來贏你的。'}」</span></div>`:''}${q.foe?`<div class="nw"><span>壞消息：${q.foe}也選上了，跟你同一隊，還坐你旁邊。</span></div>`:''}<p>今天有三個活動：全壘打大賽、明星賽、大亂鬥。成績不算進球季。</p></div><button class="big" data-std="1">開始</button><button class="link" data-stx>假裝受傷，回家睡覺</button>`;
  if(q.step===1&&q.rv)return`<h2>換${q.rv.find(x=>x[1]<0)?.[0]||'對手'}打，你去看台</h2><div class="box"><p class="q">他的全壘打飛過來，接到就不算全壘打，還多一次出局。</p>${[[me(),q.hr],...q.rv].map(([n,v])=>`<div class="ln"><span>${n}</span><em>${v<0?'還沒打':v+' 支'}</em></div>`).join('')}</div><button class="big" data-drv="0">去看台搶球</button><button class="link" data-drv="1">不接了，讓他們自己打完</button>`;
  if(q.step===1)return`<h2>全壘打大賽</h2><div class="box"><p class="q">每個人 ${CFG.derby} 次出局，看誰打出去最多。</p><p>沒打成全壘打就算一次出局。餵球阿伯投得很慢，放心揮大力一點。剛好過牆的球可能被外野手沒收，飛進看台的球迷會搶，不過常常漏接。你打完換別人，你可以到看台上接走他們的全壘打。${q.at?`目前 ${q.hr} 支，出局 ${outD(q)} / ${CFG.derby}。`:''}</p></div><button class="big" data-dby>${q.at?'繼續':'走上打擊區'}</button><button class="link" data-std="3">跳過</button>`;
  if(q.step===2&&q.dr)return`<h2>${q.dr[0][0]===me()?'全壘打大賽冠軍！':'全壘打大賽結束'}</h2><div class="box">${q.dr.map(([n,v],k)=>`<div class="ln"><span>${k+1} ${n}</span><em>${v} 支</em></div>`).join('')}${q.ct?`<p>你有 ${q.ct} 支被接走了。</p>`:''}${q.fc?`<p>你在看台上接走了別人 ${q.fc} 支。</p>`:''}</div><button class="big" data-std="3">接下來：明星賽</button>`;
  if(q.step===2||q.step===3)return`<h2>明星賽</h2><div class="box"><div class="me">${fc('fs','happy',184)}<p class="q">兩隊的明星都站上來了，換真正的比賽。</p></div><p>接下來是明星賽，今年打<b>${SPS[spc().k[1]].n}</b>。你只要打自己的打席、守自己的位置，其他人會自己來。${q.foe?q.foe+'也跟你同一隊，小心一點。':''}</p>${spT(spc().k[1])}</div><button class="big" data-stg>${z.G?.star?'繼續明星賽':'上場'}</button><button class="link" data-stx>不打了，回球隊</button>`;
  if(q.step===5){const c=CH.html(chQ(),chN());return`<h2>${c.h==='打架冠軍'?'大亂鬥':c.h}</h2><div class="box"><div class="me">${fc('fs',c.mood,184)}<p class="q">${c.say}</p></div>${c.box}${c.btn?'':fiH()}</div>${c.btn?`<button class="big red" data-chg>${c.btn}</button><button class="link" data-stx>先溜了，回球隊</button>`:'<button class="big" data-stx>回到球季</button>'}`}
  const r=q.res;return`<h2>${r.w?d+'明星隊贏了！':r.d?'平手':'輸了，不過很好玩'}</h2><div class="box"><p class="q" style="text-align:center;font-size:30px">${r.us}：${r.th}</p><div class="me">${fc('fs',r.mvp?'happy':'normal',184)}<p class="q">${r.mvp?'你是明星賽 MVP！獎品是一台腳踏車，已經停在你家門口了。':'明星賽 MVP 是'+r.n+'。'}</p></div>${r.note||''}</div>${CH?'<button class="big" data-std="5">最後一項：大亂鬥</button><button class="link" data-stx>不打架，回到球季</button>':'<button class="big" data-stx>回到球季</button>'}`},
 warm(){const z=Z(),q=spc(),i=warmI();if(i<0)return hub();const k=q.k[i];if(q.d[i]===1){const r=q.r;return`<h2>${r.w?'熱身贏了！':r.d?'熱身平手':'熱身輸了，沒關係'}</h2><div class="box"><div class="vs2">${lg(r.o)}</div><p class="q" style="text-align:center;font-size:30px">${r.us}：${r.th}</p>${lineT(r.t)?`<p>你今天 ${lineT(r.t)}。</p>`:''}${r.note||''}<p>熱身賽不算戰績和成績。</p></div><button class="big" data-wmx>${i?'去打季後賽':'球季開始！'}</button>`}
  return`<h2>${SPW[i]}</h2><div class="box">${i?'':`<p class="q">今年抽到這三種特殊賽</p>${q.k.map((x,j)=>`<div class="ln"><span>${SPS[x].n}<small>${SPW[j]}</small></span>${j?'':'<em>這一場</em>'}</div>`).join('')}`}<p>${i?'季後賽開打前，先打一場輕鬆的。':'球季開始前，先打一場熱身。'}不算戰績和成績，你只要打自己的打席、守自己的位置。</p>${spT(k)}</div><button class="big" data-wmg>上場熱身</button><button class="link" data-wmx>這場不打</button>${halfB()}`},
 /* 自動打完不能反悔，先問一次 */
 half(){const z=Z(),a=z.g<CFG.star,n=halfTo()-z.g;return`<h2>${halfT()}讓系統打？</h2><div class="box"><div class="me">${fc('fs','normal',184)}<p class="q">系統會打完第 ${z.g+1} 場${n>1?`到第 ${halfTo()} 場`:''}，${a?'明星賽前停下來':'季後賽前停下來'}。</p></div><p>系統照你在職棒自己打的成績打，大約打到八成五，打得少就先照你的實力。成績和罰款都照算。${a?'明星賽':'季後賽'}留給你自己打。</p><p>中間的突發事件、故事和感情會變少。打完以後不能重來。</p></div><button class="big" data-phgo>讓系統打這 ${n} 場</button><button class="link" data-pqn>先不要，自己打</button>`},
 trade(){const q=Z().deal,t=nm(q.j);return`<h2>總教練叫你進辦公室</h2><div class="box"><div class="me">${lg(q.j)}<p class="q">球隊想拿你去換${t}的${q.n}。</p></div><p>${q.why}</p><div class="nw"><span>${t}：${rec(q.j)}</span></div></div><button class="big" data-trd="1">收行李，去${Z().T[q.j].s}</button><button class="big red" data-trd="0">揍總教練，拒絕交易</button><p style="text-align:center">打贏就留下來，打輸還是要去。</p>`},
 yr(){const z=Z(),x=z.pp.at(-1),y=z.yr;return`<h2>第 ${x.y} 季結束</h2><div class="box"><div class="me">${fc('fs',y.me===3||y.got.length?'happy':'normal',184)}<div><b>${['分區第 '+x.rk+' 名','打進四強','亞軍','總冠軍！'][y.me]}</b><span>${nm(z.T.findIndex(t=>t.f===x.f))} ${x.w} 勝 ${x.l} 敗${x.t?' '+x.t+' 和':''}</span><span>${y.got.length?'拿下 '+y.got.join('、'):'今年沒有拿到個人獎'}</span>${y.me!==3?`<span>總冠軍是${nm(y.champ)}</span>`:''}</div></div>${y.au?`<div class="nw"><span>這一季有 ${y.au} 場是系統幫你打的。</span></div>`:''}${y.bo?`<div class="nw"><span>💰 ${y.bo}</span></div>`:''}${giftB(y)}${ST(x.L)}<div class="two2"><button class="big alt" data-psx>完整數據</button><button class="big alt" data-aw>排行榜</button></div></div>${K.ST.yearBox()?`<div class="box">${K.ST.yearBox()}</div>`:''}${AL.fresh()}${y.ch.length?`<div class="box"><h3>大家最近怎麼說你</h3><div class="nw">${y.ch.map(([,k])=>`<span>${K.say(k)}</span>`).join('')}</div></div>`:''}<button class="big" data-pnext>${z.age>=CFG.max?'脫下球衣':'進入休賽季'}</button>`},
 deal:()=>DE.page(foot()),
 /* 退休不能反悔，先問一次 */
 quit(){const z=Z();return`<h2>真的要退休嗎？</h2><div class="box"><div class="me">${fc('fs','sorry',184)}<div><b>${z.me.no} 號　${z.me.n}</b><span>${z.age} 歲，職棒第 ${z.py} 季</span></div></div><p class="q">退休以後就不能再上場，也不能反悔。</p><p>接下來會直接看名人堂的結果和退休相簿。</p></div><button class="big alt" data-pqn>再想想</button><button class="big" data-pqy>確定退休</button>`},
 none(){return`<h2>電話沒有響</h2><div class="box"><div class="me">${fc('fs','sorry',184)}<p class="q">合約到期，沒有球隊要跟你續約。</p></div>${why().map(([v,t,d])=>`<div class="ln"><span>${['😟','😐','😀'][v]} ${t}<small>${d}</small></span></div>`).join('')}</div><button class="big" data-plast>去測試會拚最後一次</button><button class="big alt" data-pret2>就到這裡，光榮退休</button>`},
 off(){const z=Z();if(home()!=='off')return V[K.view=home()]();if(K.tab!=='play')return K.pages(body);return X.topB(HD,1)+`<h2>休賽季</h2><div class="box"><div class="me">${fc('fs','normal',184)}<div><b>明年 ${z.age+1} 歲</b><span>${nm(mi())}，${conT().replace('今年','明年')}</span><span>${WEAR[wearL()]}</span></div></div>${z.tn?.length?`<div class="nw">${z.tn.map(x=>`<span>🔁 ${x}</span>`).join('')}</div>`:''}
  ${z.ask?`<p class="q">${coach()}：「你有沒有考慮過，在家泡茶也不錯？」</p>${ops('pask',[['hit','揍他，讓他改變主意','打贏他會再相信你一年'],['no','「我還能打！」','他不太相信，明年可能坐板凳'],['ret','「好，我退休」','直接去名人堂報到']],'','o1')}`:`${K.cards().offB()||'<p class="q">行李收好了，春訓見。</p>'}${z.slot?`<p class="q">拳擊教練還在等你，可以多練一次</p><div class="op o1">${Object.entries(TN).map(([k,[n,d]])=>`<button data-tn="${k}">🥊 ${n}<small>${d}</small></button>`).join('')}</div>`:''}`}</div>${z.ask?'':`<button class="big go ${K.cards().left()?'alt':''}" data-pgo>${K.cards().left()?'不選了，直接開季':'新球季開始'}</button>`}`+K.nav()},
 ret(){const z=Z(),h=z.hof,a=z.car.me||{},b=Object.keys(z.fe).filter(n=>z.fe[n].bro),f=Object.keys(z.fe).filter(n=>z.fe[n].foe);return AL.album({stat:ST,
  cover:`${HD}<canvas class="kd" id="crK" width="800" height="420" data-hof="1" role="img" aria-label="退休紀念照"></canvas><p class="q" style="text-align:center">${h.t}</p><p style="text-align:center">${h.d}</p><p style="text-align:center">${{age:'打滿 45 歲，全場起立鼓掌',cut:'測試會沒有考過，你把手套留在更衣室',own:'你自己決定離開，帥氣地揮揮手'}[h.w]}。打了 ${h.n} 季，${h.age} 歲退休。</p>${K.ST.fame()}`,
  bye:`<h3>大家的感言</h3><div class="nw">${bossBye()}${b[0]?`<span>${b[0]}：「打架要找誰衝第一個？我會想你。」</span>`:''}${f[0]?`<span>${f[0]}：「終於走了！…明天要不要一起吃飯？」</span>`:''}${umpBye()}<span>${coach()}：「便當錢記得還我。」</span>${K.HR.bye()}${K.ST.words([b[0],f[0]].filter(Boolean))}${kidBye([b[0],f[0]])}</div>${LV.speech()}`,
  rec:`<h3>職棒生涯</h3>${ST(a)}${h.rec.length?`<h3>打破的聯盟紀錄</h3><div class="nw">${REC.filter(x=>h.rec.includes(x[1])).map(([k,n,w,v])=>`<span>📜 生涯${n} ${g3(a,k)}，超過${w}的 ${v}</span>`).join('')}</div>`:''}${years()}${z.tro.length?`<h3>獎盃 ${z.tro.length} 座</h3><div class="nw">${Object.entries(z.tro.reduce((o,t)=>(o[t.n]=(o[t.n]||0)+1,o),{})).map(([n,k])=>`<span>🏆 ${n}${k>1?' '+k+' 次':''}</span>`).join('')}</div>`:''}
  <h3>名人堂</h3>${[{n:z.me.n,hof:h,fi:z.fi||z.id,g:z.fam?z.fam.length+1:0},...z.old.filter(x=>x.hof)].sort((a,b)=>hofT(a)-hofT(b)||b.hof.s-a.hof.s).map((x,i)=>`<div class="ln"><span>${i+1} ${x.n}<small>${x.hof.n} 季，${x.hof.L.h} 安打 ${x.hof.L.hr} 全壘打${x.hof.L.w?' '+x.hof.L.w+' 勝':''}</small>${K.HR.tag(x)}</span><em>${x.hof.t}</em></div>`).join('')}${K.HR.btn()}<p class="sge">這就是你的一生。</p>`,
  end:`<button class="big" data-hrs>把手套交給下一代</button><button class="big alt" data-reset>${K.sure?z.fam?'再按一次，族譜也會刪掉':'再按一次，開始新的人生':'不傳了，捏一個新的人從零開始'}</button>`})}});
/* 退休感言：老闆、以前的老闆、最常被揍的主審、接你櫃子的學弟 */
const bossBye=()=>{const z=Z(),t=z.T[mi()],o=z.seen.filter(f=>f!==z.club),e=o.length&&z.T.find(x=>x.f===o[0]);return`<span>${t.s}的老闆：「${z.con?.sal>=2000?'他的年薪，我要繳到我孫子長大。值得啦。':'我辦公室的茶終於可以自己喝了。'}」</span>${e?`<span>${e.s}的老闆：「當年讓他走，我太太到現在還在唸我。」</span>`:''}`},
 umpBye=()=>{const z=Z(),a=z.car?.me||{},n=Object.entries(z.um||{}).sort((x,y)=>y[1].c-x[1].c)[0];return n?.[1].c?`<span>${UMPD.nm(n[0])}：「他揍過我 ${n[1].c} 次。今天我可以把護具收起來了嗎？」</span>`:`<span>主審：「${g3(a,'uo')+g3(a,'ux')?'我可以把護具收起來了嗎？':'你是最有禮貌的球員。'}」</span>`},
 kidBye=no=>{const z=Z(),s=z.sg?.rv?.n,m=mates().find(m=>!no.includes(m.n)&&m.n!==s);return m?`<span>${m.n}：「他的櫃子我先佔走了，裡面還有一個便當，不知道是哪一年的。」</span>`:''};
/* 球員卡和退休紀念照 */
function after(){LV.paint();DE.paint();AL.paint($('car'));const c=$('crK');if(!c)return;const z=Z(),g=c.getContext('2d'),k=K.club(z.club),hof=c.dataset.hof,INK='#17324a',tx=(s,x,y,q,col='#fff',al='left')=>{g.font=`${q}px Huninn,"PingFang TC",sans-serif`;g.textAlign=al;g.lineJoin='round';g.lineWidth=q/4.5;g.strokeStyle=INK;g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y)},em=(s,x,y,q)=>{g.font=q+'px sans-serif';g.textAlign='center';g.fillStyle='#000';g.fillText(s,x,y)};
  g.fillStyle=hof?'#c9962e':k.c;g.fillRect(0,0,800,420);g.fillStyle='#ffffff33';for(let i=0;i<8;i++){g.beginPath();g.moveTo(i*130-60,420);g.lineTo(i*130+20,0);g.lineTo(i*130+80,0);g.lineTo(i*130,420);g.fill()}g.fillStyle='#0003';g.fillRect(0,352,800,68);
  const ch=eqv('chair'),car=eqv('car');const m=document.createElement('canvas');m.width=600;m.height=660;K.face(m,z.me.face,{...K.kit(),mood:hof?'happy':'smirk',fx:K.fx()});const cp=ch&&X.chairs.shot(ch[0]);
  g.drawImage(m,25,68,320,352);tx(z.me.no+' '+z.me.n,370,90,58);tx(k.n,372,146,36,'#ffd23e');tx(hof?`${z.hof.n} 季，${z.hof.age} 歲退休`:`${z.age} 歲　${PN[z.me.pos]}`,372,196,30);if(car){const c=K.carPic?.(car[0]);if(c)g.drawImage(c,572,166,216,216)}if(cp)g.drawImage(cp,z.age>=45?396:366,hof?186:208,hof?180:206,hof?180:206);/* 座位放在旁邊，才看得出是哪一張 */if(z.age>=45)em('🦯',352,330,90);if(hof)tx(z.hof.t,575,398,36,'#ffd23e','center')}
function fightC(cb){const F=mates().filter(m=>m.f>=2).sort((a,b)=>b.f-a.f).slice(0,5).map(m=>m.n);while(F.length<5)F.push(mates().find(m=>!F.includes(m.n)&&m.a<3)?.n||'路過的記者'+F.length);K.side('dug');K.hero(0);X.enter('play');DG.guest({us:[me(),...F],them:[coach(),'打擊教練','投手教練','體能教練','防護員','球隊經理'],names:['你們','教練團']},r=>{if(r.win)add(Z().tot,'bw');else if(!r.tie){add(Z().tot,'bl');Z().fx.eye=2;hurt(CFG.wear.bl)}cb(r.win);K.nicks();K.mods();K.save();K.back();K.go(home());show('car')});show('')}
function leave(){const z=Z(),q=z.deal,a=mi(),n=q.n,x=ros(a)[21];sync();ros(a)[21]=n;ros(q.j)[q.b]=x;for(const[i,j,k]of[[q.j,a,n],[a,q.j,x]]){const L=z.sx[i][k];if(L){delete z.sx[i][k];z.sx[j][k]=L}}move(z.T[q.j].f);for(let k=z.g;k<CFG.games;k++)if(z.sch[k]===q.j)z.sch[k]=a;/* 賽程裡的新東家換成老東家 */z.deal=null;z.mvd=z.py;z.trust=cl(z.trust,34,60);z.blk.t='';news('你被交易到'+nm(mi())+'，櫃子上還貼著'+n+'的名字')}
function click(d,has){const z=Z();if(has('progo')){z.hs=hsLine(z.tot);start();K.save();K.dress();K.go('hub');return 1}if(z?.me&&(LV.click(d,has)||z.pp&&AL.click(d,has)))return 1;if(z?.stage==='draft'&&DE.click(d,has))return 1;if(!z?.T)return;if(SP.click(d,has)||DE.click(d,has))return 1;
  if(has('pskip')){skip();K.go('rec')}else if(has('phalf'))K.go('half');else if(has('phgo'))halfYear();else if(has('ppo')){poStart();K.save();K.go('hub')}else if(has('pend'))yearEnd();else if(has('pnext'))next();
  else if(has('psx')){const P=z.po,v=K.view,y=$('car').scrollTop;SX.open({more:1,ip:CFG.innings,title:'職棒第 '+z.py+' 季數據',back:'回生涯',close(){show('car');K.go(v);$('car').scrollTop=y},need:Math.max(3,Math.ceil(z.g*1.4)),data:i=>z.sx[i],pos:(i,n)=>n===me()&&i===mi()?PN[z.me.pos]:({DH:'指定打擊',B:'替補'})[slotP(ros(i).indexOf(n))]||PN[slotP(ros(i).indexOf(n))]||'',note:'只算例行賽。你沒有自己打的比賽是照你的表現模擬的。',teams:z.T.map((t,i)=>({i,s:t.s,n:t.n,cap:lg(i),me:i===mi(),tm:{...z.rec[i],...z.tm[i]}})),
   po:{on:+d.psx||P&&P.ss?.some(o=>Object.keys(o).length),need:SX.poNeed(P?.tm,1.4),data:i=>P?.ss?.[i],none:!P?'打完 '+CFG.games+' 場例行賽，季後賽開始後才會有紀錄。':P.ss?undefined:'之前打的季後賽沒有留下紀錄，打完下一場就會開始記。',note:(P?.late?'季後賽數據從更新後才開始記，之前打的沒有算進來。':'')+'只算季後賽，和例行賽分開。電腦球隊互打的比賽是模擬的。',
    teams:(P?(P.semi||P.ser).flatMap(s=>[s.a,s.b]).sort((a,b)=>a-b):[]).map(i=>({i,s:z.T[i].s,n:z.T[i].n,cap:lg(i),me:i===mi(),tm:SX.poTm(P.tm?.[i])}))}})}
  else if(has('pret'))K.go('quit');else if(has('pqn'))K.go(home());else if(has('pqy')||has('pret2'))retire('own');
  else if(has('plast')){z.last=1;z.trn=0;z.stage='try';K.save();K.go('trpick')}
  else if(has('pask')){if(d.pask==='ret')return K.go('quit'),1;z.ask=0;if(d.pask==='no'){z.trust=Math.min(z.trust,26);K.save();K.render()}else fightC(w=>{z.trust=w?65:15;news(w?coach()+'摸著黑眼圈：「好，你再打一年。」':'你沒打贏教練，明年要從板凳開始')})}
  else if(has('pgo')){season();K.save();K.dress();K.go('hub')}
  else if(has('trd')){z.ph='reg';if(+d.trd){leave();K.save();K.dress();K.go('hub')}else fightC(w=>{if(w){z.deal=null;news(coach()+'把合約撕掉：「你留下來，拜託不要再打了。」')}else leave()})}
  else if(has('stx')){z.G=null;z.ph='reg';K.save();K.dress();K.go('hub')}else if(has('std')){z.star.step=+d.std;z.G=null;K.save();K.go('star')}else if(has('dby'))derby();else if(has('drv'))rival(+d.drv);else if(has('stg')){z.star.step=3;starGo()}else if(has('chg'))chGo();else if(has('wmg'))warmGo();else if(has('wmx')){const i=warmI();if(i>=0){spc().d[i]=2;delete spc().r}K.save();K.go('hub')}
  else return;return 1}
const hsLine=t=>({g:t.g,pa:t.pa,ab:t.ab,h:t.h,hr:t.hr,rbi:t.rbi,bb:t.bb,k:t.k,sb:t.sb,cs:t.sx,hb:t.hbp,bw:t.bw,bl:t.bl,ch:t.fn,uo:t.ukr,ux:t.uk-t.ukr,d2:t.d2||0,d3:t.d3||0,o:t.po||0,pk:t.pk||0,pbb:t.pbb||0,ph:t.ph||0,pr:t.pr||0,er:t.er||0,eo:t.eo||0,pg:t.pg||0,w:t.pw||0,l:t.pl||0,gs:t.gs||0,cg:t.cg||0,sho:t.sho||0,sv:t.sv||0,bf:t.bf||0,phb:t.phb||0,phr:t.phr||0,...Object.fromEntries(SX.FK.map(k=>[k,t[k]||0]))});
const home=()=>K.ST.on?'story':Z().love?.e&&!Z().G&&/reg|off/.test(Z().ph)?'love':Z().be?.e&&!Z().G&&Z().ph==='reg'?'bev':warmI()>=0?'warm':({reg:'hub',po:'hub',star:'star',trade:'trade',yr:'yr',deal:'deal',none:'none',off:K.cards()?.on?'card':'off'})[Z().ph]||'hub';
const tot=n=>{const g=Z().G,a=Z().sx[mi()][n]||{},b=g?.bx?.[0][n]||{},t=n===me()?g?.t:null,v=k=>g3(a,k)+(t?t[k]:g3(b,k));return[v('h'),v('hr'),v('rbi'),v('ab'),v('h')]};
const AL=window.makeAlbum({K,X});
const DE=window.makeDeal({K,CFG,SP,pays,lastPf,offers,want,sign,mi,lg,nm,rec});
const LV=window.makeLove({K,X,CFG,nm,mi,mates,ros,home,retire});
return{repf,perf,fameV,CFG,SP,DE,carT,banned,fined,fight,AL,LV,gear,sums,garage:()=>SHOP.flatMap(x=>x[1]).filter(x=>x[4]==='car').map(x=>x[0]),wears:()=>ITEM,sub,mi,finMvp,teams,crew,look,dress,mods,fadd,fhp:(n,i)=>SP.sick(n,i)?0:cl(26+Z().py*.6,26,33),plus,sim,bat,foe,autoBat,ev,gameOn,finish,opp,aw,str:i=>Z().ts[i].s,starG,starT,derbyAuto,rows,tot,coach,hurt,trained,lastTry,home,hub,after,click,retire,skip,season,odds,halfYear,
  awT:()=>`職棒第 ${Z().py} 季個人榮譽，打完 ${Math.min(CFG.games,Z().g)} 場。12 隊一起比，黃底是你。`,want,perf};
};
