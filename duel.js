/* 打擊區大追擊（打者）、本壘板大追擊（捕手）和火球大追擊（投手）。index.html 建好場景後呼叫 makeDuel(共用工具)。
   角色和打架來自 dugout.js 的 kit 與 guest。座標和場地相同：本壘 (0,0)，+y 往中外野，+x 往右外野，z 是高度。 */
window.makeDuel=function(X){
const{T,V,cam,ren,S3,flat,bake,sweep,sph,at,rnd,pick,cl,mix,hyp,DT,store,opt,$,toast,cheer,sfx,noise,show,sun,dome,DG,fly,BASE,HOMEP,POS,person,put,rpos}=X,{guy,pose,burst,stepFx,root,frame}=DG.kit;

/* ==================== 可以調整的數值 ==================== */
const CFG={
  innings:9,extra:11,bench:3,          // 局數、延長上限、板凳人數（先發固定 9 人，板凳用完就不能再衝、不能再砸人）
  turns:[2,2,2,3],                     // 每局輪到你幾次，其他打席快速帶過
  zone:{w:.3,lo:.55,hi:1.3},           // 好球帶：半寬、下緣、上緣（公尺）
  flight:{easy:1.25,mid:1.02,pro:.84}, // 直球從出手到本壘幾秒
  hint:{easy:.3,mid:.52,pro:1.1},        // 球飛到幾成時提示進壘點，超過 1 是不提示
  // 生涯的打擊練習場：打擊圈半徑的範圍和段數、每球球速的倍率範圍、球速基準、兩球之間停幾秒
  cage:{r:[.125,.225],n:11,v:[.8,1.12],km:146,next:.9},
  // late：球過本壘後幾秒內按，還算揮棒（揮太慢，好球）；過了才宣判，宣判後按就沒有反應
  bat:{win:{easy:.13,mid:.1,pro:.08},r:{easy:.24,mid:.185,pro:.15},lead:.11,late:.22,taunts:2,hbpMax:3,hbp:.016},
  rage:{km:.02,speed:.05,meat:.09,ball:.05,hbp:.024},  // 投手每一格火氣的影響：顯示的球速（玩家自己投也是）、飛行時間、失投、壞球、觸身球
  // 捕手：tag 觸殺搆得到幾公尺、arm 傳球球速、run 盜壘秒數（從投手出手算）、back 離壘太遠的跑者幾秒後回壘、first 打者跑到一壘秒數、popR 接高飛球的範圍
  cat:{arm:36,run:{easy:3.75,mid:3.42,pro:3.2},back:{easy:1.35,mid:1.1,pro:.92},first:{easy:4.6,mid:3.8,pro:3.5},popR:{easy:1.6,mid:1.25,pro:1},eject:.35,brawl:.5,tag:{easy:3,mid:2.7,pro:2.4}},
  // 手滑：bat 對方投手每一球、sea 賽季的每一球、pit 你每個打者的機率，ros 抹止滑粉後剩幾成，eject 第幾次驅逐
  slip:{riot:.75,bat:.033,sea:.014,pit:.3,ros:.35,eject:4,cue:{easy:.3,mid:.42,pro:.52}},
  // 投手：run 跑速、T 強襲球幾秒到、win 接球的時間範圍、pk 牽制時離壘太遠的秒數、cov 補一壘的寬限、bak 補本壘後方的寬限、wp 暴投後跑者晚幾秒到
  pit:{turns:[1,1,2,2],rosin:3,run:{easy:7.7,mid:7.2,pro:7},T:{easy:1.15,mid:.88,pro:.74},win:{easy:.42,mid:.3,pro:.22},pk:{easy:1,mid:.72,pro:.52},cov:{easy:.9,mid:.5,pro:.35},bak:{easy:3.1,mid:2.45,pro:2.2},wp:{easy:1.5,mid:1.1,pro:.9},pop:{easy:3.7,mid:3.3,pro:3},bench:3},
  // 自己選球路（生涯的關鍵打席）：T 圈圈縮到剛好幾秒、win 時機的寬限、miss 最準時也會偏多少、off 時機最差時偏多少，cw、cm、co 是控球每一格的影響、mad 是每一格火氣落點多偏幾成
  own:{T:{easy:.95,mid:.82,pro:.72},win:.23,miss:.11,off:.4,cw:.06,cm:.07,co:.16,mad:.1,pit:.26},
  hand:{bat:.36,pit:.34,edge:.06},     // 左打和左投的比例，左右不同邊時打擊圈大幾成、同邊時小幾成
  // 盜壘：run 從起跑到下一個壘包幾秒、sign 投球前先打暗號的起跑時間、seen 太早打暗號被牽制的機率、pop 球過本壘後幾秒傳到壘包、far 揮空時捕手慢多少
  steal:{run:{easy:3.25,mid:3.15,pro:3.08},sign:.48,seen:.16,pop:2,luck:.25,far:.12},
  // 主審：miss 壞球看成好球、give 好球看成壞球（都只看邊邊角角的球），滿球數判決時 wrong 好球看成壞球、soft 壞球看成好球，pit 投手遇到滿球數判決的機率，t 揍裁判幾秒、ko 幾拳打倒
  // 質疑：衝過去後 ask 秒內沒出手就只算質疑；同一個主審被揍過 old 次以上，質疑時有 mad 的機率直接趕人
  // 自由心證日：tough 打架時每個人的血量倍數、ko 揍捕手幾拳才會倒、wild 亂揍一次對手火氣加多少
  free:{tough:1.6,ko:16,wild:.4},
  /* 躲避球日。打擊：T 球飛幾秒、ramp 每多一個壞球、hot 這局每丟一分變快多少、hint 飛到幾成出現紅圈、bluff 出手前瞄的地方是騙人的機率、aid 準星自己靠過去多快、wide 丟偏的機率、pb 沒打到人又有人在壘上時捕逸的機率
     投球：thr 球飛幾秒 [輕丟, 蓄滿]、charge 蓄滿幾秒、ai 打者閃開的機率、fool 假動作騙到的機率、swing 打者揮棒的機率、hit 揮棒打到的機率、foul 打到時變界外的機率 */
  derby:{go:.65,fan:.2,rob:.75,top:3,run:10}, // 全壘打大賽：球迷伸手去搶的機率、搶了真的接到的機率（其他都漏接，全壘打照算）、外野手沒收剛好過牆球的機率、過牆多高（公尺）以內搆得到、跑多快
  dodge:{T:{easy:1.4,mid:1.18,pro:1},ramp:.95,hot:.985,hint:{easy:.06,mid:.14,pro:.26},bluff:{easy:.3,mid:.45,pro:.55},aid:{easy:.06,mid:.045,pro:.03},wide:.12,pb:.16,thr:[.95,.52],charge:.85,ai:{easy:.45,mid:.55,pro:.65},fool:.65,swing:.24,hit:.55,foul:.4},
  ump:{miss:.45,give:.15,near:1.32,edge:.24,seaEdge:.36,bad:20,pit:.3,sea:.45,wrong:.5,soft:.25,t:4.5,ko:9,ask:3,mad:.5},
  // 對手守備失誤：err 平常日每個本來會出局的球失誤的機率（大球日和禁止揍人日用 special.js 的）
  // mob 失誤的人被自己隊友追打：p 平常日和 pen 禁止揍人日失誤後發生的機率、max 一場最多幾次、go 幾秒後開始逃、fall 幾秒後跌倒、end 幾秒結束、r 繞圈的半徑、v 和 cv 逃跑和追的速度
  /* 生涯補習班：大師班嗆完整隊失誤的機率、冷笑話讓下一球慢幾倍、裁判溝通班 [質疑時被趕走剩幾成, 亂揍也留下來的機率] */mas:.14,cold:1.24,talkU:[.3,.5],
  err:.04,mob:{p:1,pen:.7,max:2,go:.9,fall:2.9,end:4.7,r:4.2,v:6.6,cv:7.6},
  opp:[0,0,0,0,1,1,1,2,2],             // 打者模式：對手每局得分抽這裡
  ours:[0,0,0,0,0,0,1,1],              // 捕手模式：我們每局得分抽這裡
  grade:{bat:[82,70,55],cat:[90,76,58],pit:[90,76,58]}
};
const US=['小藍','優格','鬆餅','布丁','奶昔','果凍','莓果','麻糬','湯圓','可可','抹茶','芋頭','紅豆','仙草','粉圓','杏仁茶','綠豆','泡芙','蛋塔','車輪餅','雪花冰','鳳梨酥'].map(NAMES.full),THEM=['大茄','阿醬','薯條','披薩','起司','羅勒','酸豆','洋蔥','辣椒','培根','蘑菇','橄欖'].map(NAMES.full);
// 球種：t 飛行時間倍數、b 變化量（x 往畫面右邊、z 往上）、a 拋物線
const PT={fast:{n:'直球',t:1,b:[0,.05],a:.04},slider:{n:'滑球',t:1.13,b:[.42,-.14],a:.08},change:{n:'變速球',t:1.34,b:[-.12,-.3],a:.16},curve:{n:'曲球',t:1.42,b:[.16,-.62],a:.3},lob:{n:'慢壘球',t:1,b:[0,-.05],a:.04},
  cut:{n:'卡特球',t:1.06,b:[.2,-.02],a:.05},sink:{n:'伸卡球',t:1.07,b:[-.12,-.26],a:.06},fork:{n:'指叉球',t:1.17,b:[0,-.46],a:.08},
  knuck:{n:'蝴蝶球',t:1.52,b:[.05,-.4],a:.26,kn:.11,h:.12,w:.05},scr:{n:'螺旋球',t:1.3,b:[-.4,-.4],a:.17,h:.09,w:.025},sweep:{n:'橫掃球',t:1.2,b:[.72,-.1],a:.1,h:.09,w:.025},shu:{n:'噴射球',t:1.06,b:[-.34,-.06],a:.05,h:.08,w:.025}};
// 生涯投手自己選的球種。直球類練球速，變化球類練轉彎；LATE 開局不能選，要投久了才學得到。上面的 kn 是飄、h 是多難打、w 是多難投準
const REP={fast:['fast','cut','sink'],brk:['curve','slider','fork'],late:['change','knuck','sweep','shu','scr','lob']},isF=k=>k==='shu'||REP.fast.includes(k),ptT=k=>k==='lob'?1.9:PT[k].t,ptN=k=>k==='fast'?'四縫線':PT[k].n,repN=()=>S?.own?.rep?.length?S.own.rep:['fast','slider','change','curve'],MEN=['fast','slider','change','curve','lob'];/* lob 只有慢壘規則日會投 */
const ARMS=[{n:'大茄',s:'火球型，脾氣很大',v:1.12,c:.6,w:{fast:6,slider:2,change:1},t:.9},{n:'阿醬',s:'愛投曲球',v:.97,c:.64,w:{fast:3,curve:5,change:1},t:.5},{n:'薯條',s:'滑球刁鑽，很冷靜',v:1.02,c:.74,w:{fast:3,slider:5,change:1},t:.2},{n:'披薩',s:'快慢差很多',v:1,c:.66,w:{fast:4,change:5,curve:1},t:.55},{n:'羅勒',s:'什麼都投，沒耐心',v:1.05,c:.6,w:{fast:3,slider:2,change:2,curve:2},t:.75}];
const WILD={n:'酸豆',s:'臨時上場，控球很差',v:1.04,c:.42,w:{fast:5,slider:1,change:1},t:.6};
const OURS=[{n:'芋頭',v:1.03,c:.055},{n:'可可',v:.97,c:.04},{n:'麻糬',v:1.1,c:.075}];
// 對手打者：p 力量、c 碰球、e 選球、r 腳程、t 脾氣
const HIT=[{n:'大茄',s:'大砲，愛揮大棒',p:.2,c:-.08,e:.2,r:0,t:.9},{n:'阿醬',s:'選球很好',p:0,c:.04,e:.9,r:.2,t:.3},{n:'薯條',s:'飛毛腿，愛盜壘',p:-.12,c:.08,e:.4,r:1,t:.4},{n:'披薩',s:'什麼球都想打',p:.05,c:.05,e:0,r:.3,t:.6},{n:'起司',s:'專打紅中球',p:.12,c:0,e:.5,r:.2,t:.5},{n:'羅勒',s:'巧打型',p:-.08,c:.13,e:.6,r:.6,t:.3},{n:'洋蔥',s:'火氣很大',p:.12,c:-.04,e:.2,r:.3,t:1},{n:'辣椒',s:'腳程快',p:-.05,c:.03,e:.4,r:.9,t:.8},{n:'培根',s:'力氣大，怕變化球',p:.16,c:-.1,e:.2,r:.1,t:.5}];for(const x of[...ARMS,WILD,...OURS,...HIT])x.n=NAMES.full(x.n);
const TK=window.TALK,fresh=TK.fresh;/* 台詞都在 lines.js */
// 左右手看名字決定，同一個人永遠一樣。回傳 1 是右、-1 是左
const hsh=n=>{let h=2166136261;for(const c of n+'')h=Math.imul(h^c.codePointAt(0),16777619);h^=h>>>13;h=Math.imul(h,1540483477);return((h^h>>>15)>>>0)%1000/1000},handB=n=>X.mo.me===n?X.mo.hb:hsh('打'+NAMES.base(n))<CFG.hand.bat?-1:1,handP=n=>X.mo.me===n?X.mo.hand:hsh('投'+NAMES.base(n))<CFG.hand.pit?-1:1,LR=(h,w)=>(h<0?'左':'右')+w;

/* ==================== 介面 ==================== */
const css=document.createElement('style');css.textContent=`
#duel{position:fixed;inset:0;pointer-events:none}#duel button{pointer-events:auto;touch-action:none}
#lsb{position:absolute;left:10px;top:calc(8px + var(--st));width:min(330px,calc(100% - 122px));padding:5px 10px;font-weight:700;font-size:15px;line-height:1.35;font-variant-numeric:tabular-nums;display:grid;grid-template-columns:1fr 52px;column-gap:6px;align-items:center}#lsb b{font-size:19px;font-weight:900}#lsb svg{width:52px;height:48px;grid-row:1/3;grid-column:2}
#lbt{grid-column:1/-1;margin:-5px -10px 4px;padding:2px 10px;background:var(--ink);color:#fff;border-radius:9px 9px 0 0;font-size:13px;line-height:22px;white-space:nowrap;display:flex;gap:7px;overflow:hidden}#lsb #lbt b{font-size:16px;color:var(--sun)}#lbt[hidden]{display:none}#lbt u{text-decoration:none;margin-left:auto}#lbt i{font-style:normal}@media(max-width:460px){#lbt i{display:none}}#duel.who #lsb svg{grid-row:2/4}#duel.who #lop{top:calc(110px + var(--st))}#duel.who:not([hidden])~#toast{top:calc(144px + var(--st))}
#lcn{font-size:13px;white-space:nowrap}#lcn i{display:inline-block;width:11px;height:11px;border-radius:50%;background:#cfd8dc;margin-right:2px;vertical-align:-1px}#lcn i.b{background:#2fae5b}#lcn i.s{background:#f0a500}#lcn i.o{background:var(--red)}#lcn span{margin-right:7px}
#lop{position:absolute;left:10px;top:calc(82px + var(--st));max-width:calc(100% - 20px);padding:2px 11px;font-size:13px;font-weight:700;line-height:1.5}#lop b{font-weight:900;font-size:15px}#lop i{display:inline-block;width:13px;height:9px;border:2px solid var(--ink);border-radius:3px;margin-left:2px;background:#fff}#lop i.on{background:var(--red)}
.lb{position:absolute;border:4px solid var(--ink);font-weight:900;box-shadow:0 5px 0 var(--ink)}.lb:active{transform:translateY(4px);box-shadow:none}
#lgo{right:max(16px,env(safe-area-inset-right,0px));bottom:calc(28px + var(--sb));width:120px;height:120px;border-radius:50%;background:var(--red);color:#fff;font-size:28px}#lgo.y{background:var(--sun);color:var(--ink)}
#lta{left:max(16px,env(safe-area-inset-left,0px));bottom:calc(34px + var(--sb));min-width:104px;height:62px;border-radius:20px;background:var(--sun);font-size:22px;padding:0 14px}#lta:disabled{opacity:.45}
#lta.u{background:var(--deep);color:#fff}#lst{left:max(16px,env(safe-area-inset-left,0px));bottom:calc(106px + var(--sb));min-width:104px;height:56px;border-radius:20px;background:#bfe6fb;font-size:20px;padding:0 12px}#lst:disabled{background:#7fe0a0}
#duel.atbat #lta,#duel.atbat #lst{left:auto;right:max(8px,env(safe-area-inset-right,0px));min-width:0;width:96px;padding:0;font-size:20px}#duel.atbat #lgo{width:108px;height:108px;right:max(8px,env(safe-area-inset-right,0px));bottom:calc(var(--pb,28px) + var(--sb))}#duel.atbat #lta{bottom:calc(var(--pb,28px) + 122px + var(--sb))}#duel.atbat #lst{bottom:calc(var(--pb,28px) + 196px + var(--sb))}#duel.atbat #ltip,#duel.atbat #lme{right:150px;margin:0;max-width:calc(100% - 162px)}#duel.atbat #ltip{bottom:auto;top:calc(116px + var(--st));left:10px;right:auto;max-width:calc(100% - 20px)}#duel.who #ltip{top:calc(146px + var(--st))}#duel.atbat #lme{bottom:calc(92px + var(--sb))}
#lth{position:absolute;right:max(12px,env(safe-area-inset-right,0px));bottom:calc(24px + var(--sb));display:flex;gap:10px}#lth button{position:static;width:112px;height:112px;border-radius:50%;background:var(--sun);font-size:24px}
#lpad{position:absolute;right:max(10px,env(safe-area-inset-right,0px));bottom:calc(16px + var(--sb));width:236px;height:236px}#lpad button{width:82px;height:82px;border-radius:50%;background:#fff;font-size:21px}#lpad [data-n="2"]{left:77px;top:0}#lpad [data-n="3"]{left:0;top:77px}#lpad [data-n="1"]{right:0;top:77px}#lpad [data-n="0"]{left:77px;bottom:0;background:#bfe6fb;font-size:18px}#lpad button.y{background:var(--sun)}#lpad button:disabled{opacity:.35}
#lch{position:absolute;left:12px;right:12px;margin:auto;width:min(480px,calc(100% - 24px));bottom:calc(20px + var(--sb));display:grid;gap:9px}#lch p{justify-self:center;background:var(--ink);color:#fff;border-radius:9px;padding:2px 12px;font-weight:700;font-size:16px;text-align:center}#lch u{height:12px;border:3px solid var(--ink);border-radius:8px;background:var(--paper);overflow:hidden;display:block}#lch u i{display:block;height:100%;background:var(--red)}#lch button{position:static;min-height:58px;border-radius:17px;background:var(--paper);font-size:19px;padding:6px 12px;line-height:1.25}#lch button small{display:block;font-size:13px;font-weight:700}#lch button.r{background:var(--deep);color:#fff}#lch button.c{background:#bfe6fb}#lch button.q{min-height:46px;font-size:16px;background:#dfeaf0}
#lcg{position:absolute;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(14px + var(--sb));display:grid;grid-template-columns:44px 44px 44px;gap:4px;place-items:center;padding:6px;border:3px solid var(--ink);border-radius:18px;background:#fffdf2ee;color:var(--ink);pointer-events:auto;touch-action:manipulation}#lcg[hidden]{display:none}#lcg button{width:44px;height:44px;padding:0;border:3px solid var(--ink);border-radius:13px;background:var(--sun);color:var(--ink);font:900 22px/1 inherit;font-family:inherit}#lcg .no{opacity:.35}#lcg i{display:block;box-sizing:border-box;border:3px solid var(--ink);border-radius:50%}#lcg b{grid-column:1/4;font-size:13px;line-height:1.1}
#lpad.p [data-n="0"]{bottom:auto;top:77px;background:#bfe6fb}#lpad [data-n="4"]{left:77px;bottom:0}#lgo.dg{animation:now .16s infinite alternate}
#lpt{position:absolute;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(28px + var(--sb));width:min(236px,calc(100% - 160px));display:grid;grid-template-columns:1fr 1fr;gap:9px}#lpt button{position:static;min-height:56px;border-radius:17px;background:var(--paper);font-size:18px;padding:2px}#lpt button[aria-pressed=true]{background:var(--sun)}#lpt.off{opacity:.45}#ltip.hi{margin-bottom:66px}
#lbar{position:absolute;left:12px;right:12px;margin:auto;bottom:calc(152px + var(--sb));max-width:420px;height:36px;border:4px solid var(--ink);border-radius:18px;background:var(--paper);overflow:hidden}#lbar b{position:absolute;top:0;bottom:0;left:37%;width:26%;background:var(--sun);text-align:center;font-size:15px;line-height:28px}#lbar i{position:absolute;top:0;bottom:0;width:8px;margin-left:-4px;background:var(--red)}
#lhit{position:absolute;inset:0;background:radial-gradient(#ff5a4500 30%,#ff3a25cc);opacity:0}
#ldg{position:absolute;left:max(10px,env(safe-area-inset-left,0px));bottom:calc(24px + var(--sb));width:216px;height:180px;pointer-events:none}#ldg button{width:72px;height:60px;border-radius:17px;background:#fff;font-size:20px;pointer-events:auto}#ldg [data-m=up]{left:72px;top:0}#ldg [data-m=left]{left:0;top:60px}#ldg [data-m=right]{left:144px;top:60px}#ldg [data-m=down]{left:72px;top:120px}#ldg button.y{background:var(--sun)}#duel.atbat.dgb #lme{right:auto;left:12px;margin:0;bottom:calc(216px + var(--sb))}
#duel.run.atbat #ltip{top:auto;left:12px;right:12px;margin:auto;bottom:calc(216px + var(--sb))}#duel.run #lgo{font-size:21px}#lgo:disabled{opacity:.4}
#ltip{position:absolute;left:12px;right:12px;margin:auto;width:fit-content;max-width:calc(100% - 24px);bottom:calc(166px + var(--sb));background:var(--ink);color:#fff;border-radius:9px;padding:2px 12px;font-weight:700;font-size:15px;text-align:center}
#lsay{position:absolute;left:0;top:0;max-width:min(260px,70vw);width:max-content;padding:6px 14px;background:#fff;border:3px solid var(--ink);border-radius:18px;font-weight:900;font-size:18px;line-height:1.3;text-align:center}#lme{position:absolute;left:12px;right:12px;margin:auto;width:fit-content;max-width:calc(100% - 24px);bottom:calc(206px + var(--sb));padding:6px 16px;background:#dff3ff;border:3px solid var(--ink);border-radius:18px;font-weight:900;font-size:19px;text-align:center}
#duel:not([hidden])~#toast{top:calc(118px + var(--st))}#duel:not([hidden])~#toast b{font-size:clamp(32px,10vw,54px)}
@media(orientation:landscape) and (max-height:560px){#lgo{width:104px;height:104px;font-size:25px}#ltip{bottom:auto;top:calc(118px + var(--st));left:10px;margin:0}#lme{bottom:calc(48px + var(--sb))}#duel.atbat #lta,#duel.atbat #lst{right:calc(max(16px,env(safe-area-inset-right,0px)) + 116px);width:104px}#duel.atbat #lta{bottom:calc(34px + var(--sb))}#duel.atbat #lst{bottom:calc(108px + var(--sb))}#duel.atbat #lme{right:270px}#lch{bottom:calc(10px + var(--sb));width:min(640px,calc(100% - 24px))}#lch.w3{grid-template-columns:1fr 1fr}#lch.w3 p,#lch.w3 u,#lch.w3 .q{grid-column:1/-1}#lch button{min-height:48px}#duel:not([hidden])~#toast,#duel.who:not([hidden])~#toast{top:calc(8px + var(--st));left:350px;right:122px}#duel:not([hidden])~#toast b{font-size:30px}}
`;document.head.append(css);
const el=document.createElement('div');el.id='duel';el.hidden=true;el.innerHTML=`<div id="lhit"></div><div id="lsb" class="box"><div id="lbt" hidden></div><div id="lsc"></div><svg viewBox="0 0 58 54"></svg><div id="lcn"></div></div><div id="lop" class="box"></div><div id="lsay" hidden></div><div id="lme" hidden></div><div id="ltip" hidden></div><div id="lbar" hidden><b>準</b><i></i></div>
<div id="lpt" hidden role="group" aria-label="球種"></div><div id="ldg" hidden><button class="lb" data-m="up">跳</button><button class="lb" data-m="left">左閃</button><button class="lb" data-m="right">右閃</button><button class="lb" data-m="down">蹲</button></div><div id="lth" hidden></div><div id="lpad" hidden><button class="lb" data-n="2">二壘</button><button class="lb" data-n="3">三壘</button><button class="lb" data-n="1">一壘</button><button class="lb" data-n="0">不傳</button><button class="lb" data-n="4" hidden>本壘</button></div><button class="lb" id="lta" hidden>挑釁</button><button class="lb" id="lst" hidden>盜壘</button><button class="lb" id="lgo" hidden>揮棒</button><div id="lcg" hidden role="group" aria-label="打擊圈大小"><button data-d="-1" aria-label="打擊圈變小">－</button><span><i></i></span><button data-d="1" aria-label="打擊圈變大">＋</button><b>打擊圈大小</b></div><div id="lch" hidden></div>`;$('hud').before(el);
const vis=(id,v)=>{if($(id).hidden===!!v)$(id).hidden=!v},txt=(e,s)=>{if(e.textContent!==s)e.textContent=s};

/* ==================== 角色和場上物件 ==================== */
const own=new T.Group();own.visible=false;S3.add(own);
const arm=[guy(1,0),guy(0,0)],hitter=guy(1,1),mask=guy(0,2);// 對方投手、我方投手、對方打者、你（捕手，從上方看時）
arm.forEach(q=>q.G.scale.setScalar(1.55));hitter.G.scale.setScalar(1);mask.G.scale.setScalar(1.05);
const stick=new T.Group();hitter.AR.add(stick);stick.position.set(.06,-.47,.04);{const m=DG.kit.tool('bat',stick);m.position.y=.55;m.scale.setScalar(1.15);m.visible=true}
{const m=DG.kit.tool('mask',mask.B);m.position.set(0,1,.3);m.visible=true;
 bake([[at(sph(.2).scale(1,1.1,.55),.06,-.56,.05),'#e0873d'],[at(sph(.11).scale(1,1,.4),.06,-.58,.16),'#b8642a']],.03,mask.AR)}/* 面罩和手套 */
const clone=(p,n)=>{const a=[p];for(let i=1;i<n;i++){const G=p.G.clone(true);S3.add(G);a.push({G,legs:[G.children[0],G.children[1]]})}return a};
// 進場時才建立，沒玩這兩個模式的人不用多花時間
let teams=null;const crew=()=>teams??=[{F:clone(person('#f0432f','#f6e7d2','#b32614',1),13),R:clone(person('#ffffff','#fffdf2','#1d62d8'),4)},{F:clone(person('#ffffff','#fffdf2','#1d62d8',1),13),R:clone(person('#f0432f','#f6e7d2','#b32614'),4)}];
let RND=0;/* 圓形場（板球日）：沒有界外，外野多四個人，FP 從 9 個變 13 個 */const FP=[...HOMEP.map(p=>[...p]),...['LF','CF','RF'].map(k=>[POS[k].r*Math.sin(POS[k].a*Math.PI/180),POS[k].r*Math.cos(POS[k].a*Math.PI/180)])],FP0=FP.slice(6),round=a=>{RND=a?1:0;FP.splice(6,99,...(a||FP0).map(p=>[...p]))};
const top=(g,c,o=1,r=20)=>{const m=new T.Mesh(g,flat({color:c,transparent:true,opacity:o,depthTest:false,depthWrite:false,side:T.DoubleSide}));m.renderOrder=r;own.add(m);return m};
const ZN=CFG.zone,zone=new T.Group();own.add(zone);{const h=ZN.hi-ZN.lo,c=(ZN.hi+ZN.lo)/2,ln=(x,y,w,t,o)=>{const m=top(new T.PlaneGeometry(w,t),'#ffffff',o,18);zone.add(m);m.position.set(x,y,0)};for(const s of[-1,1]){ln(s*ZN.w,c,.018,h+.018,.95);ln(0,c+s*h/2,ZN.w*2,.018,.95);ln(s*ZN.w/3,c,.007,h,.45);ln(0,c+s*h/6,ZN.w*2,.007,.45)}}
const pci=top(new T.RingGeometry(.86,1,40),'#17324a',1,22),pci2=top(new T.RingGeometry(.9,.97,40),'#ffd23e',1,23),pcd=top(new T.CircleGeometry(.09,16),'#ffd23e',1,23),hint=top(new T.RingGeometry(.88,1,40),'#ff5a45',1,21),spot=top(new T.CircleGeometry(.05,20),'#ff5a45',.95,24),spotO=new T.Mesh(new T.RingGeometry(.044,.062,28),new T.MeshBasicMaterial({color:'#17324a',depthTest:false,transparent:true}));spotO.renderOrder=25;spot.add(spotO);/* 進壘位置，判決後才出現。沒有紅圈時用白點加深藍框，才不會看成紅圈 */
const ball=X.ball.clone(true),trl=new T.Mesh(X.trl.geometry,flat({color:'#ffffff',transparent:true,opacity:.5,depthWrite:false})),shd=new T.Mesh(new T.CircleGeometry(1,20),flat({color:'#1d5a2a',transparent:true,opacity:.5,depthWrite:false}));shd.rotation.x=-Math.PI/2;own.add(ball,trl,shd);
const mitt=X.mitt.clone(true),hand=X.hand.clone(true);own.add(mitt,hand);
// 我們是藍莓隊，手套袖子從紅色換成藍色
{const red=new T.Color('#ff5a45'),blu=new T.Color('#1d62d8');for(const q of[mitt,hand])q.traverse(m=>{const a=m.geometry?.attributes.color;if(!a)return;m.geometry=m.geometry.clone();m.geometry.userData={};/* 不能共用，不然賽季換球隊顏色時會拿到原本的紅色 */const c=m.geometry.attributes.color;for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-red.r)+Math.abs(c.getY(i)-red.g)+Math.abs(c.getZ(i)-red.b)<.02)c.setXYZ(i,blu.r,blu.g,blu.b)})}
const mate=guy(0,3);mate.G.scale.setScalar(1.5);
const hand2=hand.clone(true);own.add(hand2);
const ringG=new T.Mesh(new T.RingGeometry(.86,1,40),flat({color:'#ffd23e',transparent:true,depthWrite:false}));ringG.rotation.x=-Math.PI/2;own.add(ringG);
/* 第一人稱的球棒和雙手 */
const club=new T.Group();bake([[sweep([[0,-.1,0],[0,.3,0],[0,.55,0],[0,.92,0]],[.022,.052],.05,{m:12,n:22}),'#e8b266'],[at(sph(.034).scale(1,.5,1),0,-.1,0),'#c98a3c'],[at(sph(.055).scale(1.05,.85,1.1),0,-.02,0),'#ffffff'],[at(sph(.055).scale(1.05,.85,1.1),0,.075,0),'#ffffff'],[sweep([[.01,-.03,.04],[.1,-.16,.2],[.2,-.36,.42]],[.045,.07],.05),'#1d62d8'],[sweep([[-.01,.06,.04],[-.06,-.1,.22],[-.04,-.32,.46]],[.045,.07],.05),'#1d62d8']],.007,club);own.add(club);

/* ==================== 狀態 ==================== */
let on=false,M='menu',S=null,phase='',ph=0,A=null,P=null,H=null,W=null,brawl=null,flash=0,shake=0,quiet=0;
const bat=()=>opt.side==='bat',pit=()=>opt.side==='pit',dif=X.dif,byD=X.byD,cur={x:0,z:.92},keys=()=>X.stick(),swing={t:9,x:0,z:0};
let armQ=arm[0],eT=0,drag=null;
// 現在的打者和投手是左是右。flip 把角色左右翻面，帽子上的字不翻
const sB=()=>A?handB(A.who):cg()?X.mo.hb||1:1,sP=()=>S?handP(pit()&&S.me||S.arm?.n||''):1,hdE=()=>S?.tut||!A||!S?.arm?1:1-CFG.hand.edge*sB()*sP(),/* 生涯的打擊圈（X.mo.ringR）看和對手平均差多少，左右投調整後也不超過最小和最大 */batR=()=>cg()?X.mo.ringR:(X.mo.ringR?cl(X.mo.ringR*hdE(),...X.mo.ringL):byD(CFG.bat.r)*hdE())*(rl('eye')||1)*(bat()&&S?.eye||1),/* 賽季的腳程：換來的球員和小事件，照跑者的名字查，-1 到 1 */legN=n=>bat()&&S?.legs?(S.legs[n]||0)+(S.legs['*']||0):0,stK=r=>(X.mo.steal||1)*(1+.16*legN(S?.rn?.[r-1]));
/* 人偶面向自己的 +z，模型裡拿球和拿球棒的那隻手其實是左手，所以右投右打（h=1）要鏡射，左投左打才照原樣 */
const flip=(q,h)=>{const k=q.G.scale;k.x=-Math.abs(k.x)*h;for(const m of q.C.children)if(m.geometry?.type==='PlaneGeometry')m.scale.x=-h},
 // 揮棒時身體轉的角度（右打）：先看投手，往捕手那邊收一點，再經過本壘板轉向投手。左打乘 -1
 swF=u=>u<.3?1.9-u*3:1+(u-.3)*4.6;
const clear=()=>{vis('lcg',cg()&&bat());/* 調打擊圈的按鈕只有練習場有 */el.classList.toggle('atbat',bat());$('lgo').classList.remove('dg');$('lta').classList.remove('u','hot');el.classList.toggle('dgb',!!rl('dodge'));el.classList.remove('run');$('lgo').disabled=false;$('ltip').classList.remove('hi');for(const i of['comp','lgo','lta','lst','lth','ldg','lpad','lch','lpt','lbar','ltip','lsay','lme'])vis(i,0)};
const go=p=>{phase=p;ph=0};
const shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const base=()=>({n:0,pts:0,sum:[0,0,0],low:{v:999},outs:0,bases:[0,0,0],us:0,opp:0,inn:1,news:[],st:{},hbp:0,line:US.slice(0,9),bench:US.slice(9,9+CFG.bench),ord:0,rage:0,used:[]});
// ev 是最近發生的大事，下一次開口時會講到
// 賽季的球隊和球場特色，在 traits.js；其他模式是 1 或 0
const fx=(k,d=1)=>S?.fx?.[k]??d;
// 賽季的特殊賽規則，在 special.js；其他模式都沒有
const rl=k=>S?.rl?.[k],big=()=>rl('big'),dk=(s=bat()?1:0)=>S?.dzk?.[s]??1,/* 容易失誤的日子（大球日、禁止揍人日）：[飛球, 滾地球, 電腦] */slack=()=>rl('big')||rl('er'),oops=i=>!!slack()&&luck(slack()[i]),foeEr=()=>slack()?oops(2):bat()&&game()&&!S.tut&&!S.db&&!S.sw&&!rl('rnd')&&luck(S.ger||CFG.err),/* 禁止揍人日大家耐心都有限：嗆聲加倍。S.rage 是對方投手的火氣，S.heat 是我們的 */sayK=()=>rl('mad')?.say||1,hitK=()=>rl('mad')?.hit||1,umpC=()=>rl('ump')?{...CFG.ump,...rl('ump')}:CFG.ump,
  ragR=()=>rl('mad')?(bat()?S.rage:S.heat)||0:0,armV=()=>CFG.cat.arm*(big()?.85:rl('rnd')?1.45:1),dzAt=i=>!!S.dzr&&S.rn?.[i]===S.dzr,
  // 大球日倒地的守備員（FP 的編號）。投手和捕手倒地時有人代替，所以不算少一個人
  dnI=()=>S?.dn??-1,gone=i=>i===dnI()&&i!==4&&i!==5,NBR=[1,3,3,2,3,0,7,6,7],lyP=i=>i===4?[2.3,17.2]:i===5?[1.7,-2.4]:FP[i];
const outW=()=>S.bk!==undefined&&rl('outs')?(S.bk+S.outs)+'／'+rl('outs')+' 出局':['無人','一','兩'][S.outs]+'出局';
// 禁止揍人日：先動手的隊扣一分，us 是 1 表示我們先動手。回傳要告訴玩家的話
function pen(us){if(!rl('pen'))return[];const k=us?'us':'opp';S[k]--;S.pn[us?0:1]++;if(k===side())S.r0--;hud();return[(us?'我們':'對手')+'先動手，扣 1 分']}
let ev='';const EVK={hr:'hr',h:'hit',k:'k',sk:'k',cs:'cs',sb:'sb',sl:'slip',hbp:'slip',riot:'riot'};
const inc=(k,n=1)=>{S.st[k]=(S.st[k]||0)+n;if(n&&EVK[k]&&!(k==='h'&&ev==='hr'))ev=EVK[k];if(k==='oej')ev=''};
const gap=()=>S.us-S.opp,load=()=>S.bases.every(x=>x),luck=p=>Math.random()<p;
// 對手開口：h 是 1 由打者說，0 由投手說。先講剛發生的事，再看比數和死對頭，不然各隊講自己的特色
function foeSay(h){const ex=S.exn?.[h?A.who:S.arm?.n];if(ex&&luck(.75))return fresh(ex);/* 被你換走的人 */if(h&&A.who===S.rvn&&luck(.8))return fresh(S.rvs);const L=h?TK.BAT:TK.PITCH,t=S.tk||{},q=ev;ev='';if(q&&L[q]&&luck(.75))return fresh(L[q],t[q]);if(!h&&A.s===2)return fresh(L.two);if(h&&load()&&luck(.4))return fresh(L.load);if(S.riv&&luck(.25))return fresh(S.rvl&&luck(.6)?S.rvl:L.riv);if(Math.abs(gap())>=3&&luck(.3))return fresh(gap()<0?L.lead:L.trail);const own=h?t.h:S.trash;return own&&luck(.65)?fresh(own):fresh(L.any)}
// 我們的打者挑釁
// 賽季裝了嗆聲風格時，大多數的話都用那個風格講
const styL=(k,p=.85)=>{const l=S.sea&&X.smack?.(k)||[];const ok=l.length&&luck(p);if(A)A.sty=ok&&X.mo.sty||'';return ok?l:null},
/* 生涯補習班（spend.js）的嗆聲效果，嗆贏才有。S.sfe 是投手下一球會怎樣，nx 是 1 表示要等你下次上場 */
styDo=nx=>{const s=A.sty;A.sty='';if(!s||!game())return'';const q=S.sfe||={},w=nx?'下次第一球':'下一球';if(s==='cGran'){q.meat=1;return'投手愣住了，'+w+'會投到正中間'}if(s==='cCold'){q.cold=1;return'投手冷到發抖，'+w+'會變慢'}
  if(s==='cArt'){S.rage=Math.min(3,S.rage+1);return'投手聽不懂，所以更生氣'}if(s==='cRap'){S.rage=Math.min(3,S.rage+2);return'連嗆三句，投手火氣衝上去'}if(s==='cMas'){S.rage=3;S.ger=CFG.mas;S.mas=X.mo.masU=1;return'整個休息室都站起來，等一下守備會手忙腳亂'}return''},
 rap3=l=>{if(A.sty!=='cRap')return 0;const L=[l];while(L.length<3){const x=fresh(TK.CLASS.cRap.say);if(!L.includes(x))L.push(x)}toast('連嗆三句！',L,1500);return 1},
 umT=()=>!!X.mo.umpT&&(bat()?A.who:S.me)===X.mo.me,ufT=()=>S.tea?'主審偷偷對你笑':'主審不敢看你';
