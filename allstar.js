/* 賽季的明星賽：第 15 場打完後，南區對北區。名單全部由球迷票選，玩家是自己這區的總教練，可以跳過任何一個活動，成績不算進球季。
   season.js 呼叫 makeAllstar(共用工具, 賽季的東西 H)。大亂鬥的打法在 champ.js，生涯也用那一份。
   狀態存在 H.Z.star：y 第幾季、s 現在是哪一步、v9 兩區每個位置的票選結果、us 和 th 兩隊 22 人名單、G 打到一半的對抗賽、end 整個結束了 */
window.makeAllstar=function(X,H){
const{$,pick,cl,cheer,sfx,show,SX}=X,C=window.makeChamp?.(X),VT=window.VOTES;if(!C||!VT)return null;
/* ==================== 可以調整的數值 ==================== */
const CFG={
  derby:5,rate:[.36,.3],                         // 全壘打大賽每個人幾次出局、其他人每次打出去的機率（底、隨力量加多少）。被接走的機率在 scenes.js
  str:.48,                                       // 對手明星隊的強度，跟賽季球隊同一種算法
  money:{derby:150,game:200,r1:100,ump:200},
  hot:{ump:2,hr:1}                               // 大亂鬥的成績：揍裁判成功、全壘打各算多少（打架積分照算）。票數算法在 votes.js
};
const NAME='大亂鬥',F8=['C','1B','2B','SS','3B','LF','CF','RF'],P9=[...F8,'P'];
const Q=()=>H.Z.star,zone=k=>[0,1,2,3,4,5].map(i=>i+k*6),nm=k=>H.divN(k)+'明星隊',nms=()=>[H.divN(0),H.divN(1)];
const shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),yen=(k,t)=>{const v=CFG.money[k];H.Z.money+=v;Q().win.push([t,v])};
const cap=i=>H.capI(i,26),tm=(k,n)=>zone(k).find(i=>H.roster(i).includes(n))??-1,tag=(k,n)=>{const i=tm(k,n);return i<0?'':H.team(i).s};

/* ==================== 票選名單 ==================== */
// 這一季的表現：投手看局數、失分和勝投，野手用 MVP 的算法但不算打架。最後加的一點點只是同分時排得出順序
function form(i,n){const s=H.Z.sx?.[i]?.[n]||{},a=H.Z.pl?.[i]?.[n];return(H.posOf(i,n)==='P'?(s.o||0)*.35-(s.pr||0)*.8+(s.w||0)*3+(s.pk||0)*.3:a?H.mvpV(a.map((x,j)=>j===3?0:x),1):0)+H.gift(i,n,'p')*.01}
const line=(i,n)=>{const s=H.Z.sx?.[i]?.[n]||{};return H.posOf(i,n)==='P'?`${s.w||0} 勝 ${s.l||0} 敗，三振 ${s.pk||0}`:`安打 ${s.h||0}，全壘打 ${s.hr||0}，打點 ${s.rbi||0}`};
const winP=i=>{const x=H.Z.rec?.[i];return x&&x.w+x.l?x.w/(x.w+x.l):.5};
// L 是 [{n,i,v 成績}]，把成績換成票數，票多的在前面
// 賽季只看個人成績和球隊戰績（作者定的），不看性格，也沒有運氣和拉票
const tally=(L,m=Math.max(.01,...L.map(x=>x.v)))=>{return L.map(x=>({n:x.n,i:x.i,v:VT.count({perf:x.v/m,win:winP(x.i)})})).sort((a,b)=>b.v-a.v)};
// 野手跟這一區所有野手比，投手跟投手比，票數才看得出誰最紅
const cand=(k,p)=>{const A=zone(k).flatMap(i=>H.roster(i).filter(n=>(H.posOf(i,n)==='P')===(p==='P')).map(n=>({n,i,v:form(i,n)})));return tally(A.filter(x=>H.posOf(x.i,x.n)===p),Math.max(.01,...A.map(x=>x.v)))};
// 照名單的位置順序排成 22 人，每個位置票數最高的先發，板凳照票數補；投手第一個要排在輪到先發的那一格
function full(k){const O=H.POSN[k?1:0],left=Object.fromEntries(P9.map(p=>[p,cand(k,p).map(x=>x.n)])),pk=Object.fromEntries(P9.map(p=>[p,left[p].shift()])),used={},out=[];const st=H.CFG.star%6;let pn=0;
  for(const p of O){if(p==='P'){out.push(pn++===st?pk.P:left.P.shift())}else if(!used[p]){used[p]=1;out.push(pk[p])}else out.push(left[p].shift())}return out}
