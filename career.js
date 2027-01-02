/* 球星大追擊（生涯模式）：捏臉、開局、高中三年、球探面談、選秀大會、測試會。職棒在 pro.js，透過 P0（makePro）接進來。index.html 建好場景後呼叫 makeCareer(共用工具)。
   打擊、投手、捕手用 duel.js 的 sea()，內外野守備用 index.html 的 field()，打架和坐板凳用 dugout.js 的 guest()、bench()。
   特性加成寫進 X.mo（index.html 的 MO），離開生涯時清空，所以不影響其他模式。
   作者定的原則：畫面上看不到任何棒球能力的數值或等級，只能從表現和別人的話感覺出來；只有打架能力顯示數字。 */
window.makeCareer=function(X){
const{T,store,opt,$,rnd,pick,cl,show,toast,cheer,sfx,noise,DG,DL,SN,SX,mo:MO}=X;if(!DG||!DL||!SN)return null;

/* ==================== 可以調整的數值 ==================== */
const CFG={
  ring:[1,.6,.3], // 高中三年打擊紅圈的濃淡，慢慢變淡（作者定的），職棒就沒有了
  hard:{hs:[0,.4,.8],pro:1,up:.1,max:1.6,foe:[.4,1]}, // foe 是對手投手的球速用哪一級 [高中, 職棒]，每年都一樣（作者定的）
  // 生涯沒有難度可選：高中三年、職棒第一季、之後每季加多少、最高。0 新手、1 一般、2 職棒
  years:3,games:15,innings:5,pick:3,       // 高中幾年、每年幾場（分成三個盃，見 cup.js）、一場幾局、打野團幾局
  train:.92,                               // 高中練拳每次進步打折。只有盃賽之間能練，次數見 cup.js 的 rest
  start:{base:10,own:46},fade:6,floor:6,   // 三圍以外的特性：起始值、選到的特性、一年沒用到就退多少、最低。三圍在 skill.js
  cap:15,                                  // 三圍和打架以外的特性，一年最多加多少
  lv:[30,55,82],                           // 厲害、超強、怪物的門檻，畫面上不顯示數字
  // 每做一件事，對應的特性加多少；野團只算一半。力量、球棒控制、動態視力、控球、轉速看 skill.js
  gain:{sb:['spd',2],sx:['spd',.5],win:['cap',.8],sp:['dive',1.5],good:['dive',.4],ln:['dive',.75],sm:['talk',.65],hbp:['fake',1.5],act:['fake',1],bw:['fist',3],bl:['fist',1.2]},
  trust:{base:22,cap:38,start:36},         // 教練信任：起始、揪團仔起始、多少以上固定先發
  play:{P:[.42,2,5],C:[.34,1,4],F:[.26,1,4]},// 每個打者輪到你守的機率、每局最多幾次、一場最多幾次
  own:3,                                   // 投手一場最多自己投幾個打者
  auto:{out:.68,bb:.09,b1:.16,b2:.05},     // 隊友和對手打席的結果，剩下是全壘打
  riot:.7,                                 // 自己選坐板凳時，兩邊板凳衝出來的機率
  rounds:3,tryout:52                       // 選秀幾輪、測試會平均幾分及格
};
/* 十一個特性：k 代號、n 名稱、d 開局看到的描述、c 怎麼成長（只給開發看）、q 四個隱藏等級時旁人說的話 */
const TR=[
 {k:'pow',n:'阿嬤餵太飽',i:'🍚',d:'一餐三碗飯，球碰到你的棒子就想出國',c:'多打全壘打',q:['你打的球，外野手還有空滑手機。','隊友撿球的時候，開始往後退了。','停車場管理員請你賠過車窗。','氣象局打電話來，問球飛到哪裡了。']},
 {k:'spd',n:'欠債練出來的',i:'💸',d:'聽到「還錢」兩個字，沒有人追得到你',c:'多盜壘',q:['你跑一壘的時候，隊友喝完了一瓶水。','對手捕手開始注意你了。','投手還沒抬腳，你已經站在二壘。','測速照相拍到你，還寄罰單來。']},
 {k:'bat',n:'筷子夾蒼蠅',i:'🥢',d:'吃火鍋從來沒有夾空過',c:'多打安打',q:['你揮棒的風，板凳覺得很涼。','打擊教練看你練習，點了兩次頭。','隊友說你的球棒好像有裝磁鐵。','對手投手問你，球棒是不是有開眼睛。']},
 {k:'eye',n:'發票對獎王',i:'🧾',d:'發票瞄一眼就知道沒中',c:'多選保送、多閃球',q:['你剛剛對一顆壞球揮棒，還揮了兩次。','隊友開始問你，剛剛那球是什麼球。','主審偷偷看你的表情判好壞球。','你說球上的縫線有一條沒縫好。']},
 {k:'ctl',n:'投籃機台主',i:'🏀',d:'夜市投籃機的老闆看到你，就先拔插頭',c:'投球少保送',q:['你投的球，捕手都要用跑的去撿。','捕手的手套，開始不用動了。','你從三樓丟垃圾，剛好丟進垃圾車。','捕手閉著眼睛也接得到你的球。']},
 {k:'spin',n:'陀螺小霸王',i:'🪀',d:'你打的陀螺，可以轉到隔天早上',c:'投球讓對手打不好',q:['你投的球直直的，很有禮貌。','球快到本壘的時候，會偷偷轉彎。','打者揮完棒，球才轉過去。','球轉到冒煙，主審拿水來潑。']},
 {k:'cap',n:'揪團仔',i:'📣',d:'揪團買雞排從來沒有揪不滿',c:'多贏球、對隊友好',q:['你喊集合，只有工友過來。','你喊加油，有一半的人會跟著喊。','教練訂便當，會先問你的意見。','你打噴嚏，全隊一起說保重。']},
 {k:'dive',n:'搶衛生紙冠軍',i:'🧻',d:'最後一包衛生紙，用撲的也要拿到',c:'多做美技',q:['球從你旁邊滾過去，還跟你說再見。','你的球衣，洗衣店開始多收錢。','播報員說：那種球也接得到？','工友不用整理場地，你都擦乾淨了。']},
 {k:'talk',n:'菜市場殺價王',i:'🥬',d:'老闆看到你就先打八折',c:'多嗆贏',q:['你嗆聲，對手問你可不可以再講一次。','對手投手聽完，臉有一點紅。','對手開始戴耳塞上場。','對手看到你開口，就先跟你道歉。']},
 {k:'fist',n:'拖鞋傳人',i:'🩴',d:'阿嬤的拖鞋功夫，傳到你這一代',c:'多打架、多練拳',q:['你打架，對手以為你在趕蚊子。','對手看到你捲袖子，會退一步。','打架的時候，隊友都躲在你後面。','裁判看到你走過來，自己先出場。']},
 {k:'fake',n:'裝死冠軍',i:'😵',d:'叫你掃地就倒下，過一下又爬起來',c:'多被砸到',q:['你一倒下，大家就知道是真的。','你躺在地上，防護員還會跑過來。','你倒下去的時候，觀眾會站起來。','有人叫了救護車，你還跟司機揮手。']}];
const lvOf=v=>CFG.lv.filter(x=>v>=x).length;
const POS=[['P','投手'],['C','捕手'],['1B','一壘'],['2B','二壘'],['SS','游擊'],['3B','三壘'],['LF','左外野'],['CF','中外野'],['RF','右外野']],PN=Object.fromEntries(POS),F8=['C','1B','2B','SS','3B','LF','CF','RF','DH'],DEFP=['1B','2B','3B','SS','P','C'];
/* 十二所高中：n 校名、s 記分板用、l 帽子上的字、c 顏色、t 校訓、q 垃圾話 */
const SC=[
 {n:'市立睡過頭高中',s:'睡過頭',l:'睏',c:'#5a6fd8',t:'校訓：再五分鐘就好',q:['我還沒睡醒就能贏你','你先打，我瞇一下']},
 {n:'私立冷氣高中',s:'冷氣',l:'冷',c:'#1fa6c9',t:'只有校長室有冷氣',q:['我們冷氣開 16 度，你呢？','你流汗的樣子好好笑']},
 {n:'國立福利社高中',s:'福利社',l:'福',c:'#e0662a',t:'下課十分鐘，跑最快的人有麵包吃',q:['輸的請喝奶茶！','最後一個肉包是我的！']},
 {n:'鐵皮屋高工',s:'鐵皮屋',l:'鐵',c:'#7b8794',t:'下雨天上課聽不到老師講話',q:['我扳手借你修打擊姿勢','你這揮棒生鏽了吧！']},
 {n:'海線風大高中',s:'風大',l:'風',c:'#149c86',t:'制服帽子每天都被吹走',q:['風是我們的隊友！','你的頭髮亂了喔']},
 {n:'縣立爬坡高中',s:'爬坡',l:'坡',c:'#3f9b3c',t:'光走到教室就算體育課',q:['我們每天爬 300 階，你呢？','腿軟了嗎？']},
 {n:'早八高中',s:'早八',l:'早',c:'#d9a400',t:'七點半遲到算曠課',q:['你遲到了，出局！','我五點就起來等你了']},
 {n:'便當高農',s:'便當',l:'便',c:'#a8562c',t:'自己種的菜自己吃',q:['你的打擊沒有主菜！','我雞腿，你空心菜']},
 {n:'私立補習街高商',s:'補習街',l:'補',c:'#8b46c9',t:'上完課繼續上課',q:['這題我寫過，答案是三振','你要不要報名打擊班？']},
 {n:'水溝蓋高中',s:'水溝蓋',l:'溝',c:'#4b5563',t:'球常常掉進去，請自己撈',q:['小心，你後面有水溝','你的球在水溝裡啦！']},
 {n:'廟口高中',s:'廟口',l:'廟',c:'#c22f3a',t:'每週一升旗改成拜拜',q:['我抽到上上籤，你準備輸','神明叫你下去休息']},
 {n:'大排長龍高中',s:'排長龍',l:'排',c:'#d64f93',t:'合作社永遠有三十個人在排',q:['要打安打請先抽號碼牌','不好意思，你插隊喔']}];
const NM=['大頭','眼鏡仔','瘦皮猴','菜頭','小胖','板擦','粉筆','值日生','風紀','班長','早自習','便當盒','橡皮擦','立可白','圓規','三角板','拖把','頂樓','漢堡排','鐵牛','阿草','土豆','番薯','芭樂','鳳爪','魯蛋','電風扇','午休','學藝','抽屜','掃把','鉛筆盒','悠遊卡','販賣機','跑腿的','轉學生','校門口','合作社','訂便當','小考','補考','罰站','吊扇','黑板','籃框','跳箱','單槓','躲避球'].map(NAMES.full);
// 職棒球隊的胃口：g 標籤，t 球探說的話，f 看你這場的表現加幾分興趣
const CL={
 bangka:['fight','愛看打架',t=>t.bw*2+t.bl*.5],taoyuan:['speed','愛看盜壘',t=>t.sb*2],zhuluo:['talk','愛聽垃圾話',t=>t.sm*.8],takao:['power','只看全壘打',t=>t.hr*2.5],
 hobe:['win','只問有沒有贏',t=>t.won*2],hsinchu:['glove','盯著你的手套看',t=>t.fn&&t.fp/t.fn>=72?2:0],taichung:['eye','喜歡不亂揮棒的人',t=>t.bb*1.5+(t.pa&&!t.k?1:0)],shuishalian:['calm','喜歡乖寶寶',t=>t.bad?0:1.4],
 chikan:['hit','安打就是一切',t=>t.h],akau:['rbi','喜歡會送人回家的打者',t=>t.rbi*.9],houshan:['dive','喜歡全身是土的球員',t=>t.sp*1.5+t.dg],penghu:['fun','喜歡好笑的球員',t=>t.hbp+t.odd+.5*Math.min(3,Z.nick.length)]};
const WANT=['看都沒看你','有在做筆記','把你的名字圈起來','非你不可'];
/* 綽號：做過什麼事就會被叫什麼 */
const NICK=[
 ['ump','裁判殺手','揍贏誤判的裁判 5 次',c=>c.ukr>=5],['slip','手滑王子','投球手滑 5 次',c=>c.sl>=5],['bench','板凳哲學家','坐板凳看懂 5 次',c=>c.sit>=5],['foe','全民公敵','無緣無故揍過 6 個不同的隊友',()=>Z.mates.filter(m=>m.bad>0).length>=6],
 ['hr','隔壁鄰居的惡夢','全壘打 10 支，窗戶都是你打破的',c=>c.hr>=10],['sb','壘包小偷','盜壘成功 8 次',c=>c.sb>=8],['mag','人體磁鐵','被砸到 5 次',c=>c.hbp>=5],['bag','人肉沙包','打輸 4 場架',c=>c.bl>=4],['king','校園大哥大','打贏 8 場架',c=>c.bw>=8],
 ['tea','飲料店 VIP','請隊友喝 8 次飲料',c=>c.tea>=8],['k','電風扇本人','被三振 15 次',c=>c.k>=15],['mouth','廣播電台','嗆贏 20 次',c=>c.sm>=20],['eat','便當小偷','偷吃教練便當',c=>c.eat>=1]];
/* 坐板凳的選擇題：[情況, [選項, 結果, {效果}]…] */
const SIT=[
 ['教練的雞腿便當放在你旁邊，香味一直飄過來。',['幫教練看好','教練摸摸你的頭：「乖。」',{tr:4}],['偷咬一口','教練看著便當：「這個牙印是誰的？」',{tr:-5,eat:1,odd:1}],['分給隊友一起吃','大家吃得很開心，教練吃白飯。',{tr:-3,fr:1,ab:'cap'}]],
 ['對手板凳一直對你們做鬼臉。',['做一個更醜的','對手笑到站不穩，裁判也笑了。',{odd:1,fr:1}],['大聲嗆回去','整個休息區都站起來幫你喊。',{ab:'talk',fr:1}],['假裝沒看到','教練說你很沉得住氣。',{tr:3}]],
 ['水桶空了，沒有人要去裝水。',['我去裝','教練：「這個學生有前途。」',{tr:5}],['把水桶當鼓敲','全隊跟著打節奏，打線熱起來了。',{ab:'cap',odd:1}],['推給學弟','學弟瞪了你一眼。',{tr:-1,an:1}]],
 ['隊友靠在你肩膀上睡著了，還流口水。',['讓他睡','他醒來說夢到你打全壘打。',{fr:2}],['在他臉上畫鬍子','畫得太好，連對手都來拍照。',{odd:2,an:1}],['叫醒他看球','他說：「謝了，差點被教練抓到。」',{fr:1,tr:1}]],
 ['教練的暗號沒有人看得懂。',['舉手問教練','教練說那只是蚊子咬。',{tr:3}],['隨便翻譯給大家','你說是「短打」，結果真的打出安打！',{ab:'cap',fr:1}],['自己發明新暗號','對手看得比你們還認真。',{ab:'talk',odd:1}]],
 ['看台上有人喊你的名字，是阿嬤。',['站起來揮手','阿嬤丟了一顆飯糰下來，剛好接到。',{ab:'pow'}],['假裝不認識','阿嬤喊得更大聲了。',{odd:1}],['請大家一起跟阿嬤打招呼','全隊都有飯糰吃。',{fr:1}]],
 ['板凳下面有一隻貓，剛生完小貓。',['用外套幫牠蓋好','貓咪決定當你們的吉祥物。',{fr:2}],['跟教練報告','教練抱了一隻回家。',{tr:4}],['讓牠們坐板凳','現在你沒有位子坐了。',{odd:1}]],
 ['隔壁的隊友一直抖腳，整張板凳都在震。',['跟著一起抖','板凳走路了，移動了兩公尺。',{odd:2,fr:1}],['按住他的腳','他改抖另一隻。',{odd:1}],['「你去跑步啦。」','他真的去跑，跑完上場打安打。',{ab:'cap',fr:1}]],
 ['教練把戰術板拿反了，自己沒有發現。',['偷偷幫他轉過來','教練：「我就是在等有人發現。」',{tr:5}],['照著反的講','大家往反方向跑，對手完全看不懂。',{ab:'talk',odd:1}],['也把自己的帽子戴反','全隊都戴反了，教練很滿意。',{fr:2}]],
 ['有一個小朋友在板凳後面一直問「你怎麼沒有上場？」',['「我是祕密武器。」','小朋友幫你保密，用喊的保密。',{ab:'talk',odd:1}],['教他握球','他投了一球，比你們的先發還直。',{tr:2,ab:'dive'}],['「我也想知道。」','教練剛好站在後面。',{tr:-2,odd:1}]],
 ['大家在猜下一球投什麼，輸的要去撿界外球。',['認真看投手的手','你連猜對五次，隊友叫你大師。',{ab:'eye',fr:1}],['亂猜','你撿了一整局，跑了三圈球場。',{ab:'spd'}],['「投鉛球。」','投手聽到，回頭看了你很久。',{ab:'talk',odd:1}]],
 ['泡泡糖黏在你的球褲上，拉不下來。',['用冰塊冰','拉下來了，球褲也破了。',{odd:1}],['假裝是新造型','隔天有三個隊友也黏。',{fr:2,ab:'talk'}],['坐著不動','整場都沒有人發現，教練說你很專心。',{tr:3}]]];
/* 面談題目：[問題, [選項, {標籤:分數}]…]，bad 是可能被劃掉的答案 */
const IV=[
 ['裁判誤判，你會怎麼辦？',['衝上去揍他',{fight:14,fun:6,calm:-16,bad:.35}],['深呼吸，尊重判決',{calm:14,eye:8,fight:-6}],['先問他要不要換眼鏡',{talk:14,fun:10}]],
 ['隊友漏接，害你們輸球，你會？',['請他喝飲料',{win:12,calm:8}],['揍他，但是打輕一點',{fight:12,fun:6,calm:-10}],['隔天陪他接 300 球',{glove:14,dive:10,hit:4}]],
 ['你覺得自己像哪一種早餐？',['鐵板麵加兩顆蛋，份量夠',{power:14,rbi:6}],['三明治，拿了就跑',{speed:14}],['蘿蔔糕，越煎越恰恰',{hit:12,talk:6,fun:6}]],
 ['我們球隊宿舍沒有熱水，可以嗎？',['可以，我本來就不洗澡',{fun:14,dive:8,bad:.12}],['我幫大家燒',{win:12,calm:8}],['那簽約金要多一點',{talk:12,power:4,bad:.2}]],
 ['九局下兩出局滿壘，你希望誰上場？',['我',{power:12,rbi:14,hit:8}],['我，然後被砸到也可以',{eye:10,fun:10}],['誰都可以，贏就好',{win:14,calm:6}]],
 ['你最大的缺點是什麼？',['太強',{power:10,talk:10,bad:.18}],['會睡過頭',{fun:12,calm:-4}],['看到球就忍不住撲過去',{dive:14,glove:10}]],
 ['如果對手嗆你阿嬤呢？',['阿嬤會自己處理',{fun:14,calm:10}],['清空板凳',{fight:16,calm:-12}],['打一支全壘打送給阿嬤',{power:14,hit:6}]],
 ['跑步和睡覺，你比較喜歡哪一個？',['夢裡也在跑',{speed:14,fun:8}],['睡覺，但是眼睛是張開的',{eye:12,fun:6}],['都可以，教練說了算',{calm:12,win:8}]]];
const STR=['早餐店老闆','國中生','退休主任','油漆工','阿公','夜班警衛','健身網紅','房東','快炒店二廚','算命的','計程車司機','樂團鼓手','飲料店店長','水果攤老闆','按摩師傅'];
const COACH='老K教練';

/* ==================== 存檔 ==================== */
// Z.stage：hs 高中、iv 面談、draft 選秀、try 測試會、signed 已經加入職棒（下一版從這裡接）
let Z=store.get('career',null),on=false,keep=null,view='hub',tab='play',D=null,R=null,busy=0,timer=0,sure=0,hint='';
// 舊存檔的名字沒有姓，補上去。隊名、對象和以前的生涯可能和球員同字，不要動
const NSK=['.T','.cl','.old','love','own','eq','hm'];
if(Z?.me&&!Z.sur){Z=NAMES.swap(Z,n=>n===Z.me.n?undefined:NAMES.known(n),NSK);for(const k of Array.isArray(Z.news)?[1]:[])Z.news=Z.news.map(s=>{const m=Z.mates.find(m=>s.startsWith(NAMES.base(m.n)));return m&&typeof s==='string'?m.n+s.slice(NAMES.base(m.n).length):s});Z.sur=1;store.set('career',Z)}
if(Array.isArray(Z?.news))Z.news=Z.news.map(UMPD.fix);// 裁判的名字前面補上「裁判」
NSK.push('.fam');// 族譜裡的人也不要動
// 自己改名：回傳不能改的原因，可以改就回傳空字串
function rename(n){const o=Z.me.n;if(!n||n===o)return'';if(/^[\x00-\x7f]{1,5}$/.test(o)&&!/[A-Z][a-z]/.test(o)||JSON.stringify(Z).includes('"'+n+'"'))return'這個名字已經有人用了，換一個';Z=NAMES.swap(Z,x=>x===o?n:undefined,NSK);return''}
let P0=null,EVT=null,CD=null,CU=null,SK=null,ST=null,HM=null,HR=null,SW=null;// 傳家 heir.js、 裝飾品 wear.js、家 house.js、 職棒 pro.js、突發事件 events.js、事件卡 cards.js、盃賽 cup.js、三圍 skill.js
const pro=()=>!!Z?.T&&Z.stage!=='hs',mi=()=>pro()?P0.mi():Z.sc,TMS=()=>pro()?P0.teams():SC;
const save=()=>store.set('career',Z),st0=()=>({pa:0,ab:0,h:0,hr:0,bb:0,k:0,rbi:0,sb:0,sx:0,hbp:0,dg:0,sm:0,act:0,bw:0,bl:0,uk:0,ukr:0,sp:0,good:0,ln:0,sl:0,ej:0,fn:0,fp:0,odd:0,sit:0,tea:0,eat:0,bad:0,po:0,pk:0,pbb:0,ph:0,/* 投球：出賽、失分、自責分（已經不用）、有記失分的出局數（舊存檔沒有）、勝、敗 */pg:0,pr:0,er:0,eo:0,pw:0,pl:0,/* 先發、完投、完封、救援、面對打者、觸身球、被全壘打 */gs:0,cg:0,sho:0,sv:0,bf:0,phb:0,phr:0,d2:0,d3:0,/* 打架：打中、被打中、擊倒、投擲、打飛、潑水、最高連擊 */fh:0,ft:0,fk:0,fw:0,fb:0,fu:0,fm:0,w:0,l:0,t:0,g:0}),
  add=(o,k,n=1)=>{o[k]=k==='fm'?Math.max(o[k]||0,n):(o[k]||0)+n},school=()=>TMS()[mi()],shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),clean=s=>String(s).replace(/[<>&"'`\\]/g,'').trim().slice(0,6),mate=n=>Z.mates.find(m=>m.n===n);
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.codePointAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
// 對手學校的 12 個人，同一個生涯裡固定不變，不會和自己的隊友同名
const crewOf=i=>pro()?P0.crew(i):NM.filter(n=>!mate(n)&&n!==Z.me.n&&!Z.fam?.some(a=>a.rv?.n===n)).map(n=>[hash(Z.id+SC[i].n+NAMES.base(n)),n]).sort((a,b)=>a[0]-b[0]).slice(0,12).map(x=>x[1]);

/* ==================== 捏臉 ==================== */
// 存檔記的是第幾個選項，所以新的選項只能加在最後面，不能改順序
const SKIN=['#ffe0bd','#ffcfa3','#dba673','#a86f46','#fff0e2','#f2bd90','#7f5134'],HAIRC=['#2b2320','#6b3f22','#c98a2b','#b23a2e','#8f9aa5','#efcb62','#e58fb3','#4a7bd0','#7a5ab8','#22304f'],EYEC=['#6a4327','#2c2320','#3f7fc4','#3f9a62','#8a5fc0','#c98a2b'];
const FP={pre:['快速挑'],shape:['臉型',['圓臉','方臉','長臉','大餅臉','鵝蛋臉','尖下巴','俐落下巴']],hair:['髮型',['平頭','西瓜皮','馬桶蓋','爆炸頭','地中海','清爽短髮','斜瀏海','中分','刺蝟頭','微捲','狼尾','油頭','鮑伯頭','長直髮','大波浪','馬尾','雙馬尾','丸子頭']],brow:['眉毛',['普通','一字眉','八字眉','蠟筆粗眉','劍眉','彎彎眉','自然眉']],eye:['眼睛',['普通','瞇瞇眼','死魚眼','熱血大眼','沒睡飽','亮晶晶','長睫毛','鳳眼','溫柔眼','笑咪咪']],mouth:['口鼻',['普通','蒜頭鼻','香腸嘴','缺門牙','永遠在笑','淺淺笑','小嘴巴','虎牙','自信笑']],body:['身材',['瘦竹竿','普通','壯漢','圓滾滾','修長']]},ACC=['眼鏡','鬍子','痣','OK 繃','鼻血衛生紙','腮紅','雀斑','耳環','髮夾','細框眼鏡'];
const F0=(shape,hair,brow,eye,mouth,body,skin,hc,ec,...a)=>({shape,hair,brow,eye,mouth,body,skin,hc,ec,acc:ACC.map((_,i)=>a.includes(i)?1:0)});
const PRE=[['陽光',F0(4,5,6,5,5,1,1,1,0)],['酷酷的',F0(6,6,4,7,8,4,0,0,1)],['斯文',F0(4,7,6,8,5,4,4,0,0,9)],['熱血',F0(6,8,4,5,7,2,5,3,5,3)],['甜美',F0(5,13,5,6,6,4,4,1,0,5)],['俏麗',F0(4,15,5,5,7,1,1,2,3,8)],['氣質',F0(5,14,5,8,6,4,0,9,2,7)],['可愛',F0(0,17,5,6,5,1,4,6,4,5)],['潮',F0(6,10,4,7,8,4,2,4,2,7)],['搞笑',F0(3,2,3,2,2,3,1,0,0,2)],['阿伯',F0(0,4,1,4,1,3,2,0,0,1)],['迷糊',F0(2,3,2,4,3,0,0,1,0,3)]];
const randFace=()=>({...Object.fromEntries(Object.entries(FP).filter(([,x])=>x[1]).map(([k,[,l]])=>[k,Math.random()*l.length|0])),skin:Math.random()*SKIN.length|0,hc:Math.random()*HAIRC.length|0,ec:Math.random()*EYEC.length|0,acc:ACC.map(()=>Math.random()<.18?1:0)});
/* 好看的臉：m 男生、f 女生。hair 是只能從哪幾種髮型裡挑，acc 是一定要有的配件 */
const NICE={m:{hair:[5,6,7,8,9,10,11],brow:[4,6,6],eye:[5,7,8],mouth:[5,8,7],shape:[4,6,6]},f:{hair:[12,13,14,15,16,17],brow:[5,5,6],eye:[5,6,6,8],mouth:[5,6,6,7],shape:[4,5,5,0]}};
const nice=(k,hair,acc=[])=>{const N=NICE[k],a=ACC.map((_,i)=>acc.includes(i)?1:0);if(k==='f'&&Math.random()<.6)a[5]=1;if(Math.random()<.15)a[6]=1;if(Math.random()<.25)a[7]=1;if(k==='f'&&Math.random()<.3)a[8]=1;return{shape:pick(N.shape),hair:pick(hair||N.hair),brow:pick(N.brow),eye:pick(N.eye),mouth:pick(N.mouth),body:pick([1,4,4]),skin:pick([0,0,1,2,4,4,5]),hc:pick([0,0,0,1,1,9,2,5,6]),ec:pick([0,0,0,1,2,3,5]),acc:a,g:1}};
const INK='#17324a',WX=window.makeWear({INK,sweep:X.sweep});// 裝飾品和動作，在 wear.js
const GL=window.makeGirl({T:X.T,sweep:X.sweep,INK,WX});Object.assign(HAIRC,GL.HC);// 女生對象的一整套，在 girl.js
/* 五官畫在 256×256 的格子裡，3D 角色的臉和畫面上的大頭照共用。fx.eye 黑眼圈 */
function feat(g,F,mood='normal',fx={}){const EC=EYEC[F.ec||0];g.save();g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle=INK;
  const L=(w,...p)=>{g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()},A=(x,y,r,a,b,w=11)=>{g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke()},E=(x,y,a,b,c)=>{g.fillStyle=c||INK;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
  if(fx.eye){E(78,102,37,34,'#7a4b9c88');E(78,108,28,22,'#4b2d7a88')}
  for(const s of[-1,1]){const x=128+s*50;
    if(mood==='dizzy'){L(13,x-19,76,x+19,114);L(13,x+19,76,x-19,114)}
    else if(mood==='nap')A(x,90,20,Math.PI*.1,Math.PI*.9,12);else if(mood==='happy'&&F.eye!==3||F.eye===4&&mood==='sorry')A(x,106,20,Math.PI*1.1,Math.PI*1.9,13);
    else if(F.eye===1)L(13,x-21,100,x+21,96);
    else if(F.eye===2){E(x,98,24,21,INK);E(x,98,19,16,'#fff');E(x,98,8,8);L(11,x-25,86,x+25,86)}
    else if(F.eye===3){E(x,96,28,32,INK);E(x,96,22,26,'#fff');E(x,99,16,20,'#d9481f');E(x,99,9,12);E(x+7,89,6,7,'#fff')}
    else if(F.eye===4){E(x,102,15,13);E(x,104,24,20,'#17324a22');L(12,x-23,92,x+23,96);L(6,x-17,124,x+15,124)}
    else if(F.eye===9)A(x,108,19,Math.PI*1.12,Math.PI*1.88,11);
    else if(F.eye===7){const eye=()=>{g.beginPath();g.moveTo(x-s*24,102);g.quadraticCurveTo(x-s*4,72,x+s*30,88);g.quadraticCurveTo(x+s*18,120,x-s*8,114);g.quadraticCurveTo(x-s*20,112,x-s*24,102)};g.save();eye();g.fillStyle='#fff';g.fill();g.clip();E(x+s*2,99,15,18,EC);E(x+s*2,99,9,12);E(x+6,91,5,5.5,'#fff');g.restore();g.lineWidth=9;g.beginPath();g.moveTo(x-s*25,102);g.quadraticCurveTo(x-s*4,72,x+s*34,86);g.stroke()}
    else if(F.eye>=5){const d=F.eye===8?s*5:0,k=mood==='sorry'?.86:1;E(x,99,22,26*k,'#fff');E(x,100,17.5,23*k,EC);E(x,98,13,17*k,INK);g.save();g.beginPath();g.ellipse(x,100,17.5,23*k,0,0,7);g.clip();E(x,118,14,10,'#ffffff55');g.restore();E(x+6,89,6.5,7.5,'#fff');E(x-6,107,3.5,4,'#fff');g.lineWidth=8;g.beginPath();g.moveTo(x-s*22,92);g.quadraticCurveTo(x,64,x+s*24,90+Math.abs(d));g.stroke();
      if(F.eye===8){g.lineWidth=4;g.beginPath();g.moveTo(x-s*14,68);g.quadraticCurveTo(x+s*4,59,x+s*22,72);g.stroke()}if(F.eye===6){L(6,x+s*19,82,x+s*33,72);L(6,x+s*23,90,x+s*38,85);L(5,x+s*12,75,x+s*21,63)}}
    else{E(x,96,14,mood==='sorry'?17:23);E(x+5,88,5,5,'#fff')}
    // 眉毛：兩邊的高度跟著表情變
    const up=mood==='angry'||mood==='shout'?-14:mood==='sorry'||F.brow===2?13:0,w=F.brow===3?25:F.brow?14:11;if(F.brow>3){const Y=F.brow===5?52:54,o=Y+up+(F.brow===4&&up>=0?-7:0),n=Y-up*.9+(F.brow===4?5:0);g.lineWidth=F.brow===4?13:F.brow===5?7:10;g.beginPath();g.moveTo(x-s*21,n);g.quadraticCurveTo(x+s*6,Math.min(o,n)-(F.brow===4?3:F.brow===5?13:7),x+s*28,o);g.stroke()}else if(F.brow!==1){L(w,x+s*27,58+up*(F.brow===2&&mood==='angry'?-.3:1),x-s*21,58-up*.9)}}
  if(F.brow===1)L(18,70,mood==='sorry'?66:52,128,mood==='angry'||mood==='shout'?70:58,186,mood==='sorry'?66:52);
  if(F.mouth===1){E(128,132,25,18,'#e98b6a');E(114,136,13,11,'#e98b6a');E(142,136,13,11,'#e98b6a');E(120,139,4,4,'#8c3f2a');E(136,139,4,4,'#8c3f2a')}else if(F.mouth>4)L(6,126,130,131,136,125,138);else L(8,126,124,132,134,124,136);
  const m=F.mouth,y=172,open=mood==='shout'||mood==='happy'||m===4&&mood!=='dizzy';
  if(m===2){const o=mood==='shout'?16:6;g.lineWidth=9;g.fillStyle='#e8604f';g.beginPath();g.ellipse(128,y-o,38,15,0,0,7);g.fill();g.beginPath();g.ellipse(128,y+o+7,34,16,0,0,7);g.fill();L(7,94,y,162,y)}
  else if(m>4&&mood!=='shout'&&mood!=='dizzy'&&mood!=='angry'&&mood!=='sorry'){const hp=mood==='happy';
    const lip=()=>{g.beginPath();g.moveTo(96,y-13);g.quadraticCurveTo(128,y-4,160,y-13);g.quadraticCurveTo(153,y+24,128,y+24);g.quadraticCurveTo(103,y+24,96,y-13);g.closePath()};if(hp){g.fillStyle='#a8323a';lip();g.fill();g.save();g.clip();E(128,y+20,17,11,'#ff8d85');g.fillStyle='#fff';g.fillRect(94,y-14,70,12);g.restore();g.lineWidth=7;lip();g.stroke()}
    else if(m===6){g.fillStyle='#e8707c';g.beginPath();g.moveTo(112,y-3);g.quadraticCurveTo(121,y-12,128,y-6);g.quadraticCurveTo(135,y-12,144,y-3);g.quadraticCurveTo(128,y+13,112,y-3);g.fill();g.lineWidth=5;g.beginPath();g.moveTo(106,y-7);g.quadraticCurveTo(128,y+6,150,y-7);g.stroke()}
    else if(m===8||mood==='smirk'){g.lineWidth=9;g.beginPath();g.moveTo(104,y);g.quadraticCurveTo(136,y+10,158,y-14);g.stroke();L(5,157,y-20,164,y-11)}
    else{g.lineWidth=8;g.beginPath();g.moveTo(103,y-8);g.quadraticCurveTo(128,y+15,153,y-8);g.stroke()}
    if(m===7){g.fillStyle='#fff';if(!hp){g.lineWidth=3;g.beginPath();g.moveTo(138,y+1);g.lineTo(143,y+9);g.lineTo(147,y-4);g.closePath();g.fill();g.stroke()}}}
  else if(open){g.fillStyle=INK;g.beginPath();if(mood==='shout')g.ellipse(128,y,34,30,0,0,7);else{g.moveTo(86,y-14);g.quadraticCurveTo(128,y+52,170,y-14);g.closePath()}g.fill();if(m!==3||mood==='shout'){g.fillStyle='#ff7a6b';g.beginPath();g.ellipse(128,y+13,17,9,0,0,7);g.fill()}if(m===3||m===4){g.fillStyle='#fff';g.fillRect(100,y-12,24,11);g.fillRect(m===3?146:125,y-12,m===3?12:26,11)}}
  else if(m===3){g.fillStyle=INK;g.beginPath();g.moveTo(90,y-10);g.quadraticCurveTo(128,y+34,166,y-10);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(104,y-9,16,12);g.fillRect(139,y-9,14,12)}
  else if(mood==='angry')A(128,y+26,32,Math.PI*1.2,Math.PI*1.8);else if(mood==='sorry')A(128,y+20,20,Math.PI*1.15,Math.PI*1.85);else if(mood==='dizzy')E(128,y,16,20);else if(mood==='smirk')L(13,98,y-4,130,y+2,170,y-22);else A(128,y-24,28,.6,Math.PI-.6);
  const a=F.acc||[];if(a[5])for(const q of[-1,1]){E(128+q*68,136,20,11,'#ff6f7a55')}if(a[6])for(const q of[-1,1])for(const[u,v]of[[48,132],[60,140],[72,131]])E(128+q*u,v,3.4,3.4,'#a8603a99');if(a[9])for(const q of[-1,1]){g.lineWidth=5;g.strokeStyle='#3a2c22';g.beginPath();g.ellipse(128+q*50,98,36,33,0,0,7);g.stroke();if(q>0)L(5,114,94,142,94);g.strokeStyle=INK}if(a[1]){L(16,96,154,112,150,128,154,144,150,160,154)}if(a[2]){E(176,150,8,8);L(4,178,152,186,162)}
  if(a[0])for(const s of[-1,1]){g.lineWidth=9;g.strokeStyle=INK;g.beginPath();g.ellipse(128+s*50,97,38,36,0,0,7);g.stroke();if(s>0)L(8,118,93,138,93)}
  if(a[3]){g.save();g.translate(192,138);g.rotate(-.5);g.fillStyle='#f0b98a';g.strokeStyle='#a4663a';g.lineWidth=4;g.beginPath();g.roundRect(-26,-10,52,20,9);g.fill();g.stroke();g.fillStyle='#fff3e0';g.fillRect(-10,-8,20,16);g.restore()}
  if(a[4]||fx.nose){g.fillStyle='#fff';g.strokeStyle='#b9c4cc';g.lineWidth=4;g.beginPath();g.roundRect(133,134,15,30,5);g.fill();g.stroke();E(140,138,8,6,'#e0332b')}
  // 職棒才有：皺紋、墨鏡
  if(fx.old){for(const q of[-1,1]){L(5,128+q*84,92,128+q*96,84);L(5,128+q*84,102,128+q*98,102)}L(5,92,34,164,34);if(fx.old>1){L(5,98,22,158,22);L(5,84,150,78,176);L(5,172,150,178,176)}}
  WX.feat(g,fx);if(fx.shades==='shades'){g.fillStyle='#17202b';for(const q of[-1,1]){g.beginPath();g.roundRect(128+q*50-40,72,80,50,16);g.fill()}L(12,90,84,166,84);g.strokeStyle='#fff8';L(7,60,88,74,82);L(7,160,88,174,82);g.strokeStyle=INK}
  g.restore()}
/* 大頭照：o 是 {mood, cap 帽子顏色, l 帽上的字, j 球衣, no 背號, fx, bg} */
const HW=[1,1.04,.9,1.17,.95,.95,.96],HH=[1,.98,1.16,.94,1.04,1.05,1.04],BW=[.72,.9,1.12,1.3,.8];
/* 新的髮型用路徑畫：100 是臉的半寬、半高，臉的中心是 0,0。b 畫在臉後面，f 畫在臉前面 */
const TOP='M-103 4 C-114 -66 -76 -124 0 -124 C76 -124 114 -66 103 4 ',LOCK='M-103 -20 C-114 -76 -72 -124 0 -124 C72 -124 114 -76 103 -20 C110 20 106 56 98 84 Q86 80 80 66 C90 30 88 0 80 -30 ';
const HP={5:{f:'M-101 6 C-114 -56 -92 -104 -52 -116 L-40 -108 L-22 -130 L-8 -114 L14 -132 L26 -113 L50 -122 L56 -108 C96 -96 113 -52 101 6 L90 -4 C91 -28 86 -42 78 -52 L58 -40 L42 -58 L18 -40 L0 -58 L-24 -40 L-40 -58 L-64 -40 L-78 -52 C-86 -42 -91 -28 -90 -4 Z'},
 6:{f:TOP+'L90 2 C90 -34 74 -62 48 -82 C34 -56 -20 -34 -72 -30 L-60 -42 C-76 -34 -86 -20 -90 4 Z'},
 7:{f:TOP+'L92 16 C90 -14 66 -30 6 -84 C-60 -30 -90 -14 -92 16 Z'},
 8:{f:'M-101 6 C-112 -30 -108 -52 -96 -66 L-122 -74 L-92 -92 L-104 -118 L-64 -110 L-58 -140 L-28 -118 L0 -146 L20 -118 L54 -140 L60 -110 L102 -120 L92 -90 L122 -76 L98 -64 C108 -50 112 -30 101 6 L90 -6 C88 -30 82 -42 74 -52 L50 -36 L36 -58 L8 -38 L-8 -58 L-36 -38 L-50 -58 L-74 -44 C-84 -34 -88 -22 -90 -6 Z'},
 9:{f:'M-100 2 Q-126 -22 -108 -46 Q-124 -80 -90 -90 Q-90 -122 -52 -116 Q-28 -142 2 -122 Q32 -142 56 -115 Q92 -120 92 -88 Q122 -78 108 -46 Q126 -22 100 2 L89 -6 Q94 -30 70 -38 Q54 -22 36 -42 Q16 -24 -4 -42 Q-24 -24 -40 -42 Q-58 -22 -74 -38 Q-92 -28 -89 -6 Z'},
 10:{b:'M-98 -30 C-120 20 -104 60 -120 112 L-92 104 L-82 126 L-54 104 L54 104 L82 126 L92 104 L120 112 C104 60 120 20 98 -30 Z',f:TOP+'L94 30 L84 0 C84 -24 80 -38 70 -50 L46 -30 L30 -58 L4 -30 L-12 -58 L-42 -28 L-56 -54 L-76 -34 C-84 -22 -86 -10 -84 0 L-94 30 Z'},
 11:{f:'M-100 0 C-108 -44 -100 -78 -78 -98 C-50 -138 40 -142 82 -104 C104 -80 110 -40 100 0 L90 -8 C90 -40 82 -60 66 -72 C30 -62 -30 -58 -70 -70 C-84 -56 -90 -36 -90 -8 Z',l:'M-52 -88 C-20 -112 30 -116 62 -98 M-38 -78 C-10 -94 26 -98 56 -86'},
 12:{b:'M-100 -50 C-136 10 -132 66 -112 94 C-60 106 60 106 112 94 C132 66 136 10 100 -50 Z',f:LOCK+'Q40 -20 0 -24 Q-40 -20 -80 -30 C-88 0 -90 30 -80 66 Q-86 80 -98 84 C-106 56 -110 20 -103 -20 Z'},
 13:{b:'M-100 -50 C-130 20 -124 130 -122 204 L122 204 C124 130 130 20 100 -50 Z',f:LOCK+'C70 -44 40 -40 22 -70 C6 -40 -40 -26 -80 -30 C-88 0 -90 30 -80 66 Q-86 80 -98 84 C-106 56 -110 20 -103 -20 Z'},
 14:{b:'M-98 -50 C-140 -10 -104 34 -134 70 C-156 110 -110 130 -134 204 L134 204 C110 130 156 110 134 70 C104 34 140 -10 98 -50 Z',f:LOCK+'C76 -56 60 -74 44 -86 C24 -48 -34 -26 -80 -26 C-88 0 -90 30 -80 66 Q-86 80 -98 84 C-106 56 -110 20 -103 -20 Z'},
 15:{b:'M40 -96 C96 -150 168 -104 152 -30 C146 10 164 44 138 92 C132 60 108 40 112 0 C114 -40 90 -70 40 -96 Z',f:TOP+'L96 44 L84 20 C88 -20 76 -50 50 -74 C24 -44 -24 -30 -76 -32 C-86 -14 -88 0 -84 20 L-96 44 Z'},
 16:{b:'M-84 -70 C-150 -84 -166 -10 -150 40 C-146 74 -152 100 -132 128 C-116 92 -104 60 -108 10 Z M84 -70 C150 -84 166 -10 150 40 C146 74 152 100 132 128 C116 92 104 60 108 10 Z',f:TOP+'L96 40 L84 14 C88 -8 86 -22 80 -32 Q58 -20 40 -36 Q20 -20 0 -36 Q-20 -20 -40 -36 Q-58 -20 -80 -32 C-86 -22 -88 -8 -84 14 L-96 40 Z'},
 17:{b:'M-34 -112 C-52 -150 52 -150 34 -112 Z',f:TOP+'L95 36 L84 12 C88 -16 80 -36 62 -52 C40 -30 20 -34 0 -48 C-20 -34 -40 -30 -62 -52 C-80 -36 -88 -16 -84 12 L-95 36 Z',l:'M-30 -112 Q0 -100 30 -112'}};Object.assign(HP,GL.HP);
function hpath(g,d,cx,cy,w,h){const n=d.match(/[A-Z]|-?[\d.]+/g);let i=0,c='';const X=()=>cx+n[i++]*w/100,Y=()=>cy+n[i++]*h/100;while(i<n.length){if(/[A-Z]/.test(n[i]))c=n[i++];if(c==='Z'){g.closePath();continue}if(c==='M')g.moveTo(X(),Y());if(c==='L')g.lineTo(X(),Y());if(c==='Q')g.quadraticCurveTo(X(),Y(),X(),Y());if(c==='C')g.bezierCurveTo(X(),Y(),X(),Y(),X(),Y())}}
function face(c,F,o={}){const team=o.cap||INK;if(o.fx?.bare)o={...o,cap:'',l:''};if(o.fx?.hc!==undefined)F={...F,hc:o.fx.hc};const g=c.getContext('2d'),k=o.k||c.width/200;g.setTransform(k,0,0,k,(o.ox||0)*k,(o.oy||0)*k);if(!o.k)g.clearRect(0,0,200,220);/* o.back 和 o.body 讓家門口換成全身（house.js） */if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,200,220)}g.lineJoin=g.lineCap='round';g.strokeStyle=INK;g.lineWidth=5;
  const w=62*HW[F.shape],h=64*HH[F.shape],cx=100,cy=94,sk=SKIN[F.skin],hc=HAIRC[F.hc],bw=66*BW[F.body];const P=(f,fill)=>{g.beginPath();f();if(fill){g.fillStyle=fill;g.fill()}g.stroke()};
  const head=()=>F.shape===1?g.roundRect(cx-w,cy-h,w*2,h*2,24):F.shape>3?hpath(g,'M-100 -10 C-100 -78 -58 -100 0 -100 C58 -100 100 -78 100 -10 '+['C100 48 50 100 0 100 C-50 100 -100 48 -100 -10','C100 40 44 102 0 102 C-44 102 -100 40 -100 -10','C100 46 84 66 40 96 Q0 108 -40 96 C-84 66 -100 46 -100 -10'][F.shape-4]+' Z',cx,cy,w,h):g.ellipse(cx,cy,w,h,0,0,7);
  // 戴帽子時只露出帽沿下面的頭髮
  o.back?.();const hp=HP[F.hair],hs=(d,line)=>{g.save();if(o.cap){g.beginPath();g.rect(0,cy-h*.5,200,220);g.clip()}g.beginPath();hpath(g,d,cx,cy,w,h);if(line){g.lineWidth=4;g.strokeStyle='#ffffff55'}else{g.fillStyle=hc;g.fill()}g.stroke();g.restore()};if(hp?.b)hs(hp.b);
  // 爆炸頭在最後面
  if(F.hair===3)P(()=>{for(let i=0;i<13;i++){const a=-Math.PI*1.12+i/12*Math.PI*1.24,x=cx+Math.cos(a)*(w+14),y=cy-10+Math.sin(a)*(h+10);g.moveTo(x+22,y);g.arc(x,y,22,0,7)}},hc);
  if(F.hair===3){g.fillStyle=hc;g.beginPath();g.ellipse(cx,cy-18,w+16,h+6,0,0,7);g.fill()}
  // 身體
  if(o.body)o.body();else P(()=>{g.moveTo(cx-bw,224);g.quadraticCurveTo(cx-bw,168,cx-22,160);g.lineTo(cx+22,160);g.quadraticCurveTo(cx+bw,168,cx+bw,224)},o.j||'#fff');
  if(o.no!==undefined){g.font='900 34px "Noto Sans TC",sans-serif';g.textAlign='center';g.fillStyle=o.jc||INK;g.fillText(o.no,cx,212)}
  WX.neck(g,o.fx?.neck,team);if(o.fx?.neck==='neck'){g.save();g.lineWidth=11;g.beginPath();g.ellipse(cx,160,34,22,0,.1,Math.PI-.1);g.stroke();g.lineWidth=6;g.strokeStyle='#ffcf3a';g.stroke();g.restore()}
  for(const s of[-1,1])P(()=>g.ellipse(cx+s*w,cy+6,10,14,0,0,7),sk);P(head,sk);
  // 頭髮
  g.save();g.beginPath();head();g.clip();g.fillStyle=hc;if(F.hair===0||F.hair===3)g.fillRect(0,0,200,cy-h*.55);if(F.hair===1){g.beginPath();g.ellipse(cx,cy-h*.62,w*1.2,h*.5,0,0,7);g.fill();g.fillRect(cx-w-4,cy-h,13,h*1.05);g.fillRect(cx+w-9,cy-h,13,h*1.05)}if(F.hair===2){g.fillRect(0,0,200,cy-h*.36);g.fillRect(cx-w-4,cy-h,16,h*1.25);g.fillRect(cx+w-12,cy-h,16,h*1.25)}if(F.hair===4){g.fillRect(cx-w-4,cy-h*.5,14,h*.75);g.fillRect(cx+w-10,cy-h*.5,14,h*.75)}g.restore();
  if(F.hair===4&&!o.cap){g.lineWidth=4;g.strokeStyle=hc;for(const x of[-10,2,13]){g.beginPath();g.moveTo(cx+x,cy-h+3);g.quadraticCurveTo(cx+x+8,cy-h-16,cx+x+18,cy-h-8);g.stroke()}g.strokeStyle='#fff9';g.beginPath();g.arc(cx-20,cy-h*.55,12,3.6,4.9);g.stroke();g.strokeStyle=INK;g.lineWidth=5}
  g.beginPath();head();g.stroke();
  if(hp){hs(hp.f);if(hp.l)hs(hp.l,1);else if(!o.cap){g.save();g.lineWidth=5;g.strokeStyle='#ffffff50';g.beginPath();g.ellipse(cx,cy-h*.38,w*.74,h*.6,0,Math.PI*1.2,Math.PI*1.42);g.stroke();g.restore()}}
  const ac=F.acc||[];if(ac[7])for(const s of[-1,1]){g.lineWidth=3;P(()=>g.ellipse(cx+s*(w+3),cy+25,5,5,0,0,7),'#ffd23e');g.lineWidth=5}if(o.fx?.erg)for(const s of[-1,1])GL.ears(g,o.fx.erg,cx+s*(w+4),cy+21,s);if(ac[8]){g.save();g.translate(cx+w*.68,cy-h*(o.cap?.24:.56));g.rotate(.6);g.lineWidth=3;P(()=>g.roundRect(-13,-5,26,10,5),'#ff6fa0');P(()=>g.ellipse(-4,0,3,3,0,0,7),'#fff');g.restore()}
  g.save();g.translate(cx-128*.5,cy-128*.5+6);g.scale(.5,.5);feat(g,F,o.mood,o.fx);g.restore();
  if(o.cap){P(()=>{g.moveTo(cx-w-3,cy-h*.42);g.bezierCurveTo(cx-w,cy-h*1.55,cx+w,cy-h*1.55,cx+w+3,cy-h*.42);g.closePath()},o.cap);P(()=>{g.ellipse(cx,cy-h*.4,w*.98,11,0,0,7)},o.cap);if(o.l){g.font='27px Huninn,"PingFang TC",sans-serif';g.textAlign='center';g.lineWidth=6;g.strokeText(o.l,cx,cy-h*.66);g.fillStyle='#fff';g.fillText(o.l,cx,cy-h*.66)}}
  if(o.fx?.bump){const y=cy-h*(o.cap?1.18:1.02);P(()=>g.arc(cx+20,y,15,Math.PI,0),'#ff8d78');g.lineWidth=4;g.beginPath();g.moveTo(cx+13,y-7);g.lineTo(cx+27,y-3);g.moveTo(cx+26,y-10);g.lineTo(cx+15,y);g.stroke()}
  g.setTransform(1,0,0,1,0,0)}
/* 3D 角色的頭髮，戴著帽子時露出下面那一圈，帽子被打飛就看得到全部 */
// 脫帽時把瀏海畫在 3D 的臉上，跟大頭照用同一份髮型路徑
function bangs(g,F){const p=HP[F.hair];g.save();g.fillStyle=HAIRC[F.hc];g.strokeStyle=INK;g.lineWidth=9;g.lineJoin='round';if(p){g.beginPath();hpath(g,p.f,128,116,124,128);g.fill();g.stroke()}else if(F.hair!==4){const y=F.hair===2?70:46,s=F.hair===0||F.hair===3?0:F.hair===2?22:16;g.beginPath();g.moveTo(-9,-9);g.lineTo(265,-9);g.lineTo(265,150);if(s){g.lineTo(256-s,150);g.lineTo(256-s,y)}else g.lineTo(265,y);g.lineTo(s||-9,y);if(s)g.lineTo(s,150);g.lineTo(-9,150);g.closePath();g.fill();g.stroke()}g.restore()}
// bare 是沒戴帽子，頭頂的刺、捲髮、爆炸頭和丸子才要加
function hair3(F,bare){return(bake,sph,at)=>{const c=HAIRC[F.hc],e=bare?.8:.98,b=Math.PI/2+e,bl=Math.PI*2-e*2,P=[];if(F.hair!==4)P.push([sph(.402,0,7,0,1.12),c]);if(bare){const top=(n,y,d,r)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push([at(sph(r),Math.sin(a)*d,y,Math.cos(a)*d),c])}};if(F.hair===3){top(9,.28,.33,.19);top(5,.45,.16,.19)}if(F.hair===9){top(9,.25,.31,.12);top(5,.38,.15,.13)}if(F.hair===8)for(const[x,y,z,r]of[[0,.44,.05,0],[-.2,.38,.05,.5],[.2,.38,.05,-.5],[-.32,.24,0,1],[.32,.24,0,-1],[0,.38,-.22,0]])P.push([at(new X.T.ConeGeometry(.12,.24,6).rotateZ(r),x,y,z),c]);if(F.hair===17)P.push([at(sph(.17),0,.46,-.04),c])}
  // 新髮型：短的包住後腦，長的往下接，馬尾和丸子另外加
  const H=F.hair,B=(r,x,y,z)=>P.push([at(sph(r),x,y,z),c]);if(H>4)P.push([sph(.412,b,bl,.9,H>11?1.3:1.02),c]);if(H===8)for(const x of[-.24,-.08,.08,.24])B(.075,x,-.02,-.4+Math.abs(x)*.35);if(H===9)for(let i=0;i<7;i++){const a=i/6*Math.PI;B(.14,Math.cos(a)*.38,.02,-Math.sin(a)*.36)}if(H===10){B(.2,0,-.3,-.26);B(.13,-.2,-.32,-.2);B(.13,.2,-.32,-.2)}
  if(H===12){B(.24,-.2,-.14,-.2);B(.24,.2,-.14,-.2)}if(H>11&&H<15)for(let i=0;i<(H===12?1:4);i++)B(.22,0,-.16-i*.17,-.29);if(H===13||H===14)for(let i=0;i<4;i++)for(const x of[-.18,.18])B(.21-i*.01,x+(H===14?(i%2?.05:-.02)*Math.sign(x):0),-.16-i*.17,-.27);if(H===15){B(.12,0,.06,-.46);B(.13,0,-.1,-.55);B(.12,0,-.27,-.57);B(.09,0,-.42,-.53)}if(H===16)for(const x of[-1,1]){B(.12,x*.44,0,-.14);B(.12,x*.5,-.17,-.14);B(.09,x*.5,-.33,-.12)}if(H===17)B(.17,0,.2,-.42);if(H>17)GL.hair(H,P,B,c,sph,at);if(F.hair===0)P.push([sph(.4,b,bl,.9,.75),c]);if(F.hair===1)P.push([sph(.41,b,bl,.9,1.1),c]);if(F.hair===2)P.push([sph(.418,b,bl,.9,1.25),c]);if(F.hair===4)P.push([sph(.405,b,bl,1.2,.6),c]);
  if(F.hair===3)for(let i=0;i<9;i++){const a=i/8*Math.PI*1.3-Math.PI*.15;P.push([at(sph(.2),Math.cos(a)*.43,.12-.1*Math.sin(a),-Math.sin(a)*.4-.04),c])}return bake(P,.02)}}