function ourSay(){const L=TK.TAUNT,y=styL('say');if(y)return fresh(y);if(A.s===2&&luck(.5))return fresh(L.two);if(S.uf>0&&!S.tea&&luck(.3))return fresh(L.ump);if(S.slip>0&&luck(.3))return fresh(L.slip);if(load()&&luck(.4))return fresh(L.load);if(S.riv&&luck(.3))return fresh(L.riv);if(Math.abs(gap())>=3&&luck(.3))return fresh(gap()>0?L.lead:L.trail);return fresh(L.any)}
// 蹲捕和投球時，打者上來先嗆一句，我們有時候回嘴
function chat(){if(!game()||S.tut||!S.sea&&S.n<1||!luck(.5))return;say(foeSay(1),1.7,1);if(rl('mad')&&luck(.6))S.heat=Math.min(3,(S.heat||0)+sayK());if(luck(.5))setTimeout0(.8,()=>{if(phase==='wait')me(fresh(styL('rep')||TK.REPLY[pit()?'pit':'cat']))})}
const PRAC={bat:{mix:{n:'混合練習',d:'各種球隨機出現，共 10 球'},fast:{n:'直球',d:'最快，抓準時機'},slider:{n:'滑球',d:'快到本壘時往右邊彎'},curve:{n:'曲球',d:'先高後低，掉很多'},change:{n:'變速球',d:'看起來像直球，慢很多'},eye:{n:'選球',d:'好壞球各半，壞球別揮'},dodge:{n:'閃手滑球',d:'球往你身上飛時按「閃！」'},angry:{n:'暴躁投手',d:'火氣全滿，失投和觸身球都多'},steal:{n:'盜壘',d:'投手抬腳就按「盜壘」'},ump:{n:'揍裁判',d:'邊邊角角的球，誤判就揍他'}},
 cat:{mix:{n:'混合練習',d:'各種狀況隨機出現，共 10 次'},steal:{n:'抓盜壘',d:'一有人起跑就傳過去'},pick:{n:'牽制跑者',d:'跑者離壘太遠，傳回去抓他'},bunt:{n:'短打和軟弱滾地球',d:'衝出去撿，選壘包傳'},pop:{n:'本壘高飛球',d:'追界外高飛球'},home:{n:'本壘觸殺',d:'接回傳球，觸殺跑者'},force:{n:'本壘雙殺',d:'滿壘，踩本壘再傳一壘'},dirt:{n:'擋地瓜球',d:'球快落地時按「擋球」'}},
 pit:{mix:{n:'混合練習',d:'各種狀況隨機出現，共 10 次'},line:{n:'強襲球',d:'球直接往你飛，接或閃'},grd:{n:'投手前滾地球',d:'衝上去撿，選壘包傳'},cov:{n:'補一壘',d:'跑去踩壘包接傳球'},ppk:{n:'牽制跑者',d:'離壘太遠就傳過去'},bak:{n:'補本壘後方',d:'隊友傳歪，去撿回來'},pup:{n:'小飛球',d:'把擋路的隊友踢開'},slip:{n:'手滑特訓',d:'每一球都會滑出去'},jdg:{n:'滿球數判決',d:'誤判成壞球就揍裁判'}}};
/* 生涯的打擊練習場（X.mo.cage）：沒有紅圈和觸身球、不算分數，一直投，打擊圈自己調。
   家門口的投手丘也借用這一套（MO.cage 是 2）：沒有打者，投進框框算好球，一直投 */const cg=()=>!!X.mo.cage;
const total=()=>cg()?Infinity:S.key==='mix'||bat()?10:6,game=()=>S.key==='g';

/* ==================== 流程 ==================== */
function begin(key){ev='';crew();timers=[];M='play';S={key,...base(),um:pick(UMPS)};A=P=H=W=null;if(pit())stand();X.enter('play');show('');toast('');clear();hideAll();eT=0;
  if(game()){S.arms=shuf(ARMS).slice(0,3);S.hits=shuf(HIT);S.cat=0;S.spare=US.slice(3,3+CFG.bench);if(pit()){S.spare=US.slice(9,9+CFG.pit.bench);S.fb=3;S.rosin=CFG.pit.rosin;S.me=US[0]}inning()}
  else{S.arm=pick(ARMS);S.hits=shuf(HIT);if(cg()&&pit())card('自己的投手丘',['沒有打者，也不算分數，想投多久就投多久。','選球種，點要投的位置，黃圈縮到跟藍圈一樣大時放手。'],4,nextP);else if(cg())card('打擊練習場',['沒有紅圈、沒有觸身球，也不算分數。','球種和球速每球隨機，揮完會告訴你太快還是太慢。','打擊圈的大小用左下角的按鈕調。'],4,nextP);else card(PRAC[opt.side][key].n+'練習',[PRAC[opt.side][key].d+'。',bat()?(key==='eye'?'壞球不揮也能拿分。':'紅圈是進壘點，圈圈縮到最小時揮棒。'):'每次 100 分，共 '+total()+' 次。'],4,nextP)}}
function card(h,l,t,f){go('card');clear();S.ct=t;S.cgo=f;$('sit').replaceChildren();for(const[k,s]of[['h2',h],...l.map(x=>['p',x])]){const n=document.createElement(k);n.textContent=s;$('sit').append(n)}const q=document.createElement('p');q.id='sitN';$('sit').append(q);$('sit').hidden=false;hud()}
function skip(){if(phase==='card'&&ph>.4)S.ct=0;else if(phase==='res'&&ph>.7)ph=99}
const setArm=()=>{armQ=arm[bat()?0:1];armQ.x=0;armQ.y=18.4;armQ.cur=[0,.18,0,.18,0,0,0,0,0,0]};
/* 一局：打者模式我們打下半局，捕手模式我們守上半局 */
function inning(){S.outs=0;S.bases=[0,0,0];S.turn=0;S.ros=0;S.max=pick(pit()?CFG.pit.turns:CFG.turns);if(bat()){const g=pick(CFG.opp);S.opp+=g;S.news.push(g?'對手先攻下 '+g+' 分':'對手沒有得分');if(S.inn>=CFG.innings&&S.us>S.opp){return over()}
    const a=S.fixArm||S.arms[Math.min(2,(S.inn-1)/3|0)];if(S.arm!==a){S.arm=a;S.rage=0;S.newArm=1}}
  else S.arm=OURS[Math.min(2,(S.inn-1)/3|0)];
  others(pick([0,1,1,2]),1);nextPA()}
const side=()=>bat()?'us':'opp',nm=()=>bat()?S.line[S.ord%9]:S.hits[S.ord%9].n;
// 滿壘擠回來的那一分要講清楚
/* 全壘打才得分日：不是靠全壘打回本壘就出局，所以跑者會停在三壘，後面的人跟著停。滿壘時打者又上壘，三壘的人被擠回本壘出局。
   mv 是 {從哪:想跑到哪}，0 是打者。回傳 [每個人實際停在哪, 三壘的人有沒有被擠出局] */
const hold=(B,mv)=>{const F=[3,2,1].filter(f=>B[f-1]),r={};if(mv[0])F.push(0);let c=4,o=0;if(F.length>3){o=1;r[3]=4;F.shift()}for(const f of F)c=r[f]=Math.min(mv[f]??f,c-1);return[r,o]},ROLL={1:2,2:3,3:4},spots=r=>{const n=[0,0,0];for(const f in r)if(r[f]<4)n[r[f]-1]=1;return n};
const foL=()=>A?.fo?(A.fo=0,['三壘跑者被擠回本壘，不是全壘打，出局']):[];
const squeeze=()=>A.fr?[bat()?'滿壘，擠回 1 分！':'滿壘，擠掉 1 分']:[];
/* 賽季和生涯要知道壘上是誰、誰得分：S.rn 是一二三壘的人，S.sc 是得分的人 [名字, 因為失誤, 當時的投手, 打者打進來的]。
   壘包或比數一變就呼叫，who 是剛上來的打者，outs 是哪幾個壘的人出局（0 是打者），err 是失誤 */
const batN=()=>A.rb||A.who;
function sync(who,outs=[],err=0){if(!S?.sea||!S.rn)return;if(who&&A.er)err=1;const on=[3,2,1].filter(f=>S.rn[f-1]).map(f=>[S.rn[f-1],f]);if(who)on.push([who,0]);
  const L=on.filter(x=>!outs.includes(x[1])),B=S.bases,k=Math.max(0,L.length-B.filter(Boolean).length),up=L.slice(0,k),st=L.slice(k),N=[0,0,0],k2=side(),n=S[k2]-S.r0;let j=0;for(const b of[2,1,0])if(B[b])N[b]=st[j++]?.[0]||'?';
  (S.sc||=[]).push(...up.slice(0,Math.max(0,n)).map(x=>[x[0],err,pit()?S.me:'',who?1:0]));S.r0=S[k2];S.rn=N;if(who){A.bto=outs.includes(0)?0:up.some(x=>!x[1])?4:N.indexOf(who)+1;A.bo=outs.length}}
function force(){forceB();if(A)sync(batN(),A.fo?[3]:[])}
function forceB(){const B=S.bases;if(B[0]&&B[1]&&B[2]&&rl('hro')){S.outs++;A.fo=1}else if(B[0]&&B[1]&&B[2]){S[side()]++;if(bat())inc('rbi');if(A)A.fr=1}else if(B[0]&&B[1])B[2]=1;else if(B[0])B[1]=1;B[0]=1}
// 不是你的打席快速帶過
function others(k,keep){let runs=0;const s=side(),a=S[s];while(k-->0&&S.outs<(keep?2:3)){const q=Math.random(),n=nm(),B=S.bases;S.ord++;let w;
    if(q<.7){S.outs++;w=pick(['三振','滾地球出局','飛球出局'])}else if(q<.8){force();w='保送'}else if(q<.94){S[s]+=B[2]+(B[1]&&Math.random()<.5?(B[1]=0,1):0);S.bases=[1,B[0],B[1]];w='一壘安打'}else if(q<.98){S[s]+=B[2]+B[1];S.bases=[0,1,B[0]];w='二壘安打'}else{S[s]+=1+B[0]+B[1]+B[2];S.bases=[0,0,0];w='全壘打'}
    if(w!=='三振'||S.news.length<2)S.news.push(n+w)}
  return S[s]-a}
const basesT=B=>S?.sw?S.sw.t:B[0]&&B[1]&&B[2]?'滿壘':B.some(x=>x)?B.map((x,i)=>x?'一二三'[i]:'').filter(Boolean).join('、')+'壘有人':'壘上無人';
// 捕手要有人在壘上才好玩：快速帶過前面的打席，帶到有跑者的情況
function seed(){const o=JSON.stringify([S.outs,S.bases,S.opp,S.ord,S.news]);for(let i=0;i<40;i++){others(pick([1,1,2,2,3]),1);if(S.bases.some(x=>x))return;[S.outs,S.bases,S.opp,S.ord,S.news]=JSON.parse(o)}}
/* 賽季：一次只打一個打席（或接一個打者），d 帶進比賽狀況和兩隊的人，打完呼叫 cb(S,A) */
function sea(d,cb){d={...d,sc:[],sbl:[],ejl:[]};if(!d.n)ev='';crew();timers=[];M='play';S={key:'g',...base(),...d,sea:cb};if(bat()||pit())S.um=umpNow(S.n);if(S.ko!==undefined)S.dn=S.ko;S.r0=S[side()];if(rl('hro'))hrOnly();A=P=H=W=null;X.enter('play');show('');toast('');clear();hideAll();eT=0;newPA();paCard()}
// 全壘打才得分日：分數只有在全壘打時才會增加
function hrOnly(){for(const k of['us','opp']){let v=S[k];Object.defineProperty(S,k,{get:()=>v,set:n=>{if(n<v||S.hrOn)v=n},enumerable:true,configurable:true})}}
const foes=()=>(S.them||THEM).filter(n=>!S.gone?.includes(n));// 被驅逐的人不會再出現
function nextPA(){S.turn++;if(!bat()&&!S.bases.some(x=>x)&&Math.random()<(pit()?.6:.85))seed();newPA();paCard()}
function paCard(){const d=S.us-S.opp,t=S.stl?`你站在${B4N[S.stl]}，前面的壘包沒有人。隊友${A.who}準備打擊，要不要偷跑？`:S.ko!==undefined?`你被大球砸暈，倒在原地。隊友會幫你守${A.who}這個打席，打完你就站起來。`:bat()?`輪到${A.who}（${LR(sB(),'打')}）打擊，對上${LR(sP(),'投')}${S.exn?.[S.arm.n]?'老隊友':''}${S.arm.n}（${S.arm.s}）。`:A.who===S.rvn?`⚡ 宿敵${A.who}上場（${LR(sB(),'打')}）。${S.rvd}`:`${S.exn?.[A.who]?'老隊友':'對手'}${A.who}上場（${LR(sB(),'打')}，${A.h.s}）。`;
  if(S.db)card(`全壘打大賽，出局 ${S.db[0]} / ${S.db[1]}`,[A.who+'目前 '+S.db[2]+' 支全壘打。沒打成全壘打就算一次出局，'+S.db[1]+' 次出局才結束。','剛好過牆的可能被外野手沒收。飛進看台的球迷會搶，不過常常漏接。'],S.n?3.2:6,ready);else card(outW()+'，'+basesT(S.bases),[S.inn+' 局'+half()+(S.news.length?'，'+S.news.slice(-3).join('、'):''),(d>0?'領先 '+d+' 分。':d<0?'落後 '+-d+' 分。':'目前平手。')+t+(bat()&&!S.stl&&S.ko===undefined&&S.rvc||'')],S.n?3.2:6,S.ko!==undefined?koGo:bat()?ready:pit()?pitTurn:catTurn);S.news=[];S.newArm=0}
// 客場先攻後守；wl 是對手一超前就輸的那半局
const half=()=>S.hf||(bat()?'下':'上'),beat=()=>!bat()&&S.wl&&S.opp>S.us;
function newPA(){setArm();A={who:nm(),no:S.ord%9+1,tot:bat()&&S.tot?.(nm()),h:S.hits[S.ord%9],b:rl('cnt')?.[0]||0,s:rl('cnt')?.[1]||0,dec:[],q:0,ta:0,vs:[],hd:[],opp0:S.opp,add:0,notes:[],np:0,last:''};if(pit())stand();cur.x=bx0();cur.z=.92}
function endPA(){if(!A.nob)S.ord++;if(S.sea)return S.sea(S,A);if(!game())return nextP();
  if(bat()&&S.inn>=CFG.innings&&S.us>S.opp){S.walk=WO[A.wo||A.end]||'再見勝利';return over()}
  if(S.outs<3){if(S.turn<S.max){others(pick([0,0,1]),0);if(bat()&&S.inn>=CFG.innings&&S.us>S.opp){S.walk='再見勝利';return over()}if(S.outs<3)return nextPA()}
    while(S.outs<3){others(1,0);if(bat()&&S.inn>=CFG.innings&&S.us>S.opp){S.walk='再見勝利';return over()}}}
  if(!bat()){// 換我們打
    if(S.inn>=CFG.innings&&S.us>S.opp)return over();const g=pick(CFG.ours);S.us+=g;S.news=[...S.news.slice(-1),g?'隊友攻下 '+g+' 分':'隊友沒有得分'];if(S.inn>=CFG.innings&&S.us>S.opp){S.walk='再見勝利';return over()}}
  if(S.inn>=CFG.innings&&S.us!==S.opp||S.inn>=CFG.extra)return over();S.inn++;inning()}
function nextP(){if(S.n>=total())return over();if(cg()&&pit()){S.outs=0;S.bases=[0,0,0];newPA();S.me=X.mo.me;S.own=X.mo.own;Object.assign(A,{k:'own',plan:[],pt:repN()[0],ks:[],qs:[]});return ready()}if(cg())S.arm={...(S.n&&S.n%10===0?pick(ARMS):S.arm),v:rnd(...CFG.cage.v)};S.outs=0;S.bases=[0,0,0];S.ord=S.n;
  let k=S.key;if(k==='mix'){if(!S.deck?.length)S.deck=shuf(cg()?Object.keys(PT).filter(k=>k!=='lob'):bat()?['fast','slider','curve','change','dodge']:pit()?['line','grd','cov','ppk','bak','pup','slip','line','grd','slip']:['steal','pick','bunt','pop','home','force','dirt','steal']);k=S.deck.pop()}S.k=k;
  if(bat()){S.rage=k==='angry'?3:0;newPA();if(cg())A.who=X.mo.me||A.who;if(k==='steal')S.bases=S.n%3===2?[0,1,0]:[1,0,0];return ready()}
  if(pit()){newPA();S.bases=k==='ppk'?pick([[1,0,0],[1,0,0],[0,1,0]]):k==='bak'?pick([[0,1,0],[1,1,0]]):k==='slip'?pick([[0,0,1],[0,0,1],[1,0,0]]):k==='grd'?pick([[0,0,0],[1,0,0],[0,0,1],[1,1,1]]):[0,0,0];S.outs=k==='grd'?1:0;A.k=k;if(S.tut)S.bases=[0,0,0];return ready()}
  newPA();S.bases=k==='steal'?pick([[1,0,0],[1,0,0],[0,1,0]]):k==='pick'?pick([[1,0,0],[0,1,0]]):k==='bunt'?pick([[0,0,0],[1,0,0],[1,1,0]]):k==='home'?[0,1,0]:k==='force'?[1,1,1]:k==='dirt'?[1,0,0]:[0,0,0];S.outs=k==='force'?1:0;A.k=k==='bunt'?pick(['bunt','drib']):k;if(S.tut){S.bases=k==='steal'?[1,0,0]:[0,0,0];if(k==='bunt')A.k='bunt'}ready()}

/* ==================== 投球 ==================== */
function pathOf(k,px,pz,T0,m=1){/* m 是變化量的倍數 */const slo=k==='lob';if(slo)T0*=1.4;const h=S?sP():1,b=[PT[k].b[0]*h*m,PT[k].b[1]*m],a=PT[k].a+(slo?1.9:0),x0=-.42*h,z0=2.3;return{k,px,pz,slo:slo?T0*.286:0,T:T0,t:0,at(u){const w=Math.pow(Math.max(0,u),2.4);let z=mix(z0,pz-b[1],u)+b[1]*w+a*4*u*(1-u);if(z<.06)z=.06+Math.abs(Math.sin((u-1)*30))*.12*(u>1?1:0);const q=PT[k].kn?PT[k].kn*Math.sin(u*Math.PI)*Math.sin(u*17+px*9):0;return[mix(x0,px-b[0],u)+b[0]*w+q,17*(1-u),z+q*.5]}}}
const wpick=w=>{let s=0;for(const k in w)s+=w[k];s*=Math.random();for(const k in w)if((s-=w[k])<=0)return k;return'fast'};
const inZone=(x,z,m=.04)=>Math.abs(x)<=ZN.w+m&&z>=ZN.lo-m&&z<=ZN.hi+m;
const edge=(x,z)=>Math.max(Math.abs(x)/ZN.w,Math.abs(z-(ZN.lo+ZN.hi)/2)/((ZN.hi-ZN.lo)/2));
function outside(m0=.1,m1=.3){const a=rnd(0,6.28),d=rnd(m0,m1),c=Math.cos(a),s=Math.sin(a),k=1/Math.max(Math.abs(c)/ZN.w,Math.abs(s)/.375);return[cl(c*(k+d),-.68,.68),cl(.925+s*(k+d),.16,1.75)]}
// 邊邊角角的球：in1 是有沒有進好球帶
function corner(in1){const e=in1?rnd(.74,.97):rnd(1.18,1.42),v=Math.random()<.5,s=pick([-1,1]),h=(ZN.hi-ZN.lo)/2,c=(ZN.hi+ZN.lo)/2;return v?[rnd(-.2,.2),c+s*h*e]:[s*ZN.w*e,c+rnd(-.25,.25)]}
function ready(){if(S.stl&&(A.np>1||A.end))return S.sea(S,A);if(hotTry())return;go('wait');clear();toast('');A.run=A.cs=null;A.wait=game()?1.5:1.2;hud();P=null;swing.t=9;if(pit())return pitReady();
  if(S.stl){vis('lst',1);txt($('lst'),'盜壘');$('lst').disabled=false;vis('ltip',1);txt($('ltip'),A.np?'最後一次機會，不跑就等隊友打':'投手抬腳的瞬間按「盜壘」');return}
  if(bat()){txt($('lta'),'挑釁');vis('lgo',1);txt($('lgo'),'揮棒');$('lgo').classList.remove('y');if(game()&&!S.db&&!S.tut&&(S.sea||S.n>0)&&luck(!A.np?.5:A.s===2?.25:0)){armQ.mood='smirk';say(foeSay(0),2.4)}vis('lta',game()&&!S.db);$('lta').disabled=A.ta>=CFG.bat.taunts;if(stR()){vis('lst',1);txt($('lst'),'盜壘');$('lst').disabled=false;if(!S.stip){S.stip=1;vis('ltip',1);txt($('ltip'),'投手抬腳的瞬間按「盜壘」，太早會被牽制')}}if(S.k==='ump'){vis('ltip',1);txt($('ltip'),'先別揮，覺得裁判看錯就揍他')}else if(DGB()){vis('ldg',1);dgAim();if(A.np<2){vis('ltip',1);txt($('ltip'),matchMedia('(pointer:fine)').matches?'出手前選好往哪閃（方向鍵），沒選就只能揮棒':'出手前選好往哪閃，沒選就只能揮棒')}}else if(S.n<1&&!A.np&&!stR()){vis('ltip',1);txt($('ltip'),matchMedia('(pointer:fine)').matches?'滑鼠移動瞄準，按一下揮棒':'拖曳畫面瞄準，圈圈縮到最小時揮棒')}}
  else{A.wait=A.vs.length||A.seen?1.2:1.9;if(!A.seen)chat();A.seen=1;const c=game()&&spare()>0&&!A.end&&!rl('dodge');vis('lta',c);if(c){txt($('lta'),'故意砸他');$('lta').disabled=false}
    if(S.n<2){vis('ltip',1);txt($('ltip'),{steal:'注意跑者，起跑就傳過去',pick:'注意跑者，離壘太遠就傳回去',dirt:'球快落地時按「擋球」'}[A.k]||'準備衝出去處理球')}}}
function throwIt(){go('wind');vis('ltip',0);vis('lta',0);if(pit())return pitThrow();if(DGB())return dgIn();let k,x,z,T0=byD(CFG.flight,X.mo.plv),hb=0,dirt=0,sl='';const D=CFG.rage,r=S.rage,fe=bat()&&!S.stl&&S.sfe||{};
  if(bat()){const a=S.arm;k=S.key==='g'||['eye','angry','dodge','steal','ump'].includes(S.k)?wpick(a.w):S.k;const q=Math.random(),meat=.07+D.meat*r;let ps=a.c-D.ball*r+(A.b===3?.16:0)-(A.s===2?.1:0);if(S.k==='eye')ps=.5;if(!game()&&S.k!=='eye'&&S.k!=='angry')ps=.85;
    // 手滑：砸到身體、砸到頭、飛過捕手頭頂、飛進我們休息區
    const ph0=S.db?0:game()?S.stl?0:(S.sea?CFG.slip.sea*fx('wet'):CFG.slip.bat)+D.hbp*r:S.k==='angry'?.2:S.k==='dodge'?.65:0;
    if((game()?S.n>0||A.np>1:1)&&Math.random()<ph0){const z0=Math.random();sl=game()?(z0<.42?'body':z0<.62?'head':z0<(S.sea?.68:.78)||S.dug?'over':'dug'):z0<.65?'body':'head';if(game()&&(sl==='body'||sl==='head')&&S.hbp>=CFG.bat.hbpMax)sl='over'}
    if(sl==='head'){hb=1;k='fast';x=rnd(-.12,.12);z=rnd(1.62,1.78)}else if(sl==='body'){hb=1;k='fast';x=rnd(-.45,-.28)*sB();z=rnd(1.02,1.3)}else if(sl){k='fast';x=rnd(-.5,.5);z=3.6}
    else if(q<(fe.meat?1:meat)){x=rnd(-.1,.1);z=rnd(.82,1.05)}else if(Math.random()<ps){x=rnd(-.27,.27);z=rnd(.6,1.25)}else[x,z]=outside(...(A.s===2?[.07,.2]:[.1,.32]));if(S.k==='ump'||game()&&!S.db&&!sl&&!fe.meat&&Math.random()<(S.sea?CFG.ump.seaEdge:CFG.ump.edge))[x,z]=corner(Math.random()<.5);/* 投手會挑邊邊角角，主審才有機會看錯 */if(S.tut){hb=0;sl='';k='fast';[x,z]=S.tut}
    if(rl('slow')&&!sl&&luck(rl('slow')))k='lob';T0*=(X.mo.eye||1)*PT[k].t/a.v/(1+D.speed*r)*(fe.cold&&!sl?CFG.cold:1);if((fe.meat||fe.cold)&&!sl){S.sfe={};A.cold=fe.cold;say(fe.cold?'哈…哈啾！':'我…我有吃飽啊',1.6)}else A.cold=0}
  else{const a=S.arm;k=pick(['fast','fast','slider','change','curve']);x=rnd(-.3,.3)-(rl('dodge')?.45*sB():0);/* 躲避球日是往打者身上丟 */z=rnd(.6,1.2);if(A.hb){hb=1;k='fast';x=-.8*sB();z=rnd(1.1,1.6);A.hb=0}else if(A.k==='dirt'){dirt=1;x=rnd(-.5,.5);z=.05}else if(RUNK(A.k))k='fast';else if(rl('slow')&&luck(rl('slow')))k='lob';
    T0*=PT[k].t/a.v/(1+D.speed*ragR())}
  P=pathOf(k,x,z,T0);if(sl==='dug')P=dugPath(-1,T0*1.25);P.sl=sl;P.hb=hb;if(bat()&&swing.t<.4)P.ew=1;P.an=A.pn=S.arm.n;P.dirt=dirt;P.zone=!dirt&&!sl&&!hb&&inZone(x,z);P.km=Math.round((X.mo.kmb||148)/Math.pow(PT[k].t,.75)*(bat()?S.arm.v:S.arm.v)*(1+D.km*(bat()?r:ragR()))*(P.slo?.4:1)/(bat()&&A.cold?CFG.cold:1)+rnd(-2,2));
  if(!bat()){P.ai={sw:hb||dirt||RUNK(A.k)?0:3};P.blk=0;if(dirt){vis('lgo',1);txt($('lgo'),'擋球');$('lgo').classList.remove('y')}}}
function taunt(){if(phase==='call'||phase==='jc')return umpGo();if(pit())return pitB();if(phase==='wait'&&!bat()&&A&&game()&&spare()>0&&!A.hb&&!A.end){A.hb=1;$('lta').disabled=true;vis('ltip',1);txt($('ltip'),'砸到人可能被驅逐，也可能打起來');return}if(phase!=='wait'||!bat()||S.db||A.ta>=CFG.bat.taunts||A.wait-ph<.15)return;A.ta++;inc('ta');$('lta').disabled=true;A.wait=ph+1.7;{const l=ourSay();if(!rap3(l))me(l)}const mad=Math.random()<.35+.6*S.arm.t+(A.sty==='cArt'?.3:0)+(X.mo.talk||0)*.4+(rl('mad')?.up||0);setTimeout0(.7,()=>{if(phase!=='wait')return;armQ.mood=mad?'angry':'smirk';say(mad?S.trash&&luck(.5)?fresh(S.trash):fresh(TK.PITCH.mad):fresh(TK.PITCH.calm),2);if(mad){S.rage=Math.min(3,S.rage+sayK());noise(200,1,.7,.03,.3);const t=styDo();if(t){vis('ltip',1);txt($('ltip'),t)}}hud()})}
let timers=[];const setTimeout0=(t,f)=>timers.push([t,f]);
function me(s){txt($('lme'),s);vis('lme',1);setTimeout0(1.6,()=>vis('lme',0))}
let sayS='',sayT=0,sayW=0;/* sayW 是 1 時由打者說 */const say=(s,t=1.5,w=0)=>{sayS=s;sayT=t;sayW=w};

/* ==================== 打者 ==================== */
/* ==================== 躲避球日 ====================
   只有好壞球的算法不一樣：丟到打者算好球，丟到頭算兩好球，躲開或丟偏是壞球。球打出去以後全部照平常（作者定的）。
   打擊是打擊區裡的第一人稱，投球是投手丘上的第一人稱 */
const DGB=()=>!!rl('dodge')&&bat(),DGP=()=>!!rl('dodge')&&pit()&&A?.k==='dgb'&&['wait','fly','call'].includes(phase),bx0=()=>DGB()?-.85*sB():0;
const SPOT={head:[0,1.62],left:[-.42,1.12],right:[.42,1.12],legs:[0,.42]},SAFE={head:'down',left:'right',right:'left',legs:'up'};
/* 閃哪邊要在投手出手前決定，出手前都可以改；沒選的話，出手後就只能揮棒（作者定的）。
   S.tg 是這球真正要丟的地方，S.tl 是投手出手前瞄的地方，有時候是騙人的。S.dm 是選好的閃法 */
const dgPick=()=>{const q=Math.random();return q<.22?'head':q<.47?'left':q<.72?'right':'legs'};
function dgAim(){S.dm='';S.tg=dgPick();S.tl=S.tg;if(luck(byD(CFG.dodge.bluff)))while(S.tl===S.tg)S.tl=dgPick();dgPad()}
const dgPad=()=>{for(const b of $('ldg').children)b.classList.toggle('y',b.dataset.m===S.dm)};
// 對手把球丟過來
function dgIn(){const C=CFG.dodge,g=S.tg||dgPick(),w=luck(C.wide),p=SPOT[g],X0=bx0(),lost0=S.dgr??0,s=w?(p[0]<0?-1:p[0]>0?1:pick([-1,1])):0,
  T0=byD(C.T)*C.ramp**A.b*C.hot**Math.min(8,lost0)/(1+.05*S.rage)*rnd(.96,1.06);P=pathOf('fast',X0+p[0]+s*rnd(.62,.85)+rnd(-.05,.05),p[1]+rnd(-.05,.05),T0);Object.assign(P,{db:g,wide:w,mv:'',an:A.pn=S.arm.n,zone:w?0:1,km:Math.round(108/T0*rnd(.97,1.03)),sl:'',hb:0})}
function dMove(m){if(phase==='run')return runDodge(m);if(!DGB()||!['wait','wind'].includes(phase)||!m)return;S.dm=S.dm===m?'':m;dgPad();sfx('drop')}
// 出手的瞬間：有選就照選的閃，沒選就只剩揮棒
function dgGo(){P.mv=S.dm;P.mt=0;vis('ldg',0);if(P.mv){sfx('throw');vis('lgo',0)}}
// 沒有揮棒的球：躲對了是壞球，沒躲開是好球
function dgCross(){A.np++;const hit=!P.wide&&P.mv!==SAFE[P.db];A.dec.push(hit?0:1);if(hit){flash=.9;shake=.45;sfx('bat');sfx('drop');if(P.db==='head')clank();return pitchEnd('take')}
  if(!S.bases.some(x=>x)||!luck(CFG.dodge.pb))return pitchEnd('ball',P.mv&&!P.wide?'閃開了':'丟偏了');
  const B=S.bases,r=B[2],h=rl('hro');if(h)S.bases=spots(hold(B,ROLL)[0]);else{S.us+=r;if(r)inc('gift');S.bases=[0,B[0],B[1]]}sync();sfx('drop');cheer(.7);const won=wins();P.tt='捕手漏接！';pitchEnd('slip','',[r?h?'三壘跑者不敢回本壘，會出局':'三壘跑者回來得分！':'跑者往前一個壘包']);if(won)A.end='wp'}
$('ldg').onpointerdown=e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();X.snd();dMove(b.dataset.m)};
/* 換你投球：拖曳瞄準，按住蓄力，放開丟出去 */
const HX=()=>-1.15*sB(),PM={up:'跳',down:'蹲',left:'閃',right:'閃'};
function dgReady(){if(!W)stand();if(!A.seen){stand();chat();A.seen=1;A.fake=1}A.d={ax:A.d?.ax||0,az:A.d?.az||1.35,ch:0,hold:0,mv:'',mt:0,fool:0};const b=$('lgo');vis('lgo',1);txt(b,'按住');b.classList.remove('y');vis('lta',A.fake);txt($('lta'),'假動作');$('lta').disabled=false;hud();
  if(A.np<2){vis('ltip',1);txt($('ltip'),matchMedia('(pointer:fine)').matches?'滑鼠瞄準，按住蓄力，放開丟出去':'拖曳瞄準，按住蓄力，放開丟出去')}}
const dgHold=()=>{const d=A?.d;if(!DGP()||phase!=='wait'||!d||d.hold||ph<.25)return;d.hold=1;d.ch=0;txt($('lgo'),'放開！');vis('ltip',0)};
function dgFake(){const d=A?.d;if(!DGP()||phase!=='wait'||!A.fake||d.hold)return;A.fake=0;d.arm=.45;vis('lta',0);sfx('throw');if(luck(CFG.dodge.fool)){d.fool=.9;d.mv=pick(['up','left','right','down']);d.mt=0;toast('騙到了！',['趁現在丟'],700)}else toast('他沒上當',[],600)}
function dgThrow(){const d=A?.d;if(!d?.hold||phase!=='wait')return;d.hold=0;const C=CFG.dodge,c=d.ch>1?Math.max(.35,2-d.ch):d.ch,z=.04+.12*c+(d.ch>1?.12:0),a=rnd(0,6.28),r=z*Math.sqrt(Math.random()),x=d.ax+Math.cos(a)*r,y=Math.max(.1,d.az+Math.sin(a)*r);
  P=pathOf('fast',x+HX(),y,mix(C.thr[0],C.thr[1],c));P.e=[x,y];P.pw=c;P.sl='';d.mv='';d.plan=0;d.sw=0;const w=dgAt(P.e,''),slow=d.fool>0;W.t=0;W.has=0;W.th=.001;go('fly');sfx('throw');vis('lgo',0);vis('lta',0);
  // 打者也是出手前就決定往哪閃，沒決定的就站著或揮棒；剛被假動作騙到就猜不到
  if(!w){if(luck(.2))d.plan=[pick(['left','right','up','down']),0]}else if(!slow&&luck(C.swing))d.sw=1;else if(luck(slow?.12:cl(byD(C.ai)-c*.3+(w==='head'?.1:0),.1,.9)))d.plan=[w==='body'?(x<0?'right':'left'):w==='legs'?'up':'down',0];else d.plan=['',9]}
// 球打到打者哪裡；m 是他正在做的動作
function dgAt(e,m){const dx=m==='left'?-1.05:m==='right'?1.05:0,up=m==='up'?1.05:0,dn=m==='down'?.52:1,x=e[0]-dx,z=(e[1]-up)/dn;return z<0?'':hyp(x,z-2.3)<.5?'head':Math.abs(x)<.66&&z>.85&&z<1.85?'body':Math.abs(x)<.44&&z<=.85?'legs':''}
function dgTick(){const d=A.d,C=CFG.dodge,k=keys();d.arm=(d.arm||0)-DT;d.fool-=DT;d.mt+=DT;if(phase==='wait'){if(!drag&&(k[0]||k[1])){d.ax+=k[0]*DT*1.8;d.az+=k[1]*DT*1.8}d.ax=cl(d.ax,-1.5,1.5);d.az=cl(d.az,.1,3);if(d.mv&&d.mt>.62)d.mv='';if(d.hold&&(d.ch+=DT/C.charge)>1.6)dgThrow();$('lgo').classList.toggle('y',d.hold&&d.ch>.75&&d.ch<=1)}
  else if(phase==='fly'){W.t+=DT;P.t+=DT;if(d.plan&&P.t>=d.plan[1]){d.mv=d.plan[0];d.plan=0}if(P.t>=P.T*.95&&!P.cr){P.cr=1;pitCross()}}}
// 這一球的結果。回傳 1 是打進場內，接著照平常的投手守備
function dgOut(){const d=A.d,C=CFG.dodge,w=dgAt(P.e,d.sw?'':d.mv);d.hit=0;
  if(d.sw&&w&&luck(C.hit)){if(!luck(C.foul)){A.k=pitPick();return 1}if(A.s<2)A.s++;d.foul=1;sfx('bat');go('call');toast('界外球',[],1000);hud();return 0}
  if(w){d.hit=w;sfx('bat');sfx('drop');if(w==='head')clank();burst(HX()+P.e[0],.9,3,6,P.e[1]);A.s=Math.min(3,A.s+(w==='head'?2:1));cheer(.7);hud();if(A.s>=3){inc('sk');adv({},0);A.end='k';evDone([36,36,18],'三振！',w==='head'?'爆頭，算兩好球':'打中了');return 0}go('call');toast(w==='head'?'爆頭！':'打中！',[w==='head'?'算兩好球':'算好球'],1000);return 0}
  if(d.sw){A.s++;hud();if(A.s>=3){inc('sk');adv({},0);A.end='k';evDone([36,36,18],'三振！','揮空');return 0}go('call');toast('揮空！',['好球'],1000);return 0}
  A.b++;const m=d.mv?'他閃開了':'丟偏了';let L=[];const B=S.bases;if(B.some(x=>x)&&luck(C.pb+(P.pw>.8?.06:0))){const h=B[2]&&rl('hro'),r=adv(ROLL);sfx('drop');L=['捕手漏接，'+(h?'三壘跑者不敢回本壘':'跑者往前一個壘包'),...lost(r)]}else sfx('glove');hud();
  if(beat()){evDone([10,10,6],'捕手漏接！',...L);return 0}if(A.b>=4){const r=adv(HBM());A.end='bb';evDone([14,10,8],'保送…',...L,...lost(r));return 0}go('call');A.lg=L.length?.9:0;toast('壞球',[m,...L],L.length?1800:1000);return 0}
