/* 賽季的明星賽：第 15 場打完後，南區對北區。玩家是自己這區的總教練，可以跳過任何一個活動，成績不算進球季。
   season.js 呼叫 makeAllstar(共用工具, 賽季的東西 H)。大亂鬥的打法在 champ.js，生涯也用那一份。
   狀態存在 H.Z.star：y 第幾季、s 現在是哪一步、pk 選了誰、us 和 th 兩隊 22 人名單、G 打到一半的對抗賽、end 整個結束了 */
window.makeAllstar=function(X,H){
const{$,pick,cl,cheer,sfx,show}=X,C=window.makeChamp?.(X);if(!C)return null;
/* ==================== 可以調整的數值 ==================== */
const CFG={
  max:4,top:3,                                   // 先發裡同一隊最多幾人、每個位置列出幾個人選
  derby:5,rate:[.3,.34],                         // 全壘打大賽幾次機會、其他人每次打出去的機率（底、隨力量加多少）
  talk:{good:34,ok:13,okMe:12,bad:36,turn:6},    // 嗆聲大賽加的火氣
  str:.48,                                       // 對手明星隊的強度，跟賽季球隊同一種算法
  money:{derby:150,talk:150,game:200,r1:100,ump:200},
  hot:{ump:2,hr:1,luck:4},pull:1.1               // 人氣：揍裁判成功、全壘打、運氣各算多少（打架積分照算），拉票的倍數
};
const NAME='大亂鬥',F8=['C','1B','2B','SS','3B','LF','CF','RF'],P9=[...F8,'P'];
const Q=()=>H.Z.star,zone=k=>[0,1,2,3,4,5].map(i=>i+k*6),nm=k=>H.divN(k)+'明星隊',nms=()=>[H.divN(0),H.divN(1)];
const shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),yen=(k,t)=>{const v=CFG.money[k];H.Z.money+=v;Q().win.push([t,v])};
const cap=i=>H.capI(i,26),tm=(k,n)=>zone(k).find(i=>H.roster(i).includes(n))??-1,tag=(k,n)=>{const i=tm(k,n);return i<0?'':H.team(i).s};

/* ==================== 選人 ==================== */
// 這一季的表現：投手看局數、失分和勝投，野手用 MVP 的算法。沒有成績的看天分，才排得出順序
function form(i,n){const s=H.Z.sx?.[i]?.[n]||{},a=H.Z.pl?.[i]?.[n];return(H.posOf(i,n)==='P'?(s.o||0)*.35-(s.pr||0)*.8+(s.w||0)*3+(s.pk||0)*.3:a?H.mvpV(a,1):0)+H.gift(i,n,'p')*.5}
const line=(i,n)=>{const s=H.Z.sx?.[i]?.[n]||{};return H.posOf(i,n)==='P'?`${s.w||0} 勝 ${s.l||0} 敗，三振 ${s.pk||0}`:`安打 ${s.h||0}，全壘打 ${s.hr||0}，打點 ${s.rbi||0}`};
const cand=(k,p)=>zone(k).flatMap(i=>H.roster(i).filter(n=>H.posOf(i,n)===p).map(n=>({n,i,v:form(i,n)}))).sort((a,b)=>b.v-a.v);
// 每個位置先放表現最好的，同一隊超過人數就換掉差最少的那一個
function auto9(k){const L=P9.map(p=>cand(k,p)),at=P9.map(()=>0),num=i=>at.filter((x,j)=>L[j][x].i===i).length;for(let t=0;t<40;t++){const i=zone(k).find(i=>num(i)>CFG.max);if(i===undefined)break;let b=null;at.forEach((x,j)=>{if(L[j][x].i!==i)return;for(let y=0;y<L[j].length;y++){const o=L[j][y];if(o.i!==i&&num(o.i)<CFG.max){const d=L[j][x].v-o.v;if(!b||d<b.d)b={d,j,y};break}}});if(!b)break;at[b.j]=b.y}
  return Object.fromEntries(P9.map((p,j)=>[p,L[j][at[j]].n]))}