const kit=(me=Z.me)=>{const c=Z?.club&&['signed','pro','ret'].includes(Z.stage)?club(Z.club):school();return{cap:c.c,l:c.l,j:'#fff',jc:c.c,no:me.no}};
const fx=()=>({eye:Z?.fx?.eye>0,bump:Z?.fx?.bump>0,...(Z?.nocap?{bare:1,hr:Z.me.face.hair}:{}),...(pro()||Z?.eq&&HR?.fam().length?P0.look():{})});
/* 把自己放進 3D 場景：打架和坐板凳看得到 */
function hero(slot=0,f=fx(),k=kit()){const bare=!!f.bare,F=f.hc===undefined?Z.me.face:{...Z.me.face,hc:f.hc};DG.hero({key:JSON.stringify([F,k.cap,k.l,f]),shoe:f.shoe,neck:f.neck==='neck'&&WX.chain,act:WX.ACT[Z.eq?.sig],j:'#ffffff',pn:'#fffdf2',cp:k.cap,sl:k.cap,sk:SKIN[F.skin],w:[.84,1,1.12,1.28,.92][F.body],l:k.l,bare,hair:hair3(F,bare),draw:(g,m)=>{if(bare)bangs(g,F);feat(g,F,m,f)},add:P0.gear(f)},slot)}