function begin(){H.Z.star={y:H.Z.y,s:0,win:[],at:0,hr:0,bat:''};H.save()}
const due=()=>{const z=H.Z;return z?.g===H.CFG.star&&!z.G&&!z.po&&!z.end&&!z.star?.end};

/* ==================== 全壘打大賽 ==================== */
// 沒打成全壘打就算一次出局。o 是幾次出局，舊存檔沒有就用次數算
const outs=q=>q.o??q.at-q.hr,rateD=n=>CFG.rate[0]+H.gift(0,n,'p')*CFG.rate[1];
function derby(){const q=Q();if(outs(q)>=CFG.derby){q.rv||=[q.th[0],q.th[3],q.us.slice(0,8).find(n=>n!==q.bat)].map(n=>[n,-1]);return home(1)}const g=H.enter({});g.half=1;
  H.pitch(g,Math.max(0,g.line.indexOf(q.bat)),q.at,[outs(q),CFG.derby,q.hr],(S,A)=>{H.leave();const o=outs(q);q.at++;if(S.st.hr)q.hr++;q.o=o+(S.st.hr||['bb','wp','hbp'].includes(A?.end)?0:1);H.save();derby()})}
// 換其他人打，玩家到看台上搶球，一次一個人（畫面在 scenes.js）。all 是不接了，全部自動打完
function rival(all){const q=Q(),r=q.rv.find(x=>x[1]<0);if(!r)return derbyEnd();if(all||!X.scenes){r[1]=X.scenes?X.scenes.simD(rateD(r[0]),CFG.derby):1;return rival(all)}
  H.enter({});H.side('bat');X.scenes.derby({n:r[0],p:rateD(r[0]),out:CFG.derby,top:'你 '+q.hr+' 支'},(hr,ct)=>{H.leave();r[1]=hr;q.ct=(q.ct||0)+ct;if(q.rv.every(x=>x[1]>=0))derbyEnd();else home(1)})}
function derbyEnd(){const q=Q();q.dr=[[q.bat,q.hr],...q.rv].sort((a,b)=>b[1]-a[1]||(b[0]===q.bat)-(a[0]===q.bat));if(q.dr[0][0]===q.bat)yen('derby','全壘打大賽冠軍');q.s=3;home(1)}

/* ==================== 明星對抗賽 ==================== */
function game(){H.enter({G:Q().G,keep:1});H.playStar(Q().us.find(n=>H.roster(H.RIVAL).includes(n)))}
// 打完由 season.js 的 finish() 叫
function over(g,w,t){H.leave();fiAdd(g.fi);const q=Q(),sx=g.sx[w||t?0:1],v=n=>{const s=sx[n];return(s.h||0)+(s.hr||0)*3+(s.rbi||0)*2+(s.o||0)*.3-(s.pr||0)*.5},b=Object.keys(sx).filter(n=>n!=='?').sort((a,b)=>v(b)-v(a))[0]||'';
  q.G=null;q.res={us:g.us,th:g.th,w:w?1:0,t:t?1:0,mvp:b};if(w){yen('game','明星對抗賽贏球');H.trophy('asg',H.divN(0)+' '+g.us+'：'+g.th)}q.s=4;home(1);cheer(w?1:.3)}

/* ==================== 打架統計 ==================== */
// 對抗賽和大亂鬥的打架都記在 q.fi：{名字: 數據}，不算進球季。who 是那個人哪一隊
const fiAdd=fs=>{if(fs)SX.fold(Q().fi||={},fs)},who=n=>{const i=Array.from({length:12},(_,i)=>i).find(i=>H.roster(i).includes(n));return i===undefined?{s:'裁判',cap:'',i:-1}:{s:H.team(i).n,cap:H.capI(i,28),i,me:!i}},fiH=()=>SX.starH(Q()?.fi,who);