function dgDraw(){const d=A.d,L=sB(),q=hitter,m=phase==='call'&&d.hit?'':d.mv,e=(k,v)=>d[k]=(d[k]||0)+(v-(d[k]||0))*.35;e('x',m==='left'?-1.05:m==='right'?1.05:0);e('z',m==='up'?.74:0);e('sq',m==='down'?.48:0);const sw=phase==='fly'&&d.sw?cl((P.t-P.T+.13)/.2):0;
  q.x=HX()+d.x;q.y=.95;q.z=d.z;q.pose=d.hit&&phase==='call'?'fall':m==='up'?'jump':m==='left'||m==='right'?'dodge':'bat';q.mood=d.hit&&phase==='call'?'dizzy':phase==='fly'?'shout':'normal';q.face=m||d.hit&&phase==='call'?0:swF(sw)*L;stick.visible=!(d.hit&&phase==='call');stick.rotation.x=sw>0?2.9:.9;pose(q,.35);q.G.scale.y=1.42*(1-d.sq);
  if(phase==='call')return;const f=phase==='fly',x=HX()+(f?P.e[0]:d.ax),z=f?P.e[1]:d.az,c=d.hold?d.ch:0;for(const o of[hint,pcd]){o.visible=true;o.position.set(x,z,-.95)}hint.material.opacity=1;hint.scale.setScalar(f?.2:.36*(1-.45*Math.min(1,c))+(c>1?.25*(c-1):0));hint.material.color.set(c>1?'#c43524':c>.75?'#35c96b':'#ff5a45');pcd.scale.setScalar(1)}
function swingNow(){if(S?.stl)return;if(DGB()){if(phase!=='fly'){if(S.dm&&['wait','wind'].includes(phase))dMove(S.dm);return}if(P?.mv)return}if(bat()&&phase==='fly'&&P.cue)return dodge();if(!bat()||swing.t<.5||!['wait','wind','fly'].includes(phase))return;swing.t=0;swing.x=cur.x;swing.z=cur.z;sfx('throw');/* 投手開始投了，按了就算揮棒（作者定的） */if(phase==='wind'){P.ew=1;if(X.mo.nohint)me('揮太快！')}if(phase==='fly'&&!P.sw)P.sw={t:P.t+CFG.bat.lead,x:cur.x,z:cur.z}}
// 對方手滑：看到球往身上飛，按鍵變成「閃！」
function dodge(){if(P.dg||P.sw)return;P.dg=P.t;sfx('throw');$('lgo').classList.remove('dg')}
function cueDodge(){P.cue=1;const b=$('lgo');vis('lgo',1);txt(b,'閃！');b.classList.add('y','dg');vis('ltip',0);toast('小心！',[],500);noise(900,4,.5,.01,.15)}
// 投手手滑的次數：前兩次裁判說很正常，第三次警告，第四次驅逐
const UMP=['球比較滑，很正常','本聯盟的球真的很滑','第三次了，警告！','滑太多次了，驅逐出場！'];
function armSlip(){if(!game())return[];S.slip=(S.slip||0)+1;inc('asl');hud();if(rl('fre'))return[];const n=Math.min(4,S.slip),L=['裁判：'+UMP[n-1]];if(S.slip>=CFG.slip.eject){const o=S.arm.n;S.arm=S.fixArm={...WILD,n:S.wild&&S.wild!==o?S.wild:S.wild2||(o===WILD.n?'橄欖':WILD.n)};S.slip=0;S.rage=0;inc('oej');L.push(o+'被驅逐，換'+S.arm.n+'上來投');noise(2600,8,.8,.02,.5)}return L}
function batSlip(){A.np++;const B=S.bases,d=P.sl==='dug',on=B.some(x=>x);if(rl('hro'))S.bases=spots(hold(B,ROLL)[0]);else{S.us+=B[2];if(B[2])inc('gift');S.bases=[0,B[0],B[1]]}sync();if(d){S.dug=1;sfx('drop')}A.dec.push(1);const won=wins();
  const mv=on?[B[2]?rl('hro')?'三壘跑者不敢回本壘，會出局':'三壘跑者回來得分！':'跑者往前一個壘包']:[],L=won?[]:armSlip();if(d&&!won&&game()&&(S.sea?left():S.bench.length)>0&&Math.random()<CFG.slip.riot)return batRiot(mv,L);
  pitchEnd('slip','',[d?pick(DUGL):'球飛過捕手頭頂',...mv,...L]);if(won)A.end='wp'}
// 球砸進休息區，板凳清空：帶頭的是板凳球員，打完被驅逐，打者留在原地繼續打
function riotGo(who){clear();A.riot=1;toast('板凳清空！',[who+'第一個衝出去',...pen(bat())],1700);cheer(1);noise(500,.6,1,.1,1.4);inc('riot');go('riot')}
function batRiot(mv,sl){const o=S.bench[0],a0=P.an;A.run=null;hud();riotGo(o);A.go2=()=>fight((X.mo.me?[X.mo.me,o,...S.line.filter(n=>n!==X.mo.me)]:[o,...S.line]).slice(0,6),[a0,...foes().filter(n=>n!==a0)].slice(0,6),r=>{A.riot=0;P.rd=1;const st=stays(r,0,o);if(!st)S.bench.splice(S.bench.indexOf(o),1);if(S.sea&&!X.mo.me&&!rl('fre')){S.out++;(S.ejl||=[]).push(o)}/* 生涯是玩家自己上去打，S.out 只算玩家被驅逐 */const L=[...mv,st?o+'沒倒下，回到板凳':o+bye()+'，不能再上場',...sl.slice(1)];
  if(r.win&&S.arm.n===a0&&!stays(r,1,a0)){S.slip=0;S.arm=S.fixArm={...WILD,n:(S.wild===a0&&S.wild2)||S.wild||WILD.n};L.push('投手也打到退場，換上'+S.arm.n)}S.rage=0;setArm();bonus(Math.round(r.perf*.5),'打架');inc('win',r.win?1:0);if(X.mo.me)inc('bp',brawlPt(r));else if(S.sea)(S.bj||=[]).push([o,brawlPt(r)]);
  A.rt=r.win?'打贏了！':r.tie?'打成平手':'打輸了…';pitchEnd('slip','',[...L,...ptL(r)]);A.rt=''})}
/* 禁止揍人日：有人氣到頭上冒煙。w 是 0 我們的隊友，2 秒內按「拉住他」就沒事；1 是對手，他們的隊友一半機會拉住他。每隊一場最多幾次和機率在 special.js 的 mad，火氣越高越容易冒煙 */
const HOT=['hot','hotd'];
function hotTry(){if(!rl('pen')||A.hot||A.end||!game()||!bat()&&!pit()||pit()&&S.fb<1)return false;const ok=left()>0,C=rl('mad'),hp=r=>luck(C.hot+.05*(r||0)),w=ok&&S.hot[0]<C.max&&hp(S.heat)?0:bat()&&ok&&S.hot[1]<C.max&&hp(S.rage)?1:-1;if(w<0)return false;
  A.hot=1;S.hot[w]++;const o=w?pick(foes().slice(1,9)):bat()?S.bench[0]:pick(S.line.filter((n,i)=>i!==S.at.DH&&i!==S.at.C));H={hot:1,w,o,go:w?luck(.5):0,x:cam.aspect<.8?(w?1.35:-1.35):Math.min(4.8,cam.aspect*2.6),y:bat()?8.5:10};go('hot');clear();P=null;
  toast(o+(w?'氣到冒煙了！':'頭上冒煙了！'),[w?'他先動手，對手就扣 1 分':'快拉住他，先動手會扣 1 分'],1900);if(!w){vis('lgo',1);txt($('lgo'),'拉住他');$('lgo').classList.add('y')}return true}
function hotHold(){if(phase!=='hot'||H.w)return;H.ok=1;sfx('glove');toast('拉住了！',[H.o+'：「好啦，我冷靜」'],1300);vis('lgo',0);go('hotd')}
function stepHot(){if(phase==='hotd'){if(ph>1.3){H=null;ready()}return}if((H.sm=(H.sm||0)-DT)<=0){H.sm=.16;burst(H.x+rnd(-.15,.15),H.y,1,0,2.9)}
  if(ph<2)return;if(H.w&&!H.go){toast('他被隊友拉住了',[H.o+'：「放開我！」'],1300);return go('hotd')}hotGo()}
function hotGo(){const{o,w}=H,me0=bat()?A.who:S.me,x=bat()?S.arm.n:A.who;clear();toast(w?H.o+'衝過來了！':'沒拉住！',[o+'先動手',...pen(!w)],1500);cheer(1,w);noise(500,.6,1,.1,1.2);inc('riot');if(!w)S.heat=0;/* 打過一架氣就消了 */A.go2=()=>fight([w?me0:o,...S.line.filter(n=>n!==(w?me0:o)&&n!==me0),me0].slice(0,6),[w?o:x,...foes().filter(n=>n!==(w?o:x))].slice(0,6),r=>{
    let L;if(w)L=o+'被驅逐';else if(bat()){S.bench.splice(S.bench.indexOf(o),1);S.out++;(S.ejl||=[]).push(o);L=o+'被驅逐，不能再上場'}else L=o+'被驅逐，換'+relieve(o)+'上場';if(w)(S.gone||=[]).push(o);
    if(pit()){stand();S.fb--}else setArm();inc('win',r.win?1:0);(S.bj||=[]).push([w?me0:o,brawlPt(r)]);hud();toast(r.win?'打贏了！':r.tie?'打成平手':'打輸了…',[L,...ptL(r)],2200);H={hot:1,done:1};go('hotr')});go('hotg')}
function hotDraw(){if(!H?.hot||H.done||!['hot','hotd','hotg'].includes(phase))return;const q=H.w?hitter:mate,run=phase==='hotg',u=run?cl(ph/1.2):0;q.G.scale.setScalar(H.w?1.35:1.5);if(H.w)flip(q,1);const tx=bat()&&!H.w?0:-.6,ty=bat()&&!H.w?17:1.5;/* 投手丘或打擊區 */if(H.w)stick.visible=false;q.x=mix(H.x,tx,u);q.y=mix(H.y,ty,u);q.pose=run?'run':phase==='hotd'?'shrug':'hips';q.mood=phase==='hotd'?'sorry':'angry';q.face=run?Math.atan2(tx-q.x,-(ty-q.y)):pit()?Math.atan2(-q.x,q.y-18):0;pose(q,.25)}
function pitRiot(on){const h=S.hits.map(x=>x.n),o=S.relF?.(S.ord%9,[...(S.gone||[]),...h])||foes().reverse().find(n=>!h.includes(n))||'替補';riotGo(o);A.go2=()=>fight([S.me,...(S.sea?[...S.line,...S.spare]:US).filter(n=>n!==S.me)].slice(0,6),[o,...foes().filter(n=>n!==o)].slice(0,6),r=>{A.riot=0;stand();S.fb--;const st=stays(r,1,o);if(!st)(S.gone||=[]).push(o);bonus(Math.round(r.perf*.4),'打架');inc('win',r.win?1:0);inc('bp',brawlPt(r));slipDone([30,24,16],r.win?'打贏了！':r.tie?'打成平手':'打輸了…',[o+(st?'沒倒下，留在場上':bye()),...on].join('，'),...ptL(r))})}
/* 對手失誤後，被自己的隊友追著打，我們在旁邊看戲。平常不影響比分；禁止揍人日是他們先動手，所以對手扣一分。點畫面可以跳過。
   Y 是這一幕：v 失誤的人、c 追他的兩個人、q 借用的三個人偶、o 圈圈的圓心，done 是演完要做的事 */
let Y=null,mobQ=null;
function mobTry(R,done){const C=CFG.mob,i=R.ef;if(!R.er||R.dz||i===undefined||i===5||!bat()||!game()||S.tut||S.db||S.sw||rl('rnd')||R.k!=='hit'||wins()||(S.mob||0)>=C.max||!luck(rl('pen')?C.pen:C.p))return false;
  const p=R.ep,c=FP.map((f,k)=>[D2(f,p),k]).filter(([,k])=>k!==i&&k!==4&&k!==5&&!gone(k)&&k+1!==S.pail).sort((a,b)=>a[0]-b[0]).slice(0,2).map(x=>x[1]);if(c.length<2)return false;
  S.mob=(S.mob||0)+1;clear();toast('');mobQ||=[0,1,2].map(k=>guy(1,k));const d=D2(p,[0,24])||1,u=[-p[0]/d,(24-p[1])/d];
  mobQ.forEach((q,k)=>{q.G.scale.setScalar(1.5);flip(q,1);q.cap=1;if(!k){q.x=p[0];q.y=p[1]}else{const f=FP[c[k-1]],g=D2(f,p)||1,m=Math.min(g,7+k*1.5);q.x=p[0]+(f[0]-p[0])/g*m;q.y=p[1]+(f[1]-p[1])/g*m}});
  Y={i,c,done,n:0,o:[p[0]+u[0]*C.r,p[1]+u[1]*C.r],a:Math.atan2(-u[1],-u[0]),s:luck(.5)?1:-1,cx:p[0],cy:p[1],L:[]};go('mob');toast('對手'+DZN[i]+'失誤！',['他的隊友氣炸了'],1600);say(fresh(TK.MOB.yell),1.3,1);cheer(.5);return true}
function mobHit(){if(Y.hit)return;Y.hit=1;Y.L=pen(0);if(Y.L.length)toast('對手打自己人！',Y.L,1600)}
function mobEnd(){if(!Y)return;mobHit();const y=Y;Y=null;sayT=0;toast('');y.done(y.L)}
function stepMob(){const C=CFG.mob,[v,...c]=mobQ,t=ph;
  if(t<C.go){v.pose='shrug';v.mood='sorry';lookQ(v,c[0].x,c[0].y)}
  else if(t<C.fall){if(!Y.run){Y.run=1;say(fresh(TK.MOB.sorry),1.4)}Y.a+=Y.s*C.v/C.r*DT;const x=Y.o[0]+Math.cos(Y.a)*C.r,y=Y.o[1]+Math.sin(Y.a)*C.r;lookQ(v,x,y);v.x=x;v.y=y;v.pose='run';v.mood='shout'}
  else{if(!Y.dn){Y.dn=1;v.cap=0;burst(v.x,v.y,5,4,.5);sfx('drop');noise(300,.3,1,.1,.6)}v.pose='fall';v.mood='dizzy'}
  c.forEach((q,k)=>{const d=D2([q.x,q.y],[v.x,v.y])||1,near=Y.dn?1.15:1.9,w=Math.min(d-near,C.cv*(1-k*.06)*DT);lookQ(q,v.x,v.y);
    /* 倒地後一左一右圍著打，不會疊在一起 */if(Y.dn){const g=D2([v.x,v.y],[0,0])||1,e=k?1:-1,tx=v.x+v.y/g*e*1.25,ty=v.y-v.x/g*e*1.25,m=D2([q.x,q.y],[tx,ty]);if(m>.08){const z=Math.min(1,C.cv*DT/m);q.x+=(tx-q.x)*z;q.y+=(ty-q.y)*z}w0(q,m<.5,k)}
    else{if(w>0){q.x+=(v.x-q.x)/d*w;q.y+=(v.y-q.y)/d*w}q.pose='run';q.mood='angry'}});
  if(t>=C.fall+.45&&t<C.end-.5&&t>=(Y.nx||0)){Y.nx=t+.27;Y.n++;mobHit();if(Y.n===3)say(fresh(TK.MOB.end),1.3,1);burst(v.x+rnd(-.5,.5),v.y+rnd(-.3,.3),2,3,rnd(.5,1.1));sfx('bat');shake=.1}
  if(t>C.end)mobEnd()}
const lookQ=(q,x,y)=>{q.face=Math.atan2(x-q.x,-(y-q.y))},w0=(q,on,k)=>{q.pose=on?((ph*3.7+k*.5|0)%2?'punchL':'punchR'):'run';q.mood='shout'};
function mobDraw(){if(phase!=='mob'||!Y)return;for(const i of[Y.i,...Y.c]){if(i===4)armQ.G.visible=false;else teams[0].F[i<4?i:i-2].G.visible=false}for(const q of mobQ)pose(q,.3)}
// 再見：最後一局下半超前，比賽當場結束。WO 是結束方式的說法
const wins=()=>bat()&&game()&&(S.sea?S.wo:S.inn>=CFG.innings)&&S.us>S.opp,WO={pen:'再見扣分',hr:'再見全壘打',hit:'再見安打',wp:'再見暴投',bb:'再見保送',hbp:'再見觸身球',rush:'再見觸身球',fly:'再見高飛犧牲打',ground:'再見滾地球',dp:'再見滾地球'};
const noR=()=>X.mo.nohint&&!S?.db;// 生涯職棒打擊沒有紅圈，全壘打大賽例外（作者定的）
// 生涯職棒打擊（X.mo.nohint）：沒有紅圈，揮完只說太快還是太慢
const early=te=>te<-.35?'揮太快':te>.35?'揮太慢':'';
function cross(){// 球到本壘
  const sw=P.sw;if(P.db&&!sw)return dgCross();if(P.hb&&P.dg&&!sw){A.np++;inc('dg');A.dec.push(1);if(game())bonus(4,'閃球');return pitchEnd('slip','',['算一顆壞球',...armSlip()])}
  A.np++;if(P.hb&&!sw)return hitByPitch();
  if(sw){const w=X.mo.win||byD(CFG.bat.win,X.mo.plv),/* 生涯的揮棒時機（X.mo.win）看和對手平均差多少 */R=batR(),e=sw.t-P.T,r=hyp(sw.x-P.px,sw.z-P.pz)/R;A.dec.push(P.zone?1:0);
    if(P.hb||P.sl||Math.abs(e)>w||r>1.5)return pitchEnd('miss',noR()?early(e/w)||'時機剛好，沒打準':Math.abs(e)>w?(e<0?'揮太早':'揮太晚'):r>1.5?'沒瞄準':'');
    const te=e/w,q=cl((1-te*te*.7)*(1-Math.pow(r/1.5,2)*.75));A.q=Math.max(A.q,q);A.te=te;A.r=r;A.tw=early(te)||'時機剛好';const az=te*52*sB()+rnd(-4,4),th=18-(sw.z-P.pz)/R*30+rnd(-5,5);
    sfx('bat');shake=.12+q*.12;burstBall(q);if(Math.abs(az)>44||r>1.4||RND&&luck(.36-.22*q)){if(!RND)return foul(te,q);/* 圓形場沒有界外：沒咬好的球往兩側和後面飛，照樣要跑壘 */return inPlay(fly(rnd(13,24),rnd(4,46)*Math.PI/180,(luck(.7)?Math.sign(az)||1:-(Math.sign(az)||1))*rnd(48,172)*Math.PI/180,{}),q)}
    if(noR()&&early(te))setTimeout0(.05,()=>me(early(te)+'！'));
    return inPlay(fly((20+38*Math.pow(q,1.1))*(S.pw||1)*(X.mo.pow||1)*(rl('pw')||1),cl(th>8&&rl('low')?8+(th-8)*rl('low'):th,-22,72)*Math.PI/180,az*Math.PI/180,th<6?{g:1}:{}),q)}
  A.dec.push(P.zone?0:1);
  // 主審只會看錯邊邊角角的球
  const U=umpC(),e=edge(P.px,P.pz),no=rl('fre')?(P.zone?.03:cl(.62-(e-1)*.55,0,.55)):S.k==='ump'?(P.zone?0:.55):!game()?0:S.uf>0?(P.zone?(e>.85?1:0):0):S.uf<0?(P.zone?0:e<U.near?1:0):P.zone?(e>.75?U.give:0):e<U.near?U.miss:0,c=Math.random()<no?!P.zone:P.zone;P.call=c?'take':'ball';if(game()&&!rl('fre'))UMPD.call(S.ub?.q,S.um,c!==!!P.zone);pitchEnd(P.call,S.uf>0&&!c&&P.zone?ufT():S.uf<0&&c?'主審瞪著你':'')}
const burstBall=q=>{const b=P.at(1);burst(b[0],b[1],2,q>.8?9:4,b[2])};
function foul(te,q){A.run=null;const s=(te>=0?1:-1)*sB();H={foul:1,b:fly(rnd(20,34),rnd(30,62)*Math.PI/180,s*rnd(52,75)*Math.PI/180,{}),t:0};go('foul');clear();if(A.s<2)A.s++;else if(rl('fk')){A.fk=1;S.outs++;A.end='k'}if(!A.fk&&rl('fan')&&luck(rl('fan')[0])){A.fk=2;S.outs++;A.end='fly'}toast('界外球',[A.fk>1?'被看台上的球迷接到，出局':A.fk?'兩好球後打界外，三振':(pit()?'只擦到一點點':noR()?early(te)||'時機剛好，沒打準':te<-.4?'早了一點':te>.4?'晚了一點':'沒咬中')],1000);A.pr=[1,.35,.1];hud()}
function pitchEnd(k,why,L){go('call');const K=PT[P.k].n+' '+P.km+' 公里';spot.userData.t=1.2;A.last=k;A.tw=k==='miss'?why:'';vis('lta',0);
  if(k==='miss'||k==='take'){A.s++;const D=P.db&&!P.wide&&(k==='take'||P.db==='head')?P.db:0;if(D==='head')A.s++;if(P.db){why=[k==='miss'?why||'揮空':'',D==='head'?'打到頭，算兩好球':k==='take'?'丟到你，算好球':''].filter(Boolean).join('，')}noise(k==='miss'?1200:500,1,.4,.02,.12);if(A.s>=3&&game()){hud();S.outs++;A.end='k';toast('三振！',[P.db?K:k==='miss'?'揮空，'+K:rl('fre')?'對手的捕手喊好球':'主審判這球是好球',...(why?[why]:[])],1500)}else toast(k==='miss'?'揮空！':P.db?D==='head'?'爆頭！':'被打到！':'好球！',[K,...(why?[why]:[])],1000)}
  else{A.b++;if(A.b>=4&&game())A.end='bb';if(L)toast(A.rt||P.tt||(P.hb?'閃開了！':P.sl==='dug'?'飛進休息區！':'手滑暴投！'),L,A.rt?3000:2100);else if(!A.end)toast('壞球',[K,...(why?[why]:[])],1000);A.lg=L?A.rt?2.1:1.15:0}
  A.pr=k==='slip'?[1,1,1]:k==='ball'?[1,.65,.6]:k==='miss'?[P.zone?1:0,0,0]:[0,0,0];if(!L&&!P.gl)sfx('glove');hud();
  const q=A.run;if(q&&(k==='slip'&&!P.hb||game()&&S.outs>=3||A.end==='bb'&&(q.r===1||S.bases[0])))A.run=null;if(A.run)return startSteal(k==='miss');callOn()}
// 好壞球宣判：被判好球時可以不服
function callOn(){go('call');if(S.stl||P.db||P.call!=='take'||A.end&&A.end!=='k'||S.tut||!canU())return;A.lg=A.end==='k'?1.4:.9;umpBtn()}
const umpBtn=()=>{const b=$('lta');vis('lta',1);txt(b,rl('fre')?'揍捕手':'揍裁判');b.disabled=false;b.classList.add('u')};
function hitByPitch(){A.run=null;go('hbp');clear();S.hbp++;inc('hbp');if(big()&&luck(dk(0)))S.dzO=A.who;flash=1;shake=.6;sfx('bat');sfx('drop');A.last='hbp';A.head0=P.sl==='head';if(A.head0){clank();shake=.9;toast('鏘！！',['砸到頭盔'],1500)}else toast('觸身球！',['好痛！'],1500)}
const clank=()=>{noise(3400,14,1.6,.001,.5);noise(2300,12,1.2,.001,.7)};
function hbpAsk(){toast('');const can=(S.sea?left():S.bench.length)>0&&game();if(!game()){A.pr=S.k==='dodge'?[.3,.2,.1]:[1,.6,.6];return result(A.head0?'爆頭！':'觸身球',A.head0?'比賽時會直接開打':S.k==='dodge'?'看到按鍵變成「閃！」就按':'上一壘')}
  const act=X.mo.fake&&Math.random()<X.mo.fake&&S.slip<CFG.slip.eject-1;if(act){S.slip=(S.slip||0)+1;inc('act')}A.sl=armSlip();if(act)A.sl.unshift('你演得好痛，裁判多記一次手滑');
  // 砸到頭沒得商量，直接開打；只剩 9 個人時只能上一壘
  if(A.head0){if(can)return charge();force();hud();A.end='hbp';return finishPA('爆頭，上一壘','只剩 9 個人，不能衝',...squeeze(),...A.sl)}
  armQ.mood=S.rage>1?'smirk':'sorry';ev='';say(S.rage>1?fresh(TK.PITCH.slip):'對不起，球太滑了！',3);
  ask(can?'要衝上去嗎？'+(S.sea?'這場還能被驅逐 '+left()+' 人':'板凳還有 '+S.bench.length+' 人'):S.sea?'這場已經被驅逐 '+S.out+' 個人，不能再衝了':'只剩 9 個人，不能再衝了',[{t:'忍住',s:'乖乖上一壘',c:'c',f:()=>{force();hud();A.end='hbp';finishPA('忍住了','上一壘',...squeeze(),...A.sl)}},...(can?[{t:'衝上去！',s:A.who+'會被驅逐，這場不能再打'+(rl('pen')?'，扣 1 分':''),c:'r',f:charge}]:[])],7,0)}
function charge(){clear();toast(A.head0?'開打！':'衝啊！',[A.who+'衝向投手丘',...pen(1)],1200);cheer(1);noise(500,.6,1,.1,1.2);inc('rush');go('rush')}
function rushed(){fight([A.who,...S.line.filter(n=>n!==A.who)].slice(0,6),[A.arm0=P.an||S.arm.n,...foes().filter(n=>n!==A.arm0)].slice(0,6),r=>{
  const st=stays(r,0,A.who),sub=st?A.who:A.rb=relieve(A.who);force();A.end='rush';A.fight=r;const L=[st?A.who+'沒倒下，自己上一壘':A.who+bye()+'，換'+sub+'上一壘',...(A.sl||[]).slice(1)];if(r.win&&!stays(r,1,A.arm0)){S.slip=0;S.arm=S.fixArm={...WILD,n:(S.wild===A.arm0&&S.wild2)||S.wild||WILD.n};L.push('投手也打到退場，換上'+S.arm.n)}L.push(...ptL(r));S.rage=0;setArm();hud();finishPA(r.win?'打贏了！':r.tie?'打成平手':'打輸了…',...L)})}
// 打架積分：打贏 3 分、贏的時候剩一半以上血量加 1 分、打輸扣 1 分
const brawlPt=r=>r.win?r.hp>=.5?4:3:r.tie?0:-1,ptL=r=>S.sea?['打架積分 '+(brawlPt(r)>0?'+':'')+brawlPt(r)]:[];
function fight(us,them,cb){hideAll();clear();toast('');brawl=cb;own.visible=false;DG.guest({us,them,tag:'duel',names:S.tn,hp:fx('hp'),tough:rl('fre')?CFG.free.tough:1,mad:rl('wind')?1:0},r=>{brawl=null;own.visible=true;hideAll();DG.kit.root.visible=true;X.enter('play',1);show('');cb(r)});show('')}

/* ==================== 打出去的球：九個守備員各自去追，誰最快誰處理 ==================== */
const D2=(p,b)=>hyp(p[0]-b[0],p[1]-b[1]),B4=[BASE[0],BASE[1],BASE[2],BASE[3],BASE[0]];
/* 大球日：你倒在地上的那個打席。躺著看投手投球，球打出去後看隊友處理，全部自動進行 */
function koGo(){go('ko');clear();toast('');P=H=W=null}
function koStep(){if(!P){if(ph>1.9){P=pathOf('fast',rnd(-.2,.2),rnd(.7,1.1),byD(CFG.flight,X.mo.plv)*.95);sfx('throw')}return}P.t+=DT;if(P.t<P.T)return;const q=Math.random();P=null;
  if(q<.18){sfx('glove');S.outs<3&&adv({},0);A.end='k';hud();return finishPA('三振！','隊友解決了'+A.who)}
  if(q<.25){sfx('glove');const r=adv(HBM());A.end='bb';hud();return finishPA('保送…',...lost(r))}
  const c=rnd(.05,.6),th=rnd(-16,40);sfx('bat');inPlay(fly((20+38*c)*(rl('pw')||1),(th>8?8+(th-8)*(rl('low')||1):th)*Math.PI/180,rnd(-42,42)*Math.PI/180,th<6?{g:1}:{}),c)}
const DZN=['一壘手','二壘手','三壘手','游擊手','投手','捕手','左外野手','中外野手','右外野手'];
/* 板球日：四個壘包一直線，守備接到球就砸跑者。踩到幾個壘包就得幾分（R.runs），出局前踩到的也算。hx 是被砸中的時間，tp 是球丟去哪 */
const LEG=2.97;
function pegR(R){if(R.k==='hr'){R.runs=4;return R}if(R.k==='fly')return R;if(R.rope){R.runs=R.bases;return R}const p=R.b.P[Math.min(R.j,R.b.P.length-1)],t=R.j*DT+.42,go=k=>.45+LEG*k,ball=k=>t+D2(p,rpos(Math.min(3.999,k)))/46;let n=0,out=0;
  for(let k=1;k<5;k++){if(k>1&&go(k)+rnd(-.35,.5)>ball(k))break;if(go(k)>=ball(k)){out=1;break}n=k}
  R.runs=n;R.to=1;if(!out){R.k='hit';R.outs=0;R.bases=n;R.tp=rpos(Math.min(3.999,n));R.mv=[{f:0,t:n}];return R}
  let h=t;for(let i=0;i<8;i++)h=ball(cl((h-.45)/LEG,0,n+.98));h=Math.max(h,go(n)+.12);R.k='ground';R.outs=1;R.hx=h;R.tp=rpos(cl((h-.45)/LEG,0,3.999));R.mv=[{f:0,t:n+1,out:1}];return R}
// 把踩到的壘包換成分數，壘上不留人
function rpt(n,out){if(n>0){S[side()]+=n;if(S.sea)for(let i=0;i<n;i++)(S.sc||=[]).push([batN(),A.er?1:0,pit()?S.me:'',1])}S.r0=S[side()];S.bases=[0,0,0];if(S.rn)S.rn=[0,0,0];if(out!==undefined){A.bto=out?0:n;A.bo=out?1:0}}
function resolve(b,o={}){const R=resolve0(b,o);if(rl('rnd'))return pegR(R);if(!rl('hro')||R.k==='hr')return R;delete R.plate;const B=[...S.bases],mv={},M=R.mv.filter(m=>!m.out);for(const m of R.mv)if(m.out&&m.f)B[m.f-1]=0;for(const m of M)mv[m.f]=m.t;
  const[h,x]=hold(B,mv);for(const m of M){m.t=h[m.f];m.tag=m.close=0}if(x){M.find(m=>m.f===3).out=1;R.outs++;R.fo=1}if(R.k==='hit'){R.bases=h[0];R.to=Math.min(3,h[0]+1)}return R}
function resolve0(b,o={}){const Q=b.P,B=S.bases,outs=S.outs,R={b,mv:[],outs:0,runs:0,f:-1,j:Q.length-1,bases:0};
  const stay=()=>B.forEach((x,i)=>{if(x)R.mv.push({f:i+1,t:i+1})});
  if(b.hr>0){R.k='hr';R.bases=4;R.j=b.hr;R.mv=[{f:0,t:4},...B.flatMap((x,i)=>x?[{f:i+1,t:4}]:[])];return R}
  const run=(i,j,fl)=>{if(gone(i)||i===R.df)return false;const v=(i>5?7.5:6.4)*(S.gl||1)*(i===(S.pail||0)-1?.5:1),rc=i===4?.5:i===5?.9:i>5?.5:.3;return D2(Q[j],FP[i])-(fl?1:.85)<=v*(j*DT-rc)};
  const ld=b.land>0?b.land:Q.length-1;
  for(let j=14;j<=ld&&R.f<0;j++)if(Q[j][2]<2.5)for(let i=0;i<FP.length;i++)if(run(i,j,1)){R.f=i;R.j=j;break}
  /* 大球日和禁止揍人日：兩隊守備都容易失誤。大球日很快飛到內野手的強襲球會把人打暈 */
  let er=foeEr();const zap=()=>{const j=Math.min(R.j,Q.length-1);if(big()&&!R.dz&&R.f>=0&&!(R.f===4&&pit())&&R.f!==5&&j>1&&D2(Q[j],Q[j-1])>13*DT&&luck(rl('big')[R.f<5?3:4]*dk())){R.dz=DZN[R.f];R.df=R.f;R.dt=R.j*DT;er=1}},near=()=>{const p=Q.at(-1);let m=99;FP.forEach((f,i)=>{if(gone(i)||i===R.df)return;const t=.4+D2(p,f)/7.4;if(t<m){m=t;R.f=i}});R.j=Math.max(Q.length-1,m/DT|0)};zap();if(er&&R.f>=0){R.er=1;R.ef=R.f;R.ep=Q[R.j];R.f=-1}
  if(R.f>=0){const p=Q[R.j],d=hyp(p[0],p[1]);R.k='fly';R.outs=1;R.mv.push({f:0,t:1,out:1,at:R.j*DT});
    if(outs+1<3)B.forEach((x,i)=>{if(!x)return;const up=i===2?d>62:i===1?d>85&&!B[2]&&Math.random()<.5:0;R.mv.push({f:i+1,t:i+1+(up?1:0),tag:up?1:0,close:up&&i===2&&d<98?1:0})});else stay();fin(R,o);return race(R)}
  for(let j=ld;j<(b.rope>0?b.rope:Q.length)&&R.f<0;j++)if(Q[j][2]<1.5)for(let i=0;i<FP.length;i++)if(run(i,j,0)){R.f=i;R.j=j;break}
  if(R.f<0&&b.rope>0){R.k='hit';R.rope=1;/* 板球日換我們打：滾過白線也要自己跑，最近的守備員會去撿回來砸人 */const go=rl('rnd')&&bat();if(go)near();R.bases=2;if(!go)R.j=b.rope;R.mv=[{f:0,t:2},...B.flatMap((x,i)=>x?[{f:i+1,t:Math.min(4,i+3)}]:[])];return R}
  if(R.f<0)near();
  if(!er){zap();if(R.dz)near()}const p=Q[Math.min(R.j,Q.length-1)],t=R.j*DT;
  if((R.f<6||R.f>8)&&t+.6+D2(p,B4[1])/33<4.05&&!(er&&(R.er=1,R.ef??=R.f,R.ep??=p))){const t2=t+.5+D2(p,B4[2])/33;R.k='ground';R.outs=1;R.to=1;
    if(B[0]&&outs<2&&o.go!==1&&t2<3.1&&Math.random()<.7){R.k='dp';R.outs=2;R.to=2;R.mv.push({f:0,t:1,out:1},{f:1,t:2,out:1});if(outs+2<3)for(const i of[1,2])if(B[i])R.mv.push({f:i+1,t:i+2});return fin(R,o)}
    R.mv.push({f:0,t:1,out:1});if(outs+1<3){const f=[B[0],B[0]&&B[1],B[0]&&B[1]&&B[2]];B.forEach((x,i)=>{if(x)R.mv.push({f:i+1,t:i+1+(f[i]||o.go===i+1||i<2&&!B[i+1]&&Math.random()<.6||i===2&&Math.random()<.45?1:0)})})}else stay();return fin(R,o)}
  let n=1;const sp=X.mo.spd?.(batN())??cl(hsh('快'+NAMES.base(batN()))+legN(batN()),-.4,1.3);/* 打者腳程 0 到 1：二壘安打差一點，三壘安打差很多。外野手跑越遠、球越過越深，停下來轉身傳球就越慢：打到兩個外野手中間或全壘打牆前就是二壘安打 */const w=R.f>5?.9+.08*D2(p,FP[R.f])+(hyp(p[0],p[1])>hyp(...FP[R.f])-4?1:0):.8;if(R.f>5||t>3)for(const k of[2,3])if(.4+3.6*k<t+w+D2(p,B4[k])/31+(sp-.5)*(k>2?2.6:.6)-(k>2?1.9:0))n=k;R.k='hit';R.bases=n;R.to=Math.min(3,n+1);R.mv.push({f:0,t:n});
  B.forEach((x,i)=>{if(!x)return;let to=i+1+n,c=0;if(n===1&&i===1){if(R.f>5&&(outs===2||t>2.2||Math.random()<.5)){to=4;c=1}}else if(n===1&&i===0&&t>3.4&&!B[1]&&Math.random()<.35)to=3;else if(n===2&&i===0&&(outs===2||Math.random()<.4)){to=4;c=1}if(o.go===i+1)to++;R.mv.push({f:i+1,go:o.go===i+1?1:0,t:Math.min(4,to),close:c&&to>=4?1:0,min:i+1+n})});fin(R,o);return race(R)}
/* 跑者和回傳球的賽跑：畫面上的跑者（arr）和球（thr）用同一組秒數算，球會先到就不多跑，少數人硬跑會被觸殺。
   跑三個壘包的人速度已經起來了，所以比較快。最後選傳球的壘包：抓得到人的先傳，不然傳給還在跑的人前面那個壘包，不會把球傳到沒有人要去的地方 */
const lead0=m=>m.go?.4:m.two?.12:0,legV=(m,R)=>m.f&&(R.k==='hit'||m.tag)?m.t-m.f>2?.345:.3:.278,arr=(m,R)=>(m.f===0?.45:m.tag?R.j*DT+.1:.15)+(m.t-m.f-lead0(m))/legV(m,R);
function race(R){const i=R.f;if(i<0||R.rope||R.plate||rl('rnd'))return R;const Q=R.b.P,p=Q[Math.min(R.j,Q.length-1)],t=R.j*DT,bt=R.mv.find(m=>!m.f),thr=n=>t+R.w+D2(p,B4[n])/33+.15;
  R.w=i>5?.7+Math.min(1.4,(R.k==='fly'?.03:.06)*D2(p,FP[i])+(hyp(p[0],p[1])>hyp(...FP[i])-4?.4:0)):.5;if(bt.t>1)R.w+=Math.max(0,arr(bt,R)-thr(bt.t));
  let top=4;for(const m of R.mv){if(m.out)continue;if(m.f&&R.k==='hit'&&S.outs===2)m.two=1;/* 兩出局，球一打出去就跑 */if(m.f)while(m.t>(m.min||m.f)){const d=arr(m,R)-thr(m.t);if(d<=0)break;
      if(d<.9&&!R.outs&&!rl('hro')&&!S.sw&&luck(S.outs===2?.5:.25)){m.out=1;R.outs=1;R.nab=m;break}/* 差一點點才會賭一把，一球最多一個人 */
      m.t--;if(m.t===m.f)m.tag=0}
    if(!m.out&&m.t<4){m.t=Math.min(m.t,top);top=m.t-1}}
  const run=R.mv.filter(m=>m.t>m.f&&(!m.out||m===R.nab)&&(R.k==='hit'||m.tag)),C=run.filter(m=>arr(m,R)>thr(m.t)-1.1).map(m=>m.t);
  if(R.nab)R.to=R.nab.t;else if(C.length)R.to=Math.max(...C);else if(R.k==='fly')R.to=Math.max(0,...run.map(m=>m.t));
  R.end=Math.max(0,...run.map(m=>arr(m,R)),R.to?thr(R.to):0)+.35;return R}
// 沒人占用同一個壘；只有捕手模式會留下本壘攻防給玩家自己處理
function fin(R,o){R.mv.sort((a,b)=>b.f-a.f);let lim=4;for(const m of R.mv){if(m.out)continue;if(m.t<4){m.t=Math.max(m.f,Math.min(m.t,lim));lim=m.t-1}}
  const c=R.mv.find(m=>m.close&&m.t===4);if(o.plate&&c&&S.outs+R.outs<3){R.plate=c;R.to=4}return R}
