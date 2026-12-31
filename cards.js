/* 生涯的事件卡：抽三張、選一張、看劇情、再做一個決定。career.js 呼叫 makeCards(K)。
   高中一年三次，跟盃賽沒有綁在一起；職棒休賽季 11、12、1 月各一次（作者定的）。
   每張是 [代號, 標題, 種類, 題目, 出現條件, [選項, 結果, 效果], …]
   文字：{m} 隊友、{c} 教練、{rv} 宿敵、{n} 交往對象。
   效果：ab 能力加多少（三圍算進一年的上限，見 skill.js）、tri 打擊或投球三項一起加、hand 打者加 bat、投手加 ctl、pu 拳頭、tr 教練信任、
   fr 幾個隊友變熟、f1 {m} 變熟、calm 最氣你的人消氣（calmN 幾個人）、an {m} 不爽、hp 感情、rel 宿敵交情、sct 球探注意、
   mo 錢（萬）、wear 身體耗損、odd 怪事、eat 偷吃、bump 頭上腫包、tire 下一場比較累、fight 馬上打一場、log 寫進你的故事，
   其他（inv 開店、house 搬家、fan 明星賽票、pit 學新球、luck 看運氣、gift 送球棒、box 練拳）在 apply()。
   畫面上不能寫能力的名稱和數值，只能用 SAY 那種說法。 */
