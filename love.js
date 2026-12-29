/* 生涯的感情線：職棒才有的搞笑支線，可以完全不理它，不影響任何能力。pro.js 呼叫 makeLove(P)。
   文字裡的 {n} 是對方、{m} 是隨機隊友、{t} 是別隊隊名、{p} 是約會地點。選項是 [文字, 感情加減, 結果]。 */
window.makeLove=function(P){
const{K,X,CFG:C0,nm,mi,mates,ros,home}=P,{$,pick,cl,rnd,show,cheer,sfx,DG}=X,{V,add,ops,news}=K;
const CFG={per:3,prop:62,dates:5,bye:3,kneel:2,start:34};// 一季幾件事、感情多好會求婚、求婚前至少幾件事、放鴿子幾次分手、一季最多跪幾次、剛交往的感情

/* ==================== 對象、事件和台詞 ==================== */
const WHO={
 rep:{j:'記者',e:'🎤',N:['麥麥','小錄','阿訪'],q:'比賽結束，記者{n}把麥克風推到你面前：「你剛剛在想什麼？」',o:[['「在想你等一下有沒有空。」',12,'{n}的麥克風掉到地上，全國觀眾都聽到了。'],['「在想便當是排骨還是雞腿。」',8,'{n}笑到訪問重錄七次，最後說：「我知道一家便當很好吃。」'],['「謝謝，沒有。」',0,'隔天報紙標題：〈球星很冷〉。']]},
 chk:{j:'球場雞排攤老闆',e:'🍗',N:['阿酥','胡椒','小炸'],q:'球場門口賣雞排的{n}多給你一塊：「你今天三振的樣子很可憐。」',o:[['「不要切，要你的電話。」',12,'紙袋上寫了一串數字，還撒了胡椒粉。'],['「那我明天再三振一次。」',10,'{n}把攤子收了，說要親眼看你三振。'],['「謝謝，多少錢？」',0,'你付了錢，雞排有點鹹。']]},
 mas:{j:'對手隊的吉祥物',e:'🧸',N:['毛毛','阿布','圓圓'],q:'{t}的吉祥物整場都在對你比愛心，比賽打完還站在你們的遊覽車前面。',o:[['對牠比愛心',12,'牠拿下頭套，原來裡面是{n}，滿頭大汗：「裡面四十度，你快點決定。」'],['把牠的頭套拔下來',8,'裡面是{n}：「很沒禮貌耶。明天晚上有空嗎？」'],['上車睡覺',0,'牠追著遊覽車跑了兩個路口。']]}};
const PLACE=['夜市套圈圈','吃火鍋','看恐怖片','唱KTV','逛大賣場試吃','釣蝦','看夜景','泡溫泉'];
const EV={
 sign:['你和{n}去{p}，球迷圍過來要簽名，排了兩個小時。',[['叫{n}也一起簽',6,'{n}簽得比你好看，還有人問是哪一隊的。'],['帶{n}翻牆逃走',8,'你們兩個掛在牆上，上了晚間新聞。'],['先簽完再說',-6,'{n}自己吃完兩人份，湯也喝完了。']]],
 bday:['今天是{n}的生日，你完全忘記了。',[['送一顆全壘打球',4,'球上簽的是別人的名字。{n}收下了，表情很複雜。'],['「我在準備驚喜。」',-4,'{n}：「什麼驚喜？」你：「還在準備。」'],['帶全隊去唱生日快樂歌',9,'{m}唱到破音，鄰居報警，{n}笑到流眼淚。']]],
 phone:['{n}看到你的手機裡有一個聯絡人叫「寶貝」。',[['「那是我的球棒。」',7,'你把球棒拿出來介紹，{n}跟它握了手。'],['「那是總教練。」',-3,'{n}打過去，真的是總教練接的，他還說「怎麼了寶貝」。'],['把手機藏進手套',2,'手機在手套裡響了，鈴聲是你自己唱的隊歌。']]],
 folks:['{n}的爸媽要來看你比賽，他們是{t}的死忠球迷。',[['穿{t}的帽子去接他們',7,'總教練看到照片，罰你撿三天球。'],['說服他們換一隊',-4,'你們吵到隔壁桌也開始吵。'],['請他們吃雞排',6,'他們說你很乖，不過等一下還是會噓你。']]],
 photo:['你們在夜市撈金魚，被狗仔拍到了。',[['對鏡頭揮手',6,'照片登出來，大家只在討論你撈破十二張網子。'],['「我不認識這個人。」',-10,'{n}把整盆金魚倒在你頭上。'],['拿網子去撈狗仔',9,'你撈到一頂帽子，{n}在旁邊拍手。']]],
 film:['看電影才五分鐘你就睡著了，還在夢裡大喊「好球！」',[['「我在跟主角加油。」',5,'主角剛剛死掉了。'],['繼續睡',-5,'散場的時候，清潔阿姨幫你蓋了外套。'],['站起來跟全場道歉',7,'全場鼓掌，還有人找你簽名。']]],
 cook:['{n}煮了一桌菜，每一道都是黑的。',[['全部吃完',9,'你隔天打擊練習一直跑廁所，{n}很感動。'],['「這是木炭嗎？」',-6,'{n}：「這是蛋糕。」'],['偷偷塞給{m}',-2,'{m}說好吃，還問有沒有下一次。']]],
 rep1:['{n}要寫你的專訪，問你最大的缺點是什麼。',[['「太帥。」',3,'報導標題：〈球星說謊〉。'],['「愛打架。」',5,'{n}：「這個大家都知道，換一個。」'],['「出門忘記關瓦斯。」',9,'訪問暫停，你們一起衝回家。瓦斯有關。']],'rep'],
 rep2:['你上次漏接，{n}在新聞上重播了十六次。',[['「角度拍得不錯。」',8,'{n}請你吃宵夜，發票報公司的帳。'],['要求更正',-4,'隔天更正：是十七次。'],['買下隔天全部的報紙',5,'老闆以為你很紅，又加印一萬份。']],'rep'],
 chk1:['{n}的攤子大排長龍，叫你來幫忙。',[['幫忙炸雞排',6,'你炸焦了三十塊，客人說很有嚼勁。'],['幫忙收錢',-2,'你少收八百塊，{n}看著你，不說話。'],['站在旁邊簽名',8,'生意變三倍，{n}叫你每天都來。']],'chk'],
 chk2:['{n}研發新口味：棒球手套雞排。',[['一口氣吃完',9,'真的有手套的味道。{n}感動到又炸了一塊。'],['先給{m}試吃',-2,'{m}連骨頭都吃了，現在每天來排隊。'],['「可以加起司嗎？」',5,'變成店裡賣最好的一款，上面有你的臉。']],'chk'],
 mas1:['你在場邊跟穿著吉祥物裝的{n}對到眼。',[['比一個大愛心',6,'對手總教練扣了{n}的便當。'],['跟吉祥物打一架給大家看',9,'全場笑翻，不過{n}真的打得很認真。'],['假裝沒看到',-4,'{n}用彩帶槍射你。']],'mas'],
 mas2:['{n}熱到中暑，拜託你代班穿吉祥物裝。',[['穿',9,'你跳了九局沒人發現，還被三個小孩踢屁股。'],['叫{m}穿',-1,'{m}穿進去就卡住了，現在還在裡面。'],['把{n}放進冰桶',6,'{n}醒來說：「好舒服，可是運動飲料呢？」']],'mas']};
const WED={
 tv:['你在客廳練揮棒，把電視打破了。',[['「是地震。」',-3,'{n}：「只有震電視？」'],['「界外球！」',6,'{n}判你出局，今天睡陽台。'],['請裁判來看重播',7,'電視破了，沒有重播可以看。']]],
 anni:['今天是結婚紀念日，你以為是明天。',[['「我們不是每天都在慶祝嗎？」',6,'{n}：「很會講，去洗碗。」'],['買剩下的最後一束花',4,'那是告別式用的。'],['「明天再說。」',-8,'明天你睡在球場。']]],
 bank:['{n}要你把存款交出來管。',[['全部交出去',8,'你每天的零用錢變成一百塊。'],['藏在手套裡',-4,'守備的時候鈔票飛出來，全場都在撿。'],['「錢都拿去繳罰款了。」',2,'{n}翻出罰單，發現是真的。']]],
 dog:['{n}帶了一隻狗回家，名字叫「全壘打」。',[['每天去公園喊牠',8,'你一喊「全壘打！」，整個公園都站起來。'],['「可以改叫安打嗎？」',3,'狗搖頭了。'],['教牠撿球',6,'牠守備比{m}好，總教練在考慮。']]],
 mom:['{n}的媽媽搬來住一個月，每天檢討你的打擊。',[['拿筆記下來',8,'「手肘太高，碗沒洗。」你都記了。'],['請她去跟總教練說',5,'總教練隔天請假。'],['搬去球隊宿舍',-7,'她追到宿舍，還帶了湯。']]],
 snore:['{n}說你睡覺會喊「我沒有出局」，還會滑壘。',[['改戴捕手面罩睡',5,'{n}半夜醒來嚇到尖叫。'],['在床上畫本壘板',8,'這樣至少你會停在對的地方。'],['「我本來就沒有出局。」',-2,'{n}把枕頭丟過來，判你出局。']]]};
const HR=['{n}把雞排拋到天上，旁邊五個人沾到胡椒粉','{n}抱著一個不認識的阿伯大叫','{n}的看板拿反了，但是跳得最高','{n}太激動，把隔壁的假髮扯下來了'];
const SEE={hr:'{n}看到你的全壘打，叫到沒有聲音',ej:'{n}在看台上用看板把臉遮起來',bw:'{n}在看台上喊：「左邊！打左邊！」',k:'{n}跟旁邊的人說：「我不認識他。」',win:'{n}在門口等你，手上有兩塊雞排',lose:'{n}說：「沒關係，便當很好吃。」'};
const CL=['拳擊場剛好今晚免費練拳。','{m}約你去揍沙包，說輸的人請客。','拳擊教練說今晚教祕密招式，只教一次。','沙包今天換新的，大家都在排隊。','你明天要對上很會打架的球隊，手有點癢。'],SQ=['{n}說下一場要來看你比賽，問你要不要做看板。','{n}買了下一場第一排的票，還多買一個位子放雞排。','{n}帶全家人來看你下一場比賽，問你要穿什麼顏色。'];
const EX={rep:'前任{n}寫了一篇〈我早就知道〉，點閱率第一名',chk:'前任{n}的攤子推出新菜單：負心雞排',mas:'前任{n}穿著吉祥物裝，在場邊對你比倒讚'};

/* ==================== 狀態 ==================== */
// st：0 單身、1 交往、2 說好要結婚、3 結婚。w 對象、n 名字、f 臉、hp 感情、no 放鴿子次數、e 正在發生的事、pl 這一季在第幾場後有事
const L=()=>{const z=K.Z,l=z.love||={};if(l.st===undefined)Object.assign(l,{st:0,w:'',n:'',hp:0,no:0,nt:0,kn:0,d:0,e:null,ex:[],met:{},ids:[],pl:[],y:0,off:0,rage:0,see:0});return l};
const any=()=>mates().length?pick(mates()).n:'隊友',team=()=>{const a=K.Z.T.map((_,i)=>i).filter(i=>i!==mi());return pick(a)};
const fill=(s,x={})=>{const l=L(),e={...l.e?.x,...x};return s.replaceAll('{n}',e.n||l.n).replaceAll('{m}',e.m||'隊友').replaceAll('{t}',e.t??'對手').replaceAll('{p}',e.p||'吃火鍋')};
const ctx=()=>({m:any(),t:nm(team()),p:pick(PLACE)});
const put=(k,o={})=>{const l=L();l.e={k,...o,x:{...ctx(),...o.x}};K.save()};
const set=(d)=>{const l=L();l.hp=cl(l.hp+d,0,100)};

/* ==================== 什麼時候發生 ==================== */
function plan(){const z=K.Z,l=L();if(l.y===z.py)return;l.y=z.py;l.kn1=0;l.pl=[4,12,21].slice(0,CFG.per).map(b=>b+(Math.random()*5|0)).filter(g=>g>=z.g);l.todo=K.shuf([z.py<3||Math.random()<.6?'see':'ev',z.py<3||Math.random()<.6?'clash':'ev','ev'])}
// 球季中每次回到球隊時檢查
function tick(){const z=K.Z,l=L();plan();if(l.e||z.G||z.ph!=='reg'||!l.pl.length||z.g<l.pl[0])return;while(l.pl.length&&z.g>=l.pl[0])l.pl.shift();
  if(!l.st){if(l.off||l.e)return;const w=K.shuf(Object.keys(WHO)).sort((a,b)=>(l.met[a]||0)-(l.met[b]||0))[0];if((l.met[w]||0)>1&&Math.random()<.5)return;l.met[w]=(l.met[w]||0)+1;const f=K.randFace(),t=w==='mas'?team():undefined,N=WHO[w].N.filter(n=>!l.ex.some(x=>x.n===n)&&n!==z.me.n&&!z.ros.some(r=>r.includes(n)));l.c={w,n:pick(N.length?N:['小'+WHO[w].N[0]]),f,t};return put('meet',{x:{n:l.c.n,...(t!==undefined?{t:nm(t)}:{})}})}
  if(l.st===1&&l.hp>=CFG.prop&&l.d>=CFG.dates&&!(l.wait>z.py))return put('prop');
  const k=l.todo.shift()||'ev';if(k!=='ev')return put(k,k==='clash'?{h:pick(['s','d','m']),v:Math.random()*CL.length|0}:{v:Math.random()*SQ.length|0});const D=l.st===3&&Math.random()<.7?WED:EV,ok=Object.keys(D).filter(i=>!D[i][2]||D[i][2]===l.w);let A=ok.filter(i=>!l.ids.includes(i));if(!A.length){l.ids=l.ids.filter(i=>!ok.includes(i));A=ok}const i=pick(A);l.ids.push(i);put('ev',{i})}
const data=e=>e.k==='ev'?EV[e.i]||WED[e.i]:null;
// 放鴿子
function stood(){const l=L();l.no++;l.nt++;set(-10);if(l.no>=CFG.bye){if(l.st<3)put('bye');else{l.no=0;put('away')}return 1}}
function split(){const l=L();l.ex.push({w:l.w,n:l.n});Object.assign(l,{st:0,hp:0,no:0,d:0,due:0,rage:1,see:0,wait:0})}
/* 休賽季：約好的事佔一格，不去就是放鴿子 */
function offS(){const l=L();if(!l.st)return;l.due=1;l.pp=pick(PLACE);if(l.st===2)put('wed')}
function seasonS(){const l=L();if(l.due&&l.st){l.due=0;news('你休賽季忘了跟'+l.n+'約好的事');stood()}l.due=0}
const offB=()=>{const l=L();return l.st&&l.due?`<button data-lv="date">❤️ 跟${l.n}去${l.pp}<small>早就約好了，不去就是放鴿子${l.no?`，已經放了 ${l.no} 次`:''}</small></button>`:''};

/* ==================== 跟比賽連在一起 ==================== */
function gameOn(g){const l=L();if(l.see&&l.st){g.see=1;l.see=0}if(l.rage){g.rage=2;l.rage=0;g.lvr=1}}
function hr(g){const l=L();if(!g.see||!l.st)return;g.shr=1;const d=document.createElement('div');d.className='lvtv';d.innerHTML=`<b>看台直播</b><canvas width="240" height="264"></canvas><span></span>`;d.lastChild.textContent=fill(pick(HR));draw(d.children[1],'happy');document.body.append(d);setTimeout(()=>d.remove(),3200)}
// 打完一場，回傳成績單上的一句話
function after(g){const l=L(),t=g.t;document.querySelector('.lvtv')?.remove();if(g.lvr)return'💔 你一上場就到處瞪人，對面投手也跟著火大';if(!l.st)return'';if(t.ej&&(l.kn1||0)<CFG.kneel&&!l.e&&K.Z.ph==='reg'){l.kn1=(l.kn1||0)+1;put('kneel')}if(!g.see)return'';set(t.hr?6:g.us>g.th?4:1);l.d++;return'❤️ '+fill(SEE[g.shr||t.hr?'hr':t.ej?'ej':t.bw?'bw':t.k>1?'k':g.us>g.th?'win':'lose'])}

/* ==================== 事件的選項 ==================== */
const KN=[['跪算盤',6,'你跪出一個完整的九九乘法表。'],['跪遙控器，不能轉台',8,'你跪到一半轉到購物台，{n}買了三個鍋子。'],['「是裁判先動手的！」',-5,'{n}把重播放了四次。改跪兩個小時。']];
const PR=[['在本壘板求婚',14,'你滑壘跪下去，主審張開雙手：「Safe！」{n}說好！',1],['用大螢幕求婚',12,'螢幕上打成「請跟我們結婚」，全隊都站起來了。{n}笑著說好！',1],['「今天的雞排很好吃。」',-3,'{n}點點頭，把戒指型錄收起來。',0]];
const TEASE=[['用嘴巴接{n}丟過來的花生',4,'你漏接了十二顆，隊友說跟平常一樣。'],['背著{n}做五十下伏地挺身',6,'你做了三下，{n}下來幫你做完。'],['唱隊歌給{n}聽',5,'全隊一起唱，餐廳經理把麥克風的插頭拔了。']];
const crash=()=>{const z=K.Z,a=mates().filter(m=>m.a>=2||m.foe).sort((x,y)=>y.a-x.a);if(a.length)return{k:0,n:a.map(m=>m.n).slice(0,6)};const f=Object.keys(z.fe).find(n=>z.fe[n].foe);return f?{k:1,n:[f]}:{k:2,n:[]}};
const opt=()=>{const l=L(),e=l.e;return{meet:()=>WHO[l.c.w].o,ev:()=>data(e)[1],kneel:()=>KN,prop:()=>PR,see:()=>[['「看板做大一點！」',4,'{n}做了一塊跟房子一樣大的，後面三排的人都看不到。'],['「我會緊張，不要來。」',-2,'{n}還是會來，戴著墨鏡和假鬍子。']],clash:()=>[['去'+e.x.p,8,pick(['{n}玩得很開心，你的錢包很輕。','你們玩到很晚，隔天你站著睡著了。','{n}說你今天沒有打人，很棒。'])],['去練拳，放'+l.n+'鴿子',0,'{n}一個人在門口等了兩個小時。']],bye:()=>[['「再給我一次機會！」',0,'{n}搖搖頭，把合照剪成兩半，你的那一半比較小。'],['默默把東西收一收',0,'你只有一支球棒和一個便當盒。']],away:()=>[['帶全隊去道歉',0,'{m}在樓下唱歌，{n}怕被鄰居罵，只好回家了。'],['帶一卡車雞排去道歉',0,'{n}吃完才下樓，說：「下次要加辣。」']],wed:()=>e.s?[['掀桌，開打！',0,''],['敬他們一杯，拜託他們坐下',0,'他們喝完就哭了，抱著你說恭喜，還把紅包包得很厚。']]:TEASE,date:()=>[]}[e.k]()};
const title=()=>{const e=L().e;return{meet:'比賽之後',ev:'❤️ 感情線',kneel:'回家了',prop:'❤️ 很重要的一天',see:'❤️ 感情線',clash:'今晚撞期了',bye:'💔 不好的消息',away:'家裡沒有人',wed:e.s?'有人來鬧場！':'結婚典禮',date:'❤️ 約會'}[e.k]};
const ask=()=>{const l=L(),e=l.e,c=e.c;return{meet:()=>WHO[l.c.w].q,ev:()=>data(e)[0],kneel:()=>'你今天被趕出場，{n}在家裡等你，地上已經放好算盤了。',prop:()=>'你和{n}交往很久了。{n}今天穿得很漂亮，一直看你。',see:()=>SQ[e.v||0],clash:()=>'你答應{n}今天晚上去{p}，可是'+CL[e.v||0],bye:()=>l.no>=CFG.bye?`你放了{n} ${CFG.bye} 次鴿子。{n}說：「我們到這裡就好。」`:'{n}說：「你比較適合跟球棒在一起。」',away:()=>'你又放鴿子了。桌上有一張紙條：「我去姊姊家住幾天，狗糧在櫃子裡。」',wed:()=>!e.s?'你和{n}在本壘板旁邊結婚，總教練當證婚人，隊友開始鬧洞房了。':c.k===0?`平常被你揍的${c.n.slice(0,3).join('、')}站到桌子上：「我們反對！」`:c.k===1?`死對頭${c.n[0]}帶了一整桌人來：「我們反對！」`:'隔壁桌也在辦喜事，他們說最後一盤龍蝦是他們的！',date:()=>''}[e.k]()};
function choose(i){const l=L(),e=l.e;if(!e)return;const o=opt()[i];if(!o)return;const say=s=>{e.r=fill(s);e.m=o[1]<0?1:0;K.save();K.go('love')};
  if(e.k==='meet'){if(o[1]){const c=l.c;Object.assign(l,{st:1,w:c.w,n:c.n,f:c.f,t:c.t,hp:CFG.start+o[1],no:0,d:0,first:o[0]});news('你開始跟'+c.n+'交往，隊友都在旁邊起鬨');e.ok=1}return say(o[2])}
  if(e.k==='clash'&&i===1){if(!stood()){e.r=fill(o[2]);e.m=1;e.tr=e.h}else{l.tr=e.h}K.save();return K.go('love')}
  if(e.k==='wed'&&e.s&&i===0)return brawl(e.c);
  if(e.k==='wed'&&!e.s){set(o[1]);e.r=fill(o[2]);e.nx=1;K.save();return K.go('love')}
  if(e.k==='wed'){for(const n of e.c.n){const m=mates().find(m=>m.n===n);if(m){m.a=Math.max(0,m.a-2);if(m.a<3)m.foe=0}}wedded();return say(o[2])}
  if(e.k==='bye'){e.x.n=l.n;e.r=fill(o[2])+'下一場你一定會火氣特別大。';e.m=1;split();news('你被甩了，火氣很大');K.save();return K.go('love')}
  if(e.k==='away')set(20);if(e.k==='kneel')l.kn++;if(e.k==='see')l.see=1;if(e.k==='prop'){if(o[3]){l.st=2;news(l.n+'答應你的求婚，今年季後結婚！')}else l.wait=K.Z.py+1}
  set(o[1]);if(e.k!=='see')l.d++;if(l.hp<=0&&l.st<3){e.end=1}say(o[2])}
function wedded(){const l=L();l.st=3;l.no=0;l.due=0;l.hp=Math.max(l.hp,70);K.Z.tro.push({n:'結婚證書',y:K.Z.py});news('你和'+l.n+'結婚了！紅包都拿去賠桌子');K.nicks()}
function next(){const l=L(),e=l.e;if(!e)return K.go(home());if(e.nx){l.e={k:'wed',s:1,c:crash(),x:e.x};K.save();return K.go('love')}l.e=null;const tr=e.tr||l.tr&&e.k!=='clash'&&l.tr;l.tr='';if(e.end)put('bye');K.save();if(tr){K.hint=tr;return K.go('train')}K.go(home())}
// 婚禮上清空板凳
function brawl(c){const z=K.Z,l=L(),F=mates().filter(m=>!c.n.includes(m.n)).sort((a,b)=>b.f-a.f).slice(0,4).map(m=>m.n),D=[c.k===2?'隔壁桌的新人':'','隔壁桌的舅舅','隔壁桌的伴郎','喝醉的親戚','上菜的服務生','婚禮攝影師','主持人'].filter(Boolean),T=[...c.n,...D].slice(0,6);while(F.length<4)F.push('花童');K.side('dug');K.hero(0);X.enter('play');
  DG.guest({us:[z.me.n,l.n,...F],them:T,names:['新人桌','鬧場桌']},r=>{if(r.win){add(z.tot,'bw');l.wb=1}else if(!r.tie){add(z.tot,'bl');z.fx.eye=2}for(const n of c.n){const m=mates().find(m=>m.n===n);if(m){m.a=r.win?1:Math.max(1,m.a-1);if(m.a<3)m.foe=0}}
    l.e.r=fill(r.win?'鬧場的人都躺在紅地毯上。{n}一拳打倒三個，還對鏡頭比讚。你們結婚了！':r.tie?'兩邊都打累了，坐下來一起吃甜湯。你們結婚了！':'你躺在蛋糕裡面，{n}把你拉起來，說：「我願意。」你們結婚了！');wedded();K.mods();K.save();K.back();K.go('love');show('car');cheer(1)});show('')}

/* ==================== 畫面 ==================== */
const css=document.createElement('style');css.textContent=`#car .lvp{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center}#car .lvp canvas{width:92px;height:101px}#car .lvp.big2 canvas{width:128px;height:141px}#car .lvs{border:3px solid var(--ink);border-radius:12px;background:#fff;font-weight:900;font-size:15px;padding:6px 12px;min-height:44px}
.lvtv{position:fixed;z-index:30;left:50%;bottom:calc(120px + var(--sb,0px));transform:translateX(-50%);width:min(270px,70vw);background:#fffdf2;border:4px solid var(--ink);border-radius:16px;padding:6px 10px 8px;display:grid;justify-items:center;gap:2px;pointer-events:none;animation:lvtv .25s ease-out;font-weight:900;font-size:15px;line-height:1.35;text-align:center;color:var(--ink)}.lvtv b{background:var(--red);color:#fff;border-radius:8px;padding:0 10px;font-size:14px}.lvtv canvas{position:static;width:104px;height:114px}@keyframes lvtv{from{transform:translateX(-50%) scale(.6);opacity:0}}
@media(orientation:landscape) and (max-height:560px){.lvtv{left:auto;right:12px;top:70px;bottom:auto;transform:none;width:230px;animation:none}.lvtv canvas{width:78px;height:86px}}@media(prefers-reduced-motion:reduce){.lvtv{animation:none}}`;document.head.append(css);
// 對方的臉。吉祥物還沒拿下頭套時只畫頭套
function draw(c,mood='normal',mask=0){const l=L(),q=mask||!l.w?l.c||l:l,g=c.getContext('2d'),k=c.width/200,INK='#17324a';if(!q.f)return;
  if(mask&&q.w==='mas'){const C=K.club(K.Z.T[q.t].f).c;g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,200,220);g.lineWidth=6;g.strokeStyle=INK;const E=(x,y,a,b,f)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fillStyle=f;g.fill();g.stroke()};E(48,44,28,30,C);E(152,44,28,30,C);E(48,46,13,15,'#ffd9d0');E(152,46,13,15,'#ffd9d0');E(100,206,62,50,C);E(100,106,82,74,C);E(100,134,44,34,'#fff4dc');E(68,88,17,21,'#fff');E(132,88,17,21,'#fff');g.fillStyle=INK;for(const x of[71,129]){g.beginPath();g.arc(x,92,9,0,7);g.fill()}E(100,120,12,9,INK);g.beginPath();g.arc(100,130,20,.3,2.84);g.stroke();return g.setTransform(1,0,0,1,0,0)}
  const j={rep:'#58b9ec',chk:'#ff8a3d',mas:q.t!==undefined?K.club(K.Z.T[q.t].f).c:'#7b45e0'}[q.w];K.face(c,q.f,{mood,j,fx:{}});g.setTransform(k,0,0,k,0,0);g.font='52px sans-serif';g.textAlign='center';g.fillText(WHO[q.w].e,166,206);g.setTransform(1,0,0,1,0,0)}