function apply(R){if(rl('rnd')){S.outs+=R.outs;return rpt(R.runs,R.outs)}if(S.outs+R.outs>=3&&R.outs&&R.k!=='hit'){S.outs=3;R.runs=0;return}S.outs+=R.outs;const B=[0,0,0];for(const m of R.mv){if(m.out)continue;if(m.t>=4)R.runs++;else if(m.t>0)B[m.t-1]=1}S.bases=B;if(rl('hro')){S.hrOn=R.k==='hr';if(R.fo)A.fo=1}if(S.sw)R.runs=0;/* 攻守對調：打出去的結果由 season.js 換算 *//* 再見安打只算到超前那一分，全壘打才全部算 */if(bat()&&game()&&R.k!=='hr'&&(S.sea?S.wo:S.inn>=CFG.innings))R.runs=Math.min(R.runs,Math.max(0,S.opp+1-S.us));S[side()]+=R.runs;sync(batN(),R.mv.filter(m=>m.out).map(m=>m.f))}
// 全壘打大賽的這個打席算不算一次出局：沒打成全壘打就算，只有保送和暴投不算
const dbOut=()=>!!A?.end&&!['hr','bb','wp','hbp'].includes(A.end);
/* 全壘打大賽的接殺（作者定的）：剛好過牆的，外野手跑得到就可能跳起來沒收；飛進看台的，可能被球迷接走 */
function dbCatch(R){const C=CFG.derby,p=R.b.P[R.j],t=R.j*DT;let f=-1,m=99;for(const i of[6,7,8]){const d=D2(p,FP[i]);if(d<m){m=d;f=i}}
  if(p[2]<3+C.top&&m<=C.run*(t-.4)&&luck(C.rob))Object.assign(R,{k:'fly',f,rob:1,outs:1,bases:0,mv:[{f:0,t:1,out:1,at:t}]});else if(luck(C.go)){if(luck(C.fan))R.fan=1;else R.miss=1}}
function inPlay(b,q){clear();const R=resolve(b,{plate:!bat()&&!pit()&&S.ko===undefined,go:A.run?.r||0});A.run=null;R.q=q;/* 球迷接殺日：我們的全壘打也可能被看台上的球迷接走，飛過去的時候就決定好 */if(R.k==='hr'&&bat()&&game()&&rl('fan')&&luck(rl('fan')[1]))R.fan=1;if(S.db&&R.k==='hr')dbCatch(R);if(R.dz)S.dzF=R.df+1;H={R,b,t:0,pos:FP.map(p=>[...p])};go('hit');A.last='play';cheer(q*.7,!bat());if(R.fan){setTimeout0(1,()=>toast('飛進看台…',['球迷站起來搶了！'],1400));setTimeout0(Math.max(1.9,R.j*DT/1.15),()=>{sfx('glove');toast('球迷接殺！',['全壘打被看台上的球迷接走，'+(S.db?'不算':'出局')],2200);cheer(1,1)})}else if(R.miss){setTimeout0(1,()=>toast('飛進看台…',['球迷站起來搶了！'],1400));setTimeout0(Math.max(1.9,R.j*DT/1.15),()=>{sfx('drop');X.homer?.();toast('漏接！全壘打！！',[pick(['球從球迷的手套彈出來','兩個球迷撞在一起，誰都沒接到','球迷手上的爆米花撒了一地','球迷閉著眼睛伸手，差很遠','球迷只顧著拍照，沒接到'])],2200);cheer(1.2,!bat())})}else if(R.k==='hr')setTimeout0(1.2,()=>{X.homer?.();toast('全壘打！！',[Math.round(hyp(b.P[b.hr][0],b.P[b.hr][1])*1.12)+' 公尺'],2200);cheer(1.2,!bat())})}
const LB={fly:'接殺出局',ground:'滾地球出局',dp:'雙殺…',hit:['','一壘安打！','二壘安打！','三壘安打！','跑完四個壘包！'],hr:'全壘打！！'};
function hitDone(){const R=H.R;if(R.plate&&!H.pl){H.pl=1;return homePlay(R)}
  if(bat()&&!game()){A.pr=[A.dec[0]?1:.4,A.q,R.k==='hr'?1:R.k==='hit'?.65+.12*R.bases:R.k==='fly'?.25:.15];return result(R.k==='hit'?LB.hit[R.bases]:LB[R.k],PT[P.k].n+' '+P.km+' 公里')}
  if(R.fan){R.k='fly';R.outs=1;R.runs=0;R.mv=S.bases.flatMap((x,i)=>x?[{f:i+1,t:i+1}]:[])}
  apply(R);A.R=R;A.end=R.k;if(pit()){A.lb=['結果','準度','配球'];A.vs=[ownV(R.k==='hr'?0:R.k==='hit'?.2:1)];if(R.k==='hit'||R.k==='hr'){A.hit=1;A.bto=R.k==='hr'?4:R.bases}}if(R.sac=R.k==='fly'&&R.runs>0)A.sac=A.sf=1;hud();const h=R.fan?'球迷接殺！':R.rob?'沒收全壘打！':R.k==='hit'?LB.hit[R.bases]:R.k==='dp'&&!bat()?'雙殺！':R.k==='hr'?LB.hr:R.hx?'被砸中出局！':LB[R.k];const L=[...(rl('rnd')?[R.runs?'踩到 '+R.runs+' 個壘包，'+(bat()?'得 ':'失 ')+R.runs+' 分':'沒有得分']:R.runs&&!S.db?[(bat()?'打回 ':'失 ')+R.runs+' 分']:[]),...(R.fan?['全壘打被看台上的球迷接走，'+(S.db?'不算':'出局')]:R.rob?['外野手跳上牆接走，不算']:[]),...(R.rope?[rl('rnd')&&bat()?'球滾過白線，至少算兩個壘包':'滾過白線，算兩個壘包']:[]),...(R.nab?[(bat()?'隊友':'跑者')+'想多跑一個壘包，在'+(B4N[R.nab.t]||'本壘')+'前被觸殺']:[]),...(R.dz?[(bat()?'對手的':'我們的')+R.dz+'被強襲球打暈，下一個打席都躺在地上']:R.er?[(big()?'球太大，':'')+(bat()?'對手':'隊友')+'沒抓穩']:[])],end=(x=[])=>{if(x.length&&wins())A.wo='pen';finishPA(h,...L,...x)};if(!mobTry(R,end))end()}

/* ==================== 打席結算 ==================== */
function finishPA(h,...L){L.push(...foL());if(S.db){const o=dbOut();L.push(A.end==='hr'?'目前 '+(S.db[2]+1)+' 支全壘打':o?'沒打成全壘打，出局 '+(S.db[0]+1)+'／'+S.db[1]:'這次不算出局，再打一次')}if(rl('rnd')&&S.bases.some(x=>x)){const n=S.bases.lastIndexOf(1)+1;rpt(n);L.push('踩到 '+n+' 個壘包，'+(bat()?'得 ':'失 ')+n+' 分');hud()}clear();const e=A.end,R=A.R;let v;
  if(bat()){const d=A.dec.length?A.dec.reduce((a,b)=>a+b,0)/A.dec.length:1,con=e==='bb'||e==='cs'?.65:e==='hbp'||e==='rush'?.6:A.q,out=e==='hr'?1:e==='wp'?.7:e==='hit'?[0,.75,.88,.95,1][R.bases]:e==='bb'?.7:e==='hbp'?.75:e==='rush'?.5:e==='fly'?(R.runs?.6:.15):e==='k'?0:e==='cs'?.4:.12;v=[d*30,con*30,out*40];
    if(R?.runs&&e!=='hr')bonus(8*R.runs,'打點');if(e==='hr'&&R.runs>1)bonus(8*(R.runs-1),'打點');if(e==='rush'){bonus(Math.round(A.fight.perf*.5),'打架');inc('win',A.fight.win?1:0);inc('bp',brawlPt(A.fight))}
    if(e==='hit'||e==='hr')inc('h');if(e==='hr')inc('hr');if(e==='bb')inc('bb');if(e==='k')inc('k');if(R?.runs&&e!=='dp')inc('rbi',R.runs);A.lab=['選球','擊球','結果'];A.v=v.map(Math.round)}
  else{const a=A.vs.length?A.vs:[[20,10,10]];v=[0,1,2].map(i=>a.reduce((t,x)=>t+x[i],0)/a.length);A.lab=A.lb||['接球','傳球','反應'];const x=S.opp-A.opp0;if(x>0){bonus(-6*x,'失分');if(S.sea)cheer(.8,1)}}
  A.v=v.map(Math.round);A.head=h;A.L=L;if(bat()&&game()&&!S.db&&e!=='hbp'&&e!=='rush'&&e!=='bb'&&e!=='wp'&&e!=='cs'&&!A.ump)return smack();result(h,...L)}
const bonus=(n,s)=>{if(!n)return;A.add+=n;A.notes.push(s+(n>0?' +':' -')+Math.abs(n))};
// 打完嗆聲：一句帥、一句會被笑
function smack(){const e=A.end,k=e==='hr'?'hr':e==='hit'?'hit':e==='k'?'k':'out',y=styL(k,.9),l=y?fresh(y):k==='hr'&&A.R?.runs>3&&luck(.7)?fresh(TK.SMACK.slam):S.riv&&luck(.15)?fresh(TK.SMACK.riv):fresh(TK.SMACK[k]);if(k==='k'||k==='hr'){say(fresh(TK.PITCH[k],S.tk?.[k]),2.4);ev=''}toast(A.head,A.L,1800);if(k==='hr'||k==='hit')cheer(.8);else if(S.aw)cheer(.5,1);armQ.mood=k==='hr'||k==='hit'?'angry':'smirk';armQ.pose=k==='hr'?'sad':k==='hit'?'hips':'laugh';
  H=null;const o=shuf([0,1]).map(i=>({t:l[i],f:()=>{toast('');if(i||!rap3(l[0]))me(l[i]);if(i===0){bonus(6*sayK(),'嗆聲');inc('sm');const m=S.rage<3;S.rage=Math.min(3,S.rage+(Math.random()<(X.mo.talk||0)?2:1)*sayK());armQ.mood='angry';armQ.pose='hips';setTimeout0(.8,()=>say(S.trash&&luck(.5)?fresh(S.trash):fresh(TK.PITCH.mad),2));const st=styDo(1);A.L=[...A.L,st||(m?'投手火氣上升':'投手氣炸了'),...(S.aw?['全場都在噓你！']:[])];if(S.aw)cheer(1)}else{S.rage=Math.max(0,S.rage-sayK());armQ.mood='happy';armQ.pose='laugh';setTimeout0(.8,()=>say('哈哈哈哈！'));A.L=[...A.L,'反而被笑了']}hud();go('smk')}}));
  ask('嗆他一句？',[...o,{t:'不說話',c:'q',f:()=>result(A.head,...A.L)}],6,2,1)}
function result(h,...L){clear();sayT=0;H=null;if(cg()){S.n++;go('res');toast(h,A.tw?[A.tw,...L]:L,9000);return hud()}let v=A.v,lab=A.lab;if(!game()){if(bat()){lab=['選球','擊球','結果'];v=[A.pr[0]*30,A.pr[1]*30,A.pr[2]*40].map(Math.round)}else{lab=['接球','傳球','反應'];v=A.pv.map(Math.round)}}
  const t=Math.max(0,v[0]+v[1]+v[2]+A.add);S.n++;S.pts+=t;v.forEach((x,i)=>S.sum[i]+=x);if(t<S.low.v)S.low={v:t,n:game()?S.inn+' 局'+A.who+(bat()?'的打席':'這個打者'):'第 '+S.n+' 球',h};
  go('res');toast(h,S.sea&&(bat()||S.ko!==undefined)?L:[t+' 分　'+lab.map((l,i)=>l+' '+v[i]).join('・'),...L,...A.notes],9000);hud();if(t>=70)cheer(.7)}
function ask(s,o,t,def,w3){go('ask');clear();A.ask={o,t,T:t,def};const e=$('lch');e.innerHTML='<p></p><u><i></i></u>';e.classList.toggle('w3',!!w3);e.firstElementChild.textContent=s;o.forEach((x,i)=>{const b=document.createElement('button');b.className='lb '+(x.c||'');b.dataset.i=i;b.textContent=x.t;if(x.s){const m=document.createElement('small');m.textContent=x.s;b.append(m)}e.append(b)});vis('lch',1)}
function choose(i){if(phase!=='ask'||ph<.35||!A.ask.o[i])return;const f=A.ask.o[i].f;vis('lch',0);f()}

/* ==================== 盜壘 ====================
   投球前按是打暗號，投手抬腳後才起跑；抬腳後按就馬上跑，按得越快越容易成功。q.p 是抬腳後幾秒起跑 */
const stR=()=>{const B=S.bases,r=!rl('slow')&&bat()&&!S.tut&&S.outs<3?B[1]&&!B[2]?2:B[0]&&!B[1]?1:0:0;return r&&dzAt(r-1)?0:r},WIND=.66;
function stealGo(){const r=stR();if(!r||!A||A.run)return;const w=phase==='wait',p=w?CFG.steal.sign:phase==='wind'?Math.max(.05,ph):phase==='fly'&&P.t<.25?WIND+P.t:0;if(!p)return;A.run={r,p,po:w&&Math.random()<CFG.steal.seen+fx('sn',0)};inc('try');const b=$('lst');b.disabled=true;txt(b,w?'打暗號':'跑了！');vis('ltip',0);sfx('throw');me(w?'等他一投就跑！':p<.3?'起跑超快！':p<.6?'衝啊！':'有點晚，拚了！')}
// 跑者在第幾壘（1.4 是一壘往二壘跑了四成）
const runX=()=>{const q=A.run,w=W;if(phase==='stl')return w.pk?w.f+.17*(1-cl((w.t-.15)/(w.tr-.15))):w.f+cl((w.t-w.p)/(w.tr-w.p));const t=phase==='wind'?ph:phase==='fly'?WIND+P.t:-1;return q.r+(t>q.p?cl((t-q.p)*stK(q.r)/byD(CFG.steal.run)):.07)};
function startSteal(miss){const q=A.run,n=q.r+1,C0=CFG.steal,t=WIND+P.t-(P.slo||0),/* 等晚揮的那一下不算進捕手傳球的時間 */g=bat()&&!P.hb&&!P.db&&!P.sl?Math.max(0,P.t-P.T-(P.sw?CFG.bat.lead:0)):0,far=n===3?.25:0;clear();W={n,f:q.r,p:q.p,t,tr:q.p+byD(C0.run)/stK(q.r)-far*.6,ts:t-g+.6,ta:t-g+C0.pop-fx('pp',0)+(miss?C0.far:0)+(P.hb?.5:0)-far+rnd(-C0.luck,C0.luck),from:[.3,.3]};W.ok=W.tr<W.ta;go('stl')}
function startPick(){const r=A.run.r;clear();toast('牽制！',['投手看到你的暗號了'],1000);W={pk:1,n:r,f:r,t:0,tr:rnd(.75,1.15),ts:.3,ta:.98,from:[0,18.2]};W.ok=W.tr<W.ta;sfx('throw');go('stl')}
function stepSteal(){W.t+=DT;const t=W.t,e=Math.max(W.tr,W.ta);if(!W.th&&t>W.ts){W.th=1;sfx('throw')}if(!W.gl&&t>W.ta){W.gl=1;sfx('glove')}
  // 自由心證日：對手守備，明明安全也可能硬喊出局。只要被喊出局就可以衝過去打，打完看重播，真的安全才改判（作者定的，跟輸贏無關）
  if(!W.dn&&t>e&&FREE()&&W.rob===undefined&&(W.rob=!W.ok||luck(.4))){const rob=W.ok;W.rob=rob?1:2;W.ok=false;const m=S.rn?.[W.f-1]||A.who;clear();return JF({h:'對手喊出局！',s:'不服可以打一架，看重播真的安全才改判。亂揍的話對手會更火　火氣 '+Math.round((S.ang||0)*100)+'%',b:[['衝過去打'],['算了']],out:false},v=>{if(v)fight([m,...S.line.filter(n=>n!==m)].slice(0,6),foes().slice(0,6),q=>{if(!stays(q,0,m)&&m!==A.who&&S.bench.length){const nw=relieve(m);if(S.rn)S.rn[W.f-1]=nw;W.kt=m+'倒下了，換'+nw+'上場'}W.ok=rob;W.won=1;if(!rob)W.kt=[W.kt,wild()].filter(Boolean).join('，');W.kq=q.win?'打贏了':q.tie?'打成平手':'打輸了';inc('win',q.win?1:0);inc('bp',brawlPt(q))})})}
  if(!W.dn&&t>e){W.dn=1;const b=B4[W.n];burst(b[0],b[1],5,W.ok?0:4,.4);hud();toast(W.ok?(W.pk?'安全回壘':'盜壘成功！'):W.pk?'牽制出局…':'盜壘失敗…',[W.won?W.kq+'。重播：'+(W.ok?'真的安全，改判！':'真的出局，維持原判'):W.ok?(W.pk?'好險，下次等他抬腳再跑':'站上'+B4N[W.n]):W.rob===1?'明明安全，對手硬喊出局':W.pk?'太早跑，被投手看穿':W.p>.3?'起跑再快一點':'捕手傳得真準',...(W.kt?[W.kt]:[])],1500);if(!W.pk||!W.ok)cheer(W.ok?1:.5,W.ok?0:1)}if(t>e+(W.won?1.9:1.15))angGo(stealDone)}
function stealDone(){const{ok,pk,f}=W,B=S.bases,j=cl(1.15-W.p,0,1);A.run=null;W=null;const rw=S.rn?.[f-1];if(!pk||!ok){B[f-1]=0;if(!pk&&rw)S.sbl.push([rw,ok?1:0]);if(ok){B[f]=1;sync();inc('sb');bonus(8,'盜壘')}else{S.outs++;sync(0,[f]);inc('sx');bonus(-4,'盜壘失敗');if(!pk)A.cs={r:f,b0:f>1&&B[0],n:rw}}}hud();toast('');
  if(!game()){if(pk&&ok)return ready();A.pr=ok?[1,j,1]:[.6,pk?0:j,.1];return result(ok?'盜壘成功！':pk?'牽制出局…':'盜壘失敗…',ok?'':pk?'等投手抬腳再按':'投手一抬腳就按')}
  if(S.stl){A.st=ok?1:pk?2:3;return S.sea(S,A)}
  if(S.outs>=3&&A.end!=='k'){A.nob=A.end!=='bb';A.end='cs';return finishPA(pk?'牽制出局，換場':'盜壘失敗，換場')}if(pk)ready();else callOn()}

/* ==================== 不服判決，揍裁判 ====================
   urun 衝過去、ump 五秒內一直揍、uend 被驅逐、urep 電視重播。真的誤判會改判，看錯的是你就維持原判 */
// 主審有名字，會記得被你揍過幾次。積分模式記在 umps 的 c；賽季和生涯記在自己的存檔，由 S.ub 傳進來：{k 代號, l 名單, c 恩怨, q 這一季判得準不準}，見 umps.js
// umps 的 w 是賽季和生涯這場的主審，打席編號變小就是新的一場
const UMPS=UMPD.PRO,umps=()=>{const u=store.get('umps',{})||{};u.c||={};u.w||={};return u},umpL=()=>S.ub?.l||UMPS,umpNow=n=>{const u=umps(),w=u.w[S.ub?.k||'x']||={},l=umpL();if(!l.includes(w.now)||n<w.n)w.now=pick(l.filter(x=>x!==w.now));w.n=n;store.set('umps',u);return w.now},umpHate=()=>(S.ub?S.ub.c[S.um]?.c:umps().c[S.um])||0;
// 揍過就記一筆，然後換另一個主審
function umpSwap(){const u=umps(),o=S.um;if(S.ub)UMPD.hit(S.ub.c,o);else u.c[o]=(u.c[o]||0)+1;S.um=pick(umpL().filter(n=>n!==o));if(S.sea)(u.w[S.ub?.k||'x']||={}).now=S.um;store.set('umps',u)}
const UPH=['urun','ump','uend'],UP=[.55,-2.7],isU=()=>UPH.includes(phase);
// 沒有人可以換上來時不能動手
const canU=()=>S.db?false:!game()||rl('fre')&&bat()||(bat()?(S.sea?left():S.bench.length)>0:S.sea?S.pen.length>0&&S.out<S.max:S.spare.length>0);
function umpBad(){return bat()?!P.zone:P.zone}
function umpGo(){if($('lta').hidden||!canU())return;clear();toast('不服！',[(bat()?A.who:pit()&&game()?S.me:'你')+(rl('fre')?'衝向捕手':'衝向'+(game()?UMPD.nm(S.um):'主審')),...(game()&&!rl('fre')&&umpHate()?['他記得你，揍過他 '+umpHate()+' 次']:[])],1400);cheer(1);noise(500,.6,1,.1,1.2);if(bat())W={x:-.5,y:.6,yaw:Math.PI,pit:0,m:0,t:0,ball:[0,0,1],arr:{}};A.ump=1;A.u={t:0,n:0,cd:0,side:1,jab:9,bl:0,nx:rnd(.9,1.4),x0:W.x,y0:W.y,T:bat()?game()&&!rl('fre')&&umpHate()?1.2:.7:1.5};if(game()&&umT())me(fresh(TK.CLASS.cUmp.say));W.th=0;W.has=0;W.g=[UP[0],UP[1],1.45];go('urun')}
function umpHit(){const u=A.u;if(phase!=='ump'||u.cd>0||u.ko)return;if(!u.tr){u.tr=1;u.t0=ph;u.pl=pen(1)}u.side*=-1;u.jab=0;if(u.bl>0){u.cd=.45;sfx('glove');toast('擋住了！',[],350);return}u.cd=.17;u.n++;u.ow=.22;shake=.14;sfx('bat');sfx('drop');burst(UP[0]+u.side*.3,UP[1]+.3,0,4,1.7);if(u.n%3===1)(rl('fre')?hitter:ump).cap=0;toast(pick(['碰！','咚！','啪！','哎唷！']),[],320);
  if(u.n>=(rl('fre')?CFG.free.ko:CFG.ump.ko)){u.ko=1;shake=.4;cheer(1);toast(rl('fre')?'捕手倒地！':'主審倒地！',[],1200);vis('lgo',0)}}
function stepUmp(){const u=A.u;u.t+=DT;u.cd-=DT;u.jab+=DT;u.ow=(u.ow||0)-DT;gaze();
  if(phase==='urun'){const k=cl(ph/u.T);W.x=mix(u.x0,UP[0],k);W.y=mix(u.y0,UP[1]+2,k);W.m=k<1?1:0;W.ph=(W.ph||0)+W.m*DT*6;if(k>=1){go('ump');toast('');/* 手機直向時會蓋住下面的說明 */u.t=0;W.m=0;vis('lgo',1);txt($('lgo'),'揍！');$('lgo').classList.add('y');vis('ltip',1)}return}
  if(phase==='ump'){const q=game()&&!u.tr;if(q&&ph>CFG.ump.ask)return umpAsk();txt($('ltip'),q?'要揍就連按「揍！」，不揍只算質疑':'連按「揍！」　打中 '+u.n+' 下　剩 '+Math.max(0,Math.ceil(CFG.ump.t+(u.t0||0)-ph))+' 秒');u.bl-=DT;if(!u.ko&&(u.nx-=DT)<=0){u.bl=rnd(.4,.65);u.nx=u.bl+rnd(.8,1.3)}
    if(ph>CFG.ump.t+(u.t0||0)||u.ko&&(u.kt=(u.kt||0)+DT)>1.1){clear();go('uend');if(!rl('fre'))noise(2600,8,.8,.02,.5);toast(rl('fre')?'看電視重播！':game()?'要被驅逐了！':'裁判生氣了！',[rl('fre')?(u.ko?'捕手躺在地上':u.n?'捕手抱著頭':'一拳都沒打到'):u.ko?'主審躺在地上比手勢':u.n?'主審抱著頭比手勢':'一拳都沒打到',...(game()&&!rl('fre')?['先看電視重播']:[])],1700)}return}
  if(u.q){if(ph>2.4)askDone()}else if(ph>1.8)umpRep()}
/* 衝過去但沒出手，只算質疑（作者定的）：維持原判、吃一次警告，不扣分也不罰款。
   以前揍過很多次的同一個主審，才有機會直接趕人 */
function umpAsk(){const u=A.u,o=bat()?A.who:S.me,f=rl('fre'),out=!f&&umpHate()>=UMPD.OLD&&luck(CFG.ump.mad*(umT()?CFG.talkU[0]:1)),L=[];u.q=1;clear();go('uend');
  if(out){if(bat()){if(A.end!=='k')off();const n=relieve(o);if(A.end!=='k'){A.who=n;A.tot=S.tot?.(n)}L.push(o+'被驅逐，換'+n+(A.end==='k'?'替補':'接著打'))}else{off();if(S.sea)seaSub();else S.me=S.spare.shift();S.slip=0;inc('ej');L.push(o+'被驅逐，換'+S.me+'上來投')}}
  else L.push(f?'捕手：不然你來蹲':'維持原判，沒有被驅逐');A.UL=L;hud();if(!f)noise(2600,8,.8,.02,.5);toast(out?'又是你，出去！':f?'只是問問':'警告！',[f?'沒有出手，維持原判':out?UMPD.nm(S.um)+'被你揍過 '+umpHate()+' 次，記仇了':UMPD.nm(S.um)+'：'+pick(['再吵就請你出去','我看得很清楚','回去站好']),...(f?[]:L)],2300)}
function askDone(){const L=A.UL;toast('');if(pit()){stand();W.zm=.2;W.g=[0,0,.95];W.pit=-.04;return jcEnd(0,2)}W=null;if(A.end==='k')return finishPA('三振…',...L);ready()}
// 重播：先換人和改判，畫面停在好球帶和進壘點
/* 打到一半被驅逐：st0 是驅逐前的紀錄，之後的成績都算替補的 */
function off(){A.sub=1;A.st0={...S.st};A.add0=A.add}
// 投手中途被驅逐，替補又接著守備時，把分數拆成 [原本的人, 替補]；沒有就回傳 null
const split=(S,A)=>{if(!A.sub||A.sb===undefined||A.vs.length<=A.sb)return null;const f=(l,d)=>Math.max(0,Math.round([0,1,2].reduce((a,i)=>a+l.reduce((q,v)=>q+v[i],0)/Math.max(1,l.length),0)+d));return[f(A.vs.slice(0,A.sb),A.add0),f(A.vs.slice(A.sb),A.add-A.add0)]}
function umpRep(){const U=CFG.ump,bad=umpBad(),u=A.u,L=['電視重播：'+(P.zone?'有進好球帶':'沒進好球帶')];go('urep');clear();snap=1;inc('uk');const calm=!bad&&game()&&!rl('fre')&&umT()&&luck(CFG.talkU[1]),calmT='你跟新主審講了三分鐘道理，他讓你留下來';if(game()&&!rl('fre'))umpSwap();ev=bad?'ump':'uno';A.bad=bad;if(bad)bonus(Math.min(12,u.n+(u.ko?3:0)),'揍裁判');else bonus(-U.bad,'亂揍');
  // 賽季的「裁判收集者」：改判成功加 1 分，亂揍扣 1 分。只算例行賽
  const uc=S.sea&&!S.po&&!rl('fre')?'裁判收集 '+(bad?'+1':'-1'):'';if(uc)(S.uj||=[]).push([bat()?A.who:S.me,bad?1:-1]);const fn=S.sea&&!bad&&S.fine&&!rl('fre')?'罰款 '+S.fine+' 元':'';if(fn)S.uw=(S.uw||0)+1;
  if(bat()){W=null;if(bad){A.s--;A.b++;L.push('現在是 '+A.b+' 壞 '+A.s+' 好');if(A.end==='k'){A.end='';S.outs--}if(A.b>=4&&game())A.end='bb'}if(rl('fre')){if(u.ko)L.push(u.ko?'捕手被抬下去，換人蹲捕':'捕手沒倒，繼續蹲捕');if(!bad)L.push('捕手沒判錯，'+wild())}else if(game()){const o=A.who;if(bad)L.push('驅逐取消，'+o+'繼續打');else if(calm)L.push(calmT);else if(A.end==='k')/* 已經三振，這個打席是他自己的 */L.push(o+'被驅逐，由'+relieve(o)+'替補');else{off();A.who=relieve(o);A.tot=S.tot?.(A.who);L.push(o+'被驅逐，換'+A.who+'接著打')}}}
  else{stand();W.zm=.2;W.g=[0,0,.95];W.pit=-.04;if(game()){const o=S.me;if(bad)L.push('驅逐取消，'+o+'繼續投');else if(calm)L.push(calmT);else{off();if(S.sea)seaSub();else S.me=S.spare.shift();S.slip=0;inc('ej');L.push(o+'被驅逐，換'+S.me+'上來投')}}}
  A.UL=L.slice(1);if(game()&&!rl('fre')){S.uf=bad?1:-1;S.tea=0;L.push(bad?'新來的'+UMPD.nm(S.um)+'，看起來很怕你':'新來的'+UMPD.nm(S.um)+'記仇了，會故意判你吃虧')}/* 1 怕你、-1 記仇，以最後一次為準 */L.push(...(u.pl||[]));if(uc||fn)L.push([uc,fn].filter(Boolean).join('，'));hud();toast(bad?'誤判！改判'+(bat()?'壞球':'好球'):rl('fre')?'重播是好球，不改判':'裁判沒看錯…',L,2600);cheer(bad?1:.4,bad?0:1)}
/* 自由心證日：重播證明對手沒判錯就是亂揍，對手火氣上升（和亂判共用），滿了換他們衝過來打 */
const wild=()=>{S.ang=Math.min(1,(S.ang||0)+CFG.free.wild);return'亂揍！對手火氣升到 '+Math.round(S.ang*100)+'%'};
function angGo(f){if(!FREE()||!bat()||!(S.ang>=1))return f();S.ang=0;const w=W,m=A.who;clear();toast('對手受夠了！',['換他們衝過來打',...pen(0)],1500);cheer(1);noise(500,.6,1,.1,1.2);go('riot');A.go2=()=>fight([m,...S.line.filter(n=>n!==m)].slice(0,6),foes().slice(0,6),q=>{W=w;bonus(Math.round(q.perf*.4),'打架');inc('win',q.win?1:0);(S.bj||=[]).push([m,brawlPt(q)]);if(!stays(q,0,m)&&S.bench.length){const nw=relieve(m);if(!A.end){off();A.who=nw;A.tot=S.tot?.(nw)}S.news.push(m+'倒下了，換'+nw+'上場')}hud();f()})}
function umpDone(){if(bat()&&game()&&S.ang>=1&&FREE())return angGo(umpDone);const bad=A.bad,L=A.UL;toast('');if(pit())return jcEnd(bad,1);if(!game()){A.pr=bad?[1,1,1]:[.2,.4,.2];return result(bad?'改判壞球！':'裁判沒看錯…',bad?'揍得有道理':'那球真的是好球')}
  if(A.end==='k')return finishPA('三振…',...L);if(A.end==='bb'){const c=A.cs;/* 改判成保送：被迫進壘的跑者剛才盜壘出局不算 */if(c&&(c.r===1||c.b0)){S.outs--;S.bases[c.r-1]=1;if(S.rn){S.rn[c.r-1]=c.n;S.sbl.pop()}L.unshift('跑者的盜壘出局取消')}force();hud();return finishPA('改判保送！',...squeeze(),...L)}ready()}
function umpScene(){const u=A.u,q=rl('fre')?hitter:ump;if(q===hitter){stick.visible=false;flip(q,1)}q.x=UP[0];q.y=UP[1];q.face=Math.atan2(W.x-q.x,-(W.y-q.y));q.G.scale.setScalar(1.15);
  if(phase==='urun'){q.pose='point';q.mood='angry'}else if(u.ko){q.pose='fall';q.mood='dizzy'}else if(phase==='uend'){q.pose='point';q.mood='shout'}else if(u.bl>0){q.pose='block';q.mood='angry'}else if(u.ow>0){q.pose='ouch';q.mood='dizzy'}else{q.pose=u.n?'dizzy':'hips';q.mood=u.n>4?'sorry':'shout'}pose(q,.35);
  const kf=Math.tan(cam.fov*Math.PI/360)/Math.tan((cam.aspect<.8?68:54)*Math.PI/360),wd=cl(cam.aspect/.5,.85,1.6);[[hand,1],[hand2,-1]].forEach(([m,s])=>{const j=phase==='ump'&&u.side===s?Math.sin(cl(u.jab/.2)*Math.PI):0,b=Math.sin((W.ph||0)*2.6+s)*.02;m.visible=true;tv.set(s*mix(.24*wd,.05,j),mix(-.36,-.1,j)+b,mix(-.56,-.95,j));tv.x*=kf;tv.y*=kf;m.scale.set(kf*s,kf,kf);m.position.copy(tv).applyMatrix4(cam.matrixWorld);m.quaternion.copy(cam.quaternion).multiply(Eu(mix(-.9,-1.35,j),s*-.2,s*.25))})}
/* 投手的滿球數判決：投到邊邊角角，打者沒揮，看主審怎麼判 */
/* 自由心證日：沒有主審，守備的隊自己判。把壞球判成好球，對手的火氣 S.ang 會上升，差越多升越快，滿了就衝過來打。
   打輸的人倒下，這場不能再上，但不算驅逐 */
function freeCall(){sfx('glove');A.end='';A.fc=1;W.zm=.2;const e=edge(P.px,P.pz),def=P.zone?0:1;toast('');ask('兩好三壞，這球你來判！對手火氣 '+Math.round((S.ang||0)*100)+'%',[{t:'好球！',s:'判三振',c:'r',f:()=>freeEnd(1,e)},{t:'壞球',s:'保送他',c:'c',f:()=>freeEnd(0,e)}],4.5,def,1)}
function freeEnd(st,e){const lie=st&&!P.zone,L=[P.zone?'電視重播：有進好球帶':'電視重播：沒進好球帶'];clear();if(lie)S.ang=Math.min(1,(S.ang||0)+.3+cl((e-1)*.6,0,.5));noise(st?1200:500,1,.4,.02,.12);
  if(!lie||S.ang<1){A.fc=0;if(lie){L.push('對手火氣升到 '+Math.round(S.ang*100)+'%');say(fresh(TK.HURT),1.6,1)}else if(!st&&P.zone)L.push('你也太老實了');A.UL=L;A.fcT=1;return jcEnd(st,2)}
  A.fc=0;S.ang=0;toast('對手受夠了！',[A.who+'帶頭衝過來',...pen(0)],1300);cheer(1);noise(500,.6,1,.1,1.2);go('rush2');W.zm=.5;A.go2=()=>fight([S.me,...[...S.line,...S.spare].filter(n=>n!==S.me)].slice(0,6),[A.who,...foes().filter(n=>n!==A.who)].slice(0,6),q=>{stand();const o=A.who,L=[];
    if(stays(q,1,o))L.push(o+'沒倒下，留在場上');else{const nw=S.relF?.(S.ord%9,[...(S.gone||[]),o,...S.hits.map(x=>x.n)]);if(nw){(S.gone||=[]).push(o);(S.sub||={})[S.ord%9]=nw;L.push(o+'倒下了，這場不能再上')}}if(!stays(q,0,S.me)&&S.pen?.length){const m=S.me;S.pout=[...(S.pout||[]),[m,S.opp,S.outs]];S.me=S.pen.shift();S.slip=0;L.push(m+'倒下了，換'+S.me+'上來投')}
    bonus(Math.round(q.perf*.4),'打架');inc('win',q.win?1:0);inc('bp',brawlPt(q));A.UL=['對手不服，重播沒進好球帶',q.win?'打贏了':q.tie?'打成平手':'打輸了',...L,...ptL(q)];jcEnd(0,3)})}
/* 壘間的判決：守備時球到壘包，停下來讓玩家喊。真的結果是 o，差 m 秒；喊完放進 W.jo，再呼叫 f 接著算 */
let JF=null;const FREE=()=>!!(rl('fre')&&game()&&JF);
function askB(n,o,m,f){if(!FREE()||W.jo!==undefined)return false;clear();JF({n:['','一壘','二壘','三壘','本壘'][n],ang:S.ang,out:!!o,m},v=>{W.jo=v;if(v&&!o){S.ang=Math.min(1,(S.ang||0)+.3+cl(m*.4,0,.5));W.jl='亂判！對手火氣 '+Math.round(S.ang*100)+'%';if(S.ang>=1){S.ang=0;return mobF(()=>{W.jo=0;W.jl='對手不服，重播改判安全。'+W.jl;f()})}}else if(o&&!v)W.jl='其實是出局，你也太老實了';f()});return true}
/* 對手火氣滿了衝過來，等於他們不服這一球：打完看重播，亂判的就改回來，跟我們抗議的規則一樣 */
function mobF(f){const m=pit()?S.me:S.line?.[S.at?.C]||'你';cheer(1);noise(500,.6,1,.1,1.2);fight([m,...[...(S.line||[]),...(S.spare||[])].filter(n=>n!==m)].slice(0,6),foes().slice(0,6),q=>{const w=W;if(pit()&&!stays(q,0,m)&&S.pen?.length){S.pout=[...(S.pout||[]),[m,S.opp,S.outs]];S.me=S.pen.shift();S.slip=0;W.jl=m+'倒下了，換'+S.me+'上來投'}else W.jl=q.win?'還打贏了':q.tie?'打成平手':'被打了一頓';bonus(Math.round(q.perf*.4),'打架');inc('win',q.win?1:0);inc('bp',brawlPt(q));f()})}
function jcall(){const U=umpC(),st=S.uf&&game()?S.uf>0:Math.random()<(P.zone?U.wrong:U.soft)?!P.zone:P.zone;sfx('glove');A.end='';A.st=st;if(game()&&!rl('fre'))UMPD.call(S.ub?.q,S.um,st!==!!P.zone);W.zm=.2;go('jc');toast(st?'好球！':'壞球！',[st?(S.uf>0&&!P.zone?ufT():'打者站著看'):S.uf<0?'主審瞪著你':'主審搖頭'],1800);if(st)cheer(1);else if(canU()){umpBtn();vis('ltip',1);txt($('ltip'),'覺得他看錯了？')}}
function jcEnd(st,u){clear();const L=u?A.UL:[];if(st){inc('sk');adv({},0);A.end='k';return evDone([36,36,18],u===1?'改判三振！':'三振！',...L)}const r=adv(HBM());A.end='bb';evDone(u&&!A.u?.q?[14,16,8]:[26,24,14],u===3?'改判保送…':'保送…',...L,...lost(r))}

