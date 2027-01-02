/* 高中的三大盃賽。career.js 呼叫 makeCup(K)。
   一年三個盃，每盃 5 輪，共 15 場。贏了往前進，輸了改打排名賽，所以每盃一定打滿 5 場。
   一年自己打 8 場：每盃的第四、第五輪一定自己打，剩下的留給開幕戰和八強，其他場用隱藏能力值算成績。
   存在存檔的 cp：{y 年級, c 第幾盃, r 第幾輪, pl 目前最好的名次, sz 還在爭幾個名次, op 五個對手, me 今年自己打幾場, log 這一盃的比分, res 今年打完的盃, show 頒獎畫面} */
window.makeCup=function(K){
const{X,V,HD,fc,add,news,shuf}=K,{pick,cl,rnd,cheer}=X;
const CFG={rounds:5,own:8,teams:32,rest:2, // rest：一個盃打完到下一個盃之前，可以練拳或打野團幾次
  grow:1,                                  // 自動打的場，成長算幾倍（和自己打一樣）
  win:{base:.5,ab:.4,y:.02,r:.03,min:.4,max:.8}}; // 自動場的勝率：起始、能力、年級、每多一輪減多少
// t 是介紹，w 冠軍、s 二到四名、l 其他名次時說的話
const CUP=[
 {n:'高中棒球聯賽',s:'聯賽',c:'#e8a21c',t:'全國最多人看的高中比賽，看台上一半是人家的阿嬤',w:'獎盃太大，坐公車要買兩張票。',m:'獎牌掛在脖子上，洗澡也不拿下來。',l:'全隊搭最後一班車回家，睡過頭坐到下一個縣市。'},
 {n:'神山盃',s:'神山盃',c:'#2f8f6b',t:'球場在山上，全壘打常常飛進雲裡找不到',w:'你們把獎盃裝滿豆花，全隊輪流喝。',m:'差一點就登頂，教練說下次記得帶登山杖。',l:'下山的時候腿比比賽還痠。'},
 {n:'粉紅豹旗',s:'粉紅豹旗',c:'#e86a9c',t:'冠軍可以拿到一面粉紅色的大旗子',w:'旗子很漂亮，{m}直接拿去當棉被。',m:'沒有旗子，不過吉祥物讓你們抱了一下。',l:'你們只帶回一個粉紅色的橡皮擦。'}];
const Z=()=>K.Z,GAMES=CUP.length*CFG.rounds,P=()=>Z().cp;
const draw=()=>shuf(K.SC.map((_,i)=>i).filter(i=>i!==Z().sc)).slice(0,CFG.rounds);
const fresh=(c,me,res)=>({y:Z().y,c,r:0,pl:1,sz:CFG.teams,op:K.ST.cup(draw(),c),me,log:[],res,show:null});
// 新學年抽籤；舊存檔打到一半的學年，從下一個盃開始接
function ready(){const z=Z();if(z.stage==='hs'&&!z.G&&z.wk&&P()?.r>0){/* 舊存檔：盃賽打到一半不再跳出練拳和野團 */z.wk=0;K.save()}if(z.stage!=='hs'||z.G||P()?.y===z.y)return;const c=Math.min(CUP.length-1,Math.ceil(z.g/CFG.rounds));if(z.g){z.g=c*CFG.rounds;news('學校改成打三大盃賽，接下來是'+CUP[c].n)}z.cp=fresh(c,c*3,[]);K.save()}
const end=()=>P().c>=CUP.length,up=()=>P().pl===1;
const RN=['第一輪','第二輪','八強賽','準決賽','決賽'];
const rname=(r=P().r,pl=P().pl,sz=P().sz)=>pl===1?RN[r]:pl===3&&sz===2?'季軍戰':sz===2?`第 ${pl} 名爭奪戰`:`第 ${pl} 到 ${pl+sz-1} 名排名賽`;
// 這一場要不要自己打
function mine(){const p=P(),r=p.r,late=CUP.length-1-p.c;if(r>=3)return true;const spare=CFG.own-p.me-(late+1)*2,left=3-r+late*3;return spare>0&&(left<=spare||r===0&&p.c===0||r===2&&up())}
const opp=()=>P().op[P().r];
// 一場打完：贏了名次不變，輸了掉到後半段
function done(us,th,w,me){const p=P();p.log.push({r:rname(),o:opp(),us,th,w:w?1:0,me:me?1:0});if(me)p.me++;p.sz/=2;if(!w)p.pl+=p.sz;p.r++;if(p.r<CFG.rounds)return'';
  const z=Z(),C=CUP[p.c],beat=p.log.filter(g=>g.w&&RN.includes(g.r)).map(g=>g.o),last=p.log.at(-1),ch=p.pl===1?z.sc:p.pl===2?last.o:pick(K.SC.map((_,i)=>i).filter(i=>i!==z.sc&&!beat.includes(i)));
  const R={c:p.c,pl:p.pl,ch,log:p.log};if(p.pl===1){z.tro.push({n:C.n+'冠軍',y:z.y});K.trust(8);for(const m of z.mates)m.f=Math.min(6,m.f+.5)}else if(p.pl===2)z.tro.push({n:C.n+'亞軍',y:z.y});news(p.pl===1?`你們拿下${C.n}冠軍！`:p.pl===2?`你們拿下${C.n}亞軍，領到一面銀牌`:`${C.n}打完，你們是第 ${p.pl} 名`);
  const res=[...p.res,{c:R.c,pl:R.pl,ch}],n=p.c+1;z.cp=n<CUP.length?fresh(n,p.me,res):{...p,c:n,r:0,log:[],res};z.cp.show={...R,x:pick(z.mates).n};z.wk=CFG.rest;return 1}

/* ==================== 不是自己打的場 ==================== */
const T=(n,p)=>{let k=0;while(n-->0)if(Math.random()<p)k++;return k};
function sim(){const z=Z(),a=z.ab,s=z.st,o=opp(),p=P(),me=z.me.n,up0=K.starts(),nb=K.noBat(),L={g:1,pa:nb?0:up0?pick([2,3,3,3]):1},c=(k,n=1)=>L[k]=(L[k]||0)+n,ev=[];
  const O=K.SK.odds(s);for(let i=0;i<L.pa;i++){if(Math.random()<O.bb){c('bb');continue}c('ab');if(Math.random()<O.h){c('h');if(Math.random()<O.hr){c('hr');c('rbi',pick([1,1,2]))}else{const q=Math.random();if(q<.22)c('d2');else if(q<.22+K.d3(me))c('d3');if(Math.random()<.35)c('rbi')}}else if(Math.random()<O.k)c('k')}
  if((L.h||0)-(L.hr||0)+(L.bb||0)&&Math.random()<.08+a.spd*.005)c(Math.random()<.6+a.spd*.003?'sb':'sx');
  if(Math.random()<.02+Math.min(.22,(s.bw+s.bl)/Math.max(1,s.g)*.3)){const f=(K.fightN('s')+K.fightN('d')+K.fightN('m'))/300,ok=Math.random()<cl(.35+f*.6,.3,.9);c(ok?'bw':'bl');if(!ok)z.fx.eye=2;ev.push(ok?'打贏一場架':'打架打輸了')}
  const ab=(a.pow+a.bat+a.spd+a.eye+a.dive+a.cap)/600,W=CFG.win,w=Math.random()<cl(W.base+ab*W.ab+z.y*W.y-(up()?p.r:0)*W.r+((L.h||0)-1)*.04,W.min,W.max),rb=L.rbi||0;
  let lo=pick([0,1,1,2,2,3,4]),hi=lo+pick([1,1,1,2,2,3,5]),us=Math.max(w?hi:lo,rb),th=w?Math.min(lo,us-1):Math.max(hi,us+1);if(w&&us<1){us=1;th=0}
  c(w?'w':'l');
  // 聯盟個人成績：自己、隊友、對手和其他學校
  const M=z.mates.filter(m=>m.p!=='P'&&m.p!=='B').map(m=>m.n),i=K.mi();K.plus(i,me,L.h||0,L.hr||0,rb,L.bw?3:L.bl?-1:0,0,0,0,0,0,0,0,L.sb||0);for(let k=0;k<(L.ab||0);k++)K.bats(i,me,k<(L.h||0)?1:0);
  for(let k=us-rb;k-->0;){const n=pick(M),h=Math.random()<.17?1:0;K.plus(i,n,1,h,1);K.bats(i,n,1)}for(let k=0;k<12;k++)K.bats(i,pick(M),0);
  const jb=z.me.pos==='P'&&z.job&&!z.bn,own=!jb&&up0&&z.me.pos==='P'&&Math.random()<.4,d=us-th,rv=jb&&Math.random()<(Math.abs(d)<4?.75:.3)?pick([3,4,5,6]):0,ps=z.mates.filter(m=>m.p==='P');if(rv){/* 選後援：投最後一兩局 */const q=K.SK.innings(rv/3),pr=Math.min(th,T(q.ph+q.pbb,.3)),sv=w&&d<4&&Math.random()<.75?1:0,pw=w&&!sv&&Math.random()<.25?1:0;Object.assign(L,q,{pg:1,bf:q.po+q.ph+q.pbb,phr:Math.min(T(q.ph,.09),pr),pr,eo:q.po,pw,sv,pl:!w&&pr&&Math.random()<.4?1:0});K.arm1(i,ps[z.g%ps.length].n,K.CFG.innings*3-rv,th-pr,w&&!pw?1:0,0);K.plus(i,me,0,0,0,0,0,0,rv/3,pr,0,0,0,0,pw,q.pk,sv)}else if(!own)K.arm1(i,ps[z.g%ps.length].n,K.CFG.innings*3,th,w?1:0,0);K.credit(o,th,us);K.league(o);if(own){const q=K.SK.innings(K.CFG.innings);q.ph=Math.max(q.ph,th-q.pbb);Object.assign(L,q,{pg:1,gs:1,cg:1,sho:th?0:1,bf:q.po+q.ph+q.pbb,phr:Math.min(T(q.ph,.09),th),pr:th,eo:q.po,[w?'pw':'pl']:1});K.plus(i,me,0,0,0,0,0,0,K.CFG.innings,th,0,0,0,0,w?1:0,L.pk,0)}
  z.g++;for(const k in K.st0()){add(z.st,k,L[k]||0);add(z.tot,k,L[k]||0)}K.grow({...L,won:w?1:0},CFG.grow);K.trust(w?2:0);K.day();
  const q={n:z.g,cn:CUP[p.c].s,r:rname(),o,us,th,w:w?1:0,txt:`${nb?'專心投球':(L.ab||0)+' 打數 '+(L.h||0)+' 安打'}${L.hr?'，'+L.hr+' 支全壘打':''}${rb?'，'+rb+' 分打點':''}${L.sb?'，盜壘成功':''}${own?'，先發投 '+K.CFG.innings+' 局、'+L.pk+' 次三振、丟 '+th+' 分':''}${rv?'，後援抓到 '+rv+' 個出局、丟 '+L.pr+' 分'+(L.sv?'，救援成功':''):''}${ev.length?'，'+ev.join('，'):''}`};q.end=done(us,th,w,0);return q}
// 一直打到輪到自己的那一場，或是這一盃結束
function skip(){const z=Z(),L=[];do L.push(sim());while(!L.at(-1).end&&!end()&&!mine());K.nicks();K.mods();K.R={L};K.ST.skipped();K.save()}

/* ==================== 畫面 ==================== */
const road=(L,r,open)=>`<div class="rd5">${Array.from({length:CFG.rounds},(_,i)=>{const g=L[i];return`<span class="${g?g.w?'w':'x':open&&i===r?'on':''}"><b>${g?g.w?'贏':'輸':i+1}</b>${g?g.us+'：'+g.th:open&&i===r?'下一場':''}</span>`}).join('')}</div>`;
const card=()=>{const p=P(),C=CUP[p.c];return`<div class="cupb" style="--cc:${C.c}"><b>🏆 ${C.n}</b><span>${rname()}</span></div>${road(p.log,p.r,1)}`};
const place=n=>n===1?'冠軍':n===2?'亞軍':n===3?'季軍':'第 '+n+' 名';
const wins=()=>(P()?.res||[]).filter(r=>r.pl<3).map(r=>CUP[r.c].n+place(r.pl));
const results=()=>P()?.res.length?`<h3>今年的盃賽</h3><div class="nw">${P().res.map(r=>`<span>${r.pl===1?'🏆 ':r.pl===2?'🥈 ':''}${CUP[r.c].n}：${place(r.pl)}${r.pl===1?'':'，冠軍是'+K.SC[r.ch].n}</span>`).join('')}</div>`:'';
V.cup=()=>{const s=P()?.show;if(!s)return V[K.view='hub']();const C=CUP[s.c],w=s.pl===1;return`<h2>${C.n}${w?'冠軍！':'結束'}</h2><div class="box"><div class="cupb" style="--cc:${C.c}"><b>${w?'🏆 ':s.pl===2?'🥈 ':''}${place(s.pl)}</b><span>${K.SC[Z().sc].n}</span></div>${s.pl<3?`<div class="cpa">${K.art((w?['cup1','cup2','flag']:['med1','med2','med3'])[s.c])}</div>`:''}<div class="me">${fc('fs',w?'happy':s.pl<5?'smirk':'sorry',184)}<p class="q">${(w?C.w:s.pl<5?C.m:C.l).replace('{m}',s.x)}</p></div>${road(s.log,-1)}<div class="nw">${s.log.map(g=>`<span>${g.r}　對${K.SC[g.o].s}，${g.us} 比 ${g.th} ${g.w?'贏':'輸'}</span>`).join('')}${w?'':`<span>冠軍是${K.SC[s.ch].n}</span>`}</div></div><button class="big" data-cupok>${w?'收下獎盃':'回學校'}</button>${s.pl<3&&X.party?`<button class="link" data-gala>再看一次${w?'慶祝':'頒獎'}</button>`:''}`};
V.crep=()=>{const L=K.R?.L||[];return`<h2>校刊快報</h2><div class="box">${L.map(x=>`<div class="rp ${x.w?'w':''}"><b>${x.us}：${x.th}</b><em style="font-style:normal">${x.cn}${x.r}　對${K.SC[x.o].s}，${x.w?'贏':'輸'}</em><span>你 ${x.txt}。</span></div>`).join('')}</div><button class="big" data-hub>回學校</button>`};
function click(d,has){if(has('cupok')){P().show=null;K.save();K.go('hub')}else if(has('cskip')){skip();K.go('crep')}else return;return 1}
// 以前的亞軍沒有留紀錄，只有最近一學年的名次還在，補發獎牌
{const z=Z(),p=z?.cp;if(p?.res&&z.tro){let k=0;for(const r of p.res){const n=CUP[r.c].n+'亞軍';if(r.pl===2&&!z.tro.some(t=>t.n===n&&t.y===p.y&&!t.p)){z.tro.push({n,y:p.y});k=1}}if(k)K.save()}}
return{CFG,CUP,GAMES,ready,mine,opp,end,up,rname,done,sim,skip,card,results,wins,click,place,get show(){return P()?.show}};
};