// 照名單的位置順序排成 22 人，其他人用剩下最好的補；投手第一個要排在輪到先發的那一格
function full(k,pk){const O=H.POSN[k?1:0],left=Object.fromEntries(P9.map(p=>[p,cand(k,p).map(x=>x.n).filter(n=>n!==pk[p])])),used={},out=[];const st=H.CFG.star%6;let pn=0;
  for(const p of O){if(p==='P'){out.push(pn++===st?pk.P:left.P.shift())}else if(!used[p]){used[p]=1;out.push(pk[p])}else out.push(left[p].shift())}return out}
const many=()=>zone(0).find(i=>P9.filter(p=>tm(0,Q().pk[p])===i).length>CFG.max);
function begin(){H.Z.star={y:H.Z.y,s:0,pk:auto9(0),win:[],at:0,hr:0,bat:'',tk:0};H.save()}
const due=()=>{const z=H.Z;return z?.g===H.CFG.star&&!z.G&&!z.po&&!z.end&&!z.star?.end};

/* ==================== 全壘打大賽 ==================== */
function derby(){const q=Q();if(q.at>=CFG.derby)return derbyEnd();const g=H.enter({});g.half=1;
  H.pitch(g,Math.max(0,g.line.indexOf(q.bat)),q.at,[`全壘打大賽，第 ${q.at+1} / ${CFG.derby} 次，目前 ${q.hr} 支`],S=>{H.leave();q.at++;if(S.st.hr)q.hr++;H.save();derby()})}
function derbyEnd(){const q=Q(),T=n=>{let k=0;const p=CFG.rate[0]+H.gift(0,n,'p')*CFG.rate[1];for(let i=0;i<CFG.derby;i++)if(Math.random()<p)k++;return k};
  q.dr=[[q.bat,q.hr],...[q.th[0],q.th[3],q.us.slice(0,8).find(n=>n!==q.bat)].map(n=>[n,T(n)])].sort((a,b)=>b[1]-a[1]||(b[0]===q.bat)-(a[0]===q.bat));if(q.dr[0][0]===q.bat)yen('derby','全壘打大賽冠軍');q.s=2;home(1)}

/* ==================== 嗆聲大賽：先氣到離場的人輸 ==================== */
let bt=null;
function talk(r){const q=Q();bt={r,foe:q.th[r?2:5],L:shuf([...TALK.BANTER,...TALK.OLDS]),i:0,me:0,th:0,say:''};ask()}
function ask(){bt.q=bt.L[bt.i++%bt.L.length];bt.o=shuf([1,2,3])}
function say(k){const v=bt.o[k],T=CFG.talk,q=Q(),st=TALK.STYLE[H.Z.eq?.talk]?.say;
  if(v===1){bt.th+=T.good;const l=st&&pick(st);bt.say=(l?'你又補了一句：「'+(typeof l==='string'?l:l[0])+'」':'')+pick([bt.foe+'的耳朵紅了。',bt.foe+'把帽子摔在地上。','全場笑到停不下來。'])}else if(v===2){bt.th+=T.ok;bt.me+=T.okMe;bt.say='觀眾有點想睡。'}else{bt.me+=T.bad;bt.say='你講完自己也愣住了。'}bt.me+=T.turn;sfx('bat');
  if(bt.th>=100){if(bt.r){q.tk=2;yen('talk','嗆聲大賽冠軍');bt=null;q.s=3;cheer(1);return home(1)}const f=bt.foe;talk(1);bt.say=f+'氣到走人了！決賽對上'+bt.foe+'。';q.tk=1;return H.render()}
  if(bt.me>=100){q.lose=bt.foe;bt=null;q.s=3;return home(1)}ask();H.render()}