window.makeCards=function(K){
const{X,V,HD,CL,TN,ops,fc,add,news}=K,{pick,cl,sfx,show}=X;
const CFG={hs:[3,8,13],eat:[0,250],box:2,house:2,fan:8,prize:100,sct:1,rep:3};// 高中第幾場後抽卡（再隨機加 0 到 1）、開店賺回多少、練拳卡多加多少打架、搬家後每年少累多少、冠軍遊行多幾票、格鬥賽獎金、測試表演的球探注意、最多幾張看成績的卡

/* ==================== 卡片 ==================== */
const HS=[
 ['h1','全隊集訓','變強，會累','{c}租了一間山上的民宿，說要練三天。到了才發現沒有球場，只有一片茶園。','',
  ['在茶園練揮棒','茶葉全部飛起來，老闆說這是今年最好的春茶。',{tire:1,ab:{bat:3}}],
  ['幫忙採茶','全隊採了兩百斤，手指變得超靈活。',{fr:3,tire:1,ab:{ctl:2}}]],
 ['h2','補考地獄','教練信任','你有四科要補考，{c}說沒過就不能上場。','',
  ['認真讀一個晚上','你把歷史課本背成打線，第一棒是秦始皇。四科都過了。',{tr:8}],
  ['請{m}幫你猜題','他猜的全部沒考，兩個人一起重補修。',{f1:2,tr:-4}]],
 ['h3','幫阿嬤顧攤子','人緣、打架','阿嬤要去進香，菜攤交給你三天。','',
  ['喊得比誰都大聲','整個市場都學你喊「好球」，高麗菜賣光了。',{ab:{talk:4}}],
  ['有人殺價就跟他比腕力','你贏了二十七個阿姨，第二十八個把你壓在地上。',{ab:{fist:3},pu:{d:2}}]],
 ['h4','棒球社招生','隊友感情','新生都跑去熱舞社，球隊快要湊不到九個人。','',
  ['上台表演特技接球','你接到了，也撞倒了布景。來了六個新生，都是來看布景的。',{ab:{dive:4}}],
  ['跟熱舞社交換一天','隊友學會了轉圈，現在刺殺之前都要轉一圈。',{fr:3,odd:1}]],
 ['h5','修發球機','變強或出糗','學校的發球機壞了，會往奇怪的方向噴球。','',
  ['站在前面練打','什麼方向的球你都打過了，還有一顆是從後面來的。',{bump:1,ab:{eye:3}}],
  ['拆開來修','修好了，多出三個零件。現在它只會投滑球。',{ab:{bat:2,eye:1}}]],
 ['h6','半夜的操場','打架','聽說晚上有外校的人來你們操場練球，還把壘包坐壞了。','',
  ['過去講清楚','講到一半，兩邊都把袖子捲起來了。',{tr:-2,fight:'hs'}],
  ['假裝是警衛','你拿著手電筒大喊，對方嚇到把自己的壘包也留下來。',{odd:1,fr:2}]],
 ['h7','校慶擺攤','人緣','班上決定賣烤香腸，要你負責招客人。','',
  ['一支球棒打十元','你站著讓人家丟水球，丟中送香腸。全校排隊，主任排第一個。',{fr:3,odd:1}],
  ['專心烤','每一根都很完美，因為你自己吃掉失敗的十四根。',{eat:1,ab:{pow:2}}]],
 ['h8','去別校踢館','打架','{m}說隔壁學校放話，說你們的拳頭像豆花。','',
  ['現在就去','對方在校門口排好隊等你們，還有人賣票。',{f1:1,tr:-3,fight:'hs'}],
  ['請他們吃豆花','兩校在豆花店坐了一整晚，約好明年再吵。',{fr:2,ab:{talk:2}}]],
 ['h9','跟隊友和好','消氣','更衣室裡有人把你的置物櫃用膠帶纏了十八圈。','mad',
  ['坐下來一圈一圈拆','拆到第十二圈，他過來跟你一起拆。',{calm:3}],
  ['也去纏他的','兩個櫃子黏在一起，現在你們共用一個。',{calm:2,odd:1}]],
 ['h10','流感大魔王','守備、運氣','全隊只剩五個人沒有發燒，下禮拜還有練習賽。','',
  ['五個人照打','你一個人守三個位置，跑到鞋底掉了。',{tire:1,ab:{spd:2,dive:3}}],
  ['送粥給大家','你煮的粥沒有人敢吃，不過大家都很感動，隔天嚇到退燒了。',{fr:4,ab:{cap:1}}]],
 ['h11','校刊專訪','嘴巴、名氣','校刊社要訪問你，標題已經先寫好了：「他為什麼一直被三振」。','',
  ['照著標題講','你講得太好笑，校刊加印三次。',{odd:1,ab:{talk:3}}],
  ['要求改標題','改成「他偶爾沒有被三振」。',{tr:6}]],
 ['h12','學長回來了','學新招','十年前的傳奇學長回來看練球，肚子比球袋還大。','',
  ['請他教打擊','他揮了一棒，球飛過校舍，褲子也破了。',{ab:{pow:3}}],
  ['請他教投球','他說祕訣是「不要想」。你真的沒有想，結果很準。',{ab:{ctl:3}}]],
 ['h13','便利商店打工','人緣、選球','你去便利商店打工，制服小一號。','',
  ['練習一眼看出客人要什麼','客人還沒開口，你就把茶葉蛋拿好了。',{ab:{eye:3}}],
  ['把退回來的飲料用丟的上架','每一瓶都進，店長從冰箱後面鼓掌。',{ab:{ctl:3}}]],
 ['h14','跟喜歡的人出去玩','感情','你們約好去海邊，結果下大雨。','',
  ['在便利商店躲雨','你們把每一種御飯糰都吃過一次，還排了名次。',{hp:10}],
  ['照樣去','海邊只有你們兩個和一個在釣魚的{c}。',{hp:6,tr:4}]],
 ['h15','回鄉下','身體、運氣','爺爺家沒有網路，只有一塊田和三隻鵝。','',
  ['下田幫忙','插秧插到腰直不起來，不過下盤變得很穩。',{ab:{pow:3}}],
  ['跟鵝對決','鵝贏了兩次，你贏了一次。牠們現在會跟著你走。',{ab:{spd:2},pu:{m:3}}]]];
const SUM=[
 ['s1','暑假特訓','變強，會累','你自己排了一張訓練表，從早上五點開始。','',
  ['每天照表練','第三天開始，雞是被你叫醒的。',{tri:2,tire:1}],
  ['把五點改成十點','睡飽了再練，效果也不錯。',{tri:1}]],
 ['s2','棒球夏令營','隊友、帶人','你去小學當助教，三十個小朋友全部想當投手。','',
  ['讓他們全部投','三十顆球同時飛過來，你閃掉二十九顆。',{ab:{cap:1},pu:{m:4}}],
  ['教他們撲接','家長來接的時候，認不出自己的小孩。',{ab:{dive:3,cap:2}}]],
 ['s3','電動間暑假盃','怪事','電動間辦棒球遊戲比賽，冠軍可以拿一年份的可樂。','rv',
  ['用真的球員思路打','你盜壘十次，全部出局，不過觀眾很多。',{odd:2,ab:{talk:1}}],
  ['跟{rv}組隊','他竟然也在。你們拿下冠軍，可樂一人一半，誰也沒說謝謝。',{rel:2,ab:{eye:1}}]]];
const RES=[
 ['champ','全校遊行','慶祝','校長要你坐在消防車上繞學校三圈。','',
  ['站起來揮手','揮到掉下來，救護車剛好跟在後面。',{bump:1,sct:.6}],
  ['讓{m}坐前面','他哭得比你還大聲。',{f1:2}]],
 ['champ2','獎盃不見了','慶祝','獎盃放一個晚上就不見。','',
  ['全校找','在福利社，拿去裝滷蛋了。',{fr:3}],
  ['再做一個','用鋁箔紙做的，校長到現在還沒發現。',{odd:2}]],
 ['second','差一點俱樂部','檢討','{c}把決賽最後一球放給大家看了四十次。','',
  ['看完','第四十次，你看懂投手的習慣。',{ab:{eye:3}}],
  ['把電視關掉','全隊鬆了一口氣，{c}也是。',{fr:3,tr:2}]],
 ['first','罰掃廁所','處罰','全隊掃一個月。','',
  ['比賽誰刷得亮','可以當鏡子照，你在裡面練揮棒。',{ab:{bat:3}}],
  ['躲起來','廁所只有一個門。',{tr:-5,odd:1}]],
 ['ej','寫悔過書','處罰','要寫三千字。','',
  ['認真寫','老師看到哭，念給全校聽。',{tr:8}],
  ['寫三千個『好』','老師真的數了，少一個。',{odd:2,tr:-2}]],
 ['bw','外號傳開了','打架、人緣','隔壁學校的人看到你就換邊走。','',
  ['跟他們打招呼','他們跑得更快。',{ab:{fist:3,talk:1}}],
  ['請他們喝飲料','多了七個跟班，會幫你提球袋。',{tr:2,ab:{cap:3}}]]];
const LAST=[
 ['l1','測試表演','選秀','球探只來一個小時。','',
  ['拿出全力','你打壞兩顆球和一台車的後照鏡，球探都記下來了。',{sct:'skill'}],
  ['教他們怎麼看你','你自己旁白自己揮棒，球探笑到筆掉。',{odd:1,sct:'fun'}]],
 ['l2','家庭會議','選秀','全家坐下來討論你要不要打職棒，阿嬤先敲桌子。','',
  ['我要打','阿嬤第一個舉手贊成，還問有沒有便當。',{sct:.4,tr:5}],
  ['先聽大家講','講到最後都在講你表哥。',{odd:1,ab:{eye:1}}]],
 ['l3','最後一次練習','道別','學弟把你的球棒藏起來，不想讓你走。','',
  ['跟他們再打一場','打到路燈關了才回家。',{fr:3,ab:{cap:3}}],
  ['把球棒送給他們','隔天他們打斷了，用膠帶黏好還給你。',{ab:{cap:1},gift:1,log:'把用了三年的球棒送給學弟妹'}]]];
const M11=[
 ['a1','上綜藝節目','賺錢，名氣','主持人要你矇眼打西瓜。','',
  ['真的打','你打中的是主持人的鞋子，收視率第一名。',{mo:80,odd:1}],
  ['先吃再說','你把道具吃完了，節目只好提早結束。',{mo:30,odd:2,eat:1}]],
 ['a2','去國外打冬季聯盟','變強，會累','沒有人聽得懂你說的話，你也聽不懂他們的。','',
  ['用比的','你比「盜壘」，全隊以為你要去上廁所。',{tri:2,wear:8}],
  ['學一句當地話','你學到的那句是髒話，不過大家都很喜歡你。',{tri:1,wear:5,ab:{talk:3}}]],
 ['a3','在家躺一個月','身體變好','你和沙發變成同一個形狀。','',
  ['繼續躺','送外送的人以為這裡沒有人住。',{wear:-15}],
  ['躺著練抓握','電視遙控器被你捏壞四支。',{wear:-8,ab:{pow:1}}]],
 ['a4','球迷見面會','賺錢，人緣','排隊的人從一樓排到停車場，有一半是來找廁所的。','',
  ['每一個都聊','簽到第三百個，你寫成自己的地址。',{mo:50,ab:{talk:2}}],
  ['帶{m}一起','大家都找他合照，你幫忙拍。',{mo:25,f1:2}]],
 ['a5','年終大掃除','消氣或打架','更衣室清出一箱沒有人要認的東西，裡面有你罵人的紙條。','',
  ['一張一張道歉','道歉到第九張，才發現那張是罵你的。',{calm:2,calmN:2}],
  ['貼在公布欄','大家開始互相指，最後全部捲袖子。',{tr:-4,fight:'own'}]],
 ['a6','跟球團吃尾牙','賺錢，教練','老闆說抽獎人人有獎，你抽到一台除濕機。','',
  ['上台唱歌換大獎','你唱到老闆把麥克風線拔掉，獎金照給。',{mo:60,ab:{talk:1}}],
  ['幫{c}擋酒','你擋的是青草茶，還是喝到吐。',{tr:8}]],
 ['a7','拍運動飲料廣告','賺錢，會累','導演要你連續滑壘三十次，每一次都說「再自然一點」。','',
  ['滑到他滿意','最後用的是第一次。',{mo:100,wear:5}],
  ['叫替身滑','替身長得比你帥，現在大家以為那才是你。',{mo:40,odd:1}]]];
const M12=[
 ['b1','練拳','打架變強','拳擊場年底特價，買一堂送一堂。','',
  ['進去練','',{box:1}]],
 ['b2','保養身體','可以打更久','推拿師傅看到你的肩膀，先去洗了一把臉。','',
  ['全身推一遍','你叫得整條街都聽到，隔壁以為在殺豬。',{wear:-20,mo:-20}],
  ['推完泡溫泉','泡到睡著，漂到女兒國……其實是對面的烤肉區。',{wear:-14,odd:1,mo:-20}]],
 ['b3','約會或陪家人','感情','對方說：「今年你可以有一天不要提到棒球嗎？」','',
  ['可以','你撐了四個小時，看到柳丁還是忍不住投了一顆。',{hp:12}],
  ['帶對方去打擊場','對方打得比你遠。',{hp:7,ab:{pow:1}}]],
 ['b4','開一間店','投資','{m}找你合夥開雞排店，說穩賺。','',
  ['投下去','明年開季才知道結果：有時候大賺，有時候只剩三包胡椒粉。',{mo:-100,f1:1,inv:1}],
  ['我只負責吃','你吃掉第一個月的利潤，他不敢再問你了。',{eat:1,an:1}]],
 ['b5','回高中母校','帶人，隊友','學弟妹排成兩排迎接你，看板上把你的名字寫錯。','',
  ['陪他們練球','有一個小鬼三振了你，他說會記住這一天，你也是。',{tr:2,ab:{cap:3}}],
  ['幫他們買新球具','他們把舊的手套裱框送你。',{mo:-50,ab:{cap:2},log:'回母校，幫學弟妹買了新球具'}]],
 ['b6','被拉去健身','變強，會累','新的體能教練說：「先跑五公里暖身。」','',
  ['跑完','跑完才知道他是開車跟著你。',{wear:4,ab:{spd:3}}],
  ['比腕力，輸的人跑','你輸了，跑了六公里。',{wear:4,ab:{pow:2}}]],
 ['b7','搬家','花錢，運氣','你買了離球場五分鐘的房子，窗外就是左外野。','move',
  ['自己搬','沙發卡在樓梯三天，你每天從沙發上面爬過去。',{mo:-80,pu:{m:4},house:1}],
  ['請全隊來搬','東西搬好了，冰箱也空了。',{fr:4,mo:-100,house:1}]]];
const M1=[
 ['c1','自主訓練','變強，會累','天還沒亮，球場只有你和一個掃地的阿伯。','',
  ['練到中午','阿伯看了三天，跟你說你的手肘太高。他以前是全壘打王。',{tri:2,wear:6}],
  ['跟阿伯一起掃','掃完了全場，你記得每一塊土的彈跳。',{ab:{dive:4}}]],
 ['c2','帶新人','帶人，隊友','新人叫你「前輩」，你回頭看後面是誰。','',
  ['教他打球','他學得很快，連你抓屁股的動作都學起來。',{f1:2,ab:{cap:3}}],
  ['教他打架','他第二天就去找{c}試了。',{f1:1,tr:-5,ab:{fist:3}}]],
 ['c3','跟宿敵偶遇','宿敵','你在同一間打擊場碰到{rv}，剩一個打擊區。','rv',
  ['一人一球輪流','打到老闆關燈，兩個人都說自己贏。',{rel:2,ab:{bat:2}}],
  ['先搶先贏','你們兩個卡在門口。',{rel:-2,ab:{fist:1},fight:'rv'}]],
 ['c4','練一種新球路','投手才會出現','老投手要把他的獨門球路傳給你，條件是幫他洗一個月的車。','pit',
  ['洗','他的車其實是遊覽車。球路學會了。',{ab:{spin:3},pit:1}],
  ['自己研究','你投出一種連自己都不知道會去哪裡的球。',{odd:1,luck:1}]],
 ['c5','換打擊姿勢','變強或變弱','網路影片說，換成蹲馬步的姿勢可以多打十支全壘打。','',
  ['換','前兩個禮拜你像在上廁所，第三個禮拜球開始飛了。',{ab:{pow:4,bat:-2}}],
  ['不換','你幫影片按了倒讚。',{ab:{bat:1}}]],
 ['c6','談代言','賺錢','有三家廠商找你，其中一家賣的是棺材。','',
  ['選最賺的','就是賣棺材那家。看板立在球場對面，對手看了都不太舒服。',{mo:120,odd:1,ab:{talk:1}}],
  ['選隊友也能一起用的','全隊整年都有免費襪子。',{mo:40,fr:3}]],
 ['c7','春訓迷路','怪事','你提早一天出發，結果晚了兩天到。','',
  ['跟大家說實話','你去了別隊的春訓，還打了兩場。',{odd:1,tr:-2,ab:{bat:2}}],
  ['說你在山上修行','大家相信了，還問你練了什麼。',{tr:-1,ab:{talk:3}}]]];
const PRC=[
 ['champ','冠軍遊行','慶祝','兩輛遊覽車、一座獎盃，還有一條沒有事先量過高度的路。','',
  ['把獎盃舉到最高','卡在天橋下面，遊行停了一個小時。',{odd:1,fan:1}],
  ['讓球迷摸','還回來的時候，上面多了三個便當盒。',{mo:60}]],
 ['trade','搬到新球隊','新環境','新的更衣室，新的置物櫃，裡面還有上一個人的襪子。','',
  ['先請全隊吃飯','他們吃得比舊隊友還多。',{fr:5,mo:-30}],
  ['站在門口自我介紹','你講完才發現走錯更衣室。',{odd:1,ab:{talk:2}}]],
 ['old','退休顧問','身體','有人來推銷「快樂退休套餐」。','',
  ['聽他講完','送你一雙拖鞋和一張躺椅。',{wear:-12}],
  ['把他請出去','你扛著他走出去，他說你還可以再打五年。',{ab:{pow:2,fist:1}}]],
 ['wear','醫生的警告','身體','醫生看著你的片子，看了很久，然後把老花眼鏡拿下來。','',
  ['乖乖聽話','三個禮拜只能動眼睛，眼力變得很好。',{wear:-22,ab:{eye:2}}],
  ['偷練','醫生也在那間打擊場。',{wear:10,hand:3}]],
 ['fight','格鬥比賽邀請','打架','一張燙金的邀請卡：「聽說你比較會這個。」','',
  ['上場','對手看到你的手套問：「你要接什麼？」',{fight:'pro'}],
  ['當評審','你判兩個人都出局。',{mo:40,odd:1}]]];
// 沒有交往對象的時候換成這兩張
const SOLO={h14:['被{m}拉去聯誼','人緣','{m}說有一場聯誼，叫你穿乾淨一點。到了才發現整桌都是棒球隊的。','',['照樣聊到打烊','你們最後在討論誰的手套比較臭。',{fr:3,odd:1}],['跟隔壁桌聊天','隔壁桌是壘球隊，約好下禮拜比一場。',{fr:2,ab:{talk:2}}]],
 b3:['回家吃飯','休息','你一坐下來，全家輪流問你有沒有對象。','',['裝作在咬東西','你咬了一個小時的空氣，還多吃了三碗飯。',{wear:-6,ab:{talk:1}}],['說你跟棒球在一起','阿嬤問它什麼時候來家裡吃飯。',{wear:-6,ab:{talk:2}}]]};
const BY=Object.fromEntries([...HS,...SUM,...RES,...LAST,...M11,...M12,...M1].map(c=>[c[0],c.slice(1)]).concat(PRC.map(c=>['p'+c[0],c.slice(1)])));
const MON=[['11 月',M11],['12 月',M12],['1 月',M1]];

/* ==================== 什麼時候抽 ==================== */
const Z=()=>K.Z,hs=()=>Z().stage==='hs',C=()=>Z().cd||={y:'',n:0,pl:[],L:null,c:null,seen:{},rs:0,got:[]},pitcher=()=>Z().me.pos==='P';
const cost=f=>f.mo<0?-f.mo:0,poor=f=>!hs()&&cost(f)>(Z().money||0);
const card=id=>{const S=SOLO[id];return S&&!Z().love?.st?S:BY[id]};
const NEED={mad:()=>Z().mates.some(m=>m.a>=2),rv:()=>!!K.ST.rn,pit:pitcher,move:()=>!Z().house};
const ok=id=>{const c=card(id);return(!c[3]||NEED[c[3]]())&&(id==='b1'||c.slice(4).some(o=>!poor(o[2])))};
// 看過比較少次的先出現
const some=(ids,n)=>{const s=C().seen;return K.shuf(ids.filter(ok)).sort((a,b)=>(s[a]||0)-(s[b]||0)).slice(0,n)};
function deal(first,pool){const c=C(),A=first.slice(0,CFG.rep-1);c.L=K.shuf([...A,...some(pool.filter(i=>!A.includes(i)),3-A.length)]);for(const i of c.L)c.seen[i]=(c.seen[i]||0)+1;c.c=null;K.save()}
const id=L=>L.map(c=>c[0]);
// 成績符合才出現的卡，一年各一次
function result(){const z=Z(),c=C(),R=(z.cp?.res||[]).slice(c.rs),L=[];c.rs=(z.cp?.res||[]).length;if(R.some(r=>r.pl===1))L.push(...K.shuf(['champ','champ2']).slice(0,1));if(R.some(r=>r.pl===2))L.push('second');if(R.some(r=>r.pl>K.cup().CFG.teams/2))L.push('first');if(z.st.ej>1)L.push('ej');if(z.st.bw>3)L.push('bw');const N=L.filter(i=>!c.got.includes(i)).slice(0,2);c.got.push(...N);return N}
function year(y){const c=C();if(c.y===y)return c;Object.assign(c,{y,n:0,L:null,c:null,rs:0,got:[],tr:0});
  if(hs()){c.pl=CFG.hs.map((n,i)=>i===2&&Z().y===3?'end':n+(Math.random()*2|0)).filter(n=>n==='end'||n>=Z().g);c.n=3-c.pl.length}return c}
function tick(){const z=Z();if(!hs()||z.G)return;const c=year('h'+z.y);if(c.L||!c.pl.length)return;const n=c.pl[0];if(n==='end'?!K.cup().end():z.g<n)return;
  if(n==='end')return deal([],id(LAST));deal(result(),[...id(HS),...(c.n===1?id(SUM):[])])}
// 職棒的休賽季
function off(){const z=Z(),c=year('p'+z.py);if(c.L||c.n>2)return c;const x=z.pp?.at(-1),F=[];
  if(c.n===0){if(x?.r===3)F.push('pchamp');if(z.mvd===z.py)F.push('ptrade');if((x?.L.bw||0)>3)F.push('pfight')}
  if(c.n===1){if(z.love?.st&&z.love.due)F.push('b3');if(z.age>=34)F.push('pold');if((z.wear||0)>=48)F.push('pwear')}
  deal(F,id(MON[c.n][1]));return c}
const left=()=>3-year('p'+Z().py).n;

/* ==================== 效果 ==================== */
const SAY={pow:()=>pitcher()?'你的球更有力了':'你打得更遠了',bat:()=>'你更打得到球了',eye:()=>'你更看得懂壞球了',ctl:()=>'你投得更準了',spin:()=>'你的球更會轉彎了',spd:()=>'你跑得更快了',dive:()=>'你接球更穩了',talk:()=>'你更會嗆人了',cap:()=>'你更會帶隊友了',fist:()=>'打架能力進步了'};
const LOW={bat:'你比較打不到球了',ctl:'你投得沒有以前準'};
const fill=s=>{const c=C(),z=Z();return s.replaceAll('{m}',c.m||z.mates[0].n).replaceAll('{c}',K.coach()).replaceAll('{rv}',K.ST.rn||'宿敵').replaceAll('{n}',z.love?.n||'對方')};
function gain(k,n){const z=Z();if(n<0){z.ab[k]=cl(z.ab[k]+n,5,100);if(z.gr&&hs()&&k in z.gr.b)z.gr.b[k]=Math.max(5,z.gr.b[k]+n);return}
  if(K.SK.KS.includes(k)){for(let i=0;i<n;i++)K.SK.bump(k);/* 休賽季加的算進下一季的上限 */if(!hs()){z.ce||={};z.ce[k]=(z.ce[k]||0)+n}}else{z.ab[k]=Math.min(100,(z.ab[k]||0)+n);z.used[k]=(z.used[k]||0)+n}}
const SKILL=['speed','power','win','glove','eye','hit','rbi','dive'],FUN=['fight','talk','fun'];
function apply(f){const z=Z(),c=C(),T=[],t=x=>x&&!T.includes(x)&&T.push(x),M=z.mates,m=M.find(q=>q.n===c.m),ab={...f.ab};
  if(f.luck){if(Math.random()<.5)ab.spin=4;else ab.ctl=-2}if(f.hand)ab[pitcher()?'ctl':'bat']=f.hand;if(f.tri)for(const k of['pow',...(pitcher()?['ctl','spin']:['bat','eye'])])ab[k]=f.tri;
  for(const k in ab){gain(k,ab[k]);t(ab[k]<0?LOW[k]:SAY[k]())}
  if(f.pu){for(const k in f.pu)z.punch[k]=Math.min(100,z.punch[k]+f.pu[k]);t('打架能力進步了')}
  if(f.tr){K.trust(f.tr);t(f.tr>0?'教練更信任你':'教練搖搖頭')}
  if(f.fr){for(const q of K.shuf(M).slice(0,f.fr))K.buddy(q,1);t('隊友跟你更熟了')}if(f.f1&&m){K.buddy(m,f.f1);t(m.n+'跟你更熟了')}
  if(f.calm)for(const q of M.filter(q=>q.a>0).sort((a,b)=>b.a-a.a).slice(0,f.calmN||1)){q.a=Math.max(0,q.a-f.calm);if(q.foe&&q.a<3)q.foe=0;t(q.n+'比較不氣你了')}if(f.an&&m){m.a=Math.min(6,m.a+f.an);t(m.n+'不太高興')}
  if(f.hp&&z.love){z.love.hp=cl(z.love.hp+f.hp,0,100);t('你們的感情變好了');if(!hs()){z.love.due=0;z.love.d++}}
  if(f.rel){K.ST.fxs(f);t(f.rel>0?'你和'+K.ST.rn+'好像沒有那麼討厭了':K.ST.rn+'把你的名字寫在手套上')}
  if(f.sct){const L=Object.keys(CL).filter(k=>typeof f.sct==='number'||(f.sct==='fun'?FUN:SKILL).includes(CL[k][0]));z.int||={};for(const k of L)z.int[k]=(z.int[k]||0)+(typeof f.sct==='number'?f.sct:CFG.sct);t('球探更注意你了')}
  if(f.mo){z.money=Math.max(0,(z.money||0)+f.mo);t((f.mo>0?'賺到 ':'花掉 ')+Math.abs(f.mo)+' 萬')}if(f.wear&&!hs()){z.wear=cl((z.wear||0)+f.wear,0,100);t(f.wear<0?'身體舒服多了':'身體有點吃不消')}
  if(f.odd)add(z.tot,'odd',f.odd);if(f.eat)add(z.tot,'eat');if(f.bump)z.fx.bump=2;if(f.tire){z.fx.tire=1;t('下一場會有點累')}
  if(f.inv)z.inv=1;if(f.house){z.house=1;t('以後不用趕車，身體比較不會累')}if(f.fan){z.fan=z.py+1;t('明年明星賽會有更多人投給你')}
  if(f.pit&&z.rep){const L=K.X.DL.REP,R=[...L.late,...L.brk,...L.fast].filter(k=>!z.rep.includes(k));if(R.length&&z.rep.length<K.SK.CFG.pit.max){z.rep=[...z.rep,R[0]=pick(L.late.filter(k=>R.includes(k)))||R[0]];t('你學會了'+K.X.DL.ptN(R[0]))}}
  if(f.gift)z.gift=1;if(f.log)K.ST.log(f.log);K.nicks();K.mods();return T}
function choose(i){const c=C(),q=c.c&&card(c.c),o=q?.[i+4];if(!o||c.r||c.c==='b1'||poor(o[2]))return;sfx('throw');c.r=fill(o[1])+(c.c==='b5'&&Z().gift?'社辦牆上還掛著你當年送的那支球棒，膠帶又多了三層。':'');c.f=o[2].fight||'';c.T=apply(o[2]);K.save();K.render(1)}
function done(){const c=C();Object.assign(c,{L:null,c:null,r:'',f:'',T:null,tr:0,n:c.n+1});if(hs())c.pl.shift();K.save()}
const end=()=>{done();K.go(hs()?'hub':K.home0())};
/* 馬上打一場 */
const GANG={hs:['外校阿虎','外校飛機','外校石頭','外校電線','外校竹竿','外校老鼠'],pro:['鐵頭','大象','推土機','水泥','冷凍庫','安靜的老王']};
function brawl(){const k=C().f,z=Z(),me=z.me.n,F=z.mates.slice().sort((a,b)=>b.f-a.f||a.a-b.a),o={hs:{them:GANG.hs,names:['你們','外校']},pro:{them:GANG.pro,names:['你們','格鬥隊']},own:{them:F.slice(-5).map(m=>m.n),names:['你們','另一半隊友']},rv:{them:[K.ST.rn,'宿敵的教練','宿敵的學弟','宿敵的表哥','宿敵的鄰居'],names:['你們',K.ST.rn+'那邊']}}[k];
  K.events().fight(o.them,null,{names:o.names,cb(r){if(k==='pro'){if(r.win){z.money=(z.money||0)+CFG.prize;gain('fist',2);news('你拿到格鬥賽獎金 '+CFG.prize+' 萬')}else if(!r.tie)z.wear=cl((z.wear||0)+5,0,100)}done();K.nicks();K.mods()}})}
// 練拳卡：選好一種，玩完沙包才算用掉這個月
function punched(){const c=C();if(!c.tr)return 0;gain('fist',CFG.box);done();return 1}
// 開季時看雞排店賺了多少
function season(){const z=Z();if(!z.inv)return;z.inv=0;const n=Math.round(Math.random()*CFG.eat[1]/10)*10;z.money+=n;news(n>=100?`雞排店大賺，你分到 ${n} 萬`:n?`雞排店開了一年，你拿回 ${n} 萬`:'雞排店倒了，你分到三包胡椒粉')}

/* ==================== 畫面 ==================== */
const hand=()=>`<div class="op o1">${C().L.map((i,k)=>{const q=card(i);return`<button data-cdp="${k}">${fill(q[0])}<small>${q[1]}</small></button>`}).join('')}</div>`;
V.card=()=>{const c=C();if(!c.L)return hs()?V[K.view='hub']():V[K.view=K.home0()]();const n=hs()?'選一件事來做':MON[c.n][0];
  if(!c.c)return`<h2>${n}</h2><div class="box"><div class="me">${fc('fs','smirk',184)}<p class="q">${c.pl[0]==='end'&&hs()?'選秀快到了，最後這幾天要怎麼過？':'這幾天沒有比賽，三件事只來得及做一件。'}</p></div>${hand()}</div>`;
  const q=card(c.c),T=c.T||[];if(c.c==='b1')return`<h2>${q[0]}</h2><div class="box"><p class="q">${q[2]}</p><div class="op o1">${Object.entries(TN).map(([k,[n,d]])=>`<button data-cdt="${k}">🥊 ${n}<small>${d}</small></button>`).join('')}</div></div>`;
  return`<h2>${fill(q[0])}</h2><div class="box"><div class="me">${fc('fs',c.r?(c.f?'angry':'happy'):'smirk',184)}<p class="q">${c.r||fill(q[2])}</p></div>${c.r?(T.length?`<div class="nw">${T.map(x=>`<span>${x}</span>`).join('')}</div>`:''):`<div class="op o1">${q.slice(4).map((o,i)=>`<button data-cdc="${i}" ${poor(o[2])?'disabled':''}>${fill(o[0])}${cost(o[2])&&!hs()?`<small>要花 ${cost(o[2])} 萬${poor(o[2])?'，錢不夠':''}</small>`:''}</button>`).join('')}</div>`}</div>${c.r?`<button class="big" data-cdn>${c.f?'開打！':'繼續'}</button>`:''}`};
// 休賽季頁面上的三張卡
const offB=()=>{const c=off();return c.n>2?'':`<p class="q">${MON[c.n][0]}，選一件事來做</p>${hand()}<p style="text-align:center">休賽季一共可以選 3 次，還剩 ${3-c.n} 次</p>`};
function click(d,has){const c=Z()&&C();if(has('cdp')){const i=c.L?.[+d.cdp];if(!i)return 1;c.c=i;c.r='';const M=Z().mates;c.m=(card(i)[3]==='mad'?M.slice().sort((a,b)=>b.a-a.a)[0]:pick(M)).n;K.save();K.go('card')}else if(has('cdc'))choose(+d.cdc);else if(has('cdn')){if(!c.r)return 1;c.f?brawl():end()}else if(has('cdt')){c.tr=1;K.hint=d.cdt;K.save();K.go('train')}else return;return 1}
return{CFG,BY,SOLO,tick,off,offB,left,season,punched,click,choose,apply,card,deal,ok,get on(){const c=Z()?.cd;return!!c?.L&&(hs()||!!c.c)}};
};
