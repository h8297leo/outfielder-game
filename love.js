/* 生涯的感情線：搞笑支線，可以完全不理它，不影響任何能力。高中就會遇到同年紀的同學，可以一路談到職棒；
   高中只有一起放學、分便當這種校園搞笑，大人的對象、約會和結婚都在職棒成年之後。pro.js 呼叫 makeLove(P)。
   文字裡的 {n} 是對方、{m} 是隨機隊友、{t} 是別隊隊名、{p} 是約會地點。選項是 [文字, 感情加減, 結果]。 */
window.makeLove=function(P){
const{K,X,CFG:C0,nm,mi,mates,ros}=P,HS=()=>K.Z.stage==='hs',home=()=>HS()?(K.Z.love?.e?'love':'hub'):P.home(),{$,pick,cl,rnd,show,cheer,sfx,DG}=X,{V,add,ops,news}=K;
const CFG={per:3,prop:62,dates:5,bye:3,kneel:2,start:34,wed:20,cr:{base:8,like:15,mid:6,bad:-9,n:3,ask:42,yes:56,no:-14,max:2,many:3,come:[1,.7,.45],miss:3,cap:30}};// 一季幾件事、感情多好會求婚、求婚前至少幾件事、放鴿子幾次分手、一季最多跪幾次、剛交往的感情、滿幾歲才會求婚。cr 是還沒交往：剛認識的好感加多少、選到對方喜歡／普通／不喜歡的回答加減多少、至少相處幾次而且好感多少才會出現告白、多少才會答應、被拒絕扣多少、被拒絕幾次就算了、最多同時認識幾個人、已經認識 0／1／2 個人時再遇到新的人的機會、沒被選到扣多少、跟別人交往後好感最多留多少

/* ==================== 對象、事件和台詞 ==================== */
const WHO={
 rep:{j:'記者',e:'🎤',N:['蘇麥麥','林小錄','方阿訪'],q:'比賽結束，記者{n}把麥克風推到你面前：「你剛剛在想什麼？」',o:[['「在想你等一下有沒有空。」',12,'{n}的麥克風掉到地上，全國觀眾都聽到了。'],['「在想便當是排骨還是雞腿。」',8,'{n}笑到訪問重錄七次，最後說：「我知道一家便當很好吃。」'],['「謝謝，沒有。」',0,'隔天報紙標題：〈球星很冷〉。']]},
 chk:{j:'球場雞排攤老闆',e:'🍗',N:['陳阿酥','古胡椒','鄭小炸'],q:'球場門口賣雞排的{n}多給你一塊：「你今天三振的樣子很可憐。」',o:[['「不要切，要你的電話。」',12,'紙袋上寫了一串數字，還撒了胡椒粉。'],['「那我明天再三振一次。」',10,'{n}把攤子收了，說要親眼看你三振。'],['「謝謝，多少錢？」',0,'你付了錢，雞排有點鹹。']]},
 mas:{j:'對手隊的吉祥物',e:'🧸',N:['江毛毛','康阿布','湯圓圓'],q:'{t}的吉祥物整場都在對你比愛心，比賽打完還站在你們的遊覽車前面。',o:[['對牠比愛心',12,'牠拿下頭套，原來裡面是{n}，滿頭大汗：「裡面四十度，你快點決定。」'],['把牠的頭套拔下來',8,'裡面是{n}：「很沒禮貌耶。明天晚上有空嗎？」'],['上車睡覺',0,'牠追著遊覽車跑了兩個路口。']]},
 // hs 是高中同學，只在高中遇到
 mgr:{hs:1,j:'球隊經理',e:'📋',N:['葉小葵','唐阿糖','白筆筆'],q:'球隊經理{n}把你每一次三振都記下來了，拿來給你看。',o:[['「你的字很漂亮。」',12,'{n}把三振那幾頁撕掉，剩下的送給你。只剩封面。'],['「可以幫我改成安打嗎？」',8,'{n}笑到鉛筆斷掉，說要請你喝豆漿。'],['「喔。」',0,'{n}又幫你多記了一次三振。']]},
 chr:{hs:1,j:'啦啦隊同學',e:'📣',N:['鍾鈴鈴','夏阿晴','余蹦蹦'],q:'啦啦隊的{n}忘記你的名字，整場都在喊你的背號。',o:[['「叫背號也可以。」',12,'從那天開始，連校長都叫你的背號。'],['教{n}喊一次對的',8,'你喊到破音，{n}說你可以來啦啦隊。'],['假裝沒聽到',0,'{n}喊得更大聲，還是背號。']]},
 riv:{hs:1,j:'他校的球員',e:'🧢',N:['李小鋒','趙阿衡','高風風'],q:'比賽打完，對面學校的{n}跑來找你換帽子。',o:[['換',12,'帽子太小，你戴上去以後一整天拿不下來。'],['「先猜拳，贏了才換。」',8,'你們猜了二十次都平手，只好一起去吃冰。'],['「我的帽子沒有洗。」',0,'{n}聞了一下，安靜地走了。']]},
 cls:{hs:1,j:'隔壁班同學',e:'📚',N:['洪小窗','沈阿靜','溫豆漿'],q:'你把隔壁班的窗戶打破了，{n}拿著球站在走廊等你。',o:[['「那是全壘打。」',12,'{n}：「那是我的座位。」你們一起掃玻璃，聊到打鐘。'],['「可以幫我保密嗎？」',8,'{n}說可以，條件是你要去福利社搶麵包。'],['跑',0,'{n}記住你的背號了。']]},
 // 學姐學長只在一、二年級遇到，學妹學弟只在二、三年級遇到，都差一屆
 sen:{hs:1,g:[1,2],j:['學姐','學長'],e:'🏏',N:['程阿楓','邱小岳','羅大頭'],q:'大你一屆的{j}{n}站在打擊練習場外面：「你揮棒好像在趕蚊子。」',o:[['「那你教我。」',12,'{n}一棒把網子打穿，然後你們一起補網子補到天黑。'],['「真的有蚊子。」',8,'{n}隔天送你一罐防蚊液，上面寫「加油」。'],['「謝謝指教。」',0,'{n}：「不客氣。」就走了。']]},
 jun:{hs:1,g:[2,3],j:['學妹','學弟'],e:'⭐',N:['黃小豆','毛阿咪','連圈圈'],q:'小你一屆的{j}{n}拿著你的簽名球跑過來：「這個字是不是寫錯了？」',o:[['「這叫藝術。」',12,'{n}笑到球掉了，你們追著球跑過整個操場。'],['重新簽一次',8,'你又寫錯了，{n}說這顆更有價值。'],['「那不是我簽的。」',0,'{n}把球拿去給{m}簽了。']]}};
const PLACE2=['吃冰','逛書店','看別的學校比賽','福利社搶麵包','河堤放風箏','餵學校的鴨子'];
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
// 高中的事件
const EVH={
 bento:['{n}今天帶了兩個便當，一個是你的。',[['用雞腿換滷蛋',8,'你們換來換去，最後換回原本的便當。'],['兩個都吃掉',-6,'下午上課，{n}的肚子叫得比鐘聲還大。'],['分{m}一口',3,'{m}一口吃掉半個便當，連筷子都咬斷了。']]],
 umb:['放學下大雨，你們只有一把傘。',[['傘給{n}，自己滑壘回家',9,'你滑了三個路口，褲子破了，不過每一壘都安全。'],['用手套擋雨',6,'手套接滿了水，你們兩個都濕了。'],['等雨停',3,'等到校門關了，被警衛伯伯念了半小時。']]],
 clean:['你和{n}被罰一起掃操場。',[['比賽誰掃得快',8,'你們把落葉全部掃到隔壁學校去了。'],['用球棒把落葉打走',6,'打中主任，再掃一個禮拜。'],['叫{m}來掃',-4,'{m}掃完操場又去掃廁所。{n}覺得你很過分。']]],
 spy:['你和{n}一起放學，總教練躲在樹後面跟蹤。',[['跟總教練揮手',7,'總教練假裝在看樹，看了二十分鐘。'],['跑給總教練追',9,'總教練追了三條街，隔天說那是體能訓練。'],['「我們不熟。」',-7,'{n}：「喔，不熟。」然後三天沒跟你講話。']]],
 card:['{n}生日，你的零用錢只剩十塊。',[['畫一張卡片',9,'{n}：「好可愛的馬鈴薯。」你畫的是{n}。'],['送一顆自己簽名的球',4,'{n}：「你還沒有紅耶。」'],['唱生日快樂歌',5,'操場的狗全部跟著唱。']]],
 race:['運動會，你和{n}抽到兩人三腳。',[['大聲喊口令',8,'你喊「一二」，腳走「二一」，你們用滾的滾到第一名。'],['最後用滑壘',7,'你們一起滑進終點，體育老師張開雙手：「Safe！」'],['跟{m}換組',-6,'{m}和{n}拿了第一名，你跟主任一組。']]],
 ghost:['園遊會，{n}的班上開鬼屋。',[['買票進去',6,'你嚇到出拳，鬼躺在地上，鬼是{m}。'],['幫忙扮鬼',9,'你戴著捕手面罩站著不動，沒有人敢走過去。'],['「我不怕鬼。」',2,'你說完以後，在門口站了四十分鐘。']]],
 note:['上課時，你傳給{n}的紙條被老師撿到，要在全班面前念。',[['「那是暗號。」',7,'老師念：「短打，盜壘，中午吃麵。」全班都在做筆記。'],['站起來自己念',8,'你念完，全班鼓掌，老師叫你下禮拜去演講比賽。'],['「那是{m}寫的。」',-3,'{m}莫名其妙被罰站。']]]};
const WED={
 tv:['你在客廳練揮棒，把電視打破了。',[['「是地震。」',-3,'{n}：「只有震電視？」'],['「界外球！」',6,'{n}判你出局，今天睡陽台。'],['請裁判來看重播',7,'電視破了，沒有重播可以看。']]],
 anni:['今天是結婚紀念日，你以為是明天。',[['「我們不是每天都在慶祝嗎？」',6,'{n}：「很會講，去洗碗。」'],['買剩下的最後一束花',4,'那是告別式用的。'],['「明天再說。」',-8,'明天你睡在球場。']]],
 bank:['{n}要你把存款交出來管。',[['全部交出去',8,'你每天的零用錢變成一百塊。'],['藏在手套裡',-4,'守備的時候鈔票飛出來，全場都在撿。'],['「錢都拿去繳罰款了。」',2,'{n}翻出罰單，發現是真的。']]],
 dog:['{n}帶了一隻狗回家，名字叫「全壘打」。',[['每天去公園喊牠',8,'你一喊「全壘打！」，整個公園都站起來。'],['「可以改叫安打嗎？」',3,'狗搖頭了。'],['教牠撿球',6,'牠守備比{m}好，總教練在考慮。']]],
 mom:['{n}的媽媽搬來住一個月，每天檢討你的打擊。',[['拿筆記下來',8,'「手肘太高，碗沒洗。」你都記了。'],['請她去跟總教練說',5,'總教練隔天請假。'],['搬去球隊宿舍',-7,'她追到宿舍，還帶了湯。']]],
 snore:['{n}說你睡覺會喊「我沒有出局」，還會滑壘。',[['改戴捕手面罩睡',5,'{n}半夜醒來嚇到尖叫。'],['在床上畫本壘板',8,'這樣至少你會停在對的地方。'],['「我本來就沒有出局。」',-2,'{n}把枕頭丟過來，判你出局。']]]};
// 還沒交往的相處：認識以後要先當朋友，好感夠了才有機會告白。選項是 [文字, 類型, 結果]，類型 f 搞笑、k 貼心、r 老實，每個人喜歡的不一樣
const LIKE={rep:['r','f'],chk:['f','r'],mas:['f','r'],mgr:['k','f'],chr:['f','k'],riv:['r','k'],cls:['k','f'],sen:['r','f'],jun:['k','r']};
const HINT={f:'{n}最喜歡會逗人笑的人',k:'{n}很在意別人有沒有細心',r:'{n}最討厭人家繞圈子講話'};
const CRH=[
 ['福利社最後一個紅豆麵包，你和{n}同時拿到。',['一人一半，把紅豆多的那半給{n}','k','{n}咬了一口，發現你那一半只剩麵包皮。'],['「猜拳，輸的人要學雞叫。」','f','你輸了。整個福利社都聽到。'],['「我很餓，可是你先拿的。」','r','店員說其實後面還有一箱。']],
 ['下雨天，{n}在走廊看雨，說社團可能要取消。',['跑去借一支傘','k','借到的是教練的傘，上面寫著「不准拿」。'],['在走廊示範滑壘','f','你滑到訓導主任的腳邊，安全上壘。'],['「我也不喜歡下雨，球會變重。」','r','你們認真討論了十分鐘的濕球。']],
 ['{n}問你，為什麼每次比賽完都那麼髒。',['「泥土說它喜歡我。」','f','{n}看著你的褲子：「它好像真的很喜歡你。」'],['「因為我每一球都會撲。」','r','{n}想了一下，下一場開始認真看你守備。'],['先把位子擦乾淨再坐下','k','你擦得很乾淨，用的是{m}的毛巾。']],
 ['考試前一天，{n}在圖書館，旁邊有一個空位。',['小聲問可不可以坐','k','你坐了三小時，一句話都沒說，臉憋到很紅。'],['「我來借體力的。」','f','管理員把你們兩個都請出去。'],['「我完全看不懂，可以教我嗎？」','r','{n}教到一半發現，你連課本都拿錯。']],
 ['校門口的流浪貓跟著{n}走，也跟著你走。',['蹲下來學貓叫','f','貓走了，來了三隻狗。'],['分便當裡的魚給牠','k','貓吃完就走。你下午肚子叫了四次。'],['「牠應該是喜歡你，不是我。」','r','{n}說，貓看人很準。']],
 ['{n}的腳踏車鏈條掉了，蹲在路邊。',['幫忙裝回去','k','裝好了，你的手黑了兩天。'],['「我可以背車，你背我。」','f','{n}笑到車又倒了一次。'],['「我不會修，我陪你走回去。」','r','你們走了四十分鐘，路上誰都沒有無聊。']]];
const CRP=[
 ['球場停車場，{n}的車發不動。',['幫忙推','k','你推了兩百公尺，才發現手煞車沒放。'],['對車子嗆聲','f','車子真的發動了，你們都不敢相信。'],['「我不懂車，我幫你叫拖吊。」','r','拖吊車來之前，你們聊了一個小時。']],
 ['半夜的便利商店，你在買消夜，{n}也在。',['幫{n}把熱的那碗先微波','k','微波爐只有一台，你自己吃冷的。'],['「教練問的話，這是你買的。」','f','{n}真的跟店員說是自己買的，還幫你打了統編。'],['「我今天打得很爛，所以來吃東西。」','r','{n}把自己的布丁推過來。']],
 ['{n}看了你的比賽，問你九局那一球為什麼要跑。',['「裁判的便當要涼了。」','f','{n}把這句話講給所有朋友聽。'],['「我判斷錯了。」','r','{n}說，很少有球員這樣講。'],['先問{n}有沒有等很久','k','{n}說沒有，手上的飲料已經沒有冰了。']],
 ['下大雨比賽取消，{n}被困在球場門口。',['把球衣外套借給{n}','k','外套口袋裡有一顆飯糰，已經三天了。'],['「我們去跑帆布滑水。」','f','你滑了三十公尺，工作人員給你九分。'],['「我也沒有傘，一起等吧。」','r','雨下了兩個小時，你們都說太快停了。']],
 ['你在超市看到{n}，推車裡只有泡麵。',['放一把青菜進去','k','{n}說這是第一次有人對推車表達關心。'],['跟{n}比誰的推車比較慘','f','你贏了，你的推車裡只有雞胸肉和胃藥。'],['「我也只會煮泡麵。」','r','你們交換了加蛋的時間點，差了十秒，吵起來。']],
 ['{n}說朋友都勸說，不要跟球員走太近。',['「他們說得有道理。」','r','{n}愣了一下，說你比想像中誠實。'],['「那我站遠一點。」','f','你站到對街，用喊的聊了二十分鐘。'],['「我不會讓你為難。」','k','你把帽子壓低，陪{n}走到車站才離開。']]];
const RX={g:['{n}笑了很久，走的時候還回頭看你。','{n}說下次換自己請你。','{n}把你的號碼設成常用。'],m:['{n}點點頭，說改天再聊。','{n}說還不錯，然後看了一下時間。'],b:['{n}笑得有一點勉強，說要先走了。','{n}安靜了一下，沒有接話。']};
const CONF=[['直接說：「我喜歡你。」','r'],['「你缺不缺一個很會撿球的人？」','f'],['先記下對方喜歡吃的東西，準備好再說','k']];
const YES='{n}沉默了三秒，你聽到自己的心跳比加油棒還大聲。然後{n}說：「好啊。」',NO=['{n}想了很久：「我們再當一陣子朋友，好不好？」','{n}說謝謝，然後說你人很好。你知道這句話的意思。'],BYE='{n}說：「你真的很好，可是我只把你當朋友。」你請自己吃了一塊雞排。';
// 明確拒絕：說了以後這個人就不會再出現。RJ 是剛認識、RJN 是當了一陣子朋友、RJT 是對方先告白
const NOPE='明確拒絕：',RJ=['{n}：「好喔。」然後很快樂地走了。這是你今天最乾脆的一球。','{n}說謝謝你講得這麼清楚，省下一張看板的錢。','{n}比了一個「出局」的手勢，自己先笑出來。'],RJM='牠點點頭，頭套歪了一邊，扶好以後轉身去對別人比愛心。',
 RJN=['{n}安靜了一下：「謝謝你直接告訴我。」你們握了手，像比賽打完那樣。','{n}點點頭：「了解，那塊雞排我自己吃。」','{n}說沒關係，然後把你的號碼改成「講話很清楚的人」。'],RJT=['{n}深呼吸：「好，我知道了。」走了三步又回頭：「你鞋帶掉了。」','{n}說還好有問，不然要一直猜。你們在路口各走各的。'];
const THEY=[['「我也是。」','y','你們兩個同時鬆了一口氣，然後一起撞到路牌。'],['「讓我想一下。」','','{n}說好，走的時候同手同腳。'],[NOPE+'「謝謝你，可是我只把你當朋友。」','x','']];
const HR=['{n}把雞排拋到天上，旁邊五個人沾到胡椒粉','{n}抱著一個不認識的阿伯大叫','{n}的看板拿反了，但是跳得最高','{n}太激動，把隔壁的假髮扯下來了'];
const SEE={hr:'{n}看到你的全壘打，叫到沒有聲音',ej:'{n}在看台上用看板把臉遮起來',bw:'{n}在看台上喊：「左邊！打左邊！」',k:'{n}跟旁邊的人說：「我不認識他。」',win:'{n}在門口等你，手上有兩塊雞排',lose:'{n}說：「沒關係，便當很好吃。」'};
const CL=['拳擊場剛好今晚免費練拳。','{m}約你去揍沙包，說輸的人請客。','拳擊教練說今晚教祕密招式，只教一次。','沙包今天換新的，大家都在排隊。','你明天要對上很會打架的球隊，手有點癢。'],SQ=['{n}說下一場要來看你比賽，問你要不要做看板。','{n}買了下一場第一排的票，還多買一個位子放雞排。','{n}帶全家人來看你下一場比賽，問你要穿什麼顏色。'];
const SQH=['{n}說下一場要來看你比賽，問你要不要做看板。','{n}要帶全班同學來看你下一場比賽，問你緊不緊張。'];
const EX={mgr:0,chr:0,riv:0,cls:0,sen:0,jun:0,rep:'前任{n}寫了一篇〈我早就知道〉，點閱率第一名',chk:'前任{n}的攤子推出新菜單：負心雞排',mas:'前任{n}穿著吉祥物裝，在場邊對你比倒讚'};

/* ==================== 狀態 ==================== */
// st：0 單身、1 交往、2 說好要結婚、3 結婚。w 對象、n 名字、f 臉、hp 感情、no 放鴿子次數、e 正在發生的事、pl 這一季在第幾場後有事
// 名字是男生的。其他名字是女生，學姐學長、學妹學弟和長相都照這個決定。新增名字時記得分
const BOY=new Set('方阿訪 古胡椒 康阿布 白筆筆 余蹦蹦 李小鋒 趙阿衡 溫豆漿 邱小岳 羅大頭 黃小豆'.split(' '));
// 每一種身分的髮型和配件（號碼是 career.js 的 FP.hair 和 ACC）。s 是 m 男生、f 女生；沒指定時學長學弟是男生，其他是女生
const LOOK={rep:[[12,13]],chk:[[15,17]],mas:[[16,9,14]],mgr:[[12,13],[9]],chr:[[16,15]],riv:[[15,12]],cls:[[13,14]],sen:[[14,13]],jun:[[17,16]]},look=(w,j,s)=>(s||(/學長|學弟/.test(j||'')?'m':'f'))==='m'?K.nice('m'):K.nice('f',...LOOK[w]);
// 舊存檔的對象沒有姓，補上去。用過的名字才換，訊息和故事裡只換「和某某」「跟某某」和開頭的
const FULL=Object.fromEntries(Object.values(WHO).flatMap(w=>[...w.N.map(n=>[n.slice(1),n]),['小'+w.N[0].slice(1),'徐小'+w.N[0].at(-1)]]));
function sur(z,l){const lv=z.sg?.lv,O=[l,l.c,...l.crs,l.pal,l.e?.x,lv,...l.ex],b=o=>NAMES.base(o?.n),U=[...new Set(O.map(b).filter(n=>FULL[n]))];if(!U.length)return;for(const o of O)if(FULL[b(o)])o.n=FULL[b(o)];
  const R=new RegExp(`(^|和|跟)(${U.join('|')})`,'g'),t=s=>typeof s==='string'?s.replace(R,(_,a,n)=>a+FULL[n]):s;if(z.news)z.news=z.news.map(t);for(const x of z.sg?.log||[])x[1]=t(x[1]);if(l.e?.r)l.e.r=t(l.e.r)}
const L=()=>{const z=K.Z,l=z.love||={};if(l.st===undefined)Object.assign(l,{st:0,w:'',n:'',hp:0,no:0,nt:0,kn:0,d:0,e:null,ex:[],met:{},ids:[],pl:[],y:0,off:0,rage:0,see:0});
  // 以前一次只認識一個人（cr），現在可以同時認識好幾個（crs）。rj 是拒絕過或不再聯絡的人
  if(!l.crs){l.crs=[];l.rj=[];if(l.cr){l.cr.n=FULL[l.cr.n]||l.cr.n;l.crs.push(l.cr)}delete l.cr}
  if(!l.sur){l.sur=1;sur(z,l)}
  // 舊存檔的對象是亂捏的臉，換成新的
  for(const q of[l,l.c,l.pal,...l.crs])if(q?.w&&q.f&&!q.f.g)q.f=look(q.w,q.j,q.sx);return l};
const any=()=>mates().length?pick(mates()).n:'隊友',team=()=>{const a=K.Z.T.map((_,i)=>i).filter(i=>i!==mi());return pick(a)};
const fill=(s,x={})=>{const l=L(),e={...l.e?.x,...x};return s.replaceAll('{n}',e.n||l.n).replaceAll('{j}',e.j||l.j||'').replaceAll('{m}',e.m||'隊友').replaceAll('{t}',e.t??'對手').replaceAll('{p}',e.p||'吃火鍋')};
const ctx=()=>({m:any(),t:HS()?'隔壁學校':nm(team()),p:pick(HS()?PLACE2:PLACE)});
const put=(k,o={})=>{const l=L();l.e={k,...o,x:{...ctx(),...o.x}};K.save()};
const set=(d)=>{const l=L();l.hp=cl(l.hp+d,0,100)};

/* ==================== 什麼時候發生 ==================== */
function plan(){const z=K.Z,l=L(),y=HS()?'h'+z.y:z.py;if(l.y===y)return;l.y=y;l.kn1=0;l.pl=(HS()?[2,6,11]:[4,12,21]).slice(0,CFG.per).map(b=>b+(Math.random()*(HS()?2:5)|0)).filter(g=>g>=z.g);l.todo=K.shuf([z.py<3||Math.random()<.6?'see':'ev',z.py<3||Math.random()<.6?'clash':'ev','ev'])}
// 球季中每次回到球隊時檢查
function tick(){const z=K.Z,l=L();plan();l.free=0;if(l.e||z.G||!HS()&&z.ph!=='reg'||!l.pl.length||z.g<l.pl[0])return;while(l.pl.length&&z.g>=l.pl[0])l.pl.shift();
  if(HS()&&z.y===3&&l.st&&l.w==='sen'&&!l.stay){l.stay=1;return put('stay')}if(l.pal&&z.py>1&&!l.st)return put('back',{x:{n:l.pal.n}});
  if(!l.st)return l.off?0:slot();
  if(!HS()&&l.st===1&&z.age>=CFG.wed&&l.hp>=CFG.prop&&l.d>=CFG.dates&&!(l.wait>z.py))return put('prop');
  const k=l.todo.shift()||'ev';if(k!=='ev')return put(k,k==='clash'?{h:pick(['s','d','m']),v:Math.random()*CL.length|0}:{v:Math.random()*(HS()?SQH:SQ).length|0});const D=HS()?EVH:l.st===3&&Math.random()<.7?WED:EV,ok=Object.keys(D).filter(i=>!D[i][2]||D[i][2]===l.w);let A=ok.filter(i=>!l.ids.includes(i));if(!A.length){l.ids=l.ids.filter(i=>!ok.includes(i));A=ok}const i=pick(A);l.ids.push(i);put('ev',{i})}
// 單身的時候：可能先遇到新的人，再跟已經認識的人相處。認識兩個人以上就自己選要找誰，skip 是剛剛才認識的人
function slot(skip){const z=K.Z,l=L(),C=CFG.cr;if(HS()&&z.y===3)for(const c of l.crs.filter(c=>c.w==='sen')){news(c.n+'畢業了，你們在走廊上說了再見');l.crs=l.crs.filter(x=>x!==c)}
  const n=l.crs.length;if(!skip&&n<C.many&&Math.random()<C.come[n]){const c=newcomer();if(c){l.c=c;return put('meet',{then:n?1:0,x:{n:c.n,j:c.j,...(c.t!==undefined?{t:nm(c.t)}:{})}})}}
  const A=l.crs.filter(c=>c.n!==skip);if(A.length>1)put('pick',{ns:A.map(c=>c.n)});else if(A[0])talk(A[0])}
function newcomer(){const z=K.Z,l=L(),names=w=>WHO[w].N.filter(n=>![...l.ex,...l.rj,...l.crs].some(x=>x.n===n)&&n!==z.me.n&&!K.HR.names().includes(n)&&!mates().some(m=>m.n===n)&&!z.ros?.some(r=>r.includes(n)));
  const w=K.shuf(Object.keys(WHO).filter(w=>!!WHO[w].hs===HS()&&(!WHO[w].g||WHO[w].g.includes(z.y))&&!l.crs.some(c=>c.w===w)&&!l.rj.some(c=>c.w===w&&c.y===l.y)&&names(w).length)).sort((a,b)=>(l.met[a]||0)-(l.met[b]||0))[0];
  if(!w||(l.met[w]||0)>1&&Math.random()<.5)return;l.met[w]=(l.met[w]||0)+1;const n=pick(names(w)),sx=BOY.has(n)?'m':'f',j=[].concat(WHO[w].j).at(sx==='m'?-1:0);return{w,n,t:w==='mas'?team():undefined,j,sx,f:look(w,j,sx)}}
// 跟一個人相處：好感夠了換成告白，有時候是對方先說
function talk(c){const C=CFG.cr;put(c.c<C.n||c.hp<C.ask?'near':c.hp>=C.yes&&Math.random()<.5?'they':'conf',{x:{n:c.n},i:near(c)})}
// 相處的事件，看過的先不要重複，也盡量不要跟別人遇到一樣的事
function near(c){const D=HS()?CRH:CRP;c.s||=[];let A=D.map((_,i)=>i).filter(i=>!c.s.includes(i));if(!A.length){c.s=[];A=D.map((_,i)=>i)}const B=A.filter(i=>!L().crs.some(o=>o.s?.includes(i)));return pick(B.length?B:A)}
const like=(w,t)=>LIKE[w][0]===t?1:LIKE[w][1]===t?-1:0;
const who=e=>{const l=L();return l.crs.find(c=>c.n===e.x.n)||l.crs[0]},gone=c=>{const l=L();l.crs=l.crs.filter(x=>x!==c);l.rj.push({w:c.w,n:c.n,y:l.y})},refuse=c=>{gone(c);news('你跟'+c.n+'說清楚了，當朋友就好')};
const feelT=c=>c.hp<18?'還記不太住你的背號':c.hp<34?'看到你會點頭':c.hp<CFG.cr.yes-6?'會主動找你聊天':'看到你會先整理頭髮';
const data=e=>e.k==='ev'?EV[e.i]||WED[e.i]||EVH[e.i]:null;
// 放鴿子
function stood(){const l=L();l.no++;l.nt++;set(-10);if(l.no>=CFG.bye){if(l.st<3)put('bye');else{l.no=0;put('away')}return 1}}
function split(){const l=L();l.ex.push({w:l.w,n:l.n});Object.assign(l,{st:0,hp:0,no:0,d:0,due:0,rage:1,see:0,wait:0,dw:{},dr:{},gk:{},sx:'',of:0})}
// 高中談的感情跟著去職棒
// 學妹學弟還沒畢業，先各自努力，等對方畢業（第二季）才會再出現
function grad(){const l=L();l.e=null;l.see=0;if(l.crs.length){if(!l.st)news('你和'+l.crs.map(c=>c.n).join('、')+'說好要保持聯絡，結果大家都忘了留電話');l.crs=[]}if(!l.st)return;if(l.w==='jun'){const n=l.n;l.pal={w:l.w,n,f:l.f,j:l.j,hp:l.hp,nt:l.nt,first:l.first,dw:l.dw||{},dr:l.dr||{},gk:l.gk||{},sx:l.sx,of:l.of};Object.assign(l,{st:0,hp:0,no:0,d:0,due:0,wait:0,dw:{},dr:{},gk:{},sx:'',of:0});return put('part',{x:{n}})}put('grad')}
/* 休賽季：約好的事是 12 月的一張卡（cards.js 的 b3），沒選就是放鴿子 */
function offS(){const l=L();if(!l.st)return;l.due=1;l.pp=pick(PLACE);if(l.st===2)put('wed')}
// 要退休了還沒辦婚禮：先辦，next() 再接著退休。w 是退休的原因
function last(w){const l=L();if(HS()||l?.st!==2)return 0;l.rw=w;put('wed');K.Z.G=null;K.R=null;K.save();K.go('love');show('car');return 1}
function seasonS(){const l=L();if(l.due&&l.st){l.due=0;news('你休賽季忘了跟'+l.n+'約好的事');stood()}l.due=0}

/* ==================== 跟比賽連在一起 ==================== */
function gameOn(g){const l=L();if(l.see&&l.st){g.see=1;l.see=0}if(l.rage){g.rage=2;l.rage=0;g.lvr=1}}
function hr(g){const l=L();if(!g.see||!l.st)return K.HR.tv(g);g.shr=1;const d=document.createElement('div');d.className='lvtv';d.innerHTML=`<b>看台直播</b><canvas width="240" height="264"></canvas><span></span>`;d.lastChild.textContent=fill(pick(HR));draw(d.children[1],'happy');document.body.append(d);setTimeout(()=>d.remove(),3200)}
// 打完一場，回傳成績單上的一句話
function after(g){const l=L(),t=g.t;document.querySelector('.lvtv')?.remove();if(g.lvr)return'💔 你一上場就到處瞪人，對面投手也跟著火大';if(!l.st)return'';if(t.ej&&(l.kn1||0)<CFG.kneel&&!l.e&&(HS()||K.Z.ph==='reg')){l.kn1=(l.kn1||0)+1;put('kneel')}if(!g.see)return'';set(t.hr?6:g.us>g.th?4:1);l.d++;return'❤️ '+fill(SEE[g.shr||t.hr?'hr':t.ej?'ej':t.bw?'bw':t.k>1?'k':g.us>g.th?'win':'lose'])}

/* ==================== 事件的選項 ==================== */
const KN=[['跪算盤',6,'你跪出一個完整的九九乘法表。'],['跪遙控器，不能轉台',8,'你跪到一半轉到購物台，{n}買了三個鍋子。'],['「是裁判先動手的！」',-5,'{n}把重播放了四次。改跪兩個小時。']];
const KH=[['罰寫「我不會再揍裁判」一百遍',6,'你寫到第六十遍，變成「我不會再揍才怪」。'],['請{n}喝豆漿賠罪',7,'{n}喝完說：「還是要寫。」'],['「是裁判先動手的！」',-5,'{n}：「裁判今年六十歲。」加罰一百遍。']];
const GR=[['「我會每天打電話。」',6,'第一個月的電話費比年薪還高。'],['「等我變成大明星。」',8,'{n}：「先把鞋帶綁好。」'],['「一起來吧！」',9,'{n}早就把行李帶來了，在球場旁邊找到工作。']];
const ST=[['「你是故意的吧？」',8,'{n}：「數學老師才是故意的。」'],['幫{n}補習',5,'你們兩個一起不會，還好總教練也不會。'],['「歡迎同學。」',7,'{n}說在學校還是要叫一聲「前輩」。']];
const PT=[['「好好念書。」',0,'{n}：「你也要好好打球，不要一直打架。」'],['把帽子留給{n}',0,'帽子太大，{n}戴起來像戴鍋子。']];
const BK=[['「你怎麼長高了？」',10,'{n}：「是你被打矮了。」你們又每天見面了。'],['請{n}吃雞排',12,'{n}說畢業考都沒有這麼難咬。你們又每天見面了。'],['「我現在只想打棒球。」',0,'{n}點點頭，說還是會來看你比賽。']];
const PR=[['在本壘板求婚',14,'你滑壘跪下去，主審張開雙手：「Safe！」{n}說好！',1],['用大螢幕求婚',12,'螢幕上打成「請跟我們結婚」，全隊都站起來了。{n}笑著說好！',1],['「今天的雞排很好吃。」',-3,'{n}點點頭，把戒指型錄收起來。',0]];
const TEASE=[['用嘴巴接{n}丟過來的花生',4,'你漏接了十二顆，隊友說跟平常一樣。'],['背著{n}做五十下伏地挺身',6,'你做了三下，{n}下來幫你做完。'],['唱隊歌給{n}聽',5,'全隊一起唱，餐廳經理把麥克風的插頭拔了。']];
const crash=()=>{const z=K.Z,a=mates().filter(m=>m.a>=2||m.foe).sort((x,y)=>y.a-x.a);if(a.length)return{k:0,n:a.map(m=>m.n).slice(0,6)};const f=Object.keys(z.fe).find(n=>z.fe[n].foe);return f?{k:1,n:[f]}:{k:2,n:[]}};
const opt=()=>{const l=L(),e=l.e;return{meet:()=>[...WHO[l.c.w].o,[NOPE+(l.c.w==='mas'?'對牠比一個大叉叉':'「不好意思，我沒有那個意思。」'),'x','']],pick:()=>[...e.ns.map(n=>[n,'','']),['今天誰都不找，回家睡覺','','你一覺睡到天亮，夢到自己在守外野，球一直沒有飛過來。']],they:()=>THEY,near:()=>[...(HS()?CRH:CRP)[e.i].slice(1),[NOPE+'「我們當朋友就好。」','x','']],conf:()=>[...CONF,['再等一等','','你把話吞回去，說：「今天天氣真好。」外面在下雨。'],[NOPE+'「我想清楚了，我們當朋友就好。」','x','']],ev:()=>data(e)[1],kneel:()=>[...(HS()?KH:KN),...(K.SW.left()&&K.SW.cash()>0?[['先送個禮物賠罪','g','']]:[])],grad:()=>GR,stay:()=>ST,part:()=>PT,back:()=>BK,prop:()=>PR,see:()=>[['「看板做大一點！」',4,'{n}做了一塊跟房子一樣大的，後面三排的人都看不到。'],['「我會緊張，不要來。」',-2,'{n}還是會來，戴著墨鏡和假鬍子。']],clash:()=>[['去'+e.x.p,8,pick(HS()?['{n}笑得很開心，你的零用錢沒了。','你們聊到天黑，才發現最後一班公車開走了。','{n}說你今天沒有打人，很棒。']:['{n}玩得很開心，你的錢包很輕。','你們玩到很晚，隔天你站著睡著了。','{n}說你今天沒有打人，很棒。'])],['去練拳，放'+l.n+'鴿子',0,'{n}一個人在門口等了兩個小時。']],bye:()=>[['「再給我一次機會！」',0,'{n}搖搖頭，把合照剪成兩半，你的那一半比較小。'],['默默把東西收一收',0,'你只有一支球棒和一個便當盒。']],away:()=>[['帶全隊去道歉',0,'{m}在樓下唱歌，{n}怕被鄰居罵，只好回家了。'],['帶一卡車雞排去道歉',0,'{n}吃完才下樓，說：「下次要加辣。」']],wed:()=>e.s?[['掀桌，開打！',0,''],['敬他們一杯，拜託他們坐下',0,'他們喝完就哭了，抱著你說恭喜，還把紅包包得很厚。']]:TEASE,date:()=>[]}[e.k]()};
const title=()=>{const e=L().e;return{meet:HS()?'放學之後':'比賽之後',grad:'❤️ 畢業了',part:'畢業了',stay:'新學期',back:'❤️ 好久不見',near:HS()?'放學之後':'比賽之後',conf:'❤️ 要不要說出來？',they:'❤️ {n}有話要說'.replace('{n}',e.x.n),pick:'今天要找誰？',ev:'❤️ 感情線',kneel:HS()?'校門口':'回家了',prop:'❤️ 很重要的一天',see:'❤️ 感情線',clash:'今晚撞期了',bye:'💔 不好的消息',away:'家裡沒有人',wed:e.s?'有人來鬧場！':'結婚典禮',date:'❤️ 約會'}[e.k]};
const ask=()=>{const l=L(),e=l.e,c=e.c;return{meet:()=>WHO[l.c.w].q,near:()=>(HS()?CRH:CRP)[e.i][0],conf:()=>'你和{n}走在一起，剛好四下無人。你覺得，好像可以說了。',they:()=>'{n}今天走路特別慢，走到一半停下來：「我想了很久，還是要講。我喜歡你。」',pick:()=>e.ns.join('、')+(HS()?'都在校門口等你一起放學。':'都傳訊息來，問你比賽完有沒有空。')+'你只有一雙腳。',ev:()=>data(e)[0],stay:()=>'{n}本來應該畢業了，結果留級，現在跟你同一班。',part:()=>'你要去職棒報到了，{n}還要在學校念一年書：「你先去，等我畢業再說。」',back:()=>'高中的{n}畢業了，拿著你那頂舊帽子來球場找你。',grad:()=>'你要去職棒報到了，{n}來車站送你。',kneel:()=>HS()?'你今天被趕出場，{n}在校門口等你，手上拿著一疊空白的紙。':'你今天被趕出場，{n}在家裡等你，地上已經放好算盤了。',prop:()=>'你和{n}交往很久了。{n}今天穿得很漂亮，一直看你。',see:()=>(HS()?SQH:SQ)[e.v||0],clash:()=>'你答應{n}今天晚上去{p}，可是'+CL[e.v||0],bye:()=>l.no>=CFG.bye?`你放了{n} ${CFG.bye} 次鴿子。{n}說：「我們到這裡就好。」`:'{n}說：「你比較適合跟球棒在一起。」',away:()=>'你又放鴿子了。桌上有一張紙條：「我去姊姊家住幾天，狗糧在櫃子裡。」',wed:()=>!e.s?'你和{n}在本壘板旁邊結婚，總教練當證婚人，隊友開始鬧洞房了。':c.k===0?`平常被你揍的${c.n.slice(0,3).join('、')}站到桌子上：「我們反對！」`:c.k===1?`死對頭${c.n[0]}帶了一整桌人來：「我們反對！」`:'隔壁桌也在辦喜事，他們說最後一盤龍蝦是他們的！',date:()=>''}[e.k]()};
function choose(i){const l=L(),e=l.e;if(!e)return;const o=opt()[i];if(!o)return;if(o[1]==='g'){K.SW.click({gfo:''},k=>k==='gfo');return}const say=(s,m=o[1]<0)=>{e.r=fill(s);e.m=m?1:0;K.save();K.go('love')};
  const no=(c,T)=>{e.sad=1;e.f=c;say(pick(T))};
  if(e.k==='meet'){if(o[1]==='x'){l.rj.push({w:l.c.w,n:l.c.n,y:l.y});return no(l.c,l.c.w==='mas'?[RJM]:RJ)}if(o[1]){l.crs.push({...l.c,hp:CFG.cr.base+o[1],c:0,no:0,first:o[0]});news('你認識了'+l.c.n+'，隊友一直問你們是什麼關係');e.ok=1}return say(o[2])}
  if(e.k==='pick'){const n=e.ns[i];if(!n)return say(o[2]);for(const c of l.crs.filter(c=>e.ns.includes(c.n)&&c.n!==n)){c.hp-=CFG.cr.miss;if(c.hp<=0){gone(c);news('你太久沒找'+c.n+'，就沒有再聯絡了')}}talk(l.crs.find(c=>c.n===n));return K.go('love')}
  if(/near|conf|they/.test(e.k)){const c=who(e);if(!c){l.e=null;K.save();return K.go(home())}e.x.n=c.n;e.f=c;
    if(o[1]==='x'){refuse(c);return no(c,e.k==='they'?RJT:RJN)}
    if(e.k==='near'){const q=like(c.w,o[1]);c.c++;c.s.push(e.i);c.hp=cl(c.hp+(q>0?CFG.cr.like:q?CFG.cr.bad:CFG.cr.mid),0,100);let t=o[2]+pick(RX[q>0?'g':q?'b':'m']);if(c.hp<=0){t+='後來{n}越來越忙，你們就沒有再聯絡了。';gone(c)}return say(t,q<0)}
    if(!o[1]){if(e.k==='they')c.hp=cl(c.hp-6,1,100);return say(o[2])}
    if(e.k==='they'||c.hp+like(c.w,o[1])*8>=CFG.cr.yes){together(c);return say(e.k==='they'?o[2]:YES)}
    c.no++;c.hp=cl(c.hp+CFG.cr.no,0,100);const end=c.no>=CFG.cr.max||c.hp<=0;if(end)gone(c);return no(c,end?[BYE]:NO)}
  if(e.k==='clash'&&i===1){if(!stood()){e.r=fill(o[2]);e.m=1;e.tr=e.h}else{l.tr=e.h}K.save();return K.go('love')}
  if(e.k==='wed'&&e.s&&i===0)return brawl(e.c);
  if(e.k==='wed'&&!e.s){set(o[1]);e.r=fill(o[2]);e.nx=1;K.save();return K.go('love')}
  if(e.k==='wed'){for(const n of e.c.n){const m=mates().find(m=>m.n===n);if(m){m.a=Math.max(0,m.a-2);if(m.a<3)m.foe=0}}wedded();return say(o[2])}
  if(e.k==='bye'){e.x.n=l.n;e.r=fill(o[2])+'下一場你一定會火氣特別大。';e.m=1;split();news('你被甩了，火氣很大');K.save();return K.go('love')}
  if(e.k==='away')set(20);if(e.k==='part'){return say(o[2])}if(e.k==='back'){const p=l.pal;l.pal=null;if(o[1]){Object.assign(l,{...p,st:1,no:0,d:1,hs:1})}else{l.ex.push({w:p.w,n:p.n});return say(o[2])}}if(e.k==='kneel'&&!HS())l.kn++;if(e.k==='see')l.see=1;if(e.k==='prop'){if(o[3]){l.st=2;news(l.n+'答應你的求婚，今年季後結婚！')}else l.wait=K.Z.py+1}
  set(o[1]);if(e.k!=='see')l.d++;if(l.hp<=0&&l.st<3){e.end=1}say(o[2])}
// 在一起以後，其他人還是朋友，不會再有進展。哪天分手了才會繼續
function together(c){const l=L();l.crs=l.crs.filter(x=>x!==c);Object.assign(l,{st:1,w:c.w,n:c.n,f:c.f,t:c.t,j:c.j,hp:CFG.start+8,no:0,d:0,first:c.first,hs:HS()?1:0,dw:c.dw||{},dr:c.dr||{},gk:c.gk||{},sx:c.sx||'',of:c.of||0});for(const x of l.crs)x.hp=Math.min(x.hp,CFG.cr.cap);
  if(l.crs.length)news(l.crs.map(x=>x.n).join('、')+'知道你有對象了，說要請你們吃雞排');news(HS()?'你和'+c.n+'每天一起放學，隊友都在後面起鬨':'你開始跟'+c.n+'交往，隊友都在旁邊起鬨')}
function wedded(){const l=L();l.st=3;l.crs=[];l.no=0;l.due=0;l.hp=Math.max(l.hp,70);K.Z.tro.push({n:'結婚證書',y:K.Z.py});news('你和'+l.n+'結婚了！紅包都拿去賠桌子');K.nicks()}
function next(){const l=L(),e=l.e;if(!e)return K.go(home());if(e.nx){l.e={k:'wed',s:1,c:crash(),x:e.x};K.save();return K.go('love')}l.e=null;if(l.rw){const w=l.rw;l.rw='';if(l.st===3)return P.retire(w)}const tr=e.tr||l.tr&&e.k!=='clash'&&l.tr;l.tr='';if(e.end)put('bye');else if(e.then&&!l.st)slot(l.c.n);K.save();if(tr){l.free=1;K.hint=tr;return K.go('train')}K.go(home())}
// 婚禮上清空板凳
function brawl(c){const z=K.Z,l=L(),F=mates().filter(m=>!c.n.includes(m.n)).sort((a,b)=>b.f-a.f).slice(0,4).map(m=>m.n),D=[c.k===2?'隔壁桌的新人':'','隔壁桌的舅舅','隔壁桌的伴郎','喝醉的親戚','上菜的服務生','婚禮攝影師','主持人'].filter(Boolean),T=[...c.n,...D].slice(0,6);while(F.length<4)F.push('花童');K.side('dug');K.hero(0);X.enter('play');
  DG.guest({us:[z.me.n,l.n,...F],them:T,names:['新人桌','鬧場桌']},r=>{if(r.win){add(z.tot,'bw');l.wb=1}else if(!r.tie){add(z.tot,'bl');z.fx.eye=2}for(const n of c.n){const m=mates().find(m=>m.n===n);if(m){m.a=r.win?1:Math.max(1,m.a-1);if(m.a<3)m.foe=0}}
    l.e.r=fill(r.win?'鬧場的人都躺在紅地毯上。{n}一拳打倒三個，還對鏡頭比讚。你們結婚了！':r.tie?'兩邊都打累了，坐下來一起吃甜湯。你們結婚了！':'你躺在蛋糕裡面，{n}把你拉起來，說：「我願意。」你們結婚了！');wedded();K.mods();K.save();K.back();K.go('love');show('car');cheer(1)});show('')}

/* ==================== 畫面 ==================== */
const css=document.createElement('style');css.textContent=`#car .lvp{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center}#car .lvp canvas{width:92px;height:101px}#car .lvp.big2 canvas{width:128px;height:141px}#car .lvk{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:8px;margin:8px 0}#car .lvk button{border:3px solid var(--ink);border-radius:14px;background:#fff;color:var(--ink);font-weight:900;font-size:13px;line-height:1.35;padding:6px 4px;display:grid;justify-items:center;align-content:start;gap:2px}#car .lvk canvas{width:76px;height:84px}#car .lvk b{font-size:16px}#car .lvs{border:3px solid var(--ink);border-radius:12px;background:#fff;font-weight:900;font-size:15px;padding:6px 12px;min-height:44px}
.lvtv{position:fixed;z-index:30;left:50%;bottom:calc(120px + var(--sb,0px));transform:translateX(-50%);width:min(270px,70vw);background:#fffdf2;border:4px solid var(--ink);border-radius:16px;padding:6px 10px 8px;display:grid;justify-items:center;gap:2px;pointer-events:none;animation:lvtv .25s ease-out;font-weight:900;font-size:15px;line-height:1.35;text-align:center;color:var(--ink)}.lvtv b{background:var(--red);color:#fff;border-radius:8px;padding:0 10px;font-size:14px}.lvtv canvas{position:static;width:104px;height:114px}@keyframes lvtv{from{transform:translateX(-50%) scale(.6);opacity:0}}
@media(orientation:landscape) and (max-height:560px){.lvtv{left:auto;right:12px;top:70px;bottom:auto;transform:none;width:230px;animation:none}.lvtv canvas{width:78px;height:86px}}@media(prefers-reduced-motion:reduce){.lvtv{animation:none}}`;document.head.append(css);
// 對方的臉。吉祥物還沒拿下頭套時只畫頭套
function draw(c,mood='normal',mask=0,nn=''){const l=L(),e=l.e,q=nn?l.crs.find(x=>x.n===nn)||l:/near|conf|they/.test(e?.k)?e.f||who(e)||l:e?.k==='meet'?l.c:l.pal&&/part|back/.test(e?.k)?l.pal:l,g=c.getContext('2d'),k=c.width/200,INK='#17324a';if(!q.f)return;
  if(mask&&q.w==='mas'){const C=K.club(K.Z.T[q.t].f).c;g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,200,220);g.lineWidth=6;g.strokeStyle=INK;const E=(x,y,a,b,f)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fillStyle=f;g.fill();g.stroke()};E(48,44,28,30,C);E(152,44,28,30,C);E(48,46,13,15,'#ffd9d0');E(152,46,13,15,'#ffd9d0');E(100,206,62,50,C);E(100,106,82,74,C);E(100,134,44,34,'#fff4dc');E(68,88,17,21,'#fff');E(132,88,17,21,'#fff');g.fillStyle=INK;for(const x of[71,129]){g.beginPath();g.arc(x,92,9,0,7);g.fill()}E(100,120,12,9,INK);g.beginPath();g.arc(100,130,20,.3,2.84);g.stroke();return g.setTransform(1,0,0,1,0,0)}
  const j={rep:'#58b9ec',chk:'#ff8a3d',mas:q.t!==undefined?K.club(K.Z.T[q.t].f).c:'#7b45e0',mgr:'#f3f6f8',chr:'#ffd23e',riv:'#e8554d',cls:'#9fd3a8',sen:'#8fb7ff',jun:'#ffb3a0'}[q.w];const[F,fx,j2]=K.SW.head(q);K.face(c,F,{mood,j:j2||j,fx});g.setTransform(k,0,0,k,0,0);g.font='52px sans-serif';g.textAlign='center';g.fillText(WHO[q.w].e,166,206);g.setTransform(1,0,0,1,0,0)}