/* ==================== 大亂鬥 ==================== */
let pr=null;// 練習的大亂鬥，不存檔也沒有獎金
const hot=(i,n)=>{const a=H.Z.pl?.[i]?.[n]||[],h=CFG.hot;return Math.max(0,a[3]||0)+Math.max(0,a[10]||0)*h.ump+(a[1]||0)*h.hr+H.gift(i,n,'v')*.01};
const poll=k=>tally(zone(k).flatMap(i=>H.roster(i).map(n=>({n,i,v:hot(i,n)}))));
const box=()=>pr||Q();
// 開票：每區票數最高的 6 人。你操控自己隊上票數最高的人，都沒選上就操控這一區的第一名
function open(){const b=box(),A=poll(0).slice(0,C.CFG.n),B=poll(1).slice(0,C.CFG.n),me=(A.find(x=>!x.i)||A[0]).n,V=Object.fromEntries([...A,...B].map(x=>[x.n,x.v]));b.vt=[A,B];b.ch=C.vote({us:A.map(x=>x.n),them:B.map(x=>x.n),me,hot:n=>V[n]||0});done()}
const done=()=>{if(!pr)H.save();H.render()};
function fight(){const b=box();C.go(b.ch,nms(),u=>{H.enter({ump:u});H.side('dug')},r=>{H.leave();if(!pr){fiAdd(r.fs);if(b.ch.r===2&&!b.ch.end&&r.win)yen('r1',NAME+'第一回合');if(b.ch.end==='win'){yen('ump','打贏裁判');H.trophy('brk',b.ch.us[0])}if(b.ch.end)b.s=6}home(1);cheer(r.win?1:.3)})}

/* ==================== 畫面 ==================== */
function home(s){if(s&&!pr)H.save();H.home('star')}
const btn=(k,t,c='big')=>`<button class="${c}" data-as="${k}">${t}</button>`,skip=t=>btn('skip',t||'跳過這個活動','link');
const cash=(k)=>'獎金 '+CFG.money[k]+' 元。',step=(n,t)=>`<span class="tag y">明星賽　${n} / 3　${t}</span>`;
const vsH=(a='對',b='')=>`<div class="vs"><span style="color:${H.SC[0]}">${nm(0)}</span><b>${a}</b><span style="color:${H.SC[1]}">${nm(1)}</span></div>${b}`;
function brawlH(){const b=box(),c=b.ch,top=pr?`<span class="tag y">練習　${NAME}</span>`:step(3,NAME);
  if(!c)return`<div class="box">${top}<h2>球迷投票</h2><p>球迷要選他們最想看誰出來打架，兩區各選 ${C.CFG.n} 個人。</p><ul class="asr"><li>這一季打贏的架、揍對的裁判、全壘打越多，票就越多。</li><li>球隊戰績越好，票也越多。</li><li>你操控你們隊上票數最高的人。都沒選上的話，就操控${H.divN(0)}的第一名。</li></ul>${btn('open','開票')}</div>${pr?btn('px','回賽季','link'):skip()}`;
  const h=C.html(c,nms()),sr=b.vt.map((L,k)=>`<h3>${H.divN(k)}</h3>${L.map(x=>`<div class="asv${x.n===c.us[0]?' me':''}">${cap(x.i)}<span>${x.n}${x.n===c.us[0]?'<small>你操控他</small>':''}</span><em>${x.v.toLocaleString('en-US')} 票</em></div>`).join('')}`).join('');
  const M=b.win?.filter(x=>x[0].includes(NAME)||x[0]==='打贏裁判')||[];
  return`<div class="box">${top}<h2>${c.r===1&&!c.end?'開票結果':h.h}</h2><p>${h.say}</p>${c.r===1&&!c.end?sr:''}<div class="asl">${h.box}</div>${c.end==='out'?'<p>只有今天被驅逐，球季照常出賽。</p>':''}${c.end&&!pr?`${c.end==='win'?`<div class="tr"><div>${H.troI('brk')}<br>打架冠軍<small>${c.us[0]}</small></div></div>`:''}${M.length?`<p>獎金 +${M.reduce((a,x)=>a+x[1],0)} 元。</p>`:''}${fiH()}`:''}${c.end?pr?btn('pr','再打一次')+btn('px','回賽季','big sec'):btn('next','看明星賽結果'):btn('go',h.btn)}</div>${c.end?'':pr?btn('px','回賽季','link'):skip(c.r>1?'不打了，看明星賽結果':'')}`}