const paint=()=>{for(const c of document.querySelectorAll('#car canvas[data-lvf]'))draw(c,c.dataset.lvf,c.dataset.mask==='1')},pic=(m,k=0)=>`<canvas width="256" height="282" data-lvf="${m}" data-mask="${k}" role="img" aria-label="對方的臉"></canvas>`;
V.love=()=>{const l=L(),e=l.e;if(!e)return V[K.view=home()]();const bad=/bye|away|kneel/.test(e.k)||e.end,mk=e.k==='meet'&&!e.r?1:0,q=e.r||fill(ask());
  return`<h2>${title()}</h2><div class="box"><div class="lvp big2">${pic(e.m||bad&&!e.r?'angry':e.r?'happy':'normal',mk||(e.k==='meet'&&!e.ok)?1:0)}<p class="q">${q}</p></div>${e.r?'':ops('lv',opt().map((o,i)=>[i,fill(o[0])]),-1,'o1')}</div>${e.r?`<button class="big" data-lvn>${e.nx?'咦，後面怎麼那麼吵？':e.tr?'去練拳':'繼續'}</button>`:e.k==='meet'?'<button class="link" data-lvq>我只想打棒球，不要再介紹了</button>':''}`};
// 球隊畫面「我」那一頁的感情欄
let sure=0;
const text=()=>{const l=L(),W=l.w&&WHO[l.w].j;if(!l.st)return`<h3>感情</h3><div class="nw"><span>${l.off?'專心打棒球，誰都不要來煩你':l.ex.length?'單身，把'+l.ex.at(-1).n+'的合照剪掉了':'單身，每天抱著球棒睡覺'}</span></div>${l.off?'<button class="lvs" data-lvo>好啦，可以介紹對象</button>':''}`;
  const s=l.hp>=75?'傳訊息給你都用愛心結尾':l.hp>=50?'會幫你把便當的雞腿留下來':l.hp>=25?'最近訊息只回「喔」':'已讀不回三天了';return`<h3>感情</h3><div class="lvp">${pic(l.hp>=50?'happy':l.hp>=25?'normal':'angry')}<div class="nw"><span><b>${l.n}</b>，${W}</span><span>${['','交往中','說好今年季後結婚','你們結婚了'][l.st]}，${s}</span>${l.no?`<span>你放過 ${l.no} 次鴿子，${CFG.bye} 次就${l.st<3?'分手':'沒人幫你留門'}</span>`:''}${l.see?'<span>下一場會來看你比賽</span>':''}</div></div>${l.st<3?`<button class="lvs" data-lvx>${sure?'再按一次就真的分手':'說要分手'}</button>`:''}`};