/* ==================== 捕手 ==================== */
const RUNK=k=>k==='steal'||k==='pick',LAST=()=>S.bases.every(x=>x);
// 這種狀況現在會不會發生
const can=(k,B=S.bases,o=S.outs)=>!(rl('slow')&&/^(steal|pick)$/.test(k))&&({steal:S.dzr?B[0]&&!B[1]?!dzAt(0):B[1]&&!B[2]&&!dzAt(1):B[0]&&!B[1]||B[1]&&!B[2],pick:B[0]||B[1],dirt:B.some(x=>x),home:0,force:0,bunt:!B[2]&&o<2&&(B[0]||B[1]||Math.random()<.3),drib:!B.every(x=>x),pop:1,...(rl('hro')?{}:{home:B[1]||B[2]&&o<2,force:B.every(x=>x)})})[k];
const wk=w=>{const a=Object.entries(w).filter(([k])=>can(k));return a.length?wpick(Object.fromEntries(a)):null};
// 一個打者：壘上有人時先抓跑者，再處理打出去的球
function catTurn(one){A.vs=[];A.hd=[];A.opp0=S.opp;A.plan=one?[one]:S.bases.some(x=>x)&&Math.random()<(rl('slow')?.2:.8)?(Math.random()<.75?['pre','post']:['pre']):['post'];nextEv()}
function nextEv(){if(S.outs>=3||beat()||A.end||!A.plan.length)return catEnd();if(pit()){if(A.sub)A.sb??=A.vs.length;A.k=A.plan.shift();if(A.k==='own')return ready();if(A.k==='post')A.k=pitPick();return ready()}const t=A.plan.shift(),k=t==='pre'?wk({steal:6*fx('st'),pick:2.5,dirt:1.5}):t==='post'?wk({bunt:1.8*fx('bt'),drib:1.6,pop:big()?.4:1,home:6,force:9}):t;if(!k)return nextEv();A.k=k;ready()}
function evDone(v,h,...L){L.push(...foL());if(W?.jl)L.push(W.jl);clear();hud();if(!game()){A.pv=v;return result(h,...L)}A.vs.push(v);A.hd.push(h);A.L=L;if(A.end||S.outs>=3||!A.plan.length)return catEnd();toast(h,L,1700);go('evd')}
function catEnd(){const h=A.hd.at(-1)||'';let L=A.L||[];if(!A.end&&(S.outs>=3||S.sea))A.nob=1;if(!A.end&&S.outs<3&&!S.sea){others(1,0);S.ord--;L=[...L,S.news.pop()||''].filter(Boolean)}hud();finishPA(h,...L)}
function blockNow(){if(phase!=='fly'||P.blk||!P.dirt)return;P.blk=P.t;sfx('throw')}
function catCross(){A.np++;if(P.hb){flash=.4;sfx('bat');sfx('drop');hitter.cap=0;burst(hitter.x,hitter.y+1.5,2,5,1.4);return hbCall()}
  if(RUNK(A.k)||P.dirt)return;sfx('bat');shake=.12;A.end='play';if(A.k==='pop')return popUp();if(A.k==='home')return homePlay();if(A.k==='force')return forcePlay();buntPlay()}
function mittCross(){vis('lgo',0);
  if(P.dirt){const ok=P.blk&&P.t-P.blk<.7&&P.t-P.blk>.02,B=S.bases;sfx(ok?'glove':'drop');if(ok){P.in=1;inc('blk')}else{P.by=1;if(rl('hro'))S.bases=spots(hold(B,ROLL)[0]);else{S.opp+=B[2];S.bases=[0,B[0],B[1]]}sync()}return evDone(ok?[40,40,20]:[0,20,P.blk?8:0],ok?'擋下來了！':'沒擋住…',ok?'跑者不敢動':P.blk?'按太早或太晚':'要按「擋球」')}
  sfx('glove');P.in=1;runGo()}
/* 阻殺和牽制：看跑者要跑還是離壘太遠，紅線在黃色區塊時傳才準 */
function runGo(){go('steal');clear();const B=S.bases;W={r:W0.r,go:W0.go,t:0,rt:P.T,run:byD(CFG.cat.run)-(A.h.r>.7?.12:0),back:byD(CFG.cat.back)};vis('lbar',1);const e=$('lth');e.innerHTML=[W.r+1,W.r].map(n=>`<button class="lb" data-n="${n}">傳${'　一二三'[n]}壘</button>`).join('');vis('lth',1)}
let W0={r:1,go:1};
function pickRunner(){const B=S.bases,r=A.k==='steal'?(B[0]&&!B[1]?1:2):B[0]?1:2;W0={r,go:A.k==='steal'}}
function stealThrow(n){if(phase!=='steal'||W.th||W.t<.08)return;if(!n)n=W.go?W.r+1:W.r;W.th=W.t;W.n=n;const e=Math.abs(W.bar-.5);W.e=e;W.wild=e>.38;W.arr=W.t+.22+D2([0,0],B4[n])/armV()+(e<.14?0:.1+e*.85);clear();sfx('throw')}
function stealEnd(){const g=W.go,right=W.n===(g?W.r+1:W.r),o=W.jo??(W.th&&right&&!W.wild&&(g?W.arr+W.rt<W.run:W.th<W.back&&W.e<.24)),B=S.bases,i=W.r-1,nm=g?'盜壘':'牽制';if(W.th&&right&&!W.wild&&askB(W.n,o,g?Math.abs(W.run-W.arr-W.rt):.3,stealEnd))return;
  const rw=S.rn?.[i],bad=W.wild&&W.th;if(g&&rw)(S.sbl||=[]).push([rw,o?0:1]);if(o){S.outs++;B[i]=0;sync(0,[W.r]);inc(g?'cs':'pk');cheer(1)}else if(g||W.wild&&W.th){const push=f=>{if(f<3&&B[f])push(f+1);if(rl('hro')&&(f>2||B[f]))return;B[f-1]=0;if(f>2)S.opp++;else B[f]=1};push(W.r);if(g&&W.wild&&W.th&&W.r<3)push(W.r+1);if(bad)inc('er');sync(0,[],bad?1:0)}// 前面的壘有人就一起往前推
  const why=!W.th?(g?'沒有傳':'跑者回壘了'):W.wild?'傳歪了':!right?(g?'傳錯壘包了':'他沒有要跑'):o?'':g?'慢了一點':W.th>=W.back?'跑者已經回壘':'不夠準';
  evDone([40,o?40:W.th&&right?16:0,o?20:W.th&&right?cl(1.4-W.th)*14:0],o?(g?'阻殺成功！':'牽制出局！'):g?'盜壘成功…':W.wild&&W.th?'暴傳…':'跑者安全',...(why?[why]:[]))}
function hbCall(){go('hb2');clear();S.hbp++;if(big()&&luck(dk(1)))S.dzO=A.who;inc('hb');toast('砸中了！',[A.who+'倒在地上'],1500);A.end='hbp'}
const spare=()=>S.sea?left():S.spare?.length||0;
// 賽季一場最多被驅逐 max 個人；relieve 由賽季決定誰上來替補
const left=()=>Math.max(0,Math.min(S.max-S.out,S.bench.length)),// 自由心證日沒有驅逐：打架沒倒下的人留在場上，倒下的才換人
  stays=(r,i,n)=>!!rl('fre')&&!r.ko?.[i].includes(n),bye=()=>rl('fre')?'倒下了':'被驅逐',relieve=o=>{if(S.sea&&rl('fre'))return S.bench.length?S.rel(S,o):o;if(S.sea){S.out++;(S.ejl||=[]).push(o);return S.rel(S,o)}const n=S.bench.shift(),i=S.line.indexOf(o);if(i>=0)S.line[i]=n;return n};
function hbNext(){const b=Math.random()<CFG.cat.brawl*(.6+.7*A.h.t)*hitK(),e=!rl('fre')&&Math.random()<CFG.cat.eject;force();S.fear=3;hud();const me0=S.cn||US[S.cat],done=(r,ej)=>{const L=[A.who+'上一壘'];if(r){bonus(Math.round(r.perf*.4),'打架');inc('win',r.win?1:0);inc('bp',brawlPt(r));L.push(...ptL(r))}if(ej){let sub;if(S.sea){relieve(me0);sub=S.line[S.at.C]}else{const i=S.line.indexOf(me0);sub=S.spare.shift();if(i>=0)S.line[i]=sub}S.cat=US.indexOf(sub);bonus(-20,'驅逐');L.push(me0+bye()+'，換'+sub+'蹲捕');noise(2600,8,.8,.02,.5)}else L.push(rl('fre')?'今天沒有裁判，繼續比賽':'裁判只給警告');inc('ej',ej?1:0);finishPA(r?(r.win?'打贏了！':r.tie?'打成平手':'打輸了…'):ej?'驅逐出場！':'逃過一劫',...L)};
  if(!b)return done(null,e);toast('板凳清空！',[A.who+'衝過來了',...pen(0)],1300);cheer(1);go('rush2');A.go2=()=>fight([me0,...(S.sea?[...S.line,...S.spare]:US).filter(n=>n!==me0)].slice(0,6),[A.who,...foes().filter(n=>n!==A.who)].slice(0,6),r=>done(r,rl('fre')?!stays(r,0,me0):e||Math.random()<.4))}
/* 從上方看的狀況：追高飛球、本壘觸殺、短打、本壘封殺 */
function popUp(){go('pop');clear();hud();let x,y;do{x=rnd(-5.5,5.5);y=rnd(-7,2.5)}while(hyp(x,y+1.2)<3);W={x:0,y:-1.2,bx:x,by:y,t:0,T:byD({easy:3.3,mid:2.9,pro:2.55}),m:0};toast('高飛球！',['跟著箭頭跑到落點'],1300);sfx('bat')}
const dizzy=p=>big()&&luck(p*dk(0))&&(S.dzN=1);
function popEnd(ok){if(pit())return pupEnd(ok);sfx(ok?'glove':'drop');if(ok){S.outs++;inc('pop')}else if(game())A.end='';evDone(ok?[40,40,20]:[0,20,6],ok?'接殺！':'沒接到，界外球',...(!ok&&dizzy(.5)?['你被大球砸暈，要躺一個打席']:[]))}
function homePlay(){if(pit())return wildHome();go('home');clear();const e=byD({easy:.35,mid:.12,pro:0}),t0=1.6,T0=t0+rnd(1.5,1.9);/* 先看到球打出去，外野手撿到才傳回來 */W={t0,ob:1,sac:!S.bases[1],x:0,y:-.5,t:0,T:T0,...plate(),sx:pick([-1,1])*rnd(4,20),sy:rnd(40,47),has:0,run:T0+rnd(.75,1.2)+e,cd:0,m:0,lu:0};if(W.sac)S.outs++;hud();vis('lgo',1);txt($('lgo'),'觸殺');$('lgo').classList.remove('y');toast(W.sac?'高飛犧牲打！':'安打！跑者衝本壘',['外野手會傳回來，先接球再觸殺'],1500)}
// 跑者離本壘幾公尺：最後 0.7 秒滑壘，速度慢下來。被觸殺後停在原地
const runD=()=>{const q=Math.max(0,W.run-(W.ft??W.t));return q<.7?q*5.2:3.64+(q-.7)*7.6},homeRun=()=>{const u=cl(runD()/27.4);return[-19.4*u,19.4*u]};
// 接球的位置在跑者路線的旁邊，他才會從你面前滑進來
function plate(){let x,y;do{x=rnd(.1,1.6);y=rnd(.1,1.6)}while(x+y<1.6||x+y>2.5);return{bx:x,by:y}}
// 拿著球時不會站到跑者的路線上，不然他會直接穿過你
function offLine(){const k=(W.x+W.y)/1.414,m=1.05-k;if(m>0&&k>-1.05&&W.y-W.x>-1.6&&W.y-W.x<14){const v=Math.min(m,6*DT);W.x+=v*.707;W.y+=v*.707}}
/* 短打、軟弱滾地球：跑去撿起來，選壘包傳。本壘封殺：踩著本壘接球，再傳一壘 */
function buntPlay(){go('field');clear();const B=S.bases,bu=A.k==='bunt',a=rnd(-38,38)*Math.PI/180,d=bu?rnd(3.5,7.5):rnd(6,10.5),f=(byD(CFG.cat.first)-(A.h.r-.4)*.3)*(rl('rnd')?.85:1);W={x:0,y:-.7,t:0,ax:Math.sin(a)*d,ay:Math.cos(a)*d,T:bu?1.3:1.6,m:0,has:0,arr:{1:f+(bu?.1:0),2:B[0]?f-(bu?.75:.55):0,3:B[0]&&B[1]?f-(bu?.75:.55):0},ball:[0,0,1]};toast(bu?'短打！':'軟弱滾地球！',[rl('rnd')?'衝出去撿，拿球砸跑者':'衝出去撿，選壘包傳'],1200)}
function forcePlay(){go('field');clear();const s=pick([-1,1]);W={force:1,x:0,y:-.8,t:0,T:2.1+.3,sx:s*rnd(8,15),sy:rnd(21,27),ax:rnd(-.9,.9),ay:rnd(.1,.9),m:0,has:0,arr:{1:byD(CFG.cat.first)+.4,2:0,3:0},home:2.4+byD({easy:.8,mid:.6,pro:.45}),ball:[0,0,1]};toast('滿壘滾地球！',['踩著本壘接球，再傳一壘'],1300)}
const padR=()=>{const r=rl('rnd');for(const b of $('lpad').children){const n=+b.dataset.n;if(n===1)txt(b,r?'砸他！':'一壘');if(!n)txt(b,r?'不丟':'不傳');b.hidden=r?n>1:n===4&&!pit()}};
function padOn(){vis('lpad',1);if(pit()){pitPad();return padR()}padR();for(const b of $('lpad').children){const n=+b.dataset.n;b.disabled=n>0&&!W.arr[n];const q=n>0&&W.arr[n]&&W.t+.5+D2([W.x,W.y],B4[n])/armV()<W.arr[n];b.classList.toggle('y',dif()==='easy'&&n>0&&q&&![3,2,1].some(m=>m>n&&W.arr[m]&&W.t+.5+D2([W.x,W.y],B4[m])/armV()<W.arr[m]))}}
function padThrow(n){if(phase!=='field'||!W.has||W.th||W.hold||n&&!W.arr[n])return;vis('lpad',0);if(!n){W.hold=W.t;return}W.th=W.t;W.n=n;W.fx0=W.x;W.fy0=W.y;let b=B4[n];if(rl('rnd')){const z=W.arr[1],f=s=>rpos(cl((s-.45)/(z-.45),0,1));let s=W.t+.3;for(let i=0;i<5;i++){b=f(s);s=W.t+.22+D2([W.x,W.y],b)/armV()}}W.tp=b;W.at=W.t+.22+D2([W.x,W.y],b)/armV()+(W.m>.75?.12:0);sfx('throw')}
// 板球日：對手的跑者有時會閃掉，球滾到他後面，要自己去撿回來再砸一次
const DG9={easy:.2,mid:.35,pro:.5};
function dodged(b){const t0=W.t,dx=b[0]-W.fx0,dy=b[1]-W.fy0,d=hyp(dx,dy)||1,L=rnd(3,5.5);W.dg=(W.dg||0)+1;W.has=0;W.th=0;W.n=0;W.tp=null;W.gl=0;W.lo=t0+.3;W.lim=t0+4.5;W.fp=t=>{const u=cl((t-t0)/.9),k=1-(1-u)*(1-u);return[b[0]+dx/d*L*k,b[1]+dy/d*L*k,.1+Math.abs(Math.cos(u*8))*.8*(1-u)]};W.ball=W.fp(t0);sfx('drop');toast('他閃掉了！',['快去撿球，再砸一次'],1100)}
// 撿滾地球沒抓穩，彈到旁邊要再撿一次。一球最多一次
function bobble(){const t0=W.t,[x,y,z]=W.ball,a=rnd(0,6.28),L=rnd(1.9,2.9);W.bb=1;W.lo=t0+.45;W.lim=Math.max(W.lim||3.4,t0+2.5);W.fp=t=>{const u=cl((t-t0)/.8),k=1-(1-u)*(1-u);return[x+Math.sin(a)*L*k,Math.max(.1,y+Math.cos(a)*L*k),.1+Math.abs(Math.cos(u*8))*.8*(1-u)]};W.ball=W.fp(t0);sfx('drop');toast('沒抓穩！',['彈出來了，快撿'],900)}
function stepField(){W.t+=DT;const t=W.t;if(!W.th)walk((pit()?byD(CFG.pit.run):W.force?4.6:6)*(X.mo.run||1));else gaze();
  if(W.force){const g=[W.sx,W.sy];if(t<1.35){const u=cl(t/1);W.ball=[g[0]*u,g[1]*u,u<1?.15+Math.abs(Math.sin(u*9))*.4*(1-u):1.4];if(u>=1&&!W.pu){W.pu=1;sfx('glove')}}else{if(!W.tt){W.tt=1;sfx('throw')}const u=(t-1.35)/(W.T-1.35);W.ball=[mix(g[0],W.ax,u),mix(g[1],W.ay,u),Math.max(.15,1.4+3*u*(1-u))];if(!W.has&&u>=1){if(u<1.3&&hyp(W.x-W.ax,W.y-W.ay)<1.5){W.has=t;sfx('glove');const fo=()=>{W.fo=1;S.outs++;inc('fh');toast('本壘封殺！',['快傳一壘'],900);cheer(.6);hud();if(S.outs>=3)W.hold||=t};if(hyp(W.x,W.y)<1.9&&!askB(4,t<W.home,Math.abs(t-W.home),()=>{const v=W.jo;delete W.jo;if(v)fo()})&&t<W.home)fo()}else if(u>1.6)W.hold||=t}}}
  else{const u=cl(t/W.T),k=1-(1-u)*(1-u);if(!W.has)W.ball=W.fp?W.fp(t):[W.ax*k,W.ay*k,.1+Math.abs(Math.sin(u*9))*.35*(1-u)];if(!W.has&&t>(W.lo||.4)&&W.ball[2]<2.4&&hyp(W.x-W.ball[0],W.y-W.ball[1])<1.3){if(!W.bb&&!rl('rnd')&&oops(1))return bobble();W.has=t;sfx('glove')}if(!W.has&&(t>(W.lim||3.4)||W.dg&&t>W.arr[1]+.6))W.hold||=t}
  if(W.has&&!W.th&&!W.hold){W.ball=[W.x+.4,W.y+.1,1.4];padOn();if(t>Math.max(...[1,2,3,4].map(n=>W.arr[n]||0)))W.hold||=t}
  if(W.th){const u=cl((t-W.th-.1)/(W.at-W.th-.1)),b=W.tp||B4[W.n];W.ball=[mix(W.fx0,b[0],u),mix(W.fy0,b[1],u),1.6+4*u*(1-u)*(rl('rnd')?.3:1.1)];if(u>=1&&!W.gl&&rl('rnd')&&W.at<W.arr[1]&&luck(DG9[dif()]*.5**(W.dg||0)))return dodged(b);if(u>=1&&!W.gl){W.gl=1;if(rl('rnd')&&W.at<W.arr[1]){sfx('bat');sfx('drop');burst(b[0],b[1],3,8,1.3);toast('砸中了！',[],900)}else sfx(rl('rnd')?'drop':'glove')}if(t>W.at+.45)fieldEnd()}else if(W.hold&&t>W.hold+.6)fieldEnd()}
// 球一直沒撿到、沒接到，算一次失誤
const miss=o=>{if(!W.has&&!W.dg||W.bb&&!o){inc('er');A.er=1}};
function fieldEnd(){vis('lpad',0);if(W.th&&W.n&&W.has&&W.arr[W.n]&&askB(W.n,W.at<W.arr[W.n],Math.abs(W.at-W.arr[W.n]),fieldEnd))return;if(pit())return pitField();const B=S.bases,n=W.th?W.n:0,o=W.jo??(n&&W.at<W.arr[n]),sp=W.has?cl(1.5-((W.th||9)-W.has))*20:0;
  if(W.force){let h;if(!W.fo){if(!o||S.outs<2)S.opp++;h='沒守住本壘…'}const bo=o&&S.outs<3;if(bo){S.outs++;B[0]=0;if(W.fo)inc('dp')}miss(1);sync(batN(),[...(W.fo?[3]:[]),...(bo?[0]:[])],W.has?0:1);if(W.fo)h=o?'本壘雙殺！':'本壘封殺！';else if(o)h='抓到打者';if(o)cheer(1);return evDone([W.fo?40:W.has?20:0,o||S.outs>=3?40:n?18:8,sp],h,...(!W.has?['要站到黃圈裡接球']:n&&!o?['一壘慢了一點']:[]))}
  const a=[1,B[0]?1:0,B[1]&&(B[0]||!B[2])?1:B[2]];if(B[1]&&!B[0]&&B[2])a[1]=1;
  if(o){S.outs++;if(n===1)a[0]=0;else if(n===2)a[1]=0;else a[2]=0;inc('bu');cheer(.8)}S.bases=a;miss(o);sync(batN(),o?[n-1]:[]);
  evDone([W.has?40:0,o?(n>1?40:34):n?14:0,sp],o?rl('rnd')?'砸中出局！':B4N[n]+(n>1?'封殺！':'出局！'):'安全上壘',...(!W.has?['沒撿到球']:!n?['沒有傳']:!o?['慢了一點']:n>1?['抓到前面的跑者']:[]))}
const B4N=['','一壘','二壘','三壘'];
function tagNow(){if(phase!=='home'||W.end||W.cd>0)return;W.cd=.4;W.lu=.25;const[x,y]=homeRun(),d=hyp(x-W.x,y-W.y);sfx('throw');if(!W.has)return toast('還沒接到球！',[],500);if(d<byD(CFG.cat.tag)){W.end=.01;W.out=1;W.ft=W.t;shake=.15;sfx('glove');{const k=hyp(x-W.x,y-W.y)||1;burst(x+(x-W.x)/k*1.6,y+(y-W.y)/k*1.6,3,4,.5)}cheer(1);toast(FREE()?'碰到他了！':'觸殺出局！',[],1300)}else toast('太早了！',[],450)}
function homeEnd(){if(W.has&&askB(4,W.out,.3,()=>{W.out=W.jo;homeEnd()}))return;if(W.wp)return wildEnd();const o=W.out,B=S.bases;if(o){S.outs++;inc('tag')}else S.opp++;if(W.sac)S.bases=[B[0],B[1],0];else{if(B[2]&&S.outs<3)S.opp++;S.bases=[1,B[0],0]}if(!W.got)inc('er');A.hit=!W.sac;A.sf=W.sac;sync(batN(),W.sac?(o?[0,3]:[0]):o?[2]:[],W.got?0:1);evDone([W.got?40:0,o?40:0,o?20:W.got?6:0],o?'本壘觸殺！':'跑者得分…',...(W.got?[]:['回傳球要先接到']))}

/* ==================== 投手（火球大追擊）====================
   球自動投，偶爾手滑；玩的是投手守備。W 從頭到尾都是你自己：x、y 位置，yaw、pit 看的方向，g 是要看的地方 */
const ump=guy(2,0),fld=arm[1],dugout=new T.Group(),bench=[],junk=new T.Group();ump.G.scale.setScalar(1.45);let pfv=68,duT=9;
bake([[at(new T.BoxGeometry(9,.25,3.2),0,2.75,0),'#b32614'],[at(new T.BoxGeometry(9,2.7,.2),0,1.35,1.5),'#8fa3b0'],[at(new T.BoxGeometry(.2,2.7,3),-4.4,1.35,0),'#8fa3b0'],[at(new T.BoxGeometry(.2,2.7,3),4.4,1.35,0),'#8fa3b0'],[at(new T.BoxGeometry(9,.12,.12),0,1,-1.5),'#ffd23e']],.03,dugout);own.add(dugout);
// 生涯買的座位跟隊友排在同一排，正面朝球場，是你的位置，所以那一格沒有隊友，板凳也短一截。對手的休息區沒有
const plank=bake([[at(new T.BoxGeometry(8,.18,.7),0,.62,.8),'#c98a3c']],.03,dugout),seat=new T.Group();seat.position.set(-3.1,0,.55);seat.rotation.y=Math.PI;seat.scale.setScalar(1.25);dugout.add(seat);
bake([[new T.CylinderGeometry(.3,.22,.45,14),'#35a7e8']],.03,junk);own.add(junk);
const DP=s=>[s*17,3.5],DUGL=['砸翻了便當，午餐沒了','水桶被打翻，大家都濕了','教練的帽子飛走了','飲料架倒了一排'];
for(let i=0;i<5;i++){bench.push([guy(0,i),guy(1,i)]);bench[i].forEach(q=>q.G.scale.setScalar(1.35))}
const rattle=()=>{duT=0;shake=.25;sfx('drop');noise(300,2,1.4,.001,.3)};
// 飛進休息區的球：s 是 1 往一壘側（對手），-1 往三壘側（我們）
function dugPath(s,T0){const d=DP(s);return{k:'fast',px:d[0],pz:1.3,T:T0,t:0,at(u){const w=cl(u);return[mix(-.4,d[0],w),mix(17,d[1],w),mix(2.2,1.3,w)+6*w*(1-w)]}}}
function drawDug(){const s=pit()?1:-1,d=DP(s),a=Math.atan2(-d[0],-(18.4-d[1]));dugout.position.set(d[0],0,-d[1]);dugout.rotation.y=Math.atan2(d[0],(pit()?18.4:8)-d[1]);/* 打擊時轉向本壘一點，打者才看得到裡面，不會只看到側面的牆 */duT+=1/60;
  const c=Math.cos(dugout.rotation.y),n=Math.sin(dugout.rotation.y);const sit=!pit()&&X.mo.chair;X.chairs.put(seat,sit||'',.035);plank.scale.x=sit?.74:1;plank.position.x=sit?1.02:0;bench.forEach((b,i)=>{const q=b[pit()?1:0];if(sit&&i===0){q.G.visible=false;return}const o=(i-2)*1.5,hit=duT<2.4;q.x=d[0]+o*c+.55*n;q.y=d[1]+o*n-.55*c;q.face=dugout.rotation.y+Math.PI;q.pose=hit?(i===2?'fall':i%2?'jump':'dodge'):i===3?'hips':'sit';q.mood=hit?(i===2?'dizzy':'shout'):'normal';
    if(phase==='riot'){const u=cl((ph-i*.07)/1.75)*.8,tx=(i-2)*1.1,ty=pit()?17.2:17;q.x=mix(q.x,tx,u);q.y=mix(q.y,ty,u);q.pose='run';q.mood='shout';pose(q,.25);q.G.rotation.y=Math.atan2(tx-q.x,q.y-ty)}else pose(q,.2)});
  junk.visible=true;const u=Math.min(duT,1.1),h=duT<1.1?1.2+5*u-4.9*u*u:.25;junk.position.set(d[0]-1.6*c*(1-u*.5)-2*n*u,Math.max(.25,duT>5?.25:h),-(d[1]-1.6*n)-2.2*u*c);junk.rotation.set(duT<9?u*7:0,0,u*4)}
const stand=()=>W={x:0,y:18.1,yaw:Math.PI,pit:-.03,t:0,T:1,m:0,has:1,ball:[0,0,1],arr:{},g:[0,0,1.2],zm:.5};
const pitStill=()=>!['field','home','pop','cov','line',...UPH].includes(phase);
const zoomK=()=>pitStill()?(W.zm||.5)*(cam.aspect<.8?1:.95):1;
const fst=()=>(byD(CFG.cat.first)-(A.h.r-.4)*.3+.15)*(rl('rnd')?.85:1);
const forced=f=>{const B=S.bases;return{1:f,2:B[0]?f-.5:0,3:B[0]&&B[1]?f-.5:0,4:!rl('hro')&&B[2]&&(B[0]&&B[1]||Math.random()<.55)?f-.4:0}};
// 跑者推進：mv 是 {從哪:到哪}，0 是打者；out 是從哪出發的人出局。回傳失分
function adv(mv,out){const B=S.bases,n=[0,0,0];let r=0;if(out!=null&&out>=0)S.outs++;if(rl('hro')){const b=[...B],m={...mv};if(out>0)b[out-1]=0;if(out===0)delete m[0];const[h,x]=hold(b,m);if(x&&S.outs<3){S.outs++;A.fo=1}S.bases=spots(h);sync(0 in mv||out===0?batN():0,[...(out>=0?[out]:[]),...(x?[3]:[])]);return 0}for(const f of[3,2,1,0]){if(f&&!B[f-1]||f===out)continue;const t=f in mv?mv[f]:f;if(t>=4)r++;else if(t)n[t-1]=1}if(S.outs<3)S.opp+=r;S.bases=n;sync(0 in mv||out===0?batN():0,out>=0?[out]:[]);return S.outs<3?r:0}
const PALL={0:1,1:2,2:3,3:4},lost=r=>r?['失 '+r+' 分']:[];
/* 一個打者：先看要不要牽制、會不會手滑，再處理打出去的球 */
function pitTurn(){A.vs=[];A.hd=[];A.opp0=S.opp;if(S.own){A.plan=['own'];A.pt=repN()[0];A.ks=[];A.qs=[];return nextEv()}const B=S.bases,l=[];if(!rl('slow')&&(B[0]&&!B[1]||B[1]&&!B[2])&&Math.random()<.38*fx('st'))l.push('ppk');if(S.n&&Math.random()<CFG.slip.pit*fx('wet')*(1+.15*ragR())*(X.mo.ctl||1)*(S.ctl||1)*(S.ros?CFG.slip.ros:1))l.push('slip');l.push(S.n&&Math.random()<(rl('fre')?.55:S.sea?CFG.ump.sea*fx('jd'):CFG.ump.pit)?'jdg':'post');if(rl('dodge')){l.length=0;if(S.bases.some(x=>x)&&!(S.bases[0]&&S.bases[1])&&!S.bases[2]&&luck(.2))l.push('ppk');l.push('dgb')}A.plan=S.only?[S.only]:l;nextEv()}
function pitPick(){const B=S.bases,w={line:2.2*fx('ln'),grd:2,bun:(S.outs<2&&B.some(x=>x)?1.6:.3)*fx('bt'),cov:dnI()===0||rl('rnd')?0:2,pup:1.6,bak:B[1]&&!rl('hro')?3.5:0};if(big()){w.line*=1.9;w.pup*=.4}if(S.lk)w[S.lk]*=.25;return S.lk=wpick(w)}
/* 慢壘規則日：每一球都可以改投慢壘球。打者容易打成高飛球或軟弱滾地球，但是被等到就會變成強襲球，連續投越容易被等到 */
let lobT=0,lobN=0;
function lobSet(){if(!rl('slow')||!game()||$('lgo').hidden)return;A.lob=A.lob?0:1;txt($('lgo'),A.lob?'已選慢壘球':'慢壘球');sfx('throw')}
function lobGo(){if(!rl('slow'))return;if(!A.lob){lobN=0;return}if(/^(line|grd|bun|cov|pup|bak)$/.test(A.k))A.k=luck(Math.min(.75,.2+.18*lobN))?'line':wpick({pup:3,grd:2,cov:1.2});lobN++}
function pitReady(){if(A.k==='own')return ownReady();if(A.k==='dgb')return dgReady();stand();A.wait=A.seen?1.1:1.7;if(!A.seen)chat();A.seen=1;const c=game()&&S.rosin>0&&!S.ros&&!A.np;vis('lta',c);if(c){txt($('lta'),'止滑粉');$('lta').disabled=false}if(rl('slow')&&game()){A.lob=0;vis('lgo',1);txt($('lgo'),'慢壘球');$('lgo').classList.add('y')}
  if(A.k==='jdg'){vis('ltip',1);txt($('ltip'),'兩好三壞，看清楚這一球有沒有進')}else if(rl('slow')&&!lobT){lobT=1;vis('ltip',1);txt($('ltip'),'按「慢壘球」改投高拋球，連續投會被看穿')}else if(S.n<2){vis('ltip',1);txt($('ltip'),A.k==='ppk'?'注意壘上的跑者':c?'抹止滑粉，這一局比較不會手滑':'球會自己投，準備守備')}}
function pitB(){if(DGP())return dgFake();if(phase==='line')return dodgeLine();if(phase!=='wait'||!game()||S.rosin<1||S.ros||$('lta').hidden)return;S.rosin--;S.ros=1;vis('lta',0);if(A.k==='slip'&&Math.random()>CFG.slip.ros)A.k=A.plan.shift()==='post'?pitPick():'line';A.wait=ph+1.1;burst(-.35,17.2,4,0,1.5);noise(900,.5,.5,.05,.3);toast('抹好止滑粉',['這一局比較不會手滑'],1100);hud()}
function pitA(){if(DGP())return dgHold();if(phase==='ump')return umpHit();if(phase==='aim'||phase==='meter')ownGo();else if(phase==='wait')return lobSet();if(phase==='line')catchLine();else if(phase==='pk')pkThrow();else if(phase==='pop')kickMate();else if(phase==='home')tagNow()}
/* 自己選球路：選球種、點位置，按「投！」後黃圈縮到藍圈大小時再按一次。
   S.own 是投手的本事 {p 力量, c 控球, s 轉速}，0 是大家的平均，大約 -1 到 1，畫面上不顯示。w 是輪到自己投的原因，r 是火氣 0 到 3 格，球變快但比較不準，brk 是變化球彎多少倍 */
const ownOn=()=>pit()&&M==='play'&&A?.k==='own'&&['aim','meter','wind','fly','ocall'].includes(phase),OR=.085;
const ownClamp=()=>{cur.x=cl(cur.x,-.48,.48);cur.z=cl(cur.z,.32,1.55)};
function ownPick(k){if(phase!=='aim'||!PT[k])return;A.pt=k;for(const b of $('lpt').children)b.setAttribute('aria-pressed',b.dataset.k===k)}
function ownReady(){if(!W||A.np<1)stand();if(!A.seen)chat();A.seen=1;W.has=1;W.th=0;P=null;go('aim');const e=$('lpt');e.innerHTML=repN().map(k=>`<button class="lb" data-k="${k}">${ptN(k)}</button>`).join('');e.classList.remove('off');vis('lpt',1);/* 三排按鍵時提示往上移，直向才不會被蓋住 */$('ltip').classList.toggle('hi',repN().length>4);ownPick(A.pt);vis('lgo',1);txt($('lgo'),'投！');$('lgo').classList.remove('y');if(A.np<2){vis('ltip',1);txt($('ltip'),A.np?cg()?'換別的球種試試看':'一直投一樣的球，會被看穿':'選球種，點你要投的位置')}}
function ownGo(){if(ph<.15)return;if(phase==='aim'){go('meter');A.te=null;$('lpt').classList.add('off');txt($('lgo'),'放！');$('lgo').classList.add('y');vis('ltip',A.np<2);txt($('ltip'),'黃圈縮到跟藍圈一樣大時按');sfx('throw')}else if(A.te==null)ownRel(ph/byD(CFG.own.T)-1)}
// e 是早晚：負的太早，球偏高；正的太晚，球偏低
function ownRel(e){const O=CFG.own,c=S.own.c,te=cl(Math.abs(e)/(O.win+O.cw*c));A.te=e;A.q=1-te;const d=((O.miss-O.cm*c+(PT[A.pt].w||0))*Math.sqrt(Math.random())+(O.off-O.co*c)*Math.pow(te,1.6))*(1+O.mad*(S.own.r||0)),a=te>.35?(e<0?1:-1)*rnd(.6,2.5):rnd(0,6.28);A.at=[cur.x+Math.cos(a)*d,cl(cur.z+Math.sin(a)*d,.06,2.1)];me(te<.3?'剛剛好！':e<0?'太早放手，球偏高':'太晚放手，球偏低');throwIt()}
function ownThrow(){vis('lpt',0);vis('lgo',0);const k=A.pt,[x,z]=A.at,v=(S.own.v||1+.09*S.own.p)*(1+CFG.rage.km*(S.own.r||0));P=pathOf(k,x,z,byD(CFG.flight,X.mo.plv)*.95*PT[k].t/v,isF(k)?1:S.own.brk||1);P.zone=inZone(x,z);P.sp=1;P.km=Math.round((S.own.km||140)*v/Math.pow(PT[k].t,.75)*(P.slo?.4:1)+rnd(-2,2));W.t=0;P.res=cg()?{r:'take'}:ownBat({k,x,z,q:A.q,ks:A.ks,b:A.b,s:A.s,h:A.h,o:S.own});P.swg=P.res.r!=='take';A.ks.push(k);A.qs.push(A.q)}
/* 打者怎麼反應。D 是這球多難打：邊角、球速或變化、準時、和上一球快慢差很多會加分，一直投一樣的會扣分 */
function ownBat({k,x,z,q,ks,b,s,h,o}){const zn=inZone(x,z),e=edge(x,z),f=isF(k),st=f?o.p:o.s,pv=ks.at(-1);let n=0;for(let i=ks.length;i--&&ks[i]===k;)n++;
  const D=.35+.24*(Math.min(e,1.15)-.55)+.24*st+.14*(q-.5)+(pv&&Math.abs(ptT(k)-ptT(pv))>.1?.09:0)-[0,.04,.13,.22][Math.min(3,n)]-h.c*.8+(PT[k].h||0);
  const sw=zn?cl(.63+(s===2?.2:0)-(e>.8?.12:0)-(b===3&&s<1?.35:0)):cl(.4+(f?0:.14*o.s)-h.e*.22+(s===2?.16:0)-(b===3?.14:0)-(e-1)*.55,.03,.6);
  if(Math.random()>sw)return{r:'take'};if(Math.random()<cl(D*.62+(zn?0:.2),.05,.8))return{r:'miss'};if(Math.random()<.38)return{r:'foul'};return{r:'play',Q:cl(.9-D*.8+(rnd(-.34,.34)+rnd(-.34,.34))*.8+h.p*.45),z}}
const ownHit=(Q,z)=>fly(20+36*Math.pow(Q,1.1),cl(13+(z-.92)*26+rnd(-17,17)+rnd(-12,12),-20,64)*Math.PI/180,(rnd(-30,30)+rnd(-14,14))*Math.PI/180,{});
function ownCross(){const R=P.res,K=ptN(P.k)+' '+P.km+' 公里';if(R.r==='play'){sfx('bat');shake=.12;if(R.Q<.62&&Math.random()<CFG.own.pit){A.end='play';A.k=wpick({line:2,grd:2.4,cov:2,pup:1.6});return({line:linePlay,grd:()=>grdPlay(0),cov:covPlay,pup:pupPlay})[A.k]()}
    let b=ownHit(R.Q,R.z);stand();return inPlay(b,R.Q)}
  if(R.r==='foul'){sfx('bat');foul(rnd(-1,1),.4);return}
  spot.userData.t=1.2;const kk=R.r==='miss'||P.zone;sfx('glove');if(cg()){S.n++;hud();toast(P.zone?'好球！':'壞球',[K,A.q>.7?'放手時機剛剛好':A.te<0?'太早放手，球偏高':'太晚放手，球偏低'],1000);return go('ocall')}if(kk){A.s++;noise(R.r==='miss'?1200:500,1,.4,.02,.12)}else A.b++;hud();if(A.s>=3){cheer(1);inc('sk');adv({},0);A.end='k'}else if(A.b>=4)A.end='bb';toast(A.end==='k'?'三振！':kk?(R.r==='miss'?'揮空！':'好球！'):'壞球',[K],1000);go('ocall')}
