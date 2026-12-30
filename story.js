/* 球星大追擊的故事線：章節、宿敵、球場衝突、不同路線的人生、旁人說你變強或退步、打架名人堂、你的故事。
   故事照作者定稿的 docs/career-story.md，career.js 呼叫 makeStory(K)。文字都在上半部的表。
   存在存檔的 sg：{rv 宿敵, q 等著看的故事頁, ch 看過的章節和事件, pl 這一季排好的事件, log 你的故事, vs 和每一隊上次的比分, gr 和哪一隊打過架, f 上次有人講到時的能力, bt 打架里程碑}
   宿敵 rv：{n 名字, sc 高中, w l d 自己打的對戰成績, rel 交情（正的是惺惺相惜，負的是死對頭）, aw 個人獎 [你, 他], last 上次對戰, met 見過沒, out 幾歲退休}
   棒球能力的變化只能用旁人的話表達，不能出現數值或等級。
   文字的代號：{me} 你、{rv} 宿敵、{m} 隊友、{o} 對手、{c} 教練、{t} 其他 */
window.makeStory=function(K){
const{X,NM,V,fc,ops,news,add}=K,{pick,cl,show,sfx}=X,fresh=window.TALK.fresh;

/* ==================== 可以調整的數值 ==================== */
const CFG={
  up:6,down:5,                         // 能力比上次有人講的時候多多少、少多少，才會有人說話
  gift:.88,                            // 宿敵在自動計算的比賽裡，天分至少多少（最高 1）
  end:[33,42],                         // 宿敵幾歲到幾歲之間退休
  rel:3,                               // 交情多少以上算惺惺相惜，負的多少以下算死對頭
  clash:{hs:[.25,.7,.65],pro:.55,bn:.8},// 比賽中的突發事件，有多少機率是球場衝突；bn 是自己選坐板凳的人
  mem:.45,                             // 賽後有人提起往事的機率
  kind:{star:46,ok:27,bw:8,per:4},     // 近兩季表現幾分算明星、普通先發；打贏幾場架、平均一季幾場算板凳暴徒
  fight:[5,12,20,30,45,60,80],         // 打架里程碑：生涯打贏幾場
  hof:{leg:60,min:25,club:4,bad:8,fine:300} // 打架名人堂：傳奇鬥士、最低門檻、待過幾隊、揍過隊友幾次、罰款幾萬
};

/* ==================== 文字：章節和人生事件 ==================== */
// 每個選項：[選項, 結果, 效果]。效果看 events.js，另外 rel 是和宿敵的交情、sr 是學長當得好不好
const JR=[
 ['bat','開學第一天，學弟把你的球棒拿去打，還打出一支很遠的。',['「借你，記得擦乾淨。」','學弟擦了三遍，擦到球棒會反光。',{sr:1,fr:1}],['「那支要收租金。」','學弟每天幫你買一瓶牛奶。你有點像以前最討厭的那種學長。',{sr:-1,eat:1}]],
 ['lazy','教練要你帶學弟練習一個下午。',['認真帶他練','學弟說他今天學會了一件事：學長很累。',{sr:1,tr:3}],['兩個人一起偷懶','你們躲在器材室睡著了，教練也在裡面睡。',{sr:1,tr:-1,odd:1}],['叫他自己練，你在旁邊喊','你喊得很有氣勢，教練以為你很認真。',{sr:-1,tr:1}]]];
const JB=['bench','學弟以為你是球隊的明星，結果每次都看到你坐在板凳上。',['「高手都在後面。」','學弟點點頭，把這句話寫在筆記本上。',{sr:1,ab:'talk'}],['教他怎麼坐才不會屁股痛','學弟說，這是他今年學到最有用的事。',{sr:1,fr:1}],['「你去幫我買飲料。」','學弟買了溫的。',{sr:-1}]];
const JF=['fight','學弟問你怎麼打球。你教他的第一件事，是怎麼跟人吵架。',['從「你看什麼」開始教','學弟學得很快，第二天就跟販賣機吵贏了。',{sr:1,ab:'talk'}],['教他站在你後面就好','學弟現在每天都站在你後面，上廁所也是。',{sr:1,fr:1}],['「先來當沙包。」','學弟跑得很快，你沒有追上。',{sr:-1,pun:1}]];
// 職棒新人生活
const ROOK=[
 ['box','老鳥丟給你一張紙條，上面寫著全隊要的便當，一共三十一個。',['真的去買','你抱著三十一個便當回來，每個人都說不是他點的那一種。',{fr:2,tr:1}],['每個人都買一樣的','大家打開都是菜脯蛋，更衣室安靜了三分鐘。',{fr:1,odd:1}],['「我是新人，不是外送。」','老鳥看了你很久，自己去買了。他記住你了。',{an:1,ab:'talk'}]],
 ['mic','第一次有記者把麥克風放到你面前，你忽然不知道要說什麼。',['「謝謝教練，謝謝阿嬤。」','阿嬤把報紙剪下來，貼在冰箱上。',{tr:3}],['「那個……這支是真的麥克風嗎？」','影片有十萬個人看，每個人都在學你講話。',{odd:1,fr:1}],['對著麥克風深呼吸','全台灣聽你呼吸了四十秒。',{odd:2}]],
 ['fan','在麵店吃麵，有人一直看你，最後走過來說：「你是不是那個……」',['「對，就是我。」','「……上次修我家冷氣的？」你還是幫他簽了名。',{odd:1,ab:'talk'}],['「你認錯人了。」','他說：「可是你的球衣還穿在身上。」',{odd:1}],['直接幫他簽在碗上','老闆把碗掛在牆上，下次還要付碗的錢。',{fr:1,mo:-1}]],
 ['first','練球前，隔壁隊的老鳥把你的置物袋丟到水桶裡：「新來的，規矩懂不懂？」',['「你撿起來。」','他沒有撿，他後面的人全部站起來了。',{fight:['隔壁老鳥','隔壁大個子','隔壁捕手','隔壁阿銘','隔壁小隊長','隔壁新人']}],['把他的也丟進去','兩個袋子一起泡水，兩個人一起曬衣服，變得有點熟。',{fr:1,odd:1}],['自己撿起來','{m}都看在眼裡，晚上幫你把水桶搬到他的房間門口。',{fr:2}]],
 ['room','你發現職棒的休息室比高中難相處。冷氣要幾度，已經吵了兩個小時。',['調到中間那一度','兩邊都不滿意，所以大家都接受了。',{ab:'cap',fr:1}],['把遙控器藏起來','全隊找了三天，最後發現在{c}的口袋裡。你也不知道為什麼。',{odd:2}],['「誰再吵就去外面吵。」','大家真的去外面吵了，休息室變得很安靜。',{tr:2,an:1}]]];
// 26 到 34 歲，照你過的是哪一種日子
const KIND={
 star:[
  ['s1','早餐店老闆娘認出你，整間店的人都站起來。',['每個人都握手','握完蛋餅冷了，老闆娘重做一份大的。',{fr:1,ab:'cap'}],['「我只是來買豆漿。」','豆漿送你，杯子上寫了你的名字，還拿去展示。',{odd:1}]],
  ['s2','電視台請你去上節目，題目是「成功的祕訣」。',['「每天睡飽。」','隔天全台灣的學生都遲到，理由是你說的。',{odd:1,mo:15}],['「有一個人一直追著我。」','你沒有說名字。電視機前面，{rv}把遙控器放下來了。',{rel:1,mo:15}]],
  ['s3','有新人把你的揮棒動作學得一模一樣，連打完拍屁股都學。',['教他真正的重點','重點是拍屁股要拍左邊，新人寫了下來。',{fr:2}],['偷偷換一個動作','隔天他也換了。',{odd:1,ab:'bat'}]],
  ['s4','{c}把你叫進辦公室：「今年大家都在看你，帶他們拿一次冠軍吧。」',['「好。」','你只說了一個字，走出門以後腿有點軟。',{tr:5}],['「那便當要加菜。」','全隊從今天開始有兩支雞腿。',{fr:2,eat:1}]],
  ['s5','雜誌做了十頁，標題是〈你和{rv}，到底誰比較強〉。',['打電話問他怎麼看','{rv}：「看了，他們把我拍得比較矮。」你們第一次聊超過五分鐘。',{rel:2}],['把他的那幾頁折起來','隔天收到他寄來的雜誌，你的那幾頁被折起來了。',{rel:-1,odd:1}]]],
 ok:[
  ['o1','{c}在黑板上寫先發名單，寫到你的時候沒有停下來想。',['拍一張照片','你把照片傳給阿嬤，阿嬤問黑板上為什麼有錯字。',{tr:3}],['「教練，我的名字少一劃。」','{c}補上去了，補錯邊。',{odd:1,tr:1}]],
  ['o2','{c}：「你今天跟昨天一樣就好，明天也跟今天一樣就好。」',['「好，跟昨天一樣。」','你連襪子都穿昨天的，{m}坐得很遠。',{tr:4,an:1}],['「那我可以加薪嗎？」','{c}說薪水也跟昨天一樣就好。',{ab:'talk',tr:1}]],
  ['o3','有個新人一直站在你的守備位置旁邊看，看得很認真。',['教他這個位置的祕密','「太陽會從那邊來，要戴帽子。」新人很感動。',{fr:2,ab:'dive'}],['跑得比他早到球場','隔天他更早。最後兩個人都睡在球場。',{tr:3,wear:1}]],
  ['o4','你請了一天假，球隊才發現沒有人知道球具室的鑰匙在哪裡。',['隔天才告訴他們','全隊穿便服打了一場練習賽。{c}說，以後你不准請假。',{tr:5,odd:1}],['一直都在{c}的脖子上','{c}看著脖子：「我以為這是項鍊。」',{fr:2}]]],
 low:[
  ['l1','報紙寫：「他今年到底怎麼了？」下面還有一張你跌倒的照片。',['剪下來貼在櫃子上','{m}在旁邊貼了一張他自己跌倒的，陪你。',{fr:2}],['打電話去報社','「照片可以換一張嗎？」他們換了另一張跌倒的。',{odd:2}]],
  ['l2','看台上有人喊：「換人啦！」你抬頭一看，他穿著你的球衣。',['跟他揮手','他也揮手，然後喊得更大聲。不過他明天還是會來。',{ab:'talk',tr:1}],['「球衣還我！」','他真的脫下來丟給你，裡面還是穿著你的球衣。',{odd:2}]],
  ['l3','{rv}傳訊息來：「我看了你昨天的比賽。你是不是在幫我加油？」',['「下一場你就知道。」','你把手機放下，去打擊籠打到關燈。',{rel:1,ab:'bat'}],['已讀不回','他又傳了一句：「喂，你還好吧？」',{rel:2}],['「你等著。」','你氣到多揮了三百下，手上都是水泡。',{rel:-1,ab:'pow',wear:2}]],
  ['l4','{c}看著名單很久，說：「年輕人也要給機會。」',['「我陪他練。」','新人練完說，他以後想變成你這種前輩。',{fr:2,tr:3}],['「再給我一次。」','{c}嘆了一口氣，把橡皮擦收起來了。',{tr:5}]]],
 thug:[
  ['t1','記者來採訪隊上的全壘打王，你剛好在後面跟人吵架。隔天頭條是你。',['跟全壘打王道歉','他說沒關係，他的阿嬤也只看到你。',{fr:2}],['把報紙護貝','你在上面簽名，賣給球迷一張兩百。',{mo:10,odd:1}]],
  ['t2','球迷把你打架的畫面剪成精華，配上很好聽的音樂。',['傳給{m}看','全隊一起看了六遍，{c}站在後面看了七遍。',{fr:3}],['留言：「第三拳其實沒打到」','球迷更喜歡你了，還做了第二集。',{ab:'talk',odd:1}]],
  ['t3','你從板凳站起來，對面的投手馬上叫了暫停。你只是要去上廁所。',['站著不動，看他一下','他把球丟到本壘後面，還說是風。',{pun:1,odd:1}],['「我去上廁所！」','全場的人都鬆了一口氣，主審也去了。',{odd:2}]],
  ['t4','新人很小聲地問：「前輩，我從小就聽過你的事。可是……你是守哪裡的？」',['「我守門口。」','新人點點頭，之後每次都從後門走。',{ab:'talk',fr:1}],['認真想了一下','你們一起去查名單，原來你有守備位置。',{odd:2}]],
  ['t5','{rv}在走廊遇到你：「你到底是來打棒球，還是來打人的？」',['「看今天的情況。」','{rv}笑出來，又馬上把臉收回去。',{rel:1,ab:'talk'}],['「你要不要試試看？」','他往後退了一步，然後兩邊的隊友都來了。',{rel:-2,fight:'rv'}]],
  ['t6','{c}：「你今天可以不先發，但拜託不要再讓我寫報告。」桌上的報告有一疊那麼高。',['幫他寫','你寫得比他好，他把以後的報告都交給你。',{tr:5,odd:1}],['「我盡量。」','{c}聽完，又多拿了一疊空白的紙。',{tr:1}]]]};
// 35 歲以後
const OLD=[
 ['v1','新人站得很直：「前輩好！」你回頭看，後面沒有別人。',['「叫我名字就好。」','他叫了，叫完自己罰跑三圈。',{fr:2}],['「好，去幫前輩拿椅子。」','他拿了一張有扶手的，很貼心。',{ab:'cap'}]],
 ['v2','年輕隊友問：「前輩以前很有名嗎？」',['從高中開始講','講到第三個小時，他睡著了，你繼續講。',{odd:1,ab:'talk'}],['「你去問警衛。」','警衛講了一個下午，新人回來以後都用跑的經過你旁邊。',{fr:1,pun:1}]],
 ['v3','高中隊友{h}打電話來，說他退下來賣蔥油餅了，問你什麼時候要來吃。',['比賽完就去','他幫你多加一個蛋，說：「你還在打，我就覺得我也還在打。」',{eat:1,wear:-3}],['「等我退休那天。」','他說：「那我攤子要開很久耶。」',{ab:'cap'}]],
 ['v4','老K教練退休了，他把當年的點名簿寄給你，你的名字旁邊寫著「吵，但是可以」。',['打電話謝謝他','電話那頭很吵，他在罵隔壁打槌球的人站位不對。',{fr:1,ab:'cap'}],['把點名簿放進櫃子','那天練習，你一個人多跑了一圈操場。',{tr:3}]],
 ['v5','球迷在網路上投票：「他還能打幾年？」第一名是「看膝蓋」。',['自己也投一票','你投了「十年」，被說是灌票。',{odd:1}],['貼一張膝蓋的照片','膝蓋得到三萬個讚。',{odd:2,mo:5}]]];
// 宿敵：每一季一件。A 在不同隊，B 變成隊友
const RVA=[
 ['a1','你和{rv}在便利商店同時伸手，拿到同一顆飯糰，店裡最後一顆。',['剝一半給他','兩個人蹲在門口吃，誰都沒有說話，也沒有很討厭。',{rel:2,eat:1}],['比誰先付錢','他用跑的，你用丟的。店員請你們兩個都出去。',{rel:-1,odd:1}],['「你拿去，你比較需要。」','{rv}氣到把飯糰放回去了。',{rel:-2,ab:'talk'}]],
 ['a2','{rv}接受訪問：「我不在意別人的成績。」記者說，他把你的打擊率背到小數點後三位。',['也背他的','下一次見面，你們像在考數學。',{rel:1,odd:1}],['寄一本你的數據給他','他寄回來，用紅筆改了兩個地方。',{rel:1}],['「他是哪一隊的？」','報紙登出來，{rv}那天多打了兩百顆球。',{rel:-2,ab:'talk'}]],
 ['a3','{rv}受傷休息一個禮拜，記者問你有什麼話要對他說。',['「快點回來。」','他隔天就回來了，還說是記者聽錯，他只是睡過頭。',{rel:2}],['「休息久一點沒關係。」','{rv}當天下午就回到球場，跑步還有點歪。',{rel:-1}]],
 ['a4','開球典禮的阿伯是{rv}的爸爸，他拉著你說：「我兒子的房間都是你的報紙。」',['「不要跟他說我知道。」','你們約好了。阿伯隔天就說了。',{rel:2}],['大聲複述一次','對面休息區，{rv}把整張臉埋進毛巾。',{rel:-1,odd:1}]],
 ['a5','兩隊住同一間飯店，半夜{rv}在走廊練揮棒，咻、咻、咻。',['拿球棒出去一起揮','隔天兩個人都打不到球，兩個教練一起罵人。',{rel:2,wear:1}],['打給櫃台','櫃台說，他也打來說你打呼。',{rel:-1}]],
 ['a6','{rv}拍了運動飲料的廣告，海報就貼在你家巷口。',['每天跟海報說早安','鄰居覺得你怪怪的。{rv}不知道從哪裡聽說了，笑了一個禮拜。',{rel:1,odd:1}],['畫上鬍子','隔天海報換成新的，下面多了一行：「不要畫。」',{rel:-1,odd:1}]],
 ['a7','你連續好幾場沒有安打，收到一個沒有寫名字的包裹，裡面是一罐手套油。字醜到只有{rv}寫得出來。',['傳訊息說謝謝','「謝什麼？我不知道你在說什麼。記得擦薄一點。」',{rel:2}],['寄回去','三天後又寄來，這次是兩罐。',{rel:-1,odd:1}]],
 ['a8','賽前{rv}站在你旁邊綁鞋帶，綁了很久才開口：「你以前那種揮棒，比較好看。」',['「你記得我以前怎麼揮？」','他說：「誰記得。」然後站起來，揮了一次給你看，一模一樣。',{rel:2,ab:'bat'}],['「你的比較難看。」','兩個人在場邊比誰比較難看，比到教練來拉人。',{rel:-1,ab:'talk'}]],
 ['a9','高中球場要蓋停車場了。你回去看最後一眼，{rv}已經站在本壘旁邊。',['「最後一球？」','他投，你打。球飛到圍牆外面，沒有人去撿。',{rel:2}],['站在一壘，不說話','你們站到天黑，他才說：「我以前真的很想贏你。」',{rel:2,ab:'cap'}]]];
const RVB=[
 ['b1','{rv}的置物櫃在你隔壁，中間貼了一條膠帶，寫著「這邊是我的」。',['把膠帶往他那邊移一公分','每天移一公分，現在他的櫃子只剩一半。',{rel:-1,odd:1}],['在自己這邊放兩瓶水','隔天少了一瓶，膠帶也不見了。',{rel:2}]],
 ['b2','賽前{rv}坐到你旁邊：「等一下我會站上壘包。你把我打回來，不然我白跑。」',['「你先上去再說。」','他真的上去了，還在壘包上一直看手錶。',{rel:2,fr:1}],['「我自己打全壘打就好。」','{rv}：「好啊，那我也打。」兩個人都揮空了。',{rel:-1,odd:1}]],
 ['b3','遊覽車只剩一個位子，在{rv}旁邊。',['坐下來','你睡著了，醒來發現靠在他肩膀上。他說他也睡著了，不知道。',{rel:2}],['站三個小時','{rv}把包包放在空位上，說：「它比較安靜。」',{rel:-2,wear:1}]]];

/* ==================== 文字：球場衝突 ==================== */
// [代號, 條件, 題目, 選項…]。條件：any 隨時、gr 和這隊打過架、rv 對手有宿敵、rt 宿敵是隊友、bro 有好兄弟、uk 揍過裁判、ex 對面有被你揍過的老隊友
const CLASH=[
 ['prov','any','{o}故意把球丟到你腳邊，還看著你笑：「怎麼？不服氣嗎？」',['「不服氣。」','你往前走一步，他後面的人全部往前走一步。',{fight:1}],['撿起來還他','「球掉了，要拿好喔。」{o}笑不出來了。',{ab:'talk',rage:1}],['走回休息區','{c}拍拍你的肩膀，什麼都沒說。',{tr:4}]],
 ['slide','any','{o}滑壘把{m}撞倒，{m}坐在地上，帽子飛得很遠。',['衝過去幫{m}','你跑到的時候，兩邊的人都到了。',{fight:1,fr:1}],['拉著{m}，不要讓他衝過去','{m}一邊被你拖走，一邊還在踢空氣。',{tr:4}],['幫他撿帽子','帽子撿回來，{m}更氣了：「我不是要帽子！」',{an:1,odd:1}]],
 ['mate','any','{o}罵了一句很難聽的話，罵的是你。你還沒生氣，{m}已經衝出去了。',['跟著衝出去','{m}回頭看到你，笑得很開心。',{fight:1,fr:2}],['從後面抱住他','兩個人一起跌倒，對面的人笑了，也就不打了。',{tr:3,fr:1}],['在旁邊數到十','數到六的時候，{m}自己走回來了，一整天不跟你講話。',{an:2}]],
 ['hide','any','{m}把{o}的手套藏起來，對面全隊過來要。{m}對著你眨眼睛。',['「什麼手套？」','你說話的時候，手套從{m}的衣服裡掉出來。',{fight:1,fr:1}],['把手套還給人家','{o}說謝謝。{m}說你很沒意思。',{tr:3,an:1}],['手套拿來賣給{o}','{o}真的付錢了，付完才想到那是他的。',{ab:'talk',odd:2}]],
 ['empty','any','本來只是兩個人在吵誰先踩到壘包，結果兩邊板凳都跑出來了。{c}大喊：「全部給我回來！這不是格鬥比賽！」',['跑第一個','主審：「我今天到底是來裁判，還是來當保全？」',{fight:1}],['站在中間當牆壁','兩邊的人都推你，推累了就回去了。',{tr:4,ab:'cap'}],['坐在板凳上吃瓜子','休息區只剩下你。你幫大家看包包，沒有東西不見。',{odd:2}]],
 ['hbp','any','第一球就往你的背後飛過去。{o}在旁邊笑：「手滑啦。」今天太陽很大，他的手很乾。',['把球棒放下，走過去','球棒放得很輕，後面的事情就不太輕了。',{fight:1}],['「沒關係，慢慢來。」','投手被你笑到發毛，球越投越慢。',{slow:1,ab:'talk'}],['跟主審說','主審聞了聞那顆球，警告他一次。',{tr:2,rage:1}]],
 ['back','gr','{o}臉上的 OK 繃還沒撕掉。他走到你面前：「上次那一拳，我還記得。」',['「哪一拳？第三拳嗎？」','他說是第二拳。兩個人對完，又打起來了。',{fight:1}],['「OK 繃貼歪了。」','你幫他貼好。他愣住，走回去的時候差點撞到牆。',{odd:2,fr:1}],['「今天只打球。」','他想了一下：「好，今天只打球。」',{tr:4}]],
 ['mem','gr','兩隊排隊敬禮，對面有三個人看到你就往後站。主審小聲說：「拜託，今天不要。」',['對他們微笑','對面全部低頭看鞋子，有一個人的鞋帶根本沒掉。',{slow:1,odd:1}],['捲袖子','你只是很熱，可是對面已經全部衝出來了。',{fight:1}],['跟主審保證','主審把你的保證寫在紙上，還要你簽名。',{tr:3}]],
 ['rvp','rv','{rv}經過你身邊：「你守這裡喔？難怪大家都往這裡打。」',['「你打過來試試看。」','下一球他真的往你這邊打，被你接住了。兩個人都裝作沒事。',{out:1,rel:1}],['推他一下','他也推你一下，然後就有十八個人在推。',{fight:1,rel:-2}],['假裝沒聽到','「喂，我知道你有聽到！」他喊了兩局。',{rel:-1,tr:2}]],
 ['rvs','rv','兩邊的人都站起來了，{rv}走到最前面，擋在你和他的隊友中間：「這傢伙的事，我自己處理。」',['「好，就我們兩個。」','你們兩個互相瞪了一分鐘，然後都說改天。隊友很失望。',{rel:2,odd:1}],['「一起來比較快。」','{rv}嘆了一口氣，把帽子交給裁判保管。',{fight:1,rel:-1}]],
 ['rvt','rt','對面有人笑你，{rv}先站起來了：「只有我可以笑他。」',['跟他一起走過去','你們第一次往同一個方向走，對面有點害怕。',{fight:1,rel:2}],['「我不用你幫忙。」','「誰幫你？我是自己想站起來。」他又坐下了。',{rel:-1}],['拿一瓶水給他','他接過去，喝完才說水太冰。',{rel:2,tr:2}]],
 ['bro','bro','對面有人指著你罵。{b}把手套脫下來：「上次是我先衝，這次也是我。」',['「一起。」','你們跑出去的時候，步伐一模一樣。',{fight:1,fr:1}],['「這次換我講。」','你講了三句話，對面的人回去查字典。',{ab:'talk',fr:1}],['拉住他','{b}：「好吧，那你要請我吃消夜。」',{tr:4,eat:1}]],
 ['uk','uk','你只是要去撿球，主審看到你走過來，往後退了三步，還把護具又綁緊一次。',['「辛苦了。」','主審點頭點了很久，下一球判得特別慢。',{tr:3}],['突然跳一下','主審躲到捕手後面。捕手也在找地方躲。',{odd:2,ab:'fake'}],['幫他把球擦乾淨','他拿著球，看起來快哭了。',{odd:1,ab:'eye'}]],
 ['ex','ex','{o}以前跟你同隊，被你揍過。他把袖子拉起來：「這個疤，你還記得嗎？」',['「記得，那天下雨。」','他沒想到你真的記得，兩個人聊到換局。',{fr:1,odd:1}],['「那是你自己撞到門。」','他想了一下，好像真的是。還是很生氣。',{fight:1}],['跟他說對不起','{o}：「你講真的？」他花了一整場才相信。',{tr:4,ab:'cap'}]]];

/* ==================== 文字：宿敵說的話 ==================== */
const SAY={
 win:['{rv}：「今天的風向怪怪的。」','{rv}經過你旁邊，小聲說：「那球打得不錯。」然後走得很快。','{rv}：「讓你一次，下次要還。」','{rv}把比分寫在手套裡面，寫得很用力。','{rv}：「我今天鞋帶沒有綁好。」他的鞋帶是黏的。'],
 lose:['{rv}：「我連熱身都還沒做完。」','{rv}：「你回家可以說，你今天跟我打過球。」','{rv}在對面比了一個「二」。你想了整晚，不知道是什麼意思。','{rv}：「這樣就結束了？我還想再打。」','{rv}：「進步一點點了啦。一點點。」'],
 draw:['{rv}：「平手？那要比誰先回到家。」','{rv}：「這樣不行，明天再打一次。」'],
 aw:['{rv}拿到{t}，寄了一張簽名照給你，背面寫：「不用謝。」','{rv}拿到{t}，把獎盃放在你們隊的遊覽車前面，拍完照才拿走。','{rv}拿到{t}，打電話問你家電視有沒有壞掉，怕你沒看到。'],
 mine:['你拿到{t}。{rv}說，今年評審的眼睛都很累。','你拿到{t}。{rv}：「喔，那個獎喔，我今年沒有要拿。」','你拿到{t}。{rv}送花來，卡片上寫：「花是打折的。」']};

/* ==================== 文字：變強（U）和退步（D） ==================== */
const U={
 pow:['{m}：「你最近打的球，外野手都開始往後站了。」','{m}撿球撿到一半：「以前沒有滾這麼遠啊。」','{m}：「你是不是偷吃我的便當？球飛得好遠。」'],
 bat:['{m}：「以前你會揮空的球，現在都打得到了。」','{m}：「你的球棒最近很聽話。」','對面捕手嘆了一口氣，說你越來越難三振。'],
 eye:['{m}：「你剛剛沒揮那顆，連我都以為是好球。」','你說那顆是壞球，主審想了一下，點點頭。','{m}：「你上個月還會追著壞球跑。」'],
 ctl:['{m}蹲著接球：「我今天手套都沒有動。」','{m}：「以前接你的球要穿跑鞋，現在可以穿拖鞋。」','牛棚的牆壁鬆了一口氣，你已經很久沒有打到它了。'],
 spin:['{m}：「你今天的球，比上個月更會轉彎。」','{m}接完球一直甩手：「這球會咬人。」','打者揮完棒還在看球棒，懷疑上面有洞。']};
const DN={
 pow:['{m}：「奇怪，這球去年會出去的。」','外野手往前走了三步，你覺得有點受傷。'],
 bat:['{m}：「你最近是不是在跟空氣打架？」','打擊教練看你練習，看到一半去買咖啡。'],
 eye:['{m}：「剛剛那顆離本壘板很遠耶。」','你跟主審說那是壞球，主審說那是鴿子。'],
 ctl:['{m}開始戴著面罩看你練投。','牛棚的牆壁又開始緊張了。'],
 spin:['{m}：「你最近的球很誠實，都直直來。」','打者跟你說謝謝，你不太想回。']};
const FLAT=['{m}看著你的手套：「還是跟新的一樣耶。」','教練翻了翻今年的紀錄本，你那一頁很乾淨。','{m}：「你今年跟去年一樣，連襪子都一樣。」'];
// 職棒季中，教練照目前的表現說明年會怎樣
const PACE={pow:'「再這樣打下去，明年外野要多裝一層網子。」',bat:'「照這樣打，明年投手會討厭你。」',eye:'「你選球越來越像主審了，繼續。」',ctl:'「照這樣投，明年捕手可以坐著接。」',spin:'「你的球越來越會轉，繼續練。」',dn:'「最近沒什麼動靜喔。再這樣下去，明年身體會忘記怎麼打球。」'};
const FT=['剛學會捲袖子','走廊清道夫','夜市保鑣','板凳先鋒','休息室之王','聯盟門神','活著的傳說'];

/* ==================== 小工具 ==================== */
const Z=()=>K.Z,HS=()=>Z().stage==='hs',PRO=()=>Z().stage==='pro',h=(...a)=>K.hash(Z().id+'sg'+a.join('/'));
const S=()=>Z().sg||={rv:null,q:[],ch:[],pl:null,log:[],vs:{},gr:{},f:null,no:0,bt:0,sr:0},R=()=>Z()?.sg?.rv;
const age=()=>PRO()||Z().stage==='ret'?Z().age:HS()?15+Z().y:19,when=()=>HS()?'高'+'一二三'[Z().y-1]:Z().py?'職棒第 '+Z().py+' 季':'高三';
const log=(x,a=age())=>{const L=S().log;if(!L.some(q=>q[1]===x))L.push([a,x]);if(L.length>60)L.splice(8,1)},once=(k,x)=>{const s=S();if(!s.ch.includes(k)){s.ch.push(k);if(x)log(x);return 1}return 0};
const mateN=()=>{const r=R(),L=Z().mates.filter(m=>m.a<2&&m.n!==r?.n);return pick(L.length?L:Z().mates).n};
const fill=(t,o={})=>t.replace(/\{(\w+)\}/g,(_,k)=>o[k]??(k==='m'?mateN():k==='me'?Z().me.n:k==='rv'?R()?.n||'那個人':k==='c'?K.coach():k==='h'?hsN():''));
const hsN=()=>(S().hm||[]).find(m=>m.bro)?.n||S().hm?.[0]?.n||'阿國',key=i=>HS()?'h'+i:Z().T?.[i]?.f||''+i;
// 故事頁：t 標題、x 幾段話、o 選項、b 按鈕、m 表情
const put=(t,x,o)=>S().q.push({t,x:[].concat(x).filter(Boolean),...o});
const event=(t,e,o={})=>{const m=mateN(),x={m,o:'對手',c:K.coach(),...o};put(t,fill(e[1],x),{o:e.slice(2).map(q=>[fill(q[0],x),fill(q[1],x),q[2]]),e:{x}})};
// 一輩子只發生一次的事件：還有沒看過的才會回傳
const left=(tag,L)=>{const s=S(),A=L.filter(e=>!s.ch.includes(tag+e[0]));if(!A.length)return null;const e=A[tag==='v'||tag==='r'?Math.random()*A.length|0:0];s.ch.push(tag+e[0]);return e};
const draw=(tag,L)=>{const s=S();let A=L.filter(e=>!s.ch.includes(tag+e[0]));if(!A.length){s.ch=s.ch.filter(c=>!L.some(e=>c===tag+e[0]));A=L}const e=pick(A);s.ch.push(tag+e[0]);return e};

const tell=(t,e)=>e&&event(t,e);

/* ==================== 宿敵 ==================== */
// 高中在別校的第四棒，職棒是 T 的第幾隊
const team=()=>{const r=R(),z=Z();return!r||r.out?-1:HS()||!z.ros?r.sc:z.ros.findIndex(L=>L.includes(r.n))},is=(i,n)=>!!R()&&n===R().n&&team()===i,mate=()=>PRO()&&team()===K.mi();
const teamN=()=>{const i=team();return i<0?'':HS()?K.SC[i].n:Z().T[i].n},good=()=>R().rel>=CFG.rel,bad=()=>R().rel<=-CFG.rel;
const rel=n=>{const r=R();if(r)r.rel=cl(r.rel+n,-8,8)};
function born(){const z=Z(),s=S();if(s.rv||!z.me)return;const mk=(n,sc,met)=>s.rv={n,sc,w:0,l:0,d:0,rel:0,aw:[0,0],last:null,met,out:0,end:Math.round(CFG.end[0]+h('end')*(CFG.end[1]-CFG.end[0]))};
  log(`進入${K.SC[z.sc].n}棒球隊，背號 ${z.me.no} 號`,16);
  if(HS()){const L=K.SC.map((_,i)=>i).filter(i=>i!==z.sc),sc=L[h('rvs')*L.length|0];mk(K.crewOf(sc)[3],sc,0)}
  // 舊存檔已經在打職棒，從別隊找一個第四棒，說是高中就認識的
  else if(PRO()&&z.ros){const L=z.T.map((_,i)=>i).filter(i=>i!==K.mi()&&!z.fe[z.ros[i][3]]),i=L[h('rvs')*L.length|0]??(K.mi()+1)%12;mk(z.ros[i][3],-1,1);if(s.rv.end<=z.age)s.rv.end=z.age+2;news(fill('{rv}在雜誌上說，他從高中就把你當成宿敵'));log('成為職棒球員',19)}
  // 舊存檔已經發生過的第一次，不要再說是第一次
  if(z.tot.hr)s.hr1={};if(z.tot.ej)s.ej1='上次';if(z.tot.bw+z.tot.bl)s.ch.push('bb1');if(z.tot.uk)s.ch.push('uk1');s.bt=CFG.fight.filter(x=>fights()>=x).length}
// 抽籤：高一第一盃、高二第二盃各碰一次，高三最後一盃的最後一場一定是他
function cup(op,c){born();const r=R(),z=Z();if(!r||!HS())return op;const L=op.filter(i=>i!==r.sc),rest=K.shuf(K.SC.map((_,i)=>i).filter(i=>i!==r.sc&&i!==z.sc&&!L.includes(i)));while(L.length<op.length)L.push(rest.pop());const at=!r.met&&c===(z.y===1?0:1)||c===z.y-1?z.y===3&&c===2?4:3:-1;if(at>=0)L[at]=r.sc;return L}
// 選秀後真的進到那一隊；和你同一隊也可以
function toPro(){const z=Z(),s=S(),r=s.rv;s.hm=z.mates.map(m=>({n:m.n,bro:m.bro||0,foe:m.foe||0}));if(!r)return;const d=z.draft?.L.find(p=>p.rv),me=z.T.findIndex(t=>t.f===z.club);let i=d?z.T.findIndex(t=>t.f===d.f):-1;if(i<0)i=pick(z.T.map((_,k)=>k).filter(k=>k!==me));
  const used=new Set(z.ros.flat());z.ros.forEach(L=>L.forEach((n,k)=>{if(n===r.n){const x=NM.find(q=>!used.has(q)&&q!==z.me.n)||n+'二號';used.add(x);L[k]=x}}));
  const no=i===me?K.F8.indexOf(z.me.pos):-1;z.ros[i][[3,2,4,5].find(k=>k!==no&&!z.fe[z.ros[i][k]])??3]=r.n;delete z.fe[r.n]}
const perf=g=>{const t=g.t;return!g.in&&!t.pa||Z().bn?(t.bw?3:1):t.hr||t.h>1||t.sp>1||g.first&&g.pos==='P'&&g.th<=2?2:!t.h&&!t.bb&&!t.sp?0:1};
// 自己和他打完一場。第一次見面和高中最後一次會變成故事頁，其他時候是一句話
function met(g,w,d){const r=R(),s=S(),z=Z();if(!r||g.opp!==team())return'';const even=g.us===g.th,first=!r.met;r.met=1;if(d||even)r.d++;else w?r.w++:r.l++;const near=even||r.w===r.l&&Math.abs(g.us-g.th)<2,last=HS()&&z.y===3&&z.cp?.show;
  if(g.t.bw||g.t.bl)rel(-1);
  if(first){const p=perf(g);log(`遇見宿敵${r.n}，${K.SC[r.sc]?.s||''}的第四棒`);put('那個人',[`比賽打完，${teamN()}的第四棒走到你面前。他是同年級，全校的看板都是他的臉。`,`${r.n}：「你就是剛剛那個人？記住我的名字，${HS()&&z.y<3?'明年':'職棒'}還會見面。」`,r.n+'：「'+['你們學校真的找不到其他人了嗎？','下次可別讓我失望。','看來今年有個值得注意的對手。','你是來打球的，還是來打架的？我記住你了。'][p]+'」'],{m:'smirk',o:[[`「我叫${z.me.n}，你也記好。」`,r.n+'唸了一次你的名字，唸對了。',{rel:1}],['「你誰？」',r.n+'指著看板。看板上的他也在指你。',{rel:-1,ab:'talk'}],['點點頭，去搬球具','他在原地站了一下，好像還有話要說。',{tr:2}]]})}
  if(last){const x=near?'我們還沒分出勝負，職棒再繼續。':w?'這次算你厲害，但我們職棒見。':'高中三年，你還是沒贏過我。';log(`高中最後一次對上${r.n}，${g.us} 比 ${g.th}`);put('最後一次高中對決',[`${g.us} 比 ${g.th}。看台的人走光了，${r.n}還站在本壘旁邊。`,`${r.n}：「${!near&&!w&&r.w?'高中最後一場，是我贏。':x}」`],{m:w?'happy':'normal',o:[['伸出手','他握了，握得很大力，兩個人都沒有喊痛。',{rel:2}],['「到時候不要哭。」','「你才不要。」他轉過去，擦了一下臉，說是流汗。',{rel:1,ab:'talk'}],['先走一步','你走到校門口，聽到後面有人喊：「喂！職棒見！」',{rel:-1}]]})}
  const L=r.last;r.last={w:near&&even?2:w?1:0,us:g.us,th:g.th,t:when()};if(first||last)return'';if(once('rv1'+z.stage))log(`${PRO()?'在職棒':'再次'}對上${r.n}，${even?'平手':w?'贏了':'輸了'}`);
  let t=fill(fresh(even?SAY.draw:w?SAY.win:SAY.lose));if(!even&&L&&L.w<2&&L.w!==(w?1:0)&&Math.random()<.5)t+=w?`（${L.t}你輸他 ${L.us}：${L.th}，這次討回來了）`:`（${L.t}你才贏他 ${L.us}：${L.th}）`;return'⚡ '+t}
const tally=()=>{const r=R();return r.w+r.l+r.d?`對上他，你贏 ${r.w} 場、輸 ${r.l} 場${r.d?`、平手 ${r.d} 場`:''}`:'還沒有正面交手過'};
const card=()=>{const r=R();if(!r?.met)return'';return`<h3>宿敵</h3><div class="nw"><span>⚡ ${r.n}，${r.out?r.out+' 歲退休了':teamN()+(mate()?'，現在是你的隊友':'第四棒')}</span><span>${tally()}</span>${r.aw[0]+r.aw[1]?`<span>個人獎：你 ${r.aw[0]} 座，他 ${r.aw[1]} 座</span>`:''}<span>${good()?'嘴巴很壞，不過你們都把對方當一回事':bad()?'看到對方就想翻桌':'誰也不服誰'}</span></div>`};

/* ==================== 變強、退步 ==================== */
const KEYS=['pow','bat','eye','ctl','spin'],mine=()=>KEYS.filter(k=>!/ctl|spin/.test(k)||Z().me.pos==='P'||(Z().gr?.r.ctl||0)>1);
// 只講變化最大的那一項，講完就記住現在的程度。all 是年末
function feel(all){const z=Z(),s=S(),a=z.ab;s.f||={};for(const k of KEYS)if(!(s.f[k]>=0))s.f[k]=a[k];const q=all?.7:1,L=mine().map(k=>[k,a[k]-s.f[k]]).filter(([,d])=>d>=CFG.up*q||d<=-CFG.down*q).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1])).slice(0,all?2:1);
  for(const[k]of all?KEYS.map(k=>[k]):L)s.f[k]=a[k];return L.map(([k,d])=>(d>0?'📈 ':'📉 ')+fill(fresh((d>0?U:DN)[k])))}