function html(){if(pr)return brawlH();const q=Q();if(!q)return'';
  if(q.s===0){const top=`<span class="tag y">明星賽</span>`;if(!q.v9)return`<div class="box">${top}${vsH()}<p>上半季打完了，你當選${H.divN(0)}的總教練。今天有三個活動：全壘打大賽、明星對抗賽，最後是${NAME}。</p><p>成績和勝敗都不算進球季，每個活動都可以跳過。</p>
    <h3>球迷票選明星隊</h3><ul class="asr"><li>兩區的名單都由球迷投票，每個位置票數最高的人先發，後面的人坐板凳。</li><li>這一季個人成績越好、球隊戰績越好，票就越多。</li></ul>${btn('vote','開票')}</div>${btn('all','今年不參加明星賽','link')}`;
    return`<div class="box">${top}<h2>開票結果</h2><p>${mine(q)}</p>${q.v9.map((L,k)=>`<h3>${nm(k)}先發</h3>${L.map((x,j)=>`<div class="asv${x.i?'':' me'}">${cap(x.i)}<span>${H.PZ[P9[j]]}　${x.n}<small>${line(x.i,x.n)}</small></span><em>${x.v.toLocaleString('en-US')} 票</em></div>`).join('')}`).join('')}${btn('team','帶隊進場')}</div>${btn('all','今年不參加明星賽','link')}`}
  if(q.s===1&&q.rv){const r=q.rv.find(x=>x[1]<0);return`<div class="box">${step(1,'全壘打大賽')}<h2>換${r?.[0]||'對手'}打，你去看台</h2><p>你坐在看台上當球迷。他的全壘打飛過來，接到就不算全壘打，還多一次出局。</p>${[[q.bat,q.hr],...q.rv].map(([n,v])=>`<div class="asv${n===q.bat?' me':''}"><b>${v<0?'':'✓'}</b><span>${n}</span><em>${v<0?'還沒打':v+' 支'}</em></div>`).join('')}${btn('rival','去看台搶球')}</div>${btn('rauto','不接了，讓他們自己打完','link')}`}
  if(q.s===1)return`<div class="box">${step(1,'全壘打大賽')}<h2>${q.at?`${q.hr} 支全壘打，出局 ${outs(q)} / ${CFG.derby}`:'派一個人上場'}</h2><ul class="asr"><li>每個人有 ${CFG.derby} 次出局機會，沒打成全壘打就算一次出局，用完才換人。</li><li>你派一個人，從頭到尾都由他打。餵球阿伯會慢慢投。</li><li>剛好過牆的球，外野手可能跳起來沒收。飛進看台的球，球迷會搶，不過常常漏接。被接到也算出局。</li><li>換另外三個人打的時候，你到看台當球迷，把他們的全壘打接走。</li><li>${cash('derby')}</li></ul>${q.at?`<p>上場的是${q.bat}。</p>`:`<label>派誰<select id="asB">${q.us.slice(0,9).map(n=>`<option value="${n}"${n===q.bat?' selected':''}>${n}（${tag(0,n)}）</option>`).join('')}</select></label>`}${btn('derby',q.at?'繼續打':'走上打擊區')}</div>${skip()}`;
  if(q.s===3)return`${q.dr&&!q.G?`<div class="box"><h2>${q.dr[0][0]===q.bat?'你是全壘打大賽冠軍！':'全壘打大賽結束'}</h2>${q.dr.map(([n,v],i)=>`<div class="asv${n===q.bat?' me':''}"><b>${i+1}</b><span>${n}</span><em>${v} 支</em></div>`).join('')}${q.ct?`<p>你在看台上接走了 ${q.ct} 支。</p>`:''}</div>`:''}<div class="box">${step(2,'明星對抗賽')}${vsH(q.G?q.G.us+'：'+q.G.th:'對')}<p>${H.CFG.innings} 局，規則和平常一樣，打到第 ${H.CFG.extra} 局還同分就算平手。贏球有獎盃和${cash('game')}</p>${q.G?'':H.posSel()}${btn('game',q.G?'繼續比賽':'開打')}</div>${skip()}`;
  const r=q.res;if(q.s===4)return`${r?`<div class="box"><h2>${r.w?'明星對抗賽贏球！':r.t?'明星對抗賽平手':'明星對抗賽輸球'}</h2>${vsH(r.us+'：'+r.th,r.mvp?`<p style="text-align:center">這場最好的球員是${r.mvp}。</p>`:'')}</div>`:''}${brawlH()}`;
  if(q.s===6)return brawlH();
  const sum=q.win.reduce((a,x)=>a+x[1],0);return`<div class="box"><span class="tag y">明星賽結束</span>${sumH()}${fiH()}<h3>獎金 +${sum} 元</h3>${q.win.length?`<p>${q.win.map(x=>x[0]+' '+x[1]).join('、')}</p>`:''}<p>下半季從第 ${H.CFG.star+1} 場開始。</p>${btn('end','回到球季')}</div>`}