/* ==================== 特性怎麼影響比賽 ==================== */
// 生涯沒有難度可選：每個人都一樣，高中一年級最好上手，每年自然變難一點。0 是新手、1 是一般、2 是職棒
const level=()=>pro()?Math.min(CFG.hard.max,CFG.hard.pro+CFG.hard.up*((Z.py||1)-1)):CFG.hard.hs[(Z.y||1)-1]??CFG.hard.hs[2];
// 腳程 0 到 1：自己看特性，隊友和對手天生固定。三壘安打的機會跟著腳程走，平均大約是安打的 3%
const spd=n=>n===Z.me.n?Z.ab.spd/100:hash(Z.id+NAMES.base(n)+'spd'),d3=n=>.004+.055*spd(n)**1.5;
function mods(){for(const k in MO)delete MO[k];if(!on||!Z?.me)return;SK.gr();const a=Z.ab,p=Z.punch,f=k=>a[k]/100;
  Object.assign(MO,{lv:level(),plv:CFG.hard.foe[pro()?1:0],nohint:pro(),chair:Z.eq?.chair||'',ring:CFG.ring[(Z.y||1)-1]??1,kmb:SK.mound().km,me:Z.me.n,hb:Z.me.hb,hand:Z.me.hp,pow:.93+SK.hitP()*.0022,run:(.96+f('spd')*.3)*(Z.fx.tire>0?.94:1),spd,steal:.97+f('spd')*.17,ringR:SK.ring(a.bat+(!pro()&&Z.y===1?SK.CFG.ring.y1:0)),ringL:SK.CFG.ring.r,win:SK.swingW(a.bat),ctl:1.05-f('ctl')*.65,eye:.98+f('eye')*.22,cue:f('eye')*.16,reach:.97+dv()*.0042,talk:f('talk')*.7,fake:f('fake')*.75,wake:a.fake>=CFG.lv[0],
    jab:.95+f('fist')*.25+p.s*.0055,dmg:.92+f('fist')*.3+p.d*.006,foot:.97+f('fist')*.1+p.m*.0035,
    fhp:(n,i)=>pro()?P0.fhp(n,i):21+Z.y*2,
    // 隊友幫忙打架的血量：好兄弟全力幫你，被揍太多次的只會站在旁邊看
    nm:i=>who(DEFP[i]),hate:i=>(mate(who(DEFP[i]))?.a||0)>=3,
    drop:n=>{const m=mate(who([,'1B','2B','3B','C'][n]));return!!m&&(m.a>=5?Math.random()<.55:m.a>=3?Math.random()<.4:m.a>=2?Math.random()<.16:0)},
    mad:me=>{const L=DEFP.map((p,i)=>[mate(who(p))?.a||0,i]).filter(x=>x[1]!==me&&x[0]>=3).sort((x,y)=>y[0]-x[0]);return L.length?L[0][1]:-1},
    rage:(i,h,ok,hit)=>{const m=mate(who(DEFP[i]));if(!m)return'';if(ok===2&&hit&&!h)m.a=Math.max(0,m.a-1);return h?sock(m,ok):''}});
  MO.hp=n=>{const m=mate(n);if(n===Z.me.n)return 30;if(!m)return 22;return m.a>=5?3:m.a>=2?12:Math.min(30,m.f>=4?30:20+lvOf(a.cap)*3+(m.f>=2?3:0))};if(pro())P0.mods(MO)}
// 今天守 p 的是誰
function who(p){const g=Z.G;if(!g)return Z.mates.find(m=>m.p===p)?.n;return p==='P'?g.pit:g.line[g.at[p]]}
/* 揍隊友：ok 0 沒道理、1 他真的漏接、2 他先動手 */
const OW=['','「欸你幹嘛！」','他瞪你，之後補位會慢半拍','他開始故意漏接，也可能回揍你','他整場都不想看到你'];
function sock(m,ok){if(ok){m.a+=.15;return pick(['「好啦，是我不對。」','「下次一定接好！」','「打得有道理…」'])}m.h++;m.bad++;m.a=Math.floor(m.a)+1;m.f=Math.max(0,m.f-2);trust(-1);if(Z.G)Z.G.t.bad++;add(Z.tot,'bad');if(m.a>=5&&!m.foe){m.foe=1;news(m.n+'把你當成死對頭了')}return m.n+'：'+(m.a>=5?'「從今天起，有你沒有我！」':OW[Math.min(4,m.a)])}
const trust=n=>{Z.trust=cl(Z.trust+(n>0?n*(1+Z.ab.cap/90):n),0,100)},news=s=>{(Z.news||=[]).unshift(s);Z.news.length=Math.min(8,Z.news.length)};
const buddy=(m,n)=>{m.f=Math.min(6,m.f+n*(Z.ab.cap>=CFG.lv[0]?1.5:1));m.a=Math.max(0,m.a-1);if(m.f>=4&&!m.bro){m.bro=1;news(m.n+'變成你的好兄弟，打架會衝第一個')}if(m.foe&&m.a<3)m.foe=0};
// 各位置的守備各練各的：野手去投球那場練的是投手的守備（Z.dvp），原本位置的不會進步（作者定的）
const dv=()=>{if(!(Z.dvp>=0))Z.dvp=Z.ab.dive;return Z.me.pos!=='P'&&Z.G?.pos==='P'?Z.dvp:Z.ab.dive},hill=t=>Z.me.pos!=='P'&&!!(t.po||t.ph||t.pbb||t.phb);
function upP(n){dv();const u=Z.used.dvp||0,v=Math.min(n,Math.max(0,CFG.cap-u));Z.dvp=Math.min(100,Z.dvp+v);Z.used.dvp=u+v}
// 職棒的特性在季末才算，先把投球那場的守備另外記著
function hillPro(t){if(!hill(t))return;const p=Z.hl||={sp:0,good:0};p.sp+=t.sp||0;p.good+=t.good||0;for(const k of['sp','good'])upP((t[k]||0)*CFG.gain[k][1]*SK.CFG.role.gain)}
function grow(t,q=1){const H=hill(t);const w0=TR.map(x=>lvOf(Z.ab[x.k]));SK.play(t,q);for(const k in CFG.gain){const[a,v]=CFG.gain[k],n=k==='win'?t.won:t[k]||0;if(n){const x=n*v*q*(H&&a!=='fist'?SK.CFG.role.gain:1);H&&a==='dive'?upP(x):up1(a,x)}}return TR.filter((x,i)=>lvOf(Z.ab[x.k])>w0[i]).map(x=>x.k)}
// 三圍以外的特性加 n，一年有上限，打架沒有
function up1(a,n){const u=Z.used[a]||0,v=a==='fist'?n:Math.min(n,Math.max(0,CFG.cap-u));Z.ab[a]=Math.min(100,Z.ab[a]+v);Z.used[a]=u+v}
// 事件和板凳選擇題加的：三圍 1，其他 2
const bump=k=>SK.bump(k)||up1(k,2);
function nicks(){const L=[];for(const[k,n,,f]of NICK)if(!Z.nick.includes(k)&&f(Z.tot)){Z.nick.push(k);Z.title=k;L.push(n);news('大家開始叫你「'+n+'」')}return L}
const nickN=k=>NICK.find(x=>x[0]===k)?.[1]||'';

/* ==================== 聯盟成績：[安打, 全壘打, 打點, 打架積分, 守備次數, 守備總分, 投球局數, 失分, 裁判積分, 打數, 有記打數的安打, 盜壘, 勝投, 三振, 救援] ==================== */
const plus=(i,n,...v)=>{if(pro())return P0.plus(i,n,v);const a=(Z.lg[i]||={})[n]||=[0,0,0,0,0,0,0,0,0,0,0];v.forEach((x,j)=>a[j]=j===21?Math.max(a[j]||0,x):(a[j]||0)+x)},bats=(i,n,h)=>plus(i,n,0,0,0,0,0,0,0,0,0,1,h);
const AW=[['mvp','年度 MVP','分'],['avg','打擊王',''],['hr','全壘打王','支',1],['hit','安打王','支',0],['rbi','打點王','分',2],['pit','最好運投手',''],['win','勝投王','場',12],['so','三振王','次',13],['sv','救援王','場',14],['gold','金手套','分',4],['brawl','打架王','分',3],['ump','裁判收集者','分',8],['sb','盜壘王','次',11],...SX.KING.map(([k,n,u])=>[k,n,u,15+SX.FK.indexOf(k)])];
/* 打架統計：聯盟的存在第 15 格以後，照 SX.FK 的順序（最後一格是最高連擊，取最大），自己一輩子的存在 Z.tot（場外、明星賽都算）。打席裡的架先放 FQ，打席結束才記，中途離開會重打 */
let FQ=[];const fkV=d=>[...Array(15).fill(0),...SX.FK.map(k=>d[k]||0)],lgF=(s,n,d)=>{const g=Z.G;if(pro())P0.fight(s,n,d);else plus(s?g.opp:mi(),n,...fkV(d))};
function fightIn(fs,ing){const g=ing&&Z.G,m=fs[0][Z.me.n];if(m)for(const k of SX.FK)add(g?g.t:Z.tot,k,m[k]||0);if(g?.star&&Z.star)SX.fold(Z.star.fi||={},fs);else if(g&&!g.pk)fs.forEach((D,s)=>{for(const n in D)lgF(s,n,D[n])})}
DG.heard.push((fs,tag)=>{if(!on||SN.on||!Z?.me)return;const g=Z.stage==='try'?null:Z.G;if(tag==='duel'&&g)FQ.push(fs);else fightIn(fs,tag==='game'&&g)});
const batV=a=>a[0]+a[1]*3+a[2]*2+a[3]+(a[4]>=3?a[5]/a[4]/10:0),mvpV=a=>Math.round(batV(a)+X.SX.pitV(a[6],a[7],a[13],a[12],a[14]));
// 其他學校今天也打了一場，成績分給他們的球員
// 其他投手的一場：投幾個出局、丟幾分、勝投、救援，三振照人算
const kOf=(n,o)=>{const p=.15+hash(Z.id+NAMES.base(n)+'pk')*.15;let k=0;while(o-->0)if(Math.random()<p)k++;return k},arm1=(i,n,o,ra,win,sv)=>plus(i,n,0,0,0,0,0,0,o/3,ra,0,0,0,0,win,kOf(n,o),sv);
// 高中打到一半的舊存檔沒有記勝投和三振：自己的照成績補，別人照投過的局數補
if(Z?.lg&&!Z.lgp){if(Z.stage==='hs')Z.lg.forEach((T,i)=>{for(const n in T||{}){const a=T[n];if(!a[6])continue;if(i===Z.sc&&n===Z.me.n){a[12]=Z.st.pw||0;a[13]=Z.st.pk||0;a[14]=Z.st.sv||0;continue}let g=Math.round(a[6]/CFG.innings),w=0;const p=cl(.5+(2.5-a[7]*CFG.innings/a[6])*.15,.1,.9);while(g-->0)if(Math.random()<p)w++;a[12]=w;a[13]=kOf(n,Math.round(a[6]*3));a[14]=0}});Z.lgp=1}
function league(skip){SC.forEach((_,i)=>{if(i===mi()||i===skip)return;credit(i,pick([0,1,1,2,2,3,4,5]),pick([0,1,2,2,3,4]))})}
// bat 是 0 表示這場是跟我們打的，打擊成績已經在場上記過了；pit 是 0 表示投手也記過了
function credit(i,r,ra,bat=1,pit=1){const c=crewOf(i),w=c.slice(0,9).map(n=>.35+(n===ST.rn?ST.CFG.lot:hash(Z.id+Z.y+NAMES.base(n)+i)**2)*2),lot=()=>{let q=Math.random()*w.reduce((a,b)=>a+b,0),j=w.findIndex(x=>(q-=x)<0);return c[j<0?0:j]};if(bat){for(let k=0;k<r+2;k++){const n=lot();plus(i,n,1);bats(i,n,1)}for(let k=0;k<r;k++){const n=lot(),h=Math.random()<(n===ST.rn?ST.CFG.hr:.17);plus(i,n,h?1:0,h?1:0,1);if(h)bats(i,n,1)}for(let k=0;k<15;k++)bats(i,c[Math.random()*9|0],0)}if(Math.random()<.35)plus(i,lot(),0,0,0,0,0,0,0,0,0,0,0,1);{const f=Math.random()<.16?lot():0;if(f)plus(i,f,0,0,0,3);if(bat&&(f||Math.random()<.14)){const L=f?[f]:[];for(let k=0;k<40&&L.length<6;k++){const n=lot();if(!L.includes(n))L.push(n)}const D=SX.riot(L);for(const n in D)plus(i,n,...fkV(D[n]))}}if(Math.random()<.03)plus(i,lot(),0,0,0,0,0,0,0,0,1);for(const n of c.slice(0,8))if(Math.random()<.6)plus(i,n,0,0,0,0,1,cl(56+hash(Z.id+NAMES.base(n)+'g')*28+rnd(-20,20),0,100));if(!pit)return;const m=Z.g%2,win=r>ra?1:0,rel=win&&r-ra<4&&Math.random()<.35?1:0;arm1(i,c[9+m],(CFG.innings-rel)*3,ra,win,0);if(rel)arm1(i,c[10-m],3,0,0,1)}
function awards(){if(!Z?.lg||!Z.me)return null;const Pr=pro(),IP=CFG.innings,chart=(k,j,own)=>{const L=[];(Pr?P0.rows():Z.lg).forEach((o,i)=>{if(own&&i!==mi()||!o)return;for(const n in o){const a=o[n];let v;if(k==='pit'){if(a[6]<Math.max(Pr?3:5,Z.g*(Pr?.5:1.5)))continue;v=+(a[7]*IP/a[6]).toFixed(2)}else if(k==='avg')v=a[9]>=Math.max(2,Z.g*1.2)?a[10]/a[9]:0;else v=k==='mvp'?mvpV(a):k==='gold'?a[4]>=Math.max(1,Z.g*.35)?Math.round(a[5]/a[4]):0:a[j];if(v>0||k==='pit')L.push({n,s:TMS()[i].n,me:i===mi()&&n===Z.me.n,i,v:k==='pit'?v.toFixed(2):k==='avg'?v>=1?'1.000':v.toFixed(3).slice(1):v})}});L.sort((x,y)=>(k==='pit'?x.v-y.v:y.v-x.v)||(y.me?1:0)-(x.me?1:0));L.forEach((x,i)=>x.r=i&&L[i-1].v===x.v?L[i-1].r:i+1);return L};
  return{t:Pr?P0.awT():Z.stage==='hs'?`高中${'一二三'[Z.y-1]}年級個人榮譽，打完 ${Z.g} 場。12 所高中一起比，黃底是你。`:'高中三年級的最後成績，黃底是你。',cats:AW.map(([k,n,u,j])=>{const L=chart(k,j),t=L.slice(0,5),me=L.find(x=>x.me);if(me&&!t.includes(me))t.push(me);return{k,n,u,d:SX.BR.find(x=>x[0]===k)?.[4],top:t,mine:chart(k,j,1).slice(0,9)}})}}

/* ==================== 一場比賽 ==================== */
const tNow=()=>({...st0(),won:0});
function lineup(pos){const b=F8.map(p=>Z.mates.find(m=>m.p===p).n),at=Object.fromEntries(F8.map((p,i)=>[p,i])),i=pos==='P'?8:at[pos],old=b[i];
  // 你固定打第三棒，原本那個位置的人去坐板凳
  b[i]=b[2];const p2=F8[2],pi=pos==='P'?'DH':pos;b[2]=Z.me.n;if(pi!==p2){at[p2]=i;at[pi]=2}return{line:b,at,old,bench:[old,...Z.mates.filter(m=>m.p==='B').map(m=>m.n)].filter(n=>n!==Z.me.n)}}