// 職棒第 10、20 場左右，教練照目前的表現講一句
function pace(){const z=Z(),s=S(),q=Math.floor(z.g/10);if(!PRO()||!q||q>2||s.pc===z.py+'/'+q||z.ph!=='reg')return'';s.pc=z.py+'/'+q;const T=K.SK.trend(),b=mine().map(k=>[k,T[k]]).sort((x,y)=>y[1]-x[1])[0];return b[1]>2?'📈 '+K.coach()+'：'+PACE[b[0]]:b[1]<-2&&!z.bn?'📉 '+K.coach()+'：'+PACE.dn:''}

/* ==================== 打架 ==================== */
const booked=()=>Z().pp?.at(-1)?.y===Z().py,lineN=()=>Z().sx?.[K.mi()]?.[Z().me.n]?.bw||0;
const fights=()=>{const z=Z();return!z.car?z.tot.bw:Math.max(z.tot.bw,(z.hs?.bw||0)+(z.car.me?.bw||0)+(booked()?0:lineN()))};
const goal=()=>{const n=fights(),t=CFG.fight.findIndex(x=>n<x);if(!n&&!Z().bn)return'';return`<div class="nw"><span>🥊 生涯打贏 ${n} 場架${S().bt?'，大家叫你「'+FT[S().bt-1]+'」':''}</span><span>${t<0?'已經沒有人敢站在你對面了':`再贏 ${CFG.fight[t]-n} 場，就是「${FT[t]}」`}</span></div>`};
function brawl(){const s=S(),L=[],n=fights();while(s.bt<CFG.fight.length&&n>=CFG.fight[s.bt]){s.bt++;const t=FT[s.bt-1];for(const m of Z().mates)m.f=Math.min(6,m.f+.5);K.trust(3);L.push(`🥊 打贏第 ${CFG.fight[s.bt-1]} 場架，大家開始叫你「${t}」，隊友更挺你了`);log(`打贏第 ${CFG.fight[s.bt-1]} 場架，變成「${t}」`)}return L}
// 最近過的是哪一種日子
function kind(){const z=Z(),P=(z.pp||[]).slice(-2),pf=P.length?P.reduce((a,x)=>a+x.pf,0)/P.length:30,bw=P.length?P.reduce((a,x)=>a+(x.L.bw||0),0)/P.length:0;return fights()>=CFG.kind.bw&&(z.bn||bw>=CFG.kind.per&&pf<CFG.kind.star)?'thug':pf>=CFG.kind.star?'star':pf>=CFG.kind.ok?'ok':'low'}
// 比賽中的突發事件，要不要換成球場衝突。回傳 {id, m, o}
function clash(g){const z=Z(),s=S();if(g.cl||g.pk||g.star||Math.random()>=(z.bn?CFG.clash.bn:HS()?CFG.clash.hs[z.y-1]:CFG.clash.pro))return 0;g.cl=1;const C=K.crewG(g).slice(0,9),bro=z.mates.find(m=>m.bro&&g.line.concat(g.bench).includes(m.n)),old=C.find(n=>z.fe?.[n]?.bad>0),G=s.gr[key(g.opp)],rv=R()?.met&&!R().out,
   ok={any:1,gr:!!G,rv:rv&&team()===g.opp,rt:rv&&mate(),bro:!!bro,uk:z.tot.uk>0,ex:!!old},fit=c=>c[0]==='hbp'?g.half&&!z.bn:c[0]==='slide'||c[0]==='rvp'?!g.half&&!z.bn:1,
   sp=CLASH.filter(c=>c[1]!=='any'&&ok[c[1]]&&fit(c)&&!s.ch.includes('c'+c[0])),c=draw('c',sp.length&&Math.random()<.6?sp:CLASH.filter(c=>c[1]==='any'&&fit(c)));return{id:'c'+c[0],x:{...(c[1]==='ex'?{o:old}:G&&C.includes(G.n)&&c[1]==='gr'?{o:G.n}:{}),b:bro?.n||'',rv:R()?.n||''}}}