const ownV=r=>[r*40,A.qs.reduce((a,b)=>a+b,0)/Math.max(1,A.qs.length)*40,Math.min(1,new Set(A.ks).size/Math.min(3,A.ks.length||1))*20];
function ownStep(){const k=keys();if(phase==='aim'){cur.x-=k[0]*.55*DT;cur.z+=k[1]*.55*DT;ownClamp()}else if(phase==='meter'&&ph>byD(CFG.own.T)*1.35)ownRel(.35);else if(phase==='ocall'&&ph>(A.end?1.3:.95)){if(!A.end)return ready();stand();A.lb=['結果','準度','配球'];if(A.end==='k')return evDone(ownV(1),'三振！');const r=adv(HBM());evDone(ownV(.1),'保送…',...lost(r))}}
function ownDraw(){if(phase==='ocall'||phase==='fly')return;const u=phase==='meter'?ph/byD(CFG.own.T):0;for(const m of[pci,pcd]){m.visible=true;m.position.set(cur.x,cur.z,0)}pci.scale.setScalar(OR*1.05);pcd.scale.setScalar(OR*1.4);if(phase==='meter'){pci2.visible=true;pci2.position.set(cur.x,cur.z,0);pci2.scale.setScalar(OR*Math.max(.25,1+2.6*(1-u)))}}
/* 投球：手滑時球往別的地方飛 */
function pitThrow(){if(A.k==='own')return ownThrow();lobGo();vis('lgo',0);const LB0=A.lob?'lob':'fast',T0=byD(CFG.flight,X.mo.plv)*.95/(1+CFG.rage.speed*ragR());let sl='';if(A.k==='slip'){const q=Math.random();sl=A.sk||(q<.38?'body':q<.58?'head':q<(S.sea?.68:.78)||S.dug?'over':'dug');if(sl==='over'&&S.bases[2]&&S.outs>2)sl='body'}
  if(A.k==='jdg'){const[x,z]=rl('fre')?luck(.35)?corner(true):outside(.04,.42):corner(Math.random()<.5);P=pathOf(LB0,x,z,T0);P.zone=inZone(x,z)}else if(sl==='dug')P=dugPath(1,1.15);else P=pathOf(sl?'fast':LB0,...(sl==='body'?[-1.02*sB(),1.35]:sl==='head'?[-1.02*sB(),2.32]:sl==='over'?[rnd(.3,.9),4.1]:[rnd(-.25,.25),rnd(.75,1.15)]),T0);P.sl=sl;P.sp=1;W.t=0}
function pitCross(){A.np++;if(A.k==='own')return ownCross();if(A.k==='dgb'&&!dgOut())return;if(A.k==='jdg')return rl('fre')?freeCall():jcall();const s=P.sl;if(s){S.slip=game()?(S.slip||0)+1:0;inc('sl');hud()}
  if(s==='body'||s==='head'){S.hbp++;if(big()&&luck(dk(1)))S.dzO=A.who;hitter.cap=0;flash=.25;burst(hitter.x,hitter.y+.4,3,7,s==='head'?2.4:1.4);sfx('drop');if(s==='head'){clank();shake=.35;go('hd');W.zm=.26;toast('鏘！！',['砸到'+A.who+'的頭盔'],1700);return}sfx('bat');go('hb2');toast('砸中了！',[A.who+'倒在地上'],1500);W.zm=.4;return}
  if(s==='over'){sfx('drop');const h3=S.bases[2]&&rl('hro');if(S.bases[2]&&!h3&&!(S.outs>=3))return wildHome();const on=S.bases.some(x=>x);adv({1:2,2:3});return slipDone([30,24,14],'暴投！','球飛過捕手頭頂',...(on?[h3?'三壘跑者不敢回本壘，會出局':'跑者往前一個壘包']:[]))}
  if(s==='dug'){S.dug=1;rattle();const b=P.at(1);burst(b[0],b[1],5,6,1.5);A.dl=pick(DUGL);toast('飛進對手休息區！',[A.dl],2300);go('dgv');return}
  sfx('bat');shake=.12;A.end='play';({line:linePlay,grd:()=>grdPlay(0),bun:()=>grdPlay(1),cov:covPlay,bak:bakPlay,pup:pupPlay}[A.k]||linePlay)()}
/* 手滑之後：裁判算次數，第四次驅逐 */
function umpSay(){if(!game()||rl('fre'))return[];const L=[];if(A.free){S.slip--;L.push('裁判：這球不算');}else{const n=Math.min(4,S.slip);say(UMP[n-1],2.4);L.push('裁判：'+UMP[n-1]);if(S.slip>=CFG.slip.eject){if(S.sea?S.pen.length&&S.out<S.max:S.spare.length){const o=S.me;bonus(-20,'驅逐');inc('ej');off();if(S.sea)seaSub();else S.me=S.spare.shift();S.slip=0;L.push(o+'被驅逐，換'+S.me+'上來投');noise(2600,8,.8,.02,.5)}else{S.slip=3;L[0]=S.sea&&S.out>=S.max?'裁判：你們已經被驅逐 '+S.out+' 個人了，繼續投吧':'裁判：你們沒有投手了，繼續投吧'}}}A.free=0;hud();return L}
// 賽季：下一個投手上來投，pout 記下換人時的失分和出局數
function seaSub(){S.pout=[...(S.pout||[]),[S.me,S.opp,S.outs]];S.out++;(S.ejl||=[]).push(S.me);S.me=S.pen.shift()}
function slipDone(v,h,...L){L.push(...umpSay());evDone(v,h,...L)}
function endHit(v,h,...L){A.end='hbp';if(game())L.push(...umpSay());A.vs.push(v);hud();if(!game()){A.pv=v;return result(h,...L)}A.hd.push(h);A.L=L;finishPA(h,...L)}
function pitAsk(){toast('');const t=A.h.t,go2=(b,ok,s,pts,free)=>()=>{const f=game()&&S.fb>0&&Math.random()<b*hitK();if(f){hitSay(fresh(TK.HURT));return pitFight()}if(pts)bonus(pts,'反應');A.free=free;adv(HBM());endHit([34,26,14],ok,s,A.who+'上一壘')};
  me(fresh(TK.SLIP));
  ask(A.who+'瞪著你，怎麼辦？',[{t:'道歉',s:'最不容易打起來',c:'c',f:go2(.05+.15*t,'他接受道歉',fresh(TK.SORRY),4)},{t:'裝沒事',s:'裁判可能沒看到，這次不算',f:go2(.15+.3*t,'吹口哨裝沒事','好像沒人發現',0,Math.random()<.5)},{t:'嗆回去',s:'嗆贏加分，多半會打起來',c:'r',f:go2(.45+.45*t,'嗆贏了！',fresh(TK.BACK),12*sayK())},{t:'都是球的錯',s:'把球拿給裁判檢查',c:'q',f:go2(.1+.35*t,'裁判摸了摸球','「真的很滑，我也拿不住」',7,Math.random()<.35)}],7,0,1)}
const HBM=()=>{const B=S.bases;return{0:1,...(B[0]?{1:2}:{}),...(B[0]&&B[1]?{2:3}:{}),...(B[0]&&B[1]&&B[2]?{3:4}:{})}};
const hitSay=s=>say(s,1.4,1);
function pitFight(){clear();toast('板凳清空！',[A.who+'衝過來了',...pen(0)],1300);cheer(1);noise(500,.6,1,.1,1.2);go('rush2');W.zm=.5;A.go2=()=>fight([S.me,...(S.sea?[...S.line,...S.spare]:US).filter(n=>n!==S.me)].slice(0,6),[A.who,...foes().filter(n=>n!==A.who)].slice(0,6),r=>{stand();S.fb--;const o=A.who;if(stays(r,1,o)){bonus(Math.round(r.perf*.4),'打架');inc('win',r.win?1:0);inc('bp',brawlPt(r));adv(HBM());return endHit([30,24,16],r.win?'打贏了！':r.tie?'打成平手':'打輸了…',o+'沒倒下，自己上一壘',...ptL(r))}const h=S.hits[S.ord%9],nw=S.relF?.(S.ord%9,[...(S.gone||[]),o,...S.hits.map(x=>x.n)])||foes().reverse().find(n=>!S.hits.some(x=>x.n===n))||'替補';(S.gone||=[]).push(o);(S.sub||={})[S.ord%9]=nw;S.hits[S.ord%9]={...h,n:nw,s:'剛從板凳上來'};bonus(Math.round(r.perf*.4),'打架');inc('win',r.win?1:0);inc('bp',brawlPt(r));A.rb=nw;adv(HBM());endHit([30,24,16],r.win?'打贏了！':r.tie?'打成平手':'打輸了…',o+bye()+'，換'+nw+'上一壘',...ptL(r))})}
function headNext(){if(!game()){adv(HBM());return endHit([30,24,14],'爆頭！','比賽時會直接開打')}if(S.fb>0)return pitFight();adv(HBM());endHit([26,20,10],'爆頭，保送上壘','對手只剩 9 個人，不能衝')}
/* 暴投而且三壘有人：衝去補本壘，接捕手傳球觸殺 */
function wildHome(){go('home');clear();const y=W.yaw;stand();const s=pick([-1,1]);Object.assign(W,{has:0,g:null,yaw:y,wp:1,t0:1.75,T:2.45,hz:3.4,...plate(),sx:s*rnd(2,4),sy:-7.2,run:2.45+byD(CFG.pit.wp),cd:0,lu:0});vis('lgo',1);txt($('lgo'),'觸殺');$('lgo').classList.remove('y');toast('手滑暴投！',['快去補本壘，接球觸殺跑者'],1500)}
function wildEnd(){const o=W.out,g=W.got;clear();const r=adv({1:2,2:3,3:4},o?3:-1);if(o){inc('tag');inc('bk')}slipDone([g?40:0,o?40:0,o?20:g?8:0],o?'本壘觸殺！':'跑者得分…',...lost(r),...(g?[]:['跑到黃圈接捕手的傳球']))}
/* 強襲球：接或閃。爆速球太快，最好閃 */
function linePlay(){const y=W.yaw;go('line');clear();stand();const hot=!S.tut&&Math.random()<.3,T0=byD(CFG.pit.T)*(hot?.86:1);Object.assign(W,{has:0,yaw:y,T:T0,hot,ox:rnd(-.3,.3),oz:hot?rnd(1.6,1.85):rnd(.9,1.75),lean:0,roll:0});W.g=[0,8,1.45];W.pit=0;vis('lgo',1);txt($('lgo'),'接！');$('lgo').classList.toggle('y',!hot);vis('lta',1);txt($('lta'),'閃！');$('lta').disabled=false;$('lta').classList.toggle('hot',hot);toast(hot?'爆速球！':'強襲球！',hot?['太快了，用閃的']:[],800)}
const lineBall=u=>[mix(-.3,W.ox,u),mix(.5,18.1,u),mix(1,W.oz,u)+.5*u*(1-u)];
function catchLine(){if(phase!=='line'||W.c||W.d||W.dn)return;W.c=Math.max(.01,W.t);sfx('throw');vis('lgo',0);vis('lta',0)}
function dodgeLine(){if(phase!=='line'||W.c||W.d||W.dn)return;W.d=Math.max(.01,W.t);sfx('throw');vis('lgo',0);vis('lta',0)}
function stepLine(){W.t+=DT;const t=W.t;gaze();const s=W.ox>0?-1:1;if(W.d){const k=cl((t-W.d)/.16)*cl((W.T+.7-t)*3);W.lean=s*k*.95;W.roll=s*k*.35}
  if(!W.dn&&t>=W.T){W.dn=t;const win=byD(CFG.pit.win)*(X.mo.reach||1)*(W.hot?.42:1);vis('lgo',0);vis('lta',0);if(W.d)W.r='dodge';else if(W.c&&W.T-W.c<=win){W.r='catch';W.has=t;sfx('glove');cheer(.9);shake=.15;toast('接到了！',[],900)}else{W.r='hurt';flash=.9;shake=.7;sfx('bat');sfx('drop');toast(W.hot?'被打倒了！':'砸到肚子！',[W.c?'太早伸手套了':'要按接或閃',...(dizzy(1)?['頭暈了，下一個打席要躺著']:[])],1200)}}
  if(W.r==='hurt'&&W.hot){const k=cl((t-W.dn)/.3);W.roll=k*1.1}
  if(W.dn&&t>W.dn+(W.r==='hurt'&&!W.hot?.55:1.05)){const h=W.hot;W.roll=W.lean=0;if(W.r==='catch'){inc('ln');adv({},0);return evDone([40,40,20],h?'徒手拆炸彈！':'強襲球接殺！',h?'爆速球也敢接':'反應超快')}
    if(W.r==='dodge'){const o=Math.random()<(h?.55:.25);if(h)inc('ln');const r=o?(adv(HBM(),0),0):adv(PALL);return evDone(h?[34,28,20]:[14,16,10],o?'閃開了，游擊手接住！':'閃開了，中間安打',...(h?['聰明，保命要緊']:['這球其實接得到']),...lost(r))}
    if(h){const r=adv(PALL);return evDone([4,0,4],'頭昏眼花…','爆速球要用閃的',...lost(r))}
    grdPlay(2)}}
/* 投手前滾地球和短打，還有打到你身上掉在腳邊的球（m 是 2） */
function grdPlay(m){const y=W.yaw;go('field');clear();stand();const a=rnd(-34,34)*Math.PI/180,d=m===1?rnd(6,10):rnd(9.5,13.5),f=fst();Object.assign(W,{has:0,g:null,yaw:y,T:m===1?1.4:1.25,ax:Math.sin(a)*d,ay:Math.cos(a)*d,arr:forced(m===2?f-.75:m?f+.1:f),lim:4.4});if(S.tut)[W.ax,W.ay]=[4,10.5];if(m===2){W.ax=rnd(-2,2);W.ay=rnd(14.5,15.8);W.fp=()=>[W.ax,W.ay,.12];W.lo=.15}toast(m===2?'球在腳邊，快撿！':m?'短打！':'投手前滾地球！',[rl('rnd')?'撿起來，拿球砸跑者':'撿起來，選壘包傳'],1200)}
function pitPad(){for(const b of $('lpad').children){const n=+b.dataset.n;b.hidden=false;b.disabled=n>0&&!W.arr[n]}const ok=n=>W.arr[n]&&W.t+.5+D2([W.x,W.y],B4[n])/armV()<W.arr[n],h=dif()==='easy'?[4,3,2,1].find(ok)||0:-1;for(const b of $('lpad').children)b.classList.toggle('y',+b.dataset.n===h);$('lpad').classList.add('p')}
function pitField(){const n=W.th?W.n:0,o=W.jo??(n&&W.at<W.arr[n]),B=S.bases,sp=W.has?cl(1.5-((W.th||9)-W.has))*20:0;
  if(W.bak){const f=W.f0,t=W.tn;S.opp+=W.in;A.opp0+=W.in;S.bases=[B[0],0,0];sync();A.hit=1;if(!W.has)inc('er');const mv=f?{0:2}:{0:0};mv[f]=o?t:!W.has||n?t:t-1;const r=adv(mv,o?f:-1);if(o){inc('bk');cheer(1)}return evDone([W.has?40:0,o?40:W.has&&!n?28:W.has?14:0,o?20:W.has?10:0],o?B4X[t]+'抓到了！':W.has&&!n?'撿到了，跑者不敢跑':'又多跑一個壘…',...(o?['隊友傳歪，你救回來']:W.has?n?['慢了一點']:[]:['球滾到本壘後面，要去撿']),...lost(r))}
  const mv={0:1};[1,2,3].forEach(i=>{if(B[i-1]&&W.arr[i+1])mv[i]=i+1});miss(o);const r=adv(mv,o?n-1:-1);if(o){inc('bu');cheer(.8)}
  evDone([W.has?40:0,o?(n>1?40:34):n?14:0,sp],o?rl('rnd')?'砸中出局！':B4X[n]+(n===4?'抓到了，沒失分！':n>1?'封殺！':'出局！'):'安全上壘',...(!W.has?['沒撿到球']:!n?['沒有傳']:!o?['慢了一點']:[]),...lost(r))}
const B4X=['','一壘','二壘','三壘','本壘'];
/* 補一壘：一壘手去接球，你跑去踩壘包 */
function covPlay(){const y=W.yaw;go('cov');clear();stand();Object.assign(W,{has:0,g:null,yaw:y,ax:rnd(14.5,17),ay:rnd(25,28.5),T:1.15,run1:fst()+byD(CFG.pit.cov),tg:B4[1],tgT:'踩好壘包等傳球'});toast('打向一壘手！',['你去補一壘，踩住壘包'],1500)}
function stepCov(){W.t+=DT;const t=W.t,b=B4[1],d=D2([W.x,W.y],b);walk(byD(CFG.pit.run)*(X.mo.run||1));if(!W.has){if(t<W.T){const u=t/W.T;W.ball=[W.ax*u,W.ay*u,.12+Math.abs(Math.sin(u*10))*.4*(1-u)]}else if(!W.ts){W.ball=[W.ax,W.ay,1.4];if(t>W.T+.35&&(d<5.5||t>W.run1-.75)){W.ts=t;sfx('throw')}}else{const u=(t-W.ts)/.5;W.ball=[mix(W.ax,b[0]-.2,Math.min(u,1.5)),mix(W.ay,b[1]-.2,Math.min(u,1.5)),Math.max(.15,1.5+2*u*(1-u))];if(u>=.95&&!W.ms){if(d<(dif()==='easy'?2.2:1.8)){W.has=t;sfx('glove');W.ok=t<W.run1;if(!FREE()){toast(W.ok?'出局！':'慢了一步…',[],900);if(W.ok)cheer(1)}}else if(u>1.4)W.ms=t}}}
  // 看隊友手上的球，跑到一半就會看到壘包
  W.g=W.has?[0,0,1.2]:W.ts?[...W.ball]:[mix(b[0],W.ball[0],.3),mix(b[1],W.ball[1],.3),1.3];
  if(W.has&&t>W.has+.75||W.ms&&t>W.ms+.5){if(W.has&&askB(1,W.ok,Math.abs(W.has-W.run1),()=>{W.ok=W.jo}))return;const ok=W.ok,q=W.has?cl((W.run1-W.has)/.8)*20:0;if(!ok&&(W.ms||!W.has)){inc('er');A.er=1}const r=ok?adv(PALL,0):adv(W.ms?{0:2,1:3,2:4,3:4}:PALL);if(ok)inc('cov');evDone([W.has?40:0,ok?40:W.has?14:0,q],ok?'補一壘成功！':W.ms?'一壘沒人補…':'安全上壘',...(W.ms?['球飛出去，跑者多跑一個壘']:[]),...lost(r))}}
/* 補本壘後方：安打，外野回傳傳歪了 */
function bakPlay(){const y=W.yaw;go('field');clear();stand();const s=pick([-1,1]),B=S.bases,T0=3.1,ex=s*rnd(2,3.6),ey=-rnd(5.4,6.6),ox=rnd(-22,22),oy=rnd(62,72),f=B[0]?1:0,tn=B[0]?4:3;Object.assign(W,{has:0,g:null,yaw:y,bak:1,T:T0,ax:ex,ay:ey,f0:f,tn,in:B[1]+B[2],lo:T0+.1,lim:T0+byD(CFG.pit.bak),arr:{[tn]:T0+byD(CFG.pit.bak)},tg:[ex,ey],tgT:'站好等球滾過來',
  fp(t){if(t<1){const u=t;return[ox*u,oy*u,1+9*u*(1-u)*2]}if(t<1.4)return[ox,oy,1.5];if(t<T0){const u=(t-1.4)/(T0-1.4);return[mix(ox,s*1.3,u),mix(oy,.5,u),mix(1.8,1,u)+22*u*(1-u)]}const u=1-(1-cl((t-T0)/.8))**2;return[mix(s*1.3,ex,u),mix(.5,ey,u),.12+Math.abs(Math.sin(u*8))*.5*(1-u)]}});toast('安打！',['快去補本壘後方，隊友可能傳歪'],1700)}
function bakDraw(){const b=W.ball,t=W.t;if(!W.has||W.th)setBall(b[0],b[1],b[2],1.6);ringG.visible=!W.has;ringG.position.set(W.ax,.05,-W.ay);ringG.scale.setScalar(1.3);const R=teams[1].R;let k=0;const go=(f,to,t0,t1)=>{const x=f+(to-f)*cl((t-t0)/(t1-t0)),[a,c]=rpos(Math.min(3.999,x)),[d,e]=rpos(Math.min(3.9999,x+.02));if(x<4)put(R[k++],a,c,d,e,x<to?1:0)},a=W.arr[W.tn];
  if(S.bases[1])go(2,4,.1,W.T-.15);if(S.bases[2])go(3,4,.1,2.6);if(W.f0)go(1,4,.1,a);go(0,W.f0?2:3,.4,W.f0?5:a);teams[1].F.forEach((q,i)=>{if(i<3)put(q,B4[i+1][0]+.5,B4[i+1][1]+.5,b[0],b[1],0)});if(t>1&&t<2)put(teams[1].F[6],W.fp(1.1)[0],W.fp(1.1)[1],0,0,0)}
/* 小飛球：隊友也跑來搶，不踢開就會撞在一起 */
function pupPlay(){const y=W.yaw;go('pop');clear();stand();const a=rnd(-2.6,2.6),d=rnd(4.5,8.5),m=Math.sin(a)*d>0?0:2,bx=Math.sin(a)*d,by=Math.max(8,18+Math.cos(a)*d*.8);Object.assign(W,{has:0,g:null,yaw:y,bx,by,T:byD(CFG.pit.pop),mt:{x:FP[m][0],y:FP[m][1],k:0}});fld.G.scale.setScalar(1.45);toast('小飛球！',['跟著箭頭跑，隊友擋路就踢開'],1500)}
const mateD=()=>hyp(W.x-W.mt.x,W.y-W.mt.y);
function stepMate(){const m=W.mt,q=fld;if(m.k){m.k+=DT;const v=Math.max(0,1-m.k)*7;m.x+=m.vx*v*DT;m.y+=m.vy*v*DT;q.pose=m.k<1.6?'fall':'sit';q.mood='dizzy'}else{const dx=W.bx+.5-m.x,dy=W.by+.3-m.y,d=hyp(dx,dy),v=Math.min(d/DT,Math.max(3.4,d/Math.max(.2,W.T-.9-W.t)));if(d>.15){m.x+=dx/d*v*DT;m.y+=dy/d*v*DT;q.pose='run'}else q.pose='up';q.face=Math.atan2(W.x-m.x,-(W.y-m.y));q.mood='shout'}
  q.x=m.x;q.y=m.y;const near=!m.k&&mateD()<3;vis('lgo',near);if(near){txt($('lgo'),'踢開');$('lgo').classList.add('y')}if(near&&!m.s){m.s=1;me('「我的我的！」')}}
function kickMate(){const m=W.mt;if(!m||m.k||mateD()>=3)return;const d=mateD()||1;m.k=.01;m.vx=(m.x-W.x)/d;m.vy=(m.y-W.y)/d;sfx('bat');burst(m.x,m.y,3,5,1.2);shake=.15;inc('kk');vis('lgo',0);toast('踢開！',[],600)}
function pupEnd(ok){const m=W.mt,by=!m.k&&hyp(m.x-W.bx,m.y-W.by)<2;vis('lgo',0);vis('lme',0);if(ok&&by){sfx('bat');shake=.5;flash=.3;inc('er');A.er=1;const r=adv(PALL);return evDone([12,10,6],'撞在一起！','兩個人都沒接到，下次先踢開',...lost(r))}
  if(ok){sfx('glove');inc('pop');adv({},0);cheer(.8);return evDone([40,40,20],'接殺！',m.k?'擋路的隊友還躺在地上':'')}
  if(by){sfx('glove');adv({},0);return evDone([16,20,6],'隊友接走了','這球本來是你的')}
  sfx('drop');inc('er');A.er=1;const r=adv(PALL);evDone([0,8,4],'掉在地上…',m.k?'把隊友踢開就要自己接':'',...lost(r))}
/* 牽制：等跑者離壘太遠再傳。中間會有假動作 */
function startPk(){go('pk');clear();const B=S.bases,r=B[0]&&!B[1]?1:2,w=byD(CFG.pit.pk),n=pick([0,1,1,2]),bp=[];let t=.7;for(let i=0;i<n;i++){bp.push([t,rnd(.7,.9),rnd(.09,.125)]);t+=rnd(1,1.3)}bp.push([t,w/.62,.215]);stand();Object.assign(W,{r,bp,end:t+w/.62+.35,zm:r===1?.42:.4});vis('lgo',1);txt($('lgo'),'牽制');$('lgo').classList.remove('y');const e=$('lbar');vis('lbar',1);e.firstElementChild.style.cssText='left:66%;width:34%';txt(e.firstElementChild,'太遠');W.ld=.05;toast('盯住跑者',['離壘太遠再傳過去'],1300)}
const PKL=.158;
function pkThrow(){if(phase!=='pk'||W.th||W.t<.35)return;W.th=W.t;W.l0=W.ld;W.has=0;clear();sfx('throw');W.at=W.t+.18+D2([W.x,W.y],B4[W.r])/armV();W.ok=W.ld>=PKL}
function stepPk(){W.t+=DT;const t=W.t;if(!W.th){W.ld=.05+W.bp.reduce((a,[s,d,h])=>a+(t>s&&t<s+d?Math.sin((t-s)/d*Math.PI)*(h-.05):0),0);$('lbar').lastElementChild.style.left=cl(W.ld/.24)*100+'%';if(dif()!=='pro')$('lgo').classList.toggle('y',W.ld>=PKL)}else W.ld=Math.max(W.ok?.05:0,W.l0-Math.max(0,t-W.th-.15)*.24);
  const[x,y]=rpos(W.r+W.ld);W.g=[mix(x,B4[W.r][0],.4),mix(y,B4[W.r][1],.4),1];gaze();const b=B4[W.r];if(W.th){const u=cl((t-W.th-.12)/(W.at-W.th-.12));W.ball=[mix(-.4*sP(),b[0],u),mix(17.6,b[1],u),1.7+2*u*(1-u)-.6*u];if(u>=1&&!W.gl){W.gl=1;sfx('glove')}if(t>W.at+.45)pkEnd()}else if(t>W.end)pkEnd()}
function pkEnd(){clear();$('lbar').firstElementChild.style.cssText='';txt($('lbar').firstElementChild,'準');const r=W.r,o=W.jo??(W.th&&W.ok),bk=W.th&&W.l0<.062;if(W.th&&!bk&&askB(r,o,.3,pkEnd))return;if(o){adv({},r);inc('pk');cheer(1);return evDone([40,40,20],'牽制出局！','他離壘太遠了')}
  if(bk){const s=adv({1:2,2:3,3:4});return evDone([10,0,6],'投手犯規！','他根本沒離壘，跑者前進',...lost(s))}evDone(W.th?[30,16,8]:[22,14,4],W.th?'跑者安全':'他自己回去了',W.th?'等他離遠一點再傳':'紅線進黃色區塊時要傳')}
/* 每格：投手的站姿、投球、手滑。回傳 true 表示這一格處理完了 */
const jdg=()=>A?.k==='jdg'&&['wait','wind','fly','jc','urep'].includes(phase);
function pitTick(){if(!W)stand();if(DGP()){W.g=[HX()*.6,.95,1.2];W.zm=.36;W.has=phase==='fly'||phase==='call'?0:1;gaze();if(phase!=='call'){dgTick();return 1}}const still=['wait','wind','fly','card','ask','hd','hb2','rush2','dgv','riot','evd','res','jc','urep'].includes(phase);
  if(isU()){stepUmp();return 1}if(ownOn()&&!['wind','fly'].includes(phase)){W.g=[0,0,.95];W.zm=.15;gaze();ownStep();return 1}
  if(still){if(phase==='fly'&&P?.sl){const b=P.at(Math.min(1,P.t/P.T));W.g=[b[0],b[1],Math.max(.8,b[2]*.75)]}else if(phase==='dgv')W.g=[...DP(1),1.4];else if(phase==='riot'){const q=bench[2][1];W.g=[q.x,q.y,1.2];W.zm=.75}else if(phase==='hd'||phase==='hb2')W.g=[-1.1*sB(),.9,1];else if(phase==='rush2')W.g=[hitter.x,hitter.y,1.5];else if(!['evd','res'].includes(phase)||A?.end==='hbp')W.g=[0,0,1.2];if(jdg()||ownOn()){W.g=[0,0,.95];W.zm=ownOn()?.15:.2}if(phase==='fly'&&P?.sl==='dug'||phase==='dgv')W.zm=.62;gaze()}
  if(['hot','hotd'].includes(phase)){W.g=[H.x,H.y,1.6];W.zm=.62;gaze();stepHot();return 1}if(phase==='hotg'){W.zm=.62;gaze();if(ph>1.4)A.go2();return 1}if(phase==='hotr'){if(ph>2.2){H=null;toast('');ready()}return 1}
  if(phase==='wait'){if(ph>A.wait){if(A.k==='ppk')startPk();else throwIt()}return 1}
  if(phase==='wind'){W.ph=0;if(ph>.62){go('fly');sfx('throw');W.has=0;W.th=.001;W.t=0;if(P.sl){toast('手滑了！',[],1000);noise(700,3,.6,.02,.25)}}return 1}
  if(phase==='fly'){W.t+=DT;const s=P.sl,u=P.t/P.T;P.t+=DT*((s==='dug'||s==='head')&&u>.35?.42:1);if(P.t/P.T>=(s==='over'?1.12:s==='body'||s==='head'?.95:1)){if(!P.cr){P.cr=1;pitCross()}}return 1}
  if(phase==='jc'){if(ph>(A.st?1.5:2.4))jcEnd(A.st);return 1}if(phase==='urep'){if(ph>2.6)umpDone();return 1}
  if(phase==='hd'){if(ph>1.5)headNext();return 1}
  if(phase==='hb2'){if(ph>1.5)pitAsk();return 1}
  if(phase==='dgv'){if(ph>2.2){const on=S.bases.some(x=>x)?['跑者往前一個壘包']:[];adv({1:2,2:3,3:4});if(game()&&S.fb>0&&Math.random()<CFG.slip.riot)pitRiot(on);else slipDone([32,24,14],'暴投進休息區','球出界，不能玩了',...on)}return 1}
  if(phase==='riot'){if(ph>1.7)A.go2();return 1}
  if(phase==='line'){stepLine();return 1}if(phase==='cov'){stepCov();return 1}if(phase==='pk'){stepPk();return 1}
  if(phase==='pop')stepMate();if(phase==='evd'&&!P){if(ph>1.7)nextEv();return 1}return 0}
/* 投手視角看到的人：打者、捕手、裁判。球飛出去前都站在本壘 */
function pitScene(){const st=pitStill(),hb=['hd','hb2'].includes(phase)||phase==='ask'&&!A.fc,ev=phase==='evd'||phase==='res',q=hitter,L=sB();q.G.scale.setScalar(1.42);flip(q,L);stick.visible=true;
  if(DGP()&&A.d)dgDraw();else if(st&&!(ev&&A?.end)||phase==='line'&&W.t<.5){const sw=phase==='line'?1:phase==='fly'&&!P.sl&&A.k!=='jdg'&&(!ownOn()||P.swg)?cl((P.t-P.T+.13)/.2):0;q.x=-1.15*L;q.y=.95;if(phase==='rush2'){const u=cl(ph/1.3);q.x=mix(-1.15,-.2,u)*L;q.y=mix(.95,14,u);q.pose='run';q.mood='shout';q.face=0}else if(hb){q.pose=phase==='ask'?'hips':'fall';q.mood=phase==='ask'?'angry':'dizzy';q.face=0}else{q.pose=P?.sl&&phase==='fly'&&P.sl!=='over'&&P.t>P.T*.5?'dodge':'bat';q.mood=P?.sl&&phase==='fly'?'shout':'normal';q.face=swF(sw)*L}stick.visible=!hb&&phase!=='rush2';stick.rotation.x=sw>0?2.9:.9;pose(q,.25);if(q.face===0)q.G.rotation.y=Math.PI*0+Math.atan2(0,-1)}
  if(cg())q.G.visible=stick.visible=false;const h=phase==='home',c=mask;c.G.scale.setScalar(1.35);if(h){c.x=W.sx;c.y=W.sy;c.pose=homeU()>0?'pitch':'help';c.face=Math.atan2(-c.x,c.y)}else{const up=P?.sl==='over'&&phase==='fly'&&P.t>P.T*.6;c.x=0;c.y=-1.25;c.pose=up?'jump':st?'squat':'idle';c.face=Math.PI}c.mood='normal';pose(c,.25);
  if(isU()){c.x=-2.1;c.y=-3.9;c.pose='shrug';pose(c,.25);q.x=-1.5;q.y=-1.6;q.pose='laugh';q.mood='happy';q.face=.4;stick.visible=false;pose(q,.25);umpScene();return}
  const u=ump;u.G.scale.setScalar(1.45);u.x=h?-3:.55*L;u.y=h?-2.5:-2.7;u.face=Math.PI;u.mood=sayT>0&&!sayW?'shout':'normal';u.pose=sayT>0&&!sayW?(S.slip===0&&game()?'point':'shrug'):phase==='jc'?(A.st?'point':'shrug'):'guard';if(phase==='jc')u.mood='shout';pose(u,.2);if(rl('fre')||cg())u.G.visible=false;
  if(phase==='pop')pose(fld,.25)}
function pitBall(){if(phase==='fly'){const f=u=>{const p=P.at(u);return p};const u=P.t/P.T;setBall(...f(u),A.k==='dgb'?2.4:1.5,f(Math.max(0,u-.05)))}
  else if(phase==='pk'&&W.th)setBall(...W.ball,1.5);
  else if(['hd','hb2'].includes(phase)&&ph<1.2){const s=P.sl==='head'?.45:1,t=ph*s;setBall((-1.1-t*2.5)*sB(),1+t*4,Math.max(.12,(P.sl==='head'?2.5:1.4)+t*5-t*t*7),1.5)}
  if(phase==='pk'){const[a,b]=rpos(W.r+W.ld),back=W.th&&W.ld>.05,t=teams[1];put(t.R[3],a,b,...(W.th?B4[W.r]:[0,18]),back?1:.25);t.R[W.r===2&&S.bases[0]?1:0].G.visible=false;put(t.F[W.r===1?0:1],B4[W.r][0]+.6,B4[W.r][1]-.6,W.x,W.y,0)}}
function covDraw(){const b=W.ball,R=teams[1].R,t=W.t;if(!W.has)setBall(b[0],b[1],b[2],1.6);ringG.visible=!W.has;ringG.position.set(B4[1][0],.05,-B4[1][1]);ringG.scale.setScalar(1.5);let k=0;const go=(f,a,wt)=>{const x=f+cl((t-wt)/(a-wt)),[p,q]=rpos(Math.min(3.999,x)),[d,e]=rpos(Math.min(3.9999,x+.02));put(R[k++],p,q,d,e,x<f+1?1:0)};go(0,W.run1,.45);S.bases.forEach((x,i)=>{if(x)go(i+1,W.run1-.3,.1)});const u=cl(t/W.T);put(teams[1].F[0],mix(FP[0][0],W.ax+.3,u),mix(FP[0][1],W.ay+.3,u),t<W.T?0:B4[1][0],t<W.T?0:B4[1][1],u<1?1:0)}
// 強襲球：紅圈縮到最小時球到你面前
function lineDraw(){const u=W.t/W.T;if(!W.has&&u<1.02)setBall(...lineBall(u),1.4,lineBall(Math.max(0,u-.08)));if(W.r==='hurt'&&!W.hot){const t=W.t-W.dn;setBall(W.ox*(1-t),18.1-.9-t*2,Math.max(.12,1-t*2),1)}if(!W.dn){const p=lineBall(1);hint.visible=true;hint.position.set(p[0],p[2],-(18.1-1.9));hint.scale.setScalar(.13+cl(1-u)*.8);hint.material.opacity=1}if(W.c&&!W.dn)reach=1}