// 這一場能不能先發：自己選坐板凳就不會
// 職棒兼做另一邊（投手打擊、野手投球）要先從後段替補開始，表現好隔年才能先發（作者定的）。舊存檔打過一季的算已經可以
const two=()=>!pro()||(Z.two??=Z.py>1?1:0),noBat=()=>Z.me.pos!=='P'||Z.stage==='try'?0:!two()||Z.nb?1:0;
const starts=()=>!Z.bn&&(Z.trust>=CFG.trust.start||Math.random()<Z.trust/70);
// 選了後援，而且這一場會去投球：投手隨時可以，野手要先過了兼做投手那一關。坐板凳和代打的日子不算
const relOn=()=>!!Z.job&&!Z.bn&&(Z.me.pos==='P'?Z.today!=='B':Z.today==='P'&&two());
function newGame(kind){const pk=kind==='pk'||kind==='star',Pr=pro()&&!pk,pin=Pr&&Z.me.pos==='P'&&Z.today==='B'&&!two(),jb=!pk&&Z.stage!=='try'&&!pin&&relOn()?1:0,pos=pin?pick(F8.filter(p=>p!=='C'&&p!=='DH')):!jb&&Z.today&&Z.today!=='B'?Z.today:Z.me.pos,L=lineup(pos),n=(Z.y-1)*CFG.games+Z.g,opp=pk?-1:Pr?P0.opp():CU.opp(),P=Z.mates.filter(m=>m.p==='P'),first=pk||!Z.bn&&!pin&&!(jb&&noBat())&&(starts()||!Pr&&CU.up()&&Z.cp.r>3);
  const aw=Pr?P0.aw():n%2,g={pk:pk?1:0,opp,pos,...L,aw,nb:kind==='star'||pin?0:noBat(),pin:pin?2+Math.random()*(CFG.innings-2)|0:0,stay:pin&&Math.random()<.5?1:0,rin:CFG.innings-2+Math.random()*2|0,rel:pos==='P'&&Z.me.pos!=='P'&&!pk&&!two()?1:0,job:jb,inn:1,half:aw,outs:0,bases:[0,0,0],pb:[[],[]],us:0,th:0,ls:[[],[]],from:0,ord:0,oo:0,N:pk?CFG.pick:CFG.innings,in:first?1:0,first:first?1:0,pit:pos==='P'&&first&&!jb?Z.me.n:P[n%P.length].n,ej:0,t:tNow(),news:[],fld:{n:0,err:0,errN:-9},cnt:0,hc:0,n:0,used:[],rage:0,hbp:0,sat:0,str:pk?.45:Pr?P0.str(opp):strH(opp)};
  if(g.rel){Object.assign(g,lineup(Z.me.pos),{pos:Z.me.pos,pit:P[n%P.length].n})}
  if(!first||g.nb){const me=g.line.indexOf(Z.me.n);g.line[me]=g.old;g.bench=g.bench.filter(x=>x!==g.old)}
  if(kind==='star')return P0.starG(g);if(Pr)P0.gameOn(g);else if(!pk){g.cup=g.po=1;g.sc=Z.y===CFG.years?scouts(Z.cp.me):0;g.str=Math.min(.85,g.str+(CU.up()?Z.cp.r*.03:0));P0.LV.gameOn(g)}if(kind!=='star'&&Z.stage!=='try')EVT.gameOn(g);
  // 野團的隊友是路人，揍了也不影響學校的隊友
  if(pk){const S=shuf(STR),N={};const f=n=>n===Z.me.n?n:N[n]||=S.pop()||'路人';g.line=g.line.map(f);g.bench=g.bench.map(f);g.pit=f(g.pit);g.old=f(g.old)}return g}
const them=g=>g.star?P0.starT(1):g.pk?{n:'路人雜牌軍',s:'路人',l:'路',c:'#6d7683',q:['我下班才來打的','等一下還要去接小孩']}:TMS()[g.opp],crewG=g=>g.star?g.foes:g.pk?['水電行老闆','送貨大哥','外送員','退休老師','健身教練','路過的','補習老師','公園阿伯','里長','隔壁同學','快遞員','社區保全']:crewOf(g.opp);
const bot=g=>g.aw?!g.half:!!g.half,walked=g=>bot(g)&&g.inn>=g.N&&(g.aw?g.th>g.us:g.us>g.th),slot=2,isMe=g=>g.in&&!g.ej,tn=g=>[g.star?P0.starT(0).s:g.pk?'野團':school().s,them(g).s];
const force=(g,k)=>{const B=g.bases;if(B[0]&&B[1]&&B[2])g[k]++;else if(B[0]&&B[1])B[2]=1;else if(B[0])B[1]=1;B[0]=1},adv=(g,n,k)=>{const B=g.bases;if(n>3){g[k]+=1+B[0]+B[1]+B[2];g.bases=[0,0,0]}else if(n===3){g[k]+=B[0]+B[1]+B[2];g.bases=[0,0,1]}else if(n===2){g[k]+=B[2]+B[1];g.bases=[0,1,B[0]]}else{const h=B[1]&&Math.random()<.5;g[k]+=B[2]+(h?1:0);g.bases=[1,B[0],h?0:B[1]]}};
/* 這一場兩隊的投手，照上場順序：g.pb=[我們, 對手]，每個人是 [名字, 抓到幾個出局, 失分, 三振]。
   g.wp 是最後一次超前時兩邊的投手（勝投和敗投），和賽季的算法一樣。h 是 1 表示我們在打擊 */
// 對手用到第幾個投手：第 4 局起換後援，危機換投（g.hk）會提早
const foeN=g=>Math.max(g.inn>3?1:0,g.hk||0),foeArm=g=>g.fix?.n||crewG(g)[9+foeN(g)];
function arms(g,h,o,r,k=0,n=h?foeArm(g):g.pit){if(!g.pb)return;const L=g.pb[h?1:0];let a=L.find(x=>x[0]===n);if(!a)L.push(a=[n,0,0,0]);a[1]+=Math.max(0,o);a[2]+=Math.max(0,r);a[3]+=k;const d=Math.sign(g.us-g.th);if(d!==(g.ld||0)){g.ld=d;g.wp=d?[g.pb[0].at(-1)?.[0]||g.pit,g.pb[1].at(-1)?.[0]||foeArm(g)]:0}}
// 一場的結果：誰勝、敗、救援
const result=g=>{const w=Math.sign(g.us-g.th),a=w>0?0:1,P=g.pb;if(!w||!g.wp)return{};const z=P[a].at(-1);return{w:g.wp[a],l:g.wp[1-a],sv:z&&z[0]!==g.wp[a]&&z[1]&&Math.abs(g.us-g.th)<4?z[0]:''}};
// 不是你的打席直接算結果
function sim(g){if(g.half&&g.bx&&g.line[g.ord%9]===Z.me.n)return P0.autoBat(g);const h=g.half,k=h?'us':'th',c=h?-(lvOf(Z.ab.cap)*.012)-(g.ms||0):(g.str-.5)*.25*-1,n=h?g.line[g.ord%9]:crewG(g)[g.oo%9],a=g[k],i=h?mi():g.opp,o0=g.outs,r=SK.duel(n,h?crewG(g)[9+foeN(g)]:g.pit,c);let w;
  if(r==='k'||r==='out'){g.outs++;w=r==='k'?'三振':pick(['滾地球出局','飛球出局']);if(!g.pk)bats(i,n,0)}else if(r==='bb'){force(g,k);w='保送'}else{const b={h:1,d2:2,d3:3,hr:4}[r];adv(g,b,k);w=['','一壘安打','二壘安打','三壘安打','全壘打'][b];if(!g.pk){plus(i,n,1,b>3?1:0,g[k]-a);bats(i,n,1)}}
  if(!h&&g.pit===Z.me.n)hurl(g,r,g.outs-o0,g[k]-a);
  if(g.bx)P0.sim(g,h,n,w,g[k]-a,g.outs-o0);g.news.push(n+w);g.news=g.news.slice(-3);h?g.ord++:g.oo++;arms(g,h,g.outs-o0,g[k]-a,r==='k'?1:0)}
// 你在投球的時候，記下對手打得怎樣
// r 是打席結果（空的表示打席還沒結束），un 是不算自責分的失分
function hurl(g,r,o,run){const t=g.t,k={bb:'pbb',k:'pk',h:'ph',d2:'ph',d3:'ph',hr:'ph',hb:'phb'}[r];t.pg=1;if(r)add(t,'bf');if(r==='hr')add(t,'phr');o=Math.max(0,o);run=Math.max(0,run);add(t,'po',o);add(t,'eo',o);add(t,'pr',run);if(k)add(t,k)}
/* 你守備的一個打席，每個投手各抓幾個出局、丟幾分：[名字, 出局, 失分, 打席是不是他的]。打到一半被驅逐，後面算接手的人 */
function parts(g,S,A){const o1=g.outs,r=Math.max(0,S.opp-g.th);if(!A)return[[g.pit,Math.max(0,S.outs-o1),r,1]];
  const sc=S.sc||[],L=[],P=(n,o,f)=>L.push([n,Math.max(0,o),sc.filter(x=>(x[2]||g.pit)===n).length,f?1:0]);let o=o1;for(const[n,,q]of S.pout||[]){P(n,q-o,A.sb===undefined&&n===g.pit);o=q}P(S.pout?S.me:g.pit,S.outs-o,!S.pout||A.sb!==undefined);return L}
// 打席結果的代號。沒有 A 的是內野和外野守備
const kind=(S,A,outs)=>{if(A){const e=A.end;return A.nob?'':e==='k'||e==='bb'?e:e==='hbp'?'hb':!A.bto?'out':A.er?'er':A.bto===4?'hr':A.hit||!A.bo?'h':'out'}const q=S.play,b=q.mv.find(m=>!m[0])?.[1]??0;return q.hr?'hr':!b?(q.ca||q.inf?'out':/* 打到外野，想多跑一個壘才被抓到，還是安打 */'h'):q.inf&&(q.eu||q.et!==undefined)?'er':q.inf&&outs>0&&!q.ca?'out':'h'};
// 突發事件讓對手出局或上壘，也要算在投手身上。k 是被三振
function happen(g,f,o){if(!f.out&&!f.on)return;const h=g.half,out=f.out?1:0;if(h){arms(g,1,out,0);if(g.bx)P0.ev(g,{bf:1,o:out,pbb:f.on?1:0},pick(g.line.filter(n=>n!==Z.me.n)));return}const me=g.pit===Z.me.n;if(me)hurl(g,f.k?'k':out?'out':'h',out,0);arms(g,0,out,0,f.k?1:0);if(g.bx)P0.ev(g,{bf:1,o:out,pk:f.k?1:0,ph:f.on?1:0},o);else if(!g.pk){if(f.on)plus(g.opp,o,1);bats(g.opp,o,f.on?1:0)}}
// 一場結束：勝敗和救援看 g.wp。更新前就在打的那一場沒有 g.pb，照舊的算法
function decide(g,w,l,all){const t=g.t;if(!t.pg)return;if(g.pb){const q=result(g),n=Z.me.n,P=g.pb[0];if(q.w===n)t.pw=1;if(q.l===n)t.pl=1;if(q.sv===n)t.sv=1;if(P[0]?.[0]===n){t.gs=1;if(P.length<2){t.cg=1;if(!g.th)t.sho=1}}return}const end=g.pit===Z.me.n;if(w&&t.po*2>=all)t.pw=1;if(l&&t.pr*2>=g.th)t.pl=1;if(g.first){t.gs=1;if(end){t.cg=1;if(!g.th)t.sho=1}}else if(w&&end&&!t.pw&&g.us-g.th<4)t.sv=1}
function play(kind){if(!Z.G&&!kind&&pro()&&P0.SP.stop())return;if(!Z.G){Z.G=newGame(kind);Z.today='';if(kind!=='pk'&&kind!=='star'){const F=Z.mates.filter(m=>m.a>=5);if(F.length&&Math.random()<.4){save();return grudge(pick(F))}}}save();mods();dress();next()}
function next(){const g=Z.G;for(const fs of FQ)fightIn(fs,1);FQ=[];for(let z=0;z<400;z++){if(walked(g)||g.over)return finish();if(g.outs>=3){if(turn(g))return finish();continue}
    if(EVT.game(g))return;
    hook(g);if(g.half){if(!g.in&&g.inn>=(g.pin||g.N-1)&&!(g.job&&g.pos==='P')/* 後援等教練叫 */){// 後段代打上場。只投球的投手（nb 1）不進打線，職棒第一年的投手代打（pin）哪一局都可能
        const nb=g.nb;if(g.pos==='P')g.pit=Z.me.n;g.in=1;if(nb===1)g.news.push(coach()+'：「'+Z.me.n+'，換你上去投！」');else{const i=g.line.indexOf(g.old);if(i>=0)g.line[i]=Z.me.n;g.ord+=(slot-g.ord%9+9)%9}if(nb!==1)g.news.push(coach()+'：「'+Z.me.n+'，去代打！」')}
      if(isMe(g)&&g.ord%9===slot&&g.line[slot]===Z.me.n){save();return batNow()}sim(g)}
    else{if(!g.in&&!g.sat){g.sat=1;save();return sit()}
      if(g.pin&&g.in&&!g.ej&&!g.pd){/* 代打完：留下來守備，或是換人 */g.pd=1;if(g.stay)g.news.push(coach()+'：「'+Z.me.n+'，留下來守'+PN[g.pos]+'！」');else{g.ej=3;const i=g.line.indexOf(Z.me.n);if(i>=0)g.line[i]=g.bench.shift()||'替補';g.news.push(coach()+'：「'+Z.me.n+'，辛苦了，下來休息。」')}}
      if(g.rel===2&&g.inn>g.rin){/* 投完一局，回去守原本的位置 */g.rel=3;[g.at[Z.me.pos],g.at.DH]=[g.at.DH,g.at[Z.me.pos]];g.pos=Z.me.pos;if(g.pit===Z.me.n)g.pit=pens(g)[0]||g.pit0;mods()}
      if(g.rel===1&&isMe(g)&&g.inn>=g.rin){/* 野手上去投一局，指定打擊去補他的位置 */g.rel=2;g.rin=g.inn;g.pit0=g.pit;[g.at[g.pos],g.at.DH]=[g.at.DH,g.at[g.pos]];g.pos='P';g.pit=Z.me.n;g.news.push(coach()+'：「'+Z.me.n+'，換你上去投！」');mods()}
      const[pr,mh,mg]=CFG.play[g.pos]||CFG.play.F;if(isMe(g)&&g.pos==='P'&&g.pit===Z.me.n&&(g.own=key(g))){g.ow=(g.ow||0)+1;g.owi=g.inn;save();return fieldNow()}if(isMe(g)&&g.pos!=='P'&&rvUp(g)&&!g.rvo){g.rvo=1;g.hc++;g.cnt++;save();return fieldNow()}if(!rvUp(g))g.rvo=0;if(isMe(g)&&(g.pos!=='P'||g.pit===Z.me.n)&&g.hc<mh&&g.cnt<mg&&(Math.random()<pr||g.outs===2&&!g.hc&&g.inn>1&&g.cnt<g.inn-1)){g.hc++;g.cnt++;save();return fieldNow()}sim(g)}}}
/* 危機換投（pen.js）和玩家當後援。g.job 是 1 等教練叫、2 已經上去投。
   後援什麼時候上場：後段隊友快撐不住（滅火），或倒數第二局起領先 3 分以內（關門）；都沒遇到，最後一次守備也會上去投 */
const pens=g=>{const P=Z.mates.filter(m=>m.p==='P'&&m.n!==Z.me.n).map(m=>m.n),k=(Z.y-1)*CFG.games+Z.g+3,no=[g.pit,...(g.pb?.[0]||[]).map(x=>x[0])];return P.map((_,i)=>P[(k+i)%P.length]).filter(n=>!no.includes(n))};
function goIn(g,sos){const d=g.us-g.th;g.job=2;g.sos=sos?'上來滅火':d>0?'上來關門':'上來收尾';
  if(!g.in&&!g.nb){const i=g.line.indexOf(g.old);if(i>=0)g.line[i]=Z.me.n}g.in=1;if(g.pos!=='P'){/* 野手：指定打擊去補他的位置 */[g.at[g.pos],g.at.DH]=[g.at.DH,g.at[g.pos]];g.pos='P'}
  g.pit=Z.me.n;g.slp=0;g.news.push(coach()+'：「'+Z.me.n+(sos?'，快去滅火！」':d>0?'，上去關門！」':'，最後交給你！」'));mods()}
function hook(g){if(!g.pb||g.pk||g.star||Z.stage==='try'||!window.PEN)return;
  if(g.half){const w=!g.fix&&foeN(g)<2&&PEN.see(g,1,foeArm(g),{last:g.N});if(w){g.hk=foeN(g)+1;PEN.did(g,1);g.rage=0;g.news.push(PEN.say(w,foeArm(g),'對手教練'))}return}
  const d=g.us-g.th,me=g.pit===Z.me.n,ok=g.job===1&&(!g.ej||g.ff&&g.ej===2),w=PEN.see(g,0,g.pit,{last:g.N,me});
  if(ok&&(g.inn>=g.N||g.inn===g.N-1&&(d>0&&d<4||g.aw&&d<0)))return goIn(g,w==='jam'||w==='inn');if(!w)return;if(ok&&g.inn>=g.N-2&&d>-3)return goIn(g,1);
  const n=pens(g)[0];if(!n)return;PEN.did(g,0);g.news.push(PEN.say(w,n,'教練'));if(me){g.pull=1;if(g.rel===2)g.rin=-1;/* 只投球的就下來休息，也要打擊的留著打 */if(g.nb&&!g.ej)g.ej=3}g.pit=n;mods()}
// 自己投球時的火氣，0 到 3 格：這一局每丟 1 分加 1（最多 2）、宿敵上來、今天被球砸過、今天打架打輸各加 1，剛分手加 2
const mad=g=>Math.min(3,Math.min(2,Math.max(0,g.th-g.from))+(rvUp(g)?1:0)+(g.t.hbp?1:0)+(g.t.bl?1:0)+(g.lvr?2:0));
// 宿敵上來打的時候，一定由你自己守或自己投
const rvUp=g=>!g.half&&!g.pk&&!g.star&&!!ST.rn&&crewG(g)[g.oo%9]===ST.rn;
// 關鍵打席自己投：得點圈有人、強打者、最後一局，一場最多 CFG.own 次、同一局最多一次。後援只投一兩局，所以不限同一局，第一個打者一定自己投
function key(g){if(rvUp(g)&&g.owi!==g.inn&&Z.stage!=='try'){g.ow=(g.ow||0)-1;return'宿敵上來了'}if((g.ow||0)>=CFG.own||g.owi===g.inn&&g.job!==2||Z.stage==='try')return 0;if(g.job===2&&!g.ow)return g.sos;const B=g.bases,H=oppHits(g).map((h,i)=>[h.p+h.c,i]).sort((a,b)=>b[0]-a[0]).slice(0,2),s=H.some(h=>h[1]===g.oo%9),l=g.inn>=g.N&&Math.abs(g.us-g.th)<4;
  return(B[1]||B[2])&&Math.random()<.6?'得點圈有人':l&&(!g.ow||Math.random()<.5)?'最後一局':s&&Math.random()<.45?'碰到強打者':0}
function turn(g){g.ls[g.half?0:1].push((g.half?g.us:g.th)-g.from);const b=bot(g);g.outs=0;g.bases=[0,0,0];g.hc=0;if(b?g.inn>=g.N&&(g.us!==g.th||g.pk||g.inn>=g.N+1&&!g.po):g.inn>=g.N&&(g.aw?g.us<g.th:g.th<g.us)&&false)return 1;if(!b&&g.inn>=g.N&&(g.aw?g.th>g.us:g.us>g.th))return 1;if(b)g.inn++;g.half=g.half?0:1;g.from=g.half?g.us:g.th;g.news=[];return 0}
function side(s){opt.side=s;X.sideUI()}
const oppHits=g=>DL.HIT.map((h,i)=>{const n=crewG(g)[i],r=!g.star&&!g.pk&&n===ST.rn;return{...h,...(r?ST.CFG.bat:{}),n,p:(r?ST.CFG.bat.p:h.p)+(g.str-.6)*.25+SK.bat(n)}}),armOf=g=>{const a=DL.ARMS[(g.opp+12+foeN(g))%DL.ARMS.length];const n=crewG(g)[9+foeN(g)],q=SK.arm(n);return{...a,n,v:a.v*(.86+g.str*.16)*(g.slow||1)*q.v,c:a.c-.05+g.str*.08+q.c-(g.chk?P0.SP.CFG.steak:0)}};
// 賽前情報：照等一下真的會遇到的投手和打者寫，只講感覺，不講數值。投手是照 v 球速、c 準度、w 常投的球，換了句子也要跟著改
const TIP={arm:['{m}偷看完練投：「今天的投手{n}，{t}。」','{m}問了隔壁隊的人：「{n}啊，{t}。」','{m}遞給你一張便條紙：「投手{n}，{t}。看完吃掉。」','{m}從廁所跑出來：「我遇到他們的投手{n}！聽說{t}。」'],fast:['球很快','球快到會有風聲','捕手接到手會麻'],slow:['球不快','球慢慢的，很會騙人','丟過來還看得到商標'],good:['想投哪裡就投哪裡','可以丟中瓶蓋','專門投在邊邊'],wild:['常常投歪','暖身就砸到兩個人','自己也不知道會投去哪'],slider:['滑球很會跑','滑球會往旁邊溜','愛投滑球'],curve:['愛投大彎的曲球','曲球從頭上掉下來','曲球彎到像在盪鞦韆'],change:['快慢差很多','變速球會讓人揮太早','愛用慢球騙人'],
  hit:['{m}拿望遠鏡看了很久：「小心{n}，{t}。」','{m}翻了去年的報紙：「他們的{n}，{t}。」','{m}一邊吃蛋餅一邊說：「要小心{n}，{t}。」'],strong:['這隊很強，去年看過他們的人都不想再看一次。','這隊很強，他們的加油團還有自己的加油團。','這隊很強，連撿球的都會打全壘打。'],weak:['這隊最近狀況不好，聽說連便當都訂錯。','這隊最近一直輸，教練已經開始看徵人廣告。','這隊最近狀況不好，昨天練球只來了七個人。']};
const armT=a=>{const T=k=>TIP[k][hash(NAMES.base(a.n)+k)*3|0],k=Object.entries(a.w).filter(x=>x[0]!=='fast').sort((x,y)=>y[1]-x[1])[0][0],v=a.v>=1.03?'fast':a.v<=.94?'slow':'',c=a.c>=.68?'good':a.c<=.57?'wild':'';return v&&c?T(v)+((v==='fast')===(c==='good')?'，':'，但是')+T(c):v||c?T(v||c)+'，'+T(k):T(k)};
function tips(opp){const s=pro()?P0.str(opp):strH(opp),g={opp,inn:1,str:s},i=Z.g+(Z.y||1)*3+(Z.py||0)*5+(Z.po?.n||0),q=hash(Z.id+opp+'s'),L=[],say=(l,n,t)=>l[i%l.length].replace('{m}',Z.mates[(i*7+L.length*3)%Z.mates.length].n).replace('{n}',n).replace('{t}',t);
  if(pits()&&!Z.bn){const h=oppHits(g).sort((a,b)=>b.p+b.c-a.p-a.c),r=h.find(x=>x.n===ST.rn)||h[(q*97|0)%3];L.push(say(TIP.hit,r.n,r.s))}const a=armOf(g),w=pro()?s>=.65?1:s<=.45?-1:0:q>.75?1:q<.25?-1:0;L.push(say(TIP.arm,a.n,armT(a)));if(w)L.push((w>0?TIP.strong:TIP.weak)[(q*61|0)%3]);return`<div class="nw">${L.map(x=>`<span>${x}</span>`).join('')}</div>`}
