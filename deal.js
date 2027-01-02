/* 生涯職棒的合約談判，照日職的制度：新人談簽約金，之後每年冬天改一次約，不滿意可以保留、自費春訓、申請年薪仲裁，滿 8 季有國內 FA 權。由 pro.js 建立。
   這個冬天走到哪存在存檔的 dl：k 是 home 跟原球隊改約、ask 要不要宣告 FA、fa 宣告了、free 被放走、old 更新前存的開價；cp 自費春訓過。fa0 是上次用 FA 權時打完幾季。
   開價存在 of：i 哪一隊、o 一開始的開價、sal 現在的價錢（簽 1 年）、c 老闆心裡的上限（不顯示）、n 喊過幾次、u 用過的籌碼、q 老闆說的話、m 表情、x 翻臉走人、ov 砍超過減薪上限、f 老闆的長相。新人的存在 draft.dl，sal 是簽約金。
   簽好的約存在 con：left 剩幾年、sal 年薪、cl 條款、ag 有經紀人要抽成、v 用新制度簽的。金額單位是萬元 */
window.makeDeal=function({K,CFG:P,SP,pays,lastPf,offers,want,sign,mi,lg,nm,rec}){
const{cl,pick,rnd,sfx,cheer}=K.X,Z=()=>K.Z,wan=n=>n+' 萬';
/* ==================== 可以調整的數值 ==================== */
const CFG={
  rook:{top:2000,up:1.5,sal:[160,.2,320]}, // 新人：簽約金上限、選秀順位的金額乘多少；年薪 [底薪, 加順位金額的幾成, 上限]
  fa:8,fa2:4,                       // 打幾季有國內 FA 權、用過以後再幾季
  move:.7,keep:[70,1.03,48,.9],     // 改約時往行情靠近多少；成績幾分以上最少變幾倍（兩級）
  limit:[2000,.25,.4],over:.8,      // 減薪上限：年薪多少以下砍 25%、以上砍 40%；行情比上限低到幾成，球隊就會提出超過上限的減薪
  stay:8,                           // 35 歲後原球隊比別隊多給幾分機會（每年都要重簽）
  bid:[[65,6],[48,5],[30,4],[0,3]], // FA 市場有幾隊開價（包含原球隊）：成績幾分以上、幾隊。35 歲起還要看有沒有隊要你
  prem:1.15,hold:[60,.95,.25],free:.85, // FA 行情乘多少；成績幾分以上，開價不低於現在年薪的幾倍（加上球隊多有錢）；被放走時乘多少
  cards:2,                          // 一次談判最多拿幾個籌碼
  tries:3,                          // 最多喊幾次
  ask:[['客氣一點',.08],['大膽喊',.2],['獅子大開口',.4]], // 一次多要幾成
  luck:[1.04,.14],                  // 老闆的上限是開價的幾倍：最少、最多再加多少
  safe:.06,rage:3,rageM:.85,        // 超過上限多少以內不會翻臉、每超過一成多幾成機率翻臉（x3）、翻臉機率最高
  card:{mvp:.12,champ:.08,aw:.05,fan:.1,riv:.2,fa:.1,col:.12,cup:.08,hr:.06}, // 籌碼讓上限多幾成：MVP、總冠軍、其他個人獎、人氣（看多紅）、別隊的開價（最多）、明年可以 FA；新人：去念大學、盃賽冠軍、全壘打
  fan:.2,hrs:10,                    // 人氣多高、高中幾支全壘打才能拿來講
  year:{1:1,2:.95,3:.9,5:.85,10:.75},yearF:{1:1,2:.97,3:.95,5:.88,10:.8},yearO:{1:1,2:.95}, // 簽幾年，年薪變幾倍：一般、有 FA 權、35 歲起
  back:.9,                          // 只剩最後一隊時喊過頭，變回開價的幾倍
  camp:[50,.05],                    // 自費春訓：花多少、老闆的上限多幾成
  arb:{base:.1,pf:.45,aw:.25,st:.2,ej:.2,luck:.12,win:8},arbT:-8, // 仲裁：上限是球隊開價加「大膽喊」，獅子大開口不算（作者定的）；基本、成績、獎、穩定、鬧事各算多少，運氣；拿幾個獎、三年都穩又沒被趕出場就一定全贏；教練團信任加減多少
  title:[.06,.4,.1],                // 身價加成：去年每個個人獎、最多、年度 MVP 再加多少
  quick:3,                          // 一次就簽，教練團多信任你多少
  agent:{ask:1,card:1},             // 請了經紀人：多喊幾次、多用幾個籌碼，而且老闆不會翻臉（作者同意的）
  cut:.05,cut0:.1,hr:[.01,5,10],win:[.02,10,20]   // 經紀人抽幾成、以前抽幾成（補仲裁時推算用）；每支全壘打、每場勝投多領年薪的幾成，最少幾萬（最後一個是更新前簽的約）
};
// 條款：代號、名字、說明、什麼人才有、年薪（新人是簽約金）要少幾成
const CLA=[['','不用加','錢最多，省下來的紙可以包便當'],['leg','便當要有雞腿','每季開始，全隊都因為雞腿更喜歡你',0,.03],['hr','全壘打獎金','例行賽每支全壘打，多領年薪的 1%，最少 5 萬',()=>!K.noBat(),.1],['win','勝投獎金','例行賽每場勝投，多領年薪的 2%，最少 10 萬',()=>Z().me.pos==='P',.1],['fine','罰款球隊出','揍人、揍裁判被罰的錢，都由老闆付',0,.05]];
const SAY={
 hi:['「坐。茶自己倒，一杯二十塊，開玩笑的。」','「先說好，我昨天才換屋頂，手頭有點緊。」','「你先開口，我再假裝嚇一跳。」','「合約在這裡，筆在這裡，計算機我收起來了。」'],
 home:['「自己人，不要談錢，傷感情。好啦，談。」','「你的櫃子我都幫你留著，襪子也還在裡面。」','「明年也拜託了。這是球隊算出來的數字，你先喝口茶再看。」'],
 rook:['「我們從你國小就在看你了。好啦，是上禮拜。」','「你阿嬤泡的茶很好喝，我們先談錢，再喝第二杯。」'],
 down:['「今年的數字不太好看，明年的薪水也不太好看。」','「先不要看最下面那一行，先聽我說。」'],
 mad:['「我今天到此為止。要嘛簽，要嘛去找仲裁！」','老闆把茶喝光，杯子也帶走了。今年不會再加了。'],
 madR:['「我今天到此為止。要嘛簽，要嘛真的去念微積分！」','老闆把你阿嬤的茶喝光了。簽約金不會再加了。'],
 camp:['「你真的自己花錢來春訓？好啦，我們再談一次。」'],
 fa:['「明年就有別人可以搶你了，這個我知道，不用提醒我。」'],col:['「不要去念大學！微積分很難！」'],cup:['「那個盃賽我有看，我在看台上哭了。」'],hr:['「你打到停車場那支，是我的車。」'],
 yes:['「好，成交。我等一下再跟我太太說。」','「可以。我本來就想給你這麼多，真的。」','「好啦好啦，你不要再用那個眼神看我。」','「行。不過你要幫我兒子簽名。」'],
 mid:['「沒有那麼多。這個數字，再多我要去賣車了。」','「一人退一步。我退的那步比較大。」','「我把飲料機的零錢也算進去了，就這麼多。」'],
 no:['「你有沒有看到我在流汗？真的沒有了。」','「再喊，我就要叫總教練來上場打第四棒了。」'],
 gone:['「出去！門在那邊，不要把茶喝完！」','「你當我開銀行的？送客！」','老闆把合約摺成紙飛機，從窗戶射出去了。'],
 last:['「別人都不要你了，還喊？我也要降價了。」'],
 top:['「這已經是聯盟規定的最高薪水，再多會被抓去關。」'],
 mvp:['「這座獎盃很亮，我戴墨鏡看一下。」'],champ:['「總冠軍的戒指先不要在我面前晃。」'],aw:['「原來那個獎是你拿的，我還以為是同名同姓。」'],fan:['「你的球衣賣得比便當還快，這個我承認。」'],riv:['「他們真的出這麼多？那個老闆是不是撞到頭？」']};
// 談判教學：第一次談約時自動出現，用假的價錢練習。每一步：說明、只能按的那個鍵、老闆的話、表情
const TUT={sal:500,hi:'「來，先練習一次。你出招，我接招。」',L:[
 {t:'上面是老闆一開始的價錢，還可以再談。先別急著喊，點<b>年度 MVP</b>，把獎盃拿出來當籌碼。',go:'mvp',q:SAY.mvp[0],m:'smirk'},
 {t:()=>`有籌碼，老闆心裡願意給的錢就會變多。一次談判最多用 ${CFG.cards} 個，挑最有用的。再點<b>總冠軍</b>。`,go:'champ',q:SAY.champ[0],m:'smirk'},
 {t:'籌碼用完了，換你喊價。喊得越高，老闆越可能不答應。點<b>大膽喊</b>。',go:'ask1',q:SAY.yes[0],m:'happy'},
 {t:'他答應了！每次談判能喊的次數有限。這次我們故意喊太高，點<b>獅子大開口</b>，看他會怎樣。',go:'ask2',q:SAY.mad[1],m:'angry'},
 {t:r=>'他生氣了，今年不會再加錢，不過剛才談到的價錢還在。'+(r?'新人這次不用選簽幾年，以後改約才要選。先練習一次，':'接著選簽幾年，')+'點 <b>3 年</b>。',go:'y3',q:'「簽久一點好，我就不用每年冬天躲你。」',m:'normal'},
 {t:'簽得久，打不好也照領，但是每年的錢會少一點。再來是條款，加了也要少拿一點錢。點<b>便當要有雞腿</b>。',go:'leg',q:'「雞腿？好，但是從你的薪水扣。」',m:'happy'},
 {t:'價錢、年數、條款都好了。最下面的按鈕會寫清楚你最後拿多少，點下去就<b>簽約</b>。',go:'sign'}],
 end:r=>[r?'新人談的是簽約金，第一年的年薪照選秀順位算，不能談。':'不喊價、不用籌碼，直接簽名，教練會比較信任你。',r?'喊太高，老闆只會不再加錢，不會不要你。不想談，也可以直接簽。':'喊太高，原本的球隊只會不再加錢，別隊的老闆會直接走人。',`喊完還是不滿意，${r?'以後每年冬天改約時，':''}可以自己花錢去春訓再談一次，或是申請仲裁。仲裁的結果可能更高也可能更低，一定要接受。`,`打滿 ${CFG.fa} 季有 FA 權，可以讓好幾隊一起開價搶你。`]};
const css=document.createElement('style');css.textContent=`#car .op button:disabled[aria-pressed=true].dtu{background:#fff}#car .dtt b{color:var(--red,#d8402f)}#car .op button.dtg,#car .dtg{background:var(--sun);color:var(--ink);animation:dtg .55s infinite alternate ease-in-out}@keyframes dtg{to{transform:scale(1.03)}}@media(prefers-reduced-motion:reduce){#car .dtg{animation:none}}#car .dtt{border:3px solid var(--ink);border-radius:14px;background:#fff6cf;padding:10px 12px;margin:10px 0;text-align:left}#car .dlp{font-size:34px;font-weight:900;text-align:center;line-height:1.2}#car .dlp small{display:block;font-size:14px;font-weight:700}#car .me canvas.dlf{width:96px;height:106px}#car .op.dla{grid-template-columns:repeat(3,1fr)}#car .op button:disabled{opacity:.4}`;document.head.append(css);

/* ==================== 開價和籌碼 ==================== */
let at=0,yr=1,cla='';// 正在跟哪一隊談、簽幾年、加什麼條款
const r10=n=>Math.round(n/10)*10,ro=()=>Z().stage==='draft',old=()=>!ro()&&Z().age+1>=P.old,kind=()=>ro()?'ro':Z().dl?.k||'old',own=()=>/home|ro/.test(kind()),
 // 打完幾季才有 FA 權，0 是已經有了
 faIn=()=>{const z=Z();return Math.max(0,(z.fa0?CFG.fa2:CFG.fa)-(z.pp.length-(z.fa0||0)))},
 YF=()=>ro()?{1:1}:old()?CFG.yearO:faIn()?CFG.year:CFG.yearF,YS=()=>Object.keys(YF()).map(Number).filter(n=>ro()||n<=P.max-Z().age),top=()=>ro()?CFG.rook.top:P.top,
 live=()=>Z().of.filter(o=>!o.x),ag=()=>!ro()&&SP.on('agent'),tries=()=>CFG.tries+(ag()?CFG.agent.ask:0),nC=()=>CFG.cards+(ag()?CFG.agent.card:0),left=o=>tries()-o.n,ccut=()=>CLA.find(x=>x[0]===cla)?.[4]||0,pay=(s,n=yr,c=ccut())=>Math.max(60,r10(Math.min(top(),s*(YF()[n]||1))*(1-c))),full=o=>pay(o.sal,yr,0)>=top(),
 talk=(o,k,m)=>{o.q=pick(SAY[k]);o.m=m},off=()=>ro()?Z().draft.dl:Z().of?.[at],
 // 今年的成績為主，去年為輔
 // 一季拿了幾個個人獎（打架和揍主審的不算），拿越多身價越高
 crowns=x=>(x?.got||[]).filter(n=>!/打架|裁判/.test(n)).length,val=i=>{const x=Z().pp.at(-1),[a,m,v]=CFG.title;return pays(i,yp())*(1+Math.min(m,crowns(x)*a)+(x?.got?.includes('年度 MVP')?v:0))},
 yp=()=>{const L=Z().pp.slice(-2).map(x=>x.pf);return L.length>1?L[1]*.7+L[0]*.3:L[0]??40};
const open=(o,f,q,m='normal')=>Object.assign(o,{o:o.sal,c:o.sal*(CFG.luck[0]+K.hash([Z().id,'dl',Z().py||0,f].join('/'))*CFG.luck[1]),n:0,u:[],x:0,f:K.nice('m',[4,5,11],[1]),q:pick(SAY[q]),m});
// 原球隊的提議：往行情靠近，打得好不會減薪，打不好有減薪上限
function homeO(){const z=Z(),w=mi(),c=z.con.sal,v=val(w),[a,b,d,e]=CFG.keep,p=yp(),[lo,x,y]=CFG.limit,min=c*(1-(c>lo?y:x));let s=c+(v-c)*CFG.move,ov=0;
 if(p>=a)s=Math.max(s,c*b);else if(p>=d)s=Math.max(s,c*e);if(s<min){if(v<min*CFG.over){s=v;ov=1}else s=min}
 return open({i:w,sal:cl(r10(s),60,P.top),ov},z.club,s<c?'down':'home',s<c?'sorry':'normal')}
// 別隊的開價。k 是 fa 或 free
function market(k){const z=Z(),c=z.con.sal,[a,b,d]=CFG.hold;return offers(k==='fa'?CFG.bid.find(x=>yp()>=x[0])[1]:0).filter(o=>k==='fa'||o.i!==mi()).map(o=>{let s=val(o.i)*(k==='fa'?CFG.prem:CFG.free);if(k==='fa'&&yp()>=a)s=Math.max(s,c*(b+z.ts[o.i].r/1.7*d));
 if(k==='fa'&&o.i===mi())s=Math.max(s,homeO().sal);return open({i:o.i,t:o.t,sal:cl(r10(s),60,P.top)},z.T[o.i].f,o.i===mi()?'home':'hi')})}
// 冬天到了，輪到談合約。更新前簽的三年約，成績還可以就提早改成每年談
function begin(){const z=Z(),c=z.con,w=mi();if(!c.v&&c.left>0&&yp()>=40&&!old()){c.left=0;K.news('聯盟改成每年冬天談一次合約，你的舊約提早重談')}if(c.left>0)return;
 const out=old()?want(w)+CFG.stay<=0:z.trust<16&&yp()<40;at=0;yr=1;cla='';
 if(out){z.dl={k:'free'};z.of=market('free');K.news(nm(w)+'沒有跟你續約')}else{z.dl={k:faIn()?'home':'ask'};z.of=[homeO()]}z.ph=z.of.length?'deal':'none'}
// 更新前存的開價（沒有 c）換成新行情
function fix(){const z=Z();if(z.dl)return;z.dl={k:'old'};at=-1;for(const o of z.of||[])if(o.c===undefined){o.sal=Math.max(o.sal,pays(o.i,yp()));open(o,z.T[o.i].f,z.T[o.i].f===z.club?'home':'hi')}}
// 手上能用的籌碼：[代號, 名字, 說明, 上限多多少]
function cards(o){const z=Z(),L=[],C=CFG.card,add=(k,t,d,n=C[k])=>L.push([k,t,d,o.o*n]);
 if(ro()){add('col','📚 「那我去念大學」','其實你沒有報名');if(z.tro?.some(t=>!t.p&&/冠軍/.test(t.n)&&!/亞軍/.test(t.n)))add('cup','🏆 盃賽冠軍','獎盃剛好放在電視上面');if(z.tot.hr>=CFG.hrs)add('hr','💥 高中 '+z.tot.hr+' 支全壘打','剪報貼了一整面牆');return L}
 const Y=z.pp.slice(-2),got=Y.flatMap(x=>x.got||[]),f=SP.pop(),b=live().filter(x=>x!==o).sort((a,b)=>b.sal-a.sal)[0];
 if(got.includes('年度 MVP'))add('mvp','🏆 年度 MVP','把獎盃放在桌上');
 if(Y.some(x=>x.r===3))add('champ','💍 總冠軍','戒指故意戴兩枚');
 const a=got.find(x=>!/MVP$/.test(x))||got.find(x=>x!=='年度 MVP');if(a)add('aw','🎖️ '+a,'最近兩季拿的獎');
 if(f>=CFG.fan)add('fan','📣 球迷很多','門口有人在喊你的名字',C.fan*f);
 if(kind()==='home'&&faIn()<2)add('fa','🧳 FA 權',faIn()?'再一季就能去別隊':'隨時可以去別隊');
 if(b&&b.sal>o.sal)add('riv','📞 別隊的開價',`${z.T[b.i].s}出 ${wan(b.sal)}`,Math.min(C.riv,(b.sal-o.sal)*.9/o.o));
 return L}
function card(o,k){const c=cards(o).find(x=>x[0]===k);if(!c||o.u.includes(k)||o.u.length>=nC()||left(o)<1||o.x)return;o.u.push(k);o.c+=c[3];talk(o,k,'smirk');sfx('throw')}
function ask(o,k){const s=CFG.ask[k]?.[1];if(!s||o.x||left(o)<1||full(o))return;o.n++;const t=Math.max(o.sal+10,r10(o.sal*(1+s))),v=t/o.c-1;o.a=Math.max(o.a||0,t);
 if(v<=0){o.sal=t;talk(o,full(o)?'top':'yes','happy');cheer(.5);return}
 if(!ag()&&v>CFG.safe&&Math.random()<Math.min(CFG.rageM,(v-CFG.safe)*CFG.rage)){sfx('drop');
  if(own()){/* 原球隊有你的保留權，不會走，只是今年不再加 */o.n=99;return talk(o,ro()?'madR':'mad','angry')}
  if(live().length<2){/* 最後一隊不會走，不然沒有人可以簽 */o.n=99;o.sal=Math.min(o.sal,r10(o.o*CFG.back));return talk(o,'last','angry')}
  o.x=1;return talk(o,'gone','angry')}
 const m=r10((o.sal+o.c)/2);if(m>o.sal){o.sal=m;talk(o,'mid','normal')}else talk(o,'no','sorry')}
// 仲裁：照日職，委員會在球隊的開價和「大膽喊」的價錢中間決定，不會比球隊開的低。0 到 1 是靠近你多少：今年成績、拿幾個獎、這幾年穩不穩、鬧事
const bold=s=>r10(s*(1+CFG.ask[1][1])),arbR=o=>{const c=Z().con.sal,[l,x,y]=CFG.limit,a=Math.max(o.sal,o.ov?r10(c*(1-(c>l?y:x))):0);/* 砍超過減薪上限的，最多只能判到上限 */return[a,Math.max(a,Math.min(P.top,bold(a)))]};
function judge(){const z=Z(),A=CFG.arb,Y=z.pp.slice(-3),n=crowns(z.pp.at(-1)),st=Y.length>2?Y.filter(x=>x.pf>=60).length/3:0,ej=z.pp.at(-1)?.L?.ej||0,p=yp()/100,W=[[p*A.pf,`今年成績${p>=.7?'很好':p>=.45?'還可以':'普通'}`],[Math.min(A.win/5,n/5)*A.aw,n?`拿了 ${n} 個獎`:'沒有拿獎'],[st*A.st,st===1?'連續三年都穩定':'還要看能不能穩定'],[-Math.min(1,ej/4)*A.ej,ej?`被趕出場 ${ej} 次，扣一點`:'']];
 if(n>=A.win&&st===1&&!ej)return[1,`今年拿了 ${n} 個獎，連續三年都穩定，球員全贏`];
 return[cl(A.base+W.reduce((a,x)=>a+x[0],0)+rnd(-A.luck,A.luck),0,1),W.map(x=>x[1]).filter(Boolean).join('，')]}
/* 以前的仲裁沒有看原本的年薪，常常砍掉一大半。打開生涯時從新聞找出來，年薪補到「老闆最多肯給」和「被砍到」的中間（作者定的），但不低於原本的年薪；受影響的每一年，少領的也照中間補。新聞改掉就不會再補一次 */
const BAD=/^年薪仲裁結果出來了，年薪 (\d+) 萬，少了 (\d+)%/;
// 第一版直接補到最高，太多了，照中間改回來。s 是補到多少、m 是還了多少，由 m 推回原本的年薪 B（砍完大約剩 55%）
const TOO=/^聯盟承認仲裁算錯了，你的年薪補回 (\d+) 萬，少領的 (\d+) 萬/,cut1=.55,mid=(a,b)=>Math.ceil((a+b)/20)*10;
function redo(i,s,m){const z=Z(),c=z.con,k=c.ag?1-CFG.cut0:1;if(c.sal!==s)return'';const g=m/k,paid=g>s*.6,B=paid?(2*s-g)/(1+cut1):s-g,S=B*cut1,n=Math.min(s,Math.max(r10(B),mid(s,S))),y=Math.round((mid(s,B)-B+(paid?n-S:0))*k);
 c.sal=n;z.money=Math.max(0,z.money+y-m-(!paid&&z.ph!=='off'?Math.round((s-n)*k):0));return said(i,n,y)}
// 寫成新聞，也當成卡片上的字
function said(i,n,m,t){const z=Z();if(z.ph==='deal'&&z.dl?.k==='home'&&z.of?.[0])z.of=[homeO()];/* 正在談下一張約，球隊照補回的年薪重新開價 */const T=t||`仲裁重新算過，你的年薪改成 ${wan(n)}`+(m?`，以前少領的總共還你 ${wan(m)}`:'');z.news.splice(i,1);z.news.unshift(T);K.save();return T}
/* 有人還記得被誤判那兩年的開價，照真的數字判：第一年 3100 在兩邊的價錢之間，維持原判（作者說合理）；第二年比球隊開的還低，改成球隊開價和「大膽喊」的中間。A 是 [原本年薪, 球隊開, 球員要, 當時判多少]。
   存檔可能還沒補、補到最高、或補過中間，從新聞的數字推回誤判前的年薪，對得上（差 100 以內）才改，改完新聞換掉就不會再算 */
const KNOWN=[[1550,3050,3600,3100],[3100,3300,4050,1800]],FIX=/^仲裁重新算過，你的年薪改成 (\d+) 萬(?:，以前少領的總共還你 (\d+) 萬)?$/;
function known(){const z=Z(),c=z.con,k=c.ag?1-CFG.cut0:1,[A,B]=KNOWN,L=z.news||[],near=b=>Math.abs(b-B[0])<=100,n1=A[3],n2=mid(B[1],bold(B[1]));let i,m,s,got=0,keep=0,paid;
 if((i=L.findIndex(x=>/^仲裁照你們的開價重判.*年薪改成 3680 萬/.test(x)))>=0&&c.sal===3680){/* 前一版把獅子大開口也算進去，多了一點 */if(z.ph!=='off')z.money=Math.max(0,z.money-Math.round((3680-n2)*k));c.sal=n2;for(const x of z.cx||[])if(x.sal===3680)x.sal=n2;return said(i,n2,0,`獅子大開口不算，仲裁改成大膽喊的價錢：${wan(B[1])}和 ${wan(bold(B[1]))}判中間。你的年薪是 ${wan(n2)}`)}
 if((i=L.findIndex(x=>BAD.test(x)))>=0){s=+L[i].match(BAD)[1];if(s!==B[3]||!near(s/(1-L[i].match(BAD)[2]/100)))return'';paid=z.ph!=='off'}
 else if((i=L.findIndex(x=>TOO.test(x)))>=0){m=L[i].match(TOO);s=+m[1];got=+m[2];const g=got/k;if(near(s-g))paid=0;else if(near(2*s-g-B[3]))paid=1;else return''}
 else if((i=L.findIndex(x=>FIX.test(x)))>=0){m=L[i].match(FIX);s=+m[1];got=+m[2]||0;const g=got/k,S=[B[3],B[0]*cut1];if(s===3130&&got===424){/* 前一版只補回原本的年薪，已經還的不收回 */paid=0;keep=got}else if(S.some(q=>near(2*s-q-2*g)))paid=0;else if(S.some(q=>near(2*s-q-2*(g-s+q))))paid=1;else return''}
 else return'';if(c.sal!==s)return'';
 const due=(paid?Math.round((n2-B[3])*k):!got||z.ph==='off'?0:Math.round((n2-s)*k)),y=z.pp.length-(c.left<1?1:0);c.sal=n2;z.money=Math.max(0,z.money+due-got+keep);
 z.cx||=[];if(!z.cx.some(x=>x.y===y))[[A,n1,y-1,A[0]],[B,n2,y,n1]].forEach(([q,n,yy,w])=>z.cx.push({y:yy,t:z.T[mi()].s,was:w,sal:n,n:1,o:q[1],a:q[2],h:1}));
 return said(i,n2,0,`仲裁重判：球隊開 ${wan(B[1])}，大膽喊是 ${wan(bold(B[1]))}，判中間。你的年薪改成 ${wan(n2)}`+(paid?'，少領的也還你了':''))}
function repair(){const z=Z();if(z?.stage!=='pro'||!z.con||!z.pp?.length)return'';const kn=known();if(kn)return kn;const T0=(z.news||[]).findIndex(s=>TOO.test(s));if(T0>=0)return redo(T0,...z.news[T0].match(TOO).slice(1).map(Number));const L=(z.news||[]).map((s,i)=>[i,...(String(s).match(BAD)||[]).slice(1).map(Number)]).filter(x=>x.length>1);if(!L.length)return'';
 const c=z.con,S=L[0][1],now=c.sal===S,paid=!(now&&z.ph==='off'),over=now&&c.left<=0,keep={sal:c.sal,pp:z.pp,py:z.py,dl:z.dl,of:z.of},was=Math.max(...L.map(x=>x[1]/(1-(x[2]+.5)/100)));let s=was;
 if(over&&z.pp.length>1)z.pp=z.pp.slice(0,-1);z.py=z.pp.at(-1).y;c.sal=was;z.dl={k:'home'};const o=homeO();z.of=[o];const t=cards(o).map(x=>x[3]).sort((a,b)=>b-a).slice(0,CFG.cards).reduce((a,b)=>a+b,0);
 if(!o.ov)s=Math.max(s*(1-CFG.limit[1]),o.c+t);z.pp=keep.pp;z.py=keep.py;z.dl=keep.dl;z.of=keep.of;s=Math.min(P.top,Math.ceil(s*(1-(CLA.find(x=>x[0]===c.cl)?.[4]||0))/10)*10);
 const n=Math.max(keep.sal,Math.min(s,Math.max(r10(was),mid(s,S))));c.sal=n;let m=0;/* 只找到一次，可是前一年也拿了一堆獎，前一次的新聞大概被擠掉了，多補一年 */if(L.length<2&&crowns(z.pp.at(over?-3:-2))>2)m+=Math.max(0,Math.round(mid(s,was)-was));L.forEach((x,i)=>{if(i||paid)m+=Math.max(0,Math.round(((i?mid(s,x[1]):n)-x[1])*(c.ag?1-CFG.cut0:1)))});z.money+=m;K.trust(-CFG.arbT);
 for(const[i]of L.slice(1))z.news[i]='以前那次仲裁也算錯了，聯盟已經道歉';return said(L[0][0],n,m)}
// 談過的合約，記在 cx：打完第幾季、球隊、原本年薪、新年薪、幾年、球隊最後開多少、你最高喊多少、h 1 仲裁 2 換隊
const hist=()=>{const L=Z().cx||[];return L.length?`<h3>合約紀錄</h3><div>${L.slice().reverse().map(x=>`<div class="ln"><span>第 ${x.y} 季打完，${x.t}<small>${x.h===1?'仲裁，':x.h===2?'換隊，':''}原本 ${wan(x.was)}，球隊開 ${wan(x.o)}${x.a?`，你喊到 ${wan(x.a)}`:''}</small></span><em>${wan(x.sal)}${x.n>1?`<small>${x.n} 年約</small>`:''}</em></div>`).join('')}</div>`:''};
// 簽約。con 是新合約
function done(k,con,how){const z=Z(),o=z.of[k],a=z.con.sal,d=Math.round((con.sal/a-1)*100),fa=z.dl.k==='fa',mv=o.i!==mi(),t=nm(o.i),q=!o.n&&!o.u.length&&!how;if(fa)z.fa0=z.pp.length;const oldT=nm(mi());z.dl=null;at=0;
 (z.cx||=[]).push({y:z.pp.length,t:z.T[o.i].s,was:a,sal:con.sal,n:con.left,o:o.sal,a:o.a||0,h:how?1:mv?2:0});
 if(q&&!mv)K.trust(CFG.quick);if(how)K.trust(CFG.arbT);
 K.news(`${how||(mv?'簽下新合約':q?'一次就簽名':'談了好幾次終於簽名')}，${con.left>1?con.left+' 年約，':''}年薪 ${wan(con.sal)}，${d>0?'漲了 '+d+'%':d<0?'少了 '+-d+'%':'跟去年一樣'}（記者猜的）`);
 if(fa&&mv&&z.age+1<P.old)K.news(t+'照規定，把明年一個選秀權補償給'+oldT);sign(k,con)}

/* ==================== 新人 ==================== */
// 選秀後球隊來家裡談。b 是照順位算的金額
function rook(p,b){const R=CFG.rook,d=Z().draft;if(d.dl?.p!==p.f){d.dl=open({sal:Math.min(R.top,r10(b*R.up))},p.f,'rook','happy');d.dl.p=p.f;d.dl.y=Math.min(R.sal[2],r10(R.sal[0]+b*R.sal[1]));cla=''}yr=1;return d.dl}
const rookSign=()=>{const o=Z().draft.dl;Z().rk={sal:o.y,cl:cla,v:2};return pay(o.sal)};

/* ==================== 簽好以後 ==================== */
// 領一年的薪水
function wage(){const z=Z(),c=z.con;z.money+=Math.round(c.sal*(c.ag?1-CFG.cut:1));if(c.cl==='leg'){for(const m of K.mates0())K.buddy(m,1);K.news('今天的便當有雞腿，全隊都知道是你談來的')}}
// 一季打完的獎金。L 是例行賽成績
function bonus(L){const c=Z().con,n=c.cl==='hr'?L.hr||0:c.cl==='win'?L.w||0:0;if(!n)return'';const[a,m1,m0]=CFG[c.cl],m=c.v>1?m1:m0,b=n*Math.max(m,Math.round(c.sal*a));Z().money+=b;return`${n} ${c.cl==='hr'?'支全壘打':'場勝投'}，老闆照合約多給你 ${wan(b)}。`}
const conX=()=>{const c=Z().con,a=CLA.find(x=>x[0]&&x[0]===c.cl);return(a?'。條款：'+a[1]:'')+(c.ag?`。經紀人抽 ${CFG.cut*100}%`:'')},faT=()=>faIn()?`再打 ${faIn()} 季有國內 FA 權`:'你有國內 FA 權，合約到期就能去別隊談';

/* ==================== 談判教學 ==================== */
// tu 是走到第幾步，null 是沒有在教。看過的記在 tut 的 deal，談到一半的不會被打斷
let tu=null,tuF=null;const store=K.X.store,tuOn=()=>{if(tu===null&&!store.get('tut',{}).deal&&(ro()?[Z().draft.dl]:Z().of||[]).every(o=>!o?.n&&!o?.u?.length))tu=0;return tu!==null},tuGo=()=>{tu=0};
function tuEnd(){const t=store.get('tut',{});t.deal=1;store.set('tut',t);tu=tuF=null}
function tutor(){tuF||=K.nice('m',[4,5,11],[1]);const R=ro(),T=TUT.L[tu],w=R?'簽約金':'年薪',p=tu&&TUT.L[tu-1];
 if(!T)return`<h2>談判教學</h2><div class="box"><div class="me"><canvas class="dlf" id="dlF" width="380" height="418" role="img" aria-label="老闆"></canvas><p class="q">「學得很快嘛。等一下對我客氣一點。」</p></div><h3>真的談之前，記得這幾件事</h3><ul style="margin:8px 0;padding-left:1.3em;line-height:1.7">${TUT.end(R).map(x=>`<li>${x}</li>`).join('')}</ul></div><button class="big" data-dtx>去跟老闆談</button><button class="link" data-dto>再練習一次</button>`;
 const b=(k,t,d,on)=>`<button ${k===T.go?'class="dtg" data-dtg':'disabled class="dtu"'} ${on?'aria-pressed="true"':''}>${t}<small>${d}</small></button>`,up=k=>r10(s0*(1+CFG.ask[k][1])),s0=tu>2?r10(TUT.sal*(1+CFG.ask[1][1])):TUT.sal,y=tu>4?CFG.year[3]:1,leg=CLA.find(x=>x[0]==='leg'),c=tu>5?leg[4]:0,now=r10(s0*y*(1-c)),n=tu>3?0:CFG.tries-(tu>2?1:0);
 return`<h2>談判教學</h2><div class="box"><div class="me"><canvas class="dlf" id="dlF" width="380" height="418" role="img" aria-label="老闆"></canvas><p class="q">${p?p.q:TUT.hi}</p></div><p class="dlp">${w} ${wan(now)}<small>${n?`還可以喊 ${n} 次`:'老闆不想再談價錢了'}</small></p><p class="dtt" aria-live="polite">${typeof T.t==='function'?T.t(R):T.t}</p>
 ${tu<2?`<h3>先拿出籌碼（還能用 ${CFG.cards-tu} 個）</h3><div class="op o1">${b('mvp','🏆 年度 MVP',tu?'用過了':'把獎盃放在桌上',tu)}${b('champ','💍 總冠軍','戒指故意戴兩枚')}${b('fan','📣 球迷很多','門口有人在喊你的名字')}</div>`
 :tu<4?`<h3>喊價</h3><div class="op dla">${CFG.ask.map(([t],k)=>b('ask'+k,wan(up(k)),t)).join('')}</div>`
 :tu<5?`<h3>簽幾年</h3><div class="op dla">${[1,2,3].map(k=>b('y'+k,k+' 年','年薪 '+wan(r10(s0*CFG.year[k])),k===1)).join('')}</div>`
 :tu<6?`<h3>加一條條款</h3><div class="op o1">${CLA.filter(x=>/^(leg|fine)?$/.test(x[0])).map(x=>b(x[0],x[1]+(x[4]?`（少 ${Math.round(x[4]*100)}%）`:''),x[2],!x[0])).join('')}</div>`:''}</div>
 ${tu===6?`<button class="big dtg" data-dtg>簽 3 年，${w} ${wan(now)}</button>`:''}<p style="text-align:center">這是練習，價錢是假的，不算數。</p><button class="link" data-dtx>跳過教學</button>`}

/* ==================== 畫面 ==================== */
const tuB='<button class="link" data-dto>怎麼談合約？</button>';
const agentB=()=>SP.on('agent')?`<p>經紀人坐在旁邊，老闆不敢翻臉。多喊 ${CFG.agent.ask} 次、多用 ${CFG.agent.card} 個籌碼，簽了抽年薪的 ${CFG.cut*100}%。</p>`:`<button class="big alt" data-pbuy="agent">請經紀人（先不用付錢）</button><p>多喊 ${CFG.agent.ask} 次、多用 ${CFG.agent.card} 個籌碼，老闆也不會翻臉，簽了抽年薪的 ${CFG.cut*100}%。</p>`;
function page(foot){const z=Z();fix();if(tuOn())return tutor();foot=tuB+foot;const k=kind();if(k==='ask')return faPage(foot);if(k==='home'){at=0;return room(z.of[0],foot)}
 const o=z.of[at];if(at>=0&&o&&!o.x&&z.dl.in)return room(o,tuB);at=-1;
 return`<h2>${{fa:'FA 市場',free:'自由契約'}[k]||'合約到期'}</h2><div class="box"><p class="q">${k==='free'?'你離開原本的球隊了，有 ':'有 '}${live().length} 支球隊要簽你</p><p>先進去談，不一定要簽。每支球隊可以喊價 ${tries()} 次，${ag()?'有經紀人在，老闆不會翻臉':'喊太高老闆會翻臉'}。</p>${z.of.map((o,k)=>`<div class="ln"><span style="display:flex;gap:8px;align-items:center">${lg(o.i)}<span>${nm(o.i)}<small>${o.x?'翻臉了，不想再看到你':`年薪 ${wan(pay(o.sal,1,0))}，今年 ${rec(o.i)}`}</small><small>${o.x?o.q:o.t}</small></span></span>${o.x?'<em>😡</em>':`<button data-dlo="${k}">去談</button>`}</div>`).join('')}</div><div class="box">${agentB()}</div>${foot}`}
function faPage(foot){const z=Z(),o=z.of[0];return`<h2>你有國內 FA 權</h2><div class="box"><div class="me">${lg(o.i)}<p class="q">你打滿 ${z.fa0?CFG.fa2:CFG.fa} 季了，可以自己決定去哪一隊。</p></div><p>${nm(o.i)}想留你，提議年薪 ${wan(o.sal)}，現在是 ${wan(z.con.sal)}。</p><div class="op o1"><button data-dlf="1">宣告 FA<small>想要你的球隊都會來開價，原球隊也可以。用掉以後，要再打 ${CFG.fa2} 季才有下一次</small></button><button data-dlf="0">先不宣告，留下來改約<small>FA 權留著，合約到期再決定</small></button></div></div>${foot}`}
const WHEN=['11 月，第一次改約','12 月，第二次改約','1 月，過完年還沒簽','2 月，大家都去春訓了'];
function room(o,foot=''){const z=Z(),R=ro(),H=kind()==='home',Y=YS();if(!Y.includes(yr))yr=1;const now=pay(o.sal),n=left(o),mx=full(o),C=cards(o),A=CLA.filter(x=>!x[3]||x[3]());if(!A.some(x=>x[0]===cla))cla='';const was=z.con?.sal,df=H?Math.round((now/was-1)*100):0,why=mx?(R?'新人簽約金的上限了':'聯盟最高薪了'):n>0?`還可以喊 ${n} 次`:'老闆不想再談價錢了';
 return`<h2>${R?'球隊來你家談':H?WHEN[Math.min(3,o.n>90||z.dl.cp?3:o.n)]:nm(o.i)}</h2><div class="box"><div class="me"><canvas class="dlf" id="dlF" width="380" height="418" role="img" aria-label="老闆"></canvas><p class="q">${o.q}</p></div><p class="dlp">${R?'簽約金':'年薪'} ${wan(now)}<small>${H?`現在 ${wan(was)}，${df>0?'漲 '+df+'%':df<0?'少 '+-df+'%':'一樣'}。`:''}${why}</small></p>${R?`<p>第一年年薪 ${wan(o.y)}，照順位算，新人不能談。之後每年冬天改一次約。</p>`:''}${o.ov&&H?`<div class="nw"><span>砍得比減薪上限還多，你可以不同意，球隊就要放你走。</span></div><button class="big alt" data-dlr>不同意，去找別隊</button>`:''}
 ${n>0&&!mx?`${C.length?`<h3>先拿出籌碼（還能用 ${Math.max(0,nC()-o.u.length)} 個）</h3><p>一次談判最多用 ${nC()} 個，挑最有用的。用了再喊，老闆比較肯給。</p><div class="op">${C.map(([k,t,d])=>`<button data-dlc="${k}" aria-pressed="${o.u.includes(k)}" ${o.u.includes(k)||o.u.length>=nC()?'disabled':''}>${t}<small>${o.u.includes(k)?'用過了':d}</small></button>`).join('')}</div>`:''}<h3>${H?'不簽，再要多一點':'喊價'}</h3><div class="op dla">${CFG.ask.map(([t,s],k)=>`<button data-dla="${k}">${wan(pay(Math.max(o.sal+10,r10(o.sal*(1+s)))))}<small>${t}</small></button>`).join('')}</div>`:''}
 ${H&&n<1&&!mx?`<h3>還是不想簽</h3><div class="op o1">${!z.dl.cp&&o.n<90?`<button data-dlp ${z.money<CFG.camp[0]?'disabled':''}>自費去春訓<small>花 ${wan(CFG.camp[0])}，老闆會感動，可以再談一次</small></button>`:''}<button data-dlj>申請年薪仲裁<small>委員會看成績、獎項和這幾年穩不穩，判在 ${wan(arbR(o)[0])}到 ${wan(arbR(o)[1])}之間。拿 ${CFG.arb.win} 個獎、連續三年都穩、整季沒被趕出場，就一定判最高的。一定要接受，只簽 1 年，不能加條款，球隊會不高興</small></button></div>`:''}</div>
 <div class="box">${Y.length>1?`<h3>簽幾年</h3><div class="op dla">${Y.map(y=>`<button data-dly="${y}" aria-pressed="${y===yr}">${y} 年<small>年薪 ${wan(pay(o.sal,y))}</small></button>`).join('')}</div><p>${old()?P.old+' 歲以後，一次最多簽 2 年。':'1 年約明年冬天再談。簽越多年越穩，打不好也照領，但是中間不會加薪，也不能談別隊。10 年約簽下去，就是一輩子的感情。'}</p>`:''}<h3>加一條條款</h3><p>加條款，${R?'簽約金':'年薪'}就會少一點。</p><div class="op o1">${A.map(([k,t,d,,c])=>`<button data-dlk="${k}" aria-pressed="${k===cla}">${t}${c?`（少 ${Math.round(c*100)}%）`:''}<small>${d}</small></button>`).join('')}</div></div>
 ${H?`<div class="box">${agentB()}</div>`:''}<button class="big" ${R?'data-sign':'data-dls'}>${R?`簽約，簽約金 ${wan(now)}`:`簽 ${yr} 年，年薪 ${wan(now)}`}</button>${!R&&!H?'<button class="link" data-dlb>先看別隊</button>':''}${R?'<button class="link" data-stage>回選秀會場</button>'+tuB:''}${foot}`}
function paint(){const c=document.getElementById('dlF'),o=c&&off();if(c&&tu!==null)K.face(c,tuF,{cap:'',j:'#39434f',mood:TUT.L[tu-1]?.m||'happy'});else if(o)K.face(c,o.f,{cap:'',j:'#39434f',mood:o.m})}
function click(d,has){const z=Z(),tr=()=>{K.render();document.getElementById('car').scrollTop=0;return 1};
 if(has('dto')){tuGo();return tr()}if(has('dtx')){tuEnd();return tr()}if(has('dtg')){if(tu!==null&&TUT.L[tu]){tu++;if(tu===3||tu===7)cheer(.5);else sfx(tu===4?'drop':'throw')}return tr()}if(!ro()&&(z.ph!=='deal'||!z.of))return;const ok=up=>{K.save();const e=document.getElementById('car'),y=e.scrollTop;K.render();e.scrollTop=up?0:y;return 1};
 if(has('dlf')){if(kind()!=='ask')return 1;z.dl.k=+d.dlf?'fa':'home';if(+d.dlf){z.of=market('fa');at=-1}return ok(1)}
 if(has('dlo')){at=+d.dlo;yr=1;z.dl.in=1;return ok(1)}const o=off();if(!o)return;
 if(has('dlb')){at=-1;return ok(1)}
 if(has('dlc')){card(o,d.dlc);return ok(1)}
 if(has('dla')){ask(o,+d.dla);return ok(1)}
 if(has('dly')){if(YS().includes(+d.dly))yr=+d.dly;return ok()}
 if(has('dlk')){cla=d.dlk;return ok()}
 if(ro())return;
 if(has('dlp')){if(kind()==='home'&&!z.dl.cp&&left(o)<1&&o.n<90&&z.money>=CFG.camp[0]){z.money-=CFG.camp[0];z.dl.cp=1;o.n=tries()-1;o.c+=o.o*CFG.camp[1];talk(o,'camp','happy')}return ok(1)}
 if(has('dlr')){if(kind()==='home'&&o.ov){z.dl={k:'free'};z.of=market('free');at=-1;if(!z.of.length)z.ph='none';K.save();K.go(z.ph)}return 1}
 if(has('dlj')){if(kind()==='home'&&left(o)<1){const[a,b]=arbR(o),[q,t]=judge(),s=Math.min(P.top,r10(a+(b-a)*q));K.news('仲裁委員說：'+t);done(0,{left:1,sal:s,cl:'',ag:SP.on('agent')?1:0,v:2},'仲裁結果出來了')}return 1}
 if(has('dls')){if(!o.x)done(at,{left:yr,sal:pay(o.sal),cl:cla,ag:SP.on('agent')?1:0,v:2});return 1}}
return{hist,repair,arbR,CFG,CLA,page,room:o=>tuOn()?tutor():room(o),rook,rookSign,begin,paint,click,wage,bonus,conX,faT,faIn,fix,ask,card,cards,pay}};
