/* 賽季每一季不一樣的東西：主題、老闆的任務、休賽季換球員、季中小事件。由 season.js 建立，內容和數值都在上半部的表。
   存在賽季存檔的 Z.yr（這一季）、Z.tr（換過的球員，一直留著）、Z.pch（上次有人來挖角是第幾季）。
   沒有 Z.yr 就是更新以前開始的賽季，照原本的玩法打完，下一季才有 */
window.makeYear=function(X,H){
const{$,rnd,pick,V,T,S3,bake,at,sph,sweep}=X,DL=H.DL,Z=()=>H.Z;
/* ==================== 主題 ====================
   n 名字，t 賽季主畫面的說明（不寫機率），p 三個任務都完成的獎品（season.js 的 ITEMS）。其他是效果，小事件也用同一套，兩隊都一樣：
     rl 規則開關，跟 special.js 的 rl 同一種（特殊賽自己有寫的以特殊賽為準）：er 容易失誤、ump 主審誤判、mad 容易生氣
     q 對手直接帶過的打席 {k 三振, bb 保送, b1 安打, hr 全壘打} 的倍數、out 和 hr 交給隊友時 [出局多多少, 一壘安打改成全壘打的部分]
     air 空氣阻力的倍數、wet 手滑的倍數、rain 1 畫面下雨、av 和 ac 對手投手的球速倍數和控球多多少、hp 對手打者的力量多多少
   只有我們這隊才有的：pw 擊球力道、legs 壘上腳程（-1 到 1）、leg 守備跑步的倍數 */
const MAD={hot:0,max:0,say:2,up:.2,hit:1.6};
const TH={
 ump:{n:'鐵面裁判年',t:'主審很愛亂判。揍裁判改判成功多拿 50 元，亂揍的罰款加倍。',p:'htMask',rl:{ump:{miss:.6,give:.28,wrong:.62,soft:.33}},fine:2,won:50},
 hr:{n:'全壘打年',t:'今年的球特別會飛，兩隊都更容易打出全壘打。',p:'batFwk',air:.92,q:{hr:1.9},auto:[0,.02]},
 pit:{n:'投手年',t:'兩隊的投手都很難打，一分就可能決定勝負。',p:'glIce',av:1.04,ac:.06,hp:-.07,q:{k:1.35,b1:.78,hr:.5},auto:[.03,.02]},
 rain:{n:'下雨年',t:'天天下雨，場地又濕又滑，兩隊都容易失誤。',p:'uniWet',wet:1.4,rain:1,rl:{er:[.06,.06,.05]}},
 mad:{n:'火爆年',t:'大家火氣都很大，一點小事就想打架。打贏架的獎金加倍。',p:'htChili',rl:{mad:MAD},win2:2},
 odd:{n:'怪怪年',t:'今年特別怪，特殊賽從 4 場變成 8 場。',p:'baRain',sp:[4,7,11,14,18,21,25,28]}};
/* ==================== 老闆的任務 ====================
   n 任務（{N} 換成次數），m 獎金，need 次數，v 目前做到多少（c 是這一季累計的 Z.yr.c）。x 是不能同時出現的任務，end 1 的例行賽打完才算，ok 這一季能不能抽到 */
const SB=()=>Z().sp?Object.keys(Z().sp).length:0;
const TK={
 riv:{n:'贏宿敵 {N} 次',m:200,need:()=>2,v:c=>c.riv,/* 宿敵在另一區時一季只遇到兩次，太難 */ok:()=>H.rv()<6},
 sp:{n:'特殊賽贏 {N} 場',m:200,need:()=>SB()>4?5:2,v:c=>c.sp},
 run:{n:'連贏 {N} 場',m:200,need:()=>4,v:c=>c.top},
 away:{n:'客場贏 {N} 場',m:200,need:()=>8,v:c=>c.away},
 hr:{n:'全隊打 {N} 支全壘打',m:150,need:()=>25,v:c=>c.hr,x:['one'],ok:()=>Z().yr.th!=='pit'},
 one:{n:'同一個人打 {N} 支全壘打',m:150,need:()=>5,v:()=>Math.max(0,...Object.values(Z().st.hr)),x:['hr'],ok:()=>Z().yr.th!=='pit'},
 fine:{n:'美技 {N} 次',m:150,need:()=>15,v:c=>c.fine},
 sb:{n:'盜壘成功 {N} 次',m:150,need:()=>10,v:c=>c.sb},
 win:{n:'打贏 {N} 場架',m:150,need:()=>6,v:c=>c.win,x:['calm']},
 calm:{n:'整季沒有人被驅逐',m:250,need:()=>1,end:1,x:['win'],bad:c=>c.ej>0,v:(c,e)=>e&&!c.ej?1:0,now:c=>c.ej?'有 '+c.ej+' 個人被驅逐了':'目前沒有人被驅逐'},
 div:{n:'分區第一',m:300,need:()=>1,end:1,v:(c,e)=>e&&H.place()===1?1:0,now:()=>'目前第 '+H.place()+' 名'},
 back:{n:'最後一局逆轉贏球 {N} 次',m:250,need:()=>2,v:c=>c.back}};
const BONUS=300;// 第一季沒有主題，或獎品已經有了，三個都完成改給這麼多
const BOSS={ask:['今年給你三個任務，辦好了有獎金。','我球隊交給你，任務也交給你。','這三件事很簡單，我年輕的時候一天做完。'],
 all:['三個都完成！我就知道我沒看錯人。','全部辦到了，今天我請客，吃火鍋。','做得好！我去跟隔壁的老闆炫耀一下。'],
 some:['有做到一些，剩下的我先幫你記著。','還可以啦，可是我本來想跟人家炫耀的。','明年再加油，任務表我已經在想了。'],
 none:['一個都沒有？我的任務是貼在牆上給你看的喔。','我對著任務表嘆氣，嘆了一整個晚上。','沒關係，我不生氣，我只是一直碎念。']};
/* ==================== 換球員 ====================
   長處和毛病只用文字說，不寫數值。pit 1 是投手才有的 */
const UP={far:{n:'打得很遠',pw:1.05},fast:{n:'腳程很快',legs:.3,leg:1.07},hit:{n:'球棒碰得到球',eye:1.1},safe:{n:'手套很穩',oop:-.05,mate:.012},heat:{n:'球很快',pit:1,hp:-.05,q:{k:1.25}}},
 DN={mad:{n:'動不動就生氣',mad:1},drop:{n:'常常漏接',oop:.07,mate:-.012},slow:{n:'跑得很慢',legs:-.35,leg:.94},weak:{n:'力氣很小',pw:.94},wild:{n:'常常投歪',pit:1,ctl:1.6,q:{bb:1.6}}},NOT={far:'weak',fast:'slow',safe:'drop'};
const COACH=['我打聽了三個人，你看看要不要換。','這幾隊的總教練昨天打電話來，想跟我們換人。','換不換都可以，我只是把電話內容念給你聽。'],
 WHY=['他說想換個地方吃便當','他跟他們的總教練搶同一張椅子','他嫌那邊的球衣太緊','他們隊上已經有三個人跟他同名的外號','他說我們的休息室比較涼','他每天遲到，那邊受不了了','他想離家近一點','他賭輸了，只好被換過來'];
// 換走的人遇到你會說的話：b 他打擊，p 他投球
const EX=['你們把我換掉的時候，有沒有想到今天？','我的置物櫃你們還留著嗎？','新球隊的便當有雞腿，你們沒有','我知道你們的暗號，全部','你們總教練睡覺會打呼，我忍很久了','謝謝你們把我換掉，我現在睡得很好','換來的那個人還好嗎？我聽說了','我今天是來拿回我的拖鞋的'];
const POACH={gain:400,keep:200,t:['{t}的總教練在停車場攔住{o}，問他要不要跳槽。','{t}寄了一箱水果給{o}，裡面夾了一張合約。','{t}的人假裝賣香腸，其實是來找{o}談跳槽。']};
/* ==================== 季中小事件 ====================
   一季 3 到 4 次，只影響下一場。t 事情，c 選項：[按鍵, 結果的文字, 效果, 要花多少錢]。效果跟上面的主題同一套，另外 hen 雞跑進場、loud 加油聲的倍數
   {a}、{b} 是兩個隊友，{t} 是下一場的對手。f 是另外算的：rain 延賽、ac 打架、sign 將計就計 */
const EV={
 bento:{n:'便當送錯了',t:'便當店送來 22 個素便當。老闆娘說，肉的已經送去隔壁的登山社了。',c:[['吃掉','大家吃得很健康，可是嘴巴一直在找雞腿。下一場球會打不遠。',{pw:.9}],['花 50 元重訂','22 個雞腿便當準時送到，沒有人說話，只聽得到啃骨頭的聲音。',null,50]]},
 ac:{n:'冷氣溫度大戰',t:'{a}要開 18 度，{b}要開 28 度。兩個人搶遙控器搶了半小時。',c:[['勸架','你把冷氣調到 23 度，兩個人都不滿意，所以沒事了。'],['讓他們打','','ac']]},
 rain:{n:'下大雨了',t:'雨下了一整個晚上，二壘旁邊可以養魚。主辦單位問你今天要不要打。',c:[['延賽','','rain'],['照打','穿上釘鞋就上吧。下一場的場地又濕又滑，兩隊都容易失誤。',{wet:1.5,rain:1,rl:{er:[.08,.08,.06]}}]]},
 hen:{n:'球迷送來一隻雞',t:'一位阿伯抱著一隻雞站在門口，說牠是幸運雞，要送你們當吉祥物。',c:[['收下','雞已經有自己的置物櫃了。下一場牠會跑進場內，球迷會叫得特別大聲。',{hen:1,loud:1.6}],['還給他','阿伯抱著雞走了。雞回頭看了你一眼。']]},
 sign:{n:'有人在偷看暗號',t:'{t}的人躲在廁所後面，拿望遠鏡抄你們的暗號。',c:[['換暗號','新暗號是摸左邊耳朵，練了一晚，全隊都會了。'],['將計就計','','sign']]},
 eye:{n:'主審忘了帶眼鏡',t:'下一場的主審在跟飲料機打招呼，他以為那是你。',c:[['提醒他','他跑回家拿眼鏡，還謝謝你。下一場看得清清楚楚。'],['假裝沒看到','他跟飲料機聊得很開心。下一場兩隊都很容易被誤判。',{rl:{ump:{miss:.75,give:.42,wrong:.7,soft:.4}}}]]},
 bus:{n:'巴士在高速公路拋錨',t:'球隊巴士冒煙了，停在路肩。司機說，推一下可能會動。',c:[['下去推車','推了三公里，車終於動了，也剛好到球場了。下一場大家的腳都很痠。',{legs:-.35,leg:.88}],['花 50 元等拖吊','大家坐在護欄旁邊吃零食，等得很舒服。',null,50]]},
 soup:{n:'阿嬤的麻油雞',t:'阿嬤來探班，端了一大鍋麻油雞，蓋子一打開，整間休息室都是酒味。',c:[['全隊都喝','全隊的臉都紅了。下一場會打得比較遠，可是也比較容易生氣。',{pw:1.06,rl:{mad:MAD}}],['只給投手喝','投手喝完整鍋，手臂在冒煙。下一場他的球會比較快。',{hp:-.06,oq:{k:1.4}}]]}};
const SIGN=[['他們照著假暗號猜，以為每一球都是慢的。下一場對手會很好對付。',{ac:-.1,hp:-.06,oq:{k:1.3}}],['他們連你在演戲都抄下來了。下一場對手會特別難纏。',{ac:.08,hp:.06,oq:{k:.75,b1:1.25}}]];

/* ==================== 這一季的內容 ==================== */
const th=()=>TH[Z()?.yr?.th],C0=()=>({riv:0,sp:0,cur:0,top:0,away:0,hr:0,fine:0,sb:0,win:0,ej:0,back:0});
const shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
// 先抽主題，特殊賽的場次要看它；其他的等賽程排好再抽。old 是去年的主題，重新開始同一季時主題不變
function theme(){const z=Z(),o=z.yr;z.yr={y:z.y,th:z.y<2?'':o?.y===z.y&&o.th?o.th:pick(Object.keys(TH).filter(k=>k!==o?.th)),c:C0(),tk:[],ev:[]}}
function begin(){const z=Z(),y=z.yr;for(const k of shuf(Object.keys(TK)))if(y.tk.length<3&&TK[k].ok?.()!==false&&!y.tk.some(t=>TK[k].x?.includes(t.k)))y.tk.push({k,n:TK[k].need()});
  y.ask=Math.random()*BOSS.ask.length|0;
  const n=pick([3,4]),K=shuf(Object.keys(EV)),L=[];for(const g of shuf([...Array(27)].map((_,i)=>i+2)))if(L.length<n&&g!==H.CFG.star&&!z.sp?.[g+1]&&L.every(e=>Math.abs(e.g-g)>3)){const i=K.findIndex(k=>k!=='rain'||later(g)>0);L.push({g,k:K.splice(i,1)[0]})}
  y.ev=L;if(z.y>1)y.of=offers()}
// 延賽可以跟後面哪一場對調：強敵戰、宿敵戰和特殊賽的場次不能動，也不要換到同一隊
function later(g){const z=Z(),ok=i=>(i+1)%5&&!z.sp?.[i+1]&&!z.yr.ev.some(e=>e.g===i&&i!==g);if(!ok(g))return-1;for(let i=g+1;i<H.CFG.games;i++)if(ok(i)&&H.oppOf(i)!==H.oppOf(g))return i;return-1}
/* ---------- 換球員 ---------- */
// 照換過的紀錄重排名單：US 是我們的 22 人，TEAMS 是這一季的座位
function squads(us){const T=H.TEAMS;for(const t of Z()?.tr||[]){const r=T.find(x=>x?.f===t.f)?.r,a=us.indexOf(t.o),b=r?r.indexOf(t.i):-1;if(a>=0&&b>=0){us[a]=t.i;r[b]=t.o}}return us}
const got=n=>{const L=Z()?.yr&&Z().tr||[];for(let i=L.length;i--;){if(L[i].o===n)return null;if(L[i].i===n)return L[i]}return null},/* 只看現在是我們的人 */
 mods=n=>{const t=got(n);return t?[UP[t.u],DN[t.d]].filter(Boolean):[]},sayT=t=>UP[t.u].n+'，但是'+DN[t.d].n;
function swapOf(o,i){const p=H.posOf(0,o),L=H.TEAMS[i].r.filter(n=>H.posOf(i,n)===p),pt=p==='P',u=pt?'heat':pick(Object.keys(UP).filter(k=>!UP[k].pit)),d=pt?pick(['wild','mad']):pick(Object.keys(DN).filter(k=>!DN[k].pit&&NOT[u]!==k));return{f:H.TEAMS[i].f,o,i:pick(L),u,d,p}}
function offers(){const z=Z(),S=shuf([1,2,3,4,5,6,7,8,9,10,11]),P=shuf([...H.US].filter(n=>n!==H.ACE)),of={tr:[0,1,2].map(k=>({...swapOf(P[k],S[k]),w:WHY[(z.y*3+k*5)%WHY.length]})),s:z.y%COACH.length};
  // 大約每兩季有人來挖角。重新開始同一季不會再問一次
  if(z.y-(z.pch||0)>1&&Math.random()<.7){z.pch=z.y;of.po={...swapOf(P[3],S[3]),s:Math.random()*POACH.t.length|0}}return of}
function trade(t){const z=Z();(z.tr||=[]).push({f:t.f,o:t.o,i:t.i,u:t.u,d:t.d,y:z.y});H.reseat()}
/* ---------- 效果 ---------- */
const evOf=g=>g?.ev||{},one=g=>Z()?.yr?[th(),evOf(g)].filter(Boolean):[],mul=(g,k)=>one(g).reduce((a,x)=>a*(x[k]||1),1),sum=(g,k)=>one(g).reduce((a,x)=>a+(x[k]||0),0);
let mk=[];// 每一格都會問，同樣的問題不要重算
function rules(g,a){if(!Z()?.yr)return a;const e=g?.ev,t=th();if(!e?.rl&&!t?.rl)return a;if(mk[0]===e&&mk[1]===t&&mk[2]===a)return mk[3];mk=[e,t,a,{...t?.rl,...e?.rl,...a}];return mk[3]}
const qs=(g,Q,...L)=>{for(const q of L)if(q)for(const k in q)if(Q[k])Q[k]*=q[k];return Q};
const api={TH,TK,EV,theme,begin,squads,rules,later,got,
 sp:()=>th()?.sp,
 fine:()=>th()?.fine||1,win2:()=>th()?.win2||1,won:()=>th()?.won||0,
 // 直接帶過的打席和交給隊友
 odds:(g,Q)=>qs(g,Q,...one(g).flatMap(x=>[x.q,x.oq]),...(Z()?.yr?mods(g.ace).map(m=>m.q):[])),
 auto(g,Q){for(const x of one(g))if(x.auto){Q.out+=x.auto[0];Q.b1-=x.auto[1]}return Q},
 hits:g=>sum(g,'hp')+(Z()?.yr?mods(g.ace).reduce((a,m)=>a+(m.hp||0),0):0),
 arm:(g,a)=>{const v=mul(g,'av'),c=sum(g,'ac');return v===1&&!c?a:{...a,v:a.v*v,c:a.c+c}},
 env:(g,e)=>{const a=mul(g,'air');if(a!==1)e.air=(e.air||1)*a;return e},
 wet:g=>mul(g,'wet'),
 mate:g=>Z()?.yr?g.line.reduce((a,n)=>a+mods(n).reduce((b,m)=>b+(m.mate||0),0),0):0,
 // 投打共用：換走的人會嗆你，投手控球不好比較容易手滑
 men(g){if(!Z()?.yr)return{};const ex={};for(const t of Z().tr||[])if(H.TEAMS[g.opp].r.includes(t.o))ex[t.o]=EX;return{exn:ex,ctl:g.half?1:mods(g.ace).reduce((a,m)=>a*(m.ctl||1),1)}},
 // 我們的打者。腳程照名字查，壘上的人也算
 bat(g,who){if(!Z()?.yr)return{pw:1};const M=mods(who),L={'*':sum(g,'legs')};for(const n of g.line){const v=mods(n).reduce((a,m)=>a+(m.legs||0),0);if(v)L[n]=v}
  const o={pw:mul(g,'pw')*M.reduce((a,m)=>a*(m.pw||1),1),eye:M.reduce((a,m)=>a*(m.eye||1),1),legs:L},r=H.rl(g);if((M.some(m=>m.mad)||evOf(g).hot===who)&&!r.mad)o.rl={...r,mad:MAD};return o},
 // 我們守備的人：leg 跑步、oop 沒抓穩的機率多多少
 fld(g,me){if(!Z()?.yr)return{};const M=mods(me);return{leg:mul(g,'leg')*M.reduce((a,m)=>a*(m.leg||1),1),oop:M.reduce((a,m)=>a+(m.oop||0),0)}},
 // 開打：把這一場的小事件放進比賽
 start(g){const e=Z()?.yr?.fx;if(!e||e.g!==Z().g||g.po)return;g.ev=e;if(e.out&&g.line.includes(e.out)){const n=H.rel(g,e.out);if(n)g.news.push(e.out+'還在冰敷，'+n+'代替他先發')}else if(e.out)g.bench=g.bench.filter(n=>n!==e.out)},
 // 打完一場例行賽，回傳完成的任務 [名字, 獎金]
 after(g,w){const z=Z(),y=z.yr;if(!y?.tk)return[];const c=y.c,a=[],end=z.g>=H.CFG.games,s=Object.values(g.sx?.[0]||{}),n=k=>s.reduce((a,x)=>a+(x[k]||0),0);
  c.cur=w?c.cur+1:0;c.top=Math.max(c.top,c.cur);if(w){if(g.opp===H.rv())c.riv++;if(g.sp)c.sp++;if(g.aw)c.away++;if(g.bh)c.back++}c.hr+=g.st.hr;c.fine+=g.st.great;c.win+=g.st.win;c.sb+=n('sb');c.ej+=n('ej');
  for(const t of y.tk)if(!t.ok&&TK[t.k].v(c,end)>=t.n){t.ok=1;a.push(['任務「'+nameT(t)+'」',TK[t.k].m])}
  if(!y.all&&y.tk.length&&y.tk.every(t=>t.ok)){const p=th()?.p;y.all=1;if(p&&!z.own.includes(p)){z.own.push(p);y.won=p}else a.push(['三個任務全部完成',BONUS])}
  return a},
 rain:g=>!!g&&one(g).some(x=>x.rain),hen:g=>!!evOf(g).hen,loud:g=>evOf(g).loud||1};
/* ==================== 畫面 ==================== */
const nameT=t=>TK[t.k].n.replace('{N}',t.n),TM=f=>H.TEAMS.find(x=>x?.f===f)||H.POOL.find(x=>x.f===f),cap=f=>H.capI(H.TEAMS.findIndex(x=>x?.f===f),30);
const evNow=()=>{const z=Z(),y=z.yr;return y&&!z.G&&!z.po&&!z.end?y.ev.find(e=>e.g===z.g&&!e.done):null};
// 要先處理完才能開打的事：挖角、換人、小事件
api.due=()=>{const z=Z(),y=z?.yr;return!y||H.practice()?'':!z.g&&!z.G&&!z.end&&y.of&&!y.of.done?(y.of.po&&!y.of.po.done?'po':y.of.say?'say':'tr'):evNow()?'ev':''};
const row=t=>`<div class="yt"><span>${cap(t.f)}</span><p>用 <b>${t.o}</b> 換來 <b>${t.i}</b><small>${H.PZ[t.p]}，${TM(t.f).n}</small><em>${sayT(t)}</em><i>「${t.w}。」</i></p>`;
function fill(s,e){const z=Z();return s.replace('{a}',e.a||'').replace('{b}',e.b||'').replace('{t}',H.TEAMS[H.oppOf(z.g)].n)}
api.page=()=>{const z=Z(),y=z.yr,k=api.due();
  if(k==='po'){const p=y.of.po;return`<span class="tag y">有人來挖角</span><div class="vs one"><span>${H.big(H.TEAMS.findIndex(x=>x?.f===p.f),150)}</span></div><p>${POACH.t[p.s].replace('{t}',TM(p.f).n).replace('{o}','<b>'+p.o+'</b>（'+H.PZ[p.p]+'）')}</p><p>放他走的話，你會拿到 ${POACH.gain} 元，他們換一個${H.PZ[p.p]}過來：<b>${p.i}</b>，${sayT(p)}。</p><button class="big" data-y="go">放他走，拿 ${POACH.gain} 元</button><button class="big sec" data-y="keep" ${z.money<POACH.keep?'disabled':''}>花 ${POACH.keep} 元留住他</button>${z.money<POACH.keep?`<p>你只有 ${z.money} 元，留不住他。</p>`:''}`}
  if(k==='say')return`<h2>${y.of.say[0]}</h2><p>${y.of.say[1]}</p><button class="big" data-y="ok">知道了</button>`;
  if(k==='tr')return`<span class="tag y">第 ${z.y} 季開打前</span><h2>要換球員嗎？</h2><p>總教練說：「${COACH[y.of.s]}」最多換一個，也可以都不換。</p>${y.of.tr.map((t,i)=>row(t)+`<button data-y="t${i}">換</button></div>`).join('')}<button class="big sec" data-y="no">都不換</button>`;
  const e=evNow(),E=EV[e.k];if(e.say)return`<span class="tag y">${E.n}</span><p>${e.say}</p><button class="big" data-y="eok">知道了</button>`;
  if(e.k==='ac'&&!e.a)[e.a,e.b]=shuf(H.US.slice(0,8));
  return`<span class="tag y">第 ${z.g+1} 場開打前</span><h2>${E.n}</h2><p>${fill(E.t,e)}</p>${E.c.map((c,i)=>`<button class="big${i?' sec':''}" data-y="e${i}" ${c[3]&&z.money<c[3]?'disabled':''}>${c[0]}</button>`).join('')}${E.c.some(c=>c[3]&&z.money<c[3])?`<p>你只有 ${z.money} 元。</p>`:''}`};
api.click=d=>{const k=d.y,z=Z(),y=z?.yr;if(!k||!y)return false;const w=api.due(),of=y.of;
  if(w==='po'){const p=of.po;p.done=1;if(k==='go'){z.money+=POACH.gain;trade(p);of.say=[p.o+'走了',`${p.o}把置物櫃清空，還順手帶走一罐飲料。${p.i}來報到了：${sayT(p)}。`]}else{if(z.money<POACH.keep){p.done=0;return true}z.money-=POACH.keep;of.say=[p.o+'留下來了',p.o+'把水果退回去，不過先吃了兩顆。']}}
  else if(w==='say'){of.say=null;if(of.fin)of.done=1}
  else if(w==='tr'){if(k==='no')of.done=1;else if(/^t\d$/.test(k)){const t=of.tr[+k[1]];trade(t);of.fin=1;of.say=['換人完成',`${t.o}去了${TM(t.f).n}，${t.i}來報到了：${sayT(t)}。下次遇到${t.o}，他一定有話要說。`]}}
  else if(w==='ev'){const e=evNow();if(k==='eok')e.done=1;else if(/^e\d$/.test(k)){const c=EV[e.k].c[+k[1]];if(c[3]){if(z.money<c[3])return true;z.money-=c[3]}let f=c[2],s=c[1];
    if(f==='ac'){const[a,b]=shuf([e.a,e.b]);f={hot:a,out:b};s=`${a}打贏了，冷氣照他的意思開。${b}下一場要在休息室冰敷，不能上場。${a}還在生氣，下一場很容易跟人打起來。`}
    else if(f==='sign'){const q=pick(SIGN);f=q[1];s=q[0]}
    else if(f==='rain'){const i=later(z.g),g=z.g;if(i>0){for(const k of['sched','home'])[z[k][g],z[k][i]]=[z[k][i],z[k][g]];s=`這一場跟第 ${i+1} 場對調，今天改打${H.TEAMS[H.oppOf(g)].n}。球員都在休息室睡午覺。`}else s='沒有別的日子可以補賽，主辦單位拿拖把把水吸乾了，照常比賽。';f=null}
    e.say=s;if(f)y.fx={...f,g:z.g}}}
  H.save();return true};
// 主畫面下面的主題和任務
const prizeT=()=>{const p=th()?.p;return p?H.itemI(p)+H.ITEMS[p].n:''};
api.card=()=>{const z=Z(),y=z?.yr;if(!y||H.practice())return'';const t=th(),c=y.c,end=z.g>=H.CFG.games,n=y.tk.filter(t=>t.ok).length,own=t&&z.own.includes(t.p)&&!y.won;
  return`<div class="box yr">${t?`<h3>今年是${t.n}</h3><p>${t.t}</p>`:''}<h3>老闆的任務</h3><p>老闆說：「${end?pick2(n>2?BOSS.all:n?BOSS.some:BOSS.none,z.y):BOSS.ask[y.ask||0]}」</p><ul>${y.tk.map(q=>{const D=TK[q.k],v=Math.min(q.n,D.v(c,end)),no=!q.ok&&(end||D.bad?.(c));return`<li class="${q.ok?'ok':no?'no':''}"><span>${q.ok?'✓':no?'✗':''}</span><b>${nameT(q)}<small>${q.ok?'完成了':D.now?D.now(c):'目前 '+v+' / '+q.n}</small></b><em>${D.m} 元</em></li>`}).join('')}</ul><p class="yp">${y.won?'三個都完成，獎品到手：'+prizeT()+'。到商店就能換上。':y.all?'三個都完成，多拿了 '+BONUS+' 元。':end?'沒有全部完成，獎品留給下次。':'三個都完成，再送 '+(t&&!own?prizeT():BONUS+' 元')+'。'}</p></div>`};
const pick2=(L,i)=>L[i%L.length];
// 開季時寫在主畫面最上面，之後看下面的任務
api.intro=()=>{const t=Z().yr&&th();return t?`<p class="q"><b>今年是${t.n}。</b>${t.t}</p>`:''};
api.res=g=>{const y=Z()?.yr;return y?.won&&!y.wonS?(y.wonS=1,`<p class="q">三個任務全部完成！老闆送你 ${prizeT()}，到商店就能換上。</p>`):''};
api.roster=()=>{const L=H.US.map(n=>[n,got(n)]).filter(x=>x[1]);return L.length?`<h3>交換來的球員</h3>${L.map(([n,t])=>`<p><b>${n}</b>（第 ${t.y} 季從${H.POOL.find(p=>p.f===t.f).n}來）：${sayT(t)}。</p>`).join('')}`:''};
/* ==================== 雞和雨 ==================== */
// 雨是蓋在畫面上的一層，不影響球。雞在鏡頭前面的草地上亂跑，只是外觀
const css=document.createElement('style');css.textContent=`#rainF{position:fixed;inset:0;overflow:hidden;pointer-events:none;background:#3b5c7a2e}#rainF:before{content:'';position:absolute;left:-30%;right:-30%;top:-420px;bottom:-20px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='400' stroke='%23eaf6ff' stroke-width='2.500' stroke-linecap='round'%3E%3Cpath d='M20 20l-6 34M78 90l-7 40M150 40l-6 34M118 170l-7 40M40 230l-7 40M182 250l-6 34M92 320l-7 40M10 340l-5 28M165 140l-5 28' opacity='.6'/%3E%3C/svg%3E") 0 0/200px 400px;animation:rainF .55s linear infinite}@keyframes rainF{to{transform:translate(-72px,400px)}}@media(prefers-reduced-motion:reduce){#rainF:before{animation-duration:3s}}
.yr{width:min(560px,100%)}#sea .yr ul{list-style:none;margin:0;padding:0;display:grid}.yr li{display:grid;grid-template-columns:26px 1fr auto;gap:8px;align-items:center;border-top:2px solid #dfeaf0;padding:7px 0;font-size:16px}.yr li span{width:26px;height:26px;border:3px solid var(--ink);border-radius:8px;display:grid;place-items:center;font-weight:900;font-size:15px;line-height:1}.yr li.ok span{background:#37b36b;color:#fff}.yr li.no{opacity:.55}.yr li small{display:block;font-size:13px;font-weight:500}.yr li em{font-style:normal;font-weight:900}#sea .yp i,#sea .q i{display:inline-grid;place-items:center;vertical-align:-7px;width:26px;height:26px;border-radius:8px;border:3px solid var(--ink);font-style:normal;font-size:13px;margin:0 5px}
.yt{display:grid;grid-template-columns:36px 1fr auto;gap:10px;align-items:center;border-top:2px solid #dfeaf0;padding:9px 0}#sea .yt p{margin:0;font-size:16px;line-height:1.45}.yt small,.yt em,.yt i{display:block;font-style:normal;font-size:14px}.yt em{font-weight:900}.yt i{color:#4c6577}.yt button{min-height:48px;min-width:58px;border:3px solid var(--ink);border-radius:13px;background:var(--sun);font-weight:900;font-size:17px}#sea .big:disabled{opacity:.5}`;document.head.append(css);
const rainB=document.createElement('div');rainB.id='rainF';rainB.hidden=true;$('c').after(rainB);
let hen=null,hq=null;const dir=new T.Vector3();
function henMake(){const G=new T.Group(),w='#fffdf4',r='#e0322b',y='#ffb31f';bake([[at(sph(.2).scale(.85,.85,1.15),0,.3,0),w],[sweep([[0,.38,.1],[0,.52,.2],[0,.62,.2]],.085,.08,{n:10,m:10}),w],[at(sph(.1),0,.64,.21),w],[sweep([[0,.36,-.14],[0,.5,-.26],[0,.62,-.27]],[.1,.03],.05,{n:10,m:8}),w],...[.13,.2,.27].map((z,i)=>[at(sph(.035).scale(.6,1.2,1),0,.745-(i===1?-.015:0),z),r]),[at(sph(.03).scale(.7,1.4,.7),0,.555,.3),r],[at(new T.ConeGeometry(.035,.09,10).rotateX(Math.PI/2),0,.635,.33),y],...[-1,1].flatMap(s=>[[at(sph(.016),s*.075,.665,.275),'#17324a',1],[at(sph(.13).scale(.35,.7,1),s*.17,.32,-.01),'#f1e9d2'],[sweep([[s*.07,.16,0],[s*.07,.03,.01],[s*.07,.015,.1]],.016,.016,{n:8,m:6}),y]])],.018,G);S3.add(G);return G}
api.tick=(g,v)=>{const r=v&&api.rain(g);if(rainB.hidden===r)rainB.hidden=!r;X.loud=g?api.loud(g):1;const h=v&&api.hen(g);if(!h){if(hen)hen.visible=false;return}
  hen||=henMake();const c=X.cam.position;X.cam.getWorldDirection(dir);const m=Math.hypot(dir.x,dir.z)||1,fx=dir.x/m,fz=dir.z/m,spot=()=>{const a=rnd(9,17),b=rnd(-.3,.3)*a*Math.min(1.2,X.cam.aspect+.3);return[c.x+fx*a-fz*b,c.z+fz*a+fx*b]};
  const far=!hq||Math.hypot(hq.x-c.x,hq.z-c.z)>40||(hq.x-c.x)*fx+(hq.z-c.z)*fz<2;if(far){const p=spot();hq={x:p[0],z:p[1],to:spot(),w:0,t:0,a:0}}
  hq.t+=X.DT;const dx=hq.to[0]-hq.x,dz=hq.to[1]-hq.z,d=Math.hypot(dx,dz);if(hq.w>0){hq.w-=X.DT;if(hq.w<=0)hq.to=spot()}else if(d<.25)hq.w=rnd(.5,1.6);else{const s=3.4*X.DT/d;hq.x+=dx*Math.min(1,s);hq.z+=dz*Math.min(1,s);hq.a=Math.atan2(dx,dz)}
  hen.visible=true;const run=hq.w<=0;hen.position.set(hq.x,run?Math.abs(Math.sin(hq.t*16))*.07:0,hq.z);hen.rotation.set(run?0:Math.max(0,Math.sin(hq.t*7))*.5,hq.a,run?Math.sin(hq.t*16)*.1:0)};
return api};