const strH=opp=>cl(.52+(opp===ST.team()?.2:hash(Z.id+opp+'s')*.2),.3,.8);
const umB=()=>UMPD.book(Z,store),umK=()=>pro()||Z.stage==='try'?'pro':'hs',umT=()=>UMPD.html(umB(),umK(),{have:Z.money||0,can:Z.soc&&!Z.G,unit:'萬',Z})+(umK()==='pro'?`<p>存款 ${Z.money||0} 萬</p>`:'');
const common=g=>({ub:{k:'c'+umK(),l:UMPD.list(Z,umK()),c:umB(),q:UMPD.tally(Z)},inn:g.inn,us:g.us,opp:g.th,outs:g.outs,bases:[...g.bases],aw:g.aw&&!g.chk,tea:g.tea||0,ger:g.ger||0,sfe:{...g.sfe},hf:bot(g)?'下':'上',line:[...g.line],bench:[...g.bench],spare:[...g.bench],at:{...g.at},pen:(L=>L.length?L:Z.mates.filter(m=>m.p==='P'&&m.n!==g.pit).map(m=>m.n))(pens(g)),out:0,max:1,rel:(S,o)=>{const i=S.line.indexOf(o);return i<0?o:S.line[i]=S.bench.shift()||'替補'},relF:(j,no)=>crewG(g).find(n=>!no.includes(n))||'替補',mob:g.mob||0,gone:[],sub:{},used:[...g.used],hbp:g.hbp,uf:g.uf||0,n:g.n,hits:oppHits(g),them:crewG(g),trash:[...them(g).q,...TALK.PITCH.any,],...ST.duel(g),tn:tn(g),news:[...g.news],riv:g.riv||0,po:g.pk||Z.stage==='try'?1:0});
// 打席、守備結束後把成績記下來。S.st 的代號見 duel.js
function tally(g,S,A){const t=g.t,s=S.st;for(const k of['bb','k','sm','dg','hbp','act','sl','ln'])t[k]+=s[k]||0;if(s.uk){t.uk+=s.uk;const ok=A?.bad?1:-1;if(ok>0)t.ukr++;if(!g.pk)plus(mi(),Z.me.n,0,0,0,0,0,0,0,0,ok)}
  if(s.bp!==undefined){const w=s.win?1:s.bp<0?-1:0;if(w>0){t.bw++;for(const m of Z.mates)if(m.f>=2)m.f=Math.min(6,m.f+.3)}else if(w<0){t.bl++;Z.fx.eye=3}if(!g.pk)plus(mi(),Z.me.n,0,0,0,s.bp)}
  if(A?.head0&&s.hbp)Z.fx.bump=3;g.us=S.us;g.th=S.opp;g.outs=S.outs;g.bases=S.bases;g.hbp=S.hbp;g.uf=S.uf||0;if(S.tea===0)g.tea=0;g.used=S.used;g.news=[];g.n++}
// 中途被驅逐：只留驅逐前的紀錄
const mine=(S,A)=>A?.sub&&(!S.me||A.sb!==undefined)?Object.assign(Object.create(S),{st:A.st0}):S;
/* 請了律師就先上訴，成功就當作沒有被驅逐，回傳 1 */function out(g,sub){if(pro()&&P0.SP.appeal(g)){if(sub&&!g.bench.includes(sub)&&!g.line.includes(sub))g.bench.unshift(sub);return 1}g.ej=1;g.t.ej++;const i=g.line.indexOf(Z.me.n);if(i>=0)g.line[i]=sub||g.bench.shift()||'替補';if(g.pit===Z.me.n)g.pit=pens(g)[0]||Z.mates.find(m=>m.p==='P').n;g.news.push('你被驅逐了，剩下的在更衣室看')}
/* 新手教學：這個位置第一次輪到你時先教，教完裝回能力加成，回來打同一個打席 */
const teach=(k,f)=>{if(!X.teach?.(k,()=>{mods();f()}))return false;busy=1;toast('');return true};
function batNow(){if(teach('bat',batNow))return;const g=Z.G;side('bat');hero(0);busy=0;cheer(.4);const pw=X.byD({easy:1.02,mid:1,pro:.98});
  DL.sea({...common(g),pw,gl:.86+g.str*.2,ord:g.ord,rage:g.rage,slip:g.slip||0,dug:g.dug,arm:g.fix||armOf(g),wo:!g.aw&&g.inn>=g.N,wild:crewG(g)[foeN(g)>1?8:11],wild2:crewG(g)[foeN(g)>1?7:8],tot:n=>pro()?P0.tot(n):n!==Z.me.n?[0,1,2,9,10].map(i=>Z.lg?.[Z.sc]?.[n]?.[i]||0):[Z.st.h+g.t.h,Z.st.hr+g.t.hr,Z.st.rbi+g.t.rbi,Z.st.ab+g.t.ab,Z.st.h+g.t.h]},(S,A)=>{const a=g.us,o1=g.outs,t=g.t,s=S.st,su=A.sub;tally(g,mine(S,A),A);/* 你被驅逐後由替補打完的打席，全部算替補的 */if(!su){t.pa++;t.ab+=DL.atBat(A)[0];if(A.nob){t.pa--}}
    const h=s.h||0,rb=A.end==='dp'?0:Math.max(0,S.us-a-(s.gift||0));if(!su){t.h+=h;t.hr+=s.hr||0;t.rbi+=rb;const n=A.end==='hit'?A.R?.bases:0;if(n===2)t.d2++;if(n===3)t.d3++}if(!g.pk){const w=su?A.who:Z.me.n;plus(mi(),w,h,s.hr||0,rb);if(DL.atBat(A)[0])bats(mi(),w,h)}if(g.bx)P0.bat(g,S,A,S.us-a,S.outs-o1,su);else if(!su&&A.end==='hr')P0.LV.hr(g);arms(g,1,S.outs-o1,S.us-a,A.end==='k'?1:0);g.ord=S.ord;g.mob=S.mob;g.rage=S.rage;g.slip=S.slip;g.dug=S.dug;g.bench=[...S.bench];g.sfe=S.sfe;g.ger=S.ger;if(S.mas)g.mas=1;if(S.fixArm)g.fix=S.fixArm;
    if(S.out)out(g,S.line[slot]);else if(g.outs<3&&!walked(g)){const b=A.end==='hit'?A.R.bases:A.end==='bb'||A.end==='hbp'?1:0;if((b===1||b===2)&&g.bases[b-1]&&!g.bases[b]){g.on=b;save();return steal()}}next()})}
// 自己站上壘包：看投手抬腳的瞬間要不要跑
function steal(){const g=Z.G,b=g.on;g.on=0;side('bat');busy=0;DL.sea({...common(g),ord:g.ord,rage:g.rage,arm:g.fix||armOf(g),stl:b,wo:0},(S,A)=>{const o1=g.outs;if(A.st){g.outs=S.outs;g.bases=S.bases;if(A.st===1){g.t.sb++;if(!g.pk)plus(mi(),Z.me.n,0,0,0,0,0,0,0,0,0,0,0,1);g.news=['你盜上'+['','二壘','三壘'][b]]}else if(S.st.sx){g.t.sx++;g.news=['你盜壘出局']}}if(g.outs>o1){arms(g,1,g.outs-o1,0);if(g.bx)P0.ev(g,{o:g.outs-o1})}if(A.st===1&&b===1&&!g.bases[2]&&g.outs<3){g.on=2;save();return steal()}next()})}
function fieldNow(){const g=Z.G,b=crewG(g)[g.oo%9],p=g.pos;if(teach(p==='P'?'pit':p==='C'?'cat':/F$/.test(p)?'out':'in',fieldNow))return;busy=0;hero(0);const rn=g.bases.map(x=>x?'?':0),done=(S,A)=>{const L=parts(g,S,A),o=g.th,o1=g.outs,k=kind(S,A,S.outs-o1),pt=(A&&DL.split(S,A))?.[0]??S.pts;tally(g,mine(S,A),A);if(rvN&&!A?.nob){const q=g.rvr||=[0,0];q[0]++;if(g.outs>rvO)q[1]++}g.t.fn++;g.t.fp+=pt;if(pt>=75)g.t.good++;if(!g.pk)plus(mi(),Z.me.n,0,0,0,0,1,Math.min(100,pt));if(g.bx)P0.foe(g,S,A,b,g.th-o,g.outs-o1,L);for(const[n,q,r,f]of L)arms(g,0,q,r,f&&k==='k'?1:0,n);g.oo++;if(g.th>o)cheer(.8,1);return[k,L[0]]};
  const why=g.own,rvN=rvUp(g),rvO=g.outs;g.own=0;if(p==='P'){side('pit');return DL.sea({...common(g),rn,...(why?{own:{...SK.mound(),w:why,r:mad(g)},news:[...g.news,why+'，這個打者你自己投',...(mad(g)>2?['你氣炸了，球更快，但比較不準']:[])]}:{}),me:Z.me.n,ord:g.oo,slip:g.slp||0,dug:g.dgp,rosin:g.rosin??3,ros:g.ros===g.inn?1:0,fb:g.fb??3,n:g.n+1,arm:{n:Z.me.n,v:rnd(.97,1.08),c:.05}},(S,A)=>{if(why&&A.ks?.length)SK.thrown(A.ks,A.qs);const[k,p]=done(S,A);if(A.nob)g.oo--;hurl(g,p[3]?k:'',p[1],p[2]);Object.assign(g,{slp:S.slip,dgp:S.dug,rosin:S.rosin,fb:S.fb});if(S.ros)g.ros=g.inn;if(S.me!==Z.me.n&&!out(g))g.pit=S.me;next()})}
  if(p==='C'){side('cat');return DL.sea({...common(g),rn,cn:Z.me.n,cat:0,ord:g.oo,arm:{n:g.pit,v:rnd(.95,1.06),c:.05}},(S,A)=>{done(S,A);if(A.nob)g.oo--;g.t.sp+=(S.st.cs||0)+(S.st.tag||0)+(S.st.dp||0);if(S.out)out(g,S.line[g.at.C]);next()})}
  const inn=!/F$/.test(p),B=g.bases;opt[inn?'ipos':'pos']=p;opt.side=inn?'in':'out';const all=Object.keys(inn?X.ITYPES:X.TYPES).filter(k=>k!==g.last&&(!inn||X.fits(k,B)&&!(g.outs>1&&/^(dp|bunt|pop)$/.test(k)))),k=pick(all);g.last=k;X.sideUI();
  X.field({k,inn:g.inn,us:g.us,opp:g.th,outs:g.outs,bases:[...B],tn:tn(g),hf:bot(g)?'下':'上',fld:g.fld},g.inn+' 局'+(bot(g)?'下':'上')+(g.news.length?'，'+g.news.join('、'):''),'你守'+PN[p]+'，打者是'+(rvUp(g)?'⚡ 宿敵'+b+'。'+ST.dare():b+'。')+(g.outs>1?'兩出局，抓最有把握的。':B.some(x=>x)?'壘上有人，先想好傳哪裡。':'先穩穩接住。'),S=>{const f={n:S.n,err:S.err,errN:S.errN,mad:S.mad,madN:S.madN,rush:S.rush,rushN:S.rushN};done({...S,st:{},hbp:g.hbp,uf:g.uf,used:g.used});g.fld=f;g.t.sp+=S.st.sp+S.st.kill+S.st.dp;next()})}
/* 坐板凳：先看一個場上事件，再來一題選擇題 */
function sit(){if(teach('dug',sit))return;const g=Z.G;hero(1);side('dug');const M=shuf(Z.mates.map(m=>m.n));DG.bench({us:[M[0],Z.me.n,...M.slice(1,5)],them:crewG(g).slice(0,6),names:tn(g),/* 自己選坐板凳的人，常常遇到兩邊衝出來 */k:Z.bn&&Math.random()<CFG.riot?'rush':undefined},r=>{DG.hero(null);const ok=r.jud>=30;g.t.sit+=ok?1:0;trust(ok?5:-1);if(r.st.rush){if(r.win){g.t.bw++;if(!g.pk)plus(mi(),Z.me.n,0,0,0,3)}else if(!r.tie){g.t.bl++;Z.fx.eye=3;if(!g.pk)plus(mi(),Z.me.n,0,0,0,-1)}}g.sit={q:Math.random()*SIT.length|0,ok};save();back();view='sit';render(1);show('car')})}
// 死對頭在更衣室堵你
function grudge(m){side('dug');hero(0);const F=Z.mates.filter(x=>x!==m),us=F.slice().sort((a,b)=>b.f-a.f||a.a-b.a).slice(0,5),th=F.filter(x=>!us.includes(x)).sort((a,b)=>b.a-a.a).slice(0,5);X.enter('play');show('');toast(m.n+'在更衣室堵你！',['先打一架再比賽'],1800);DG.guest({us:[Z.me.n,...us.map(x=>x.n)],them:[m.n,...th.map(x=>x.n)],names:['你',m.n]},r=>{if(r.win){m.a=2;m.foe=0;Z.G.t.bw++;news('你打贏'+m.n+'，他服氣了')}else{m.a=Math.max(3,m.a-1);if(!r.tie){Z.G.t.bl++;Z.fx.eye=3}news(m.n+'揍了你一頓，氣消了一點')}save();dress();next()});show('')}
// 按鍵：這次自動、快轉到終場
function auto(all){const g=Z.G;if(busy||!g||Z.stage==='try'||!X.waiting())return;busy=1;X.enter('play');toast('');$('sit').hidden=true;g.on=0;if(g.derby)return P0.derbyAuto(all);
  if(g.half&&g.bx)P0.autoBat(g);else if(g.half){const o=SK.odds(Z.st),k='us',a=g.us,o1=g.outs,t=g.t;let z=0;t.pa++;if(Math.random()<o.bb){force(g,k);t.bb++}else if(t.ab++,Math.random()<o.h){const hr=Math.random()<o.hr?1:0,q=hr?1:Math.random(),d2=q<.22?1:0,t3=!d2&&q<.22+d3(Z.me.n)?1:0;adv(g,hr?4:1+d2+t3*2,k);t.h++;t.hr+=hr;add(t,'d2',d2);add(t,'d3',t3);const r=g.us-a;t.rbi+=r;if(!g.pk){plus(mi(),Z.me.n,1,hr,r);bats(mi(),Z.me.n,1)}}else{g.outs++;if(Math.random()<o.k){t.k++;z=1}if(!g.pk)bats(mi(),Z.me.n,0)}arms(g,1,g.outs-o1,g.us-a,z);g.ord++}else sim(g);if(all){g.ff=1;g.in=1;g.ej=g.ej||2}next()}
// 高中每打完一場：氣消一點、傷好一點
function day(){for(const m of Z.mates){if(m.a>0&&Z.g%3===0)m.a=Math.max(0,m.a-1);m.a=Math.round(m.a*10)/10;if(m.foe&&m.a<3)m.foe=0}for(const k of['eye','bump','tire'])if(Z.fx[k]>0)Z.fx[k]--;Z.soc=1}
function finish(){if(pro()&&Z.stage==='pro')return P0.finish();const g=Z.G,t=g.t,d=g.us===g.th&&!g.cup,w=g.us>g.th||g.cup&&g.us===g.th&&Math.random()<.5,q=g.pk?.5:1;const hm=g.aw?1:0;if(g.ls[hm].length<g.ls[1-hm].length)g.ls[hm].push(walked(g)&&(g.aw?g.th:g.us)!==g.from?(g.aw?g.th:g.us)-g.from:'x');t.won=w?1:0;
  // 坐板凳選的東西也會長特性
  const ups=grow(t,q),L=[];if(!g.pk){Z.g++;t.g=1;t.w=w?1:0;t.l=!w&&!d?1:0;t.t=d?1:0;const all=g.ls[1].filter(x=>x!=='x').length*3;decide(g,w,t.l,all);for(const k in st0())add(Z.st,k,t[k]||0);if(w)trust(4);if(t.sv)trust(3);trust(t.h*1.2+t.hr*2+(t.fn&&t.fp/t.fn>=70?2:0)-t.ej*5);
    if(g.pb){/* 兩隊的投手都照場上的紀錄 */const q=result(g);g.pb.forEach((P,s)=>{for(const[n,o,r,k]of P)plus(s?g.opp:mi(),n,0,0,0,0,0,0,o/3,r,0,0,0,0,q.w===n?1:0,k,q.sv===n?1:0)})}else{/* 你投幾局、丟幾分照場上的紀錄，剩下的算給另一個投手 */const m=all-(t.po||0),q=g.pit===Z.me.n?Z.mates.find(m=>m.p==='P').n:g.pit;if(t.pg)plus(mi(),Z.me.n,0,0,0,0,0,0,t.po/3,t.pr,0,0,0,0,t.pw,t.pk,t.sv);if(m>0&&!(t.pg&&g.first&&g.pit===Z.me.n))arm1(mi(),q,m,g.th-(t.pr||0),w&&!t.pw?1:0,t.pw&&g.pit!==Z.me.n&&g.us-g.th<4?1:0)}credit(g.opp,g.th,g.us,0,!g.pb);league(g.opp);
    day();
    if(Z.y===CFG.years)for(const f of g.sc||[]){const v=CL[f][2](t)*1.25;Z.int[f]=(Z.int[f]||0)+v;L.push([f,v])}}
  else{Z.wk=Math.max(0,(Z.wk||0)-1);for(const k in st0())if(!['w','l','t','g'].includes(k))add(Z.tot,k,t[k]||0)}
  if(!g.pk)for(const k in st0())add(Z.tot,k,t[k]||0);
  const cr=g.cup?CU.rname():'';if(g.cup)CU.done(g.us,g.th,w,1);
  R={g,w,d,ups,nk:nicks(),sc:L,co:coachSay(g,w),cr,x:g.pk?'':[ST.after(g,w,d),P0.LV.after(g),HR.after(g,w,d)].filter(Boolean).join('</span><span>')};const wk=w&&walked(g),sh=g.cup&&CU.show?.pl<3;Z.G=null;mods();save();const end=()=>{back();view='res';render(1);show('car');cheer(w?1:.3)};sh?gala(wk,1,end):end()}
/* 奪冠慶祝（party.js）：高中盃賽的冠亞軍，職棒的總冠軍和亞軍。wk 是再見贏球，kp 要不要存大合照。打完馬上播，之後在頁面上可以再看一次 */
function gala(wk,kp,end){const P=X.party,hs=Z.stage==='hs',s=school(),sh=hs&&CU.show,po=Z.po,win=hs?sh?.pl===1:po?.me===3;if(!P||!(hs?sh:po?.end))return end();const C=hs&&CU.CUP[sh.c],f=hs?SC[sh.log.at(-1).o]:Z.T[win?po.ser[0].a===P0.mi()?po.ser[0].b:po.ser[0].a:po.champ],tn0=hs?C.n+'冠軍':'總冠軍',yr=hs?Z.y:Z.py,t=hs?s:club(Z.club),M=Z.mates.map(m=>m.n),had=y=>Z.tro.some(q=>q.n===tn0&&q.y===y&&!!q.p===!hs);let st=1;while(had(yr-st))st++;
  const mv=!hs&&win?P0.finMvp():'';back();mods();SN.dress(0,{c:t.c,l:t.l,o:f.c,eq:{},...(hs?{}:P0.dress(null,{}))});hero(0);
  P.run({win,hs,cup:hs?sh.c:0,c:t.c,t:t.n,title:tn0,y:hs?`高中${'一二三'[Z.y-1]||''}年級　`:`職棒第 ${Z.py} 季　`,oc:f.c,ot:f.n,st,walk:wk,names:[Z.me.n,...M],me:1,riv:ST.rn&&!M.includes(ST.rn)?ST.rn:f.s+'的第四棒',mvp:{n:mv,me:mv===Z.me.n},keep:kp&&win?'car':''},()=>{DG.hero(null);dress();end()})}
// 以前拿的冠軍沒有大合照的，可以補拍。存檔留著的是哪一年、哪一隊、當時幾歲；隊友、對手和當時的打扮沒有記，用現在的人和單純的球帽
function lacks(){const P=X.party;if(!P||!Z?.me)return[];const s=school(),me=Z.me.n;const T=[...(Z.tro||[])].filter(t=>t.p?t.n==='總冠軍':CU.CUP.some(c=>t.n===c.n+'冠軍')).sort((a,b)=>(a.p||0)-(b.p||0)||a.y-b.y).map(t=>{const hs=!t.p,q=hs?0:(Z.pp||[]).find(p=>p.y===t.y),c=hs?s:club(q?.f||Z.club),age=hs?0:q?.age||Z.age||0;let st=1;while(Z.tro.some(x=>x.n===t.n&&!!x.p===!!t.p&&x.y===t.y-st))st++;
  return{win:1,hs,cup:hs?CU.CUP.findIndex(x=>t.n===x.n+'冠軍'):0,title:t.n,y:hs?`高中${'一二三'[t.y-1]||''}年級　`:`職棒第 ${t.y} 季　`,st,own:me,names:[me],me:1,c:c?.c,t:c?.n,oc:near0(c?.c),keep:'car',
   wear(){SN.dress(0,{c:c.c,l:c.l,o:this.oc,eq:{}});hero(0,age>=36?{old:age>=41?2:1,...(age>=42?{hc:4}:{})}:{},{cap:c.c,l:c.l})}}}).filter(t=>t.c);return P.lack('car',T)}
const near0=c=>/^#[d-f]/i.test(c||'')?'#2f6fd0':'#d92f2f';
function regala(end){const L=lacks();if(!L.length)return end();back();mods();X.party.album(L,()=>{DG.hero(null);dress();end()})}
const coach=()=>pro()?P0.coach():COACH;
// 賽後教練說的話。符合的情況會混在一起挑，再用 TALK.fresh 避開最近說過的，才不會每次打全壘打都聽到同一句
const CS={
 pk:['老闆請大家喝冬瓜茶，說下次再來。','打完大家一起去吃滷肉飯。','公園阿伯說你很有前途。','里長說下次要幫你們做布條。','散場的時候，有人問你平日晚上有沒有空。','老闆多切了一盤小菜，說是給你的。'],
 ej:['你又被趕出去？更衣室好玩嗎？','更衣室的冷氣費，從你的便當扣。','我幫你跟主審道歉了，他說不要。','你今天比觀眾還早下班。','下次要出去，先幫我買飲料。'],
 bad:['你是來打球還是打隊友？','隊友是拿來傳球的，不是拿來揍的。','你再揍下去，我就要自己上場了。','明天集合，你站離大家遠一點。','防護員說他今天都在忙我們自己人。'],
 hr:['那球我找不到了，你要賠。','停車場有人在找你，說擋風玻璃的事。','球飛出去的時候，我的茶也打翻了。','那顆球等一下自己去撿。','不要一直回頭看，球不會飛回來。','你跑壘可以快一點嗎？我想吃晚餐。','剛剛那支我有錄到，可是只錄到我的手指。','球場外面的鴿子都搬家了。'],
 h:['不錯，明天繼續。','你今天的球棒有吃早餐喔。','打得好，水桶今天換別人提。','對面投手剛剛問我你叫什麼名字。','今天可以多吃一支雞腿。','我剛剛點頭了，你有看到嗎？'],
 sv:['最後那幾球，我是閉著眼睛看的。','門關得很緊，連蚊子都進不來。','你上去以後，我的茶終於可以喝了。','下次領先多一點再叫你，我心臟不好。','滅火器可以收起來了，有你就好。'],
 rp:['臨時叫你上去，暖身有暖到吧？','後援就是這樣，坐很久，忙一下。','辛苦了，板凳還是熱的，回去坐。'],
 pull:['我不是不相信你，是記分板寫不下了。','換你下來，是想讓你早點吃便當。','今天球不聽話，明天再教牠。','投手丘我幫你顧著，下次再上去。'],
 sit:['今天坐板凳有學到東西吧？','板凳坐得很穩，下次換站的。','你今天加油的聲音很大，我有聽到。','椅子幫你坐熱了，明天換別人坐。','你今天看球看得很認真，瓜子也吃得很認真。'],
 k:['你是在搧風給我涼快嗎？','球棒是木頭做的，不是電風扇。','那幾球離你很遠，你還跟它打招呼。','沒關係，明天球還是圓的。','你今天揮得很用力，可惜球不知道。'],
 w:['贏了就好，過程我沒看到。','今天贏球，遊覽車可以開冷氣。','贏了，我明天晚十分鐘罵人。','收東西，趁老闆還沒關門去吃冰。','你們今天很像會打球的樣子。','贏了也要掃休息室。'],
 d:['平手也好，兩邊都不用請客。','打這麼久還平手，我的腰比較累。','沒贏也沒輸，那我要罵還是不罵？','平手，回去大家各跑半圈。'],
 l:['回去跑操場，我陪你…在旁邊看。','今天的事，我們都不要跟家裡說。','輸了沒關係，便當還是要吃完。','明天早點來，我想到很多話要講。','先不要看我，我在想怎麼跟記者說。','對面剛剛跟我說謝謝，我不太想回。']};
const coachSay=(g,w,d=g.us===g.th&&!g.cup)=>{const t=g.t,F=TALK.fresh;return g.pk?F(CS.pk):coach()+'：「'+(t.ej===1?F(CS.ej):t.sv?F(CS.sv):g.pull?F(CS.pull):t.bad>1?F(CS.bad):F(t.hr?CS.hr:t.h>1?CS.h:!g.first?t.pg?CS.rp:CS.sit:t.k>1?CS.k:[],w?CS.w:d?CS.d:CS.l))+'」'};
// 三年級自己打的每一場有兩隊球探來看，八場剛好每隊至少來一次
const scouts=k=>{const L=Z.scout;return[L[k*2%12],L[(k*2+1)%12]]};

