/* 生涯的「花錢」：收買人心、請人幫忙、嘴砲補習班、亂花錢。由 pro.js 建立，都只在職棒。
   東西都有功能，但是不會讓球技變好，外觀在家裡買（house.js）。嗆聲台詞在 lines.js 的 CLASS 和 STYLE。
   存在存檔的 sp：nx 下一場自己打的比賽會用到的、gos 這一季狗仔爆的料、ap 律師哪一季上訴過、sg 簽名會哪一季開過、sig 招牌嗆聲、fo 算命師看到的下一場。
   請人幫忙照舊存在 help（算一季），上過的課存在 own。金額單位是萬元 */
window.makeSpend=function({K,X}){
const{cl,pick,rnd,sfx,cheer}=X,Z=()=>K.Z,P0=()=>K.P0,me=()=>Z().me.n,wan=n=>n+' 萬',sp=()=>Z().sp||={nx:{}},news=s=>K.news(s),T=window.TALK,mates=()=>K.mates0();
/* ==================== 可以調整的數值 ==================== */
const CFG={
  tea:{bust:.2,fine:30},          // 裁判喝青草茶：被抓包的機率、罰多少
  lax:{bust:.25,fine:80},         // 瀉藥便當：被抓到的機率（例行賽禁賽一場），季後賽改成罰多少
  ktv:{f:2,row:.5},               // KTV：每個隊友好感加多少、有人吵起來的機率
  law:.5,                         // 請律師後罰款打幾折
  seer:.2,                        // 算命師亂講的機率
  gos:{err:.16,rage:1},           // 狗仔：那一隊對上你時守備失誤的機率（平常 .04）、投手一開始的火氣
  ad:.12,                         // 電視牆廣告：明星賽多幾成的票
  steak:.07,                      // 全場吃雞排：對手投手的準度少多少
  sign:{n:3200,per:.04,none:.12}, // 簽名會：人氣滿分時大約來幾個人、每個人賺多少、沒人來的機率
  sig:.6                          // 有設招牌時，嗆聲用招牌的機率
};
// 代號、名字、價錢、說明、h 是算一季、1 是學會就永久
const SHOP=[
 ['收買人心',[['chick','請全隊吃鹹酥雞',8,'隊友都會記得你的好'],['ktv','包場唱 KTV',60,'全隊感情變很好，但是可能有人唱到吵起來'],['red','包紅包給最氣你的人',40,'他會考慮跟你和好'],['tea','送總教練茶葉',20,'教練喝了心情很好'],['gtea','請裁判喝青草茶',45,'下一場的誤判都偏向你，被抓包要罰錢'],['lax','請客隊吃瀉藥便當',70,'下一場打架對手少一個人，被抓到你先禁賽一場']]],
 ['請人幫忙',[['box','拳擊教練',150,'這季打完，季後多練一次拳','h'],['mass','推拿師傅',250,'身體恢復得快，晚一點變老','h'],['guard','保鑣',180,'你打架的時候，在旁邊幫你擋拳頭','h'],['law','律師',150,'罰款打對折，被驅逐可以上訴一次','h'],['seer','算命師',90,'比賽前先說會發生什麼事，偶爾亂講','h'],['agent','經紀人',0,'合約到期的那一季請，可以多喊一次、多用一個籌碼，老闆不會翻臉，簽了抽年薪的 5%','h'],['papz','狗仔',160,'爆一個宿敵的糗事，讓他們那隊氣到失誤','h']]],
 ['嘴砲補習班',[['mouth','初級班',300,'老師親自示範，什麼場合都能用','1'],['cGran','阿嬤碎念班',200,'對手會愣住，下一球投到正中間','1'],['cCold','冷笑話班',200,'對手冷到發抖，下一球變慢','1'],['cArt','文青班',250,'對手聽不懂，更容易生氣','1'],['cRap','饒舌班',350,'連嗆三句，火氣一次加很多','1'],['cUmp','裁判溝通班',350,'專門嗆裁判，比較不會被趕出場','1'],['cMas','大師班',900,'一場一次，嗆整個休息室，他們守備會手忙腳亂','1']]],
 ['亂花錢',[['cheer','整車啦啦隊',200,'整季每場都在看台前跳舞，客場也有一整面看台是你的人','h'],['ad','買下電視牆廣告',300,'整季客場的大螢幕都播你的臉，明星賽票也變多','h'],['steak','請全場吃雞排',120,'下一場全場幫你加油，連對面球迷也是，對手投手會緊張'],['sign','開簽名會',40,'看人氣來多少人，可能大賺也可能沒人來，一季一次']]]];
const IT=Object.fromEntries(SHOP.flatMap(x=>x[1]).map(x=>[x[0],x])),TAB=[['0','人心'],['1','幫手'],['2','嘴砲課'],['3','亂花錢'],['4','送禮物']],NEXT=['gtea','lax','steak'],CLS=SHOP[2][1].map(x=>x[0]),PRE=CLS.slice(0,-1);

/* ==================== 買了以後對方說的話。[誰, 長相, 表情, 說的話] ==================== */
const M=(h,a)=>['m',h,a],F=(h,a)=>['f',h,a];
const RE={
 chick:['隊友',M([5,6]),'happy',['「九層塔都給你，我只吃雞。」','「我的手套現在很好抓球，因為很油。」','「有沒有魷魚？沒有也沒關係，謝謝。」']],
 ktv:['KTV 櫃台',F([15]),'happy',['「你們可以開始吵架了，不是，唱歌了。」','「包廂的麥克風我用鐵鍊鎖好了。」','「有一位先生點了同一首歌八次。」']],
 tea:['總教練',M([4],[1]),'happy',['「這茶不錯。你剛剛說你叫什麼名字？」','「喝了這個，我決定不要罵你，今天。」']],
 gtea:['主審',M([0],[0]),'smirk',['「我什麼都沒有喝。再來一杯。」','「好苦。不過你今天看起來很會選球。」','「這杯很退火，我等一下看誰都很順眼。」']],
 lax:['便當店老闆',M([4],[1]),'smirk',['「你確定排骨要加這個？好，我沒看到。」','「我只負責送，廁所在哪裡他們自己找。」']],
 box:['拳擊教練',M([0],[3]),'angry',['「先去跑十圈，再來付錢。」','「你的拳頭像豆花。季後我們處理。」']],
 mass:['推拿師傅',M([4],[1]),'smirk',['「這裡會痛嗎？會痛就對了。」','「你這個肩膀，像放了三年的年糕。」']],
 guard:['保鑣',M([0],[0]),'normal',['「嗯。」','「我的工作就是站在你前面。請不要亂跑。」','「誰要打你，先打我。打我要先預約。」']],
 law:['律師',F([12],[9]),'smirk',['「你先不要說話，以後也不要說話。」','「根據規則第八十七條，你只是拳頭剛好在那裡。」']],
 agent:['經紀人',M([0],[0]),'smirk',['「你負責打球，我負責裝可憐。」','「等一下不管老闆說什麼，你都嘆氣。」']],
 seer:['算命師',F([17],[6]),'smirk',['「我早就知道你會來，你的錢也知道。」','「準的算我的，不準的算你沒聽清楚。」']],
 cheer:['啦啦隊隊長',F([16]),'happy',['「我們三十二個人，便當要三十二個喔。」','「請問你要喊名字，還是喊外號？」']],
 mouth:['嘴砲老師',M([11],[1]),'shout',['「第一課，先吸一口氣。第二課，不要道歉。」']],
 cGran:['阿嬤老師',F([17],[9]),'happy',['「坐好。先吃飽，再上課。」']],
 cCold:['冷笑話老師',M([7],[0]),'normal',['「歡迎來上課。為什麼要上課？因為下課了。」']],
 cArt:['文青老師',F([12],[9]),'smirk',['「不用抄筆記，讓句子自己離開你。」']],
 cRap:['饒舌老師',M([3],[7]),'shout',['「喲，學費收到，麥克風給你，先別尖叫。」']],
 cUmp:['退休主審',M([4],[1,9]),'normal',['「我當年就是被你這種人罵退休的。坐。」']],
 cMas:['嘴砲宗師',M([4],[1]),'smirk',['「你已經出師了。出去以後，不要說是我教的。」']],
 ad:['廣告公司',F([12]),'happy',['「你的鼻孔，放大以後有一層樓那麼高。」','「我們幫你修過圖了，修了三天。」']],
 steak:['雞排攤老闆',M([5],[1]),'shout',['「兩萬塊雞排？我要先打電話給我媽。」','「全部都要切嗎？不要跟我說要切。」']]};
// 狗仔爆的料。{n} 是對方，不分性別
const GOS=['{n}每天睡覺要抱一隻恐龍娃娃，名字叫小綠。','{n}的幸運內褲已經三年沒有洗。','{n}在便利商店練簽名，練了四十分鐘，沒有人來要。','{n}打電動輸給國小三年級，還要求再來一局。','{n}家裡的獎盃，有兩座是夜市套圈圈套到的。','{n}洗澡的時候會採訪自己。','{n}上禮拜在停車場找車找了兩小時，那天是坐公車來的。','{n}的健身照，背後的槓鈴是保麗龍做的。','{n}去吃到飽，只吃了三碗滷肉飯就說飽了。','{n}用自己的分身帳號，留言說自己好帥。'];
const QUIET=['今天什麼都不會發生，早點回家洗澡。','今天風平浪靜，最刺激的是便當有兩顆滷蛋。'],LIE=['有一頭牛會走進內野，你要讓路。','你會打一支全壘打，球落在上禮拜。','主審會忘記穿褲子。','對手會突然全部改打羽球。','天上會掉下一個電鍋，記得接。','你會遇到另一個你，不要跟他借錢。'];

/* ==================== 小圖，32x32 ==================== */
const W='#fffdf2',R='#ff5a45',Y='#ffd23e',B='#58b9ec',N='#17324a',G='#3fa85b',S='#ffcfa3',O='#d98a2b';
const p=(d,f='none',x='')=>`<path d="${d}" fill="${f}" ${x}/>`,c=(x,y,r,f='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,r=(x,y,w,h,q,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`;
const ART={
 chick:p('M7 13h18l-3 15H10z',W)+p('M9 20h14',R,`stroke="${R}" stroke-width="3"`)+c(11,11,4,O)+c(17,8,4.5,O)+c(22,12,3.5,O),
 ktv:p('M13 15l-8 11 3 3 11-8z',N)+c(20,11,7,B)+p('M15 7l9 9M20 4.5l6 6')+p('M27 20v7',`none`)+c(25.5,27,1.8,N),
 red:r(7,4,18,24,2,R)+p('M7 10c5 5 13 5 18 0')+c(16,15,3.5,Y),
 tea:r(8,9,16,19,3,G)+r(10,4,12,5,1.5,Y)+p('M12 18c4-5 8-3 8-1-1 5-6 5-8 1z',W),
 gtea:p('M8 9h16l-2 19H10z',W)+p('M9 15h14l-1.300 13H10.300z','#5f9a35')+p('M18 9l3-7')+p('M6 9h20'),
 lax:r(4,11,24,16,3,'#e0a36a')+r(7,14,9,10,1.5,W)+r(18,14,7,4,1,G)+c(21.5,22,2.2,Y)+p('M11 8c-2-2 2-3 0-5M17 8c-2-2 2-3 0-5M23 8c-2-2 2-3 0-5'),
 box:p('M9 22V12c0-6 5-8 10-7 5 0 7 4 6 9l-2 8z',R)+r(9,21,14,7,2,W)+p('M9 14c-4-1-5 4-1 6'),
 mass:c(9,9,4,S)+p('M4 27c0-9 4-13 12-11l10 2c3 1 3 4 0 4h-7v5z',B)+p('M19 5l3 4 5-3M21 9v6'),
 guard:c(16,15,11,S)+r(6,11,9,6,2.5,N)+r(17,11,9,6,2.500,N)+p('M14 13h4')+p('M12 22h8')+p('M6 9c3-6 17-6 20 0','none'),
 law:r(6,24,15,4,1.5,O)+p('M10 8l8-5 6 9-8 5z',O)+p('M19 13l9 8','none','stroke-width="4"'),
 agent:r(4,11,24,16,3,O)+p('M12 11V7h8v4M4 18h24')+r(13.5,15.5,5,5,1,Y),
 seer:c(16,13,10,'#b79bf5')+p('M8 24h16l3 5H5z',Y)+p('M16 7l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z',W),
 papz:r(3,10,26,17,3,'#8d99a6')+p('M11 10l2-4h6l2 4')+c(16,18.500,6,B)+c(16,18.500,2,N)+p('M25 3l-1 4M29 5l-3 3'),
 cheer:c(10,12,7,Y)+c(23,18,6,R)+p('M5 9l10 6M6 15l8-7M10 5v14')+p('M19 15l8 6M19 21l8-6M23 12v12')+p('M10 19l2 10M23 24l-3 5'),
 mouth:p('M4 13v7h5l13 7V6L9 13z',R)+p('M9 20l2 8h4l-2-6M25 12c3 2 3 7 0 9'),
 cGran:c(16,5.500,4,'#c9d3da')+c(16,17,11,S)+p('M5 15C5 5 27 5 27 15c-7-4-15-4-22 0z','#c9d3da')+c(11.500,18,3.500,W)+c(20.500,18,3.500,W)+p('M15 18h2M12 24c3 2 5 2 8 0'),
 cCold:p('M6 10l10-5 10 5v12l-10 6-10-6z','#bfeaff')+p('M6 10l10 6 10-6M16 16v12')+p('M9.500 15v3',W,`stroke="${W}"`),
 cArt:p('M6 12h16v9c0 5-3 7-8 7s-8-2-8-7z',W)+p('M22 14c6-1 6 8 0 8')+p('M11 8c-2-2 2-3 0-5M17 8c-2-2 2-3 0-5')+p('M11 19c1-3 5-2 3 1l-2 2z',O,'stroke-width="1.500"'),
 cRap:c(20,10,7,'#8d99a6')+p('M14 4.500l11 11M13 11l8 6','none','stroke-width="1.500"')+p('M14.500 13L4 26l3 3 13-11z',N)+p('M24 21c5 3 2 8-3 8','none',`stroke="${Y}" stroke-width="3"`),
 cUmp:r(6,4,20,24,8,N)+p('M9 12h14M9 18h14M16 7v18M11 23h10','none',`stroke="#c9d3da"`),
 cMas:p('M4 11l6 5 6-10 6 10 6-5-3 14H7z',Y)+r(7,24,18,4,1.500,R)+c(16,5,2,R),
 ad:r(3,4,26,17,2,N)+c(16,12.500,6,S)+p('M10 11c0-6 12-6 12 0z',B)+p('M14 15c1 1 3 1 4 0','none','stroke-width="1.500"')+p('M10 21v8M22 21v8'),
 steak:p('M5 9C9 2 15 6 19 3c6-2 10 4 8 10-1 5-3 6-5 9H9C7 18 2 14 5 9z',O)+p('M10 9l2 1M17 7l2 1M22 11l1 1M13 13l2 0','none','stroke-width="1.800"')+p('M6 16l20-1-3 14H10z',W)+p('M12 21h9',R,`stroke="${R}" stroke-width="3"`),
 sign:c(12,18,9,W)+p('M6.500 11.500c3 4 3 9 0 13M17.500 11.500c-3 4-3 9 0 13','none',`stroke="${R}" stroke-width="1.800"`)+p('M15 18L27 4l3 2.500L18 20l-4 1z',Y)};
const svg=(k,z=46)=>`<svg viewBox="0 0 32 32" width="${z}" height="${z}" stroke="${N}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ART[k]}</svg>`;
const css=document.createElement('style');css.textContent=`#car .spn{display:grid;grid-template-columns:46px 1fr auto;gap:10px;align-items:center;border-top:2px solid #dfeaf0;padding:9px 0;font-weight:700}#car .spn:first-of-type{border:0}#car .spn small{display:block;font-weight:500;font-size:13px;line-height:1.35}#car .spn em{font-style:normal;font-weight:900;font-size:14px;text-align:right}#car .spn>div{display:grid;gap:5px;justify-items:end}#car .spn button{min-height:44px;border:3px solid var(--ink);border-radius:12px;background:var(--sun);font-weight:900;font-size:15px;padding:0 10px}#car .spn button.w{background:#fff}#car .spn button:disabled{opacity:.4}
.spR{position:fixed;left:12px;right:12px;margin:auto;bottom:calc(112px + var(--sb));width:min(420px,calc(100% - 24px));z-index:6;display:grid;grid-template-columns:86px 1fr;gap:12px;align-items:center;background:var(--paper);color:var(--ink);border:3px solid var(--ink);border-radius:18px;box-shadow:0 5px 0 var(--ink);padding:10px 12px;font-weight:700;font-size:16px;line-height:1.4;text-align:left;animation:spR .25s}.spR b{display:block;font-size:14px;font-weight:900}.spR .i{position:relative;width:86px;height:86px}#car .spR canvas{width:78px;height:86px;border:3px solid var(--ink);border-radius:14px;background:#bfe6fb}.spR svg{position:absolute;right:-6px;bottom:-6px;background:#fff;border:2px solid var(--ink);border-radius:10px;padding:2px}.spR .o>svg{position:static;width:78px;height:78px;padding:8px}@keyframes spR{from{transform:translateY(30px);opacity:0}}@media(prefers-reduced-motion:reduce){.spR{animation:none}}`;document.head.append(css);

/* ==================== 買 ==================== */
let say=null,tab='0',out=0;// say 是要跳出來的反應：[誰, 長相, 表情, 說的話, 小圖]
const due=n=>Z().con?.cl==='fine'?0:Z().help?.law===Z().py?Math.ceil(n*CFG.law):n,// 請了律師，罰款打折；合約有「罰款球隊出」就不用付
 lose=n=>{n=due(n);Z().money=Math.max(0,Z().money-n);return n},on=k=>Z()?.help?.[k]===Z()?.py&&Z()?.stage==='pro',
 tell=(k,s,who,mood)=>{const q=RE[k]||['',null,'normal',['']];say=[who||q[0],who?null:q[1],mood||q[2],s||pick(q[3]),k]};
const pop=()=>{const z=Z(),t=P0().carT()||{};return cl(.06+z.tro.filter(x=>x.p).length*.035+Math.min(.3,(t.hr||0)*.004)+Math.min(.15,(t.bw||0)*.006)+z.nick.length*.012+(z.star?.in?.12:0)+(on('ad')?.1:0),0,1)};
// 狗仔挑的人：宿敵先，沒有宿敵就找別隊最氣你的人，再沒有就找別隊的主力
function victim(){const z=Z(),w=P0().mi(),rn=K.ST.rn,at=n=>z.ros.findIndex(L=>L.includes(n));if(rn&&at(rn)>=0&&at(rn)!==w)return rn;
 const L=Object.keys(z.fe||{}).filter(n=>z.fe[n].a>=2&&at(n)>=0&&at(n)!==w).sort((a,b)=>z.fe[b].a-z.fe[a].a);return L[0]||z.ros[pick(z.T.map((_,i)=>i).filter(i=>i!==w))][3]}
const need=k=>k==='cMas'?PRE.filter(x=>!Z().own[x]).length:0;// 大師班還差幾堂
const why=k=>{const z=Z();return NEXT.includes(k)&&sp().nx[k]?'下一場會用到':IT[k][4]==='h'&&z.help[k]===z.py?'這季有請':k==='agent'&&z.ph==='off'?'開季後再請':k==='agent'&&z.con.v&&z.con.left>1?'還沒到期':k==='sign'&&sp().sg===z.py?'這季開過了':''};
function buy(k){const z=Z(),t=IT[k],s=sp();if(!t||z.money<t[2]||why(k)||t[4]==='1'&&(z.own[k]||need(k)))return;const L=mates();let sc=t[2];
 if(k==='chick'){for(const m of L)K.buddy(m,1);news('你請全隊吃鹹酥雞，手套都油油的');K.add(z.tot,'tea',3);tell(k,'',pick(L).n,'happy')}
 else if(k==='red'){const m=L.slice().sort((a,b)=>b.a-a.a)[0];if(!m||m.a<1){tell(k,'沒有人在氣你，紅包先收起來。','你','normal');return 1}m.a=Math.max(0,m.a-4);if(m.a<3)m.foe=0;news(m.n+'收下紅包：「好啦，算了。」');tell(k,'「好啦，算了。裡面是新鈔嗎？」',m.n,'smirk')}
 else if(k==='tea'){K.trust(8);news(P0().coach()+'：「這茶不錯，你明天先發。」');tell(k,'',P0().coach(),'happy')}
 else if(k==='ktv'){for(const m of L)K.buddy(m,CFG.ktv.f);if(Math.random()<CFG.ktv.row){const[a,b]=K.shuf(L);a.a=Math.min(6,a.a+2);a.f=Math.max(0,a.f-2);const q=pick(['{a}說你切了他的歌，{b}說切得好，兩個人吵到隔壁包廂來勸架。','{a}跟{b}搶同一首歌，你拿走麥克風自己唱，{a}到現在還在氣你。','{a}唱了六首抒情歌，你按了卡歌。全隊謝謝你，只有{a}沒有。']).replaceAll('{a}',a.n).replaceAll('{b}',b.n);news(q);tell(k,q,a.n,'angry')}else{news('全隊一起唱到天亮，明天每個人都沒有聲音');tell(k)}}
 else if(NEXT.includes(k)){s.nx[k]=1;tell(k)}
 else if(k==='papz'){const n=victim(),q=pick(GOS.filter(x=>x!==s.gos?.q)).replaceAll('{n}',n);z.help[k]=z.py;s.gos={y:z.py,n,q};news('週刊頭條：'+q);tell(k,'「獨家！'+q+'」',n,'angry')}
 else if(k==='sign'){s.sg=z.py;const P=pop(),n=Math.random()<CFG.sign.none?0:Math.round(CFG.sign.n*P*rnd(.3,1.5)),g=Math.round(n*CFG.sign.per);z.money+=g;const q=n<30?(n?`只來了 ${n} 個人，其中一半是來問廁所的。`:'一個人都沒有來。你幫自己簽了一張。'):g>=sc?`來了 ${n} 個人，隊伍排到隔壁縣市。收入 ${wan(g)}，手到現在還在抖。`:`來了 ${n} 個人，收入 ${wan(g)}，連場地費都不夠。`;news('你開了簽名會。'+q);tell(k,q,'你',g>=sc?'happy':'sorry')}
 else if(t[4]==='h'){z.help[k]=z.py;tell(k)}
 else{z.own[k]=1;tell(k)}
 z.money-=sc;sfx('throw');if(t[4]||k==='steak')cheer(.5);return 1}

/* ==================== 比賽 ==================== */
// 嗆聲要用哪一堂課的台詞：有招牌就常用招牌，其他輪流。k 是 say、rep、hr、hit、out、k
let last='';const POOL={mouth:T.CLASS.mouth,cGran:T.CLASS.cGran,cCold:T.STYLE.tkCold,cArt:T.STYLE.tkArt,cRap:T.CLASS.cRap,cMas:T.CLASS.cMas};
function lines(k){const z=Z(),L=CLS.filter(i=>z?.own?.[i]&&POOL[i]?.[k]&&!(i==='cMas'&&(z.G?.mas||X.mo.masU)));X.mo.sty='';if(!L.length)return[];const q=L.length>1?L.filter(i=>i!==last):L,i=L.includes(z.sp?.sig)&&Math.random()<CFG.sig?z.sp.sig:pick(q);X.mo.sty=last=i;return POOL[i][k]}
function mods(M){const z=Z();if(CLS.some(k=>z.own?.[k]))M.say=lines;if(z.own?.cUmp)M.umpT=1;if(on('guard'))M.guard=1}
// 自己打的一場開始
function gameOn(g){const z=Z(),s=sp(),n=s.nx;
 if(n.gtea){if(Math.random()<CFG.tea.bust){const f=lose(CFG.tea.fine);P0().fined(f);const q='聯盟在裁判室聞到青草茶，罰你 '+wan(f)+'，主審也不敢喝了';news(q);g.news.push(q)}else{g.uf=1;g.tea=1;g.news.push('主審喝完青草茶，心情很好')}}
 if(n.lax){g.lax=1;g.news.push('對手有一個人一直跑廁所')}
 if(n.steak){g.chk=1;g.news.push('全場都在吃你請的雞排，兩邊球迷都幫你加油')}
 s.nx={};if(s.gos?.y===z.py&&z.ros[g.opp].includes(s.gos.n)){g.ger=CFG.gos.err;g.rage=Math.min(3,(g.rage||0)+CFG.gos.rage);g.news.push(s.gos.n+'還在氣週刊那件事')}
 const f=s.fo;if(on('seer')&&f?.k===fkey()){g.evs=[...f.evs];if(f.evs.length)g.fate={c:f.c,id:f.id}}}
// 便當被抓到：例行賽禁賽一場，季後賽改成罰錢。回傳 1 表示這一場不能打
function stop(){const z=Z(),s=sp();if(!s.nx.lax||z.G||Math.random()>=CFG.lax.bust)return 0;s.nx.lax=0;
 if(z.ph!=='reg'){const f=lose(CFG.lax.fine);P0().fined(f);news('聯盟查出便當是你訂的，季後賽不能少人，改罰 '+wan(f));return 0}
 const q='聯盟查出便當是你訂的，你被禁賽一場。';news(q);P0().banned(q);return 1}
// 被驅逐時律師上訴，一季一次
function appeal(g){const s=sp();if(!on('law')||g.star||g.pk||s.ap===Z().py)return 0;s.ap=Z().py;const q=pick(['律師衝進場：「根據第八十七條，他只是在伸懶腰。」','律師拿出一疊三公分厚的文件，主審看到第二頁就投降了','律師跟主審說：「我們法院見。」主審說他明天沒空']);g.news.push(q+'。上訴成功，你回來了');news(q+'。你的驅逐取消了');return 1}
// 算命師：先抽好下一場會發生的事，再決定要不要老實說
const fkey=()=>{const z=Z();return[z.py,z.g,z.po?.n||0,P0().opp()].join()};
function fate(){const z=Z(),s=sp(),k=fkey();if(s.fo?.k===k)return s.fo;const e=K.events().foresee(P0().aw(),P0().CFG.innings),nobody=t=>t.replace(/\{[mo]\}/g,'有人').replaceAll('{c}','教練'),half=x=>x.b?'你們打擊的時候':'你們守備的時候';
 const t=Math.random()<CFG.seer?`第 ${1+Math.floor(Math.random()*5)} 局，${pick(LIE)}`:!e.evs.length?pick(QUIET):e.c?`第 ${e.inn} 局，很多人站起來，有人要找你的麻煩。`:`第 ${e.inn} 局，${half(e)}，我看到：${nobody(e.q)}`;
 s.fo={k,evs:e.evs,c:e.c,id:e.id,t};K.save();return s.fo}
// 比賽前畫面上多的幾行。o 是對手
function pre(o){const z=Z(),s=sp(),L=[];if(on('seer'))L.push('🔮 算命師：「'+fate().t+'」');if(s.nx.gtea)L.push('🍵 青草茶已經放在裁判室門口。');if(s.nx.lax)L.push('🍱 便當送到客隊休息室了，希望沒人發現。');if(s.nx.steak)L.push('🍗 雞排攤老闆已經炸了三個小時。');if(s.gos?.y===z.py&&z.ros[o]?.includes(s.gos.n))L.push('📸 '+s.gos.n+'整隊都看到週刊了，氣到手在抖。');
 return L.length?`<div class="nw">${L.map(x=>`<span>${x}</span>`).join('')}</div>`:''}

/* ==================== 畫面 ==================== */
const row=x=>{const[k,n,c,d]=x,z=Z(),s=x[4],w=why(k),q=need(k),has=s==='1'&&z.own[k],hear=s==='1'&&!has&&k!=='cMas'?`<button class="w" data-sph="${k}">試聽</button>`:'';
 return`<div class="spn">${svg(k)}<span>${n}<small>${has?'':(c?wan(c):'先不用付錢')+'，'}${d}</small></span><div>${w?`<em>${w}</em>`:has?(POOL[k]?(sp().sig===k?`<button data-sps="">招牌</button>`:`<button class="w" data-sps="${k}">當招牌</button>`):'<em>學會了</em>'):q?`<em>還差 ${q} 堂</em>`:hear+`<button data-pbuy="${k}" ${z.money<c?'disabled':''}>${s==='h'?'請':s?'報名':'買'}</button>`}</div></div>`};
const NOTE=['青草茶和便當會用在下一場你自己打的比賽。','請一次算一季，下一季要再請。','學會就永久有效，比賽中會輪流出現，也可以挑一種當招牌。裁判溝通班遇到主審會自動用。',''];
const page=()=>{const z=Z(),t=+tab;return`<span class="mo">存款 ${wan(z.money)}</span>${K.seg('spt',TAB,tab)}`+(t<4?`<h3>${SHOP[t][0]}</h3>${NOTE[t]?`<p>${NOTE[t]}</p>`:''}<div>${SHOP[t][1].map(row).join('')}</div>${sp().gos?.y===z.py&&t===1?`<div class="nw"><span>📸 週刊頭條：${sp().gos.q}</span></div>`:''}`:K.SW.shopH()+'<h3>買外觀</h3><p>穿戴、球具、座位、車子和房子，都在家裡買。</p><button class="big alt" data-hzt="me">回家逛逛</button>')+'<p>花錢不會讓你的球技變好，球技要自己打出來。</p>'};
// 對方的反應：跳出來的小卡片，點一下或幾秒後消失
const faceOf={};
function react(){document.querySelector('.spR')?.remove();clearTimeout(out);if(!say)return;const[who,f,mood,s,k]=say;say=null;const e=document.createElement('div');e.className='spR';e.setAttribute('role','status');e.innerHTML=`<div class="i"><canvas width="200" height="220" aria-hidden="true"></canvas>${svg(k,30)}</div><div><b></b><span></span></div>`;
 e.querySelector('b').textContent=who;e.querySelector('span').textContent=s;const c=e.querySelector('canvas'),F=who==='你'?Z().me.face:faceOf[who]||=K.nice(...(f||['m',[0,5,6,8],[]]));
 K.face(c,F,{...(who==='你'?{...K.kit(),fx:K.fx()}:mates().some(m=>m.n===who)?K.kit():{cap:'',j:k==='guard'||k==='law'?'#39434f':'#fff'}),mood});
 e.onclick=()=>e.remove();document.getElementById('car').append(e);out=setTimeout(()=>e.remove(),4200)}
function click(d,has){const z=Z();if(z?.stage!=='pro')return;
 if(has('spt')){tab=d.spt;K.render()}else if(has('sps')){sp().sig=d.sps;K.mods();K.save();K.render()}
 else if(has('sph')){const q=k=>T.fresh(k==='cUmp'?T.CLASS.cUmp.say:POOL[k].say);tell(d.sph,'「'+q(d.sph)+'」');react()}
 else if(has('pbuy')){if(!buy(d.pbuy))return 1;K.mods();K.nicks();K.save();K.dress();K.render();react()}
 else return;return 1}
// 電視牆廣告：客場才有，把自己的臉交給 makeBoard 畫
const board=g=>on('ad')&&g?.aw&&!g.star&&!g.pk?{key:[me(),Z().me.no,JSON.stringify(Z().me.face),K.kit().cap].join(),n:me(),no:Z().me.no,c:K.kit().cap,draw:(c,mood)=>K.face(c,Z().me.face,{...K.kit(),fx:K.fx(),mood})}:null;
return{pop,price:k=>IT[k][2],CFG,SHOP,ART,page,click,mods,gameOn,stop,appeal,due,pre,fate,lines,board,buy,sp,on,sick:(n,i)=>!!Z().G?.lax&&i===5&&K.crewG(Z().G).includes(n)};
};

/* 客場看台上的電視牆，輪流播三張你的廣告。由 index.html 的 TOOLS.board 第一次用到才建立，season.js 的 dress() 開關 */
window.makeBoard=({T,S3,bake,at,tex,time})=>{
const A=9,RAD=84,Y=15,SEC=4,D=Math.PI/180,G=new T.Group(),INK='#17324a';// 從中外野往右幾度、離球場中心多遠、多高、一張播幾秒
G.position.set(RAD*Math.sin(A*D),Y,-45-RAD*Math.cos(A*D));G.rotation.y=-A*D;G.scale.setScalar(.42);S3.add(G);G.visible=false;
const box=(w,h,d,x,y,z)=>at(new T.BoxGeometry(w,h,d),x,y,z);bake([[box(33,18,1.5,0,0,-1),'#39434f'],[box(1.6,8,1.2,-10,-12,-1),'#39434f'],[box(1.6,8,1.2,10,-12,-1),'#39434f']],.3,G);
const mat=new T.MeshBasicMaterial(),scr=new T.Mesh(new T.PlaneGeometry(31,16),mat);scr.position.z=.15;G.add(scr);let P=[],key='';
scr.onBeforeRender=()=>{const m=P[Math.floor(time()/SEC)%P.length];if(m&&mat.map!==m){mat.map=m;mat.needsUpdate=true}};
function build(o){for(const m of P)m.dispose();mat.map=null;const face=(mood)=>{const c=document.createElement('canvas');c.width=400;c.height=440;o.draw(c,mood);return c};
 const say=(g,s,x,y,z,col='#fff')=>{g.font=`${z}px Huninn,"PingFang TC",sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=z/4;g.strokeStyle=INK;g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y)};
 const ray=(g,a,b)=>{g.fillStyle=a;g.fillRect(0,0,992,512);g.fillStyle=b;for(let i=0;i<12;i+=2){g.beginPath();g.moveTo(250,290);g.arc(250,290,1100,i*Math.PI/6,(i+1)*Math.PI/6);g.fill()}};
 P=[['#ffd23e','#ffe27a','happy',[['看什麼看',100],['看我啊',100,'#ffd23e']]],[o.c,'#ffffff33','smirk',[[o.no+' 號',110,'#ffd23e'],[o.n,92]]],['#ff8fc0','#ffb3d6','angry',[['客場也是',92],['我家',130,'#ffd23e']]]].map(([a,b,m,L])=>tex(992,512,g=>{ray(g,a,b);g.drawImage(face(m),40,42,430,473);L.forEach(([s,z,c],i)=>say(g,s,715,220+i*150,z,c))}));mat.map=P[0];mat.needsUpdate=true}
return{set(o){if(o&&o.key!==key){key=o.key;build(o)}G.visible=!!o},G}};
