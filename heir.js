/* 生涯的傳家：退休後把手套交給兒子、女兒（沒結婚就是姪子、姪女或徒弟），接著打下一段生涯。第二代開始有族譜。由 career.js 建立。
   前幾代存在存檔的 fam（最早的在最前面），fi 是這個家族的代號，gd 是男是女（sx 是職棒的統計，不要搞混），inh 是繼承的存款，高中就能花，剩下的進職棒時併進 money，fs 是演過哪些家人的戲。
   規則：存款最多 CFG.cap 萬，房子、車和狗留下來，球具、裝飾品和能力都不繼承。 */
window.makeHeir=function({K,X}){
const{pick,sfx,cheer}=X,{V,fc,ops,seg}=K,Z=()=>K.Z;
/* ==================== 可以調整的數值 ==================== */
const CFG={cap:1000, // 存款最多繼承幾萬
 say:{hs:.8,pro:.4}, // 自己打的比賽打完，長輩在看台上說話的機會
 tv:.5,home:.5};     // 打全壘打時拍到長輩的機會、進職棒後回家遇到長輩的機會（高中都在）

/* ==================== 文字 ==================== */
// 代號：[叫法, 男女, 選的時候的說明]。kid 是親生的
const REL={son:['兒子','m','聽說長得很像你，脾氣也是'],dau:['女兒','f','從小拿你的獎盃當積木'],neph:['姪子','m','過年都來你家打破東西'],niece:['姪女','f','過年都來你家贏走所有紅包'],app:['徒弟','','每天在你家門口揮棒，趕都趕不走']};
const kid=r=>r==='son'||r==='dau';
// 看台上的長輩：{p} 是叫法。符合的混在一起挑，不會一直重複
const SAY={
 hr:['那支我當年也打得到，只是沒有人錄。','球賠了沒有？上次那塊玻璃我還在付。','隔壁的，那個是我家的！我家的！','飛這麼遠，等一下你自己去撿。'],
 h:['跑快一點！便當在一壘後面！','有像，有像我年輕的時候。','打得不錯，可是手肘再高一點。再高一點。太高了。'],
 k:['你是在趕蚊子嗎？','沒關係，我以前也常常這樣，只是都說是風太大。','球來了要打，不是跟它點頭。'],
 ej:['不要學我！這個不要學我！','好，帥。回家不准跟別人說是我教的。','更衣室第二個櫃子是我以前的，裡面有餅乾。'],
 bw:['左手！左手要舉高！','我轉頭買個雞排，你就打完了？'],
 sit:['教練！我家的坐在那邊很久了！','板凳那個位子是我坐出來的，你坐剛剛好。'],
 w:['贏了！今天晚餐加一顆滷蛋。','我就說嘛，遺傳。','我沒有哭，是隔壁在切洋蔥。'],
 d:['平手也可以，兩邊都不用請客。'],
 l:['輸了沒關係，回家洗碗就好。','沒事，我當年輸得比你還難看。','裁判的眼鏡是我以前打破的，不能怪他。']};
const BYE=['手套給我，我拿去曬太陽，下一個還要用。','你打得比我好。這句話我只講一次。','好了，換你在家門口泡茶了。'];
// 家裡的存摺、老朋友：在故事線的畫面出現。[代號, 什麼時候, 標題, 內容, 選項]
const SCENE=()=>{const z=Z(),a=last(),p=pa(),hs=z.stage==='hs',car=z.car?.me||{},kin=kid(a.rel)?'你跟你'+p+'一個樣':'你跟你'+p+'真的很像';return[
 ['coach',hs&&z.y===1&&z.g>=1,'教練認得你',[`老K教練看了你的名單，又看了你，再看一次名單。`,`老K教練：「${a.n}是你${p}？難怪，${kin}，連踢翻水桶的樣子都一樣。」`,a.bad>7?`老K教練：「你${p}以前一直揍隊友。你，離大家遠一點。」`:`老K教練：「你${p}還欠我便當錢。」`],[['「我跟'+p+'不一樣。」','老K教練：「你'+p+'當年也是這樣說。」',{tr:2}],['「那我幫忙還。」','你掏出二十塊。老K教練收下了，還說少三塊。',{tr:3}]]],
 ['glove',hs&&z.y===1&&z.g>=6,'舊手套',[`你在手套裡面摸到一張紙條，是${p}寫的。`,`「接球的時候不要閉眼睛。還有，冰箱的布丁是我的。」`],[['把紙條塞回去','下一場你接球的時候，眼睛睜得很大。',{tr:1}],['回家把布丁吃掉',`${p}在門口站了很久，最後只說：「好吃嗎？」`,{fr:1}]]],
 ['ump',hs&&z.y===2&&z.g>=3,'主審也認得你',a.uk?[`主審看到你的名字，先去把護具穿起來。`,`主審：「你${p}揍過裁判 ${a.uk} 次。我有同事到現在看到棒球還會躲。」`]:[`主審看到你的名字，笑了出來。`,`主審：「你${p}從來沒有揍過裁判，我們休息室還掛著你${p}的照片。」`],[['跟主審握手','他先把眼鏡拿下來，才敢跟你握。',{tr:2}],['「我會努力的。」','主審沒有問你是要努力哪一件事。',{fr:1}]]],
 ['foe',hs&&z.y===3&&z.g>=4&&a.rv,'上一輩的事',[`一個戴墨鏡的人站在球場外面，自己介紹說是${a.rv?.n}。`,`${a.rv?.n}：「我跟你${p}比了一輩子，${a.rv?.w>a.rv?.l?'輸得比較多。今天來看看，你有沒有比較弱。':a.rv?.w<a.rv?.l?'贏得比較多。這件事你記得回家講一次。':'到現在還分不出來誰比較強。'}」`,`你${p}從看台另外一邊走過來，兩個人站著不講話，然後一起去買雞排。`],[['跟過去吃雞排','他們搶著付錢，差一點打起來。',{fr:1}],['回去練球',`他們在看台上一直講你的揮棒，講到天黑。`,{tr:2}]]],
 ['bank',!hs&&z.py===1&&z.inh>0,'存摺',[`第一天去球隊報到以前，${p}把你的存摺放在桌上，裡面還有 ${z.inh} 萬。`,z.inh0>z.inh?`${p}：「原本有 ${z.inh0} 萬。你高中花到哪裡去，我都看得到。」`:`${p}：「你忍了三年，一塊錢都沒有花。好啦，我花了一塊。」`,`這些錢都帶去職棒。`],[['「謝謝'+p+'。」',`${p}：「不要謝，屋頂漏水你自己修。」`,{}],['數一遍','真的少一塊。',{}]]],
 ['club',!hs&&z.py===1&&z.g>=6,'老隊友',[`對面的打擊教練一直看你，最後走過來。`,`打擊教練：「我跟你${p}同隊過。${kin}。你${p}${a.bw>20?'打完架，都是我去幫忙撿帽子':'每次都把毛巾拿錯，我家到現在還有六條'}。」`],[['「現在也是這樣。」','打擊教練笑到被自己的總教練瞪。',{fr:1}],['「那你可以讓我一球嗎？」','他說不行，可是回去的時候有跟投手講了很久的話。',{tr:1}]]],
 ['hr',!hs&&a.L.hr>0&&(car.hr||0)>a.L.hr,'超過'+p+'了',[`你的生涯全壘打到了 ${car.hr||0} 支，${p}一輩子打了 ${a.L.hr} 支。`,`${p}打電話來：「那是因為現在的球比較會飛。」`,`過了十秒：「我已經跟整條街的人講了。」`],[['「都是你教的。」',`電話那邊很久沒有聲音，然後說洋蔥切到眼睛了。`,{tr:2}],['「下一個要超過什麼？」',`${p}：「先超過我的體重再說。」`,{fr:1}]]],
 ['h',!hs&&a.L.h>0&&(car.h||0)>a.L.h,'安打也超過了',[`你的安打有 ${car.h||0} 支了，比${p}的 ${a.L.h} 支還多。`,`${p}把自己的紀念球從電視旁邊移到電視後面，前面換成你的。`],[['拍一張照片','照片裡面，兩個人的表情一模一樣。',{fr:1}],['把兩顆球放在一起','其中一顆滾下來，被踩扁了。沒有人承認。',{tr:1}]]]]};

/* ==================== 家人 ==================== */
const fam=()=>Z()?.fam||[],last=()=>fam().at(-1),two=(m,f,x)=>x==='f'?f:m;
// 怎麼叫這個長輩
function call(i){const F=fam(),a=F[i],n=F.length-1-i;if(n===0)return kid(a.rel)?two('老爸','老媽',a.sx):a.rel==='app'?'師父':two('阿伯','姑姑',a.sx);
 const b=F[i+1];if(n===1&&kid(a.rel)&&kid(b.rel))return b.sx==='f'?two('外公','外婆',a.sx):two('阿公','阿嬤',a.sx);return`第 ${i+1} 代`}
const pa=()=>call(fam().length-1);
const wed=()=>Z().love?.st===3?Z().love:null,g3=(o,k)=>o?.[k]||0;
// 把這一代收進族譜。要在新的存檔蓋掉舊的以前呼叫
function pass({rel,sx,me}){const z=Z(),c=K.club(z.club),H=z.hof,l=wed(),a=z.car?.me||{},r=z.sg?.rv,own=Object.fromEntries(K.P0.garage().filter(k=>z.own?.[k]).map(k=>[k,1])),hm=z.hm&&structuredClone(z.hm);if(hm?.own?.['yd:statue']||hm?.own?.['yd:gold'])hm.who||=z.me.n;
 const rec={n:z.me.n,no:z.me.no,f:z.me.face,sx:z.gd||me,rel,cl:{n:c.n,s:c.s,c:c.c,l:c.l},hof:{t:H.t,n:H.n,age:H.age},L:H.L,bw:H.bw||g3(a,'bw'),ft:H.ft?.[0]||'',uk:g3(a,'uo')+g3(a,'ux')||g3(z.tot,'uk'),bad:g3(z.tot,'bad'),tro:z.tro.reduce((o,t)=>(o[t.n]=(o[t.n]||0)+1,o),{}),ma:l?{n:l.n,f:l.f,j:l.j||''}:0,rv:r?.met?{n:r.n,w:r.w,l:r.l}:0};
 return{fam:[...fam(),rec],fi:z.fi||z.id,gd:sx||'',inh:Math.min(CFG.cap,Math.round(z.money||0)),fs:{},own,eq:own[z.eq?.car]?{car:z.eq.car}:{},...(hm?{hm}:{})}}
const names=()=>fam().flatMap(a=>[a.n,a.ma?.n,a.rv?.n]).filter(Boolean);
// 進職棒時留著的車
const cars=()=>fam().length?Object.fromEntries(K.P0.garage().filter(k=>Z().own?.[k]).map(k=>[k,1])):{};

/* ==================== 交棒：選人、過渡劇情、清單，然後捏臉 ==================== */
let H=null,from='';
const face=(rel,sx)=>{const A=Z().me.face,n=K.nice(sx||pick('mf')),B=kid(rel)?wed()?.f||n:n;if(rel==='app')return n;const c=k=>pick([A,B])[k]??n[k],o={...n,hc:c('hc'),acc:[...n.acc]};for(const k of['shape','brow','eye','mouth','skin','ec'])o[k]=c(k);if(o.hc===4)o.hc=0;if(A.acc?.[0]&&Math.random()<.5)o.acc[0]=1;return o};
// 姓跟著上一代，徒弟有自己的姓
const nameOf=(rel,sx)=>{const s=/^[\u4e00-\u9fff]{2,}/.test(Z().me.n)&&rel!=='app'?Z().me.n[0]:pick([...'林黃張李王吳']);return s+pick(sx==='f'?['小晴','小星','阿妹','小蘋果']:['小星','阿弟','小虎','阿寶'])};
const old=()=>{const m=Z().gd||H?.me||'m',r=H?.rel;return kid(r)?two('老爸','老媽',m):r==='app'?'師父':two('阿伯','姑姑',m)};
const duoC=()=>`<canvas class="hrD" data-duo width="640" height="380" role="img" aria-label="你和${REL[H.rel][0]}站在家門口"></canvas>`;
V.heir=()=>{const z=Z();if(z.stage!=='ret'||!z.hof)return V[K.view=K.home0()]();H||={st:0,me:z.gd||'m'};const back='<button class="link" data-hrx>回相簿</button>',l=wed(),r=H.rel,n=REL[r]?.[0],p=r&&old(),dog=z.hm?.yd?.dog&&(z.hm.dn||'狗').replace(/[<>&"]/g,q=>`&#${q.charCodeAt()};`),m=Math.round(z.money||0),k=Math.min(CFG.cap,m),cr=K.P0.garage().filter(x=>z.own?.[x]),W=K.P0.wears(),q=H.sx==='f'?'她':H.sx==='m'?'他':'徒弟';
 if(!H.st)return`<h2>誰來接你的手套？</h2><div class="box">${z.gd?'':`<b>晚輩怎麼叫你？</b>${seg('hrm',l?[['m','老爸'],['f','老媽']]:[['m','阿伯'],['f','姑姑']],H.me)}`}<p>${l?`你和${l.n}的孩子長大了，今年 16 歲，剛好要上高中。`:'你沒有結婚，不過一直有人在打你手套的主意。'}</p>${ops('hrr',(l?['son','dau']:['neph','niece','app']).map(x=>[x,REL[x][0],REL[x][2]]),'','o1')}<p>不管選誰，玩法都一樣。名字和長相等一下可以自己改。</p></div>${back}`;
 if(H.st===1)return`<h2>幾年後</h2><div class="box sgc">${duoC()}<p>你坐在家門口泡茶${dog?'，'+dog+'趴在你的腳上':''}。屋子裡傳來玻璃破掉的聲音。</p><p>${n}慢慢走出來，手上拿著你的舊球棒：「不是我。」</p><p>你看了一下破掉的窗戶，又看了一下球落地的地方。那支至少有一百二十公尺。</p></div><button class="big" data-hrn>站起來</button>${back}`;
 if(H.st===2)return`<h2>交棒</h2><div class="box sgc">${duoC()}<p>你走進房間，把櫃子最上面的手套拿下來，吹掉灰塵，還掉出半塊雞排。</p><p>你：「這個給你。」</p><p>${n}：「有味道。」</p><p>你：「那是 ${z.hof.n?z.hof.n+' 個球季':'青春'}的味道。」</p><p>${n}把手套戴上去，剛剛好。</p></div><button class="big" data-hrn>還有一些東西要交代</button>${back}`;
 return`<h2>留給${n}的東西</h2><div class="box">${[['🏠','房子',z.hm?'怎麼裝修的，就怎麼住進去':'住了很久的老家'],['🚗','車',cr.length?cr.map(x=>W[x][1]).join('、')+'，和那台腳踏車':'那台腳踏車'],...(dog?[['🐕',dog,'牠已經先搬到'+n+'的房間了']]:[]),['💰','存款 '+k+' 萬',(k?'高中就可以花，價錢跟職棒一樣，一下子就沒了。剩下的帶去職棒。':'你都花光了，很會過日子。')+(m>k?`多出來的 ${m-k} 萬，被國稅局、便當店和修玻璃的拿走了。`:'')]].map(([e,t,d])=>`<div class="ln"><span>${e} ${t}<small>${d}</small></span></div>`).join('')}<h3>不留的</h3><p>球具和裝飾品你捨不得，全部自己收著。球技也不會遺傳，${n}要自己練。</p><div class="nw"><span>${n}開學以後，你的退休相簿就打不開了，想留的球員卡先存成圖片。</span></div></div><button class="big" data-hrn>換${n}上場</button>${back}`};

/* ==================== 族譜 ==================== */
const card=(i,a,now)=>{const t=Object.entries(a.tro||{}).filter(([n])=>n!=='結婚證書'),c=t.reduce((s,x)=>s+x[1],0);return`<div class="trc${now?' on':''}"><div class="trp"><canvas data-fa="${now?'me':i}" width="150" height="165"></canvas>${a.ma?`<i>❤</i><canvas data-fa="${now?'mm':'m'+i}" width="150" height="165"></canvas>`:''}</div><div><small>第 ${i+1} 代${now?'，現在':/代$/.test(call(i))?'':'　'+call(i)}</small><b>${a.no} 號　${a.n}</b>${a.ma?`<span>和${a.ma.n}結婚</span>`:''}${now?`<span>${a.now}</span>`:`<span>${a.cl.n}，${a.hof.n} 季，${a.hof.age} 歲退休</span><span>${a.L.h} 安打　${a.L.hr} 全壘打${a.L.w?'　'+a.L.w+' 勝':''}</span><span>🏆 ${c} 座　🥊 打贏 ${a.bw} 場架</span><span>${a.hof.t}${a.ft?'、'+a.ft:''}</span>`}</div></div>`};
V.tree=()=>{const z=Z(),F=fam(),l=wed(),sum=f=>F.reduce((s,a)=>s+f(a),0),now=z.stage==='ret'?`${z.hof.n} 季，${z.hof.age} 歲退休`:z.stage==='pro'?`${K.club(z.club).n}，職棒第 ${z.py} 季`:z.stage==='hs'?`${K.SC[z.sc].n}${'一二三'[z.y-1]}年級`:'準備進職棒';
 return`<h2>族譜</h2><div class="box trb">${F.map((a,i)=>card(i,a)+`<div class="trl"><em>${REL[a.rel][0]}</em></div>`).join('')}${card(F.length,{n:z.me.n,no:z.me.no,ma:l,now},1)}<div class="nw"><span>前面 ${F.length} 代一共打了 ${sum(a=>a.hof.n)} 季，${sum(a=>a.L.h)} 安打，${sum(a=>a.L.hr)} 全壘打，打贏 ${sum(a=>a.bw)} 場架</span></div></div><button class="big" data-hrb>好了</button>`};
const btn=()=>fam().length?'<button class="lvs" data-hrt>看族譜</button>':'';
const css=document.createElement('style');css.textContent=`#car .hrD{width:100%;height:auto;border:3px solid var(--ink);border-radius:14px;display:block}#car .trb{gap:0}#car .trc{display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:center;border:3px solid var(--ink);border-radius:16px;background:#fff;padding:8px 10px}#car .trc.on{background:#fff0b8}#car .trc b,#car .trc span,#car .trc small{display:block;font-weight:700;font-size:14px;line-height:1.4}#car .trc small{color:#57758a}#car .trc b{font-weight:900;font-size:19px}#car .trp{display:flex;align-items:center}#car .trp canvas{width:66px;height:73px;border:3px solid var(--ink);border-radius:12px;background:#bfe6fb}#car .trp i{font-style:normal;color:var(--red);margin:0 -5px;z-index:1;font-size:18px}#car .trl{display:grid;justify-items:center;height:44px;align-items:center;background:linear-gradient(var(--ink),var(--ink)) center/4px 100% no-repeat}#car .trl em{font-style:normal;font-weight:900;font-size:14px;background:var(--sun);border:3px solid var(--ink);border-radius:10px;padding:0 10px}#car .trb .nw{margin-top:12px}@media(max-width:420px){#car .trp canvas{width:54px;height:60px}#car .trc{padding:8px}}`;document.head.append(css);

/* ==================== 畫臉 ==================== */
// age：變成長輩以後頭髮白了。沒有帽子的是另一半
const cap=a=>({cap:a.cl.c,l:a.cl.l,j:'#fff',jc:a.cl.c,no:a.no});
function paint(el){for(const c of el.querySelectorAll('canvas[data-fa]')){const k=c.dataset.fa,F=fam(),mood=c.dataset.md||'smirk';if(k==='me')K.face(c,Z().me.face,{...K.kit(),fx:K.fx(),mood:'happy'});else if(k==='mm')K.face(c,wed().f,{cap:'',j:'#fff',mood:'happy'});else if(k[0]==='m')K.face(c,F[+k.slice(1)].ma.f,{cap:'',j:'#fff',mood:'happy'});else if(k==='old')K.face(c,last().f,{...cap(last()),fx:{hc:4},mood});else K.face(c,F[+k].f,{...cap(F[+k]),mood})}}
const pic=m=>`<canvas class="fs" data-fa="old" data-md="${m||'smirk'}" width="184" height="202" role="img" aria-label="${pa()}"></canvas>`;
// 家門口和交棒畫面上的長輩、晚輩，house.js 拿去做成立體的
const duo=()=>{if(!H?.rel)return null;const z=Z();return{st:H.st,old:{f:z.me.face,...K.kit()},kid:{f:H.f,k:H.rel+H.seed}}};
let luck=Math.random();const elder=()=>fam().length&&(Z().stage!=='pro'||luck<CFG.home)?{f:last().f,...cap(last())}:null;

/* ==================== 第二代以後：長輩在看台上、老朋友 ==================== */
function after(g,w,d){if(!fam().length||g.pk||g.star||Math.random()>CFG.say[Z().stage==='hs'?'hs':'pro'])return'';const t=g.t;return(last().sx==='f'?'👵 ':'👴 ')+pa()+'在看台上：「'+K.fresh(t.ej?SAY.ej:t.hr?SAY.hr:[...(t.bw?SAY.bw:[]),...(!g.first&&!t.pg?SAY.sit:t.h?SAY.h:t.k>1?SAY.k:[]),...(w?SAY.w:d?SAY.d:SAY.l)])+'」'}
function tv(g){if(!fam().length||g.pk||g.star||g.shr||Math.random()>CFG.tv)return;g.shr=1;const d=document.createElement('div');d.className='lvtv';d.innerHTML=`<b>看台直播</b><canvas width="240" height="264"></canvas><span></span>`;d.lastChild.textContent=pa()+'：「'+K.fresh(SAY.hr)+'」';K.face(d.children[1],last().f,{...cap(last()),fx:{hc:4},mood:'happy'});document.body.append(d);setTimeout(()=>d.remove(),3200)}
function tick(){const z=Z();if(!fam().length||z.G||K.ST.on||!/^(hs|pro)$/.test(z.stage)||z.stage==='pro'&&z.ph!=='reg')return;z.fs||={};const s=SCENE().find(s=>s[1]&&!z.fs[s[0]]);if(!s)return;z.fs[s[0]]=1;K.ST.put(s[2],s[3],{o:s[4],pa:1});K.save()}
const bye=()=>fam().length?`<span>${pa()}：「${BYE[fam().length%BYE.length]}」</span>`:'';
const tag=x=>x.fi&&x.fi===(Z().fi||Z().id)&&x.g?`<small>家族第 ${x.g} 代</small>`:'';

/* ==================== 按鈕 ==================== */
function click(d,has){const z=Z();if(has('hrs')){H=null;K.go('heir')}else if(has('hrx')){H=null;K.go('ret')}else if(has('hrm')){H.me=d.hrm;K.render()}
 else if(has('hrr')){const r=d.hrr,sx=REL[r][1];Object.assign(H,{rel:r,sx,f:face(r,sx),seed:Math.random(),st:1});sfx('drop');K.go('heir')}
 else if(has('hrn')){if(H.st<3){H.st++;if(H.st===2)cheer(1);return K.go('heir'),1}const o={face:H.f,n:nameOf(H.rel,H.sx),no:z.me.no,hb:z.me.hb,hp:z.me.hp,sc:z.sc,part:'hair',kin:{rel:H.rel,sx:H.sx,me:H.me}};H=null;K.begin(o)}
 else if(has('hrt')){from=K.view;K.go('tree')}else if(has('hrb'))K.go(from||K.home0());else return;return 1}
return{CFG,REL,fam,last,call,pa,pass,names,cars,btn,paint,pic,duo,elder,after,tv,tick,bye,tag,click,open(){luck=Math.random();H=null}}};