/* ==================== 一場比賽之後 ==================== */
// 回傳最多三句，前面的比較重要
function after(g,w,d){const z=Z(),s=S(),t=g.t,L=[];if(g.pk||g.star)return'';born();const k=key(g.opp),v=s.vs[k],r=met(g,w,d),o=K.them(g).s;if(r)L.push(r);L.push(...brawl());
  if(t.bw+t.bl){s.gr[k]={n:s.gr[k]?.n||K.crewG(g)[Math.random()*6|0],c:(s.gr[k]?.c||0)+1,t:when(),s:o};once('bb1','第一次板凳清空，對手是'+o)}if(t.uk)once('uk1','第一次揍主審，主審到現在還記得');
  if(t.hr&&!s.hr1){s.hr1={o,t:when()};log(`打出生涯第一支全壘打，對手是${o}`);L.push(fill('⚾ 你的第一支全壘打！{m}把球撿回來，在上面寫了日期。'))}
  L.push(...feel());const p=pace();if(p)L.push(p);
  if(!L.length&&Math.random()<CFG.mem){const M=[],f=s.hr1;if(t.hr&&f?.o&&f.t!==when())M.push(`{m}：「跟你${f.t}打${f.o}的那支一樣遠。」`);if(w&&v&&!v.w)M.push(`${v.t}輸給他們 ${v.us}：${v.th}，這次終於討回來了。`);if(!w&&!d&&v?.w)M.push(`{m}：「${v.t}我們明明贏他們 ${v.us}：${v.th}的啊。」`);if(t.h&&s.no>2)M.push(`你已經 ${s.no} 場沒有安打了。站上壘包的時候，{m}在休息區跳到帽子掉下來。`);
    const b=z.mates.find(m=>m.bro),e=z.mates.find(m=>m.foe);if(t.bw&&b)M.push(b.n+'：「剛剛我有衝第一個喔，你有看到嗎？」');if(t.ej&&s.ej1&&s.ej1!==when())M.push(`警衛幫你開門：「又是你。${s.ej1}那次之後，我就把鑰匙放在口袋了。」`);if(e&&w)M.push(e.n+'跟大家擊掌，走到你面前的時候假裝在擦手。');if(M.length)L.push(fill(pick(M)))}
  if(t.ej&&!s.ej1){s.ej1=when();log('第一次被趕出球場，在更衣室聽完比賽')}if(t.pa)s.no=t.h?0:s.no+1;if(!d)s.vs[k]={w:w?1:0,us:g.us,th:g.th,t:when()};return L.slice(0,3).join('</span><span>')}