/* ==================== 盃賽和盃賽之間：練拳 ==================== */
const TN={s:['揮拳速度','五秒內狂按沙包'],d:['揮拳傷害','紅線到中間時出拳，共六拳'],m:['打架腳步','沙包往哪邊盪，就往另一邊閃']};
// 打架能力是唯一顯示數字的能力，0 到 100，練拳占大部分，其他來自打架的經驗
const fightN=k=>Math.max(1,Math.round(Z.punch[k]*{s:.69,d:.67,m:.78}[k]+Z.ab.fist*{s:.31,d:.33,m:.22}[k]+(pro()?P0.fadd(k):0)));
function trainUI(k){const e=$('crT');let n=0,sc=0,t0=0,dir=0,wait=0,end=0;const N={s:0,d:6,m:8}[k];e.innerHTML=`<p>${TN[k][1]}</p><div class="bagw"><div class="bag">沙包</div></div>${k==='d'?'<div class="bar"><b></b><i></i></div>':''}<div class="two2">${k==='m'?'<button class="big" data-p="-1">往左閃</button><button class="big" data-p="1">往右閃</button>':'<button class="big" data-p="0">揍沙包！</button>'}</div><p class="cnt">準備好就開始</p>`;
  const bag=e.querySelector('.bag'),cnt=e.querySelector('.cnt'),swing=(d,x='')=>{bag.style.transform=`rotate(${d}deg)${x}`},fin=()=>{if(end)return;end=1;clearInterval(timer);const q=k==='s'?cl(n/32,0,1):cl(sc/N,0,1),v=Math.round((4+q*8)*(pro()?1:CFG.train));b0=fightN(k);Z.punch[k]=Math.min(100,Z.punch[k]+v);Z.ab.fist=Math.min(100,Z.ab.fist+1+q*2);Z.used.fist=(Z.used.fist||0)+3;if(Z.love?.free)Z.love.free=0;else Z.wk=Math.max(0,(Z.wk||0)-1);if(pro())P0.trained(k);mods();save();e.innerHTML=`<h3>${q>.8?'沙包求饒了！':q>.5?'有練有差':'沙包沒什麼感覺'}</h3><p>${TN[k][0]} ${b0} → <b>${fightN(k)}</b></p><button class="big" data-hub>收工</button>`};
  const next=()=>{dir=0;swing(0);wait=performance.now()+rnd(350,900)};let cd=0;
  timer=setInterval(()=>{if(!e.isConnected||view!=='train')return clearInterval(timer);const t=performance.now();if(k==='s'&&t0){const l=5-(t-t0)/1000;cnt.textContent=`${n} 拳，剩 ${Math.max(0,l).toFixed(1)} 秒`;if(l<=0)fin()}if(k==='d'){const u=.5-.5*Math.cos(t/330);e.querySelector('.bar i').style.left=u*100+'%'}
    if(k==='m'&&t0){if(!dir&&t>wait){dir=pick([-1,1]);cd=t+850;swing(dir*-32)}else if(dir&&t>cd){n++;cnt.textContent=`${n} / ${N}　被沙包撞到了`;n>=N?fin():next()}}},16);
  if(k==='m')setTimeout(()=>{t0=performance.now();next()},900);
  e.onpointerdown=ev=>{const b=ev.target.closest('[data-p]');if(!b||end)return;ev.preventDefault();X.snd();const t=performance.now();
    if(k==='s'){t0||=t;n++;sfx('bat');swing(n%2?-16:16,' scale(.96)');setTimeout(()=>swing(0),70)}
    else if(k==='d'){if(t<cd)return;cd=t+450;const u=.5-.5*Math.cos(t/330),q=Math.abs(u-.5);sc+=q<.1?1:q<.24?.55:.15;n++;sfx('bat');swing(q<.1?-46:-18);setTimeout(()=>swing(0),260);cnt.textContent=`${n} / ${N}　${q<.1?'超痛！':q<.24?'還可以':'打到自己的手'}`;if(n>=N)setTimeout(fin,500)}
    else if(dir){const ok=+b.dataset.p===dir;n++;if(ok)sc++;sfx(ok?'throw':'drop');cnt.textContent=`${n} / ${N}　${ok?'閃過！':'閃錯邊，被撞飛'}`;n>=N?fin():next()}}}

/* ==================== 升年級、選秀 ==================== */
function yearEnd(){const uh=UMPD.healN(UMPD.heal(umB()));if(uh)news(uh);news(UMPD.rotate(Z));const A=awards(),got=A.cats.filter(c=>c.top[0]?.me&&!SX.FK.includes(c.k)/* 打架統計沒有獎盃 */).map(c=>c.n),w=Z.y;ST.year(A);Z.tro.push(...got.map(n=>({n,y:w})));const fade=[];if(w<CFG.years)for(const t of TR)if(!SK.KS.includes(t.k)&&!(Z.used[t.k]>1)){const a=lvOf(Z.ab[t.k]);Z.ab[t.k]=Math.max(CFG.floor,Z.ab[t.k]-CFG.fade);if(lvOf(Z.ab[t.k])<a)fade.push(t.k)}
  Z.past.push({y:w,st:Z.st,tro:got});R={y:w,st:Z.st,got:[...CU.wins(),...got],fade,cups:CU.results()};if(w>=CFG.years){ST.graduate();Z.stage='iv';Z.ivs=topClubs(3).map(f=>({f,q:shuf(IV.map((_,i)=>i)).slice(0,2),n:0,v:0}))}else{Z.y++;Z.g=0;Z.st=st0();Z.used={};Z.lg=[];trust(4)}mods();save();view='year';render(1)}
// 簽約那一刻把 12 隊的隊名、顏色和自己畫的隊徽存進 cl，之後賽季怎麼改都不影響這段生涯。還沒簽約時跟著賽季走
const PIN=t=>({f:t.f,n:t.n,s:t.s,c:t.c,l:t.l,...(t.own?{own:1,im:t.im||'',im2:t.im2||''}:{})}),clubs=()=>Z?.cl?Z.cl.map(t=>({...SN.stock(t.f),...t})):SN.clubs();
function pin(){if(!Z||Z.cl)return;if(!Z.T){if(Z.stage==='signed')Z.cl=SN.clubs().map(PIN);return}
  // 舊存檔沒有存隊徽：賽季還是同一隊就拿現在的圖，不然用隊名的字當隊徽
  const N=SN.clubs();Z.cl=Z.T.map(t=>{const o=t.own&&N.find(c=>c.own&&c.f===t.f&&(c.n===t.n||c.c===t.c));return PIN({...t,im:o?.im,im2:o?.n===t.n?o.im2:''})})}
SN.board.ready(()=>{if(Z?.me&&!Z.cl){pin();if(Z.cl)save()}});
const club=f=>clubs().find(c=>c.f===f);
const worth=()=>{const t=Z.tot,n=Math.max(1,t.g);return cl(22+((t.h+t.hr*3+t.rbi+t.sb*1.5+t.bw*1.5+t.w)/n+(t.fn?t.fp/t.fn/25:0))*7,20,86)},eager=f=>(Z.int[f]||0)*5+(Z.ivb?.[f]||0),topClubs=n=>Object.keys(CL).sort((a,b)=>eager(b)-eager(a)||hash(Z.id+a)-hash(Z.id+b)).slice(0,n),want=f=>{const v=eager(f);return v<4?0:v<14?1:v<30?2:3};
/* 選秀：上一季戰績最差的先選，每隊挑自己最想要的人 */
function mkDraft(){const o=shuf(Object.keys(CL)),foe=Z.mates.filter(m=>m.a>=3||m.foe).sort((a,b)=>b.a-a.a)[0],pool=[];SC.forEach((s,i)=>{const c=i===Z.sc?[]:crewOf(i).slice(0,4);for(const n of c)pool.push({n,s:s.n,v:rnd(28,78)})});for(const m of shuf(Z.mates).slice(0,2))pool.push({n:m.n,s:school().n,v:rnd(30,60)});if(foe){const p=pool.find(x=>x.n===foe.n&&x.s===school().n);if(p)Object.assign(p,{v:rnd(62,80),foe:1});else pool.push({n:foe.n,s:school().n,v:rnd(62,80),foe:1})}
  // 宿敵一定會被選走
  const rp=pool.find(p=>p.n===ST.rn&&p.s===SC[ST.team()]?.n);if(rp)Object.assign(rp,{v:rnd(82,98),rv:1});
  const w=worth(),L=[],used={};for(let r=0;r<CFG.rounds;r++)for(const[i,f]of o.entries()){const P=pool.filter(p=>!p.x).map(p=>[p.v+hash(f+NAMES.base(p.n))*14,p]);if(!L.some(x=>x.me)&&!Z.cut?.[f])P.push([w+eager(f)*.9+r*5+rnd(-5,5),{me:1,n:Z.me.n,s:school().n}]);const b=P.sort((a,b)=>b[0]-a[0])[0][1];b.x=1;L.push({f,r:r+1,k:i+1,n:b.n,s:b.s,me:b.me||0,foe:b.foe||0,rv:b.rv||0})}
  if(rp&&!rp.x){const q=L.filter(x=>!x.me).at(-1);Object.assign(q,{n:rp.n,s:rp.s,foe:0,rv:1})}
  Z.draft={o,L,i:0};Z.stage='draft';save()}
const bonus=p=>{const k=(p.r-1)*12+p.k;return Math.max(60,Math.round((820*Math.pow(.925,k-1))/10)*10)};
/* 測試會：兩個打席、兩次守備，艋舺角頭多一場打架 */
function tryNext(){const q=Z.tr,c=club(q.f),g=Z.G;if(q.i>=q.plan.length){const v=q.s.reduce((a,b)=>a+b,0)/q.s.length;q.v=Math.round(v);q.ok=v>=CFG.tryout-Math.min(12,(Z.trn||0)*4);Z.trn=(Z.trn||0)+1;Z.G=null;if(Z.last)P0.lastTry(q.ok,q.f);else if(q.ok){Z.club=q.f;Z.bonus=0;Z.back=1;Z.stage='signed';pin()}save();mods();back();view='trres';render(1);return show('car')}
  const k=q.plan[q.i];g.n=q.i;g.outs=0;g.bases=q.i%2?[1,0,0]:[0,1,0];g.us=g.th=0;g.inn=1;busy=0;dress();
  if(k==='bat'){side('bat');hero(0);return DL.sea({...common(g),news:[c.n+'測試會，第 '+(q.i+1)+' 關：打擊'],ord:slot,pw:1,gl:1,rage:0,arm:{...pick(DL.ARMS),n:'測試投手'},max:0,tn:['測試生',c.s],wo:0},S=>tryDone(S.pts))}
  if(k==='fight'){side('dug');hero(0);X.enter('play');show('');return DG.guest({us:[Z.me.n,'測試生甲','測試生乙','測試生丙','測試生丁','測試生戊'],them:c.r.slice(0,6),names:['測試生',c.s]},r=>tryDone(r.win?95:r.tie?65:35))}
  const p=Z.me.pos;if(p==='P'){side('pit');return DL.sea({...common(g),me:Z.me.n,ord:0,rosin:1,fb:0,slip:0,n:1,max:0,arm:{n:Z.me.n,v:1,c:.05},tn:['測試生',c.s],news:['第 '+(q.i+1)+' 關：投手守備']},S=>tryDone(S.pts))}
  if(p==='C'){side('cat');return DL.sea({...common(g),cn:Z.me.n,cat:0,ord:0,max:0,arm:{n:'測試投手',v:1,c:.05},tn:['測試生',c.s],news:['第 '+(q.i+1)+' 關：捕手守備']},S=>tryDone(S.pts))}
  const inn=!/F$/.test(p);opt[inn?'ipos':'pos']=p;opt.side=inn?'in':'out';X.sideUI();const kk=pick(inn?Object.keys(X.ITYPES).filter(k=>X.fits(k,g.bases)&&!/^(dp|bunt)$/.test(k)):['fly','liner','ground','deep']);
  X.field({k:kk,inn:1,us:0,opp:0,outs:0,bases:[...g.bases],tn:['測試生',c.s],hf:'上',fld:{n:0,err:2,errN:0,mad:9}},'第 '+(q.i+1)+' 關：守備',c.n+'的教練拿著碼錶看你守'+PN[p]+'。',S=>tryDone(S.pts))}
function tryDone(v){const q=Z.tr;q.s.push(cl(v,0,100));q.i++;save();tryNext()}

/* ==================== 外觀和進出 ==================== */
function dress(){mods();if(!Z?.me)return;const g=Z.G,q=Z.stage==='try'&&Z.tr,t=q?club(Z.tr.f):g?them(g):null,s=school();SN.dress(0,{c:s.c,l:s.l,o:t?.c||'#f0432f',aw:g?.aw?1:0,ph:g?.pk?'dusk':'',f:q?Z.tr.f:'',...(pro()&&!q?P0.dress(g,t):{})})}
function back(){au.hidden=true;DG.hero(null);X.enter('menu');side('bat')}
function menu(h){FQ=[];clearInterval(timer);const hp=hzP;hzP=0;if(MO.cage)mods();au.hidden=true;back();view=hp&&Z?.me?'house':!Z?.me?'face':R&&['res','year','rec'].includes(view)?view:h===1?'house':home0();if(!Z?.me)D||=blank();else if(D?.re)D=null;render(1);show('car')}
const home0=()=>ST.on?'story':({hs:'hub',iv:'iv',draft:'draft',try:'trpick',signed:'done',pro:P0?.home(),ret:'ret'})[Z.stage]||'hub';
function open(){on=true;keep={side:opt.side,pos:opt.pos,ipos:opt.ipos};R=null;view='hub';tab='play';sure=0;if(Z?.eq?.head==='bare'){Z.eq.head='';Z.nocap=1}/* 舊存檔的脫帽跟裝飾是同一格 */if(Z?.me)dress();else D||=blank();HM.open();HR.open();if(Z?.stage==='pro')P0.repf();const mo=Z?.stage==='pro'&&P0.DE.repair(),fx=Z?.stage==='pro'&&[mo&&'💰 '+mo,SK.repair()&&'💪 以前有上場的球季，能力也會退步。現在改成整季沒打才會退，之前少掉的幫你補回來了。'].filter(Boolean).join('　');if(fx)save();menu(1);if(fx)setTimeout(()=>{const e=document.createElement('div');e.className='spR';e.style.gridTemplateColumns='1fr';e.setAttribute('role','status');e.textContent=fx;e.onclick=()=>e.remove();el.append(e)},600)}
function close(){clearInterval(timer);on=false;Object.assign(opt,keep);keep=null;for(const k in MO)delete MO[k];DG.hero(null);SN.dress(1);X.enter('menu');X.sideUI();show('start')}
const blank=()=>({face:structuredClone(PRE[0][1]),n:'陳阿星',no:7,pos:'CF',hb:1,hp:1,tr:'pow',sc:Math.random()*SC.length|0,part:'pre'});
function create(){const id=Math.random().toString(36).slice(2,8),old=Z?.old||[],kin=D.kin&&HR.pass(D.kin);if(Z?.me)old.push({fi:Z.fi||Z.id,g:(Z.fam?.length||0)+1,n:Z.me.n,sc:Z.sc,club:Z.club||'',tot:Z.tot,hof:Z.hof||null});const me={n:clean(D.n)||'陳阿星',no:cl(Math.round(+D.no)||0,0,99),pos:D.pos,hb:D.hb,hp:D.hp,tr:D.tr,face:D.face},names=shuf(NM.filter(n=>n!==me.n&&!kin?.fam?.some(a=>a.rv?.n===n))).slice(0,14),ps=[...F8,'P','P','B','B','B'];
  Z={v:1,sur:1,lgp:1,um:{},id,stage:'hs',me,sc:D.sc,ab:{...Object.fromEntries(TR.map(t=>[t.k,t.k===me.tr?CFG.start.own:CFG.start.base])),...SK.init(me.tr,me.pos)},punch:{s:0,d:0,m:0},used:{},trust:me.tr==='cap'?CFG.trust.cap:CFG.trust.base,mates:names.map((n,i)=>({n,p:ps[i],a:0,f:0,h:0,bad:0})),y:1,g:0,st:st0(),tot:st0(),dvp:CFG.start.base,past:[],tro:[],nick:[],title:'',news:[],fx:{eye:0,bump:0},lg:[],int:{},ivb:{},cut:{},scout:shuf(Object.keys(CL)),soc:1,wk:0,G:null,old,...kin};
  const a=Z.mates[0].n;news(me.no===4?a+'看到你的背號：「4 號？不吉利啦！」':me.no===87?'你選了 87 號，全隊笑到教練吹哨子':me.no===0?a+'：「0 號是還沒印好嗎？」':me.no===1?a+'：「1 號？你很有自信喔。」':a+'：「新來的，掃地具在後面。」');D=null;if(!kin)X.party?.forget('car');save();dress();view='house';tab='play';HM.open();render(1)}

/* ==================== 畫面 ==================== */
const css=document.createElement('style');css.textContent=`
#car{background:#2f8fd0ee;gap:12px;color:#fff;z-index:1}#car>*{flex:none}#car>.box{color:var(--ink);width:min(560px,100%);padding:12px 14px;display:grid;gap:10px}#car .hd{height:84px;max-width:100%;object-fit:contain}#car .big{width:100%}#car>.big{width:min(560px,100%)}#car h3{margin:0;font-weight:900;font-size:19px}#car p{font-size:15px;font-weight:500}#car .q{font-size:18px;font-weight:900}
#car .fw{display:grid;justify-items:center}#car canvas{position:static;width:auto;height:auto;touch-action:manipulation}#car .fc{width:min(46vw,190px);height:auto;border:3px solid var(--ink);border-radius:18px;background:#bfe6fb}#car .fs{width:92px;border:3px solid var(--ink);border-radius:14px;background:#bfe6fb}
#car .tb{display:grid;grid-template-columns:repeat(auto-fit,minmax(60px,1fr));background:#dfeaf0;border-radius:11px;padding:3px}#car .tb button{min-height:44px;background:none;border-radius:9px;font-weight:700;font-size:15px;padding:2px}#car .tb button[aria-pressed=true]{background:var(--ink);color:#fff}
#car .fe .tb{grid-template-columns:repeat(3,1fr)}#car .rn{display:grid;grid-template-columns:1fr 1fr;gap:8px}#car .op.th{grid-template-columns:repeat(auto-fill,minmax(82px,1fr));grid-auto-rows:max-content}#car .fe .fw{position:sticky;top:0;z-index:2;pointer-events:none;align-self:start;background:#fffdf2;margin:0 -8px;padding:6px 8px;border-bottom:3px solid #dfeaf0}#car .fe .fc{width:min(34vw,150px)}#car .op.th button{display:grid;justify-items:center;gap:2px;font-size:14px;padding:4px 2px 5px;touch-action:pan-y}#car .op.th canvas{width:64px;height:70px;touch-action:pan-y;pointer-events:none}#car .op{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:8px}#car .op button{min-height:50px;border:3px solid var(--ink);border-radius:13px;background:#fff;font-weight:900;font-size:16px;padding:3px 6px;line-height:1.25}#car .op button[aria-pressed=true]{background:var(--sun)}#car .op.o1{grid-template-columns:1fr}#car .op.o2{grid-template-columns:repeat(3,1fr)}#car .op.o1 button{text-align:left;padding:8px 12px}#car .op.o3{grid-template-columns:repeat(3,1fr)}#car .op small{display:block;font-weight:500;font-size:13px}
#car .cs{display:flex;gap:8px;flex-wrap:wrap}#car .cs button{width:46px;height:46px;border-radius:50%;border:3px solid var(--ink)}#car .cs button[aria-pressed=true]{outline:4px solid var(--sun);outline-offset:1px}
#car label{font-weight:700;font-size:15px;display:grid;gap:5px}#car input{font:inherit;font-weight:900;font-size:20px;min-height:52px;border:3px solid var(--ink);border-radius:13px;background:#fff;color:var(--ink);padding:0 12px;width:100%;min-width:0;user-select:text;-webkit-user-select:text}#car .n2{display:grid;grid-template-columns:1fr 96px;gap:10px}
#car .me{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center}#car .me b{font-size:23px;font-weight:900;line-height:1.2;display:block}#car .me span{font-size:15px;font-weight:700;display:block}
#car .ln{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;border-top:2px solid #dfeaf0;padding:7px 0;font-weight:700}#car .ln:first-child{border:0}#car .ln small{display:block;font-weight:500;font-size:13px}#car .ln em{font-style:normal;font-weight:900}#car .ln .bt2{display:flex;gap:6px}#car .ln button{min-height:44px;border:3px solid var(--ink);border-radius:12px;background:var(--sun);font-weight:900;font-size:15px;padding:0 11px}#car .ln button:disabled{opacity:.4}#car .ln button.r{background:var(--red);color:#fff}
#car .lv{border-radius:9px;padding:2px 10px;background:#dfeaf0}#car .lv1{background:#bfe6fb}#car .lv2{background:var(--sun)}#car .lv3{background:var(--red);color:#fff}
#car .cupb{background:var(--cc);color:#fff;border:3px solid var(--ink);border-radius:14px;padding:7px 14px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:900;font-size:19px;text-shadow:0 2px 0 #0004}#car .cupb span{font-size:16px;text-align:right}#car .rd5{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#car .rd5 span{border:3px solid #17324a33;border-radius:12px;padding:4px 0;text-align:center;font-size:13px;font-weight:700;display:grid;min-height:50px;align-content:center}#car .rd5 b{font-size:17px}#car .rd5 .w{background:#dff5d8}#car .rd5 .x{background:#ffe1dc}#car .rd5 .on{background:var(--sun);border-color:var(--ink)}#car .box ul{margin:0;padding-left:1.3em;display:grid;gap:4px;font-size:15px;font-weight:500}#car .nw{background:#eef4f7;border-radius:12px;padding:8px 12px;font-size:15px;font-weight:700;display:grid;gap:3px}#car .tag{justify-self:center;background:var(--ink);color:#fff;border-radius:9px;padding:2px 12px;font-weight:700;font-size:15px;text-align:center}
#car table{border-collapse:collapse;width:100%;font-weight:700;font-size:15px;font-variant-numeric:tabular-nums;text-align:center}#car td,#car th{padding:5px 3px;border-top:2px solid #dfeaf0}#car td:first-child,#car th:first-child{text-align:left}#car td:last-child{font-weight:900;font-size:20px}#car .st{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center;font-size:13px;font-weight:700}u.pn{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px;margin:0 1px}#car .stp{display:block;margin:4px 0 -4px;font-size:16px}#car .st.f3{grid-template-columns:repeat(3,1fr)}#car .st b{display:block;font-size:22px;font-weight:900;line-height:1.2}
#crT{display:grid;gap:10px;text-align:center}.bagw{height:170px;display:grid;justify-items:center;border-top:8px solid var(--ink)}.bag{width:78px;height:150px;border:4px solid var(--ink);border-radius:16px 16px 30px 30px;background:#c9502f;color:#fff;font-weight:900;font-size:21px;display:grid;place-items:center;transform-origin:50% -40px;transition:transform .12s}.two2{display:flex;gap:10px}#car .two2 .big{touch-action:none}#car .bar{position:relative;height:30px;border:4px solid var(--ink);border-radius:15px;background:#fff;overflow:hidden}#car .bar b{position:absolute;left:40%;width:20%;top:0;bottom:0;background:var(--sun)}#car .bar i{position:absolute;top:0;bottom:0;width:8px;margin-left:-4px;background:var(--red)}
#car .pk{display:grid;gap:5px}#car .pk div{display:grid;grid-template-columns:3.4em 34px 1fr;gap:8px;align-items:center;font-weight:700;font-size:15px;background:#eef4f7;border-radius:10px;padding:4px 8px}#car .pk div.on{background:var(--sun)}#car .pk img,#car .pk svg{width:34px;height:34px;object-fit:contain}#car .pk small{display:block;font-weight:500;font-size:13px}
#car .ph{width:min(100%,420px);justify-self:center;border:8px solid #fff;outline:3px solid var(--ink);border-radius:4px;animation:fl .7s}@keyframes fl{from{filter:brightness(6)}}
#carA{position:fixed;left:12px;right:12px;margin:auto;bottom:calc(22px + var(--sb));width:min(440px,calc(100% - 24px));display:grid;grid-template-columns:1fr 1fr;gap:10px;z-index:2}#carA button{min-height:54px;border:3px solid var(--ink);border-radius:15px;background:var(--paper);box-shadow:0 4px 0 var(--ink);font-weight:900;font-size:17px}
@media(orientation:landscape) and (max-height:560px){#car>.box{width:min(760px,100%)}#car .fe{grid-template-columns:auto 1fr;align-items:start}#car .fe .fc{width:min(26vw,190px)}#car .fe .fw{margin:0;padding:6px 0;border:0}#car .hd{height:56px}#carA{bottom:calc(10px + var(--sb))}.bagw{height:120px}.bag{height:104px}}`;document.head.append(css);
const el=document.createElement('div');el.id='car';el.className='screen';el.hidden=true;$('pick').before(el);const au=document.createElement('div');au.id='carA';au.hidden=true;au.innerHTML='<button data-a="0">這次自動</button><button data-a="1">快轉到終場</button>';$('hud').before(au);au.onclick=e=>{const b=e.target.closest('button');if(b)auto(+b.dataset.a)};
const HD='<img class="hd" src="logo-career.webp" alt="球星大追擊">',seg=(k,l,v)=>`<div class="tb">${l.map(([i,n])=>`<button data-${k}="${i}" aria-pressed="${i==v}">${n}</button>`).join('')}</div>`,ops=(k,l,v,c='')=>`<div class="op ${c}">${l.map(([i,n,s])=>`<button data-${k}="${i}" aria-pressed="${i==v}">${n}${s?`<small>${s}</small>`:''}</button>`).join('')}</div>`,fc=(cl2,mood='normal',w=380)=>`<canvas class="${cl2}" width="${w}" height="${w*1.1}" data-mood="${mood}" role="img" aria-label="你的臉"></canvas>`;
const logo=(c,z=34)=>c.im?`<img src="${c.im}" alt="" style="width:${z}px;height:${z}px;object-fit:contain">`:`<svg viewBox="0 0 40 40" width="${z}" height="${z}" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="${c.c}" stroke="#17324a" stroke-width="3"/><text x="20" y="27" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">${c.l}</text></svg>`;
const fkH=t=>SX.FK.some(k=>t[k])?SX.BR.map(x=>`<div>${x[3]}<b>${t[x[0]]||0}</b></div>`).join(''):'',avg=t=>t.ab?t.h>=t.ab?'1.000':(t.h/t.ab).toFixed(3).slice(1):'.---',stats=(t,one)=>`<div class="st"><div>打擊率<b>${avg(t)}</b></div><div>安打<b>${t.h}</b></div><div>二壘安打<b>${t.d2||0}</b></div><div>三壘安打<b>${t.d3||0}</b></div><div>全壘打<b>${t.hr}</b></div><div>打點<b>${t.rbi}</b></div><div>保送<b>${t.bb}</b></div><div>被三振<b>${t.k}</b></div><div>盜壘<b>${t.sb}</b></div><div>美技<b>${t.sp}</b></div><div>打贏架<b>${t.bw}</b></div><div>揍裁判<b>${t.uk}</b></div>${fkH(t)}</div>${pitS(t,one)}`,
  // 投球成績：有上場投過才出現。one 是單場
  ip=o=>(o/3|0)+(o%3?'.'+o%3:''),pitS=(t,one)=>t.pg||t.po?pitBox({...t,o:t.po,w:t.pw,l:t.pl},CFG.innings,one):'',
  // 投手數據，高中和職棒共用。n 是一場幾局。舊存檔沒有的項目從更新後開始算
  pitBox=(q,n,one)=>{const v=k=>q[k]||0,o=v('o'),eo=q.eo??o,ab=v('bf')&&eo===o?v('bf')-v('pbb')-v('phb'):v('ph')+o,r=(a,b)=>b?(a/b).toFixed(2):'－',hit=ab>0?(v('ph')/ab).toFixed(3).replace(/^0/,''):'－',whip=r((v('ph')+v('pbb'))*3,o),era=r(v('pr')*n*3,eo);
    const L=one?[['局數',ip(o)],['三振',v('pk')],['保送',v('pbb')],['觸身球',v('phb')],['被安打',v('ph')],['被全壘打',v('phr')],['失分',v('pr')],['面對打者',v('bf')],['WHIP',whip],['被打擊率',hit],['結果',v('w')?v('sho')?'完封勝':'勝投':v('l')?'敗投':v('sv')?'救援':'無勝敗']]
      :[['防禦率',era],['勝投',v('w')],['敗投',v('l')],['救援',v('sv')],['出賽',v('pg')],['先發',v('gs')],['完投',v('cg')],['完封',v('sho')],['局數',ip(o)],['三振',v('pk')],['保送',v('pbb')],['觸身球',v('phb')],['被安打',v('ph')],['被全壘打',v('phr')],['失分',v('pr')],['面對打者',v('bf')],['WHIP',whip],['被打擊率',hit],['每場三振',r(v('pk')*n*3,o)]];
    return`<b class="stp">投球</b><div class="st">${L.map(([n,v])=>`<div>${n}<b>${v}</b></div>`).join('')}</div>`};