// 打者視角稍微往下看，整塊本壘板才會露出來；左右置中
// 揮棒鈕會碰到本壘板時，把按鈕往上移到本壘板上緣
let pbS='';function clearPlate(){const w=innerWidth,h=innerHeight,sb=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sb'))||0;tv.set(.36,0,-.36).project(cam);const y=(.5-tv.y*.5)*h;tv.set(.36,0,0).project(cam);const x=(tv.x*.5+.5)*w,s=Math.round(x>w-122?cl(h-y+8-sb,28,h*.3):28)+'px';if(s!==pbS){pbS=s;$('duel').style.setProperty('--pb',s)}}
const batT=()=>innerWidth/innerHeight<.8?-.092:-.115;
const nearB=()=>W&&W.th&&W.t-W.th>(W.arr-W.th)*.5;
// 有人盜壘或離壘太遠：兩個壘包都有隊友先跑過去等球，接到後觸殺
function coverDraw(){const f=P.rs,fly0=phase==='fly',st=phase==='steal';if(!fly0&&!st)return;const t=fly0?P.t:W.t+P.T,F=teams[1].F,u=cl((t-.15)/1.35);
  for(const n of[f.r,f.r+1]){const i=n===1?0:n===3?2:f.r===2?1:f.go?1:3,b=B4[n],to=[b[0]*1.0-(n===2?.6:.35),b[1]+(n===2?.35:-.55)],x=mix(FP[i][0],to[0],u),y=mix(FP[i][1],to[1],u),got=st&&W.th&&W.n===n&&W.t>=W.arr&&!W.wild;let a=0,c=0;
    if(u<1)[a,c]=to;if(got){const g=teams[1].R[S.bases.slice(0,f.r-1).filter(Boolean).length].G.position;a=g.x;c=-g.z}put(F[i],x,y,a,c,u<1?1:0);if(got){F[i].G.rotation.order='YXZ';F[i].G.rotation.x=.3*cl((W.t-W.arr)*5)}else F[i].G.rotation.x=0}
  if(st&&f.go&&W.run-(W.t+W.rt)<.35){const q=teams[1].R[S.bases.slice(0,f.r-1).filter(Boolean).length].G;q.rotation.order='YXZ';q.rotation.x=-1.1*cl((.35-W.run+W.t+W.rt)/.2)}}

/* ==================== 每格更新 ==================== */
// 別的場面借用畫面和操作（scenes.js）
let gs=null;const host=s=>{opt.side='bat';X.enter('play');clear();hideAll();own.visible=false;S=A=P=H=W=null;M='menu';phase='';$('sit').hidden=true;gs=s;show('')},free=()=>{gs=null;own.visible=true};
function step(){if(gs)return gs.step();if(brawl){DG.step();return}
  try{tick();eT=0}catch(e){console.error(e);if(M==='play'&&S&&++eT>20){eT=0;H=W=null;S.n++;toast('');endPA()}}}
function pitcherPose(){const q=armQ;flip(q,sP());q.x=0;q.y=18.4;q.face=0;if(phase==='wind')q.pose=ph<.5?'lift':ph<.62?'wind':'pitch';else if(phase==='ko')q.pose=ph<1.2?'guard':ph<1.75?'lift':ph<1.9?'wind':ph<2.4?'pitch':'idle';else if(phase==='fly')q.pose=P.t<.35?'pitch':'idle';else if(['wait','card'].includes(phase))q.pose=ph<.3?'idle':S.rage>1&&bat()?'hips':'guard';
  if(phase==='wait'&&ph<.05)q.mood=bat()&&S.rage>1?'angry':'normal';pose(q,.2)}
function tick(){stepFx();ph+=DT;flash=Math.max(0,flash-DT*1.4);shake=Math.max(0,shake-DT);sayT-=DT;swing.t+=DT;
  for(let i=timers.length;i--;){const t=timers[i];if((t[0]-=DT)<=0){timers.splice(i,1);if(M==='play')t[1]()}}
  if(M==='menu')return demo();if(!S)return;if(pit()&&pitTick())return;
  const k=keys(),mv=1.15*DT;if(DGB()){const m=hyp(k[0],k[1])<.55?'':Math.abs(k[0])>Math.abs(k[1])?k[0]<0?'left':'right':k[1]>0?'up':'down';if(m&&m!==S.lm)dMove(m);S.lm=m;if(phase==='fly'&&!P.sw&&P.t/P.T>byD(CFG.dodge.hint)){const a=byD(CFG.dodge.aid);cur.x+=(P.px-cur.x)*a;cur.z+=(P.pz-cur.z)*a}}else if(bat()&&(k[0]||k[1])){cur.x+=k[0]*mv;cur.z+=k[1]*mv}
  // 新手有輕微的吸附，圈圈會自己往進壘點靠一點
  if(!bat()&&aimV()){const g=phase==='fly'?P.at(1.027):[0,0,.8],a=phase==='fly'?.1:.05;cur.x+=(g[0]-cur.x)*a;cur.z+=(Math.max(.25,g[2])-cur.z)*a}
  if(bat()&&!P?.db&&phase==='fly'&&dif()==='easy'&&P.t/P.T>CFG.hint.easy&&!P.sl&&!P.sw){cur.x+=(P.px-cur.x)*.018;cur.z+=(P.pz-cur.z)*.018}
  cur.x=cl(cur.x,bx0()-.75,bx0()+.75);cur.z=cl(cur.z,.12,1.85);
  if(isU())return stepUmp();if(phase==='urep'){if(ph>2.6)umpDone();return}if(phase==='stl')return stepSteal();
  if(phase==='card'){S.ct-=DT;const n=$('sitN');if(n)txt(n,'點畫面開始（'+Math.max(1,Math.ceil(S.ct))+'）');if(S.ct<=0){$('sit').hidden=true;S.cgo()}}
  else if(phase==='wait'){if(ph>A.wait&&bat()&&A.run?.po)startPick();else if(ph>A.wait){if(!bat()&&RUNK(A.k))pickRunner();throwIt();if(!bat()&&RUNK(A.k))P.rs=W0}}
  else if(phase==='wind'){if(ph>.66){go('fly');sfx('throw');if(DGB())dgGo();if(bat()&&(P.ew||swing.t<.5))P.sw={t:-9,x:0,z:0}}}
  else if(phase==='fly'){if(P.t>.25&&!A.run)vis('lst',0);P.t+=P.sl==='dug'&&P.t>P.T*.45?DT*.4:DT;const u=P.t/P.T;if(bat()&&P.sl&&!P.hb){if(!P.nt&&u>.25){P.nt=1;vis('lgo',0);toast('手滑了！',[],900)}if(u>=1.02){if(P.sl==='dug'){const b=P.at(1);burst(b[0],b[1],5,6,b[2]);rattle()}if(P.sw){P.cr=1;cross()}else batSlip()}}else if(bat()){if(P.hb&&!P.cue&&!P.sw&&u>byD(CFG.slip.cue)-(X.mo.cue||0))cueDodge();if(u>=1&&!P.sw&&!P.hb&&!P.db&&!P.gl){P.gl=1;sfx('glove')}if(u>=(P.hb&&!P.sw?1.2:P.db&&!P.sw?1.14:P.sw?1:1+CFG.bat.late/P.T)&&!P.cr){if(!P.sw||P.sw.t<=P.t||P.sw.t>P.T+.2){P.cr=1;cross()}else if(P.t>P.T+.13){P.cr=1;cross()}}}
    else{if(!P.dn&&P.dirt&&u>.3&&dif()!=='pro'){P.dn=1;toast('要落地了！',[],700)}if(P.ai.sw&&!P.sm&&P.t>P.T-.13){P.sm=1;P.st=0}if(u>=1&&!P.cr){P.cr=1;catCross()}if(phase==='fly'&&u>=1.027)mittCross()}}
  else if(phase==='call'){P.t+=DT;if(ph>(A.end&&!A.lg?.55:1.05+(A.lg||0))){A.lg=0;if(S.k==='ump'){if(A.last==='take')A.pr=P.zone?[.8,.6,.7]:[.6,.3,.2];if(A.last!=='miss')return result(A.last==='ball'?'選得好！':P.zone?'真的是好球':'明明是壞球…',P.zone||A.last==='ball'?'':'下次揍他')}if(!game())return result(...(bat()?[A.last==='ball'?'選得好！':A.last==='take'?'好球沒揮':A.last==='slip'?(P.hb?'閃開了！':'手滑暴投！'):'揮空…',PT[P.k].n+' '+P.km+' 公里']:[A.h1,...(A.L||[])]));if(A.end==='k')return finishPA(bat()?'三振…':'三振！');if(A.end==='bb'){force();hud();return finishPA(bat()?'四壞保送！':'保送…',...squeeze())}if(A.end==='cs')return finishPA(rl('outs')&&S.bk!==undefined?'換場！':'三出局！');if(A.end==='wp')return finishPA('再見暴投！','三壘跑者回來得分，贏了！');ready()}}
  else if(phase==='foul'){H.t+=DT*1.2;if(ph>1.15){H=null;if(!game())return result('界外球',PT[P.k].n+' '+P.km+' 公里');if(A.fk>1)return finishPA('球迷接殺…','界外球被看台上的球迷接到');if(A.fk)return finishPA('三振…','兩好球後打成界外');ready()}}
  else if(phase==='ko')koStep();
  else if(phase==='hit')stepHit();else if(phase==='run')stepRun();
  else if(['hot','hotd'].includes(phase))stepHot();else if(phase==='hotg'){if(ph>1.4)A.go2()}else if(phase==='hotr'){if(ph>2.2){H=null;toast('');ready()}}
  else if(phase==='mob')stepMob();
  else if(phase==='hbp'){if(ph>1.5)hbpAsk()}
  else if(phase==='riot'){if(ph>1.7)A.go2()}else if(phase==='rush'){armQ.mood='shout';if(ph>1.2)rushed()}
  else if(phase==='hb2'){if(ph>1.6)hbNext()}else if(phase==='rush2'){if(ph>1.3)A.go2()}
  else if(phase==='ask'){A.ask.t-=DT;$('lch').children[1].firstElementChild.style.width=cl(A.ask.t/A.ask.T)*100+'%';if(A.ask.t<=0)choose(A.ask.def)}
  else if(phase==='smk'){if(ph>2)result(A.head,...A.L)}
  else if(phase==='steal'){W.t+=DT;P.t+=DT;W.bar=.5-.5*Math.cos((W.t+.12)*5.2);$('lbar').lastElementChild.style.left=W.bar*100+'%';if(W.go?W.t+W.rt>Math.max(W.run,W.th?W.arr+W.rt:0)+(W.th?.95:.25):W.t>Math.max(W.back+.35,W.th?W.arr+.95:0))stealEnd();else if(W.th&&!W.gl&&W.t>=W.arr){W.gl=1;sfx(W.wild?'drop':'glove')}}
  else if(phase==='evd'){P.t+=DT;if(ph>1.7)nextEv()}
  else if(phase==='field')stepField()
  else if(phase==='pop'){W.t+=DT;walk(5.4);if(W.t>=W.T)popEnd(hyp(W.x-W.bx,W.y-W.by)<byD(CFG.cat.popR)*(pit()?1.35:1)&&!oops(0))}
  else if(phase==='home'){W.t+=DT;if(W.ob){if(!W.pu&&W.t>1.25){W.pu=1;sfx('glove')}if(!W.tt&&W.t>=W.t0){W.tt=1;sfx('throw');toast('傳回本壘！',['站到黃圈裡接球'],900)}}W.cd-=DT;W.lu-=DT;if(W.end){W.end+=DT;gaze();if(W.end>1.1)homeEnd();return}walk(pit()?byD(CFG.pit.run):5);if(!W.has){const u=homeU();if(u>=1&&u<1.35&&hyp(W.x-W.bx,W.y-W.by)<1.5){W.has=W.got=1;sfx('glove');toast('接到了！',[],400)}}if(W.has)offLine();const[x,y]=homeRun(),d=hyp(x-W.x,y-W.y);$('lgo').classList.toggle('y',W.has&&d<byD(CFG.cat.tag));if(W.t>=W.run){W.end=.01;toast(FREE()&&W.has?'跑者踩到本壘':'安全得分…',[],1000)}}
  else if(phase==='res'&&ph>(cg()?CFG.cage.next:game()?3:2.4)){toast('');endPA()}
  if(S?.fear>0&&phase==='res'&&ph<DT*1.5)S.fear--}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// 補位：先正對要補的位置，往前推就直直跑過去；快到了或球快來了才轉回去看球
const cvr=()=>{if(!pit()||W.has||W.end||W.hold)return null;const g=phase==='cov'?B4[1]:phase==='home'&&W.wp?[W.bx,W.by]:phase==='field'&&W.bak?W.tg:null;if(!g)return null;const d=hyp(g[0]-W.x,g[1]-W.y);return d<(phase==='cov'?2.2:2.6)||phase==='cov'&&W.ts&&d<5&&W.t-W.ts>.12?null:g};
// 第一人稱：推上就是往看的方向跑，鏡頭轉了也跟著轉，不然照箭頭按住會跑過頭。往旁邊或後面推時，按住不動就維持原本的方向，才不會繞著球轉圈；手指動一點就重新對齊
function walk(v){if(S?.dz)v*=.65;W.yaw??=0;W.pit??=0;const k=keys(),m=W.m=hyp(k[0],k[1]);if(m<.15)W.fa=null;else{const a=Math.atan2(k[0],k[1]);if(W.fa==null||Math.abs(a)<.6||Math.abs(wrap(a-W.fa))>.12){W.frm=W.yaw;W.fa=a}const g=cvr();if(g)W.frm=Math.atan2(g[0]-W.x,g[1]-W.y);
    const s=Math.sin(W.frm),c=Math.cos(W.frm),x=s*k[1]+c*k[0],y=c*k[1]-s*k[0];const q=pit();W.x=cl(W.x+x*v*DT,q?-25:-8,q?25:8);W.y=cl(W.y+y*v*DT,-8.5,q?32:phase==='field'?11:6);W.ph=(W.ph||0)+m*v*DT}gaze()}
const homeU=()=>Math.max(0,(W.t-(W.t0||0))/(W.T-(W.t0||0))),popBall=u=>[mix(0,W.bx,u),mix(0,W.by,u),1.2+52*u*(1-u)],outBall=t=>{const u=cl(t/1.25);return[mix(0,W.sx,u),mix(.4,W.sy,u),Math.max(.15,mix(1,1.2,u)+(W.sac?70:34)*u*(1-u))]},homeNow=t=>W.ob&&t<W.t0?outBall(t):homeBall(Math.max(0,(t-(W.t0||0))/(W.T-(W.t0||0)))),homeBall=u=>[mix(W.sx,W.bx,u),mix(W.sy,W.by,u),Math.max(.15,1.2+(W.hz||26)*u*(1-u))];
// 眼睛看哪裡：沒接到看球，接到後看要傳的壘包或跑者
function gaze(){W.yaw??=0;W.pit??=0;let g,z=1.2;const cv=cvr();if(cv){g=cv;z=1.1}else if(W.g){g=W.g;z=g[2]}else if(phase==='pop'){const b=popBall(cl(W.t/W.T));g=[W.bx,W.by];z=b[2];if(hyp(b[0]-W.x,b[1]-W.y)>2&&W.t<W.T*.6)g=b}
  else if(phase==='home'){if(W.has||W.end){g=homeRun();z=mix(.55,1.2,cl((runD()-1.5)/3))}else{const b=homeNow(Math.min(W.t,W.T+.3));g=b;z=b[2]}}
  else if(W.th){g=W.ball;z=W.ball[2]}else if(W.has)g=B4[W.force?1:[4,3,2,1].find(n=>W.arr[n]&&W.t<W.arr[n])||1];else{g=W.ball;z=W.ball[2]}
  const x=g[0]-W.x,y=g[1]-W.y,d=hyp(x,y);if(d>.7)W.yaw+=cl(wrap(Math.atan2(x,y)-W.yaw)*(cv||phase==='home'&&W.has?.2:.14),...(cv||phase==='home'&&W.has?[-.15,.15]:[-.1,.1]));W.pit+=(cl(Math.atan2(z-1.55,Math.max(phase==='pop'?3:.9,d)),-.75,.6)-W.pit)*.12}
/* 板球日換我們打：打出去後變成跑者的第一人稱。守備撿到球就砸過來，沒有紅圈（作者定的），球丟出來才看得出往哪裡飛，閃掉後球滾走，他們要去撿回來重丟。
   踩到壘包會自動停下來，按「再跑！」才往下一個跑（作者定的：閃球和要不要多跑都由玩家決定）。u.k 是瞄的地方，u.mv 是正在做的閃法 */
const RUN9={aim:{easy:.9,mid:.7,pro:.55},T:{easy:.8,mid:.66,pro:.54},/* 球飛到身邊時偏左右多少、多高，比實際砸的地方誇張一點才看得出來 */to:{head:[0,2.1],left:[-.65,1.5],right:[.65,1.5],legs:[0,.2]},wide:.08,on:[.03,.6],cd:.72,hold:2.5},NTH=['','第一個','第二個','第三個','第四個'];
function rnGo(){const p=cl((H.t-.45)/LEG,0,.98);H.u={p,tg:1,go:0,st:'bat',w:0,n:0,mv:'',mt:9,yaw:null,pit:0,fi:H.R.f,ball:H.b.P[0],hold:0};go('run');clear();el.classList.add('run');vis('ldg',1);vis('lgo',1);vis('ltip',1);runPad()}
const runPad=()=>{const u=H.u,b=$('lgo'),on=u.st!=='end'&&u.tg<4;txt(b,u.go?'會繼續跑':'再跑！');b.disabled=!on;b.classList.toggle('y',!!u.go);for(const x of $('ldg').children)x.classList.toggle('y',u.mt<RUN9.cd?x.dataset.m===u.mv:dif()==='easy'&&['aim','fly'].includes(u.st)&&u.p<u.tg&&SAFE[u.k]===x.dataset.m);
  const m=Math.ceil((u.tg-u.p)*22);txt($('ltip'),u.p<u.tg?NTH[u.tg]+'壘包，還有 '+m+' 公尺':u.tg<4?'站在壘包上很安全，要不要再跑？':'跑完了！')};
function runDodge(m){const u=H?.u;if(!u||!m||u.st==='end'||u.mt<RUN9.cd)return;u.mv=m;u.mt=0;sfx('throw')}
function runMore(){const u=H?.u;if(!u||u.st==='end'||u.tg>3)return;if(u.p>=u.tg){u.tg++;u.w=Math.max(u.w,.45);u.hold=0}else u.go=u.go?0:1;sfx('drop')}
function runHas(){const u=H.u;u.st='aim';u.w=RUN9.aim[dif()]*Math.max(.7,1-.1*u.n);u.k=dgPick();u.hold=0;sfx('glove')}
// 球從跑者旁邊滾走，最近的守備員去撿
function runRoll(){const u=H.u,[x,y]=rpos(Math.min(3.999,u.p)),dx=x-u.from[0],dy=y-u.from[1],d=hyp(dx,dy)||1,L=rnd(11,18);let ex=x+dx/d*L,ey=y+dy/d*L;const r=hyp(ex,ey-30);if(r>69){ex*=69/r;ey=30+(ey-30)*69/r}u.a=[x,y];u.e=[ex,ey];let b=99;H.pos.forEach((p,i)=>{if(gone(i))return;const q=D2(p,u.e);if(q<b){b=q;u.fi=i}});u.s=[...H.pos[u.fi]];u.st='roll';u.t=0;u.rt=Math.max(1.4,.5+b/6.8);u.n++}
function runEnd(w){H.u.st='end';H.u.w=w;vis('ldg',0);vis('lgo',0);vis('ltip',0)}
function stepRun(){const u=H.u,R=H.R,Q=H.b.P,dt=DT*(u.st==='bat'?1.2:1),pos=H.pos;H.t+=dt;u.mt+=DT;
  {const k=keys(),m=hyp(k[0],k[1])<.55?'':Math.abs(k[0])>Math.abs(k[1])?k[0]<0?'left':'right':k[1]>0?'up':'down';if(m&&m!==S.lm)runDodge(m);S.lm=m}
  if(u.st==='end'){if((u.w-=DT)<=0){el.classList.remove('run');return hitDone()}}
  else if(u.p<u.tg){u.p=Math.min(u.tg,u.p+dt/LEG);if(u.p>=u.tg){sfx('drop');toast('踩到'+NTH[u.tg]+'壘包！',[u.st==='bat'&&H.t/DT<H.b.land?'球還在空中，被接殺就沒分':u.tg+' 分到手'],900);if(u.tg<4&&u.go){u.tg++;u.go=0}}}
  const[x,y]=rpos(Math.min(3.999,u.p)),f=pos[u.fi],stand=u.p>=u.tg;
  if(u.st==='bat'){const tj=R.j*DT,p=Q[Math.min(R.j,Q.length-1)],k=cl((H.t-.25)/Math.max(.2,tj-.25)),h=FP[R.f];u.ball=Q[Math.min(Q.length-1,R.j,H.t/DT|0)];if(f){f[0]=mix(h[0],p[0],k);f[1]=mix(h[1],p[1],k);f[2]=k<1?1:0}
    if(R.rope&&!u.rp&&H.t>=H.b.rope*DT){u.rp=1;if(u.tg<2){if(stand)u.tg=2;else u.go=1}toast('滾過白線！',['至少算兩個壘包，繼續跑'],1100)}
    if(H.t>=tj){if(R.k==='fly'){sfx('glove');toast('接殺！',[],1000);runEnd(.8)}else runHas()}}
  else if(u.st==='aim'){f[2]=0;u.ball=[f[0],f[1],1.6];if(stand){u.hold+=DT;if(u.tg>3||u.hold>RUN9.hold)runEnd(.4)}else if((u.w-=DT)<=0){u.st='fly';u.t=0;u.from=[f[0],f[1]];u.T=Math.max(RUN9.T[dif()],D2(f,[x,y])/46);u.wide=luck(RUN9.wide)?pick([-1,1]):0;sfx('throw')}}
  else if(u.st==='fly'){u.t+=DT;const q=cl(u.t/u.T),[s0,z]=RUN9.to[u.k],d=hyp(x-u.from[0],y-u.from[1])||1,e=Math.pow(q,.6)*(1+d/12*(1-q))/* 遠的球偏多一點，才看得出方向 */,s=(s0+(u.wide||0)*1.5)*e/(q||1),nx=(y-u.from[1])/d,ny=-(x-u.from[0])/d;u.ball=[mix(u.from[0],x-nx*s,q),mix(u.from[1],y-ny*s,q),Math.max(.2,1.6+(z-1.6)*e)];
    if(u.t>=u.T){if(stand){toast('慢了一步！',['你已經踩在壘包上'],900);runRoll();sfx('drop')}else if(u.wide){toast('丟偏了！',['他們要去撿球'],900);runRoll();sfx('drop')}
      else if(u.mt>=RUN9.on[0]&&u.mt<=RUN9.on[1]&&u.mv===SAFE[u.k]){toast('閃掉了！',['球滾走了，趁現在跑'],1000);cheer(.7);runRoll();sfx('drop')}
      else{const n=Math.max(Math.floor(u.p),R.rope?2:0);flash=.9;shake=.5;sfx('bat');sfx('drop');if(u.k==='head')clank();Object.assign(R,{k:'ground',outs:1,runs:n,bases:0,hx:1,mv:[{f:0,t:n+1,out:1}]});u.out=1;toast(u.k==='head'?'爆頭！':'被砸中了！',[R.rope&&u.p<2?'滾過白線，兩分照算':n?'之前踩到的 '+n+' 分照算':'一個壘包都沒踩到'],1300);runEnd(1.2)}}}
  else if(u.st==='roll'){u.t+=DT;const q=cl(u.t/1.3),k=1-(1-q)*(1-q),g=cl((u.t-.35)/(u.rt-.45));u.ball=[mix(u.a[0],u.e[0],k),mix(u.a[1],u.e[1],k),.1+Math.abs(Math.cos(q*8))*.7*(1-q)];f[0]=mix(u.s[0],u.e[0],g);f[1]=mix(u.s[1],u.e[1],g);f[2]=g>0&&g<1?1:0;if(u.t>=u.rt)runHas()}
  if(u.st==='end'&&!u.out&&!u.fin&&R.k!=='fly'){u.fin=1;const n=Math.max(Math.round(u.p),R.rope?2:0);Object.assign(R,{k:'hit',outs:0,runs:n,bases:n,hx:0,mv:[{f:0,t:n}]})}
  // 眼睛看著球，球太近時維持方向。球丟過來時看著丟球的人，才看得出球往哪邊偏
  const fl=u.st==='fly',a=(fl?u.from[0]:u.ball[0])-x,c=(fl?u.from[1]:u.ball[1])-y,d=hyp(a,c),w=Math.atan2(a,c);if(u.yaw===null)u.yaw=w;else if(d>1.6)u.yaw+=cl(wrap(w-u.yaw)*.13,-.13,.13);u.pit+=(cl(fl?0:Math.atan2(u.ball[2]-1.55,Math.max(d,1.5)),-.35,.7)-u.pit)*.12;if(u.st!=='end')runPad()}
// 沒收全壘打：快到牆邊時跳起來，手套高過牆頭
function robUp(){const t=H.t-H.R.j*DT;return cl((t+.4)/.4)*(1-cl((t-.35)/.4))*Math.max(.6,H.b.P[H.R.j][2]-1.9)}
function robPose(q){q.G.position.y=robUp()}
function stepHit(){const R=H.R,b=R.b,Q=b.P,sp=R.k==='hr'?1.15:1.3;if(rl('rnd')&&bat()&&R.f>=0&&R.k!=='hr'&&H.t>.85)return rnGo();H.t+=DT*sp;const t=H.t,tj=R.j*DT;if(R.dz&&!H.dz&&t>=R.dt){H.dz=1;const p=Q[Math.min(Q.length-1,R.dt/DT|0)];burst(p[0],p[1],3,9,Math.max(.8,p[2]));sfx('bat');sfx('drop');shake=.3;toast('打暈了！',[(bat()?'對手的':'我們的')+R.dz+'被強襲球打中'],1300)}
  if(R.dz&&!H.dz){const p=Q[Math.min(Q.length-1,R.dt/DT|0)],f=FP[R.df],h=H.pos[R.df],k=cl((t-.15)/Math.max(.15,R.dt-.15));h[0]=mix(f[0],p[0],k);h[1]=mix(f[1],p[1],k)}
  if(R.f>=0){const p=Q[Math.min(R.j,Q.length-1)],f=FP[R.f],k=cl((t-.25)/Math.max(.2,tj-.25)),h=H.pos[R.f];h[0]=mix(f[0],p[0],k);h[1]=mix(f[1],p[1],k);h[2]=k>0&&k<1?1:0;
    // 隊友去補壘
    for(const[n,c0]of[[1,R.f===0?4:0],[2,R.f===3||R.f===2?1:3],[3,R.f===2?3:2]]){const c=gone(c0)||c0===R.df?NBR[c0]:c0;if(c===R.f||c===R.df||gone(c))continue;const g=B4[n],h=H.pos[c],d=D2(h,g);h[2]=d>.8&&t>.3?1:0;if(h[2]){h[0]+=(g[0]-h[0])/d*6*DT*sp;h[1]+=(g[1]-h[1])/d*6*DT*sp}}
    if(t>=tj&&!H.c){H.c=1;sfx('glove');if(R.k==='fly'){toast(R.rob?'沒收全壘打！':'接殺！',R.rob?['外野手跳上牆接走了']:[],R.rob?1500:900);if(R.rob)cheer(1,1)}}
    if(!H.th&&R.to&&t>tj+(R.hx?Math.max(.4,R.hx-tj-D2(p,R.tp)/46):R.w||.4)){H.th=t;sfx('throw')}if(R.hx&&!H.hx&&t>=R.hx){H.hx=1;sfx('bat');sfx('drop');burst(R.tp[0],R.tp[1],3,9,1.3);toast('被砸中了！',[],1000)}}
  const e=R.k==='hr'||R.rope?R.j*DT+1.9:R.plate?tj+.5:R.k==='fly'?tj+(R.rob?1.6:R.runs||R.mv.some(m=>m.tag)?2.2:.7):R.k==='dp'?tj+2.1:R.k==='ground'?R.hx?R.hx+1.1:Math.max(4.1,tj+1.5):rl('rnd')?Math.max(tj+1.3,1+LEG*R.bases):Math.min(9,Math.max(tj+1.3,.4+3.6*R.bases));if(R.nab&&!H.nb&&t>=arr(R.nab,R)){H.nb=1;sfx('glove');toast(R.nab.t>3?'本壘觸殺！':B4N[R.nab.t]+'觸殺！',['跑者硬跑，球先到了'],1100);cheer(.7,bat()?1:0)}if(t>Math.max(e,Math.min(10.5,R.end||0)))hitDone()}
/* 主選單背景：投手一直投、球一直飛出去 */
let dm=0;function demo(){dm+=DT;const q=armQ,t=dm%3.6;flip(q,1);q.x=0;q.y=18.4;q.face=0;q.mood='normal';q.pose=t<.8?'guard':t<1.3?'lift':t<1.42?'wind':t<1.8?'pitch':'idle';pose(q,.2);if(t<DT){P=pathOf(pick(MEN),rnd(-.25,.25),rnd(.65,1.2),1.1);P.t=0;P.in=0}if(P&&t>1.45){P.t=t-1.45;if(P.t>P.T*1.02&&!P.in){P.in=1;burst(P.px,0,1,4,P.pz)}}}

/* ==================== 畫面 ==================== */
const tv=V(0,0,0),q0=new T.Quaternion(),up0=V(0,1,0),look=V(0,0,0),cp=V(0,0,0),dir=V(0,1,0);let snap=1,lastV='';
/* 強迫取分日：戴水桶的對手野手，頭上一個倒扣的水桶，跑得比較慢 */
const pail=new T.Group();bake([[new T.CylinderGeometry(.27,.36,.62,16),'#8fa3b5'],[at(new T.TorusGeometry(.36,.035,6,20).rotateX(Math.PI/2),0,-.31,0),'#c9d8e2']],.03,pail);pail.visible=false;pail.scale.set(1.55,1.4,1.55);S3.add(pail);
function hideAll(){frame.visible=pail.visible=X.fire.g.visible=false;for(const q of[...arm,...(mobQ||[]),hitter,mask,ump,mate,...bench.flat()])q.G.visible=false;if(teams)for(const t of teams)for(const q of[...t.F,...t.R])q.G.visible=false;for(const m of[dugout,junk,zone,pci,pci2,pcd,hint,spot,ball,trl,shd,mitt,hand,hand2,club,ringG])m.visible=false}
// 球是人投或傳出來的，不是打出去的
const thrown=()=>phase==='fly'||phase==='stl'||phase==='pk'&&!!W.th||phase==='steal'||phase==='hit'&&!!H.th||phase==='field'&&!!(W.th||W.force&&W.tt&&!W.has)||phase==='home'&&!!W.tt&&!W.has;
function setBall(x,y,z,k=1,prev){if(big())k*=3;else if(rl('glow'))k*=1.4;else k*=X.SKIN.bk;ball.visible=true;ball.position.set(x,z,-y);const d=ball.position.distanceTo(cam.position);ball.visible=d>.55;const s=Math.max(1,d*.1)*k;ball.scale.setScalar(s);ball.rotation.x-=.3;ball.rotation.y+=.1;shd.visible=true;shd.position.set(x,.03,-y);shd.scale.setScalar(Math.max(.06,.06*s));
  if(prev&&d>.55){tv.set(prev[0],prev[2],-prev[1]);const q=tv.distanceTo(ball.position);if(q>.15){trl.visible=true;trl.position.lerpVectors(tv,ball.position,.5);trl.lookAt(ball.position);trl.scale.set(.04*s,.04*s,q)}}}
function draw(){if(gs)return gs.draw();if(brawl)return DG.draw();const w=innerWidth,h=innerHeight,a=w/h,tall=a<.8,cat=!bat(),play=M==='play'&&S;hideAll();
  /* 鏡頭 */
  if(play&&pit()&&!W)stand();let v='plate',fv,lens=0;if(play&&S.ko!==undefined&&phase!=='hit')v='ko';else if(play&&phase==='mob'&&Y)v='mob';else if(play&&pit()&&!['hit','foul'].includes(phase))v='top';else if(play&&(phase==='hit'||phase==='foul'))v='hit';else if(play&&phase==='run')v='run';else if(play&&(['pop','home','field'].includes(phase)||isU()))v='top';else if(play&&phase==='stl')v='stl';else if(play&&phase==='steal'&&W.th)v='throw';if(v!==lastV)snap=1;lastV=v;
  if(v==='plate'){const d=cat?3:DGB()?3.2:4.2,vh=cat?(tall?1.5/a:2.5):(tall?1.36/a:2.35);fv=2*Math.atan(Math.min(vh,cat?3.3:3)/2/d)*180/Math.PI;cp.set(play?bx0():0,cat?1.45:1.62,d);const pt=cat?(tall?-.03:-.06):0;if(!cat)lens=batT();look.set(cp.x,cp.y+pt*10-(cat?.35:0),d-10)}
  else if(v==='hit'){const Q=H.b.P,i=Math.min(Q.length-1,H.t/DT|0),B=hitBall()||Q[i],d=hyp(B[0],B[1]);tv.set(B[0],Math.max(1,B[2]*.8),-B[1]);if(snap)look.set(0,2,-20);look.lerp(tv,.14);fv=mix(tall?62:50,tall?34:26,cl((d-15)/75));if(H.R?.rob)fv=mix(fv,tall?13:9,cl((H.t-H.R.j*DT+.8)/.6));cp.set(0,5.2,8.5);if(RND){const e=Q[Math.min(Q.length-1,50)],m=hyp(e[0],e[1])||1;if(e[1]/m<.5){cp.set(-e[0]/m*9,5.2,e[1]/m*9);if(snap)look.set(e[0]/m*20,2,-e[1]/m*20)}}}
  else if(v==='run'){const u=H.u,[x,y]=rpos(Math.min(3.999,u.p)),mv=u.p<u.tg&&u.st!=='end',e=1.55+(mv?Math.abs(Math.sin(H.t*9))*.07:0),k=u.mt<RUN9.cd?Math.sin(cl(u.mt/.62)*Math.PI):0,s=u.mv==='left'?-1.05*k:u.mv==='right'?1.05*k:0,h=u.mv==='up'?.9*k:u.mv==='down'?-.95*k:0,a=u.yaw||0,sx=Math.sin(a),cy=Math.cos(a),pt=u.out?.5*cl(1-u.w/1.2):u.pit;cp.set(x+cy*s,e+h-(u.out?cl(1.2-u.w)*.9:0),-(y-sx*s));look.set(cp.x+sx*10,cp.y+Math.tan(pt)*10,cp.z-cy*10);fv=tall?68:56;u.eye=[x,y,sx,cy]}
  else if(v==='top'){const bob=Math.sin((W.ph||0)*2.6)*.04*(W.m>.2?1:0),y=W.yaw||0,p=W.pit||0;cp.set(W.x,1.55+bob,-W.y);look.set(W.x+Math.sin(y)*Math.cos(p)*10,1.55+bob+Math.sin(p)*10,-W.y-Math.cos(y)*Math.cos(p)*10);fv=tall?68:54;if(!pit()&&(W.ob||W.force)){const a=W.ob?W.t0:1.35,z=cl((W.t-.3)/.7)*cl((a+.55-W.t)/.45);fv=mix(fv,W.ob?(tall?25:17):(tall?40:28),z*z*(3-2*z))}if(pit()){pfv=snap?fv*zoomK():pfv+(fv*zoomK()-pfv)*.12;fv=pfv;if(W.lean)cp.x+=W.lean}}
  /* 倒在地上：鏡頭貼近地面、稍微歪一邊，看著本壘。捕手倒地時看投手 */
  else if(v==='ko'){const p=lyP(S.ko),d=hyp(p[0],p[1]);cp.set(p[0],.42,-p[1]);S.ko===5?look.set(0,1.9,-14):look.set(0,d*.1+1,0);fv=(tall?66:50)*(d>50?.55:d>10?.8:1)}
  else if(v==='mob'){const q=mobQ[0],k=snap?1:.09;Y.cx+=(q.x-Y.cx)*k;Y.cy+=(q.y-Y.cy)*k;const d=hyp(Y.cx,Y.cy)||1,m=Math.min(tall?13:15,d*.95);cp.set(Y.cx*(1-m/d),3.6,-Y.cy*(1-m/d));look.set(Y.cx,tall?2:2.8,-Y.cy);fv=tall?58:42}
  else if(v==='stl'){const b=B4[W.n],d=hyp(b[0],b[1]);cp.set(b[0]*(1-8.5/d)+.9,2.5,-b[1]*(1-8.5/d));look.set(b[0]+(W.n===2?1.2:W.n===3?.6:0),1,-b[1]);fv=tall?62:44}
  // 傳球先從捕手身後看，球快到時切到壘包旁邊，看隊友接球觸殺
  else if(nearB()){const b=B4[W.n],d=hyp(b[0],b[1]);cp.set(b[0]*(1-8.5/d)+.9,2.5,-b[1]*(1-8.5/d));look.set(b[0]+(W.n===2?1:W.n===3?.5:0),1,-b[1]);fv=tall?62:44}
  else{const b=B4[W.n];cp.set(-b[0]*.12+.5,2.1,4);look.set(b[0],1.2,-b[1]);fv=tall?36:25}
  if(v==='plate'&&play&&bat()){// 閃球時身體往旁邊倒；球飛進休息區時轉頭看
    const g=P?.dg?cl((P.t-P.dg)/.14)*(phase==='fly'?1:cl(1-ph*2)):0;cp.x+=g*1.05*sB();cp.y-=g*.35;if(P?.mv){const m=P.mv,k=cl((P.t-P.mt)/.15)*(phase==='fly'?1:cl(1.6-ph*2)),x=(m==='left'?-.95:m==='right'?.95:0)*k,y=(m==='up'?.75:m==='down'?-.85:0)*k;cp.x+=x;look.x+=x;cp.y+=y;look.y+=y}if(P?.sl==='dug'&&!P.rd&&['fly','call','riot'].includes(phase)&&P.t>P.T*.2){const rq=bench[2][0],b=phase==='riot'?[rq.x,rq.y,1.4]:P.at(Math.min(1,P.t/P.T));tv.set(b[0],b[2]*.8,-b[1]);const q=cl((P.t/P.T-.2)*3)*(phase==='call'?cl((2.1-ph)*2):1);lens*=1-q;look.sub(cp).normalize();tv.sub(cp).normalize();look.lerp(tv,q).multiplyScalar(10).add(cp);fv=mix(fv,tall?44:32,q)}}
  snap=0;cam.position.copy(cp);if(shake>0&&!big()){cam.position.x+=rnd(-.05,.05)*shake*4;cam.position.y+=rnd(-.05,.05)*shake*4}cam.up.set(0,1,0);cam.lookAt(look);if(v==='ko')cam.rotateZ(.38);if(W?.roll&&pit())cam.rotateZ(W.roll);if(lens||Math.abs(cam.fov-fv)>.005){cam.fov=fv;cam.updateProjectionMatrix();
    /* 打擊時鏡頭維持水平，用鏡頭位移往下看，準星在畫面哪裡都是正圓。fov 多 .02 是為了讓別的畫面記得把鏡頭調回來 */if(lens){cam.projectionMatrix.elements[9]=lens/Math.tan(fv*Math.PI/360);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.fov=fv+.02}}cam.updateMatrixWorld();dome.position.copy(cam.position);if(play&&v==='plate'&&!cat&&phase==='wait')clearPlate();{const x=v==='top'?W.x:0,z=v==='top'?-W.y:0;sun.target.position.set(x,.8,z);sun.position.set(x-9,17,z-5)}
  /* 守備員和跑者 */
  /* 板球日跑壘：擋在你和丟球的人中間的守備員先藏起來，不然看不到球 */
  const blk=(o,i)=>{if(v!=='run'||i===H.u.fi)return false;const u=H.u,f=H.pos[u.fi],[x,y]=u.eye,d=hyp(o[0]-x,o[1]-y);return d<2.5||['aim','fly'].includes(u.st)&&d<12&&d<D2(f,[x,y])&&Math.abs(wrap(Math.atan2(o[0]-x,o[1]-y)-Math.atan2(f[0]-x,f[1]-y)))<Math.max(.15,1.3/d)};
  if(teams){const tm=teams[cat?1:0],h1=(phase==='hit'||phase==='run')&&play;let n=0;FP.forEach((p,i)=>{if(i===4||i===5&&!(h1&&!cat))return;const q=tm.F[n++],o=h1?H.pos[i]:p;if(i===5)return;const Q=h1?hitBall():null;if(play&&gone(i)){q.G.visible=false;return}if(h1&&H.dz&&i===H.R.df){q.G.visible=false;return X.lay(tm.F[12],o[0],o[1])}put(q,o[0],o[1],Q?Q[0]:0,Q?Q[1]:0,h1&&o[2]?1:0);if(h1&&H.R.rob&&i===H.R.f)robPose(q);if(blk(o,i))q.G.visible=false;if(play&&S.pail===i+1){pail.visible=q.G.visible;pail.position.set(o[0],2.34,-o[1]);pail.rotation.z=h1&&o[2]?Math.sin(H.t*14)*.12:0}});
    if(play&&dnI()>=0&&v!=='ko'&&!(h1&&H.dz))X.lay(tm.F[12],...lyP(dnI()));
    if(play&&S.sw&&!h1&&v!=='top')S.sw.b.forEach((x,i)=>{if(!x)return;const[a,b]=rpos(i+1);put(teams[cat?0:1].R[i],a+.6,b+(i?-.3:.9),0,0,0)});/* 攻守對調：壘上是守備隊的跑者 */
    if(play){let k=0;if(phase==='run');else if(h1){for(const m of H.R.mv){const q=tm.R[k++%4],wt=m.f===0?.45:m.tag?H.R.j*DT+.1:.15,pr=cl(lead0(m)+(H.t-wt)*(H.R.k==='hr'?.38:rl('rnd')?1/LEG:legV(m,H.R)),0,m.t-m.f),x=m.f+pr;if(m.out&&(H.hx||pr>=m.t-m.f||H.R.k==='fly'&&H.t>H.R.j*DT)||x>=4)continue;const[a1,b1]=rpos(Math.min(3.999,x)),[c1,d1]=rpos(Math.min(3.9999,x+.02));put(q,a1+(m.f===0&&pr===0?-1:0),b1,c1,d1,pr>0&&pr<m.t-m.f?1:0)}}
      else if(v!=='top'||pit()&&pitStill())S.bases.forEach((x,i)=>{if(!x)return;if(A?.run?.r===i+1){const p=runX(),[a1,b1]=rpos(p),[c1,d1]=rpos(p+(W?.pk?-.02:.02));return put(tm.R[k++],a1,b1,c1,d1,phase==='stl'?W.t<W.tr?1:0:p>i+1.08?1:0)}let p=i+1,m=0;const q=P?.rs;if(q&&q.r===i+1&&['fly','steal'].includes(phase)){const t=phase==='steal'?W.t+W.rt:P.t;if(q.go){p=i+1+cl(t/byD(CFG.cat.run));m=p<i+2?1:0}else{const bk=phase==='steal'?cl((W.t-(W.th?Math.min(W.th+.2,W.back-.3):W.back-.3))/.4):0;p=i+1+.2*cl(t/.7)*(1-bk);m=t<.7||bk>0&&bk<1?1:0}}const[a1,b1]=rpos(p),[c1,d1]=rpos(p+.02);put(tm.R[k++],a1+(m?0:.6),b1+(i?-.3:.9),m?c1:0,m?d1:0,m)})}}
  if(teams&&v!=='top')for(const t of teams)for(const q of t.R)q.G.rotation.x=0;
  if(play&&cat&&!pit()&&P?.rs)coverDraw();
  if(v==='stl'){const b=B4[W.n],q=teams[0].F[W.n-1],r=teams[0].R[S.bases.slice(0,W.f-1).filter(Boolean).length];put(q,b[0]-.5,b[1]+.5,W.t<W.ta?W.from[0]:r.G.position.x,W.t<W.ta?W.from[1]:-r.G.position.z,0);if(!W.pk&&W.tr-W.t<.35){r.G.rotation.order='YXZ';r.G.rotation.x=-1.1*cl((W.tr-W.t<0?.35:.35-(W.tr-W.t))/.2)}}
  if(play&&!pit()){pitcherPose();if(v==='throw')armQ.G.visible=false;if(v==='top'&&isU())armQ.G.visible=false}else if(M==='menu')armQ.G.visible=true;
  if((phase==='hit'&&H.R.f===4||phase==='run'&&(H.R.f===4||H.pos[4][0]!==FP[4][0]))&&play)armQ.x=H.pos[4][0],armQ.y=H.pos[4][1],armQ.G.position.set(armQ.x,0,-armQ.y);if(v==='run'&&play&&blk(H.pos[4],4))armQ.G.visible=false;
  /* 對方打者 */
  if(play&&pit())v==='hit'?pitcherPose():pitScene();dugout.visible=play&&(pit()||P?.sl==='dug'&&!P.rd&&bat());if(dugout.visible)drawDug();
  const seeH=play&&cat&&(v==='plate'||v==='ko')&&!(phase==='res'&&A?.end);if(seeH){const q=hitter,s=P?.sm?P.t-(P.T-.13):-1,hb=phase==='hb2'||phase==='rush2';L=sB();flip(q,L);q.x=-1.1*L;q.y=.95;if(hb){q.x=-1.15*L;q.pose=phase==='rush2'?'wind':'fall';q.mood=phase==='rush2'?'shout':'dizzy'}else{q.pose='bat';q.mood=A?.s===2?'angry':'normal'}
    const sw=s>=0&&!hb?cl(s/.26):0;q.face=swF(sw)*L;stick.rotation.x=sw>0?2.9:.9;stick.visible=!hb;pose(q,.25)}
  if(play&&bat()||play&&pit())hotDraw();if(play)mobDraw();
  /* 好球帶、準星、提示 */
  const aim=play&&v==='plate'&&['wait','wind','fly','call','card'].includes(phase);// 打擊時球一出手好球帶就消失，下一球再出現
  zone.visible=M==='menu'||!rl('dodge')&&aim&&(cat||!['fly','call'].includes(phase))||play&&(phase==='urep'||jdg()&&['wait','wind'].includes(phase)||ownOn());
  const R=batR(),dz=0;
  if(play&&!cat&&aim&&phase!=='card'){for(const m of[pci,pci2]){m.visible=true;m.position.set(cur.x,cur.z,0);m.scale.setScalar(m===pci?R*1.04:R)}pcd.visible=true;pcd.position.set(cur.x,cur.z,0);pcd.scale.setScalar(R)}
  if(aim&&DGB()&&S.tl&&(phase==='wait'&&ph>.35||phase==='wind')){const q=SPOT[S.tl];hint.visible=true;hint.position.set(bx0()+q[0],Math.max(.1,q[1]),dz);hint.scale.setScalar(.27+.03*Math.sin(ph*9));hint.material.color.set('#ff5a45');hint.material.opacity=.85}
  if(aim&&!cat&&phase==='fly'&&P&&!P.sl&&!(bat()&&noR())){const u=P.t/P.T,h0=P.db?byD(CFG.dodge.hint):X.mo.nohint?CFG.hint.mid:byD(CFG.hint);if(u>h0&&u<(P.db?1.14:1.03)){const p=cat?P.at(1.027):[P.px,0,P.pz];hint.visible=true;hint.position.set(p[0],Math.max(.08,p[2]),dz);hint.scale.setScalar(P.db?.24+cl(1-u)*.5:(cat?.13:.1)+cl(1-u)*.75);hint.material.color.set('#ff5a45');hint.material.opacity=cl((u-h0)*8)*(bat()&&!P.db&&X.mo.ring||1)}}
  if(P&&spot.userData.t>0&&phase==='call'&&!cat){const w=bat()&&noR();spotO.visible=!!w;spot.material.color.set(w?'#ffffff':'#ff5a45');spot.visible=true;spot.position.set(P.px,P.pz,0);spot.userData.t-=1/60}
  if(zone.visible&&zone.ink!==(play&&pit())){zone.ink=play&&pit();for(const m of zone.children)m.material.color.set(zone.ink?'#17324a':'#ffffff')}
  spot.scale.setScalar(1);if(play&&ownOn())ownDraw();if(play&&(phase==='urep'||phase==='jc'||phase==='ocall'||A?.fc)){spot.visible=true;spot.position.set(P.px,P.pz,0);spot.scale.setScalar(pit()?1.3:1)}
  /* 球 */
  if(M==='menu'&&P&&dm%3.6>1.45&&!P.in||play&&P&&!pit()&&(phase==='fly'||phase==='ko'||phase==='call'&&(P.by||!cat&&P.t<P.T*1.06)||phase==='evd'&&P.by)){const u=P.t/P.T;if(u<1.3){const p=P.at(u);setBall(p[0],p[1],p[2],P.db?2:1.25,u<1.02?P.at(Math.max(0,u-.05)):0)}}
  else if(v==='stl'){const u=cl((W.t-W.ts)/(W.ta-W.ts)),b=B4[W.n],f=u=>[mix(W.from[0],b[0]-.4,u),mix(W.from[1],b[1]+.2,u),1.7+(W.pk?1.5:5)*u*(1-u)-.7*u];if(W.t>W.ts)setBall(...f(u),1.3,u<1?f(Math.max(0,u-.06)):0)}
  else if(play&&v==='run'){const u=H.u,B=u.ball;if(u.st!=='end'&&(u.st!=='fly'||u.t<u.T*.97))setBall(...B,u.st==='fly'?2.6:1.3,u.st==='fly'&&u.pb);u.pb=u.st==='fly'?[...B]:0}
  else if(play&&v==='hit'){const B=hitBall(1);if(B)setBall(...B,H.R?.rob?mix(1.3,.4,cl((H.t-H.R.j*DT+.8)/.6)):1.3,H.pv)}
  else if(play&&v==='throw'){const u=cl((W.t-W.th-.12)/(W.arr-W.th-.12)),f=u=>[mix(.2,W.wild?3.4:0,u),mix(0,38.8,u),1.7+3.6*u*(1-u)-.9*u];const p=f(u);setBall(...p,1.4,f(Math.max(0,u-.07)))}
  /* 手套、球棒 */
  if(play&&cat&&v==='plate'&&!['hb2','rush2','ask'].includes(phase)){mitt.visible=true;const b=P?.blk&&phase==='fly'?1:0,g=P?.in&&phase!=='wait'&&ph<.25?.05*Math.sin(ph*30):0;mitt.position.set(cur.x,cur.z-(b?.12:0)-.02+g,.42);mitt.rotation.set(b?-1:-.35,.06,-.06);mitt.scale.setScalar(1.6*(b?1.5:1));if(P?.in&&['call','steal','evd'].includes(phase)){ball.visible=true;ball.position.set(cur.x-.01,cur.z+.03+g,.52);ball.scale.setScalar(1)}}
  if(play&&!cat&&v==='plate'&&!(P?.sl==='dug'&&!P.rd&&P.t>P.T*.3)&&!['smk','ask','res','rush','urep'].includes(phase)){club.visible=true;const s=swing.t,h1=-sB(),x=(swing.x-(play?bx0():0))*.714*h1,y=(swing.z-cam.position.y)*.714,yo=3*batT(),L=.62,wd=Math.min(1.5,a/.5)/* 這一段照左打寫，右打整個鏡射：右打站在畫面左邊，球棒從左邊往右伸出去 */,r0=[.36*wd,yo+(tall?-.62:-.66),-3],r1=[x+.6,y-.13,-2.85],r2=[.42*wd,yo+.02,-2.7];let H0,D0;const e=u=>u*u*(3-2*u);
    if(s<CFG.bat.lead){const u=e(s/CFG.bat.lead);H0=r0.map((q,i)=>mix(q,r1[i],u));D0=[mix(.12,-.97,u),mix(1,.2,u),mix(.1,-.25+Math.sin(u*3.14)*.8,u)]}else if(s<.42){const u=e(cl((s-CFG.bat.lead)/.2));H0=r1.map((q,i)=>mix(q,r2[i],u));D0=[mix(-.97,.72,u),mix(.2,.62,u),mix(-.25,.55,u)-Math.sin(u*3.14)*1.1]}else{const u=e(cl((s-.42)/.3));H0=r2.map((q,i)=>mix(q,r0[i],u));D0=[mix(.72,.12,u),mix(.62,1,u),mix(.55,.1,u)]}
    const b=Math.sin(X.time()*3)*.012;tv.set(H0[0]*h1,H0[1]+b,H0[2]).applyMatrix4(cam.matrixWorld);club.position.copy(tv);dir.set(D0[0]*h1,D0[1],D0[2]).normalize().applyQuaternion(cam.quaternion);club.quaternion.setFromUnitVectors(up0,dir);club.scale.set(.76*h1,.76,.76)}
  /* 第一人稱守備：球、跑者、自己的手套和傳球的手 */
  if(v==='top'&&isU()){vis('comp',0);if(!pit())umpScene()}
  else if(v==='top'){const bu=phase==='home'?homeU():W.t/W.T;if(pit()&&pitStill())pitBall();else if(phase==='field')topField();else if(phase==='cov')covDraw();else if(phase==='line')lineDraw();else{const pop=phase==='pop';ringG.visible=!W.has&&!W.end;ringG.position.set(W.bx,.05,-W.by);ringG.scale.setScalar((pop?byD(CFG.cat.popR)*(pit()?1.35:1):1.4)+cl(1-bu)*1.2);
      if(pop){const u=cl(bu);setBall(...popBall(u),1.7,popBall(Math.max(0,u-.03)))}
      else{if(!W.has&&bu<1.5)setBall(...homeNow(W.t),1.6,W.ob&&W.t>1.25&&W.t<W.t0?0:homeNow(Math.max(0,W.t-.07)));if(W.ob){mateDraw(W.sx,W.sy,1.25,W.t0,W.sac);batterGo(1,4.4)}const r=homeRun(),k=teams[1].R[0];const sl=cl((3.5-runD())/1.1);put(k,r[0],r[1],.05,-.05,W.end||sl>.6?0:1);k.G.rotation.order='YXZ';k.G.rotation.x=-1.1*sl}}
    hands();guide()}
  else vis('comp',0);
  X.fire.draw(ball,play&&ragR()>=X.fire.HOT&&thrown());
  if(teams&&!pit())for(const t of teams)if(t.R[0].G.rotation.x&&v!=='top'&&v!=='stl'&&v!=='throw'){t.R[0].G.rotation.x=0;t.R[0].G.scale.setScalar(1.3)}
  if(v!=='top'&&teams)teams[1].R[0].G.scale.setScalar(1.3);
  // 第一人稱跑動時會穿過別人，貼到鏡頭的人先不畫，免得整個畫面被擋住
  if(v==='top'&&play)for(const q of[...arm,hitter,mask,ump,mate,...teams.flatMap(t=>[...t.F,...t.R])])if(q.G.visible&&hyp(q.G.position.x-cp.x,q.G.position.z-cp.z)<.95)q.G.visible=false;
  /* 字幕 */
  $('lhit').style.opacity=flash;const so=play&&sayT>0&&(v==='plate'||v==='mob'||pit()&&pitStill());vis('lsay',so);$('ltip').style.visibility=so&&(tall?bat():sayW&&h<560)?'hidden':'';/* 直向時投手講話和提示同一個位置，先看對白 */if(so){const e=$('lsay');txt(e,sayS);if(v==='mob'){const q=mobQ[sayW?1:0];tv.set(q.x,3.3,-q.y)}else if(sayW)tv.set((pit()?-1.15:-1.1)*sB(),pit()?3.1:2.5,-.95);else tv.set(0,pit()?2.9:4.2,pit()?.5:-18.4);tv.project(cam);e.style.transform=`translate(${cl((tv.x*.5+.5)*w-e.offsetWidth/2,8,w-e.offsetWidth-8)|0}px,${cl((.5-tv.y*.5)*h-e.offsetHeight,v==='mob'?240:tall&&!$('lbt').hidden?144:118,h)|0}px)`}
  ren.render(S3,cam)}
const PK=V(-.004,.02,.03),qa=new T.Quaternion(),qb=new T.Quaternion(),Eu=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ')),GP={m0:[V(-.165,-.36,-.52),Eu(-.75,.45,-.5)],m1:[V(-.02,-.17,-.6),Eu(-.62,.1,-.06)],mT:[V(0,-.1,-.8),Eu(-.9,0,0)],h0:[V(.27,-.42,-.5),Eu(-.9,-.3,.35)],hT:[V(.12,-.02,-.62),Eu(-1.2,.1,.1)]};let reach=0;
// 手套：球快到就伸出去，接到後球在手套裡，觸殺時往前伸；傳球時右手甩出去
function hands(){let near=0;const L=pit()?sP():X.mo.hand||1;if(phase==='pop')near=hyp(W.x-W.bx,W.y-W.by)<2.4&&W.t>W.T-.5;else if(phase==='home')near=!W.has&&W.t>W.T-.35&&W.t<W.T*1.35&&hyp(W.x-W.bx,W.y-W.by)<2.4;else near=!W.has&&hyp(W.x-W.ball[0],W.y-W.ball[1])<2.6&&W.ball[2]<2.6;
  reach+=((near?1:W.has&&!W.th?.3:0)-reach)*.22;const wd=cl(cam.aspect/.5,.85,1.6),tg=W.lu>0||W.out?1:0,sw=W.th?Math.sin(cl((W.t-W.th)/.4)*Math.PI):0,bob=Math.sin((W.ph||0)*2.6)*.012;
  mitt.visible=hand.visible=true;mitt.scale.setScalar(1);tv.lerpVectors((mitt.userData.g0||GP.m0)[0],GP.m1[0],reach);tv.x*=1+(wd-1)*(1-reach);tv.y+=bob-sw*.1;qa.slerpQuaternions((mitt.userData.g0||GP.m0)[1],GP.m1[1],reach);if(tg){tv.lerp(GP.mT[0],.8);qa.slerp(GP.mT[1],.8)}
  const kf=Math.tan(cam.fov*Math.PI/360)/Math.tan((cam.aspect<.8?68:54)*Math.PI/360);tv.x*=kf*L;tv.y*=kf;qa.y*=L;qa.z*=L;mitt.scale.set(kf*L,kf,kf);hand.scale.set(kf*L,kf,kf);
  mitt.position.copy(tv).applyMatrix4(cam.matrixWorld);mitt.quaternion.copy(cam.quaternion).multiply(qa);
  tv.copy(GP.h0[0]);tv.x*=wd;tv.y-=bob;tv.lerp(GP.hT[0],sw);if(pit()&&phase==='wind'){const u=cl(ph/.5);tv.y+=.3*u;tv.x+=.05*u}tv.x*=kf*L;tv.y*=kf;qb.slerpQuaternions(GP.h0[1],GP.hT[1],sw);qb.y*=L;qb.z*=L;hand.position.copy(tv).applyMatrix4(cam.matrixWorld);hand.quaternion.copy(cam.quaternion).multiply(qb);
  if(W.has&&!W.th){ball.visible=true;trl.visible=shd.visible=false;ball.position.set(PK.x*L,PK.y,PK.z).multiplyScalar(kf).applyQuaternion(mitt.quaternion).add(mitt.position);ball.scale.setScalar(kf)}}
// 落點箭頭，和外野守備同一個
function guide(){const g=pit()&&(pitStill()||phase==='line')?null:W.tg&&!W.has?W.tg:W.has||W.end||W.th||W.hold?null:phase==='field'?(W.force?[W.ax,W.ay]:W.ball):[W.bx,W.by];vis('comp',!!g);if(!g)return;const x=g[0]-W.x,y=g[1]-W.y,d=hyp(x,y),on=d<(phase==='pop'?byD(CFG.cat.popR)*(pit()?1:.75):1),e=$('comp');if(on&&W.t<(W.ob?W.t0:W.force?1.35:0))return vis('comp',0);if(W.tgT&&on)return void(e.firstElementChild.style.display='none',txt(e.lastElementChild,W.tgT));e.firstElementChild.style.display=on?'none':'';e.firstElementChild.style.transform=`rotate(${wrap(Math.atan2(x,y)-(W.yaw||0))}rad)`;txt(e.lastElementChild,on?'站好等球':d<9.5?d.toFixed(d<3?1:0)+' 公尺':Math.round(d)+' 公尺')}
// 隊友處理打出去的球：跑過去、接球（撿球）、轉身傳出去。tp 是接到的時間、tt 是出手的時間
function mateDraw(x,y,tp,tt,air){flip(mate,1);const q=mate,t=W.t,I=W.mi??=[0,1,2,3,6,7,8].filter(i=>!gone(i)&&(!W.ob||i>5)).reduce((a,b)=>D2(FP[b],[x,y])<D2(FP[a],[x,y])?b:a),u=cl(t/(tp-.1)),go=u<1;teams[1].F[I<4?I:I-2].G.visible=false;q.x=mix(FP[I][0],x,u);q.y=mix(FP[I][1],y,u);q.pose=go?'run':t<tp+.2?(air?'up':'help'):t<tt?'wind':t<tt+.5?'pitch':'idle';q.mood=t>tp&&t<tt+.5?'shout':'normal';q.face=go?Math.atan2(x-FP[I][0],-(y-FP[I][1])):Math.atan2(-q.x,q.y);pose(q,.3)}
// 打者揮完棒往一壘跑
function batterGo(k,t1){const t=W.t;if(t<.4){const q=hitter,L=sB(),s=cl(t/.12+.5);q.G.scale.setScalar(1);flip(q,L);q.x=-1.1*L;q.y=.95;q.pose='bat';q.mood='normal';q.face=swF(s)*L;stick.visible=true;stick.rotation.x=2.9;pose(q,.3);return}const x=Math.min(.999,(t-.4)/(t1-.4)),[a,c]=rpos(x),[d,e]=rpos(Math.min(.9999,x+.02));put(teams[1].R[k],a,c,d,e,x<.99?1:0)}
function topField(){const b=W.ball,u=W.t/W.T;if(W.bak)return bakDraw();ringG.visible=!W.has;ringG.position.set(W.force?W.ax:b[0],.05,-(W.force?W.ay:b[1]));ringG.scale.setScalar(W.force?1.4+cl(1-u)*1.4:1.2);if(!W.has||W.th)setBall(b[0],b[1],b[2],1.6);
  if(!W.force&&!W.has&&W.t<.1)return;const R=teams[1].R;if(W.force)W.late=()=>mateDraw(W.sx,W.sy,1,1.35);let k=0;const go=(f,arr,wt)=>{const x=f+cl((W.t-wt)/(arr-wt)),[a,c]=rpos(Math.min(3.999,x)),[d,e]=rpos(Math.min(3.9999,x+.02));put(R[k++],a,c,d,e,x<f+1?1:0)};
  go(0,W.arr[1],.45);const B=W.b0??=[...S.bases];B.forEach((x,i)=>{if(!x)return;if(W.force)go(i+1,i===2?W.home:W.arr[1]-.3,.1);else if(W.arr[i+2]||!pit()&&i===1&&!B[2])go(i+1,W.arr[i+2]||4,.1);else{const[a,c]=rpos(i+1);put(R[k++],a,c+.8,0,0,0)}})
  teams[1].F.forEach((q,i)=>{if(i<4){const f=gone(i)?FP[NBR[i]]:FP[i],h=W.n===i+1&&W.th||i<3&&W.t>1?B4[Math.min(3,i+1)]:f;if(i<3&&!(gone(i)&&h===f))put(q,mix(f[0],h[0],cl(W.t-.6)),mix(f[1],h[1],cl(W.t-.6)),b[0],b[1],W.t>.6&&W.t<1.6?1:0)}});W.late?.()}
// 打出去的球現在在哪：先照軌跡飛，守備員接到後拿在手上，再傳出去
function hitBall(tr){if(H.u)return H.u.ball;const t=H.t,Q=H.b.P,i=Math.min(Q.length-1,t/DT|0);if(tr)H.pv=null;if(H.foul||!H.R||H.R.k==='hr'||H.R.rope){if(tr)H.pv=Q[Math.max(0,i-6)];return Q[i]}const R=H.R;if(i<R.j){if(tr&&i<Q.length-1)H.pv=Q[Math.max(0,i-6)];return Q[i]}
  const p=H.pos[R.f];if(!H.th)return[p[0]+(R.rob?.45:0),p[1],1.5+(R.rob?robUp()+.4:0)];const g=(a,b,t0)=>{const d=D2(a,b),V9=rl('rnd')?46:33,u=cl((t-t0)/(d/V9)),f=u=>[mix(a[0],b[0],u),mix(a[1],b[1],u),1.6+Math.min(6,d*.06)*4*u*(1-u)];if(tr&&u<1)H.pv=f(Math.max(0,u-.08));return[f(u),u,t0+d/V9]};
  const a=g(p,R.tp||B4[R.to],H.th);if(R.k==='dp'&&a[1]>=1)return g(B4[2],B4[1],a[2]+.3)[0];return a[0]}

/* ==================== 記分板與結算 ==================== */
// 這個打席算不算 [打數, 安打]：保送、觸身球、高飛犧牲打、暴投再見、跑者出局換場都不算打數
const atBat=a=>{const h=a.end==='hit'||a.end==='hr'?1:0;return[h||['k','ground','dp'].includes(a.end)||a.end==='fly'&&!a.sac?1:0,h]};
const avg=t=>t[3]?t[4]>=t[3]?'1.000':(t[4]/t[3]).toFixed(3).slice(1):'.---';
let hs='';function hud(){if(!S)return;const d=(n,m,c)=>Array.from({length:m},(_,i)=>`<i class="${i<n?c:''}"></i>`).join(''),g=game(),B=S.sw?S.sw.b:S.bases,O=S.sw?S.sw.o:S.outs,
  s=[S.db?`全壘打 <b>${S.db[2]+(A?.end==='hr'?1:0)}</b> 支`:S.tn?`${S.tn[0]} <b>${S.us}</b>　${S.tn[1]} <b>${S.opp}</b>`:g?`我 <b>${S.us}</b>　敵 <b>${S.opp}</b>`:cg()?`第 <b>${S.n+1}</b> 球`:`第 ${Math.min(total(),S.n+1)} / ${total()} 球　<b>${S.pts}</b> 分`,g&&A?(!S.db?`<span>${S.inn}${S.tn?half():bat()?'下':'上'}</span>`:'')+(bat()||S.own||rl('dodge')&&pit()?`<span>壞 ${d(A.b,3,'b')}</span><span>好 ${d(A.s,2,'s')}</span>`:'')+`<span>出局 ${S.db?`<b>${S.db[0]+(dbOut()?1:0)}</b> / ${S.db[1]}`:S.bk!==undefined&&rl('outs')?`<b>${S.bk+S.outs}</b> / ${rl('outs')}`:d(O,2,'o')}</span>`:cg()?pit()?'自己的投手丘':'打擊練習場':PRAC[opt.side][S.key]?.n||'',
   rl('rnd')?X.rdia(0):'<path d="M29 7L49 27L29 47L9 27Z" fill="none" stroke="#17324a" stroke-width="3"/><rect x="24.5" y="42.5" width="9" height="9" fill="#17324a"/>'+[[49,27],[29,7],[9,27]].map(([x,y],i)=>B[i]?`<circle cx="${x}" cy="${y}" r="6" fill="${S.sw?S.sw.c:'#ff5a45'}" stroke="#17324a" stroke-width="2"/>`:'').join(''),
   S.db?`投手 <b>${S.arm.n}</b>`:bat()?`${S.arm?LR(sP(),'投'):'投手'} <b>${S.arm?.n}</b>`+(cg()?'':`　火氣 ${d(S.rage,3,'on')}`)+(g&&!rl('dodge')?`　手滑 ${d(S.slip||0,4,'on')}`:''):pit()&&g&&A?rl('dodge')?`${LR(sP(),'投')} <b>${S.me}</b>　對 <b>${A.who}</b>`:`${LR(sP(),'投')} <b>${S.me}</b>　手滑 ${d(S.slip||0,4,'on')}　${S.own?`火氣 ${d(S.own.r||0,3,'on')}`:`止滑粉 <b>${S.rosin}</b>`}${A.who===S.rvn?`　⚡ <b>${A.who}</b>`:''}`:g&&A?`${LR(sB(),'打')} <b>${A.who===S.rvn?'⚡ ':''}${A.who}</b>　${A.h.s}`:'',
   // 打擊時最上面一行：棒次、名字、左右打，賽季再加上這季的安打、全壘打、打點
   bat()&&g&&A?`<span>${A.no+' 棒'}</span><b>${A.who}</b><span>${LR(sB(),'打')}</span>`+(A.tot?`<u><i>打擊率 </i>${avg(A.tot)}<i>&ensp;${A.tot[0]} 安</i>&ensp;${A.tot[1]} 轟&ensp;${A.tot[2]} 打點</u>`:''):''];const k=s.join('|')+(phase==='card');if(k===hs)return;hs=k;$('lsc').innerHTML=s[0];$('lcn').innerHTML=s[1];$('lsb').querySelector('svg').innerHTML=s[2];$('lop').innerHTML=s[3];$('lbt').innerHTML=s[4];vis('lbt',!!s[4]);el.classList.toggle('who',!!s[4]);vis('lop',!!s[3]&&phase!=='card')}
function over(){const g=game(),win=g&&S.us>S.opp,n=Math.max(1,S.n),avg=S.pts/n,tot=Math.round(S.pts+(win?50:0)),G=CFG.grade[opt.side],gr=avg>=G[0]?'S':avg>=G[1]?'A':avg>=G[2]?'B':'C',b=store.get('best',{}),k=g?(bat()?'gb9':pit()?'gp1':'gc10'):'p_'+(bat()?'b_':pit()?'t_':'c_')+S.key,rec=!b[k]||tot>b[k].p,st=S.st,c=k=>st[k]||0;if(rec){b[k]={p:tot,g:gr};store.set('best',b)}if(g)X.record(bat()?'BAT':pit()?'P':'C',tot,gr);
  const bars=(t,v,m)=>`<div class="pt"><span>${t}</span><u><i style="width:${Math.round(cl(v/n/m)*100)}%"></i></u><em>${Math.round(v/n)} / ${m}</em></div>`,lab=bat()?[['選球',30],['擊球',30],['結果',40]]:[['接球',40],['傳球',40],['反應',20]];
  const s=bat()?`安打 ${c('h')}　全壘打 ${c('hr')}　保送 ${c('bb')}　三振 ${c('k')}　打點 ${c('rbi')}　盜壘 ${c('sb')}　揍裁判 ${c('uk')}　衝投手丘 ${c('rush')}　閃開手滑球 ${c('dg')}`:pit()?`強襲球 ${c('ln')}　滾地球出局 ${c('bu')}　補一壘 ${c('cov')}　牽制 ${c('pk')}　補本壘 ${c('bk')}　接飛球 ${c('pop')}　踢開隊友 ${c('kk')}　三振 ${c('sk')}　手滑 ${c('sl')}　揍裁判 ${c('uk')}　被驅逐 ${c('ej')}`:`阻殺 ${c('cs')}　牽制 ${c('pk')}　本壘觸殺 ${c('tag')}　本壘封殺 ${c('fh')}　雙殺 ${c('dp')}　短打出局 ${c('bu')}　接高飛 ${c('pop')}　擋球 ${c('blk')}`,key=S.key,low=S.low;
  M='menu';clear();toast('');$('sit').hidden=true;X.enter('over');$('over').innerHTML=`<h2>${g?(win?(S.walk?S.walk+'，':'贏球，'):S.us===S.opp?'平手，':'輸球，')+S.us+'：'+S.opp:PRAC[opt.side][key].n.replace('練習','')+'練習結束'}</h2><div class="panel box"><div class="score"><div><p>${bat()?'打擊':pit()?'投手':'捕手'}總分</p><strong>${tot}</strong><p>${win?'含贏球加分 50。':''}平均每${g?(bat()?'個打席':'個打者'):'次'} ${Math.round(avg)} 分。${rec?'新紀錄！':'最高 '+b[k].p}</p></div><div class="gr">${gr}</div></div>
  ${lab.map((l,i)=>bars(l[0],S.sum[i],l[1])).join('')}<p><b>${s}</b></p>${low.v<60?`<p>最可惜的是${low.n}（${low.v} 分）：${low.h.replace(/[！…]/g,'')}。</p>`:''}<button class="big" id="again">再來一次</button><button class="big alt" data-home>回主選單</button></div>`;
  $('again').onclick=()=>begin(key);show('over');cheer(win?1:.3);S=null;P=null}

/* ==================== 操作 ==================== */
const press=()=>{if(gs)return gs.press?.();if(phase==='hot')return hotHold();if(phase==='mob')return void(ph>.5&&mobEnd());if(phase==='card'||phase==='res')return skip();if(phase==='ump')return umpHit();if(phase==='run')return runMore();if(bat())return swingNow();if(pit())return pitA(); if(phase==='fly')blockNow();else if(phase==='steal')stealThrow();else if(phase==='home')tagNow()};
// 打擊練習場調打擊圈：從最小到最大分成 CFG.cage.n 段，記在 cage
const cgSize=(d=0)=>{if(!cg())return;const[a,b]=CFG.cage.r,m=CFG.cage.n-1,v=store.get('cage',m/2),z=cl(Math.round(Number.isFinite(v)?v:m/2)+d,0,m),i=$('lcg').querySelector('i'),q=$('lcg').querySelectorAll('button');if(d)store.set('cage',z);X.mo.ringR=mix(a,b,z/m);i.style.width=i.style.height=18+20*z/m+'px';q[0].classList.toggle('no',!z);q[1].classList.toggle('no',z===m)};
$('lcg').onpointerdown=e=>{e.preventDefault();const b=e.target.closest('button');if(b){X.snd();cgSize(+b.dataset.d)}};
$('lgo').onpointerdown=e=>{e.preventDefault();X.snd();press()};$('lgo').addEventListener('pointerdown',e=>{if(DGP())try{$('lgo').setPointerCapture(e.pointerId)}catch{}});for(const k of['pointerup','pointercancel'])$('lgo').addEventListener(k,()=>dgThrow());addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='KeyJ')dgThrow()});$('lta').onpointerdown=e=>{e.preventDefault();X.snd();taunt()};$('lst').onpointerdown=e=>{e.preventDefault();X.snd();stealGo()};for(const i of['lth','lpad'])$(i).onpointerdown=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;e.preventDefault();X.snd();(i==='lth'?stealThrow:padThrow)(+b.dataset.n)};$('lpt').onpointerdown=e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();X.snd();ownPick(b.dataset.k)};$('lch').onclick=e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.i)};
const aimV=()=>['wait','wind','fly'].includes(phase);const topV=()=>['pop','home','field','cov'].includes(phase);
// 觸控用相對拖曳，手指不會擋到準星；滑鼠直接指到哪瞄到哪，按下就揮棒
function ptr(t,e){if(gs)return gs.ptr?gs.ptr(t,e):true;const f=$('c').clientHeight;if(ownOn()){// 選位置：點一下移過去，按住可以慢慢拖
    const m=e.pointerType==='mouse',at=()=>{tv.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,.5).unproject(cam).sub(cam.position);const k=-cam.position.z/tv.z;return[cam.position.x+tv.x*k,cam.position.y+tv.y*k]};
    if(phase==='aim'){if(t==='move'&&m||t==='down'&&!m){const[x,z]=at();if(m||Math.abs(x)<.75&&z>0&&z<1.9)cur.x=x,cur.z=z}if(t==='down'&&!m)drag={id:e.pointerId,x:e.clientX,y:e.clientY};else if(t==='move'&&drag?.id===e.pointerId){const s=36.2*Math.tan(cam.fov*Math.PI/360)/f;cur.x-=(e.clientX-drag.x)*s;cur.z-=(e.clientY-drag.y)*s;drag.x=e.clientX;drag.y=e.clientY}ownClamp()}
    if(t==='down'&&m)press();if(t==='up')drag=null;return}if(DGP()){const o=A.d;if(e.pointerType==='mouse'){if(t==='down')dgHold();else if(t==='up')dgThrow();else if(lastV==='top'&&o){tv.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,.5).unproject(cam).sub(cam.position);const k=(-.95-cam.position.z)/tv.z;o.ax=cam.position.x+tv.x*k-HX();o.az=cam.position.y+tv.y*k}return false}
    if(t==='down'&&!drag){drag={id:e.pointerId,x:e.clientX,y:e.clientY};try{$('c').setPointerCapture(e.pointerId)}catch{}}else if(t==='move'&&drag?.id===e.pointerId){const k=2*17.1*Math.tan(cam.fov*Math.PI/360)/f*1.3;o.ax+=(e.clientX-drag.x)*k;o.az-=(e.clientY-drag.y)*k;drag.x=e.clientX;drag.y=e.clientY}else if(t==='up'&&drag?.id===e.pointerId)drag=null;return false}if(topV())return true;if(pit()&&t==='down'&&e.pointerType==='mouse'&&(['line','pk','ump','hot'].includes(phase))){press();return}
  const d=bat()?4.2:2.55,s=2*d*Math.tan(cam.fov*Math.PI/360)/f;
  if(t==='down'){if(phase==='mob'){press();return}if(phase==='card'||phase==='res'){skip();return}if(!bat())return;if(e.pointerType==='mouse'){if(bat())press();return}drag={id:e.pointerId,x:e.clientX,y:e.clientY};try{$('c').setPointerCapture(e.pointerId)}catch{}}
  else if(t==='move'){if(e.pointerType==='mouse'){if(M!=='play'||lastV!=='plate'||!bat())return;tv.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,.5).unproject(cam).sub(cam.position);const k=(cam.position.z-(bat()?0:.45))/-tv.z;cur.x=cam.position.x+tv.x*k;cur.z=cam.position.y+tv.y*k;return}
    if(drag?.id===e.pointerId){cur.x+=(e.clientX-drag.x)*s*1.3;cur.z-=(e.clientY-drag.y)*s*1.3;drag.x=e.clientX;drag.y=e.clientY}}
  else if(drag?.id===e.pointerId)drag=null}