// 自動打的那幾場打完：有話就放進消息
function skipped(){born();for(const x of[...brawl(),...feel(),pace()].filter(Boolean).slice(0,2).reverse())news(x)}

/* ==================== 一年結束 ==================== */
function year(A){born();const s=S(),r=R(),L=[];s.ch=s.ch.filter(k=>!CLASH.some(c=>c[1]!=='any'&&k==='c'+c[0]));// 特別的衝突一年最多一次
  if(r&&A){let a=0,b=0,t='',q='';for(const c of A.cats){const x=c.top[0];if(!x)continue;if(x.me){a++;q||=c.n}else if(is(x.i,x.n)){b++;t||=c.n}}r.aw[0]+=a;r.aw[1]+=b;if(r.met){if(b)L.push('⚡ '+fill(fresh(SAY.aw),{t}));if(a)L.push('⚡ '+fill(fresh(SAY.mine),{t:q}))}}
  const f=feel(1);L.push(...(f.length?f:[fill(fresh(FLAT))]));s.yl=L.slice(0,3)}
const yearBox=()=>S().yl?.length?`<div class="nw">${S().yl.map(x=>`<span>${x}</span>`).join('')}</div>`:'';
// 高中畢業
function graduate(){const z=Z(),s=S(),b=z.mates.find(m=>m.bro),e=z.mates.find(m=>m.foe||m.bad>1||m.a>=3);log('高中畢業',18);put('畢業',['你最後一次把高中的球衣穿在身上。領口已經鬆了，背號也掉了一個角。',`老K教練把每個人的帽子拿起來，拍一拍，再戴回去。輪到你的時候，他說：「以後不管你有沒有成為職棒球員，都別忘記這裡。」`,b?b.n+'：「以後不能一起練球了，還真有點不習慣。」':z.mates[0].n+'把第一天的那支掃把送給你，上面有全隊的簽名。',e&&e!==b?e.n+'：「雖然以前很想揍你，但畢業了還是有點捨不得。」':'',s.sr>0?'學弟哭得最大聲：「學長，你教我的我都記得！」你想不起來你教了什麼，可是你也哭了。':s.sr<0?'學弟們排成一排：「學長慢走！」喊得很整齊，好像練習很久了。':'學弟把你的櫃子擦乾淨，說不會讓別人用。','你走出校門，又走回去，把球場的燈關掉。'],{m:'sorry',b:'把帽子戴好'})}