const feel=m=>m.a>=5?'死對頭，看到你就想打':m.a>=3?'很不爽，會故意漏接':m.a>=2?'瞪著你，補位慢半拍':m.f>=4?'好兄弟，打架衝第一個':m.f>=2?'跟你有說有笑':m.a>=1?'有點不高興':'還不熟';
const trustT=()=>Z.trust>=75?'教練把你當寶貝':Z.trust>=50?'教練很信任你':Z.trust>=CFG.trust.start?'教練讓你固定先發':'教練還在觀察你，可能坐板凳',title=()=>Z.title?`「${nickN(Z.title)}」`:'';
// 棒球能力不顯示等級，只有旁人的話：k 特性。打架能力直接顯示數字
const say=k=>{const t=TR.find(x=>x.k===k);return t.i+' '+t.q[lvOf(Z.ab[k])]};
const fights=()=>`<h3>打架能力</h3><div class="st f3">${Object.entries(TN).map(([k,[n]])=>`<div>${n}<b>${fightN(k)}</b></div>`).join('')}</div>`;
const restyle='<button class="lvs" data-restyle>換造型或改名字</button>';
/* 主頁的分頁。綽號收在「我」裡面，戰績收在「成績」裡面。sink 把最後一顆大按鈕拿出來，固定在分頁上面 */
const navK=()=>({nick:'me',rk:'st',ump:'mate'})[tab]||tab,nav=()=>X.nav([['play','ball','比賽'],['me','me','我'],['mate','mate','隊友'],['st','bars','成績'],...(pro()?[['shop','coin','花錢']]:[]),['prac','bat','練習']],navK(),'tab'),
 pages=b=>X.topB(HD,1)+`<div class="box">${navK()==='me'?seg('tab',[['me','我'],['nick','綽號']],tab):navK()==='mate'?seg('tab',[['mate','隊友'],['ump','主審']],tab):pro()&&navK()==='st'?seg('tab',[['st','我的成績'],['rk','球隊戰績']],tab):''}${tab==='prac'?pracB():tab==='ump'?umT():b(tab)}</div>${navK()==='me'?pro()?'<button class="link" data-pret>宣布退休</button>':`<button class="link" data-reset>${sure?Z.fam?'再按一次，這個生涯和族譜都會刪掉':'再按一次，這個生涯就會刪掉':'重新開始生涯'}</button>`:''}`+nav(),
 sink=h=>{const m=h.match(/^([^]*)<button class="big"([^]*?<\/button>)\s*$/);return m?[m[1],'<button class="big go"'+m[2]]:[h,'']},
 newsB=()=>Z.news.length?`<div class="box"><h3>最近發生的事</h3><div class="nw">${Z.news.slice(0,3).map(x=>`<span>${x}</span>`).join('')}</div></div>`:'',
 pracB=()=>`<h3>打擊練習場</h3>${Z.G?'<p>比賽打到一半，先打完這場再來練。</p>':'<p>想打多久就打多久，不算成績，也可以在裡面調整打擊圈的大小。</p>'+cageB()}`;
const levels=()=>{const S=TR.filter(t=>t.k!=='fist').sort((a,b)=>Z.ab[b.k]-Z.ab[a.k]),q=[...S.slice(0,3),S[S.length-1]],t=TR.find(t=>t.k===Z.me.tr);return`<h3>大家怎麼說你</h3><div class="nw">${q.map(t=>`<span>${say(t.k)}</span>`).join('')}</div><p>${t.i} 天生的${t.n}：${t.d}。之後變成怎樣的人，看你在場上做了什麼。</p>`+HR.btn()+restyle+fights()};
// 比賽前：先發還是坐板凳（會一直維持），要不要去投球
const pits=()=>Z.me.pos==='P'&&Z.today!=='B'||Z.today==='P',posSeg=()=>seg('today',[['',PN[Z.me.pos]],['P',two()?'今天去投球':'上去投一局']],Z.today||''),nbSeg=()=>two()?seg('nb',[['','也要打擊'],['1','專心投球']],Z.nb?'1':''):seg('today',[['','今天投球'],['B','今天代打']],Z.today||''),twoT=()=>two()?'':`<p>${Z.me.pos==='P'?'想兼著打擊，要先從代打開始。代打那天不投球，哪一局上場看教練，打完有機會留在場上守備。打得好，教練隔年就讓你邊投邊打。':'想兼著投球，要先從替補上去投一局開始。投得好，教練隔年就讓你先發投球。'}</p>`,repT=()=>Z.rep?`<p>你會投：${Z.rep.map(k=>DL.ptN(k)).join('、')}。常投哪一種，就會越投越好。</p>`:'';
let rpS=[];const RPD={fast:'最快，直直來',cut:'看起來是直球，最後滑一下',sink:'快到的時候往下沉',slider:'往旁邊滑出去',curve:'先高後低，掉很多',change:'看起來像直球，慢很多',fork:'到本壘前突然往下掉',knuck:'飄來飄去，你也不知道會去哪',lob:'高高拋起來，慢到打者睡著',shu:'很快，往相反的方向偏',scr:'慢慢往相反的方向彎下去',sweep:'橫著掃過整個本壘板'};
const jobSeg=()=>!pits()||Z.me.pos!=='P'&&!two()?'':seg('job',[['','先發'],['1','後援']],Z.job?'1':'')+(Z.job?'<p>比賽後段才上去投。隊友快撐不住就去滅火，小幅領先就去關門，最後贏 3 分以內就有救援成功。</p>':'<p>第一局就開始投。丟太多分的話，教練會換人。</p>');
const role=()=>seg('bn',[['','照教練安排'],['1','今天坐板凳']],Z.bn?'1':'')+(Z.bn?'<p>你先坐板凳，後段才會代打。兩邊板凳衝出來的時候，你第一個到。改回來之前都會坐板凳。</p>':(Z.me.pos==='P'?nbSeg():posSeg())+jobSeg()+twoT()+(pits()?repT():''));
const V={
 house(){return HM.html()},
 face(){const p=D.part,P=FP[p],c=D.face,cs=(k,L,n,on)=>`<b>${n}</b><div class="cs">${L.map((x,i)=>`<button data-${k}="${i}" aria-pressed="${(c[on]||0)===i}" style="background:${x}" aria-label="${n} ${i+1}"></button>`).join('')}</div>`,th=(k,i,n,on)=>`<button data-${k}="${i}" aria-pressed="${on}"><canvas width="144" height="158" data-th="${p}:${i}" aria-hidden="true"></canvas>${n}</button>`;
  return HD+`<div class="box fe"><div class="fw">${fc('fc')}</div><div style="display:grid;gap:10px">${D.re?`<label>名字（最多 6 個字，可以加姓）<input id="crN" maxlength="6" value="${D.n}" autocomplete="off"></label>${D.no1?`<p class="q">${D.no1}</p>`:''}`:''}<h3>${D.re?'換個造型':D.kin?'長得像不像？想改就改':'先捏一張臉'}</h3>${seg('part',[...Object.entries(FP).map(([k,[n]])=>[k,n]),['skin','顏色'],['acc','配件']],p)}${p==='pre'?`<div class="op th">${PRE.map((x,i)=>th('pre',i,x[0],0)).join('')}</div><p>先挑一張喜歡的，再到其他頁慢慢改。</p>`:P?`<div class="op th">${P[1].map((n,i)=>th('f',i,n,c[p]===i)).join('')}</div>`:p==='skin'?cs('skin',SKIN,'膚色','skin')+cs('hc',HAIRC,'髮色','hc')+cs('ec',EYEC,'眼珠','ec')+'<p>普通、瞇瞇眼這幾種眼睛看不出眼珠顏色。</p>':`<div class="op th">${ACC.map((n,i)=>th('acc',i,n,!!c.acc[i])).join('')}</div>`}<div class="rn"><button class="big alt" data-rnd="nice">隨機好看</button><button class="big alt" data-rnd>隨機亂捏</button></div>${D.re?'<button class="big" data-refin>就這樣</button>':'<button class="big" data-v="info">就這張臉</button>'}</div></div>${D.re?'<button class="link" data-recan>不換了</button>':'<button class="link" data-exit>回首頁</button>'}`},
 info(){return`<h2>${D.kin?HR.REL[D.kin.rel][0]+'叫什麼名字？':'你是誰？'}</h2><div class="box"><div class="n2"><label>名字（最多 6 個字，可以加姓）<input id="crN" maxlength="6" value="${D.n}" autocomplete="off"></label><label>背號<input id="crO" inputmode="numeric" maxlength="2" value="${D.no}" autocomplete="off"></label></div>
   <h3>守哪裡？</h3>${ops('pos',POS,D.pos,'o3')}<button class="link" data-words="位置">每個位置在做什麼？</button><p>選投手的人投得比較好，打擊會比野手差一點，比賽前可以選要不要打擊。選其他位置，比賽前可以選要不要去投球，不過那場的進步都只有一半，原本位置的守備不會進步。到了職棒，兼做的那一邊要先從替補開始。</p><h3>打擊</h3>${seg('hb',[[1,'右打'],[-1,'左打']],D.hb)}<h3>投球</h3>${seg('hp',[[1,'右投'],[-1,'左投']],D.hp)}
   <h3>讀哪一所高中？</h3><div class="ln"><span>${SC[D.sc].n}<small>${SC[D.sc].t}</small></span><button data-sch>換一間</button></div><button class="big" data-v="trait">下一步</button></div><button class="link" data-v="face">回去捏臉</button>`},
 trait(){return`<h2>你從小就很會什麼？</h2><div class="box"><p>這只是起點。之後常做什麼，就會變成怎樣的人。沒選到的也練得起來。</p>${ops('tr',TR.map(t=>[t.k,t.i+' '+t.n,t.d]),D.tr,'o1')}<button class="big" data-go>開學！</button></div><button class="link" data-v="info">上一步</button>`},
 /* 第一次當投手先選球種（最多 3 種），投久了再學新的 */
 rep(){const F=!Z.rep,P=SK.CFG.pit,R=DL.REP,b=k=>`<button data-rp="${k}" aria-pressed="${rpS.includes(k)}">${DL.ptN(k)}<small>${RPD[k]}</small></button>`,G=(n,L)=>(L=L.filter(k=>F||!Z.rep.includes(k))).length?`<h3>${n}</h3><div class="op o2">${L.map(b).join('')}</div>`:'';return`<h2>${F?'你要投什麼球？':'學一種新的球'}</h2><div class="box"><p>${F?`最多選 ${P.pick} 種。只選直球類，一開始球最快；只選變化球類，一開始最會轉彎；混著選比較平均。其他的球投久了才學得到。`:'你投得夠久了，牛棚的老投手願意教你一種。選一種來學。'}</p>${G('直球類',R.fast)}${G('變化球類',R.brk)}${F?'':G('投久了才學得到',R.late)}<button class="big" data-rpok ${rpS.length?'':'disabled'}>${F?'就投這些':'學這個'}</button></div>${F?Z.me.pos==='P'?'':'<button class="link" data-rpno>先不要投球</button>':'<button class="link" data-rpno>這次先不學</button>'}`},
 hub(){if(Z.stage==='hs'&&Z.y===1&&!Z.g&&!Z.G&&!store.get('tut',{}).car)return V.intro();if(!Z.G&&!Z.bn&&pits()&&!Z.rep||!Z.G&&SK.learn())return V[view='rep']();if(pro())return P0.hub();CU.ready();if(CU.show&&!Z.G)return V[view='cup']();ST.tick();HR.tick();if(ST.on)return V[view='story']();P0.LV.tick();if(Z.love.e&&!Z.G)return V[view='love']();EVT.tick();if(EVT.on&&!Z.G)return V[view='bev']();CD.tick();if(CD.on&&!Z.G)return V[view='card']();const s=school(),end=CU.end(),o=end?null:SC[CU.opp()],own=!end&&CU.mine(),sc=Z.y===CFG.years&&own?scouts(Z.cp.me):[];
   if(tab!=='play')return pages(()=>tab==='me'?ST.box()+levels()+P0.LV.text():tab==='mate'?mates():tab==='st'?`${CU.results()}<h3>今年</h3>${stats(Z.st)}<h3>高中總計</h3>${stats(Z.tot)}<button class="big alt" data-aw>看排行榜</button>${Z.tro.length?`<div class="nw">${Z.tro.map(t=>`<span>${/亞軍$/.test(t.n)?'🥈':'🏆'} ${t.p?'職棒第 '+t.y+' 季':'一二三'[t.y-1]+'年級'} ${t.n}</span>`).join('')}</div>`:''}${ST.story()}`:NICK.map(([k,n,d])=>{const h=Z.nick.includes(k);return`<div class="ln"><span>${h?n:'？？？'}<small>${d}</small></span>${h?`<button data-ti="${k}" ${Z.title===k?'disabled':''}>${Z.title===k?'使用中':'換這個'}</button>`:''}</div>`}).join(''));const[m,go]=sink(`${Z.G?`<p class="q">比賽打到一半，${Z.G.inn} 局${bot(Z.G)?'下':'上'}</p><button class="big" data-play>繼續比賽</button>`:end?`<button class="big" data-year>${Z.y<CFG.years?'結束這一年':'畢業，準備選秀'}</button>`:Z.wk?`<p class="q">${Z.cp?.c?'盃賽打完放假':'下一個盃賽還沒開始'}，要做什麼？</p><p>${Z.wk>1?`還可以做 ${Z.wk} 件事。`:'做完這件事，就準備打下一個盃賽。'}</p><div class="op o1">${Object.entries(TN).map(([k,[n,d]])=>`<button data-tn="${k}">🥊 練拳：${n}<small>${d}</small></button>`).join('')}</div>${Z.me.pos==='P'?nbSeg():'<b>打野團要守哪裡？</b>'+posSeg()}${pits()?repT():''}<div class="op o1"><button data-pk>🏟️ 打野團${pits()?'，我來投球':''}<small>三局的小比賽，表現算一半，沒有教練看</small></button></div>`:
   !own?`${CU.card()}<p class="q">下一場：${o.n}</p><p>${o.t}</p><p>這場照常出賽，算進你的成績。重頭戲再自己打。</p>${Z.me.pos==='P'||Z.bn?role():''}<button class="big" data-cskip>先打完這場</button>`:
   `${CU.card()}<p class="q">下一場：${o.n}</p><p>${o.t}</p>${sc.length?`<div class="nw">${sc.map(f=>`<span>看台上有${club(f).n}的球探，${CL[f][1]}</span>`).join('')}</div>`:''}${ST.vs(CU.opp())}${tips(CU.opp())}${role()}<button class="big" data-play>去比賽</button>`}`);
  return X.topB(HD,1)+`<div class="box"><div class="me">${fc('fs',Z.fx.eye?'sorry':'normal',184)}<div><b>${Z.me.no} 號　${Z.me.n}</b><span>${title()} ${s.n} ${'一二三'[Z.y-1]}年級</span><span>${Z.st.w} 勝 ${Z.st.l} 敗${Z.st.t?' '+Z.st.t+' 和':''}，第 ${Math.min(CFG.games,Z.g+1)} / ${CFG.games} 場</span><span>${trustT()}</span></div></div>
   ${m}</div>${newsB()}${go}`+nav()},
 /* 第一次玩生涯：先用一頁說明怎麼進行，看過就不再出現 */
 intro(){return HD+`<div class="box"><h2>生涯怎麼玩？</h2><ul class="how" style="padding:0"><li><b>目標</b>　從高中一年級打起，三年後參加選秀，一路打進職棒。</li><li><b>你只管自己</b>　輪到你打擊，或球打向你的時候才換你上場，隊友的部分自動帶過。<b>第一次遇到的玩法，會先停下來教你。</b></li><li><b>怎麼變強</b>　常做什麼，什麼就會進步。遊戲不會顯示棒球能力的數字，你要從表現感覺出來。</li><li><b>比賽之間</b>　可以練拳、打野團，也會遇到各種事情，你怎麼選，隊友和教練都會記得。</li><li><b>隨時可以離開</b>　下次會從同一個地方接著打。</li></ul><button class="big" data-int>知道了</button><button class="big alt" data-words>先看棒球小知識</button></div>`},
 res(){const{g,w,d,ups,nk,sc,co}=R,n=Math.max(g.ls[0].length,g.ls[1].length),row=i=>`<tr><td>${tn(g)[i]}</td>${Array.from({length:n},(_,k)=>`<td>${g.ls[i][k]??''}</td>`).join('')}<td>${i?g.th:g.us}</td></tr>`,t=g.t;
   return`<h2>${w?'贏了！':d?'平手':'輸了…'}</h2><div class="box">${R.cr?`<span class="tag">${R.cr}</span>`:''}<table>${g.aw?row(0)+row(1):row(1)+row(0)}</table><div class="me">${w?'<canvas class="fs" data-man role="img" aria-label="你的招牌動作"></canvas>':fc('fs',d?'normal':'sorry',184)}<div><p>${co}</p></div></div>${stats(t,1)}
   ${ups.length||nk.length||sc.length?`<div class="nw">${ups.map(k=>{return`<span>${say(k)}</span>`}).join('')}${nk.map(x=>`<span>新綽號：${x}</span>`).join('')}${sc.map(([f,v])=>`<span>${club(f).n}球探${v>=3?'一直拍手':v>=1?'寫了筆記':'在滑手機'}</span>`).join('')}</div>`:''}${R.x?`<div class="nw"><span>${R.x}</span></div>`:''}</div><button class="big" data-hub>${pro()?'回球隊':'回學校'}</button>`},
 sit(){const s=Z.G.sit,q=SIT[s.q];return`<h2>板凳時間</h2><div class="box"><p>${s.ok?'剛剛那件事你看得很準，教練點點頭。':'剛剛那件事你看走眼了，教練嘆了一口氣。'}</p><div class="me">${fc('fs','smirk',184)}<p class="q">${q[0]}</p></div>${s.r===undefined?ops('sit',q.slice(1).map((x,i)=>[i,x[0]]),-1,'o1'):`<div class="nw"><span>${q[s.r+1][1]}</span></div><button class="big" data-cont>回到比賽</button>`}</div>`},
 train(){return`<h2>${TN[hint][0]}</h2><div class="box"><div id="crT"></div></div>`},
 meet(){return`<h2>隊友大會</h2><div class="box"><div class="me">${fc('fs','sorry',184)}<p class="q">全隊把你圍起來：「你最近揍太多人了！」</p></div>${ops('meet',[['sorry','請全隊喝珍奶道歉','大家氣消一半'],['tough','「誰還想被揍？」','更不爽，教練也不想讓你先發']],'','o1')}</div>`},
 year(){const{y,st,got,fade}=R;return`<h2>${'一二三'[y-1]}年級結束</h2><div class="box"><div class="me">${fc('fs',got.length?'happy':'normal',184)}<div><b>${st.w} 勝 ${st.l} 敗${st.t?' '+st.t+' 和':''}</b><span>${got.length?'拿下 '+got.join('、'):y<CFG.years?'今年沒有拿到獎，明年再來':'沒有拿到獎，不過球探有看到你'}</span></div></div>${R.cups||''}${ST.yearBox()}${stats(st)}${fade.length?`<div class="nw">${fade.map(k=>`<span>${say(k)}</span>`).join('')}</div>`:''}</div><button class="big" data-hub>${Z.stage==='hs'?'升上'+'一二三'[Z.y-1]+'年級':'去選秀面談'}</button>`},
 iv(){const q=Z.ivs.find(x=>x.n<2&&!x.cut);if(!q)return`<h2>面談結束</h2><div class="box"><h3>各隊對你的興趣</h3>${Object.keys(CL).sort((a,b)=>eager(b)-eager(a)).map(f=>{const c=club(f);return`<div class="ln"><span>${c.n}<small>${CL[f][1]}</small></span><em>${Z.cut[f]?'把你劃掉了':WANT[want(f)]}</em></div>`}).join('')}</div><button class="big" data-draft>走進選秀會場</button>`;const c=club(q.f),I=IV[q.q[q.n]];
   return`<h2>選秀面談</h2><div class="box"><div class="me">${logo(c,72)}<div><b>${c.n}</b><span>${CL[q.f][1]}</span></div></div>${q.say?`<div class="nw"><span>${q.say}</span></div>`:''}<p class="q">${I[0]}</p>${ops('iv',I.slice(1).map((x,i)=>[i,x[0]]),-1,'o1')}</div>`},
 draft(){const d=Z.draft,L=d.L,i=d.i,p=L[i-1],now=L[i],mine=p?.me;
   if(!now&&!mine)return`<h2>選秀結束</h2><div class="box"><div class="me">${fc('fs','sorry',184)}<p class="q">三輪都沒有人叫你的名字。阿嬤說：「沒關係，還有測試會。」</p></div>${ST.missSay()?`<div class="nw"><span>${ST.missSay()}</span></div>`:''}<button class="big" data-try>去參加測試會</button></div>`;
   const say=!p?'你坐在看台上，手心都是汗。':p.rv?ST.draftSay(p):p.foe?'竟然是'+p.n+'！你的死對頭比你先被選走。':p.s===school().n?'是你的隊友'+p.n+'，他跟你揮手。':pick(['不是你。阿嬤幫你擦汗。','差一點，姓氏聽起來好像。','旁邊的人站起來，擋住你的視線。','你假裝自己不緊張。','你喝了第四杯水。']);
   if(mine)return`<h2>第 ${p.r} 輪第 ${p.k} 順位</h2><div class="box"><div class="fw">${logo(club(p.f),110)}</div><p class="q" style="text-align:center">${club(p.f).n}選擇…<br>${school().n}，${Z.me.no} 號，${Z.me.n}！</p><button class="big" data-stage>站起來，走上台</button></div>`;
   return`<h2>選秀大會　第 ${now.r} 輪</h2><div class="box"><div class="me">${fc('fs',p?.foe?'angry':i>12?'sorry':'normal',184)}<p>${say}</p></div><div class="two2"><button class="big" data-nx>聽他們選誰</button>${i>=3?'<button class="big alt" data-ff>快轉</button>':''}</div><div class="pk">${L.slice(Math.max(0,i-4),i).map((x,j,a)=>`<div class="${j===a.length-1?'on':''}"><span>${x.r}-${x.k}</span>${logo(club(x.f))}<span>${x.n}<small>${club(x.f).n}，${x.s}</small></span></div>`).join('')}<div><span>${now.r}-${now.k}</span>${logo(club(now.f))}<span>${club(now.f).n}正在考慮<small>${Z.cut[now.f]?'把你劃掉了':WANT[want(now.f)]}</small></span></div></div></div>`},
 stage(){const p=Z.draft.L[Z.draft.i-1],c=club(p.f);return`<h2>${c.n}</h2><div class="box"><canvas class="ph" id="crP" width="800" height="560" role="img" aria-label="選秀合照"></canvas><p class="q" style="text-align:center">第 ${p.r} 輪第 ${p.k} 順位，球隊要來你家談簽約金</p>${ST.stageSay()?`<div class="nw"><span>${ST.stageSay()}</span></div>`:''}${c.own?'<p>這是你在賽季模式建立的球隊。</p>':''}<button class="big" data-rook>談入團條件</button><button class="big alt" data-no>拒絕，改去測試會</button><p>測試會可以自己挑球隊，但是沒有簽約金。</p></div>`},
 rook(){const p=Z.draft.L[Z.draft.i-1];return P0.DE.room(P0.DE.rook(p,bonus(p)))},
 trpick(){return`<h2>測試會</h2><div class="box"><p>${Z.last?'沒有球隊跟你續約。這是最後一次機會：挑一隊，兩個打席、兩次守備。考過再打一年，考不過就要退休了。':'挑一隊當場考試：兩個打席、兩次守備。考過就加入，沒有簽約金；考不過可以再試別隊。'}</p><div class="op o1">${clubs().map(c=>`<button data-tf="${c.f}">${c.n}<small>${CL[c.f][1]}${c.f==='bangka'?'，多考一場打架':''}</small></button>`).join('')}</div></div><button class="link" data-exit>回首頁</button>`},
 trres(){const q=Z.tr,c=club(q.f);return`<h2>${q.ok?'錄取！':'沒有錄取'}</h2><div class="box"><div class="me">${fc('fs',q.ok?'happy':'sorry',184)}<div><b>${c.n}</b><span>${q.ok?'「明天早上六點，來宿舍報到。」':'「謝謝你來，外面有便當可以拿。」'}</span></div></div><div class="nw">${q.s.map((v,i)=>`<span>第 ${i+1} 關 ${({bat:'打擊',fight:'打架',field:'守備'})[q.plan[i]]}：${v>=75?'教練站起來鼓掌':v>=50?'教練點點頭':'教練看手錶'}</span>`).join('')}</div></div><button class="big" data-hub>${q.ok?'收下球衣':Z.stage==='ret'?'把手套收進櫃子':'再試一隊'}</button>`},
 done(){const c=club(Z.club);return HD+`<div class="box"><canvas class="ph" id="crP" width="800" height="560" role="img" aria-label="職棒球員照"></canvas><p class="q" style="text-align:center">${Z.me.n} ${title()} 加入${c.n}</p><p style="text-align:center">${Z.back?'從測試會考進來，沒有簽約金':'簽約金 '+Z.bonus+' 萬元'+(Z.rk?'，年薪 '+Z.rk.sal+' 萬元':'')}</p><div class="nw"><span>一年 30 場，你自己打最有戲的 10 場，其他 20 場照你的表現算成績。</span></div><button class="big" data-progo>去職棒球隊報到</button><h3>高中總計</h3>${stats(Z.tot)}${levels()}</div><button class="big alt" data-reset>${sure?Z.fam?'再按一次，族譜也會刪掉':'再按一次，用新的人重新開始':'再捏一個人重新開始'}</button><button class="link" data-exit>回首頁</button>`}};