const paint=()=>{for(const c of document.querySelectorAll('#car canvas[data-lvf]'))draw(c,c.dataset.lvf,c.dataset.mask==='1',c.dataset.who)},pic=(m,k=0,n='')=>`<canvas width="256" height="282" data-lvf="${m}" data-mask="${k}" data-who="${n}" role="img" aria-label="對方的臉"></canvas>`;
V.love=()=>{const l=L(),e=l.e;if(!e)return V[K.view=home()]();const bad=/bye|away|kneel/.test(e.k)||e.end,mk=e.k==='meet'&&!e.r?1:0,q=e.r||fill(ask());
  if(e.k==='pick')return`<h2>${title()}</h2><div class="box"><p class="q">${q}</p>${e.r?'':`<div class="lvk">${e.ns.map((n,i)=>{const c=l.crs.find(c=>c.n===n);return c?`<button data-lv="${i}">${pic(c.hp>=34?'happy':'normal',0,n)}<b>${n}</b><span>${c.j||[].concat(WHO[c.w].j)[0]}，${feelT(c)}</span></button>`:''}).join('')}</div>${ops('lv',[[e.ns.length,opt()[e.ns.length][0]]],-1,'o1')}`}</div>${e.r?'<button class="big" data-lvn>繼續</button>':''}`;
  return`<h2>${title()}</h2><div class="box"><div class="lvp big2">${pic(e.sad?'sorry':e.m||bad&&!e.r?'angry':e.r?'happy':'normal',mk||(e.k==='meet'&&!e.ok)?1:0)}<p class="q">${q}</p></div>${e.r?'':ops('lv',opt().map((o,i)=>[i,fill(o[0])]),-1,'o1')}</div>${e.r?`<button class="big" data-lvn>${e.nx?'咦，後面怎麼那麼吵？':e.tr?'去練拳':'繼續'}</button>`:e.k==='meet'?'<button class="link" data-lvq>我只想打棒球，不要再介紹了</button>':''}`};