/* ==================== 選秀 ==================== */
const draftSay=p=>`${p.n}被選走了！他經過你的時候說：「我先走一步了，別讓我等太久。」`;
function stageSay(){const z=Z(),r=R(),d=z.draft;if(!r||!d)return'';const i=d.L.findIndex(p=>p.rv),m=d.L.findIndex(p=>p.me);if(i<0||m<0)return'';return r.n+'：「'+(d.L[i].f===d.L[m].f?'不是吧？以後每天都要看到你？':i>m?'你最好不要以為這樣就贏了。':'職棒見，希望你到時候還能打。')+'」'}
const missSay=()=>R()?`${R().n}傳訊息來：「不要就這樣放棄，我還等著跟你比賽。」`:'';

/* ==================== 章節：什麼時候發生 ==================== */
const past=()=>{const s=S(),o=[];if(s.hr1?.o)o.push(`${s.hr1.t}打${s.hr1.o}的第一支全壘打，球還放在你的書桌上。`);if(s.ej1&&s.ej1!=='上次')o.push(`${s.ej1}第一次被趕出場的事，阿嬤到現在還會講給鄰居聽。`);const c=Z().tro.filter(t=>/冠軍$/.test(t.n)&&!/大賽/.test(t.n));if(c.length)o.push(`${c.at(-1).n}的照片掛在牆上，你站在旁邊，還閉眼睛。`);return o};
const CH={
 h1(){const z=Z(),a=z.mates[0].n,n=z.me.no;put('第一章　新來的',[K.SC[z.sc].n+'，開學第一天。教練唸完新隊員的名字，全隊一起轉過來看你的背號。',n===1?a+'：「1 號？你很有自信喔。」':n===4?a+'：「4 號？不吉利啦！」':n===87?'全隊笑到教練吹哨子。教練自己也笑了，所以哨子吹得斷斷續續。':n===0?a+'：「0 號是還沒印好嗎？」':a+'：「新來的，掃地具在後面。」','你十六歲。你還不知道，有些人會陪你走很久，有些人會跟你打很久。'],{b:'去拿掃把'})},
 h2(){const z=Z();put('第二章　學弟來了','新的一年級站成一排，有人小聲叫你「學長」。你回頭看了一下，後面沒有別人。',{b:'應該是在叫我'});event('學長',z.bn||z.st&&z.trust<K.CFG.trust.start?JB:z.tot.bw>=3?JF:pick(JR))},
 h3(){const z=Z(),b=z.mates.find(m=>m.bro);put('第三章　最後一個夏天',['今年輪到你坐遊覽車最後一排。以前覺得很遠的事，現在每一件都是最後一次。','教練練完球沒有馬上走：「畢業以後想做什麼，要開始想了。」看台上有幾個穿西裝的人，手裡都拿著筆記本。',b?b.n+'說，不管以後在哪裡，今年先一起打完。':'隊友說，不管以後在哪裡，今年先一起打完。',...past().slice(0,1)],{b:'最後一年，走吧'})},
 p1(){const z=Z(),r=R(),t=K.club(z.club).n;log(z.pick&&!z.back?`職棒選秀，第 ${z.pick.r} 輪第 ${z.pick.k} 順位加入${t}`:`通過測試會，加入${t}`,19);put('第四章　職棒報到',[t+'的宿舍，兩張床，一台會叫的冷氣。你把行李放下來，才發現全隊的行李都放在你旁邊。',!z.pick||z.back?'你是從測試會考進來的，球衣上的名字是用奇異筆寫的。你覺得很帥。':'你把選秀那天的球衣掛起來，看了很久才睡。',mate()?'':r?`${r.n}加入了${teamN()}。報紙把你們兩個放在同一頁，你的照片小一點點。`:''],{b:'走進休息室'})},
 p8(){const k=kind(),z=Z(),T={star:['你二十六歲，小朋友在路邊學你的動作。球團把你的照片掛在球場外面，大到蓋住一整排窗戶。','裡面的人說，現在辦公室很暗，不過很光榮。'],ok:['你二十六歲。沒有太多人喊你的名字，可是名單上每天都有你。','早餐店老闆記得你要加辣，教練記得你不會遲到。你覺得這樣的日子很好。'],low:['你二十六歲。坐在板凳上的時間，比站在場上的時間多。','{m}把瓜子分你一半：「急什麼，球季很長。」你看著場上，手一直握著球棒。'],thug:[`你二十六歲，打贏 ${fights()} 場架。別隊開會的時候，有一頁專門在講你。`,'先發名單上不一定有你，可是休息室的門，都是你走進來才算開場。']}[k];put('第五章　你的日子',T.map(x=>fill(x)),{b:'繼續過日子',m:k==='low'?'sorry':'smirk'})},
 p12(){const z=Z(),s=S(),r=R(),H=(s.hm||[]).slice(0,3),b=(s.hm||[]).find(m=>m.bro),W=['去年退休了，在賣蔥油餅','改行開計程車，後照鏡掛著一顆棒球','還在打球，在很遠的球隊','回母校當教練，罵人的話跟老K教練一樣'];
  put('第六章　三十歲',['母校請你回去。球場變小了，還是你變大了，你分不出來。','走廊上有一張照片，是你們那一屆。每個人都很瘦，每個人都在笑，有一個人閉著眼睛，是你。','老K教練的頭髮全白了。他看了你很久：「當年你還是個什麼都不懂的小鬼，現在也變成老鳥了。」','他還是叫你去跑操場。你跑了一圈，沒有人笑。'],{b:'去找以前的人'});
  put('三十歲的聚餐',[...H.map((m,i)=>`${m.n}${W[Math.floor(h('w',m.n)*W.length)]}。`),b?`${b.n}舉起杯子：「我們那時候，還真的以為會一直一起打球。」大家都沒有說話，然後一起笑出來。`:'大家聊到很晚，講的都是同樣那幾件事，每一次都還是很好笑。',r?.met?`門口有人探頭進來，是${r.n}。他說只是路過。他坐下來，看著牆上的日曆：「我們好像真的老了。」`:''],{o:r?.met&&!r.out?[['「你第一次跟我講話，講的是什麼？」',`${r.n}：「叫你記住我的名字。」你說：「我記住了。」`,{rel:2}],['「老的是你。」','「你的膝蓋剛剛有叫。」「那是椅子。」你們吵到店家打烊。',{rel:1,odd:1}]]:undefined,b:'下次再約'});log('三十歲，回母校看老K教練')},
 p17(){const k=kind();put('第七章　還不想走',['你三十五歲。早上起床，膝蓋比鬧鐘先叫。','跟你同一年進來的人，剩下沒幾個了。'+(k==='thug'?'現在年輕人要打架以前，會先來問你可不可以。':k==='star'?'年輕投手說，他小時候的書桌上貼著你的卡片。':'總教練問你還打不打，你說：「球還打得到，為什麼不打？」'),...past().slice(0,1)],{b:'再打一年看看'})}};
