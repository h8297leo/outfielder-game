/* 生涯的棒球三圍：打擊是力量、球棒控制、動態視力；投球是力量、控球、轉速控制。力量投打共用，所以總共五項。
   career.js 呼叫 makeSkill(K)。管三件事：玩家怎麼成長、其他球員的三圍、三圍怎麼影響自動計算的打席。
   畫面上絕對不顯示這些數值。
   作者定的：玩家起始平均 30，其他球員高中每年平均 55、職棒每年平均 75，不會跟著玩家的年級變強；玩家看自己的表現起伏，不會被拉向 80；
   有人可能全 100，也有人可能畢業就先發，但不能大家都加滿。
   存在存檔的 gr：{y 哪一年, b 年初的能力, r 今年累積的表現分, e 今年事件加的} */
window.makeSkill=function(K){
const{X,add}=K,{cl}=X,KS=['pow','bat','eye','arm','ctl','spin'],HIT=['pow','bat','eye'],PIT=['arm','ctl','spin'],R=Math.random;

/* ==================== 可以調整的數值 ==================== */
const CFG={
  start:{avg:30,own:44,oth:23,pit:14,km:[138,146],top:[70,12]}, // top 是練到超過多少以後球速再往上加、練滿多加幾公里（平常最快約 166，火氣全滿再快 6%，約 176，作者說 178 是生氣才有的）； 三圍起始平均、開局選到的那項、同一組的另外兩項、選投手的人投球三項各多多少、同階段平均投手的直球球速（高中、職棒，每年都一樣）
  // 投手和野手的差別，免得太容易二刀流：投手的 bat、eye 起始少多少；投手的打擊、野手去投球那場的投打成長剩幾倍（除以二是作者定的）；野手投球時力量打折多少。投得越多打折越少，hillN 個出局數剩 37%，越後面越慢，理論上限和投手一樣，只是效率輸投手（作者定的）
  role:{hit:8,gain:.5,onHill:20,hillN:900,pro:.5}, // pro 是進職棒後，野手練投球、投手練打擊的成長再剩幾倍（作者定的），高中不變
  brk:[55,90,.6,1.5], // 自己投的變化球彎多少：轉速控制多少時是 1 倍、每差幾分多 1 倍、最小、最大。只是看起來的幅度，難不難打另外算
  // 每做一件事的表現分；ab 是出局的打數、in 是投一局、out 是打成滾地球或飛球出局；all 和 ph 是抓到一個出局、被打一支安打，投球三項都算
  w:{hr:2,rbi:.3,h:1.35,ab:-.25,bb:3,k:-.6,dg:1.2,pk:.25,in:.38,pbb:-.7,out:.12,all:.09,ph:-.22},
  // 投手：投什麼就練什麼。mix 是投三項的倍率 [最低, 隨比例加多少]，acc 是按得準不準 [最低, 加多少]；pri 和 qn 是還沒自己投過時先算幾球
  // first 是第一次選球種的起始差別 [強的那項, 其他兩項]；learn 是總共抓到幾個出局數可以學一種新球，max 最多會幾種
  pit:{mix:[.35,1.3],acc:[.2,1.4],pri:20,qn:10,q0:.57,first:[14,-7],learn:[60,180,360,600,900],pick:3,max:6},
  hs:{top:[.93,.71],gain:1,one:20,sum:55,at:65},       // 高中：top 是野手、投手最後再乘幾倍，讓頂尖的人畢業時大約 70（作者定的）；倍率、單項一年最多、五項合計最多。(100 − 能力) ÷ at，越高越難長
  pro:{gain:1.9,one:13,need:{pow:6,arm:6,bat:7,eye:7.5,ctl:6,spin:6},fade:.12,base:20}, // 職棒：表現分要超過 need 才會長；(能力 − base) × fade 是越強越難長的阻力，有上場最多抵掉進步，整季沒打才會真的退這麼多
  elite:{pow:45,arm:38,bat:36,eye:49,ctl:27,spin:29,up:4,from:70,age:34},        // 神級球季：表現分到多少那項不退步，能力 from 以上再多加 up，到幾歲為止
  ready:[60,12],                            // 畢業時三圍平均超過多少，職棒第一季就有機會直接先發（作者定的），再高多少一定先發。做人好不好只幫忙加減一點，見 pro.js 的 nature()
  rv:{hs:24,pro:12,min:70},                  // 宿敵：高中比大家的平均多多少；職棒比同年齡多多少，老了也不會低於多少
  // 打擊圈：r 是最小和最大的半徑（公尺；最小是畫面上球的 2 倍，最大直徑 45 公分），球棒控制減掉對手平均，差 low 以下最小，每多 step 大一級，共 n 級到最大（級距和最小最大是作者定的，low 未確認）
  // 揮棒時機：早或晚幾秒內都打得到。只看球棒控制和對手平均的差距，分 3 級：低超過 gap 分、差距在 gap 分以內、高超過 gap 分（作者定的）
  swing:{gap:10,w:[.115,.13,.15]},
  ring:{r:[.125,.225],low:-40,step:5,n:10,y1:5}, // y1 是高一的紅利：和對手的差距少算幾分（作者定的，一級）
  npc:{hs:55,bench:8,var:18,pro:75,pvar:16} // 其他球員：高中的平均（三年都一樣，作者定的）、板凳少多少、個人差異；職棒所有年齡的平均、個人差異
};
const Z=()=>K.Z,HS=()=>['hs','iv','draft','try','signed'].includes(Z().stage),avg=(a,L)=>L.reduce((s,k)=>s+a[k],0)/L.length;

/* ==================== 玩家 ==================== */
// 開局：選到三圍其中一項的人那項比較高，同一組的另外兩項比較低，兩組平均都是 30
function init(tr,pos){const S=CFG.start,o={};for(const k of KS)o[k]=S.avg;for(const G of[HIT,['pow','ctl','spin']])if(G.includes(tr))for(const k of G)o[k]=k===tr?S.own:S.oth;if(tr==='bat'||tr==='eye')o.ctl=o.spin=(S.avg*3-o.pow)/2;if(tr==='ctl'||tr==='spin')o.bat=o.eye=(S.avg*3-o.pow)/2;o.arm=o.pow;if(pos==='P'){for(const k of PIT)o[k]+=S.pit;for(const k of['bat','eye'])o[k]=Math.max(5,o[k]-CFG.role.hit)}return o}
// 力量分成打擊的 pow 和投球的 arm。野手的兩邊一起長（作者定的），投手的分開，練投球不會變得更會長打
const offK=k=>HS()||(isP()?!['bat','eye','pow'].includes(k):!['ctl','spin'].includes(k))?1:CFG.role.pro; // 職棒兼做的那一邊
const isP=()=>Z().me.pos==='P',hitP=()=>Z().ab.pow,pitP=()=>Math.max(0,Z().ab.arm-(isP()?0:CFG.role.onHill*Math.exp(-(Z().px??Z().pz??0)/CFG.role.hillN)));
// 舊存檔沒有控球和轉速，從起始平均開始；已經練到的都保留
function gr(){const z=Z(),y=HS()?'h'+z.y:'p'+z.py,a=z.ab;
  // 舊存檔的力量投打共用：球速照舊，投手原本多算在打擊上的拿掉
  if(!(a.arm>=0)){const p=a.pow>=0?a.pow:CFG.start.avg,cut=isP()?CFG.start.pit:0;a.arm=p;a.pow=Math.max(5,p-cut);if(z.gr){z.gr.b.arm=z.gr.b.pow;z.gr.b.pow=Math.max(5,z.gr.b.pow-cut);z.gr.r.arm=isP()?z.gr.r.pow:0;z.gr.r.pow=isP()?0:z.gr.r.pow;z.gr.e.arm=0}}
  for(const k of KS)if(!(a[k]>=0))a[k]=CFG.start.avg;if(z.gr?.y!==y){const old=!z.gr&&!HS()&&z.sx?.[z.T.findIndex(t=>t.f===z.club)]?.[z.me.n];z.gr={y,b:{},r:{},e:{}};/* 投球習慣每年只留一半，換打法才會有感 */if(z.pm)for(const k in z.pm)z.pm[k]/=2;for(const k of KS){z.gr.b[k]=a[k];z.gr.r[k]=0;z.gr.e[k]=HS()?0:z.ce?.[k]||0}z.ce=null
  // 職棒打到一半的舊存檔：這一季已經打完的成績也算進來
  if(old)play({...old,po:old.o})}return z.gr}
// 自己投的球：直球類、變化球類各幾球，按得多準。ks 球種、qs 每一球 0 到 1
function thrown(ks,qs){const p=Z().pm||={f:0,b:0,q:0,n:0};ks.forEach((k,i)=>{p[X.DL.isF(k)?'f':'b']++;p.q+=qs[i]||0;p.n++})}
// 投球三項的成長倍率。自動投的球照會的球種和自己投的習慣算
function mix(){const z=Z(),P=CFG.pit,p=z.pm||{f:0,b:0,q:0,n:0},r=z.rep;if(!r?.length)return{arm:1,ctl:1,spin:1};const s=(r.filter(X.DL.isF).length/r.length*P.pri+p.f)/(P.pri+p.f+p.b),a=(P.q0*P.qn+p.q)/(P.qn+p.n);return{arm:P.mix[0]+P.mix[1]*s,spin:P.mix[0]+P.mix[1]*(1-s),ctl:P.acc[0]+P.acc[1]*a}}
// 第一次選好球種。全部直球類球速最快，全部變化球類最會轉彎，混著選就比較平均。以前已經投過的人只記球種
function rep(L){const z=Z();gr();z.rep=L;if(z.pz||(z.st?.po||0)+(z.tot?.po||0)>0)return;const[u,d]=CFG.pit.first,s=L.filter(X.DL.isF).length/L.length*2-1,m=Math.abs(s),w=s>0?'arm':'spin',v={arm:d*m,ctl:d*m,spin:d*m};if(!s)return;v[w]=u*m;for(const k of PIT){z.ab[k]=cl(z.ab[k]+v[k],5,100);z.gr.b[k]=cl(z.gr.b[k]+v[k],5,100)}}
// 投得夠久就可以學新的球種
const learn=()=>{const z=Z();return!!z.rep&&z.rep.length<CFG.pit.max&&(z.pz||0)>=(CFG.pit.learn[z.ln||0]??1e9)};
// 一場的成績換成表現分。t 的代號和 career.js 的 st0() 一樣
function raw(t){const w=CFG.w,v=k=>t[k]||0,M=mix(),D=v('po')*w.all+v('ph')*w.ph,hill=v('po')||v('ph')||v('pbb')||v('phb'),hq=isP()||hill?CFG.role.gain:1,pq=isP()?1:CFG.role.gain,H=x=>x>0?x*hq:x,f=(k,x)=>(x+=D)>0?x*M[k]*pq:x;
  const ph=(v('hr')*w.hr+v('rbi')*w.rbi)*hq,pp=f('arm',v('pk')*w.pk);
  const P=isP();return{pow:P?ph:ph+pp*(HS()?1:CFG.role.pro),arm:P?pp:ph+pp,bat:H(v('h')*w.h+(v('ab')-v('h'))*w.ab),eye:H(v('bb')*w.bb+v('k')*w.k+v('dg')*w.dg),ctl:f('ctl',v('po')/3*w.in+v('pbb')*w.pbb),spin:f('spin',(v('po')-v('pk'))*w.out)}}
// 高中每場打完就更新；職棒先記著，季末 season() 再一次算
function play(t,q=1){const g=gr(),r=raw(t);/* px 是野手練球速算的出局數，職棒只算一半；pz 是學新球種用的總數 */if(!isP())Z().px=(Z().px??Z().pz??0)+(t.po||0)*(HS()?1:CFG.role.pro);Z().pz=(Z().pz||0)+(t.po||0);for(const k of KS)g.r[k]+=r[k]*q;if(HS())apply()}
function apply(){const z=Z(),g=gr(),C=CFG.hs,d={};let s=0;for(const k of KS)s+=(k==='arm'&&!isP()?0:1)*(d[k]=Math.min(C.one,Math.max(0,g.r[k])*C.gain*(100-g.b[k])/C.at+g.e[k]));if(!isP())d.arm=d.pow;const f=Math.min(1,C.sum/(s||1));for(const k of KS)z.ab[k]=cl(g.b[k]+d[k]*f*C.top[isP()&&PIT.includes(k)?1:0],0,100)}
// 突發事件和板凳選擇題：三圍加 1，算進今年的上限
function bump(k){if(!KS.includes(k))return 0;const z=Z(),g=gr();for(const q of k==='pow'&&!isP()?['pow','arm']:[k]){g.e[q]++;if(!HS())z.ab[q]=Math.min(100,z.ab[q]+1)}if(HS())apply();return 1}
// 一季表現分 r、能力 x、兼做的成長剩幾倍 o、事件加過 e：這一季會長多少（還沒算阻力）
const rise=(k,x,r,o=1,e=0)=>Math.min(Math.max(0,CFG.pro.one-e),Math.max(0,r-CFG.pro.need[k])*CFG.pro.gain*(100-x)/CFG.hs.at)*o,drag=x=>Math.max(0,x-CFG.pro.base)*CFG.pro.fade;
// 職棒一季結束：成績夠好才會進步，有上場就不會退步，一整季沒打才退（作者定的）。投和打分開看有沒有上場。old 是年紀大的退步，L 是這一季的成績。
// 阻力只會抵掉進步，所以普通成績還是只練到普通，不會大家都加滿。兼做的那一邊成長已經減半，有上場就不算阻力
function season(old,L={}){repair();const bat=L.pa||L.ab||L.bb||L.hb,pit=L.o||L.pg||L.ph||L.pbb,z=Z(),g=gr(),E=CFG.elite,top=[],w0=z.ab.pow,m0=z.ab.arm;for(const k of KS){const x=z.ab[k],r=g.r[k],o=offK(k),hi=z.age<=E.age&&r>=E[k],up=rise(k,x,r,o,g.e[k]),did=PIT.includes(k)?pit:bat;
    z.ab[k]=cl(x+(hi||did&&o<1?up:did?Math.max(0,up-drag(x)):up-drag(x))+(hi&&x>=E.from?E.up*o:0)-old,6,100);if(hi)top.push(k)}if(!isP())z.ab.arm=cl(m0+z.ab.pow-w0,6,100);return top}
// 舊存檔只補一次（存檔的 nf）：以前有上場的球季也會退步。剛進職棒的能力沒有紀錄，所以找一個最像的起點（大約 60），用每季的成績照舊規則算到現在要對得上，
// 再從同一個起點照現在的規則算一次，差多少就補多少。只補本行的三項，兼做的那一邊分不出哪幾季退過。事件和投球習慣沒有紀錄，所以是估的。回傳有沒有補
function repair(){const z=Z();if(z.nf||z.stage!=='pro')return 0;z.nf=1;const P=(z.pp||[]).filter(p=>p.L);if(!P.length)return 0;const g=gr(),E=CFG.elite,pi=isP();let any=0;
  for(const k of pi?PIT:HIT){const Y=P.map(({L,age})=>{let r=raw(pi?{po:L.o,pk:L.pk,pbb:L.pbb,ph:L.ph}:{hr:L.hr,rbi:L.rbi,h:L.h,ab:L.ab,bb:L.bb,k:L.k})[k];if(!pi&&r>0)r*=1-(1-CFG.role.gain)*Math.min(1,(L.pg||0)/10)*.8;/* 野手有上去投的場打擊只算一半，自己打的大約 10 場佔八成 */
      return{r,hi:age<=E.age&&r>=E[k],did:pi?L.o||L.pg||L.ph||L.pbb:L.pa||L.ab||L.bb||L.hb,o:Math.max(0,age-32)*.55*(.6+(z.wear||0)/80)}}),
      run=(x,n)=>{for(const{r,hi,did,o}of Y){const u=rise(k,x,r);x=cl(x+(hi?u:n&&did?Math.max(0,u-drag(x)):u-drag(x))+(hi&&x>=E.from?E.up:0)-o,6,100)}return x};
    let b=60,m=1e9;for(let x=30;x<=85;x++){const q=(run(x)-z.ab[k])**2+.02*(x-60)**2;if(q<m){m=q;b=x}}
    const d=run(b,1)-run(b);if(d<.5)continue;any=1;for(const q of k==='pow'?['pow','arm']:[k]){z.ab[q]=Math.min(100,z.ab[q]+d);g.b[q]=Math.min(100,g.b[q]+d)}}
  return any}
const best=()=>{gr();return Math.max(avg(Z().ab,HIT),avg(Z().ab,PIT))},ready=(b=0)=>{const x=best(),[a,w]=CFG.ready;return x>a?cl((x+b-a)/w,0,1):0};

/* ==================== 其他球員 ==================== */
// 現在這個階段大家的平均
const lv=()=>HS()?CFG.npc.hs:CFG.npc.pro;
const ring=(b,L=lv())=>{const C=CFG.ring,k=cl(Math.floor((b-L-C.low)/C.step+1e-9),0,C.n);return C.r[0]+(C.r[1]-C.r[0])*k/C.n},swingW=(b,L=lv())=>{const C=CFG.swing,d=b-L;return C.w[d<-C.gap?0:d>C.gap?2:1]};
const curve=a=>a<27?60+(a-19)*2.5:a<=32?80:80-(a-32)*2;
const h=(...a)=>K.hash(Z().id+a.map(NAMES.base).join('/'));
// 職棒用原本就有的天分（p 長打、c 巧打），強打者在排行榜和場上是同一批人。每過一季大一歲，太老就當成換了新人
const flat=()=>Object.fromEntries(KS.map(k=>[k,lv()]));
function npc(n){if(!n)return flat();if(n===Z().me.n){gr();return Z().ab}const N=CFG.npc,o={};if(n===K.ST?.rn){const V=CFG.rv,m=HS()?lv()+V.hs:Math.max(V.min,curve(Z().age||20)+V.pro);for(const k of KS)o[k]=cl(m+(h(n,k)-.5)*8+(k==='pow'?4:0),5,99);o.arm=o.pow;return o}if(HS()){const m=lv()-(K.mates0().find(m=>m.n===n)?.p==='B'?N.bench:0);for(const k of KS)o[k]=cl(m+(h(n,k)-.5)*2*N.var,5,99);o.arm=o.pow;return o}
  const m=curve(20+(h(n,'age')*17+(Z().py||1)|0)%17);for(const k of KS)o[k]=cl(m+(h('v',n,{pow:'p',bat:'c'}[k]||k)-.5)*2*N.pvar,5,99);o.arm=o.pow;return o}

/* ==================== 自動計算的打席 ==================== */
// b 打者、p 投手的名字，adj 是球隊強弱讓出局變多多少。大家都是平均值的時候，和以前的固定機率一樣
function duel(b,p,adj=0){const me=Z().me.n,B=npc(b),P=p===me?{...npc(p),arm:pitP()}:npc(p),L=lv(),bb=cl(.09+(B.eye-L)*.0008-(P.ctl-L)*.001,.02,.2),hit=cl(.23+(b===K.ST?.rn?K.ST.CFG.duel:0)-adj+(B.bat-L)*.0014-(P.spin-L)*.0016,.08,.42),out=1-bb-hit,q=R();
  if(q<bb)return'bb';if(q<bb+hit){const u=R(),hr=cl(.087+(B.pow-L)*.002,.01,.35);return u<hr?'hr':u<hr+.217?'d2':u<hr+.217+(b?K.d3(b):0)?'d3':'h'}return R()<cl(.2+(P.arm-L)*.003,.05,.45)/out?'k':'out'}
// 高中你沒有自己打的打席：能力一半、今年的手感一半
function odds(s){const a=Z().ab;gr();return{h:cl((.17+a.bat*.0022+((s.h||0)+3)/((s.ab||0)+12))/2,.1,.45),hr:cl((.05+hitP()*.0028+((s.hr||0)+1.5)/((s.h||0)+8))/2,.02,.5),bb:.06+a.eye*.0009,k:cl(.3-a.eye*.0016,.05,.4)}}
// 你自己投 n 局的紀錄，只算人次不算失分
function innings(n){const L={po:0,pk:0,pbb:0,ph:0};for(let i=0;i<n*3;){const r=duel('',Z().me.n);if(r==='bb')L.pbb++;else if(r==='k'||r==='out'){i++;L.po++;if(r==='k')L.pk++}else L.ph++}return L}
// 場上輪到你打或守的時候，對手也看三圍：投手的球速和準度、打者難不難纏
const arm=n=>{const P=npc(n),L=lv();return{v:1+(P.arm-L)*.0015,c:(P.ctl-L)*.0015}},bat=n=>(npc(n).bat-lv())*.001;
// 自己選球路時的本事：0 是同階段的平均，大約 -1 到 1；km 是同階段平均的直球球速，v 是你的倍率
const mound=()=>{gr();const a=Z().ab,L=lv(),f=k=>cl((a[k]-L)/42,-1,1),p=cl((pitP()-L)/42,-1,1),km=CFG.start.km[HS()?0:1],[t0,t1]=CFG.start.top;return{rep:Z().rep,p,c:f('ctl'),s:f('spin'),brk:cl(1+(a.spin-CFG.brk[0])/CFG.brk[1],CFG.brk[2],CFG.brk[3]),km,v:1+.09*p+Math.max(0,pitP()-t0)/(100-t0)*t1/km}};
// 職棒打到一半，照目前的速度，季末每一項會比門檻多多少
const trend=()=>{const g=gr(),n=Math.max(1,Z().g);return Object.fromEntries(KS.map(k=>[k,g.r[k]*30/n-CFG.pro.need[k]]))};
return{CFG,ring,swingW,trend,mound,thrown,rep,learn,mix,KS,init,gr,play,bump,season,repair,best,ready,npc,lv,duel,odds,innings,arm,bat,hitP,pitP};
};