const mates=()=>`<p>${Z.G?'比賽打完再說。':Z.soc?'比賽之間可以找一個隊友。揍人不用理由，但是他會記得。':'今天已經找過人了，下一場打完再來。'}</p>`+Z.mates.map((m,i)=>`<div class="ln"><span>${m.n}<small>${({DH:'指定打擊',B:'替補'})[m.p]||PN[m.p]}，${feel(m)}</small></span><span class="bt2"><button data-tea="${i}" ${Z.soc&&!Z.G?'':'disabled'}>請喝飲料</button><button class="r" data-hit="${i}" ${Z.soc&&!Z.G?'':'disabled'}>揍他</button></span></div>`).join('');
/* 選秀合照：背板是球隊顏色，戴上新球隊的帽子 */
function photo(c,f,cap){const g=c.getContext('2d'),k=club(f),t=new T.Color(k.c),lt='#'+t.clone().lerp(new T.Color('#fff'),.6).getHexString();g.fillStyle=lt;g.fillRect(0,0,800,560);g.fillStyle=k.c;for(let i=0;i<9;i++){g.save();g.translate(i*110-40,0);g.transform(1,0,-.35,1,0,0);g.globalAlpha=.25;g.fillRect(0,0,50,560);g.restore()}
  const m=document.createElement('canvas');m.width=600;m.height=660;face(m,Z.me.face,{cap:k.c,l:k.l,j:'#fff',jc:k.c,no:Z.me.no,mood:'happy',fx:fx()});g.drawImage(m,10,62,450,495);
  g.textAlign='center';g.lineJoin='round';const tx=(s,x,y,z,col='#fff')=>{g.font=`${z}px Huninn,"PingFang TC",sans-serif`;g.lineWidth=z/4;g.strokeStyle=INK;g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y)};
  const im=k.im2||k.im;if(im){const I=new Image();I.onload=()=>{const s=Math.min(270/I.width,230/I.height);g.drawImage(I,640-I.width*s/2,170-I.height*s/2,I.width*s,I.height*s)};I.src=im}else tx(k.s,635,180,64,k.c);tx(Z.me.no+' '+Z.me.n,635,390,46);if(cap)tx(cap,635,450,34,'#ffd23e');
  for(let i=0;i<46;i++){g.save();g.translate(Math.random()*800,Math.random()*560);g.rotate(Math.random()*6);g.fillStyle=pick(['#ffd23e','#ff5a45','#7fe0a0','#fff','#58b9ec']);g.fillRect(-7,-4,14,8);g.restore()}}
function render(top){const y=el.scrollTop;el.innerHTML=(V[view]||V.hub)();for(const[c,v]of[['nv',!!el.querySelector('.nav')],['hm',view==='house'],['hmo',view==='house'&&!!el.querySelector('.hzp')]])el.classList.toggle(c,v);el.scrollTop=top?0:y;for(const c of el.querySelectorAll('canvas[data-th]')){const[p,i]=c.dataset.th.split(':'),q=structuredClone(D.face);if(p==='pre')Object.assign(q,PRE[i][1]);else if(p==='acc'){q.acc=ACC.map((_,j)=>j==i?1:0)}else q[p]=+i;face(c,q,{cap:'',j:'#fff'})}
  ST?.paint(el);HR?.paint(el);
  for(const c of el.querySelectorAll('canvas[data-mood]')){const n=['face','info','trait'].includes(view);face(c,n?D.face:Z.me.face,n?{cap:'',j:'#fff',mood:c.dataset.mood}:{...(c.dataset.mood==='happy'||view==='hub'||view==='sit'?kit():{...kit()}),fx:fx(),mood:c.dataset.mood})}
  const p=$('crP');if(p){const f=view==='stage'?Z.draft.L[Z.draft.i-1].f:Z.club,q=view==='stage'?Z.draft.L[Z.draft.i-1]:Z.pick;photo(p,f,q?`第 ${q.r} 輪第 ${q.k} 順位`:'測試會錄取')}if(view==='train')trainUI(hint);P0.after();mark(el)}
/* 專名號：句子裡的人名畫底線，每個人都有姓，不會和句子裡的「掃把」「豆漿」弄混。人名單獨一格（名單、表格）不用畫 */
const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
let PNK='',PNR=null;
function pnRe(){const P=pro(),L=[Z.me.n,...Z.mates.map(m=>m.n),...(P?[...(Z.ros||[]).flat(),...Object.keys(Z.fe||{})]:NM),Z.love?.n,Z.love?.c?.n,...(Z.love?.crs||[]).map(x=>x.n),Z.love?.pal?.n,...(Z.love?.ex||[]).map(x=>x.n),Z.sg?.rv?.n,...(HR?.names()||[]),...UMPD.PRO,...UMPD.HS],k=L.join()+P;if(k===PNK)return PNR;PNK=k;const N=[...new Set(L)].filter(n=>n?.length>1).sort((a,b)=>b.length-a.length).map(rx),T=[...(Z.T||[]).map(t=>t.n),...SC.map(s=>s.n)].filter(n=>n?.length>1&&!L.includes(n)).map(rx);return PNR=new RegExp(`(${T.join('|')})|老K(?=教練)|${N.join('|')}`,'g')}
function mark(root){if(!on||!Z?.me||!Z.mates)return;const R=pnRe(),w=document.createTreeWalker(root,4),L=[];while(w.nextNode())L.push(w.currentNode);
  for(const t of L){const s=t.data,p=t.parentElement;if(s.trim().length<3||p.closest('u.pn,td,th,.st,textarea,style,svg'))continue;let i=0,hit=0;const f=document.createElement('span');for(const m of s.matchAll(R)){if(m[1]||m[0]===s.trim())continue;f.append(s.slice(i,m.index));const u=document.createElement('u');u.className='pn';u.textContent=m[0];f.append(u);i=m.index+m[0].length;hit=1}
    if(!hit)continue;f.append(s.slice(i));/^(inline-)?(flex|grid)$/.test(getComputedStyle(p).display)?t.replaceWith(f):t.replaceWith(...f.childNodes)}}
for(const i of['toast','sit'])new MutationObserver(()=>mark($(i))).observe($(i),{childList:true});
const go=v=>{view=v;render(1)};
// 打擊練習場：不影響能力和成績，比賽打到一半不能進去
const cageB=()=>Z.G?'':'<button class="big alt" data-cage>⚾ 打擊練習場</button>';
// 投手丘（家門口的球場）：跟練習場一樣不影響能力和成績。從家門口進去的，離開時回到家門口
let hzP=0;const mound=()=>{if(!Z?.me||Z.G)return;hzP=1;const own=SK.mound();side('pit');DL.mound({me:Z.me.n,hb:Z.me.hb,hand:Z.me.hp,own})};
function cage(h){if(!Z?.me||Z.G)return;hzP=h?1:0;side('bat');DL.cage({me:Z.me.n,hb:Z.me.hb,hand:Z.me.hp})}
// 被揍過的人太多，全隊會開會
function after(){if((Z.stage==='hs'||Z.stage==='pro'&&home0()==='hub')&&!Z.G&&Z.mates.filter(m=>m.a>=2).length>=4&&Z.met!==(Z.py||0)*1e4+Z.y*100+Z.g){Z.met=(Z.py||0)*1e4+Z.y*100+Z.g;save();return go('meet')}go(home0())}
el.addEventListener('input',e=>{if(e.target.id==='crN')D.n=e.target.value;if(e.target.id==='crO')D.no=e.target.value=e.target.value.replace(/\D/g,'')});
el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,has=k=>k in d;if(!has('reset'))sure=0;if(has('gala')){const v=view;return gala(0,0,()=>{back();view=v;render(1);show('car')})}if(has('phx'))return regala(()=>{back();view='house';render(1);show('car')});if(HM.click(d,has)||SW.click(d,has)||ST.click(d,has)||EVT.click(d,has)||CD.click(d,has)||CU.click(d,has)||HR.click(d,has)||P0.click(d,has))return;
  if(has('part')){D.part=d.part;render()}else if(has('f')){D.face[D.part]=+d.f;render()}else if(has('skin')){D.face.skin=+d.skin;render()}else if(has('hc')){D.face.hc=+d.hc;render()}else if(has('ec')){D.face.ec=+d.ec;render()}else if(has('acc')){D.face.acc[+d.acc]^=1;render()}else if(has('pre')){D.face=structuredClone(PRE[+d.pre][1]);render()}else if(has('rnd')){D.face=d.rnd?nice(pick('mf')):randFace();render()}
  else if(has('restyle')){D={face:structuredClone(Z.me.face),part:'hair',re:1,n:Z.me.n};go('face')}else if(has('refin')){const e=rename(clean(D.n));if(e){D.no1=e;return render(1)}Z.me.face=D.face;mods();D=null;save();go(home0())}else if(has('recan')){D=null;go(home0())}
  else if(has('v')){if(D)D.n=clean(D.n)||'陳阿星';go(d.v)}else if(has('pos')){D.pos=d.pos;render()}else if(has('hb')){D.hb=+d.hb;render()}else if(has('hp')){D.hp=+d.hp;render()}else if(has('sch')){D.sc=(D.sc+1)%SC.length;render()}else if(has('tr')){D.tr=d.tr;render()}else if(has('go'))create();
  else if(has('tab')){tab=d.tab;render(1)}else if(has('today')){Z.today=d.today;save();render()}else if(has('nb')){Z.nb=d.nb?1:0;save();render()}else if(has('job')){Z.job=d.job?1:0;save();render()}else if(has('bn')){Z.bn=d.bn?1:0;if(Z.bn)Z.today='';save();render()}else if(has('rp')){const k=d.rp,i=rpS.indexOf(k),m=Z.rep?1:SK.CFG.pit.pick;if(i>=0)rpS.splice(i,1);else{if(rpS.length>=m){if(m>1)return toast('最多 '+m+' 種',['先取消一種再選']);rpS=[]}rpS.push(k)}const y=el.scrollTop;render();el.scrollTop=y}else if(has('rpok')){if(!rpS.length)return;if(Z.rep){Z.rep=[...Z.rep,rpS[0]];Z.ln=(Z.ln||0)+1;Z.news=['你學會了'+DL.ptN(rpS[0]),...Z.news]}else SK.rep(rpS.slice(0,SK.CFG.pit.pick));rpS=[];save();go('hub')}else if(has('rpno')){if(Z.rep)Z.ln=(Z.ln||0)+1;else Z.today='';rpS=[];save();go('hub')}else if(has('ti')){Z.title=d.ti;save();render()}
  else if(has('int')){const t=store.get('tut',{});t.car=1;store.set('tut',t);render(1)}else if(has('play')){if(Z.G?.sit&&!Z.G.sit.d)return go('sit');if(Z.G?.ev)return go('gev');play()}else if(has('pk'))play('pk');else if(has('cage'))cage();else if(has('tn')){Z.today='';hint=d.tn;go('train')}
  else if(has('aw')){const y=el.scrollTop;X.honors(()=>{show('car');el.scrollTop=y},'car')}else if(has('year'))yearEnd();else if(has('hub')){R=null;tab='play';after()}
  else if(has('ubr')){const b=umB(),n=d.ubr;if(!b[n])return;let t;if(umK()==='hs'){if(!Z.soc||Z.G)return;Z.soc=0;t=UMPD.treat(b,n)}else{const p=UMPD.cost(b,n,'pro');if(Z.money<p)return;Z.money-=p;sfx('throw');t=UMPD.pay(b,n)}news(t);save();render();el.scrollTop=0}
  else if(has('tea')){const m=Z.mates[+d.tea];buddy(m,1.5);Z.soc=0;add(Z.tot,'tea');up1('cap',1);news(m.n+'：「謝啦，半糖去冰，你怎麼知道？」');nicks();mods();save();render()}
  else if(has('hit')){const m=Z.mates[+d.hit],s=sock(m,0);Z.soc=0;sfx('bat');news(s);nicks();mods();save();if(m.a>=3&&Math.random()<.6)return brawlMate(m);render()}
  else if(has('sit')){const g=Z.G,s=g.sit,q=SIT[s.q][+d.sit+1][2];s.r=+d.sit;if(q.tr)trust(q.tr);if(q.odd)g.t.odd+=q.odd;if(q.eat)g.t.eat+=1;if(q.fr)for(const m of shuf(Z.mates).slice(0,q.fr*2))buddy(m,1);if(q.an)pick(Z.mates).a++;if(q.ab)bump(q.ab);save();render()}
  else if(has('cont')){Z.G.sit.d=1;save();dress();next()}
  else if(has('meet')){for(const m of Z.mates)m.a=d.meet==='sorry'?Math.floor(m.a/2):m.a+1;trust(d.meet==='sorry'?2:-15);if(d.meet==='sorry')add(Z.tot,'tea',2);news(d.meet==='sorry'?'你請全隊喝珍奶，零用錢花光了':'全隊決定不跟你講話');nicks();mods();save();go(home0())}
  else if(has('iv')){const q=Z.ivs.find(x=>x.n<2&&!x.cut),o=IV[q.q[q.n]][+d.iv+1][1],g=CL[q.f][0],v=o[g]||0;q.n++;Z.ivb[q.f]=(Z.ivb[q.f]||0)+(v||2);if(o.bad&&v<=0&&Math.random()<o.bad){q.cut=1;Z.cut[q.f]=1}const n=Z.ivs.find(x=>x.n<2&&!x.cut),c=club(q.f).s,t=q.cut?c+'的人把你的名字劃掉了。':v>=10?c+'的人笑著握你的手。':v>0?c+'的人點點頭。':v<0?c+'的人皺眉頭。':c+'的人寫了一個問號。';if(n)n.say=t;save();render(1)}
  else if(has('draft')){mkDraft();go('draft')}else if(has('nx')){Z.draft.i++;save();const p=Z.draft.L[Z.draft.i-1];if(p.me){cheer(1);noise(500,.6,1,.1,1)}render()}
  else if(has('ff')){do Z.draft.i++;while(Z.draft.i<Z.draft.L.length&&!Z.draft.L[Z.draft.i-1].me);save();if(Z.draft.L[Z.draft.i-1].me)cheer(1);render(1)}
  else if(has('stage')){cheer(1);go('stage')}else if(has('rook'))go('rook');else if(has('sign')&&Z.draft.dl){const p=Z.draft.L[Z.draft.i-1];Object.assign(Z,{club:p.f,pick:{r:p.r,k:p.k},bonus:P0.DE.rookSign(),back:0,stage:'signed'});pin();save();mods();cheer(1);go('done')}
  else if(has('no')){Z.no=Z.draft.L[Z.draft.i-1].f;Z.stage='try';save();go('trpick')}else if(has('try')){Z.miss=1;Z.stage='try';save();go('trpick')}
  else if(has('tf')){Z.today='';Z.tr={f:d.tf,i:0,s:[],plan:['bat','field','bat','field',...(d.tf==='bangka'?['fight']:[])]};Z.G=newGame('pk');Object.assign(Z.G,{in:1,aw:0,half:1});save();tryNext()}
  else if(has('reset')){if(!sure){sure=1;render()}else{sure=0;D=blank();go('face')}}else if(has('exit'))close()});
// 在學校直接打起來
function brawlMate(m){side('dug');hero(0);const F=Z.mates.filter(x=>x!==m),us=F.slice().sort((a,b)=>b.f-a.f||a.a-b.a).slice(0,5),th=F.filter(x=>!us.includes(x)).slice(0,5);X.enter('play');DG.guest({us:[Z.me.n,...us.map(x=>x.n)],them:[m.n,...th.map(x=>x.n)],names:['你',m.n]},r=>{if(r.win){add(Z.tot,'bw');m.a=2;m.foe=0;grow({bw:1});news('你打贏'+m.n+'，他服氣了')}else if(!r.tie){add(Z.tot,'bl');Z.fx.eye=3;if(pro())P0.hurt(3);grow({bl:1});news(m.n+'回揍你，你多了一個黑眼圈')}nicks();mods();save();back();go(home0());show('car')});show('')}
const KIT={X,GL,arm1,CFG,FP,HAIRC,get SW(){return SW},house:()=>HM,TR,CL,NM,F8,PN,AW,NICK,V,HD,TN,SKIN,INK,get Z(){return Z},get view(){return view},set view(v){view=v},get tab(){return tab},set tab(v){tab=v},set R(v){R=v},get R(){return R},set hint(v){hint=v},
  WX,hair3,bangs,cageB,mound,cage:()=>cage(1),pages,sink,newsB,nav,randFace,nice,fkH,save,go,render,back,play,side,hero,dress,mods,club,clubs,seg,ops,fc,stats,pitBox,d3,logo,levels,fights,fightN,say,mates,trustT,title,kit,fx,face,feat,trust,news,grow,hillPro,bump,starts,noBat,two,role,tips,mates0:()=>Z.mates||[],gala,get SK(){return SK},get HR(){return HR},carPic:k=>HM.H3.photo(k,HM.now()),fresh:TALK.fresh,begin(o){D={...blank(),...o};go('face')},get ST(){return ST},get P0(){return P0},home0:()=>home0(),crewOf,nicks,coachSay,buddy,sock,shuf,clean,add,st0,lvOf,hash,crewG,them,batV,mvpV,awards,lacks,photo,isMe,bot,force,adv,armOf,common,newGame,slot,walked,free(){busy=0},get sure(){return sure},next,plus,bats,credit,league,day,SC,mi,tn,coach,happen,result,arms,foeArm,events:()=>EVT,cup:()=>CU,art:k=>HM.art(k),cards:()=>CD};SK=window.makeSkill(KIT);ST=window.makeStory(KIT);P0=window.makePro(KIT);EVT=window.makeEvents(KIT);CD=window.makeCards(KIT);CU=window.makeCup(KIT);HR=window.makeHeir({K:KIT,X});SW=window.makeSweet({K:KIT,X});HM=window.makeHouse({K:KIT,X});
return{CFG,TR,SC,CL,PRE,nice,hero,open,close,menu,awards,auto,face,randFace,get pro(){return P0},get events(){return EVT},get cards(){return CD},get skill(){return SK},get cup(){return CU},get story(){return ST},get house(){return HM},get heir(){return HR},draw:()=>HM.draw(),
  tick(){const v=on&&!SN.on&&!busy&&!MO.cage&&Z?.stage!=='try'&&X.waiting();if(au.hidden===v)au.hidden=!v},
  get on(){return on},get keep(){return keep},get Z(){return Z},set Z(v){Z=v},get view(){return view},get D(){return D},go,render};
};