/* ==================== 明星對抗賽 ==================== */
function game(){H.enter({G:Q().G,keep:1});H.playStar(tm(0,Q().pk.SS)>=0?Q().us.find(n=>H.roster(H.RIVAL).includes(n)):'')}
// 打完由 season.js 的 finish() 叫
function over(g,w,t){H.leave();const q=Q(),sx=g.sx[w||t?0:1],v=n=>{const s=sx[n];return(s.h||0)+(s.hr||0)*3+(s.rbi||0)*2+(s.o||0)*.3-(s.pr||0)*.5},b=Object.keys(sx).filter(n=>n!=='?').sort((a,b)=>v(b)-v(a))[0]||'';
  q.G=null;q.res={us:g.us,th:g.th,w:w?1:0,t:t?1:0,mvp:b};if(w){yen('game','明星對抗賽贏球');H.trophy('asg',H.divN(0)+' '+g.us+'：'+g.th)}q.s=4;home(1);cheer(w?1:.3)}

/* ==================== 大亂鬥 ==================== */
let pr=null;// 練習的大亂鬥，不存檔也沒有獎金
const hot=(i,n)=>{const a=H.Z.pl?.[i]?.[n]||[],h=CFG.hot;return Math.max(0,a[3]||0)+Math.max(0,a[10]||0)*h.ump+(a[1]||0)*h.hr+H.gift(i,n,'v')*h.luck};
const poll=(k,pull)=>zone(k).flatMap(i=>H.roster(i).map(n=>({n,i,v:Math.round((hot(i,n)*1370+H.gift(i,n,'w')*900)*(n===pull?CFG.pull:1))}))).sort((a,b)=>b.v-a.v);
const box=()=>pr||Q();
// 開票：每區票數最高的 6 人。你操控自己隊上票數最高的人，都沒選上就操控這一區的第一名
function open(){const b=box(),A=poll(0,b.pull).slice(0,C.CFG.n),B=poll(1).slice(0,C.CFG.n),me=(A.find(x=>!x.i)||A[0]).n,V=Object.fromEntries([...A,...B].map(x=>[x.n,x.v]));b.vt=[A,B];b.ch=C.vote({us:A.map(x=>x.n),them:B.map(x=>x.n),me,hot:n=>V[n]||0});done()}
const done=()=>{if(!pr)H.save();H.render()};
function fight(){const b=box();C.go(b.ch,nms(),u=>{H.enter({ump:u});H.side('dug')},r=>{H.leave();if(!pr){if(b.ch.r===2&&!b.ch.end&&r.win)yen('r1',NAME+'第一回合');if(b.ch.end==='win'){yen('ump','打贏裁判');H.trophy('brk',b.ch.us[0])}if(b.ch.end)b.s=6}home(1);cheer(r.win?1:.3)})}