return{CFG,hold,PRAC,atBat,split,cur,pci,batR,handB,handP,LR,step,draw,begin,ptr,press,taunt,stealGo,choose,sea,cast:{pail,mates:[mate,...bench.map(b=>b[0])],arm,hitter,mask,mitt,hand,club,crew,ball,over:[zone,ringG,shd,trl]},US,ARMS,HIT,UMPS,WO,ptN,REP,isF,throwTo:n=>phase==='steal'?stealThrow(n):padThrow(n),
  get brawl(){return!!brawl},ownBat,ownHit,resolve,
  // 沒有在打席裡也能開打，例如位置大風吹放水被抓到
  rumble(us,them,tn,cb,o){opt.side='bat';X.enter('play');$('sit').hidden=true;S={key:'g',...base(),tn,rl:o||0};A=P=H=W=null;M='play';phase='rum';crew();fight(us,them,r=>{S=null;M='menu';phase='';cb(r)})},
  round,set judge(f){JF=f},host,free,drop(){if(gs){const s=gs;free();s.drop?.()}},on(v){if(gs){gs.drop?.();gs=null}on=v;own.visible=v;if(v)crew();clear();hideAll();M='menu';S=null;P=null;brawl=null;timers=[];sayT=0;flash=0;setArm();if(v){DG.on(false);root.visible=true}},
  show(v){gs?.show(v);el.hidden=!v||!!gs;drag=null},
  // 生涯的打擊練習場。m 是主角的名字和左右手，離開後 career.js 會用 mods() 蓋回來
  cage(m){for(const k in X.mo)delete X.mo[k];Object.assign(X.mo,{cage:1,lv:1,plv:1,nohint:1,kmb:CFG.cage.km,...m});cgSize();begin('mix')},
  // 家門口的投手丘，m 還有 own：自己投球的本事（skill.js 的 mound()）
  mound(m){for(const k in X.mo)delete X.mo[k];Object.assign(X.mo,{cage:2,lv:1,plv:1,nohint:1,...m});begin('mix')},
  key(e){if(gs)return gs.key?.(e);if(cg()&&bat()&&/^(Minus|Equal|Numpad(Add|Subtract))$/.test(e.code)){e.preventDefault();return cgSize(/Minus|Sub/.test(e.code)?-1:1)}if(e.code==='Space'||e.code==='KeyJ'){e.preventDefault();press()}const n=+(/^Digit([1-6])$/.exec(e.code)||[])[1];if(n&&phase==='ask')choose(n-1);else if(n&&phase==='aim')ownPick(repN()[n-1]);else if(n&&n<4&&phase==='steal'){if(n===W.r||n===W.r+1)stealThrow(n)}else if(phase==='field'){if(n&&n<(pit()?5:4))padThrow(n);else if(n)padThrow(0)}if(e.code==='KeyT'||e.code==='KeyF')taunt();if(e.code==='KeyR')stealGo()},
  get s(){return{M,S,phase:gs?gs.phase||'':phase,ph,A,P,H,W,swing}},force(k){A.k=k}};
};