// 每一季的事件：新人生活、宿敵、你的路線、老將
function plan(){const z=Z(),y=z.py,L=[];if(y===1)L.push([3,'rk'],[12,'rk'],[21,'rk']);if(y===2)L.push([3,'rk'],[15,'rk']);L.push([y===1?18:9,'rv']);if(y>2)L.push([15+(Math.random()*6|0),z.age>=35&&(z.age-35)%2===0?'old':z.age>=26&&z.age<35||kind()==='thug'?'kd':z.age>=35?'old':'']);return L.filter(x=>x[1]).sort((a,b)=>a[0]-b[0])}
// 感情、好兄弟、換隊有變化時記到「你的故事」
function watch(){const z=Z(),s=S(),l=z.love;if(l?.st!==undefined){const p=s.lv||={st:0,n:''};if(l.st&&(!p.st||p.n!==l.n)){if(p.st)log(`和${p.n}分手`);log(`開始和${l.n}交往`)}else if(p.st&&!l.st)log(l.pal?`畢業了，和${p.n}暫時分開`:`和${p.n}分手`);if(l.st===3&&p.st!==3)log(`和${l.n}結婚`);s.lv={st:l.st,n:l.n}}
  const b=z.mates.find(m=>m.bro),e=z.mates.find(m=>m.foe);if(b)once('bro1',b.n+'變成你的好兄弟');if(e)once('foe1',e.n+'變成你的死對頭');if(PRO()){if(s.cb&&s.cb!==z.club)log('換到'+K.club(z.club).n);s.cb=z.club}}
