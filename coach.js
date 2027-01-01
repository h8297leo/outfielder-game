/* 新手教學：第一次進每個積分模式時邊玩邊教。畫面停住，手指指著要按的地方，做對了時間才繼續走。
   index.html 建好場景後呼叫 makeCoach(共用工具)。要改教學內容，改下面的 LES 就好。 */
window.makeCoach=function(X){
const{$,opt,store,hyp,wrap,cl,DG,DL,DT}=X,w=()=>X.world();
const pc=()=>matchMedia('(pointer:fine)').matches;

/* 每一步：
   s 什麼時候出現、t 手機的說明、k 電腦的說明、p 要按的按鈕（沒有就是拖曳）、dir 手指往哪拖 [右,上]、
   go 這一步裡時間會走的條件（沒有就完全停住）、e 做到了沒、key 可以按的鍵、pre 出現前先顯示的話、spd 時間速度 */
const MOVE=/^(Arrow|Key[WASD]$)/,has=s=>{const e=document.querySelector(s);return e&&!e.disabled&&e.offsetParent!==null||e&&!e.disabled&&e.getClientRects().length>0};
// 推的方向對不對，yaw 是現在看的方向
function toward(dx,dy,yaw,frm,fa,re){const[x,y]=X.stick();if(hyp(x,y)<.25)return false;const a=Math.atan2(x,y),g=Math.atan2(dx,dy),ok=f=>Math.abs(wrap(a+f-g))<1.25;
  if(fa!=null&&Math.abs(wrap(a-fa))<=.45){if(ok(frm))return true;re?.()}return ok(yaw)}// 視角轉過了，改用現在看的方向
const vec=(dx,dy,yaw)=>{const a=Math.atan2(dx,dy)-yaw;return[Math.sin(a),Math.cos(a)]};
// 外野和內野：往目標跑才會動，跑到了就自動走
const goal=()=>{const{PL}=w(),c=X.coverGo();if(c)return X.bp(c);return PL.b.inf?X.intercept().p:X.target()};
const rel=()=>{const{F}=w(),g=goal();return[g[0]-F.x,g[1]-F.y]};
const runTo={t:'按住畫面往<b>黃色箭頭</b>的方向拖，跑到落點',k:'按<b>方向鍵</b>或 <b>WASD</b>，跟著黃色箭頭跑到落點',key:MOVE,dir:()=>vec(...rel(),w().C.yaw),
  go(){const{PL,C,frm,frmA}=w();if(!['air','loose','mate','throw'].includes(PL.live))return true;const[x,y]=rel();return hyp(x,y)<1.1||toward(x,y,C.yaw,frm,frmA,X.resync)}};
const held=()=>{const{PL}=w();return PL.live==='held'&&PL.held>.45&&has('#pad')},best=()=>`#pad [data-n="${X.bestBase()}"]`;
// 捕手跑動
const dv=()=>DL.s,wr=()=>{const W=dv().W;return[W.ball[0]-W.x,W.ball[1]-W.y]};
const foe=()=>{const B=DG.s.B,m=B.me;return B.G.filter(q=>q.team&&q.st!=='out').sort((a,b)=>hyp(a.x-m.x,a.y-m.y)-hyp(b.x-m.x,b.y-m.y))[0]},fd=()=>{const m=DG.s.B.me,q=foe();return[q.x-m.x,q.y-m.y]};
const LES={
 out:{n:'草皮大追擊',more:['落點箭頭會帶你跑，球到身邊會<b>自動接住</b>。','差一兩步才按<b>撲接</b>，撲空球會滾到後面。','退到牆邊時，撲接會變成<b>跳接</b>。'],L:[
  {set(){X.tutor('fly',{pos:'CF',bases:[0,0,1],ball:F=>X.lob(F.x+8,F.y-7,'fly')})},hi:'高飛球來了，準備跑！',fail:()=>!w().PL.caught&&w().PL.over>1,end:()=>w().PL.over>1.7,steps:[
    {...runTo,s:()=>w().PL.t>.35,e:()=>w().PL.live==='held'},
    {s:held,t:'接到了！三壘跑者要衝本壘，點<b>本壘</b>傳回去',k:'接到了！三壘跑者要衝本壘，點<b>本壘</b>或按 <b>4</b>',p:'#pad [data-n="4"]',key:/^Digit4$/,e:()=>w().PL.live!=='held'}]},
  {set(){X.tutor('bloop',{pos:'CF',bases:[0,0,0],ball:F=>X.lob(F.x,F.y-4.4,'bloop')})},hi:'這球會掉在你前面，差一兩步',fail:()=>!w().PL.caught&&w().PL.over>1,end:()=>w().PL.over>1.7,steps:[
    {s:()=>{const{PL}=w();return PL.t>0&&PL.b.end-PL.i<24},t:'就是現在，按<b>撲接</b>！',k:'就是現在，點<b>撲接</b>或按<b>空白鍵</b>！',p:'#act',key:/^Space$/,e:()=>w().F.st==='dive'||w().PL.live==='held'}]}]},
 in:{n:'紅土大追擊',more:['黃色標籤是要去<b>補位</b>的壘包，站好會自動接傳球。','抓不到人就按<b>不傳</b>，全速跑動中傳球容易傳偏。','投手跑來擋路時，按<b>踢開</b>。'],L:[
  {set(){X.tutor('front',{pos:'SS',bases:[0,0,0]})},hi:'滾地球來了！',fail:()=>w().PL.over>1&&w().PL.gotT===undefined,end:()=>w().PL.over>1.5,steps:[
    {...runTo,t:'按住畫面往<b>黃色箭頭</b>的方向拖，擋在球的前面',k:'按<b>方向鍵</b>或 <b>WASD</b>，跟著箭頭擋在球的前面',s:()=>w().PL.t>.3,e:()=>w().PL.live==='held'},
    {s:held,t:'接到了！點<b>一壘</b>，傳球抓打者',k:'接到了！點<b>一壘</b>或按 <b>1</b>，傳球抓打者',p:'#pad [data-n="1"]',key:/^Digit1$/,e:()=>w().PL.live!=='held'}]},
  {set(){X.tutor('cover',{pos:'SS',bases:[1,0,0]})},hi:'這球打向隊友，不用去追',fail:()=>w().PL.over>1&&!w().PL.recv,end:()=>w().PL.over>1.5,steps:[
    {...runTo,t:'你去<b>補二壘</b>！往箭頭拖，踩住壘包等隊友傳球',k:'你去<b>補二壘</b>！按方向鍵跑過去，踩住壘包等隊友傳球',s:()=>{const y=X.coverYaw();return y!==null&&Math.abs(wrap(y-w().C.yaw))<.25},go(){return!X.coverGo()||runTo.go()},e:()=>w().PL.live==='held'||w().PL.over>0},
    {s:held,t:()=>`抓到一個了！再點<b>${X.BN[X.bestBase()]}</b>`,p:best,key:/^Digit[1-5]$/,e:()=>w().PL.live!=='held'}]}]},
 bat:{n:'打擊區大追擊',more:['壞球別揮，四顆壞球就<b>保送</b>。','比賽時投球前可以<b>挑釁</b>，打完還能<b>嗆聲</b>。','壘上有人時，投手抬腳的瞬間按<b>盜壘</b>。','不服好球判決，可以<b>揍裁判</b>，揍錯了會被驅逐。','被觸身球砸到，可以選擇<b>衝上去</b>。'],L:[
  {set(){DL.begin('fast');dv().S.tut=[.24,.72];dv().S.ct=0},hi:'投手要投了，看球從哪裡進來',end:()=>dv().phase==='res'&&dv().ph>1.6,steps:[
    {s:()=>dv().phase==='fly'&&dv().P.t/dv().P.T>.36,t:'<b>拖曳畫面</b>，把黃圈移到紅圈上',k:'<b>移動滑鼠</b>，把黃圈移到紅圈上（方向鍵也可以）',key:MOVE,free:1,
      dir:()=>{const c=DL.cur,P=dv().P,x=P.px-c.x,y=P.pz-c.z,d=hyp(x,y)||1;return[x/d,y/d]},hold(){const[x,y]=X.stick();DL.cur.x+=x*1.15*DT;DL.cur.z+=y*1.15*DT},e:()=>hyp(DL.cur.x-dv().P.px,DL.cur.z-dv().P.pz)<.09},
    {s:()=>{const P=dv().P;if(!P)return false;DL.cur.x+=(P.px-DL.cur.x)*.3;DL.cur.z+=(P.pz-DL.cur.z)*.3;return P.t>=P.T-DL.CFG.bat.lead-DT},pre:'對準了，等紅圈縮小…',spd:.6,t:'紅圈縮到最小，按<b>揮棒</b>！',k:'紅圈縮到最小，<b>按一下滑鼠</b>或空白鍵！',p:'#lgo',click:1,key:/^(Space|KeyJ)$/,e:()=>!!dv().P?.sw}]}]},
 cat:{n:'本壘板大追擊',more:['球快落地時按<b>擋球</b>，別讓跑者往前。','跑者衝本壘時，先接球，按鍵變黃再按<b>觸殺</b>。','高飛球跟著箭頭跑到落點就會接住。'],L:[
  {set(){DL.begin("steal");dv().S.tut=[0,.9];dv().S.ct=0},hi:'注意壘上的跑者…',end:()=>dv().phase==='evd'&&dv().ph>1.4||dv().phase==='res',steps:[
    {s:()=>{const{phase,W}=dv();return phase==='steal'&&W.t>.12&&Math.abs(W.bar-.5)<.07},t:()=>`跑者起跑了！紅線在黃色區塊時，點<b>傳${X.BN[dv().W.r+1]}</b>`,k:()=>`跑者起跑了！紅線在黃色區塊時，點<b>傳${X.BN[dv().W.r+1]}</b>或按 <b>${dv().W.r+1}</b>`,p:()=>`#lth [data-n="${dv().W.r+1}"]`,key:()=>new RegExp('^(Space|KeyJ|Digit'+(dv().W.r+1)+')$'),e:()=>!!dv().W?.th}]},
  {set(){DL.begin("bunt");dv().S.tut=[0,.9];dv().S.ct=0},hi:'有人在壘上，準備衝出去',end:()=>dv().phase==='evd'&&dv().ph>1.4||dv().phase==='res',steps:[
    {s:()=>dv().phase==='field'&&dv().W.t>.8,t:'打者點出去了！往<b>黃色箭頭</b>拖，衝出去撿球',k:'打者點出去了！按<b>方向鍵</b>或 <b>WASD</b>，衝出去撿球',key:MOVE,dir:()=>vec(...wr(),dv().W.yaw||0),
      go(){const W=dv().W;return toward(...wr(),W.yaw||0,W.frm,W.fa,()=>W.fa=null)},e:()=>dv().phase!=='field'||!!dv().W.has},
    {s:()=>dv().phase==='field'&&has('#lpad'),pre:'撿到了！',t:'點<b>一壘</b>傳球，抓打者',k:'點<b>一壘</b>或按 <b>1</b>，抓打者',p:'#lpad [data-n="1"]',key:/^Digit1$/,e:()=>dv().phase!=='field'||!!dv().W.th}]}]},
 pit:{n:'火球大追擊',more:['看到「爆速球」就用<b>閃</b>的，砸到會倒地。','跑者離壘太遠時，按<b>牽制</b>傳過去抓他。','球很滑，偶爾會砸到人。<b>止滑粉</b>可以讓那一局比較不會手滑。'],L:[
  {set(){DL.begin("line");dv().S.tut=[0,.9];dv().S.ct=0},hi:'球會自己投出去，準備守備',fail:()=>dv().phase==='line'&&dv().W.r==='hurt',end:()=>dv().phase==='res'&&dv().ph>1.4,steps:[
    {s:()=>dv().phase==='line'&&dv().W.t>=dv().W.T-.2,pre:'注意打者…',t:'強襲球！紅圈縮到最小，按<b>接！</b>',k:'強襲球！紅圈縮到最小，點<b>接！</b>或按<b>空白鍵</b>',p:'#lgo',click:1,key:/^(Space|KeyJ)$/,e:()=>dv().phase!=='line'||!!dv().W.c}]},
  {set(){DL.begin("grd");dv().S.tut=[0,.9];dv().S.ct=0},hi:'再來一球',end:()=>dv().phase==='evd'&&dv().ph>1.4||dv().phase==='res',steps:[
    {s:()=>dv().phase==='field'&&dv().W.t>.6,t:'投手前滾地球！往<b>黃色箭頭</b>拖，衝上去撿球',k:'投手前滾地球！按<b>方向鍵</b>或 <b>WASD</b>，衝上去撿球',key:MOVE,dir:()=>vec(...wr(),dv().W.yaw||0),
      go(){const W=dv().W;return toward(...wr(),W.yaw||0,W.frm,W.fa,()=>W.fa=null)},e:()=>dv().phase!=='field'||!!dv().W.has},
    {s:()=>dv().phase==='field'&&has('#lpad'),pre:'撿到了！',t:'點<b>一壘</b>傳球，抓打者',k:'點<b>一壘</b>或按 <b>1</b>，抓打者',p:'#lpad [data-n="1"]',key:/^Digit1$/,e:()=>dv().phase!=='field'||!!dv().W.th}]}]},
 dug:{n:'休息室大追擊',more:['不小心的、會道歉的，選<b>忍住</b>。','只是炫耀或挑釁，選<b>嘴炮</b>回一句。','亂衝會扣分，兩次警告就<b>驅逐出場</b>。'],L:[
  {set(){DG.begin('mix');DG.s.S.q=['rush'];DG.s.S.ct=0},hi:'場上出事了，看清楚他是不是故意的',end:()=>DG.s.phase==='fight'&&DG.s.B.t>.2&&over>.9||DG.s.phase==='result',steps:[
    {s:()=>DG.s.phase==='event'&&DG.s.E.t>3.9,t:()=>DG.s.E.ev.why+'。按<b>衝！</b>',k:()=>DG.s.E.ev.why+'。點<b>衝！</b>或按 <b>3</b>',p:'#dch [data-c="rush"]',key:/^Digit3$/,e:()=>DG.s.phase!=='event'},
    {s:()=>{const s=DG.s;if(s.phase!=='fight')return false;s.B.sp=99;s.B.stock=[];for(const p of DG.props)if(p.on){p.on=0;p.G.visible=false}return s.B.t>1.2},pre:'清空板凳！',t:'<b>拖曳畫面</b>，跑到對手旁邊',k:'按<b>方向鍵</b>或 <b>WASD</b>，跑到對手旁邊',key:MOVE,dir:()=>{const[x,y]=fd(),d=hyp(x,y)||1;return[x/d,y/d]},go:()=>toward(...fd(),0),e:()=>hyp(...fd())<1.95},
    {s:()=>DG.s.B.me.st==='free'&&DG.s.B.me.cd<=0||DG.s.phase!=='fight',t:'靠近了！按<b>攻擊</b>揮拳',k:'靠近了！點<b>攻擊</b>或按<b>空白鍵</b>',p:'#fpush',key:/^(Space|KeyJ)$/,e:()=>DG.s.B.me.st!=='free'||DG.s.phase!=='fight'},
    {s:()=>DG.s.phase!=='fight'||DG.s.B.me.st==='free'&&(wait>2.4||wait>.5&&DG.s.B.G.some(q=>q.team&&q.st==='wind'&&q.tg===DG.s.B.me)),t:'頭上有驚嘆號的對手要出手了，<b>按住防禦</b>',k:'頭上有驚嘆號的對手要出手了，<b>按住防禦</b>或 <b>F</b>',p:'#fblk',key:/^Key[FL]$/,e:()=>DG.s.phase!=='fight'||!!DG.s.B.hold}]}]}
};

/* ==================== 畫面 ==================== */
const css=document.createElement('style');css.textContent=`
#coach{position:fixed;inset:0;pointer-events:none;z-index:5}
#cbox{position:absolute;left:10px;right:112px;top:calc(8px + var(--st));max-width:470px;padding:9px 13px 10px;font-weight:700;font-size:17px;line-height:1.4;box-shadow:0 5px 0 var(--ink);text-wrap:pretty}
#cbox b{color:var(--deep);font-weight:900}#cbox small{display:block;font-size:13px;color:#4c6577}
#cskip{position:absolute;right:10px;top:calc(62px + var(--st));min-width:96px;min-height:44px;pointer-events:auto;background:var(--paper);border:3px solid var(--ink);border-radius:14px;font-weight:900;font-size:15px}
#cring{position:absolute;left:0;top:0;border:6px solid var(--sun);border-radius:50%;box-shadow:0 0 0 3px var(--ink),0 0 0 200vmax #17324a66;animation:cring .55s infinite alternate ease-in-out}
#cring.sq{border-radius:20px}
@keyframes cring{to{scale:1.07}}
#chand{position:absolute;left:0;top:0;width:78px;height:86px;margin:-10px 0 0 -30px;filter:drop-shadow(0 4px 0 #17324a55)}
#ctrk{position:absolute;left:0;top:0;width:92px;height:92px;margin:-46px 0 0 -46px;border:5px dashed #fff;border-radius:50%;opacity:.9}
#cfin{position:absolute;inset:0;background:#2f8fd0ee;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:14px;padding:calc(20px + var(--st)) 16px calc(16px + var(--sb));overflow-y:auto;pointer-events:auto;color:#fff}#cfin .box{color:var(--ink)}#cfin b{color:var(--deep)}#cfin .link{color:#fff}
body.tut #hud .bd,body.tut #lsb,body.tut #lop,body.tut #ltip,body.tut #dcap,body.tut #sit,body.tut #dhp,body.tut #dtip,body.tut #dtime,body.tut #fclk,body.tut #hlp{visibility:hidden}body.tut #pad #cut.hint{background:#bfe6fb}body.tut #toast{top:calc(150px + var(--st))!important}@media(max-height:400px){body.tut #toast{top:calc(76px + var(--st))!important}}
@media(prefers-reduced-motion:reduce){#cring{animation:none}}`;document.head.append(css);
const el=document.createElement('div');el.id='coach';el.hidden=true;el.innerHTML=`<div id="cring" hidden></div><div id="ctrk" hidden></div><svg id="chand" viewBox="0 0 78 86" hidden><path d="M24 12Q24 4 31 4T38 12V36L60 41Q70 44 68 54L64 74Q62 82 53 82H37Q30 82 26 76L10 54Q6 47 12 43T23 46L24 47Z" fill="#fff" stroke="#17324a" stroke-width="5" stroke-linejoin="round"/></svg><div id="cbox" class="box" aria-live="polite"></div><button id="cskip">跳過教學</button><div id="cfin" hidden></div>`;$('sit').before(el);

/* ==================== 流程 ==================== */
let ret=null,on=null,li=0,si=0,live=false,wait=0,over=0,odd=0,tries=0,keep=null,first=false,shown='',an=0;
const val=f=>typeof f==='function'?f():f,step=()=>on?.L[li]?.steps[si],total=()=>on.L.reduce((a,l)=>a+l.steps.length,0),nth=()=>on.L.slice(0,li).reduce((a,l)=>a+l.steps.length,0)+si+1;
function bubble(h,n){const s=(n?`<small>${on.n}教學　${n} / ${total()}</small>`:'')+h;if(s!==shown){shown=s;$('cbox').innerHTML=s}$('cbox').hidden=!h}
function lesson(){const L=on.L[li];si=0;live=false;wait=over=0;L.set();bubble(L.hi,nth())}
/* back 是賽季和生涯用的：教完或跳過時不回選單，呼叫它接著打。那時候生涯的能力加成和球場的特殊環境都先拿掉，教完由 back 那邊裝回去 */
function run(side,f,back){stop();ret=back||null;if(ret){for(const k in X.mo)delete X.mo[k];X.env?.()}keep={side:opt.side,dif:opt.dif,pos:opt.pos,ipos:opt.ipos};first=!!f;Object.assign(opt,{side,dif:'easy',pos:'CF',ipos:'SS'});X.sideUI();on=LES[side];on.k=side;li=tries=0;el.hidden=false;$('cfin').hidden=true;$('cskip').hidden=false;document.body.classList.add('tut');X.show('start');X.show('');lesson()}
/* 這個功能出現以前就在玩賽季或生涯的人，打過的位置不用再教。只在第一次更新後檢查一次 */
{const t=store.get('tut',{}),s=store.get('season',null),c=store.get('career',null),go=z=>z&&(z.g>0||z.y>1||z.G);if(!t.v&&!t.sea&&!t.car&&(s||c)){t.v=1;if(go(s))for(const k in LES)t[k]=1;if(c?.me&&(go(c)||c.stage!=='hs')){const p=c.me.pos;t.bat=t.dug=1;t[p==='P'?'pit':p==='C'?'cat':/F$/.test(p)?'out':'in']=1}store.set('tut',t)}}
function mark(k){const t=store.get('tut',{});t[k]=1;store.set('tut',t)}
// 離開教學，把難度和守備位置還原；玩法停在剛教完的這一個
function stop(){if(!on)return;const k=on.k;on=null;live=false;mark(k);Object.assign(opt,keep,ret?{}:{side:k});keep=ret=null;el.hidden=true;document.body.classList.remove('tut');shown='';X.saveOpt()}
function leave(to){const f=first,r=ret;stop();if(r){X.enter('play');return r()}X.home();if(to==='game')X.startG();else if(to==='prac')X.startP('mix');else if(to==='start'||f)X.show('start')}
function done(){vis($('chand'),0);$('cbox').hidden=$('cring').hidden=$('ctrk').hidden=$('cskip').hidden=true;live=false;const c=$('cfin');c.innerHTML=`<h2>學會了！</h2><div class="panel box"><ul class="how">${on.more.map(x=>`<li>${x}</li>`).join('')}</ul>${ret?'<button class="big" data-g="back">回到比賽</button>':'<button class="big" data-g="game">開始比賽</button><button class="big alt" data-g="prac">先練習</button>'}</div>${ret?'':'<button class="link" data-g="start">看其他玩法</button>'}`;c.hidden=false;X.cheer(1);X.toast('')}
$('cfin').onclick=e=>{const b=e.target.closest('[data-g]');if(b)leave(b.dataset.g)};$('cskip').onclick=()=>leave('');
// 每格呼叫一次，回傳 true 表示遊戲這一格停住
function tick(){if(!on)return false;if(!$('cfin').hidden)return true;const L=on.L[li],s=step();
  if(!s){over+=DT;if(L.fail?.()&&tries<2){tries++;lesson();bubble('沒關係，再試一次！',nth());return false}if(L.end()||over>16){li++;tries=0;if(li>=on.L.length)done();else lesson()}return false}
  if(!live){wait+=DT;if(L.fail?.()&&tries<2){tries++;lesson();return false}if(wait>26){si=99;return false}
    if(s.pre&&wait>.1)bubble(s.pre,nth());if(!s.s())return s.spd&&(odd=(odd+s.spd)%1)>=s.spd;live=true;bubble(val(pc()&&s.k||s.t),nth())}
  if(s.e()){live=false;si++;wait=over=0;$('cbox').hidden=true;if(!step())X.sfx('glove');return false}
  if(L.fail?.()&&tries<2){tries++;lesson();return false}
  s.hold?.();return s.go?!s.go():true}
// 指著按鈕，或在畫面左下示範拖曳
const vis=(e,v)=>e.toggleAttribute('hidden',!v);// svg 沒有 hidden 屬性可以直接設
function draw(){if(!on||!$('cfin').hidden)return;const s=live&&!X.paused()?step():null,r=$('cring'),h=$('chand'),k=$('ctrk');el.style.visibility=X.paused()?'hidden':'';an+=1/60;
  const b=s?.p&&document.querySelector(val(s.p)),q=b?.getBoundingClientRect();r.hidden=!q?.width;
  if(!s){vis(h,0);k.hidden=true;return}
  if(q?.width){const z=Math.max(q.width,q.height)+18,sq=q.width/q.height>1.3||q.height/q.width>1.3,W=sq?q.width+18:z,H=sq?q.height+18:z,x=q.left+q.width/2,y=q.top+q.height/2;r.className=sq?'sq':'';r.style.cssText=`width:${W}px;height:${H}px;left:${x-W/2}px;top:${y-H/2}px`;vis(h,1);k.hidden=true;h.style.opacity=1;const p=Math.abs(Math.sin(an*4))*12;h.style.transform=`translate(${Math.min(innerWidth-44,x+q.width*.2)}px,${Math.min(innerHeight-52,y+q.height*.3+p)}px)`;return}
  if(!s.dir){vis(h,0);k.hidden=true;return}
  const st=X.stick(),mv=hyp(...st)>.25;k.hidden=pc()||mv;vis(h,!k.hidden);if(k.hidden)return;h.style.opacity=1;
  const d=val(s.dir),u=an*.75%1,m=u<.2?0:cl((u-.2)/.45)*54,x=innerWidth*(innerWidth>innerHeight?.2:.3),y=innerHeight*.72;k.style.transform=`translate(${x}px,${y}px)`;h.style.transform=`translate(${x+d[0]*m}px,${y-d[1]*m}px)`;h.style.opacity=u>.85?(1-u)/.15:1}

/* ==================== 只收這一步要的操作 ==================== */
const ok=e=>{if(!on||X.paused()||e.target.closest?.('#coach,#pz,#snd,.screen'))return true;const s=live&&step();if(!s)return false;if(s.p&&e.target.closest?.(val(s.p)))return true;return e.target.id==='c'&&(s.p?s.click&&e.pointerType==='mouse':!(s.free&&e.pointerType==='mouse'))};
for(const n of['pointerdown','click'])addEventListener(n,e=>{if(!ok(e)){e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener('keydown',e=>{if(!on||X.paused()||e.code==='Escape'||e.code==='Tab')return;const s=live&&step();if(e.target.closest?.('#coach'))return;if(!$('cfin').hidden||!s||!val(s.key).test(e.code)&&!MOVE.test(e.code)){e.stopImmediatePropagation();if(e.code==='Space')e.preventDefault()}},true);
return{run,stop,tick,draw,LES,get on(){return!!on},get keep(){return keep},get s(){return{k:on?.k,li,si,live,wait,step:step(),fin:!$('cfin').hidden}},
  // 第一次玩這個模式：沒看過教學，也沒有任何紀錄
  fresh(side){const b=store.get('best',{}),B=Object.keys(b),K={out:()=>b.g9||B.some(k=>/^p_(?![bcidt]_)/.test(k)),in:()=>b.gi9||B.some(k=>/^p_i_/.test(k)),bat:()=>b.gb9||B.some(k=>/^p_b_/.test(k)),pit:()=>b.gp1||B.some(k=>/^p_t_/.test(k)),cat:()=>b.gc9||b.gc10||B.some(k=>/^p_c_/.test(k)),dug:()=>b.gd9||B.some(k=>/^p_d/.test(k))};return!store.get('tut',{})[side]&&!K[side]()},
  // 第一次打開遊戲：這台裝置什麼紀錄都沒有
  newbie:()=>!['best','rank','season','opt','tut'].some(k=>store.get(k,null))};
};