// 退休時，另一半上台爆料
function speech(){const l=L(),z=K.Z,o=[];if(l.st){const k=l.first&&!/棒球/.test(l.first)?l.first.replace(/[「」]/g,''):'';if(k)o.push(l.first[0]==='「'?`你們知道這位球星第一次跟我說什麼嗎？「${k}」`:`你們知道我們怎麼認識的嗎？這位球星「${k}」。`);if(l.kn)o.push(`只要被趕出場，回家就要跪，總共 ${l.kn} 次，算盤換了 ${Math.max(1,Math.ceil(l.kn/3))} 個。`);if(l.nt)o.push(`我被放過 ${l.nt} 次鴿子，每一次都說是總教練害的。`);if(l.wb)o.push('我們的婚紗照裡，有六個人躺在地上。');if(l.st===3)o.push('從明天開始在家洗碗，九局都要洗，沒有替補。');else o.push('你都退休了，到底什麼時候要求婚？');return`<h3>${l.n}上台爆料</h3><div class="lvp">${pic('happy')}<div class="nw">${o.slice(0,4).map(s=>`<span>${s}</span>`).join('')}</div></div>`}
  return l.ex.length?`<div class="nw">${l.ex.slice(-2).map(x=>`<span>💔 ${EX[x.w].replaceAll('{n}',x.n)}</span>`).join('')}</div>`:''}
function click(d,has){const l=L();if(!has('lvx'))sure=0;
  if(has('lv')){sfx('throw');if(d.lv==='date'){if(!l.due||K.Z.slot<1)return 1;l.due=0;K.Z.slot--;l.d++;set(9);put('date',{x:{p:l.pp}});l.e.r=fill(pick(['你和{n}去{p}，你贏了一個比你還大的娃娃，遊覽車放不下。','你和{n}去{p}，老闆認出你，問你什麼時候要退休。','你和{n}去{p}，{m}也剛好在，坐到你們中間。']));K.save();K.go('love')}else choose(+d.lv)}
  else if(has('lvn'))next();else if(has('lvq')){l.off=1;l.e=null;K.save();K.go(home())}else if(has('lvo')){l.off=0;K.save();K.render()}else if(has('lvx')){if(!sure){sure=1;K.render()}else{sure=0;news('你跟'+l.n+'分手了，火氣很大');split();K.save();K.render()}}else return;return 1}
return{CFG,WHO,EV,WED,L,tick,offS,seasonS,offB,gameOn,hr,after,text,speech,click,paint,put,plan,on:()=>!!K.Z?.love?.e}};