function tick(){const z=Z();if(!z?.me||z.G||!/^(hs|pro)$/.test(z.stage)||PRO()&&!/reg|po/.test(z.ph))return;born();const s=S(),r=R();watch();if(!s.f)feel();if(s.q.length)return;
  const id=HS()?'h'+z.y:'p'+z.py;if(CH[id]&&!s.ch.includes(id)){s.ch.push(id);if(!z.g||id==='p1'&&z.g<2)CH[id]()}
  // 變成宿敵的隊友
  if(r&&PRO()&&!r.out){const m=mate();if(m&&!s.tm){log(`和宿敵${r.n}變成隊友`);r.met=1;put('隔壁的櫃子',[`你打開休息室的門，${r.n}坐在裡面。`,`${r.n}：「你怎麼又來了？」`,`${mateN()}：「你們以前認識？」`,`${r.n}：「認識，這傢伙很麻煩。」`],{m:'smirk',o:[['坐到他旁邊','他把包包移開，移了十公分。',{rel:2}],['「這句是我要說的。」','全隊開始猜你們什麼時候會打起來，有人在收錢。',{rel:-1,ab:'talk'}]]});const q=z.mates.find(x=>x.n===r.n);if(q){if(good())q.f=Math.max(q.f,3);else if(bad())q.a=Math.max(q.a,2)}}s.tm=m?1:0}
  if(s.q.length)return K.save();
  if(HS()){const p=z.cp;if(r?.met&&p&&!p.show&&p.op[p.r]===r.sc&&!z.wk&&p.r>=3&&once('pre'+z.y)){const L=r.last;put(z.y===3?'他在對面':'又見面了',[`${r.n}靠在你們學校的圍牆上，等你走過來。`,r.n+'：「'+(z.y===3?'高中最後一次了。':'去年那場比賽，我到現在還記得。')+'」',r.n+'：「'+(z.y===3?'不管誰贏，都不准哭。':L?.w===1?'去年只是意外，今年不會讓你這麼輕鬆。':L?.w===0?'今年還是準備輸給我吧。':'去年平手，今年一定要分出來。')+'」'],{b:'場上見'})}return K.save()}
  // 總冠軍賽碰頭
  if(z.ph==='po'&&z.po&&r&&!r.out){const f=z.po.ser[0],k=K.mi(),t=team();if(z.po.r&&f&&(f.a===k||f.b===k)&&(t===k||f.a===t||f.b===t)){if(!z.po.end&&once('fin'+z.py)){put('總冠軍對決',t===k?[`總決賽。${r.n}把手套拍了兩下，看著你：「這次總算不用互相找麻煩了，先把冠軍拿下來。」`]:[`總決賽，對面站著${r.n}。`,'高中的看台、選秀那天的西裝、每一次的比分，忽然全部想起來了。',`他今天沒有笑你，只跟你點了點頭。`],{b:'走上場'});log(t===k?`和${r.n}一起打進總決賽`:`總決賽對上${r.n}`)}
    else if(z.po.end&&s.ch.includes('fin'+z.py)&&once('fine'+z.py)){const w=z.po.champ===k;put(w?'冠軍':'差一點',t===k?[w?`${r.n}把冰水倒在你頭上，又把毛巾丟給你：「不要感冒，明年還要用。」`:`${r.n}：「是我的錯。……一半。另外一半是你的。」`]:[r.n+(w?'：「這次算你厲害，別太得意。」':'：「你看，最後還是我比較強。」')],{m:w?'happy':'sorry',o:t===k?undefined:[['「謝謝你在對面。」','他說聽不到，叫你再講一次。你沒有講。',{rel:2}],['「明年再來。」','「你最好真的來。」',{rel:1}]]})}}}
  if(z.ph==='reg'&&!z.love?.e&&!z.be?.e){if(s.pl?.y!==z.py)s.pl={y:z.py,L:plan().filter(x=>x[0]>=z.g)};const n=s.pl.L[0];if(n&&z.g>=n[0]){s.pl.L.shift();if(n[1]==='rk')tell('職棒新人',left('r',ROOK));else if(n[1]==='old')tell('老將',left('v',OLD));else if(n[1]==='kd'){const k=kind();tell({star:'大家都認識你',ok:'每天都在名單上',low:'不太順的一年',thug:'江湖地位'}[k],left('k',KIND[k].filter(e=>!/\{rv\}/.test(JSON.stringify(e))||r&&!r.out&&(!mate()||k==='star'))))}else if(r?.met&&!r.out)tell('宿敵',mate()?left('b',RVB):left('a',RVA.filter(e=>e[0]!=='a9'||z.age>=30)))}}
  K.save()}