// 球隊畫面「我」那一頁的感情欄
let sure=0;
const text=()=>{const l=L(),W=l.w&&(WHO[l.w].hs&&!HS()?'高中就認識的':'')+(l.j||[].concat(WHO[l.w].j)[0]);if(!l.st&&l.crs.length&&!l.off)return`<h3>感情</h3>${l.pal?`<div class="nw"><span>${l.pal.n}還在學校念書，每個禮拜寄一張寫錯字的卡片來</span></div>`:''}${l.crs.map(c=>`<div class="lvp">${pic(c.hp>=34?'happy':'normal',0,c.n)}<div class="nw"><span><b>${c.n}</b>，${c.j||[].concat(WHO[c.w].j)[0]}</span><span>還只是朋友，${feelT(c)}</span>${c.c?`<span>隊友偷偷告訴你：${HINT[LIKE[c.w][0]].replace('{n}',c.n)}</span>`:''}${K.SW.btn(c.n)}<button class="lvs" data-lvj="${c.n}">${sure===c.n?'再按一次，以後就不會再出現':'明確拒絕'}</button></div></div>`).join('')}`;
  if(!l.st)return`<h3>感情</h3><div class="nw"><span>${l.pal?l.pal.n+'還在學校念書，每個禮拜寄一張寫錯字的卡片來':l.off?'專心打棒球，誰都不要來煩你':l.ex.length?'單身，把'+l.ex.at(-1).n+'的合照剪掉了':'單身，每天抱著球棒睡覺'}</span></div>${l.off?'<button class="lvs" data-lvo>好啦，可以介紹對象</button>':''}`;
  const s=l.hp>=75?'傳訊息給你都用愛心結尾':l.hp>=50?'會幫你把便當的雞腿留下來':l.hp>=25?'最近訊息只回「喔」':'已讀不回三天了';return`<h3>感情</h3><div class="lvp">${pic(l.hp>=50?'happy':l.hp>=25?'normal':'angry')}<div class="nw"><span><b>${l.n}</b>，${W}</span><span>${['',HS()?'每天一起放學':'交往中','說好今年季後結婚','你們結婚了'][l.st]}，${s}</span>${l.no?`<span>你放過 ${l.no} 次鴿子，${CFG.bye} 次就${l.st<3?'分手':'沒人幫你留門'}</span>`:''}${l.see?'<span>下一場會來看你比賽</span>':''}${l.crs.length?`<span>還有聯絡的朋友：${l.crs.map(c=>c.n).join('、')}</span>`:''}</div></div>${K.SW.btn()}${K.SW.can()?`<button class="lvs" data-gfd>回家打扮${l.n}</button>`:''}${l.st<3?`<button class="lvs" data-lvx>${sure===1?'再按一次就真的分手':'說要分手'}</button>`:''}`};