/* ==================== 畫面 ==================== */
function home(s){if(s&&!pr)H.save();H.home('star')}
const btn=(k,t,c='big')=>`<button class="${c}" data-as="${k}">${t}</button>`,skip=t=>btn('skip',t||'跳過這個活動','link'),bar=(t,v,m)=>`<div class="asb"><span>${t}</span><u><i style="width:${Math.round(cl(v/m)*100)}%"></i></u></div>`;
const cash=(k)=>'獎金 '+CFG.money[k]+' 元。',step=(n,t)=>`<span class="tag y">明星賽　${n} / 4　${t}</span>`;
const vsH=(a='對',b='')=>`<div class="vs"><span style="color:${H.SC[0]}">${nm(0)}</span><b>${a}</b><span style="color:${H.SC[1]}">${nm(1)}</span></div>${b}`;
function brawlH(){const b=box(),c=b.ch,top=pr?`<span class="tag y">練習　${NAME}</span>`:step(4,NAME);
  if(!c){const L=poll(0).slice(0,12);return`<div class="box">${top}<h2>球迷投票</h2><p>球迷要選他們最想看誰出來打架，兩區各選 ${C.CFG.n} 個人。</p><ul class="asr"><li>這一季打贏的架、揍對的裁判、全壘打越多，票就越多。</li><li>開票前你可以幫一個人拉票，他的票會變多。</li><li>你操控你們隊上票數最高的人。都沒選上的話，就操控${H.divN(0)}的第一名。</li></ul>
    <label>幫誰拉票<select id="asP">${L.map(x=>`<option value="${x.n}"${x.n===b.pull?' selected':''}>${x.n}（${H.team(x.i).s}）</option>`).join('')}</select></label>${btn('open','開票')}</div>${pr?btn('px','回賽季','link'):skip()}`}
  const h=C.html(c,nms()),sr=b.vt.map((L,k)=>`<h3>${H.divN(k)}</h3>${L.map(x=>`<div class="asv${x.n===c.us[0]?' me':''}">${cap(x.i)}<span>${x.n}${x.n===c.us[0]?'<small>你操控他</small>':''}</span><em>${x.v.toLocaleString('en-US')} 票</em></div>`).join('')}`).join('');
  const M=b.win?.filter(x=>x[0].includes(NAME)||x[0]==='打贏裁判')||[];
  return`<div class="box">${top}<h2>${c.r===1&&!c.end?'開票結果':h.h}</h2><p>${h.say}</p>${c.r===1&&!c.end?sr:''}<div class="asl">${h.box}</div>${c.end==='out'?'<p>只有今天被驅逐，球季照常出賽。</p>':''}${c.end&&!pr?`${c.end==='win'?`<div class="tr"><div>${H.troI('brk')}<br>打架冠軍<small>${c.us[0]}</small></div></div>`:''}${M.length?`<p>獎金 +${M.reduce((a,x)=>a+x[1],0)} 元。</p>`:''}`:''}${c.end?pr?btn('pr','再打一次')+btn('px','回賽季','big sec'):btn('next','看明星賽結果'):btn('go',h.btn)}</div>${c.end?'':pr?btn('px','回賽季','link'):skip(c.r>1?'不打了，看明星賽結果':'')}`}
