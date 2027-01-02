/* 球員和球隊的統計數據：欄位、算法和畫面。賽季和生涯共用，這裡不管存檔。
   一個球員是 {代號: 數字}，沒有的代號就是 0。累加用 add()，畫面用 open()。 */
window.makeStats=function(X){
const{$,show}=X;
/* 兩個投手分一場的紀錄：丟的分不能比讓人上壘的次數多，不夠的從另一個人那邊換過來 */
const even=y=>{const on=q=>(q.ph||0)+(q.pbb||0)+(q.phb||0);for(const[a,b]of[[y[0],y[1]],[y[1],y[0]]])while(on(a)<(a.pr||0)&&on(b)>(b.pr||0)){const k=['ph','pbb','phb'].find(k=>b[k]);b[k]--;a[k]=(a[k]||0)+1}return y};
/* 代號：
   打擊 g 出賽、pa 打席、ab 打數、h 安打、d2 d3 二三壘安打、hr、rbi、r 得分、bb、hb 觸身球、sf 高飛犧牲打、k、sb、cs 盜壘失敗
   投手 pg 出賽、w、l、sv 救援、o 抓到幾個出局、bf 面對幾個打者、pk 三振、pbb、phb、ph 被安打、pr 失分（作者定的：沒有自責分，失誤丟的分也算。舊存檔的 er 不用了）
   守備 ch 守備機會、e 失誤、as 阻殺盜壘
   打架 fh 打中、ft 被打中、fk 擊倒（打到暈倒）、fw 投擲（丟球）、fb 球棒打飛、fu 水桶潑中、fm 最高連擊（取最大）
   其他 bw bl 打架勝敗、uo 揍裁判改判、ux 亂揍、sl 手滑、ej 被驅逐、fn 罰款 */
const add=(o,n,d)=>{if(!n||n==='?')return;const a=o[n]||={};for(const k in d)if(d[k])a[k]=k==='fm'?Math.max(a[k]||0,d[k]):(a[k]||0)+d[k];return a},v=(a,k)=>a?.[k]||0;
const div=(a,b)=>b?a/b:null,r3=x=>x===null?'－':x>=1?x.toFixed(3):x.toFixed(3).slice(1),r2=x=>x===null?'－':x===Infinity?'∞':x.toFixed(2),ip=o=>(o/3|0)+(o%3?'.'+o%3:''),
 inf=(a,b)=>b?a/b:a?Infinity:null;
const F={avg:a=>div(v(a,'h'),v(a,'ab')),obp:a=>div(v(a,'h')+v(a,'bb')+v(a,'hb'),v(a,'ab')+v(a,'bb')+v(a,'hb')+v(a,'sf')),slg:a=>div(v(a,'h')+v(a,'d2')+2*v(a,'d3')+3*v(a,'hr'),v(a,'ab')),ops:a=>v(a,'ab')?F.obp(a)+F.slg(a):null,
 /* n 是一場幾局：賽季 3 局，生涯 5 局 */era:(a,n=3)=>inf(v(a,'pr')*n*3,v(a,'o')),whip:a=>inf((v(a,'ph')+v(a,'pbb'))*3,v(a,'o')),fp:a=>div(v(a,'ch')-v(a,'e'),v(a,'ch'))};
// 欄位：[名稱, 代號或算法, 顯示方式, 越低越好]
const n=k=>a=>v(a,k),c=(t,k,s,low)=>({t,k,f:F[k]||n(k),s:s||String,low});
const G={bat:['打擊',[c('打擊率','avg',r3),c('安打','h'),c('全壘打','hr'),c('打點','rbi'),c('得分','r'),c('盜壘','sb'),c('盜壘失敗','cs'),c('出賽','g'),c('打席','pa'),c('打數','ab'),c('二壘安打','d2'),c('三壘安打','d3'),c('保送','bb'),c('觸身球','hb'),c('三振','k'),c('上壘率','obp',r3),c('長打率','slg',r3),c('OPS','ops',r3)],a=>v(a,'pa')||v(a,'g')||v(a,'r')||v(a,'sb')],
 pit:['投手',[{...c('防禦率','era',r2,1),f:a=>F.era(a,O?.ip||3)},c('勝','w'),c('敗','l'),c('救援','sv'),c('出賽','pg'),c('局數','o',ip),c('三振','pk'),c('保送','pbb'),c('觸身球','phb'),c('被安打','ph'),c('失分','pr'),c('WHIP','whip',r2,1)],a=>v(a,'pg')||v(a,'bf')||v(a,'o')],
 fld:['守備',[c('守備率','fp',r3),c('守備機會','ch'),c('失誤','e'),c('阻殺盜壘','as')],a=>v(a,'ch')||v(a,'e')||v(a,'as')],
 fun:['打架裁判',[c('打架贏','bw'),c('打架輸','bl'),c('打中','fh'),c('被打中','ft'),c('擊倒','fk'),c('投擲','fw'),c('球棒打飛','fb'),c('水桶潑中','fu'),c('最高連擊','fm'),c('揍到改判','uo'),c('亂揍裁判','ux'),c('手滑','sl'),c('被驅逐','ej'),c('罰款','fn')],a=>['bw','bl','fh','ft','fk','fw','fb','fu','fm','uo','ux','sl','ej','fn'].some(k=>v(a,k))]};
const T=[c('勝','w'),c('敗','l'),c('和','t'),{t:'勝率',k:'pct',f:a=>div(a.w+a.t/2,a.w+a.l+a.t),s:r3},c('得分','rs'),c('失分','ra'),{t:'主場',k:'home',f:a=>v(a,'hw')-v(a,'hl'),s:(x,a)=>`${v(a,'hw')}勝${v(a,'hl')}敗${v(a,'ht')?v(a,'ht')+'和':''}`},{t:'客場',k:'away',f:a=>v(a,'aw')-v(a,'al'),s:(x,a)=>`${v(a,'aw')}勝${v(a,'al')}敗${v(a,'at')?v(a,'at')+'和':''}`}];
const RATE={avg:1,obp:1,slg:1,ops:1,era:2,whip:2,oba:2,fp:3},NOTE={bat:'比打擊率這類比率時，打席不夠的人排在後面。',pit:'防禦率是平均每 {ip} 局（一場）的失分，隊友失誤丟的分也算。',fld:'只算你親自處理的球。傳歪、漏接、該撿到卻沒撿到算失誤。',fun:'打中和被打中，拳頭、球棒、水桶、丟球都算，被擋下來不算。擊倒是把人打到暈倒，投擲是丟了幾次球，最高連擊是一場架裡連續打中最多幾下。罰款是亂揍裁判被罰的錢。',team:''};

/* ==================== 打架統計 ====================
   賽季和生涯共用。BR 每項是 [代號, 排行榜名稱（空的就只在數據頁出現，不排名）, 單位, 欄位名稱, 說明, 明星賽表格的短名稱]。fm 是最高紀錄，合併時取最大，不相加 */
const BR=[['fh','','下','打中','','打中'],['ft','被打王','下','被打中','打架時被對手打中的次數，自己擋下來的不算。','被打'],['fk','擊倒王','次','擊倒','把對手打到暈倒的次數。','擊倒'],['fw','投擲王','次','投擲','打架時撿球起來丟人的次數，有沒有丟中都算。','投擲'],
 ['fb','打飛王','個','球棒打飛','用球棒把人打飛的次數，一棒打飛兩個就算兩個。','打飛'],['fu','潑水王','個','水桶潑中','用水桶潑中的人數，一桶潑到三個就算三個。','潑水'],['fm','連擊王','連擊','最高連擊','一場架裡連續打中最多幾下。中間停太久，或被打中就重新算。','連擊']],FK=BR.map(x=>x[0]),KING=BR.filter(x=>x[1]);
// 電腦互打的架，一個人一場大概的次數：[平均, 最多]，照實際打 60 場架的結果抓的。擊倒故意多一點，不然別隊幾乎都是 0
const SIM={fh:[5,12],ft:[5,12],fk:[.15,1],fw:[1.2,4],fb:[1.1,4],fu:[.2,2],fm:[1.2,4]};
// L 是上場的人，回傳 {名字: 數據}
function riot(L){const D={};for(const n of L){const o={};for(const k of FK){const m=SIM[k];let v=0;for(let i=0;i<m[1];i++)if(Math.random()<m[0]/m[1])v++;if(v&&!(k==='fm'&&v<2))o[k]=v}D[n]=o}return D}
// 把一場架的兩邊合成一份，加進 to：{名字: 數據}
const fold=(to,fs)=>{for(const D of fs||[])for(const n in D)add(to,n,D[n]);return to};
// 明星賽的整張表：每個人每一項
function starH(D,f){const L=Object.keys(D||{}).filter(n=>FK.some(k=>D[n][k])).sort((a,b)=>v(D[b],'fh')-v(D[a],'fh')||v(D[b],'fk')-v(D[a],'fk')||v(D[a],'ft')-v(D[b],'ft'));
  return L.length?`<h3>明星賽打架統計</h3><table class="stB"><tr><th>球員</th>${BR.map(x=>`<th>${x[5]}</th>`).join('')}</tr>${L.map(n=>{const q=f(n);return`<tr class="${q.me?'fme':''}"><td>${esc(n)}<small>${esc(q.s)}</small></td>${FK.map(k=>`<td>${v(D[n],k)}</td>`).join('')}</tr>`}).join('')}</table>`:''}

/* ==================== 季後賽對戰表 ====================
   賽季和生涯共用。一個系列賽 s 是 {a, b 兩隊編號, w:[a 贏幾場, b 贏幾場], g:[[a 得分, b 得分], …]}，g 是這個功能以前打的就沒有。
   tree({r 0 準決賽 1 總決賽, ser 現在的系列賽, semi 打完的準決賽, ch 總冠軍編號, n:[準決賽要贏幾場, 總決賽要贏幾場], team(i) 回傳 {s 簡稱, cap 隊徽 html, me}, div:[第一組分區, 第二組分區]，沒給就是北區、南區}) */
const SEED=d=>[[d[0]+'第一',d[1]+'第二'],[d[1]+'第一',d[0]+'第二']];
function tree(o){const lab=SEED(o.div||['北區','南區']),semi=o.semi||(o.r?[]:o.ser),fin=o.r?o.ser[0]:null,sum=s=>s.w[0]+s.w[1],done=(s,n)=>Math.max(...s.w)>=n;
  const side=(s,k,n,lab)=>{const i=s&&(k?s.b:s.a);if(i===undefined||i===null)return`<div class="poR"><i></i><span>還沒決定</span></div>`;const t=o.team(i),d=done(s,n),w=s.w[k]>=n;return`<div class="poR${t.me?' poY':''}${d?w?' win':' out':''}">${t.cap}<span>${esc(t.s)}${lab?`<small>${lab}</small>`:''}</span><b>${s.w[k]}</b></div>`};
  const card=(s,n,lab)=>`<div class="poM">${side(s,0,n,lab?.[0])}${side(s,1,n,lab?.[1])}</div>`;
  const f=fin||{a:semi[0]&&done(semi[0],o.n[0])?semi[0].w[0]>semi[0].w[1]?semi[0].a:semi[0].b:null,b:semi[1]&&done(semi[1],o.n[0])?semi[1].w[0]>semi[1].w[1]?semi[1].a:semi[1].b:null,w:[0,0]},c=o.ch===undefined||o.ch===null?null:o.team(o.ch);
  const games=(s,n,t)=>{if(!s||!sum(s))return'';const m=n*2-1,g=s.g||[],gap=sum(s)-g.length,L=Array.from({length:m},(_,k)=>k<gap?'？':g[k-gap]);return`<table class="poG"><tr><th>${t}</th>${L.map((_,k)=>`<th>第${k+1}場</th>`).join('')}</tr>${[s.a,s.b].map((i,k)=>{const q=o.team(i);return`<tr class="${q.me?'poY':''}"><td>${esc(q.s)}</td>${L.map(x=>`<td class="${x&&x!=='？'&&x[k]>x[1-k]?'w':''}">${!x?'':x==='？'?x:x[k]}</td>`).join('')}</tr>`}).join('')}</table>`};
  return`<div class="poT"><div class="poA"><h4>準決賽<small>${o.n[0]*2-1} 戰 ${o.n[0]} 勝</small></h4>${semi.length?semi.map((s,k)=>card(s,o.n[0],lab[k])).join(''):'<p>這次的準決賽是舊紀錄，沒有留下來。</p>'}</div><div class="poL" aria-hidden="true"></div><div class="poB"><h4>總決賽<small>${o.n[1]*2-1} 戰 ${o.n[1]} 勝</small></h4>${card(f,o.n[1])}<div class="poC${c?' on':''}"><small>總冠軍</small>${c?`${c.cap}<b>${esc(c.s)}</b>`:'<b>？</b>'}</div></div></div>${games(fin,o.n[1],'總決賽')}${semi.map(s=>games(s,o.n[0],'準決賽')).join('')}`}
// 季後賽的球隊成績：勝敗從主客場加起來，沒打過就不列。poNeed：比率要幾個打席才排前面，per 是一場幾個
const poTm=t=>{const q=t&&{...t,w:v(t,'hw')+v(t,'aw'),l:v(t,'hl')+v(t,'al'),t:v(t,'ht')+v(t,'at')};return q&&q.w+q.l+q.t?q:null},
  poNeed=(tm,per)=>{const L=(tm||[]).map(poTm).filter(Boolean).map(t=>t.w+t.l+t.t);return Math.max(2,Math.ceil((L.length?Math.min(...L):1)*per))};
const css=document.createElement('style');css.textContent=`
.poT{display:grid;grid-template-columns:minmax(0,1fr) 18px minmax(0,1fr)}.poA,.poB{display:grid;gap:8px;align-content:start}.poT h4{margin:0;font-size:16px;font-weight:900;line-height:1.3}.poT h4 small{display:block;font-size:12px;font-weight:700;color:#4c6577}.poT p{margin:0;font-size:14px;font-weight:700}
.poA{grid-template-rows:auto 1fr 1fr}.poB{grid-template-rows:auto 1fr auto;align-items:center}.poM{border:3px solid var(--ink);border-radius:11px;overflow:hidden;background:#fff}.poL{margin:86px 0 52px;border:3px solid var(--ink);border-left:0;border-radius:0 9px 9px 0;position:relative;width:11px}.poL:after{content:'';position:absolute;left:100%;top:50%;width:9px;height:3px;margin-top:-1.5px;background:var(--ink)}
.poR{display:grid;grid-template-columns:28px minmax(0,1fr) 26px;gap:5px;align-items:center;min-height:42px;padding:2px 0 2px 5px;font-weight:900;font-size:15px;line-height:1.15}.poR+.poR{border-top:2px solid #dfeaf0}#sea .poR .cap,#car .poR img,#car .poR svg{width:28px!important;height:28px!important;object-fit:contain;margin:0}.poR small{display:block;font-size:11px;font-weight:700;color:#4c6577}.poR b{align-self:stretch;display:grid;place-items:center;font-size:19px;background:#eef4f7}.poR.poY,/* 不能用 me，生涯的 .me 是別的排版 */.poG tr.poY td{background:#fff0b8}.poR.win b{background:var(--ink);color:#fff}.poR.out{color:#5d7282}
.poC{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 6px;border:3px dashed #9fb4c2;border-radius:11px;padding:6px;min-height:52px;font-size:17px}.poC small{flex-basis:100%;text-align:center;font-size:12px;font-weight:700}.poC b{font-weight:900}.poC.on{border:3px solid var(--ink);background:var(--sun)}#sea .poC .cap,#car .poC img,#car .poC svg{width:34px!important;height:34px!important;object-fit:contain;margin:0}
@media(max-width:360px){.poT{grid-template-columns:minmax(0,1.12fr) 16px minmax(0,1fr)}.poR{grid-template-columns:22px minmax(0,1fr) 22px;gap:3px;padding-left:3px;font-size:14px}.poR small{font-size:10px;white-space:nowrap}#sea .poR .cap,#car .poR img,#car .poR svg{width:22px!important;height:22px!important}}
table.poG{table-layout:fixed;border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}#sea .poG th,#sea .poG td,#car .poG th,#car .poG td,#car .poG td:last-child{padding:5px 2px;text-align:center;font-size:16px;font-weight:700;border-top:2px solid #dfeaf0}#sea .poG th,#car .poG th{font-size:12px;white-space:nowrap;border-top:0;color:#4c6577}#sea .poG th:first-child,#sea .poG td:first-child,#car .poG th:first-child,#car .poG td:first-child{width:30%;text-align:left;font-size:14px}#sea .poG td.w,#car .poG td.w,#car .poG td.w:last-child{font-weight:900;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}
#stats{background:#2f8fd0e6;color:#fff;z-index:2;gap:12px}#stats>.box{width:min(760px,100%);padding:12px;display:grid;gap:10px;grid-template-columns:minmax(0,1fr);color:var(--ink)}#stats p{margin:0;font-size:14px;font-weight:500;line-height:1.5}
.stT{display:grid;grid-template-columns:repeat(5,auto);background:#dfeaf0;border-radius:11px;padding:3px}.stT.o{grid-template-columns:1fr 1fr}.stT button{min-height:44px;background:none;border-radius:9px;font-weight:700;font-size:15px;padding:0 2px;white-space:nowrap}.stT button[aria-pressed=true]{background:var(--ink);color:#fff}.stT.o button[aria-pressed=true]{background:var(--sun);color:var(--ink);box-shadow:inset 0 0 0 3px var(--ink)}
.stW{overflow:auto;max-height:max(240px,62vh);border:2px solid #dfeaf0;border-radius:11px;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y}.stW table{border-collapse:separate;border-spacing:0;min-width:100%;font-weight:700;font-size:16px;font-variant-numeric:tabular-nums}
.stW th{position:sticky;top:0;background:#dfeaf0;padding:0;z-index:1}.stW th button{min-height:44px;width:100%;padding:0 9px;background:none;font-weight:700;font-size:14px;white-space:nowrap;text-align:right}.stW th.on button{background:var(--ink);color:#fff}.stW td{padding:7px 9px;text-align:right;white-space:nowrap;border-top:1px solid #dfeaf0;background:#fff}.stW td.on{background:#fff6d6}
.stW th:first-child,.stW td:first-child{position:sticky;left:0;text-align:left;border-right:2px solid #dfeaf0}.stW th:first-child{z-index:2;padding:0 9px;font-size:14px}.stW td:first-child{padding:0}.stW td:first-child button{min-height:46px;width:100%;background:none;text-align:left;padding:3px 9px;font-weight:900;font-size:16px;line-height:1.2;color:inherit}.stW td small{display:block;font-size:12px;font-weight:500;color:#4c6577}.stW tr.me td{background:#fff0b8}
.stG{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:6px}.stG div{background:#eef4f7;border-radius:10px;padding:6px 4px;text-align:center;font-size:12px;font-weight:700;color:#4c6577}.stG b{display:block;font-size:20px;line-height:1.2;color:var(--ink);font-variant-numeric:tabular-nums}#stats h3{margin:4px 0 0;font-weight:900;font-size:18px}.stN{display:flex;gap:10px;align-items:center;font-weight:900;font-size:22px;line-height:1.2}.stN small{display:block;font-size:14px;font-weight:700}#stats>.big{width:min(760px,100%);flex:none}
table.stB{width:100%;border-collapse:collapse;font-weight:700;font-size:16px;font-variant-numeric:tabular-nums}#sea .stB th,#sea .stB td,#car .stB th,#car .stB td,#car .stB td:last-child{padding:5px 3px;text-align:right;font-size:16px;font-weight:700;border-top:2px solid #dfeaf0}#sea .stB th,#car .stB th{font-size:13px;white-space:nowrap}#sea .stB th:first-child,#sea .stB td:first-child,#car .stB th:first-child,#car .stB td:first-child{text-align:left}.stB small{display:block;font-size:12px;font-weight:500}.stB tr.fme td{background:#fff0b8}
@media(max-width:360px){.stT button{font-size:14px}}`;document.head.append(css);
const el=document.createElement('div');el.id='stats';el.className='screen';el.hidden=true;$('rank').after(el);
const esc=s=>String(s).replace(/[<>&"]/g,q=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'})[q]);
/* open({title 標題, note 說明, back 返回鍵文字, close() 返回,
     po 有的話多一組「例行賽／季後賽」切換：{on 一打開就看季後賽, 其他欄位蓋過例行賽的}，
     teams:[{i, s 簡稱, n 全名, cap 隊徽 html, me 是不是自己的隊, tm 球隊成績或 null}], data(i) 那一隊的 {球員: 數據}, pos(i,球員) 位置, need 比率要幾個打席}) */
let O=null,kind='bat',own=false,key='avg',dir=1,who=null,top=0;
// 生涯多記的投手項目（more），賽季沒有記所以不顯示
const PM=[c('先發','gs'),c('完投','cg'),c('完封','sho'),c('面對打者','bf'),c('被全壘打','phr'),{t:'被打擊率',k:'oba',f:a=>div(v(a,'ph'),v(a,'bf')-v(a,'pbb')-v(a,'phb')),s:r3,low:1}],full=k=>k==='pit'&&O.more?[...G.pit[1],...PM]:G[k][1];
const cols=()=>kind==='team'?T:full(kind);
function rows(){const L=[];if(kind==='team'){for(const t of O.teams)if(t.tm)L.push({t,a:t.tm})}else for(const t of O.teams){if(own&&!t.me)continue;const d=O.data(t.i)||{};for(const p in d)if(G[kind][2](d[p]))L.push({t,p,a:d[p]})}
  const cc=cols().find(x=>x.k===key)||cols()[0],w=RATE[cc.k],ok=x=>w===1?v(x.a,'pa')>=O.need:w===2?v(x.a,'o')>=O.need:w===3?v(x.a,'ch')>=Math.max(1,O.need/2):1;
  L.forEach(x=>{x.x=cc.f(x.a,x);x.q=ok(x)?1:0});const s=(cc.low?1:-1)*dir;return L.sort((a,b)=>b.q-a.q||(a.x===null)-(b.x===null)||(a.x===b.x?0:(a.x-b.x)*s)||(b.t.me?1:0)-(a.t.me?1:0))}
function table(){const C=cols(),L=rows();if(!L.length)return`<p>${esc(O.none||'還沒有紀錄，打完一場就會出現。')}</p>`;
  return`<div class="stW"><table><tr><th>${kind==='team'?'球隊':'球員'}</th>${C.map(x=>`<th class="${x.k===key?'on':''}"><button data-c="${x.k}">${x.t}${x.k===key?(dir>0)!==!!x.low?' ▼':' ▲':''}</button></th>`).join('')}</tr>${L.map(x=>`<tr class="${x.t.me&&(!own||kind==='team')?'me':''}"><td>${kind==='team'?`<button data-tm="${x.t.i}">${esc(x.t.s)}</button>`:`<button data-p="${esc(x.p)}" data-i="${x.t.i}">${esc(x.p)}<small>${esc(x.t.s)}</small></button>`}</td>${C.map(q=>`<td class="${q.k===key?'on':''}">${q.s(q.f(x.a),x.a)}</td>`).join('')}</tr>`).join('')}</table></div>`}
function player(){const t=O.teams.find(t=>t.i===who.i),a=O.data(who.i)?.[who.p]||{},P=O.pos?.(who.i,who.p),g=Object.keys(G).filter(k=>G[k][2](a)).map(k=>[G[k][0],full(k)]);
  return`<div class="box"><div class="stN">${t.cap||''}<span>${esc(who.p)}<small>${esc(t.n)}${P?'　'+P:''}</small></span></div>${g.map(q=>`<h3>${q[0]}</h3><div class="stG">${q[1].map(x=>`<div><b>${x.s(x.f(a),a)}</b>${x.t}</div>`).join('')}</div>`).join('')||'<p>還沒有紀錄。</p>'}<p>${esc(O.note||'')}</p></div><button class="big alt" data-l>回統計表</button>`}
function render(){el.innerHTML=`<h2>${esc(O.title)}</h2>`+(who?O.sw?`<p>${O===O.sw[1]?'季後賽':'例行賽'}成績</p>`:'':'')+(who?player():`<div class="box">${O.sw?`<div class="stT o">${['例行賽','季後賽'].map((t,i)=>`<button data-w="${i}" aria-pressed="${O===O.sw[i]}">${t}</button>`).join('')}</div>`:''}<div class="stT">${[...Object.entries(G).map(([k,q])=>[k,q[0]]),['team','球隊']].map(([k,t])=>`<button data-k="${k}" aria-pressed="${k===kind}">${t}</button>`).join('')}</div>${kind==='team'?'':`<div class="stT o"><button data-o="" aria-pressed="${!own}">全聯盟</button><button data-o="1" aria-pressed="${own}">我的球隊</button></div>`}${table()}<p>點欄位名稱可以排序，點${kind==='team'?'球隊看球員':'球員看全部數據'}，左右滑看更多欄位。${NOTE[kind].replace('{ip}',O.ip||3)}</p>${O.note?`<p>${esc(O.note)}</p>`:''}</div><button class="big alt" data-x>${esc(O.back||'返回')}</button>`)}
const re=()=>{const w=el.querySelector('.stW'),x=w?.scrollLeft||0,y=el.scrollTop;render();el.scrollTop=y;const q=el.querySelector('.stW');if(q)q.scrollLeft=x};
el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.w){O=O.sw[+d.w];re()}else if(d.k){kind=d.k;key=cols()[0].k;if(kind==='team')key='pct';dir=1;render()}else if('o'in d){own=!!d.o;re()}else if(d.c){if(key===d.c)dir=-dir;else{key=d.c;dir=1}re()}
  else if(d.p){top=[el.scrollTop,el.querySelector('.stW').scrollTop,el.querySelector('.stW').scrollLeft];who={p:d.p,i:+d.i};render();el.scrollTop=0}
  else if('l'in d){who=null;render();el.scrollTop=top[0];const w=el.querySelector('.stW');if(w){w.scrollTop=top[1];w.scrollLeft=top[2]}}
  else if(d.tm){const t=O.teams.find(t=>t.i===+d.tm);if(t.me){own=true;kind='bat';key='avg';dir=1;render()}else team(t)}else if('x'in d)O.close?.()});
// 點別隊：那一隊的打者和投手
function team(t){const a=O;kind='bat';key='avg';dir=1;own=true;O={...a,sw:0,title:t.n+(a.sw?a===a.sw[1]?'　季後賽':'　例行賽':''),teams:[{...t,me:1}],back:'回全聯盟',close(){O=a;own=false;kind='team';key='pct';render()}};render()}
function open(o,k){O=o;if(o.po){const q={...o,...o.po};o.sw=q.sw=[o,q];if(o.po.on)O=q}who=null;kind=k||'bat';key=cols()[0].k;dir=1;own=false;render();show('stats');el.scrollTop=0}
/* 年度 MVP 裡投球算幾分：局數、失分、三振、勝投、救援。賽季和生涯共用，丟分多的不會倒扣打擊 */
const pitV=(ip=0,ra=0,k=0,w=0,sv=0)=>Math.max(0,ip*1.5-ra*2)+k+w*3+sv*2;
return{pitV,add,v,even,F,G,T,open,ip,r3,r2,BR,FK,KING,riot,fold,starH,tree,poTm,poNeed};
};