// 休賽季：宿敵退休
function off(){const z=Z(),r=R();if(!r||r.out||z.age<r.end)return;const i=team();if(i<0)return;const m=mate(),used=new Set(z.ros.flat()),n=NM.find(q=>!used.has(q)&&q!==z.me.n)||r.n+'的學弟';K.P0.sub(i,z.ros[i].indexOf(r.n),n);r.out=z.age;log(`宿敵${r.n}先退休了`);
  put('他先走了',[r.n+(m?'把櫃子清空，走到你面前。':'傳訊息來。'),`${r.n}：「我先走一步了，你還在打啊？真辛苦。」`,good()?'過了三分鐘，又一則：「等你也退休，一起去吃飯。你請。」':bad()?'過了三分鐘，又一則：「終於不用每天看到你了。」':'你打了很多字，最後都刪掉，回了一個「喔」。',r.w+r.l+r.d?tally()+'。':''],{m:'sorry',o:[['「慢走，不送。」','他回你一張照片，是他高中的球衣，掛在牆上。',{rel:1}],['「我還沒贏夠。」','「我也是。」',{rel:2}]]})}

/* ==================== 畫面 ==================== */
V.story=()=>{const q=S().q[0];if(!q)return V[K.view='hub']();return`<h2>${q.t}</h2><div class="box sgc"><div class="fw">${fc('fs',q.r&&q.fx?.fight?'angry':q.m||'normal',184)}</div>${q.r?`<p>${q.r}</p>${q.tg?.length?`<div class="nw">${q.tg.map(x=>`<span>${x}</span>`).join('')}</div>`:''}`:q.x.map(x=>`<p>${x}</p>`).join('')+(q.o?ops('sgo',q.o.map((o,i)=>[i,o[0]]),-1,'o1'):'')}</div>${q.o&&!q.r?'':`<button class="big" data-sgn>${q.fx?.fight?'開打！':q.r?'繼續':q.b||'繼續'}</button>`}`};
const css=document.createElement('style');css.textContent='#car .sgc p{font-size:17px;line-height:1.7;font-weight:700;margin:0}#car .sgl{display:grid;gap:6px}#car .sgl span{display:grid;grid-template-columns:3.6em 1fr;gap:8px;font-size:15px;font-weight:700;border-top:2px solid #dfeaf0;padding-top:6px}#car .sgl b{font-weight:900}#car .sge{font-size:20px!important;font-weight:900!important;text-align:center}'+'@media(max-height:500px) and (orientation:landscape){#car .sgc{position:relative;padding-left:104px}#car .sgc .fw{position:absolute;left:12px;top:12px;zoom:.8}#car .sgc p{font-size:16px;line-height:1.5}}';document.head.append(css);
const fxs=f=>{if(f.rel)rel(f.rel);if(f.sr)S().sr+=f.sr};
function click(d,has){const s=Z()?.sg,q=s?.q?.[0];if(has('sgo')){const o=q?.o?.[+d.sgo];if(!o||q.r)return 1;sfx('throw');q.r=o[1];q.fx=o[2]||{};const e=q.e||{x:{m:Z().mates[0].n,o:'',c:''}},E=K.events();E.apply(e,q.fx);q.tg=E.tag(q.fx,e);K.save();K.render(1);return 1}
  if(!has('sgn'))return;s.q.shift();const f=q?.fx?.fight;K.save();if(f){const t=team();K.events().fight(f==='rv'?(t>=0&&!mate()?K.crewOf(t).slice(0,6):['隔壁老鳥','隔壁大個子','隔壁捕手','隔壁阿銘','隔壁小隊長','隔壁新人']):f);return 1}K.go(K.home0());return 1}

/* ==================== 退休 ==================== */
function retire(w){const z=Z(),s=S(),H=z.hof,r=R(),n=fights(),a=z.car?.me||{},C=CFG.hof;watch();H.bw=n;const fine=a.fn||0,bad_=z.tot.bad||0,x=n>=C.leg?0:z.seen?.length>=C.club&&bad_>=C.bad&&n>=C.min/2?1:fine>=C.fine?2:n>=C.min?0:-1;if(x>=0)H.ft=[['傳奇鬥士','你的一生充滿球場衝突，連裁判都記得你的名字。'],['更衣室災難','你走過無數球隊，留下無數仇人。'],['球場通緝犯','退休後，球團終於不用再替你繳罰款。']][x];
  log(`${z.age} 歲退休，`+{age:'打滿 45 歲，全場起立鼓掌',cut:'測試會沒有考過，把手套留在更衣室',own:'自己決定離開，揮揮手'}[w]);if(/名人堂$/.test(H.t)&&!/候補/.test(H.t))log(H.t);if(H.ft)log('進入打架名人堂：'+H.ft[0]);
  if(r?.met){const b=r.w-r.l+(r.aw[0]-r.aw[1])*2,L=[];if(r.out)L.push('你終於來了，我還以為你打算打一輩子。');else if(z.age<33)L.push('你怎麼這麼早就走了？我還沒贏夠呢。');else L.push(bad()?'終於少了一個麻煩。':'這傢伙竟然先退休了，真不甘心。');L.push(good()?'這麼多年了，沒有你在對面，我還真的不知道要跟誰比。':bad()?'終於不用再看到你了！……不過，下次吃飯你請客。':b>=3?'我這輩子最不甘心的事情，就是你真的比我強。':b<=-3?'你輸給我這麼多年，應該也習慣了吧？':'這麼多年了，沒有你在對面，我還真的不知道要跟誰比。');H.rv=L}s.q=[]}
// 退休畫面：打架名人堂、宿敵的告別、其他人的感言、你的故事
const fame=()=>{const H=Z().hof;return H.ft?`<div class="nw" style="text-align:center"><span>🥊 打架名人堂：${H.ft[0]}</span><span>${H.ft[1]}</span><span>生涯打贏 ${H.bw} 場架</span></div>`:''};
const words=()=>{const z=Z(),s=z.sg,H=z.hof,r=s?.rv,G=Object.values(s?.gr||{}).sort((a,b)=>b.c-a.c)[0];return(H.rv?`${H.rv.map(x=>`<span>⚡ ${r.n}：「${x}」</span>`).join('')}${r.w+r.l+r.d?`<span>${tally()}</span>`:''}`:'')+(G?.c>1?`<span>${G.s}的${G.n}：「我們打了 ${G.c} 次架。他現在走過來，我還是會先躲。」</span>`:'')+(s?.hm?'<span>老K教練：「高中的時候我叫他去跑操場，他現在終於跑完了。」</span>':'')};
const story=()=>{const z=Z(),s=z.sg;if(!s?.log?.length)return'';const T={};for(const t of z.tro){if(t.n==='結婚證書')continue;const a=(t.p?18:15)+t.y;(T[a]||=[]).push(t.n)}const L=[...s.log.map((x,i)=>[x[0],x[1],i]),...Object.entries(T).map(([a,n])=>[+a,'拿下'+[...new Set(n)].slice(0,4).join('、')+(new Set(n).size>4?'等獎':''),500])].map(x=>/歲退休，|名人堂/.test(x[1])?[x[0],x[1],900+x[2]]:x).sort((a,b)=>a[0]-b[0]||a[2]-b[2]);
  return`<h3>你的故事</h3><div class="sgl">${L.map(([a,x])=>`<span><b>${a} 歲</b>${x}</span>`).join('')}</div>${z.stage==='ret'?'<p class="sge">這就是你的一生。</p>':''}`};
const box=()=>card()+goal();
return{CFG,CLASH,S,team,is,cup,toPro,tick,off,after,skipped,year,yearBox,graduate,clash,fxs,click,retire,fame,words,story,box,kind,fights,put,draftSay,stageSay,missSay,get rn(){const r=R();return r&&!r.out?r.n:''},get on(){const z=Z();return!!z?.sg?.q.length&&!z.G&&/^(hs|iv|pro)$/.test(z.stage)}};
};