function html(){if(pr)return brawlH();const q=Q();if(!q)return'';
  if(q.s===0){const bad=many();return`<div class="box"><span class="tag y">明星賽</span>${vsH()}<p>上半季打完了，你當選${H.divN(0)}的總教練。今天有四個活動：全壘打大賽、嗆聲大賽、明星對抗賽，最後是${NAME}。</p><p>成績和勝敗都不算進球季，每個活動都可以跳過。</p>
    <h3>選明星隊</h3><p>每個位置選一個先發，同一隊最多 ${CFG.max} 個人。板凳會自動補上。</p>${P9.map(p=>{const L=cand(0,p),T=L.slice(0,CFG.top),me=L.find(x=>x.n===q.pk[p]);if(!T.includes(me))T.push(me);const s=me;return`<label class="asp"><b>${H.PZ[p]}</b><span><select data-asp="${p}">${T.map(x=>`<option value="${x.n}"${x===me?' selected':''}>${x.n}（${H.team(x.i).s}）</option>`).join('')}</select><small>${line(s.i,s.n)}</small></span></label>`}).join('')}
    ${bad!==undefined?`<p class="asw">${H.team(bad).n}選太多人了，最多 ${CFG.max} 個。</p>`:''}<button class="big" data-as="team"${bad!==undefined?' disabled':''}>名單確定</button></div>${btn('all','今年不參加明星賽','link')}`}
  if(q.s===1)return`<div class="box">${step(1,'全壘打大賽')}<h2>${q.at?`打了 ${q.at} 次，${q.hr} 支全壘打`:'派一個人上場'}</h2><ul class="asr"><li>餵球阿伯會慢慢投，每次一個打席，總共 ${CFG.derby} 次。</li><li>四個人比，全壘打最多的人是冠軍。</li><li>${cash('derby')}</li></ul>${q.at?`<p>上場的是${q.bat}。</p>`:`<label>派誰<select id="asB">${q.us.slice(0,9).map(n=>`<option value="${n}"${n===q.bat?' selected':''}>${n}（${tag(0,n)}）</option>`).join('')}</select></label>`}${btn('derby',q.at?'繼續打':'走上打擊區')}</div>${skip()}`;
  if(q.s===2&&!bt)return`${q.dr?`<div class="box"><h2>${q.dr[0][0]===q.bat?'你是全壘打大賽冠軍！':'全壘打大賽結束'}</h2>${q.dr.map(([n,v],i)=>`<div class="asv${n===q.bat?' me':''}"><b>${i+1}</b><span>${n}</span><em>${v} 支</em></div>`).join('')}</div>`:''}<div class="box">${step(2,'嗆聲大賽')}<h2>站在本壘板互嗆</h2><ul class="asr"><li>對手嗆一句，你從三句裡挑最好的回他。</li><li>先氣到離場的人輸。贏兩個人就是冠軍。</li><li>${cash('talk')}</li></ul>${btn('talk','拿麥克風')}</div>${skip()}`;
  if(q.s===2)return`<div class="box"><span class="tag y">嗆聲大賽　${bt.r?'決賽':'第一輪'}</span>${bar(bt.foe+'快氣走了',bt.th,100)}${bar('你快氣走了',bt.me,100)}${bt.say?`<p>${bt.say}</p>`:''}<h2 class="asq">${bt.foe}：「${bt.q[0]}」</h2><div class="aso">${bt.o.map((v,i)=>btn('t'+i,bt.q[v],'')).join('')}</div></div>${btn('skip','放下麥克風','link')}`;
  if(q.s===3)return`<div class="box">${q.tk===2?'<h2>你是嗆聲大賽冠軍！</h2><p>全場都站起來拍手，主持人躲在你後面。</p>':q.lose?`<h2>你先氣到離場了</h2><p>${q.lose}還拿著麥克風在講。</p>`:''}${step(3,'明星對抗賽')}${vsH(q.G?q.G.us+'：'+q.G.th:'對')}<p>${H.CFG.innings} 局，規則和平常一樣，打到第 ${H.CFG.extra} 局還同分就算平手。贏球有獎盃和${cash('game')}</p>${q.G?'':H.posSel()}${btn('game',q.G?'繼續比賽':'開打')}</div>${skip()}`;
  const r=q.res;if(q.s===4)return`${r?`<div class="box"><h2>${r.w?'明星對抗賽贏球！':r.t?'明星對抗賽平手':'明星對抗賽輸球'}</h2>${vsH(r.us+'：'+r.th,r.mvp?`<p style="text-align:center">這場最好的球員是${r.mvp}。</p>`:'')}</div>`:''}${brawlH()}`;
  if(q.s===6)return brawlH();
  const sum=q.win.reduce((a,x)=>a+x[1],0);return`<div class="box"><span class="tag y">明星賽結束</span>${sumH()}<h3>獎金 +${sum} 元</h3>${q.win.length?`<p>${q.win.map(x=>x[0]+' '+x[1]).join('、')}</p>`:''}<p>下半季從第 ${H.CFG.star+1} 場開始。</p>${btn('end','回到球季')}</div>`}