const mine=q=>{const L=q.v9[0].filter(x=>!x.i);return L.length?`你們隊有 ${L.length} 個人先發：${L.map(x=>x.n).join('、')}。`:'你們隊這次沒有人選上先發。'};
// 戰績頁也會顯示這一段
const sumH=()=>{const q=Q(),r=q.res,c=q.ch?.end;return`<table>${[['全壘打大賽',q.dr?q.dr[0][0]+'，'+q.dr[0][1]+' 支':'沒有參加'],['明星對抗賽',r?(r.w?'贏 ':r.t?'平手 ':'輸 ')+r.us+'：'+r.th:'沒有參加'],[NAME,c==='win'?'打架冠軍 '+q.ch.us[0]:c?'全部被驅逐，沒有冠軍':q.ch?'沒有打完':'沒有參加']].map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`};
const rank=()=>{const z=H.Z,q=z.star;return q?.end?`<h3>明星賽</h3>${q.end===2?'<p>這一季沒有參加。</p>':sumH()+fiH()}`:z.g<=H.CFG.star&&z.y?`<h3>明星賽</h3><p>第 ${H.CFG.star} 場打完後舉行，南區對北區。有全壘打大賽、對抗賽和${NAME}。</p>`:''};
function click(d){const k=d.as;if(!k)return false;const q=Q();
  if(k==='px'){pr=null;H.home('hub')}else if(k==='pr'){pr={};H.home('star')}
  else if(k==='in'){pr=null;if(!q||q.y!==H.Z.y)begin();else if(q.s===2)q.s=3;H.home('star')}
  else if(k==='all'){q.end=2;H.save();H.home('hub')}
  else if(k==='vote'){q.v9=[0,1].map(z=>P9.map(p=>cand(z,p)[0]));cheer(.8);home(1)}
  else if(k==='team'){q.us=full(0);q.th=full(1);q.bat=q.us.slice(0,8).sort((a,b)=>hr(b)-hr(a))[0];q.s=1;home(1)}
  else if(k==='skip'){q.G=null;q.s=q.s>3?7:q.s===1?3:q.s+1;home(1)}
  else if(k==='derby'){H.save();derby()}else if(k==='rival')rival();else if(k==='rauto')rival(1)
  else if(k==='game')game();else if(k==='open')open();else if(k==='go')fight();else if(k==='next'){q.s=7;home(1)}
  else if(k==='end'){q.end=1;for(const x of['pk','v9','us','th','vt','G','rv'])delete q[x];H.save();H.home('hub')}
  return true}
const hr=n=>H.Z.pl?.[tm(0,n)]?.[n]?.[1]||0;
function change(t){if(t.id==='asB'){Q().bat=t.value;H.save();return true}return false}
const css=document.createElement('style');css.textContent=`#sea .asr{margin:0;padding-left:1.2em;font-size:15px;line-height:1.5;text-align:left}
#sea .asv{display:grid;grid-template-columns:auto 1fr auto;gap:9px;align-items:center;font-weight:700;font-size:16px;border-top:2px solid #dfeaf0;padding:5px 4px;min-height:36px}#sea .asv.me{background:#fff0b8}#sea .asv em{font-style:normal;font-variant-numeric:tabular-nums}#sea .asv small{display:block;font-size:13px}

.asl{display:grid;gap:6px}.asl .ln{display:grid;grid-template-columns:1fr auto;gap:9px;align-items:start;font-weight:900;border-top:2px solid #dfeaf0;padding:6px 0}.asl .ln small{display:block;font-weight:500;font-size:14px;line-height:1.45}.asl .ln em{font-style:normal;font-size:14px}.asl ul{margin:0;padding-left:1.2em;font-size:15px;line-height:1.5}#sea .big:disabled{opacity:.5}`;document.head.append(css);
return{CFG,who,due,html,click,change,over,rank,home,get prac(){return!!pr},stop(){}}};