// 退休時，另一半上台爆料
function speech(){const l=L(),z=K.Z,o=[];if(l.st){const k=l.first&&!/棒球/.test(l.first)?l.first.replace(/[「」]/g,''):'';if(k)o.push(l.first[0]==='「'?`你們知道這位球星第一次跟我說什麼嗎？「${k}」`:`你們知道我們怎麼認識的嗎？這位球星「${k}」。`);if(l.hs)o.push('我們高中就認識了，那時候這位球星的零用錢只有十塊。');if(l.kn)o.push(`只要被趕出場，回家就要跪，總共 ${l.kn} 次，算盤換了 ${Math.max(1,Math.ceil(l.kn/3))} 個。`);if(l.nt)o.push(`我被放過 ${l.nt} 次鴿子，每一次都說是總教練害的。`);if(l.wb)o.push('我們的婚紗照裡，有六個人躺在地上。');if(l.st===3)o.push('從明天開始在家洗碗，九局都要洗，沒有替補。');else if(l.st===2)o.push('說好季後結婚，結果你先退休了。');else o.push('你都退休了，到底什麼時候要求婚？');return`<h3>${l.n}上台爆料</h3><div class="lvp">${pic('happy')}<div class="nw">${o.slice(0,4).map(s=>`<span>${s}</span>`).join('')}</div></div>`}
  return l.ex.length?`<div class="nw">${l.ex.slice(-2).map(x=>`<span>💔 ${(EX[x.w]||'高中同學{n}說：「我只記得窗戶是誰打破的。」').replaceAll('{n}',x.n)}</span>`).join('')}</div>`:''}
function click(d,has){const l=L();if(!has('lvx')&&!has('lvj'))sure=0;
  if(has('lv')){sfx('throw');choose(+d.lv)}
  else if(has('lvn'))next();else if(has('lvq')){l.off=1;l.e=null;K.save();K.go(home())}else if(has('lvo')){l.off=0;K.save();K.render()}else if(has('lvj')){const c=l.crs.find(c=>c.n===d.lvj);if(sure!==d.lvj)sure=d.lvj;else{sure=0;if(c)refuse(c);K.save()}K.render()}else if(has('lvx')){if(sure!==1){sure=1;K.render()}else{sure=0;news('你跟'+l.n+'分手了，火氣很大');split();K.save();K.render()}}else return;return 1}
return{pic,gone,CFG,WHO,EV,WED,EVH,L,tick,grad,home,offS,last,seasonS,gameOn,hr,after,text,speech,look,click,paint,put,plan,on:()=>!!K.Z?.love?.e}};