// 戰績頁也會顯示這一段
const sumH=()=>{const q=Q(),r=q.res,c=q.ch?.end;return`<table>${[['全壘打大賽',q.dr?q.dr[0][0]+'，'+q.dr[0][1]+' 支':'沒有參加'],['嗆聲大賽',q.tk===2?'你是冠軍':q.lose?'輸給'+q.lose:q.tk?'決賽沒有打完':'沒有參加'],['明星對抗賽',r?(r.w?'贏 ':r.t?'平手 ':'輸 ')+r.us+'：'+r.th:'沒有參加'],[NAME,c==='win'?'打架冠軍 '+q.ch.us[0]:c?'全部被驅逐，沒有冠軍':q.ch?'沒有打完':'沒有參加']].map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`};
const rank=()=>{const z=H.Z,q=z.star;return q?.end?`<h3>明星賽</h3>${q.end===2?'<p>這一季沒有參加。</p>':sumH()}`:z.g<=H.CFG.star&&z.y?`<h3>明星賽</h3><p>第 ${H.CFG.star} 場打完後舉行，南區對北區。有全壘打大賽、嗆聲大賽、對抗賽和${NAME}。</p>`:''};
function click(d){const k=d.as;if(!k)return false;const q=Q();
  if(k==='px'){pr=null;H.home('hub')}else if(k==='pr'){pr={};H.home('star')}
  else if(k==='in'){pr=null;if(!q||q.y!==H.Z.y)begin();H.home('star')}
  else if(k==='all'){q.end=2;H.save();H.home('hub')}
  else if(k==='team'){q.us=full(0,q.pk);q.th=full(1,auto9(1));q.bat=q.us.slice(0,8).sort((a,b)=>hr(b)-hr(a))[0];q.s=1;home(1)}
  else if(k==='skip'){bt=null;q.G=null;q.s=q.s>3?7:q.s+1;home(1)}
  else if(k==='derby'){H.save();derby()}else if(k==='talk'){talk(0);H.render()}else if(/^t\d$/.test(k))say(+k[1]);
  else if(k==='game')game();else if(k==='open')open();else if(k==='go')fight();else if(k==='next'){q.s=7;home(1)}
  else if(k==='end'){q.end=1;for(const x of['pk','us','th','vt','G'])delete q[x];H.save();H.home('hub')}
  return true}
const hr=n=>H.Z.pl?.[tm(0,n)]?.[n]?.[1]||0;
function change(t){if(t.dataset.asp){Q().pk[t.dataset.asp]=t.value;H.save();H.render(1);return true}if(t.id==='asP'){box().pull=t.value;if(!pr)H.save();return true}if(t.id==='asB'){Q().bat=t.value;H.save();return true}return false}
const css=document.createElement('style');css.textContent=`#sea .asr{margin:0;padding-left:1.2em;font-size:15px;line-height:1.5;text-align:left}#sea .asp{grid-template-columns:4.2em 1fr;align-items:start}#sea .asp b{padding-top:12px;font-weight:900}#sea .asp span{display:grid;gap:2px;min-width:0}#sea .asp select{font-size:17px;min-height:46px}#sea .asp small{font-size:13px}#sea .asw{color:#c43524;font-weight:900}
#sea .asv{display:grid;grid-template-columns:auto 1fr auto;gap:9px;align-items:center;font-weight:700;font-size:16px;border-top:2px solid #dfeaf0;padding:5px 4px;min-height:36px}#sea .asv.me{background:#fff0b8}#sea .asv em{font-style:normal;font-variant-numeric:tabular-nums}#sea .asv small{display:block;font-size:13px}
.asb{display:grid;gap:3px;font-weight:700;font-size:15px}.asb u{display:block;height:16px;border:2px solid var(--ink);border-radius:9px;background:#dfeaf0;overflow:hidden}.asb i{display:block;height:100%;background:#ff5a45;transition:width .3s}#sea .asq{font-size:20px;line-height:1.4}.aso{display:grid;gap:9px}.aso button{min-height:54px;padding:6px 12px;border:3px solid var(--ink);border-radius:15px;background:var(--sun);box-shadow:0 4px 0 var(--ink);font-weight:900;font-size:17px;line-height:1.35}
.asl{display:grid;gap:6px}.asl .ln{display:grid;grid-template-columns:1fr auto;gap:9px;align-items:start;font-weight:900;border-top:2px solid #dfeaf0;padding:6px 0}.asl .ln small{display:block;font-weight:500;font-size:14px;line-height:1.45}.asl .ln em{font-style:normal;font-size:14px}.asl ul{margin:0;padding-left:1.2em;font-size:15px;line-height:1.5}#sea .big:disabled{opacity:.5}`;document.head.append(css);
return{CFG,due,html,click,change,over,rank,home,get prac(){return!!pr},stop(){bt=null}}};
