/* 賽季大追擊：12 隊、30 場例行賽加季後賽。index.html 建好場景後呼叫 makeSeason(共用工具)。
   打擊和蹲捕用 duel.js 的 sea()，內外野守備用 index.html 的 field()，這裡只管賽程、比數、獎勵和存檔。 */
window.makeSeason=function(X){
const{T,store,opt,byD,$,rnd,pick,cl,show,toast,cheer,sun,dome,S3,DG,DL,cast,SX}=X;if(!DG||!DL||!SX)return null;

/* ==================== 可以調整的數值 ==================== */
const CFG={
  games:30,star:15,innings:3,extra:5,semi:2,final:3,       // 場數、局數、例行賽延長上限、準決賽和總決賽要贏幾場
  quick:{k:.12,bb:.07,b1:.17,hr:.025},             // 對手打席直接帶過的機率（安打和全壘打隨球隊強度增減），其他都會打出去讓你守
  dodge:.45,                                       // 躲避球日輪到投手的機率
  pit:.17,                                         // 沒輪到捕手時，輪到投手的機率
  out:3,                                           // 一場最多被驅逐幾個人
  cat:[.08,.34],inf:.55,                           // 守備輪到捕手的機率（壘上無人、有人），其餘內野占幾成
  bat:{easy:[.96,1.1],mid:[.98,1.05],pro:[1,1]}, // 賽季每個打席都自己打，所以打擊比積分模式難一點：擊球力道、對手守備範圍
  lead:.035,                                       // 領先越多，對手守得越認真；落後時比較鬆
  auto:{out:.66,bb:.09,b1:.16,b2:.05},             // 交給隊友時的結果，剩下是全壘打
  money:{base:50,win:100,tie:30,po:100,hr:20,win2:30,great:10,fine:80,sp:100,wind:50},
  spy:{lazy:60,err:50,out:-25,left:40},   // 位置大風吹當臥底的懷疑度，滿 100 被圍毆：幾乎沒跑、失誤、抓到出局、打完架剩多少
  // 個人榮譽只算例行賽。gold 是金手套每場至少要有幾次守備機會；其他隊的球員：hr 每分是全壘打的機率、br、lose 每場打贏、打輸架的機率、gl 守備平均的範圍、
  // bb、hb 每個打席保送和觸身球、k 出局裡的三振、d2、d3 安打裡的二三壘安打、sb 每隊每場盜壘次數、sbOk 成功率、er 每隊每場失誤
  lg:{gold:.3,ab:.7,abMin:3,abEnd:10,hr:.2,br:.1,lose:.06,ump:.22,umpBad:.07,gl:[60,88],bb:.085,hb:.02,k:.33,d2:.22,d3:.04,sb:.55,sbOk:.72,er:.12}
};
// 電腦球隊共 12 隊，前 6 隊北區、後 6 隊南區。建立球隊時隨機抽一隊讓玩家取代，見 deal()。n 全名、s 記分板用、c 顏色、d 帽子顏色、f 隊徽檔名、l 帽子上的字、r 球員（順序見 POSN）、t 垃圾話
const POOL=[
 {n:'滬尾阿給',s:'阿給',p:'淡水',f:'hobe',c:'#ff8a1e',d:'#8f2f08',l:'給',r:['阿給','魚酥','魚丸湯','鐵蛋','渡船頭','夕陽','漁人','老街','榕堤','紅毛城','河堤','末班車','砲台','觀音山','情人橋','沙崙','石花凍','碼頭','小白宮','烤魷魚','自行車','真理街'],t:['我外皮軟，內心可是滿滿冬粉！','等渡船都比等你安打快！','夕陽很美，你的打擊率很慘','吃完阿給再回去練，好不好？']},
 {n:'桃仔園機長',s:'機長',p:'桃園',f:'taoyuan',c:'#ff6f9d',d:'#8a1f4c',l:'機',r:['機長','副機長','塔台','跑道','行李','登機證','延誤','轉機','花生糖','蜜桃','豆干','活魚','空橋','雷達','航廈','起落架','免稅店','空服員','埤塘','拉拉山','大溪','小炒'],t:['各位旅客，您的安打已取消！','本班球即將起飛，請繫好安全帶','你的揮棒又延誤了！','三振登機門，請往這邊走']},
 {n:'風城貢丸',s:'貢丸',p:'新竹',f:'hsinchu',c:'#12b7a4',d:'#064f52',l:'丸',r:['貢丸','米粉','陣風','風箏','風車','亂流','側風','竹筍','柿餅','燒餅','晶片','西北風','工程師','晶圓','玻璃','東門城','城隍爺','南寮','花生醬','肉圓','潤餅','黑貓包'],t:['這球像貢丸，又Q又彈你打不到','風一吹，你的球就回來了！','站穩喔，別被吹走！','你的氣勢跟米粉一樣細']},
 {n:'台中石粽',s:'石粽',p:'台中',f:'taichung',c:'#8a92a3',d:'#2b2f3c',l:'粽',r:['石粽','粽葉','糯米','香菇','鹹蛋黃','棉繩','太陽餅','麻薏','珍珠','半糖','去冰','大石頭','豐仁冰','大麵羹','檸檬餅','雞腳凍','歌劇院','大肚山','高美','彩虹村','爌肉飯','逢甲'],t:['我這顆是石頭做的，你咬不動！','綁好了沒？要把你包起來蒸了','你的實力只有微糖啦！','南部粽北部粽，都沒有我硬！']},
 {n:'水沙連白鹿',s:'白鹿',p:'南投',f:'shuishalian',c:'#0f8f58',d:'#04402a',l:'鹿',r:['白鹿','水鹿','紅茶','紹興','段木','日月','梅子','茶葉蛋','竹筒飯','雲海','山豬','木屐','合歡山','綿羊','玉山','奇力魚','集集','車埕','意麵','阿薩姆','獼猴','紙教堂'],t:['先喝杯茶，反正你打不到','你的好球帶比日月潭還大！','雲海一來，你什麼都看不到','這球跟鹿一樣快，看到了嗎？']},
 {n:'艋舺角頭',s:'角頭',p:'台北',f:'bangka',c:'#4a4356',d:'#1f1a27',l:'角',r:['角頭','胡椒餅','青草茶','龍山','剝皮寮','魷魚羹','排骨湯','藍白拖','麵線糊','香火','廟口','愛玉','燈籠','刈包','滷肉飯','牛肉麵','算命仙','西門町','紅樓','大稻埕','捷運','麻油雞'],t:['這條街我罩的，安打不准過！','來廟口坐坐，順便幫你收驚','你要上壘，有先跟我報備嗎？','青草茶退火，輸球剛好喝']},
 {n:'諸羅火雞',s:'火雞',p:'嘉義',f:'zhuluo',c:'#ffc21f',d:'#7a2c12',l:'雞',r:['火雞','雞腿','雞肉飯','油蔥','方塊酥','神木','日出','小火車','筍絲','砂鍋','林鐵','咕嚕','阿里山','檜木','射日塔','北門驛','涼麵','豆漿','鮮蚵','布袋港','奮起湖','鐵路便當'],t:['吃飽沒？等一下讓你吞敗！','雞肉飯都比你有料！','咕嚕咕嚕，聽到你緊張了','早上看日出，下午看你出局']},
 {n:'赤崁狂牛',s:'狂牛',p:'台南',f:'chikan',c:'#e3222c',d:'#6a0a16',l:'牛',r:['狂牛','牛肉湯','擔仔麵','碗粿','鱔魚','蝦捲','棺材板','冬瓜茶','劍獅','鹽田','豆花','牛角','虱目魚','蜂炮','肉燥','芒果冰','孔廟','白糖粿','蝦餅','黑琵','金城','鹹粥'],t:['凌晨四點就在燉你了！','拿紅布來？我看你拿的是白旗','這球很甜，台南的甜，你吃不到','你的棒子軟得像碗粿']},
 {n:'打狗船長',s:'船長',p:'高雄',f:'takao',c:'#1c3f94',d:'#0c1c48',l:'船',r:['船長','大副','水手','貨櫃','燈塔','羅盤','港風','木瓜奶','鴨肉','船錨','汽笛','二副','渡輪','潛水艇','起重機','愛河','旗津','壽山','駁二','龍虎塔','黑輪','番茄盤'],t:['上了我的船，就別想下壘！','你的球連港口都出不去','風浪這麼大，會暈船嗎？','全員注意，準備擊沉！']},
 {n:'阿猴鮪魚',s:'鮪魚',p:'屏東',f:'akau',c:'#7b45e0',d:'#30136e',l:'鮪',r:['鮪魚','大尾','蓮霧','櫻花蝦','油魚子','洋蔥','豬腳','落山風','椰子','巧克力','鹹鴨蛋','瓊麻','海龜','白鯨','石斑','燒冷冰','綠豆蒜','鵝鑾鼻','小琉球','大鵬灣','黑珍珠','墾丁'],t:['這球比落山風還猛！','我一尾抵你一整隊！','蓮霧很甜，輸球很酸','今天的現撈就是你！']},
 {n:'後山飛魚',s:'飛魚',p:'花東',f:'houshan',c:'#16b9e6',d:'#0b4f7c',l:'飛',r:['飛魚','曼波','釋迦','縱谷','稻浪','池上米','剝皮辣椒','洛神','海風','金針','山蘇','柴魚','太魯閣','七星潭','熱氣球','獨木舟','三仙台','扁食','小米','綠島','秀姑巒','臭豆腐'],t:['我們連魚都會飛，球當然更快！','太平洋這麼大，找不到你的球','慢慢來，反正你也打不到','太陽先照到我們，你晚一步啦！']},
 {n:'漁翁島海豚',s:'海豚',p:'澎湖',f:'penghu',c:'#2b5cf0',d:'#12267c',l:'豚',r:['海豚','花火','仙人掌','黑糖糕','風茹茶','雙心','玄武岩','小管','海菜','丁香魚','沖天炮','石滬','綠蠵龜','燕鷗','海膽','天人菊','跨海橋','吉貝','七美','鹹餅','龍蝦','奎壁山'],t:['啾啾啾，這是在笑你啦！','仙人掌會刺人，我的球也會','煙火是幫我們放的，謝謝','這裡風大，你的飛球回不了家']}];
for(const t of POOL)t.t.push(...TALK.TEAM[t.f].t);for(const t of POOL)t.r=t.r.map(NAMES.full);/* 其他台詞在 lines.js */
/* 每隊 22 人：投手 6 個，其他 8 個位置各 2 個。打線 9 棒是 8 個先發加一個指定打擊，指定打擊一開始是一壘的替補。
   POSN 是名單第幾個人守哪裡；玩家的隊 9、10 是野手，11 到 16 是投手 */
const F8=['C','1B','2B','SS','3B','LF','CF','RF'],PZ={P:'投手',C:'捕手','1B':'一壘','2B':'二壘',SS:'游擊','3B':'三壘',LF:'左外野',CF:'中外野',RF:'右外野'},/* 板球日多出來的四個守備位置 */PZ2={...PZ,...Object.fromEntries(Object.entries(X.PX||{}).map(([k,q])=>[k,q.n]))},
  POSN=[[...F8,'1B','C','2B','P','P','P','P','P','P',...F8.slice(3)],[...F8,'1B','P','P','P','P','P','P','C',...F8.slice(2)]],
  roster=i=>i?TEAMS[i].r:DL.US,posOf=(i,n)=>POSN[i?1:0][roster(i).indexOf(n)],pens=i=>roster(i).filter((_,k)=>POSN[i?1:0][k]==='P'),
  // 6 個投手輪流：第 k 場的先發、第 3 局起的後援，再來是備用的
  staff=(i,k)=>{const p=pens(i);return[0,3,1,2,4,5].map(x=>p[(k+x)%6])};
// 這個賽季的座位：0 是你，1 到 5 和你同區，6 到 11 是另一區，1 是第一季的宿敵。RIV 是兩區第一季宿敵的人選，被你取代就換下一個
const TEAMS=[null],RIV=[['hobe','bangka'],['takao','chikan']];
/* 宿敵每季換，Z.rv 是他的座位，沒有就是 1。Z.rvw 是去年的恩怨：k 哪一種、w 那個系列賽 [我們, 對手] 的勝場 */
const rv=()=>GU?-1:Z?.rv||1,DIV=['北區','南區'],COLS=['#1d62d8','#d92f2f','#f07c1a','#1f9d55','#7a3fd1','#e8559a','#119c9c','#2b2f38','#5aaeea','#8f1d2c','#e0a800','#7fb52e','#1d2f6f','#b04fc0','#8a5a34','#7d8794'],TNAMES=['藍莓隊','野球魂','鐵支路','海線魂','夜市隊','甜不辣','鹽酥雞','芋圓隊','平交道','檳榔樹','大榕樹','紅豆餅','三合院','雞蛋糕'];
/* 獎勵只換外觀和垃圾話，不影響能力。商店全部用獎金買，price 是價錢。win 是拿到那座獎盃才有，不賣 */
const ITEMS={
 batBlack:{s:'bat',n:'黑檀木球棒',price:300,c:['#3a3032','#1d1719']},night:{s:'park',n:'夜間球場',price:900},glPink:{s:'glove',n:'粉紅手套',price:500,c:['#f58ab8','#c9578a']},hrConf:{s:'hr',n:'全壘打彩帶',price:400,e:['🎉','🎊','✨','🎈']},batGold:{s:'bat',n:'金色球棒',win:'brawl',c:['#ffcf3a','#c98f12']},glGold:{s:'glove',n:'黃金手套',win:'gold',c:['#ffd24a','#c6921a']},
 batRed:{s:'bat',n:'火焰紅球棒',price:500,c:['#e2402c','#8f1f14']},batIce:{s:'bat',n:'冰藍球棒',price:600,c:['#9fdcf7','#4d9fc7']},glBlack:{s:'glove',n:'黑色手套',price:500,c:['#454a55','#24272e']},glRed:{s:'glove',n:'紅色手套',price:600,c:['#d8402f','#8e2218']},
 // 生涯商店也有賣的造型
 batPop:{s:'bat',m:'pop',n:'冰棒棍球棒',price:600,c:['#ff6f8a','#f3d9a6']},batHot:{s:'bat',m:'hot',n:'熱狗球棒',price:600,c:['#c4472b','#e3a452']},batRod:{s:'bat',m:'rod',n:'金箍棒',price:1200,c:['#d8301f','#ffcf3a']},glOven:{s:'glove',m:'oven',n:'隔熱手套',price:600,c:['#e8453a','#fffdf2']},glPan:{s:'glove',m:'pan',n:'平底鍋手套',price:800,c:['#4b5561','#c4472b']},glCat:{s:'glove',m:'cat',n:'招財貓手套',price:1000,c:['#fffaf0','#ff8fb3']},
 // lit 會發亮；z 是球棒從握把到棒頭的花紋；b 是球看起來的大小。都不影響能力
 batPink:{s:'bat',n:'櫻花粉球棒',price:500,c:['#ffa9c9','#d9638f']},batBam:{s:'bat',m:'bam',n:'翠竹球棒',price:500,c:['#8fc75a','#4f8a2c'],z:['#8fc75a','#8fc75a','#8fc75a','#4f8a2c']},batCane:{s:'bat',m:'cane',n:'甘蔗球棒',price:600,c:['#6d3553','#43203a'],z:['#6d3553','#6d3553','#6d3553','#c9b77a']},batSaus:{s:'bat',m:'saus',n:'烤香腸球棒',price:600,c:['#c2452b','#7d2515'],z:['#c2452b','#c2452b','#8f2a18']},batZeb:{s:'bat',n:'斑馬球棒',price:700,c:['#f7f7f2','#22262e'],z:['#f7f7f2','#22262e']},batCone:{s:'bat',m:'cone',n:'三角錐球棒',price:700,c:['#ff7a1f','#c44f08'],z:['#ff7a1f','#ff7a1f','#ffffff']},batCandy:{s:'bat',m:'candy',n:'糖葫蘆球棒',price:800,c:['#e0202f','#e9c98f'],z:['#e0202f','#e0202f','#e0202f','#ffd9a0']},batRain:{s:'bat',n:'彩虹球棒',price:1000,c:['#ff5a5a','#7a4fd6'],z:['#7a4fd6','#3a7bf0','#2fbf71','#ffd93a','#ff9330','#f0433f'],one:1},batNeon:{s:'bat',n:'螢光球棒',price:1200,c:['#8dff5a','#4fd62f'],lit:1},
 glSky:{s:'glove',n:'天空藍手套',price:500,c:['#6fc3f2','#3a86bd']},glMint:{s:'glove',n:'薄荷綠手套',price:500,c:['#7fdcb4','#3f9f7a']},glPur:{s:'glove',n:'葡萄紫手套',price:600,c:['#9a63dd','#5f3399']},glWhite:{s:'glove',n:'雪白手套',price:600,c:['#f7f7f4','#c5ccd4']},glMelon:{s:'glove',m:'melon',n:'西瓜手套',price:700,c:['#3f9d46','#ec4a4f']},glEgg:{s:'glove',m:'egg',n:'荷包蛋手套',price:700,c:['#fffaf0','#ffb81f']},glPine:{s:'glove',m:'pine',n:'鳳梨手套',price:700,c:['#ffc72e','#5f9a35']},glTaro:{s:'glove',n:'芋頭牛奶手套',price:700,c:['#c6a8e6','#fff3e2']},glNeon:{s:'glove',n:'螢光手套',price:1200,c:['#fff23a','#ffb300'],lit:1},
 baLob:{s:'ball',n:'慢壘球',price:500,c:['#e4f03c','#d8352f'],b:1.25},baCrk:{s:'ball',m:'crk',n:'板球',price:500,c:['#b3202a','#fff3e2']},baDodge:{s:'ball',m:'dodge',n:'躲避球',price:700,c:['#ff7a2f','#b8420c'],b:1.45},baDbl:{s:'ball',n:'加倍金球',price:900,c:['#ffd23e','#c98f12']},baBig:{s:'ball',n:'大球',price:1000,c:['#ffffff','#ff5a45'],b:1.8},baNeon:{s:'ball',n:'螢光球',price:1200,c:['#f4ff5a','#ff4fd0'],b:1.2,lit:1},
 htPail:{s:'hat',n:'全隊戴水桶',price:800,e:['🪣']},htBall:{s:'hat',n:'全隊戴大球頭套',price:1000,e:['⚾']},fnStick:{s:'fan',n:'觀眾揮螢光棒',price:900,e:['🎇']},
 hrFruit:{s:'hr',n:'全壘打水果雨',price:500,e:['🍉','🍌','🍍','🍓','🍊']},hrVeg:{s:'hr',n:'全壘打買菜雨',price:500,e:['🥬','🥕','🌽','🍆','🥦']},hrLove:{s:'hr',n:'全壘打愛心雨',price:600,e:['💖','💘','💕','😘']},hrSea:{s:'hr',n:'全壘打海鮮雨',price:600,e:['🦐','🦑','🐟','🦀','🐙']},hrZoo:{s:'hr',n:'全壘打動物雨',price:700,e:['🐶','🐱','🐷','🐔','🦆']},hrGhost:{s:'hr',n:'全壘打見鬼雨',price:700,e:['👻','🎃','💀','🦇']},hrShoe:{s:'hr',n:'全壘打拖鞋雨',price:800,e:['🩴','👟','🧦','👡']},hrRoll:{s:'hr',n:'全壘打衛生紙雨',price:800,e:['🧻']},hrUfo:{s:'hr',n:'全壘打外星人雨',price:900,e:['👽','🛸','🚀','⭐']},hrPoo:{s:'hr',n:'全壘打大便雨',price:1000,e:['💩','💩','🪰']},
 uni:{s:'uni',n:'淡彩球衣（跟球隊顏色）',price:500},uniSky:{s:'uni',n:'天空藍球衣',price:600,c:['#8fd0f5']},uniPink:{s:'uni',n:'櫻花粉球衣',price:600,c:['#f7a8c8']},uniMint:{s:'uni',n:'薄荷綠球衣',price:600,c:['#8fe0b8']},uniYel:{s:'uni',n:'檸檬黃球衣',price:600,c:['#ffe05c']},uniOr:{s:'uni',n:'橘子球衣',price:700,c:['#ff9a3c']},uniRed:{s:'uni',n:'辣椒紅球衣',price:700,c:['#d8352f']},uniGr:{s:'uni',n:'草地綠球衣',price:700,c:['#2f9e58']},uniBlue:{s:'uni',n:'深海藍球衣',price:700,c:['#274a9e']},uniPur:{s:'uni',n:'葡萄紫球衣',price:700,c:['#8350cf']},uniBlk:{s:'uni',n:'暗夜黑球衣',price:900,c:['#3a3f4c']},
 dusk:{s:'park',n:'夕陽球場',price:900},hrFood:{s:'hr',n:'全壘打小吃雨',price:700,e:['🧋','🍗','🍡','🍢','🥟']},hrCash:{s:'hr',n:'全壘打鈔票雨',price:1200,e:['💵','💰','🪙']},
 // 老闆的任務三個都完成才有，不賣。y 是哪一種主題的獎品（year.js 的 TH）
 htMask:{s:'hat',y:'ump',n:'裁判面罩（全隊）',e:['😷'],c:['#39424d','#9fb0bd']},batFwk:{s:'bat',y:'hr',m:'fwk',n:'煙火球棒',c:['#27408f','#ffcf3a']},glIce:{s:'glove',y:'pit',m:'ice',n:'冰塊手套',c:['#c9efff','#7cc8ee']},uniWet:{s:'uni',y:'rain',n:'雨衣球衣',c:['#ffd21f']},htChili:{s:'hat',y:'mad',n:'辣椒帽（全隊）',e:['🌶️']},baRain:{s:'ball',y:'odd',m:'rain',n:'彩虹比賽用球',c:['#ff5a5a','#4a7bf0']},
 // 嗆聲風格，台詞在 lines.js 的 STYLE，代號要一樣
 tkNight:{s:'talk',n:'夜市垃圾話',price:600,e:['🍢']},tkCold:{s:'talk',n:'冷笑話',price:600,e:['🧊']},tkSoap:{s:'talk',n:'八點檔',price:600,e:['📺']},tkWuxia:{s:'talk',n:'武俠',price:600,e:['⚔️']},tkElder:{s:'talk',n:'長輩早安圖',price:600,e:['🌸']},tkArt:{s:'talk',n:'文青',price:600,e:['📖']},tkLive:{s:'talk',n:'直播主',price:600,e:['🤳']}};
const SLOT={bat:'球棒',glove:'手套',ball:'比賽用球',hat:'頭上戴的',fan:'看台',uni:'球衣',park:'球場',hr:'全壘打慶祝',talk:'嗆聲台詞'};
// 試聽：每種情況各唸一句，按「再聽」換下一組
const HEAR=[['say','挑釁'],['hr','全壘打'],['hit','安打'],['k','被三振'],['rep','守備']];let hear={},shS='bat';
const hearH=k=>{const L=TALK.STYLE[k],n=hear.k===k?hear.n:0;return`<div class="hear"><button data-hear="${k}">${n?'再聽幾句':'試聽'}</button>${n?HEAR.map(([g,t])=>{const l=L[g][(n-1)%L[g].length];return`<p><small>${t}</small>「${typeof l==='string'?l:l[0]}」</p>`}).join(''):''}</div>`};
const TRO={champ:['冠軍獎盃','拿下總冠軍'],run:['亞軍獎盃','打進總決賽'],div:['分區冠軍','例行賽分區第一'],mvp:['年度 MVP','例行賽綜合表現全聯盟第一'],fmvp:['總決賽 MVP','總冠軍隊在總決賽表現最好的球員'],avg:['打擊王','打擊率全聯盟第一，打數要夠'],hr:['全壘打王','全壘打全聯盟第一'],hit:['安打王','安打全聯盟第一'],rbi:['打點王','打點全聯盟第一'],pit:['最好運投手','失誤這麼多，丟分還是全聯盟最少'],win:['勝投王','勝投全聯盟第一'],so:['三振王','投手三振全聯盟第一'],sv:['救援王','救援成功全聯盟第一'],gold:['金手套獎','守備平均全聯盟第一，獎品是黃金手套'],asg:['明星賽冠軍','帶隊贏下明星對抗賽'],brk:['打架冠軍','在明星賽的大亂鬥打贏裁判'],brawl:['打架王','打架積分全聯盟第一，獎品是金色球棒'],ump:['裁判收集者','揍裁判揍到改判，全聯盟最多'],sb:['盜壘王','盜壘成功全聯盟第一']};

/* ==================== 存檔和小工具 ==================== */
let Z=store.get('season',null),on=false,keep=null,view='hub',tab='play',R=null,busy=0;
// 舊存檔的球員名字沒有姓，補上去。隊名可能和球員同字，不要動
if(Z&&!Z.sur){const L=new Set([...DL.US,...POOL.flatMap(t=>t.r)]);Z=NAMES.swap(Z,n=>{const f=NAMES.known(n);return L.has(f)?f:undefined},['team','lg','hist.n','mv.t','fm.t','own','eq']);Z.sur=1;store.set('season',Z)}
if(Z?.umh)Z.umh=UMPD.fix(Z.umh);// 裁判的名字前面補上「裁判」
// 獎盃附的獎品；舊存檔的冠軍戒指已取消
function prize(){for(const k in ITEMS)if(ITEMS[k].win&&!Z.own.includes(k)&&Z.tro.some(t=>t.k===ITEMS[k].win))Z.own.push(k)}
if(Z?.tro){Z.tro=Z.tro.filter(t=>TRO[t.k]);if(Z.end)Z.end.got=Z.end.got.filter(k=>TRO[k]);prize();
  // 黃金手套以前可以買，現在要拿到金手套獎才有；買過的退錢
  if(Z.own.includes('glGold')&&!Z.tro.some(t=>t.k==='gold')){Z.own=Z.own.filter(k=>k!=='glGold');Z.money+=2000;if(Z.eq.glove==='glGold')Z.eq.glove='';store.set('season',Z)}}
// 抽一隊給玩家取代，玩家接下它的分區。Z.lg：o 被取代的隊、d 你在哪一區、t 1 到 11 的座位、y 從第幾季開始
function deal(){const k=Math.random()*POOL.length|0,d=k<6?0:1,A=POOL.map(t=>t.f),o=A[k],G=[A.slice(0,6),A.slice(6)],own=G[d].filter(f=>f!==o),v=RIV[d].find(f=>f!==o);Z.lg={o,d,y:(Z.y||0)+1,t:[v,...own.filter(f=>f!==v),...G[1-d]]}}
// 加入艋舺角頭以前就在打的賽季照原本的 11 隊打完
function seat(){const L=Z?.lg?.t||POOL.map(t=>t.f).filter(f=>f!=='bangka');L.forEach((f,i)=>{const t=POOL.find(t=>t.f===f);TEAMS[i+1]={...t,r:[...t.r]}});usN=YR?YR.squads([...US0]):[...US0]}/* 座位上的名單是複製的，換球員不會動到原本的 POOL */
let YR=null,usN=[];const US0=[...DL.US];seat();const divN=d=>DIV[Z?.lg?.d?1-d:d];
/* 特殊日練習：RZ 收著真正的賽季，練習時的 Z 只是複製出來的，不存檔、不算戰績和紀錄。prK 是正在練哪一種 */
/* SG 不是空的時候正在打明星賽的活動，名單和隊名都暫時換掉，見 starOn()。SG.keep 是對抗賽，打到一半要存起來 */
let RZ=null,prK=0,SG=null;const save=()=>{if(SG){if(SG.keep){RZ.star.G=Z.G;store.set('season',RZ)}}else if(!RZ)store.set('season',Z)},team=i=>i?TEAMS[i]:{...Z.team,s:Z.team.n.slice(0,4),t:[]},US=DL.US;
/* 每季主題、任務、換球員、小事件（year.js） */
YR=window.makeYear(X,{DL,CFG,TEAMS,POOL,US,PZ,ITEMS,posOf,save,reseat,get Z(){return Z},rl:g=>rl(g),rel:(g,o)=>rel(g,o),rv:()=>rv(),oppOf:g=>oppOf(g),capI:(i,z)=>capI(i,z),big:(i,z)=>big(i,z),itemI:k=>itemI(k),place:()=>rank(0).indexOf(0)+1,practice:()=>!!(RZ||SG||GU),ACE:NAMES.full('芋頭')});seat();
// 各隊隊徽在 teams/ 裡，換圖只要換檔案；圖還沒載入或沒有檔案時先畫帽子
const LG={};for(const t of POOL){const m=new Image();m.onload=()=>{LG[t.f]=1};m.src='teams/'+t.f+'.png'}
const capI=(i,z=30)=>{const t=team(i);if(!i&&BD.own)return`<img class="cap" src="${BD.own.s}" alt="" style="width:${z*1.15|0}px;height:${z*1.15|0}px;object-fit:contain">`;if(LG[t.f])return`<img class="cap" src="teams/${t.f}.png" alt="" style="width:${z*1.15|0}px;height:${z*1.15|0}px;object-fit:contain">`;return`<svg class="cap" width="${z}" height="${z*.78}" viewBox="0 0 46 36" aria-hidden="true"><path d="M5 25Q4 4 22 4T39 23Q46 26 44 31Q30 24 5 25Z" fill="${t.c}" stroke="#17324a" stroke-width="3" stroke-linejoin="round"/><text x="21.500" y="20" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">${t.l}</text></svg>`};
const big=(i,z)=>!i&&BD.own?`<img class="cap" src="${BD.own.n}" alt="${Z.team.n}" style="width:100%;max-width:${z}px">`:LG[TEAMS[i]?.f]?`<img class="cap" src="teams/${TEAMS[i].f}-name.png" alt="${TEAMS[i].n}" style="width:100%;max-width:${z}px">`:capI(i,58)+'<br>'+team(i).n;// 對戰畫面用的大隊徽，圖上已經有隊名
/* ==================== 自己畫隊徽 ====================
   96 格的像素畫，和其他隊的隊徽同一種風格。只存畫的內容（localStorage 的 logo），外框和隊名在顯示時才加上去，所以改隊名不用重畫 */
const BD=(()=>{const N=96,INK=0xff4a3217,hex=h=>{const v=parseInt(h.slice(1),16);return(0xff000000|(v&255)<<16|v&0xff00|v>>16)>>>0};
  const PAL=['#17324a','#ffffff','#d92f2f','#ff8a1e','#ffc93a','#7ac943','#1f9d55','#58b9ec','#1d62d8','#7a3fd1','#f58ab8','#8a4f2a','#f3c79b','#8f9aa5'],SZ=[2,5,10];
  let px=new Uint32Array(N*N),undo=[],tool='pen',sz=1,col=PAL[0],tm={n:'',c:PAL[8]};
  const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},put=(a,w,h)=>{const c=mk(w,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(a.buffer),w,h),0,0);return c};
  // 在有畫的地方外面加一圈 r 格的框
  const ring=(a,w,h,r,k)=>{const o=a.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(a[y*w+x])continue;let f=0;for(let j=-r;j<=r&&!f;j++)for(let i=-r;i<=r;i++){const X=x+i,Y=y+j;if(i*i+j*j<=r*r+1&&X>=0&&Y>=0&&X<w&&Y<h&&a[Y*w+X]){f=1;break}}if(f)o[y*w+x]=k}return o};
  const M=N+8,full=()=>{const a=new Uint32Array(M*M);for(let y=0;y<N;y++)a.set(px.subarray(y*N,y*N+N),(y+4)*M+4);return ring(a,M,M,2,INK)};
  const crop=(a,w,h)=>{let x0=w,y0=h,x1=-1,y1=-1;for(let i=0;i<a.length;i++)if(a[i]){const x=i%w,y=i/w|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}if(x1<0)return null;const c=mk(x1-x0+1,y1-y0+1);c.getContext('2d').drawImage(put(a,w,h),-x0,-y0);return c};
  // 隊名：白字、深色框、球隊顏色的外框，下面一道斜線
  function word(t){const w=60+t.n.length*32,h=66,c=mk(w,h),g=c.getContext('2d',{willReadFrequently:true});g.font='900 31px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';g.textAlign='center';g.textBaseline='middle';g.setTransform(1,-.05,-.1,1,2.5,w*.025);g.fillText(t.n,w/2,27);const d=g.getImageData(0,0,w,h).data,tc=hex(t.c),lt=hex('#'+new T.Color(t.c).lerp(new T.Color('#ffffff'),.72).getHexString());let a=new Uint32Array(w*h),x0=w,x1=0;for(let i=0;i<a.length;i++)if(d[i*4+3]>118){const x=i%w,y=i/w|0;a[i]=y+x*.05<w*.025+28?0xffffffff:lt;x0=Math.min(x0,x);x1=Math.max(x1,x)}
    a=ring(a,w,h,2,INK);a=ring(a,w,h,2,tc);const L=x1-x0||1;for(let x=x0-4;x<=x1+8;x++){const u=(x-x0+4)/(L+12),y=52-u*L*.05,k=1+u*5;for(let j=0;j<k;j++){const q=Math.round(y+j)*w+x;if(x>=0&&x<w&&!a[q])a[q]=tc}}return crop(ring(a,w,h,2,INK),w,h)}
  const url=(c,w,h,f)=>{const z=4,o=mk(w*z,h*z),g=o.getContext('2d');g.imageSmoothingEnabled=false;g.scale(z,z);f(g);return o.toDataURL()};
  const B={own:null,ok:0,wait:[],
    // 隊徽圖準備好了（或根本沒有畫）才叫 f
    ready(f){B.ok?f():B.wait.push(f)},done(){B.ok=1;for(const f of B.wait.splice(0))f()},
    make(t){tm=t;const e=B.px0&&crop(B.px0,M,M);if(!e){B.own=null;return}const w=word(t),m=Math.max(e.width,e.height),W=Math.max(e.width,w.width),H=e.height+w.height-5;
      B.own={s:url(e,m,m,g=>g.drawImage(e,(m-e.width)>>1,(m-e.height)>>1)),n:url(e,W,H,g=>{g.drawImage(e,(W-e.width)>>1,0);g.drawImage(w,(W-w.width)>>1,e.height-5)})}},
    load(blank){undo=[];tool='pen';px=!blank&&B.raw?B.raw.slice():new Uint32Array(N*N)},
    keep(){const any=px.some(v=>v);B.raw=any?px.slice():null;B.px0=any?full():null;store.set('logo',any?put(px.slice(),N,N).toDataURL():null)},
    // 讀存檔裡的圖，讀好了叫 f
    boot(t,f){const u=store.get('logo',null);if(!u)return B.done();const m=new Image();m.onload=()=>{const c=mk(N,N),g=c.getContext('2d');g.drawImage(m,0,0);px=new Uint32Array(g.getImageData(0,0,N,N).data.buffer.slice(0));B.raw=px.slice();B.px0=full();B.make(t);f();document.fonts?.load('900 31px "Noto Sans TC"',t.n).then(()=>{B.make(t);f()}).catch(()=>{}).then(B.done)};m.onerror=B.done;m.src=u},
    ui(el,t,first,redo){tm=t;el.innerHTML=`<div class="box dz"><h2>畫隊徽</h2><div class="dc"><canvas id="bdC" width="${M}" height="${M}" aria-label="畫板"></canvas><img id="bdN" alt=""></div><div class="dt"><div class="sw pl">${[...new Set([PAL[0],PAL[1],t.c,...PAL.slice(2)])].slice(0,14).map(c=>`<button data-pc="${c}" style="background:${c}" aria-label="顏色 ${c}"></button>`).join('')}</div>
      <div class="tl">${SZ.map((z,i)=>`<button data-pz="${i}" aria-label="${['細','中','粗'][i]}筆"><i style="width:${8+i*7}px;height:${8+i*7}px"></i></button>`).join('')}<button data-pt="fill">填滿</button><button data-pt="era">橡皮擦</button><button data-pu>復原</button><button data-px>清空</button></div>
      <div class="tl"><span>底圖</span>${[['c','圓形'],['s','盾牌'],['b','棒球'],['h','本壘板']].map(([k,n])=>`<button data-pb="${k}">${n}</button>`).join('')}</div>
      <button class="big" data-ok>${redo?'用新球隊重新開始':first?'開始第一季':'儲存'}</button>${redo?'<p>現在這一季的進度會換掉，獎金、道具和獎盃會留著。</p>':''}${first?'<p>沒畫也可以先開始，之後到「球隊」分頁再補畫。</p>':''}</div></div><button class="link" data-${first?'back':'hub'}>${first?'上一步':'取消'}</button>`;
      const nm=()=>{const w=word(t),i=$('bdN');if(i)i.src=url(w,w.width,w.height,g=>g.drawImage(w,0,0))};nm();document.fonts?.load('900 31px "Noto Sans TC"',t.n).then(nm).catch(()=>{});
      const c=$('bdC');let id=null,lx,ly;for(const n of['touchstart','touchmove'])c.addEventListener(n,e=>e.preventDefault(),{passive:false});// 手機畫畫時不要捲動或放大
      const at=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)/b.width*M-4,(e.clientY-b.top)/b.height*M-4]};
      c.onpointerdown=e=>{e.preventDefault();if(id!==null||e.button)return;const[x,y]=at(e);snap();if(tool==='fill'){flood(x|0,y|0);return draw()}id=e.pointerId;try{c.setPointerCapture(id)}catch{}lx=x;ly=y;dot(x,y);draw()};
      c.onpointermove=e=>{if(e.pointerId!==id)return;for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const[x,y]=at(q),n=Math.ceil(Math.hypot(x-lx,y-ly))||1;for(let i=1;i<=n;i++)dot(lx+(x-lx)*i/n,ly+(y-ly)*i/n);lx=x;ly=y}draw()};
      c.onpointerup=c.onpointercancel=e=>{if(e.pointerId===id)id=null};draw();sel()},
    click(d){if(d.pc){col=d.pc;if(tool==='era')tool='pen'}else if(d.pz){sz=+d.pz;if(tool==='fill')tool='pen'}else if(d.pt)tool=tool===d.pt?'pen':d.pt;else if('pu'in d){if(undo.length)px=undo.pop()}else if('px'in d){snap();px=new Uint32Array(N*N)}else if(d.pb){snap();base(d.pb)}else return false;draw();sel();return true},
    get px(){return px}};
  const snap=()=>{undo.push(px.slice());if(undo.length>40)undo.shift()};
  const dot=(x,y)=>{const r=SZ[sz]/2,k=tool==='era'?0:hex(col);for(let j=Math.floor(y-r);j<=y+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++)if(i>=0&&j>=0&&i<N&&j<N&&(i+.5-x)**2+(j+.5-y)**2<=r*r+.3)px[j*N+i]=k};
  function flood(x,y){if(x<0||y<0||x>=N||y>=N)return;const f=px[y*N+x],k=hex(col),q=[y*N+x];if(f===k)return;while(q.length){const i=q.pop();if(px[i]!==f)continue;px[i]=k;const X=i%N;if(X)q.push(i-1);if(X<N-1)q.push(i+1);if(i>=N)q.push(i-N);if(i<N*N-N)q.push(i+N)}}
  // 底圖用球隊顏色，畫的人不用從空白開始
  function base(k){const tc=hex(tm.c),W=0xffffffff,R=hex('#d92f2f');px=new Uint32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*2-1,y=(j+.5)/N*2-1,d=Math.hypot(x,y);let v=0;
    if(k==='c')v=d<.76?W:d<.95?tc:0;else if(k==='b'){v=d<.95?W:0;if(v&&(Math.abs(Math.hypot(x-1.25,y)-.85)<.035||Math.abs(Math.hypot(x+1.25,y)-.85)<.035))v=R}
    else if(k==='h'){const e=(m)=>Math.abs(x)<.92-m&&y>-.85+m&&y<.92-m*1.4-Math.max(0,Math.abs(x)-.0)*.85;v=e(.14)?W:e(0)?tc:0}
    else{const e=m=>{const w=.86-m;return y>-.9+m&&Math.abs(x)<(y<.05?w:w*Math.sqrt(Math.max(0,1-((y-.05)/(.9-m))**2)))};v=e(.15)?W:e(0)?tc:0}px[j*N+i]=v}}
  const draw=()=>{const c=$('bdC');if(c){const g=c.getContext('2d');g.clearRect(0,0,M,M);g.drawImage(put(full(),M,M),0,0)}};
  const sel=()=>{for(const b of document.querySelectorAll('#sea .dt button')){const d=b.dataset;if(d.pc)b.setAttribute('aria-pressed',tool!=='era'&&d.pc===col);if(d.pz)b.setAttribute('aria-pressed',tool!=='fill'&&+d.pz===sz);if(d.pt)b.setAttribute('aria-pressed',tool===d.pt);if('pu'in d)b.disabled=!undo.length}};
  return B})();
if(Z?.team)BD.boot(Z.team,()=>{if(on&&view!=='new'&&view!=='draw'&&!el.hidden){const y=el.scrollTop;render();el.scrollTop=y}});else BD.done();
const shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const clean=s=>s.replace(/[<>&"'`\\]/g,'').trim().slice(0,6);

/* ==================== 賽程和戰績 ==================== */
function schedule(str){const rr=o=>Array.from({length:5},(_,r)=>{const a=[0,...[1,2,3,4,5].map((_,i)=>1+(i+r)%5)];return[[a[0],a[5]],[a[1],a[4]],[a[2],a[3]]].map(p=>p.map(x=>x+o))});
  const N=rr(0),S=rr(6),intra=[];for(let k=0;k<4;k++){const q=shuf([0,1,2,3,4]);for(let r=0;r<5;r++)intra.push([...N[r],...S[q[r]]])}
  const R=rv(),best=L=>L.sort((a,b)=>str[b]-str[a])[0],top=(R>5?R:best([6,7,8,9,10,11]))-6,foe1=R>5?best([1,2,3,4,5]):R,inter=Array.from({length:10},(_,k)=>[0,1,2,3,4,5].map(i=>[i,6+(i+top+k)%6]));
  const vs=(r,t)=>r.some(p=>p[0]===0&&p[1]===t||p[1]===0&&p[0]===t),riv=intra.filter(r=>vs(r,foe1)),big=inter.filter(r=>vs(r,6+top)),rest=shuf([...intra.filter(r=>!vs(r,foe1)),...inter.filter(r=>!vs(r,6+top))]),out=[];
  // 每 5 場一關：宿敵在第 5、10、20、30 場，另一區最強的隊在第 15、25 場。宿敵在另一區時兩種對調
  for(let g=1;g<=CFG.games;g++)out.push(g===15||g===25?big.pop():g%5===0?riv.pop():rest.pop());return out}
/* 個人榮譽：Z.pl[隊][球員] = [安打, 全壘打, 打點, 打架積分, 守備次數, 守備總分, 投球局數, 失分, 打數, 有記打數的安打, 裁判積分]。
   後三項是後來才加的，舊存檔沒有。打擊率一律用「有記打數的安打 ÷ 打數」，不要拿第一項的安打來除，不然會超過 1 */
const AW={mvp:['年度 MVP','分'],avg:['打擊王',''],hr:['全壘打王','支',1],hit:['安打王','支',0],rbi:['打點王','分',2],pit:['最好運投手',''],win:['勝投王','場'],so:['三振王','次'],sv:['救援王','場'],gold:['金手套','分',4],brawl:['打架王','分',3],ump:['裁判收集者','分',10],sb:['盜壘王','次'],...Object.fromEntries(SX.KING.map(([k,n,u])=>[k,[n,u]]))};
// MVP 積分：安打 1、全壘打再加 3、打點 2、打架積分照算，守備平均每 10 分加 1（守備次數要夠）
const tie=a=>a[1]*1000+a[2];// MVP 同分先比全壘打，再比打點
const mvpV=(a,need,s)=>a[0]+a[1]*3+a[2]*2+a[3]+(a[4]>=need?Math.round(a[5]/a[4]/10):0)+(s?Math.round(SX.pitV((s.o||0)/3,s.pr,s.pk,s.w,s.sv)):0);// s 是 Z.sx 的那一行，投球也算
// 打架王以前算打贏幾場，換成一場 3 分
if(Z&&!Z.bp){for(const o of[...(Z.pl||[]),Z.G?.pl||{}])for(const n in o)o[n][3]*=3;Z.bp=1;Z.pit=Z.g||0}
// 打擊王的最低打數，從開始記打數的那一場（Z.ab）算起：每場 0.7 個，至少 3 個；例行賽打完至少要 10 個
if(Z&&Z.ab===undefined)Z.ab=Z.g||0;
const abNeed=()=>Math.max(Z.g>=CFG.games?CFG.lg.abEnd:CFG.lg.abMin,Math.ceil((Z.g-(Z.ab||0))*CFG.lg.ab));
// 投手：電腦隊先發投前三分之二，後援投完；我們隊照實際換人算。防禦率算平均每 3 局（一場）失幾分
const ACE=NAMES.full('芋頭'),hurl=(o,i,R,inn,me=ACE,k=Z.g)=>{if(!i)return plus(o,me,[0,0,0,0,0,0,inn,R]),0;const[a,b]=staff(i,k),q=.52+gift(i,a,'e')*.28;let x=0;for(let k=0;k<R;k++)if(Math.random()<q)x++;plus(o,a,[0,0,0,0,0,0,inn*2/3,x]);plus(o,b,[0,0,0,0,0,0,inn/3,R-x]);return[[a,x],[b,R-x]]};
const val=(k,v)=>k==='pit'?'防禦率 '+v:k==='avg'?'打擊率 '+v:v+' '+AW[k][1];
const sinceT=()=>Z?.sg?`從第 ${Z.sg+1} 場開始算。`:'',SXK={sb:'sb',win:'w',so:'pk',sv:'sv',...Object.fromEntries(SX.FK.map(k=>[k,k]))},sinceF=()=>Z?.fq?`從第 ${Z.fq+1} 場開始算。`:'';
const HOW={get avg(){return`打擊率最高的球員，現在要滿 ${abNeed()} 個打數才列入。`},mvp:'安打 1 分、全壘打再加 3 分、打點 2 分，加上打架積分和守備平均的十分之一。投手看投得好不好：三振 1 分、勝投 3 分、救援 2 分，投得多、丟分少再加分。',get pit(){return'防禦率是平均每 3 局丟幾分，越低越好。隊友失誤丟的分也算。'+sinceT()},get win(){return'拿到勝投的場數。'+sinceT()},get so(){return'投手三振打者的次數。'+sinceT()},get sv(){return'領先 3 分以內上場，守住勝利投完比賽，就是一次救援成功。'+sinceT()},gold:'守備平均最高的球員，守備次數要夠。',brawl:'打贏 3 分，剩一半以上血量再加 1 分，打輸扣 1 分。',ump:'揍裁判揍到改判加 1 分，裁判沒看錯還亂揍扣 1 分。',get sb(){return'盜壘成功的次數，記在跑的人身上。'+sinceT()}};for(const[k,,,,d]of SX.KING)Object.defineProperty(HOW,k,{get:()=>d+sinceF(),enumerable:true});
const plus=(o,n,v)=>{const a=o[n]||=[0,0,0,0,0,0,0,0];v.forEach((x,i)=>a[i]=(a[i]||0)+x)};
// 每個球員每季固定的能力，0 到 1
const gift=(i,n,k)=>{let h=2166136261;for(const c of Z.y+'/'+i+NAMES.base(n)+k)h=Math.imul(h^c.codePointAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
const lot=(a,f)=>{const W=a.map(f);let q=Math.random()*W.reduce((x,y)=>x+y,0);return a[W.findIndex(x=>(q-=x)<0)]||a[0]};
// 今天是第幾場，決定輪到哪個投手；季後賽接著往下排
function turnNo(){if(!Z.po)return Z.g;const s=Z.po.ser.find(s=>s.a===0||s.b===0)||Z.po.ser[0];return Z.g+(Z.po.r?5:0)+s.w[0]+s.w[1]}
// 電腦球隊打完一場：把得分 R 分給球員，hrs 是這場已經知道的全壘打
// ra 是失分，inn 是局數
function credit(i,R,ra,hrs=[],to=Z.pl,inn=CFG.innings,no=turnNo(),real=0){const o=to[i]||={},P=real?0:hurl(o,i,ra,inn,ACE,no),B={};/* real：打者和投手已經用實際打的結果記了 */const r=TEAMS[i].r,b=r.slice(0,9).map((n,k)=>k<8&&k!==1&&Math.random()<.15?r[k?14+k:15]:n),pw=n=>.4+gift(i,n,'p')**4*1.7,ct=n=>.85+gift(i,n,'c')**2*.5;let left=R,h=R+pick([0,0,1,1]);const hit=n=>{const k=Math.min(left,pick([1,1,2,2,3]));left-=k;h--;H[n]=(H[n]||0)+1;plus(o,n,[1,1,k,0,0,0]);const q=B[n]||=[0,0];q[0]++;q[1]+=k},H={};
  const AB={};if(!real){for(const n of hrs)hit(n);for(let k=left;k-->0&&left>0;)if(Math.random()<CFG.lg.hr)hit(lot(b,pw));
  while(h-->0){const n=lot(b,ct);H[n]=(H[n]||0)+1;plus(o,n,[1,0,0,0,0,0])}
  /* 打數：出局數加安打，照打線輪流分，每個人至少和自己的安打一樣多 */{let t=inn*3|0;for(const n in H)t+=H[n];b.forEach((n,k)=>{const x=H[n]||0;plus(o,n,[0,0,0,0,0,0,0,0,AB[n]=Math.max(x,Math.floor(t/9)+(k<t%9?1:0)),x])})}
  while(left-->0){const n=lot(b,n=>ct(n)+pw(n)*.3);plus(o,n,[0,0,1,0,0,0]);(B[n]||=[0,0])[1]++}}
  const M={};{const q=Math.random(),v=q<CFG.lg.br?pick([3,4]):q<CFG.lg.br+CFG.lg.lose?-1:0;if(v){const n=lot(TEAMS[i].r,n=>.2+gift(i,n,'f')**3*2);plus(o,n,[0,0,0,v,0,0]);SX.add(M,n,v>0?{bw:1}:{bl:1})}}
  {const q=Math.random(),v=q<CFG.lg.ump?1:q<CFG.lg.ump+CFG.lg.umpBad?-1:0;if(v){const n=lot(TEAMS[i].r,n=>.08+gift(i,n,'u')**6*4);plus(o,n,[0,0,0,0,0,0,0,0,0,0,v]);SX.add(M,n,v>0?{uo:1}:{ux:1,ej:1,fn:CFG.money.fine})}}
  const[g0,g1]=CFG.lg.gl;for(const n of b.slice(0,8))plus(o,n,[0,0,0,0,1,cl(g0+gift(i,n,'g')*(g1-g0)+rnd(-24,24),0,100)]);return{b,H,B,AB,P,M,f:Object.keys(M).find(n=>M[n].bw||M[n].bl),R,outs:inn*3|0}}
/* ==================== 完整統計 ====================
   Z.sx[隊][球員] = {代號: 數字}，代號見 stats.js。Z.tm[隊] 是得失分和主客場戰績。都只算例行賽（季後賽另外記在 Z.po.sx 和 Z.po.tm），Z.sg 是第幾場之後才開始記。
   g.sx = [我們, 對手] 是這一場的，打完才加進 Z.sx；g.rn 是一二三壘上的人，g.ue 是靠失誤上壘的人 */
function sx0(){Z.sx=TEAMS.map(()=>({}));Z.tm=TEAMS.map(()=>({rs:0,ra:0}));Z.sg=Z.g}
const gx=(g,s,n,d)=>SX.add(g.sx[s],n,d);
// 比賽中途更新的存檔：壘上的人不知道是誰，用 ? 代替
function game0(g){if(g.sx)return;g.sx=[{},{}];g.rn=g.bases.map(x=>x?'?':0);g.ue=[];g.part=1}
// 得分：sc 是 [名字, 是不是因為失誤, 投手]。h 是 1 表示我們打擊
function runs(g,h,sc,pit){for(const[n,u,p]of sc){gx(g,h?0:1,n,{r:1});gx(g,h?1:0,p||pit,{pr:1})}}
const HK={'1b':{h:1},'2b':{h:1,d2:1},'3b':{h:1,d3:1},hr:{h:1,hr:1},bb:{bb:1},hb:{hb:1},k:{k:1},sf:{sf:1}},PH={'1b':{ph:1},'2b':{ph:1},'3b':{ph:1},hr:{ph:1},bb:{pbb:1},hb:{phb:1},k:{pk:1}};
// 一個打席的結果 e：1b 2b 3b hr bb hb k sf out fc（野手選擇）er（失誤上壘）
function pa(g,h,who,pit,e,o,rbi){g.lp=e;if(h)g.fp=pit;gx(g,h?0:1,who,{pa:1,rbi,...(['bb','hb','sf'].includes(e)?{}:{ab:1}),...HK[e]});gx(g,h?1:0,pit,{bf:1,o,...PH[e]});if(e==='er')g.ue.push(who);
  if(h&&o&&e!=='k')gx(g,1,lot(TEAMS[g.opp].r.slice(0,8),()=>1),{ch:1})}
const pitOf=g=>g.half?foeP(g):g.ace||ACE;
// 勝投和敗投：最後一次超前時，兩邊場上的投手
function lead(g){const d=Math.sign(g.us-g.th);if(d===(g.ld||0))return;g.ld=d;g.wp=d?[g.ace||ACE,g.fp||foeP(g)]:0}/* g.fp 是對手最後一個真的投過的人 */
const fineN=()=>CFG.money.fine*(YR?.fine()||1);
const sgn=v=>v>0?{bw:1}:v<0?{bl:1}:0;
// 打架、揍裁判、盜壘、被驅逐：打擊、捕手、投手都會用到
function extra(g,h,S){const s=h?0:1;for(const[n,v]of S.uj||[])gx(g,0,n,v>0?{uo:1}:{ux:1,fn:fineN()});for(const[n,v]of S.bj||[])gx(g,0,n,sgn(v));for(const n of S.ejl||[])gx(g,0,n,{ej:1});for(const[n,ok]of S.sbl||[])gx(g,s,n,ok?{sb:1}:{cs:1});g.rn=[...S.rn]}
// 我們的打席
function logBat(g,S,A,a,rbi){const t=S.st,e=A.end,pit=A.pn||a.n,o=Math.max(0,S.outs-g.outs);extra(g,1,S);
  const k=e==='hit'?['','1b','2b','3b','hr'][A.R.bases]:e==='hr'?'hr':e==='k'?'k':e==='bb'||e==='cs'&&!A.nob?'bb':e==='hbp'||e==='rush'?'hb':e==='wp'||A.nob?'':A.sac?'sf':'out';
  if(k)pa(g,1,A.who,pit,k,o,rbi);else gx(g,1,pit,{o});runs(g,1,S.sc,pit);gx(g,0,A.who,sgn(t.bp));if(t.asl)gx(g,1,pit,{sl:t.asl});
  const c=S.sbl.filter(x=>!x[1]).length;if(c)gx(g,1,TEAMS[g.opp].r[0],{as:c})}
// 守備時的打者：蹲捕和投球
function logDuel(g,S,A,p0){const t=S.st,e=A.end,cp=S.pout||[],res=A.sb===undefined?p0:S.me;extra(g,0,S);
  const k=A.nob?'':e==='k'?'k':e==='bb'?'bb':e==='hbp'?'hb':!A.bto?(A.sf&&A.bo<2?'sf':'out'):A.er?'er':A.hit||!A.bo?['','1b','2b','3b','hr'][A.bto]:'fc';
  let o=g.outs;for(const[n,,q]of cp){gx(g,0,n,{o:Math.max(0,q-o)});o=q}gx(g,0,cp.length?S.me:p0,{o:Math.max(0,S.outs-o)});
  if(k)pa(g,0,A.who,res,k,0,S.sc.filter(x=>x[3]&&!x[1]).length*(A.bo>1?0:1));runs(g,0,S.sc,p0);for(const n of S.gone)if(!g.gone?.includes(n))gx(g,1,n,{ej:1})}
// 內野和外野守備：S.play 是 index.html 記下的結果
function logField(g,S,me,who){const q=S.play,pit=g.ace||ACE,b=q.mv.find(m=>!m[0])?.[1]??0,o=Math.max(0,S.outs-g.outs),err=q.eu||q.et!==undefined?1:0,nm=f=>f?g.rn[f-1]:who,sc=q.pts!==undefined?Array.from({length:q.pts},()=>[who,err]):q.mv.filter(m=>m[1]>3).sort((x,y)=>y[0]-x[0]).slice(0,q.runs).map(m=>[nm(m[0]),err]);
  const k=q.hr?'hr':!b?(q.ca?q.runs&&g.outs<2?'sf':'out':q.inf?'out':/* 打到外野，想多跑一個壘才被抓到，還是安打 */'1b'):q.inf&&err?'er':q.inf&&o&&!q.ca?'fc':['','1b','2b','3b','hr'][b];
  pa(g,0,who,pit,k,o,err||q.inf&&o>1?0:sc.length);runs(g,0,sc,pit);gx(g,0,me,{ch:1,e:q.eu});const d=['1B','2B','3B','SS'][q.et];if(d)gx(g,0,g.line[g.at[d]],{ch:1,e:1});
  const N=[0,0,0];for(const[f,t]of q.mv)if(t>0&&t<4)N[t-1]=nm(f);g.rn=N.map((n,i)=>S.bases[i]?n||'?':0)}
// 一場打完：出賽、勝敗、救援，再加進整季
function closeG(g){const w=Math.sign(g.us-g.th),X2=g.sx;g.fi?.forEach((D,s)=>{for(const n in D)SX.add(X2[s],n,D[n])});for(const n of new Set([...g.line,...Object.keys(X2[0]).filter(n=>X2[0][n].pa)]))gx(g,0,n,{g:1});
  for(const n of new Set([...TEAMS[g.opp].r.slice(0,9).filter((n,i)=>!g.sub?.[i]||X2[1][n]?.pa),...Object.keys(X2[1]).filter(n=>X2[1][n].pa)]))gx(g,1,n,{g:1});
  const last=[g.ace||ACE,foeP(g)];for(const s of[0,1])for(const n in X2[s])if(X2[s][n].bf||X2[s][n].o)gx(g,s,n,{pg:1});
  if(w&&g.wp){const a=w>0?0:1;gx(g,a,g.wp[a],{w:1});gx(g,1-a,g.wp[1-a],{l:1});if(last[a]!==g.wp[a]&&Math.abs(g.us-g.th)<=3&&X2[a][last[a]]?.o)gx(g,a,last[a],{sv:1})}
  const to=g.po?poS().sx:Z.sx;if(to?.length)for(const[s,i]of[[0,0],[1,g.opp]])for(const n in X2[s])SX.add(to[i],n,X2[s][n])}
// 對手實際打的結果也記進個人榮譽
const real=(g,to)=>{const o=to[g.opp]||={};for(const n in g.sx[1]){const v=k=>g.sx[1][n][k]||0;plus(o,n,[v('h'),v('hr'),v('rbi'),0,0,0,v('o')/3,v('pr'),v('ab'),v('h')])}};
function foeIn(g,to,io){if(g.part)return credit(g.opp,g.th,g.us,g.fh,to,io,g.k);real(g,to);return credit(g.opp,g.th,g.us,[],to,io,g.k,1)}
function tmAdd(a,b,s,ha){if(!Z.tm?.length)return;const f=(i,x,y,h)=>{const t=Z.tm[i],k=(h?'h':'a')+(x>y?'w':x<y?'l':'t');t.rs+=x;t.ra+=y;t[k]=(t[k]||0)+1};f(a,s[0],s[1],ha);f(b,s[1],s[0],!ha)}
/* 電腦對電腦的比賽：安打、全壘打、打點、打數、失分照 credit() 分好的，其他用機率補上 */
// 打架的四項統計：打架時先放 FQ，打席結束才記進 g.fi（中途離開會重打，不能算兩次），打完一場再加進 g.sx
let FQ=[];DG.heard.push((fs,tag)=>{if(on&&tag==='duel')FQ.push(fs)});
function fightIn(g){for(const fs of FQ){g.fi||=[{},{}];fs.forEach((D,s)=>{for(const n in D){const a=US.includes(n),b=TEAMS[g.opp].r.includes(n);SX.add(g.fi[a===b?s:a?0:1],n,D[n])}})}FQ=[]}
// 電腦互打：有一隊打架，兩隊都會有人上場
function riotSim(i,f){const L=f?[f]:[],r=TEAMS[i].r;while(L.length<6){const n=lot(r.filter(n=>!L.includes(n)),n=>.2+gift(i,n,'f')**3*2);L.push(n)}const D=SX.riot(L);for(const n in D)SX.add(Z.sx[i],n,D[n])}
function duo(a,b,s,ha=Math.random()<.5,no){const L=CFG.lg,Q=[credit(a,s[0],s[1],[],Z.pl,CFG.innings,no),credit(b,s[1],s[0],[],Z.pl,CFG.innings,no)],I=[a,b],T=(n,p)=>{let k=0;while(n-->0)if(Math.random()<p)k++;return k};tmAdd(a,b,s,ha);if(!Z.sx?.length)return;if(Q.some(q=>q.f))Q.forEach((q,z)=>riotSim(I[z],q.f));
  const D=Q.map((q,z)=>{const i=I[z],o=Z.sx[i],d={k:0,bb:0,hb:0,h:0,cs:0},on=[];let left=q.R;for(const n of q.b){const h=q.H[n]||0,[hr,rbi]=q.B[n]||[0,0],ab=q.AB[n],k=T(ab-h,L.k),bb=T(ab+1,L.bb),hb=T(ab+1,L.hb),d3=T(h-hr,L.d3),d2=T(h-hr-d3,L.d2);left-=hr;d.k+=k;d.bb+=bb;d.hb+=hb;d.h+=h;SX.add(o,n,{g:1,pa:ab+bb+hb,ab,h,d2,d3,hr,rbi:rbi,bb,hb,k,r:hr});for(let x=h-hr+bb+hb;x-->0;)on.push(n)}
    for(const n in q.B)if(!q.b.includes(n))SX.add(o,n,{rbi:q.B[n][1]});
    // 跑者：腳程快的比較常盜壘，而且要有上壘
    const ru=[...new Set(on)];if(ru.length&&Math.random()<L.sb*(club(I[z]).sb||1)){const n=lot(ru,n=>.05+gift(i,n,'s')**4*2);if(Math.random()<L.sbOk)SX.add(o,n,{sb:1});else{SX.add(o,n,{cs:1});d.cs++}}
    while(left-->0){if(!on.length){const n=pick(q.b);SX.add(o,n,{bb:1,pa:1});d.bb++;on.push(n)}SX.add(o,on.splice(Math.random()*on.length|0,1)[0],{r:1})}return d});
  Q.forEach((q,z)=>{const o=Z.sx[I[z]],d=D[1-z],w=s[z]-s[1-z],p=q.P,o1=Math.round(q.outs*2/3),y=[{},{}];for(const[k,t]of[['pk','k'],['pbb','bb'],['phb','hb'],['ph','h']]){y[0][k]=T(d[t],.66);y[1][k]=d[t]-y[0][k]}p.forEach((x,i)=>y[i].pr=x[1]);SX.even(y);
    const wi=w>0?(Math.random()<.7?0:1):w<0?(p[1][1]>p[0][1]?1:0):-1;p.forEach(([n,r],i)=>SX.add(o,n,{pg:1,o:i?q.outs-o1:o1,pr:r,...y[i],bf:(i?q.outs-o1:o1)+y[i].ph+y[i].pbb+y[i].phb,...(wi===i?(w>0?{w:1}:{l:1}):{}),...(i&&w>0&&w<4&&!wi?{sv:1}:{}),sl:T(1,.12)}));
    q.b.slice(0,8).forEach((n,i)=>SX.add(o,n,{ch:1+T(1,.4),as:i?0:d.cs}));if(Math.random()<L.er)SX.add(o,pick(q.b.slice(0,8)),{ch:1,e:1});for(const n in q.M)SX.add(o,n,q.M[n])})}
if(Z?.y&&!Z.sx){if(Z.end)Z.sx=Z.tm=[];else sx0()}
// 打架統計從第幾場之後才開始記（加入這個功能以前就在打的賽季）
if(Z?.y&&Z.fq===undefined)Z.fq=Z.g||0;

// 這一季的成績開始記錄前就在打的存檔：其他隊補算到目前場數，自己隊只知道全壘打
function fill(){if(!Z?.y||Z.pl)return;Z.pl=TEAMS.map(()=>({}));if(Z.end)return void(Z.pl=[]);Z.late=Z.g;for(let i=1;i<12;i++)for(let k=0;k<Z.g;k++)credit(i,pick([0,1,1,2,2,3,4,5]),pick([0,1,1,2,2,3,4,5]),[],Z.pl,CFG.innings,k);for(const n in Z.st.hr){const k=Z.st.hr[n];plus(Z.pl[0],n,[k,k,k,0,0,0])};save()}
// 一個項目的排名，同分時自己隊的球員在前
function chart(k,own){/* 最好運投手：和統計頁同一個防禦率 */if(k==='pit'&&Z?.sx?.length){const L=[],m=Math.max(1,Z.g-(Z.sg||0))*CFG.innings*.3-.01;Z.sx.forEach((o,i)=>{if(own&&i)return;for(const n in o)if(o[n].o&&o[n].o>=m)L.push({n,i,v:SX.F.era(o[n]).toFixed(2)})});return order(L,k)}if(SXK[k]){const c=SXK[k];const L=[];(Z?.sx||[]).forEach((o,i)=>{if(own&&i)return;for(const n in o)if(o[n][c])L.push({n,i,v:o[n][c]})});return order(L,k)}
  const c=AW[k][2],need=k==='gold'||k==='mvp'?Math.max(1,Math.ceil(Z.g*CFG.lg.gold)):0,L=[];(Z?.pl||[]).forEach((o,i)=>{if(own&&i)return;for(const n in o){const a=o[n];if(k==='pit'){if(a[6]&&a[6]>=Math.max(1,Z.g-(Z.pit||0))*CFG.innings*.1-.01)L.push({n,i,v:(a[7]*3/a[6]).toFixed(2)});continue}if(k==='avg'){if((a[8]||0)>=abNeed()&&a[9])L.push({n,i,v:a[9]>=a[8]?'1.000':(a[9]/a[8]).toFixed(3).slice(1),q:a[8]});continue}const v=k==='mvp'?mvpV(a,need,Z.sx?.[i]?.[n]):k==='gold'?a[4]>=need?Math.round(a[5]/a[4]):0:a[c];if(v>0||own&&k==='ump'&&v<0)L.push({n,i,v,q:k==='mvp'?tie(a):0})}});
  return order(L,k)}
function order(L,k){L.sort((a,b)=>(k==='pit'?a.v-b.v:b.v-a.v)||(b.q||0)-(a.q||0)||a.i-b.i);L.forEach((x,i)=>{x.r=i&&L[i-1].v===x.v&&L[i-1].q===x.q?L[i-1].r:i+1});return L}
const awards=()=>Z?.y?{y:Z.y,g:Z.g,late:Z.late||0,none:!Z.pl?.length,cats:Object.entries(AW).map(([k,[n,u]])=>{const L=chart(k),me=L.find(x=>!x.i),t=L.slice(0,5);if(me&&!t.includes(me))t.push(me);const q=a=>a.map(x=>({...x,s:team(x.i).n,cap:capI(x.i,28)}));return{k,n,u,d:HOW[k]||'',top:q(t),mine:q(chart(k,1).slice(0,9))}})}:null;
// 一季的成績，排行榜用。r：3 總冠軍、2 亞軍、1 打進季後賽
function line(){const q=Z.rec[0],e=Z.end,f=Z.po?.r?Z.po.ser[0]:0;return{y:Z.y,n:Z.team.n,d:divN(0),w:q.w,l:q.l,t:q.t,p:rank(0).indexOf(0)+1,hr:Object.values(Z.st.hr).reduce((a,x)=>a+x,0),br:Z.st.br,r:!e?0:e.ch===0?3:f&&(f.a===0||f.b===0)?2:Z.po?.semi?.some(s=>s.a===0||s.b===0)?1:0}}
// 歷季成績，好的在前；now 是還沒打完的這一季
function history(){if(!Z?.y)return{now:null,past:[]};if(Z.end&&!(Z.hist||=[]).some(h=>h.y===Z.y))Z.hist.push(line());return{now:Z.end?null:{...line(),g:Z.g},past:[...(Z.hist||[])].sort((a,b)=>b.r-a.r||b.w-a.w||a.l-b.l||b.hr-a.hr)}}
fill();
// 加入主客場以前開始的賽季
const old2=()=>{if(Z?.y&&!Z.home&&Z.sched&&Z.g<CFG.games){const n=Z.g+(Z.G?1:0);Z.home=Array(n).fill(1);homes(n);save()}};
/* Z.home[g] 是第 g 場主場或客場。各 15 場，和每一隊交手也盡量主客各半；加入主客場以前打的都算主場，剩下的補客場 */
function homes(from=0){const H=(Z.home||[]).slice(0,from),opp=g=>oppOf(g),L=shuf([...Array(CFG.games-from)].map((_,i)=>i+from)),D={};H.forEach((x,g)=>D[opp(g)]=(D[opp(g)]||0)+(x?1:-1));let q=[Math.min(L.length,Math.ceil(L.length*.6),15-H.filter(x=>!x).length)];q=[Math.max(0,q[0]),0];q[1]=L.length-q[0];
  for(const g of L){const o=opp(g),d=D[o]||0;let x=d>0?0:d<0?1:q[1]>q[0]?1:q[0]>q[1]?0:Math.random()*2|0;if(!q[x])x=1-x;q[x]--;H[g]=x;D[o]=d+(x?1:-1)}Z.home=H}
// 季後賽：準決賽由分區第一、總決賽由例行賽戰績較好的隊有主場優勢。三戰兩勝是主客主，五戰三勝是主主客客主
function atHome(){const s=mine();if(!s)return Z.home?.[Z.g]??1;const x=homeA(s);return s.a===0?x:1-x}
// 這個系列賽的下一場，s.a 是不是主場
const homeA=s=>{const hi=!Z.po.r||(pct(Z.rec[s.a])-pct(Z.rec[s.b])||Z.rec[s.a].d-Z.rec[s.b].d||1)>0,x=(Z.po.r?[1,1,0,0,1]:[1,0,1])[s.w[0]+s.w[1]];return hi?x:1-x};
// 開季抽 4 種特殊賽，去年抽過的不再出現。Z.sp 是 {第幾場: 編號}；這個功能以前開始的賽季由 fill4() 補抽
const SP=window.SPECIALS||{at:[]};
function draw4(){const at=YR?.sp()||SP.at,old=Object.values(Z.sp||{}),all=Object.keys(SP).filter(k=>+k).map(Number),L=[...shuf(all.filter(k=>!old.includes(k))),...shuf(all.filter(k=>old.includes(k)))];return{sp:Object.fromEntries(at.slice(0,L.length).map((n,i)=>[n,L[i]]))}}
// 進行中的舊賽季補抽：只補還沒開打的場次，正在打的那一場和打完的都不變
function fill4(){if(!Z?.y||Z.sp||Z.po||Z.end||RZ)return;const n0=Z.g+(Z.G?1:0),e=Object.entries(draw4().sp).filter(([n])=>+n>n0);if(e.length){Z.sp=Object.fromEntries(e);save()}}
// 去年的結果決定今年的宿敵：季後賽淘汰你的隊、總決賽輸給你的隊，沒進季後賽就是搶走最後一張門票的隊
const RVK={fin:{t:'去年總決賽，他們從你們手上搶走總冠軍。',q:['總冠軍的戒指很重，你們要不要摸摸看？','去年那座獎盃，我們拿來裝滷味','你們今年也是來幫我們拍手的嗎']},
  semi:{t:'去年準決賽，他們把你們淘汰了。',q:['去年送你們提早放假，不用謝','你們的季後賽行李，今年先不要打包','又要來讓我們淘汰一次喔']},
  win:{t:'去年總決賽，你們打敗他們拿下總冠軍。',q:['去年的帳，我記在牆上，每天看','獎盃先借你們放一年，今天來拿利息','我整個冬天都在等這一場']},
  out:{t:'去年他們搶走這一區最後一張季後賽門票。',q:['去年最後一張門票是我們的，你們在家看電視','季後賽很好玩，可惜你們沒來','今年的門票也先幫你們謝謝了']}};
function newRival(){const P=Z.po,f=P?.semi&&P.ser[0];if(!f||!Z.end)return;const in0=s=>s.a===0||s.b===0,s=in0(f)?f:P.semi.find(in0),o=s?s.a||s.b:rank(0)[1];Z.rv=o;Z.rvw={k:s?s===f?Z.end.ch===0?'win':'fin':'semi':'out',w:s?s.a===0?s.w:[s.w[1],s.w[0]]:0}}
const rvT=()=>{const k=RVK[Z.rvw?.k],w=Z.rvw?.w;return k?k.t+(w?`那次是 ${w[0]} 勝 ${w[1]} 敗。`:''):''};
function newSeason(){history();newRival();if(Z.end)Z.umh=UMPD.healN(UMPD.heal(UMPD.book(Z,store)))+UMPD.rotate(Z);if(!Z.lg){deal();Z.tr=[];seat();Z.rv=1;Z.rvw=null}const str=TEAMS.map((t,i)=>i===0?.5:i===rv()?.58:+rnd(.36,.6).toFixed(2));Z.y=(Z.y||0)+1;YR?.theme();Object.assign(Z,{g:0,str,sched:schedule(str),rec:str.map(()=>({w:0,l:0,t:0,d:0})),G:null,po:null,end:null,st:{hr:{},fn:0,fp:0,br:0,last:[]},pl:str.map(()=>({})),fpl:null,bp:1,pit:0,ab:0,fq:0,late:0,home:null,star:null,...draw4()});sx0();homes();reseat();YR?.begin();save()}
// 換過球員以後，兩邊的名單都重新排過。離開賽季時 US 要換回原本的人，積分和生涯才不受影響
function reseat(v=on){seat();US.splice(0,US.length,...v?usN:US0)}
const pct=r=>(r.w+r.t/2)/Math.max(1,r.w+r.l+r.t),rank=d=>[0,1,2,3,4,5].map(i=>i+d*6).sort((a,b)=>pct(Z.rec[b])-pct(Z.rec[a])||Z.rec[b].d-Z.rec[a].d||a-b);
const oppOf=g=>{const p=Z.sched[g].find(p=>p.includes(0));return p[0]||p[1]};
function sim(a,b,no){if(!no&&Math.random()<.05){const n=pick([1,2,2,3]);return[n,n]}const w=Math.random()<.5+(Z.str[a]-Z.str[b])*1.1,l=pick([0,0,1,1,2,3]),m=l+pick([1,1,2,2,3,4]);return w?[m,l]:[l,m]}
function book(a,b,s){const A=Z.rec[a],B=Z.rec[b],d=s[0]-s[1];A.d+=d;B.d-=d;if(!d){A.t++;B.t++}else if(d>0){A.w++;B.l++}else{B.w++;A.l++}}
/* 季後賽：分區第一打另一區第二 */
const semis=()=>{const N=rank(0),S=rank(1);return[{a:N[0],b:S[1],w:[0,0],g:[]},{a:S[0],b:N[1],w:[0,0],g:[]}]};
function startPO(){Z.po={r:0,ser:semis()};poS();if(!mine())rest()}
const need=()=>Z.po.r?CFG.final:CFG.semi,won=s=>s.w[0]>=need()?s.a:s.w[1]>=need()?s.b:-1,mine=()=>Z.po?.ser.find(s=>(s.a===0||s.b===0)&&won(s)<0);
/* 季後賽的統計：Z.po.sx 和 Z.po.tm，格式和 Z.sx、Z.tm 一樣。late 是這個功能以前就開打的，前面幾場沒有記。
   inPO() 裡面 Z.sx、Z.tm、Z.pl 暫時換成季後賽的，例行賽的成績和排行榜才不會變 */
function poS(){const P=Z.po;if(!P.sx)Object.assign(P,{late:P.r||P.ser.some(s=>s.w[0]+s.w[1])?1:0,sx:TEAMS.map(()=>({})),tm:TEAMS.map(()=>({rs:0,ra:0}))});return P}
function inPO(f){const P=poS(),k=[Z.sx,Z.tm,Z.pl];Z.sx=P.sx;Z.tm=P.tm;Z.pl=P.r?Z.fpl||={}:{};try{f()}finally{[Z.sx,Z.tm,Z.pl]=k}}
const play1=s=>{if(won(s)<0){const q=sim(s.a,s.b,1);inPO(()=>duo(s.a,s.b,q,homeA(s),Z.g+(Z.po.r?5:0)+s.w[0]+s.w[1]));(s.g||=[]).push(q);s.w[q[0]>q[1]?0:1]++}};
function rest(){const P=Z.po;for(;;){if(mine())return;for(const s of P.ser)while(won(s)<0)play1(s);const w=P.ser.map(won);if(P.r)return finale(w[0]);P.semi=P.ser;P.r=1;Z.fpl={};P.ser=[{a:w[0],b:w[1],w:[0,0],g:[]}]}}
function finale(ch){const P=Z.po,f=P.ser[0],st=Z.st,got=[],top=Object.entries(st.hr).sort((a,b)=>b[1]-a[1])[0],lead=chart('hr')[0]?.v||0,aw={};
  if(ch===0)got.push('champ');else if(f.a===0||f.b===0)got.push('run');if(rank(0)[0]===0)got.push('div');for(const k in AW)if(!SX.FK.includes(k)){const x=chart(k)[0];if(x&&!x.i){got.push(k);aw[k]=x.n+' '+val(k,x.v)}}
  // 總決賽 MVP：總冠軍隊的球員，用總決賽的表現算 MVP 積分
  const who=x=>x&&{n:x.n,t:team(x.i).n,v:x.v},mv=chart('mvp')[0],fm=Object.entries(Z.fpl?.[ch]||{}).map(([n,a])=>({n,i:ch,v:mvpV(a,1,{o:(a[6]||0)*3,pr:a[7]||0}),q:tie(a)})).sort((a,b)=>b.v-a.v||b.q-a.q)[0];if(fm&&!ch){got.push('fmvp');aw.fmvp=fm.n+' '+fm.v+' 分'}if(Z.late&&st.br>5&&!aw.brawl)got.push('brawl');
  Z.tro.push(...got.map(k=>({k,y:Z.y,s:aw[k]||''})));prize();Z.end={ch,got,place:rank(0).indexOf(0)+1,top,lead,seen:0,mv:who(mv),fm:who(fm)};(Z.hist||=[]).push({...line(),aw:Object.keys(aw).map(k=>aw[k].split(' ')[0]+' '+(AW[k]||TRO[k])[0])})}

/* ==================== 球隊和球場特色、選守備位置 ====================
   特色的數值在 traits.js。g.pos 是這場固定守的位置，沒有就是每球隨機；Z.pm 是玩家的選擇（空的是每球隨機、one 是隨機抽一個），Z.pn 記每個位置最近在第幾場守過 */
const TR=window.TRAITS||{CLUB:{},PARK:{}},PQ=TR.POS,club=i=>TR.CLUB[TEAMS[i]?.f]||{},parkOf=g=>g.aw&&!SP[g.sp]?.rl?.rnd&&TR.PARK[TEAMS[g.opp]?.f]||{},late=g=>club(g.opp).late?(g.inn>=lastI(g)?club(g.opp).late:2-club(g.opp).late):1;
const PO=PQ?Object.keys(PQ.sh):[],drawPos=()=>{const n=Z.bp0=(Z.bp0||0)+1,w=PO.map(p=>Math.min(12,n-(Z.pn?.[p]??n-12)));let q=rnd(0,w.reduce((a,b)=>a+b,0));return PO.find((_,i)=>(q-=w[i])<0)||PO[0]};
const wpick=(L,...W)=>{const w=L.map(k=>W.reduce((a,x)=>a*(x?.[k]||1),1));let q=rnd(0,w.reduce((a,b)=>a+b,0));return L.find((_,i)=>(q-=w[i])<0)||L[0]};
// 直接帶過的打席：對手的特色和球場會影響機率
const odds=g=>{const Q=CFG.quick,t=club(g.opp),l=late(g);return YR.odds(g,spq(g,{k:Q.k*(t.k||1),bb:Q.bb*(t.bb||1),b1:Q.b1*l,hr:Q.hr*l*(t.hr||1)*(parkOf(g).hr||1)}))};
const fxOf=g=>({...club(g.opp).fx,wet:(parkOf(g).wet||1)*YR.wet(g)}),windT=([x,y])=>{const a=Math.atan2(x,y)*57.3,b=Math.abs(a),s=a>0;return'風往'+(b<23?'中外野':b<68?(s?'右外野':'左外野'):b<113?(s?'一壘邊':'三壘邊'):'本壘')+'吹'};
/* 特殊賽的規則在 special.js，g.sp 是編號。g.bk 是一局決勝日已經收起來的出局數（g.outs 一直是 0 到 3，收滿 6 個後最後 3 個照平常算），
   g.pt 是贏一局得一分的積分，g.pnl 是先動手被扣的分，g.dz 是你現在頭暈，g.dzr 是頭暈的跑者 */
const spOf=g=>SP[g.sp],cur=g=>spOf(g)?.menu?SP[g.mn]:spOf(g),/* 觀眾點菜：這一局用哪一種規則 */MN={8:{dbl:1},13:{run:1}},NR={},rl=g=>YR.rules(g,spOf(g)?.menu?MN[g.mn]||SP[g.mn]?.rl||NR:spOf(g)?.rl||NR),/* 特殊賽的規則，加上這一季主題和小事件的 */lastI=g=>rl(g).inn||CFG.innings,xbk=g=>rl(g).outs&&g.inn===1?rl(g).outs-3:0,early5=g=>rl(g).pt&&g.inn<rl(g).pt;
const bank=g=>{const m=xbk(g);g.bk||=0;while(m&&g.outs>0&&g.bk<m){g.outs--;g.bk++}},spq=(g,Q)=>{const q=cur(g)?.q;if(q)for(const k in q)if(Q[k])Q[k]*=q[k];return Q};
const outT=g=>xbk(g)?`${(g.bk||0)+g.outs}／${rl(g).outs} 出局`:['無人出局','一出局','兩出局'][g.outs]||'三出局';
// 強迫取分日：半局開始就有人在壘上，是打線的前幾棒
/* g.rz 是這半局有沒有加碼（只有 zero 的規則才有），g.rzA 是 0 表示還沒問玩家，g.rzN 記兩隊這場加碼過沒有（[我們, 對手]，整場各一次）。g.pail 是這半局守備的隊有人戴水桶：我們守備時就是你，對手守備時是第幾個野手加一 */
function onBase(g,k){const r=rl(g);if(!r.run)return;if(r.zero&&!k){const N=g.rzN||=[0,0];g.rz=g.half||N[1]?0:Math.random()<(g.th<g.us?.55:g.th>g.us?.2:.35)?1:0;g.rzA=g.half?N[0]:1;if(g.rz){N[1]=1;flash('對手加碼！',g.inn>=r.load?'有得分就多送 1 分，沒得分扣 2 分':'滿壘開始，沒得分扣 2 分');g.news.push('對手加碼，沒得分扣 2 分')}}const n=g.inn>=r.load||g.rz?3:2,w=[1,2,3].map(k=>g.half?g.line[(g.ord-k+18)%9]:foe(g,(g.oo-k+18)%9));g.bases=[1,1,n>2?1:0];g.rn=w.map((x,i)=>i<n?x:0);g.ue=w.slice(0,n)}
function raiseGo(g){const L=g.inn>=rl(g).load;busy=0;save();X.enter('menu');side('bat');X.show('');
  swT.innerHTML=`<div class="box"><h2>要加碼嗎？</h2><table><tr><td><b>不加碼</b></td><td></td><td>${L?'滿壘':'一、二壘有人'}開始，沒得分扣 1 分</td></tr><tr><td><b>加碼</b></td><td></td><td>滿壘開始，${L?'有得分就多送 1 分，':''}沒得分扣 2 分</td></tr></table><p><b>整場只能加碼一次</b>，這次不加碼，之後還可以選。</p><p>現在 ${names(g)[0]} ${g.us}：${g.th} ${names(g)[1]}。不管有沒有加碼，沒得分的話，下一次守備全隊都要戴水桶。</p><button class="big">加碼！</button><button class="big c">不加碼</button></div>`;swT.hidden=false;swT.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{swT.hidden=true;g.rzA=1;if(!i){g.rz=1;(g.rzN||=[0,0])[0]=1;onBase(g,1);g.news.push('你加碼了，沒得分扣 2 分')}if(on&&Z.G===g)next()})}
// 禁止揍人日：先動手的隊扣一分。扣的分不算在半局得分和投手失分裡
// 容易失誤的日子，隊友和對手自動處理的出局也會變成失誤上壘。大球日本來就另外算
function slipUp(g,w,p){const e=rl(g).er;if(!e||rl(g).swap||Math.random()>=e[2])return false;const h=g.half,c=adv(g,1,w).map(x=>[x[0],1]);pa(g,h,w,p,'er',0,0);runs(g,h,c,p);g.how='hit';if(h)mark(g,w,0,0,0,0,0,0,0,0,1,0);g.news.push(w+'靠失誤上壘');return true}
function punish(g,S){const[a,b]=S.pn||[0,0];if(!a&&!b)return;g.pnl=[(g.pnl?.[0]||0)+a,(g.pnl?.[1]||0)+b];if(g.half)g.from-=a;else g.from-=b;g.pr=(g.pr||0)-b}
const spD=g=>({rl:rl(g),bk:xbk(g)?g.bk||0:undefined,pn:[0,0],hot:[...(g.hot||[0,0])],heat:g.heat||0,dz:g.dz||0,dzr:g.dzr||'',dzk:[0,1].map(i=>dzK(g,i)),ang:g.ang||0,sw:swS(g),pail:g.half?g.pail||0:0,dn:dnOf(g),dgr:g.half?Math.max(0,g.us-(g.from||0)):0}),spB=(g,S)=>{if(!g.sp&&!S.rl?.mad)return;g.ang=S.ang||0;punish(g,S);g.hot=S.hot;g.heat=S.heat||0;g.dz=S.dzN||0;g.dzr=S.dzO||'';const n1=/^(in|out)$/.test(opt.side)?1:S.ord-(g.half?g.ord:g.oo);if(S.dzN){dzAdd(g,0);g.dzp=opt.side==='in'?X.IPOS[opt.ipos].i:opt.side==='out'?OFI(opt.pos):opt.side==='pit'?4:5;dzSet(g,n1,g.dzp)}if(S.dzO)dzAdd(g,g.half?0:1);if(S.dzF){dzAdd(g,g.half?1:0);dzSet(g,n1,S.dzF-1)}};
/* 大球日的頭暈：g.dzc 是兩隊各暈了幾次，暈過以後機率變低，平均每隊一場一次。g.dzf 是守備方倒在地上的人，p 是位置編號（0 到 8：一、二、三、游、投、捕、左、中、右），只躺下一個打席。g.dzp 是你自己倒在哪裡 */
const dzK=(g,i)=>(rl(g).dz||[1])[Math.min(g.dzc?.[i]||0,(rl(g).dz||[1]).length-1)],dzAdd=(g,i)=>{(g.dzc||=[0,0])[i]++},dzSet=(g,n,p)=>{g.dzf={h:g.half,n:g.ord+g.oo+n,p}},OFI=p=>6+['LF','CF','RF'].indexOf(p),IDX={'1B':0,'2B':1,'3B':2,SS:3,P:4,C:5,LF:6,CF:7,RF:8},DNN=['一壘手','二壘手','三壘手','游擊手','投手','捕手','左外野手','中外野手','右外野手'],dnOf=g=>rl(g).big&&dzOn(g)?g.dzf.p:undefined,dzOn=g=>g.dzf?.h===g.half&&g.dzf.n===g.ord+g.oo;
// 直接帶過的安打也可能打暈野手，在下一個打席開始前呼叫
const dzHit=(g,p)=>{const i=g.half?1:0;if(rl(g).big&&Math.random()<p*dzK(g,i)){const k=pick([0,1,2,3].filter(k=>i||k!==IDX[g.pos]));dzAdd(g,i);dzSet(g,1,k);g.news.push((i?'對手的':'我們的')+DNN[k]+'被強襲球打暈')}};
/* 整個打席打完才換算的規則，四種操作和直接帶過的打席都從 fin() 經過，所以不用改投打和守備。g.s0 是打席開始時的狀況，g.lp 是打席結果（pa() 的代號）
   加倍球日：g.db 兩隊剩幾次、g.dbu 你按了沒。得分、出局、壘打數都乘上倍數，兩隊都按就是四倍
   攻守對調：g.bases 一直是空的，守備那一隊的跑者記在 g.vb，得分算給守備那一隊 */
const scr=g=>!g.half===!!rl(g).swap?'us':'th',snap0=g=>{g.s0={us:g.us,th:g.th,outs:g.outs,pa:g.ord+g.oo,any:g.bases.filter(x=>x).length};if(rl(g).fan)g.s0.k=JSON.stringify([g.sx,g.hrs,g.pl||{},g.st,g.bases,g.rn,g.fh||[],g.ue])},NB={bb:1,hb:1,er:1,fc:1,'1b':1,'2b':2,'3b':3},BN=['','一壘安打','二壘安打','三壘安打','全壘打'];
function settle(g){const L=rl(g),s=g.s0,e=g.lp;if(!L.dbl&&!L.swap&&!L.fan)return;if(s&&g.ord+g.oo!==s.pa){if(L.dbl)double(g,s,e);if(L.swap&&e)swap(g,s,e);if(L.fan&&e==='hr'&&s.k)fanHr(g,s);g.gp=0}g.lp='';g.fn0=0;snap0(g)}
function double(g,s,e){const D=g.db||=[L5(g),L5(g)],me=g.dbu&&D[0]>0?1:0,op=D[1]>0&&Math.random()<L5p(g,s)?1:0,m=(me+1)*(op+1),k=g.half?'us':'th';g.dbu=0;if(m<2)return;D[0]-=me;D[1]-=op;
  let r=g[k]-s[k],o=g.outs-s.outs;const r0=r,x=(NB[e]||0)*(m-1);if(x){const B=[0,0,0],N=[0,0,0];g.bases.forEach((b,i)=>{if(!b)return;if(i+x>2)r++;else{B[i+x]=1;N[i+x]=g.rn[i]}});g.bases=B;g.rn=N}
  g[k]=s[k]+r*m;g.outs=Math.min(3,s.outs+o*m);/* 多的出局和失分也算在投手身上 */{const u=Math.max(0,r*m-r0);gx(g,g.half?1:0,g.half?g.fp||foeP(g):g.ace||ACE,{o:Math.max(0,g.outs-s.outs-o),pr:u})}const t=[r?(r*m)+' 分':'',o>0?(g.outs-s.outs)+' 個出局':'',x&&NB[e]*m<4&&!r?BN[NB[e]*m].replace('安打','')+'打':''].filter(Boolean).join('、')||'結果沒有差別',w=me&&op?'兩隊都按了，四倍！':me?'你按的加倍球！':'對手按了加倍球！';flash(w,t);g.news.push(w.slice(0,-1)+'，'+t)}
const L5=g=>rl(g).dbl,L5p=(g,s)=>.17+s.any*.06+(g.inn>=lastI(g)?.1:0);
function swap(g,s,e){const w=!g.half,who=w?'我們':'對手';Object.assign(g,{us:s.us,th:s.th,outs:s.outs,bases:g.vb||[0,0,0],rn:g.vr||[0,0,0]});let t='';
  if(['out','sf','fc','k'].includes(e)){const k=scr(g),a=g[k],q=Math.random(),n=g.gp===2&&e!=='k'||!w&&q<.03?4:e!=='k'&&(g.gp||q<(w?0:.15))?2:1;g.half^=1;adv(g,n,'守備');g.half^=1;const r=g[k]-a;t=(n>3?'沒收全壘打':n>1?(w?'你們':'對手')+'美技':e==='k'?'三振':(w?'你們':'對手')+'抓到出局')+'！算'+who+BN[n]+(r?'，得 '+r+' 分':'')}
  else{const o=e==='hr'?2:1;g.outs=Math.min(3,g.outs+o);t=(w?'對手':'你們')+(e==='hr'?'打全壘打':e==='bb'?'選到保送':e==='hb'?'被觸身球砸中':'上壘')+'！算'+who+(o>1?'兩個':'一個')+'出局'}
  g.vb=g.bases;g.vr=g.rn;g.bases=[0,0,0];g.rn=[0,0,0];const[a,b]=t.split('！');flash(a+'！',b+(g.outs>2?'，三個出局換場':'。壘上：'+swOn(g)),swD(g));g.news.push(t.replace('！','，'))}
// 壘上實際的跑者。swS() 交給打擊、投手、捕手和守備的畫面，記分板、卡片和場上才不會顯示成沒人
const swOn=g=>{const B=g.vb||[0,0,0];return B.some(x=>x)?(g.half?'對手':'我們')+'的跑者在'+(B.every(x=>x)?'一、二、三':B.map((b,i)=>b?'一二三'[i]:'').filter(Boolean).join('、'))+'壘':'沒有跑者'},
  swC=g=>g.half?TEAMS[g.opp].c:Z.team.c,swS=g=>rl(g).swap?{b:[...(g.vb||[0,0,0])],o:g.outs,c:swC(g),t:swOn(g)}:0,
  swD=g=>`<svg viewBox="0 0 58 54" width="74" height="69"><path d="M29 7L49 27L29 47L9 27Z" fill="#fff" stroke="#17324a" stroke-width="3"/>${[[49,27],[29,7],[9,27]].map(([x,y],i)=>g.vb?.[i]?`<circle cx="${x}" cy="${y}" r="7" fill="${swC(g)}" stroke="#17324a" stroke-width="2.500"/>`:'').join('')}</svg>`;
// 攻守對調的教學：第一次守備和第一次打擊前各看一張，g.swt 記看過哪張
function swTip(g){const h=g.half,o=h?'對手':'你們',L=h?[['你們被抓出局或三振','對手一壘安打'],['你們安打或保送','對手一個出局'],['你們打全壘打','對手兩個出局']]:[['抓到出局或三振','你們一壘安打'],['撲接等美技','你們二壘安打'],['沒收全壘打','你們全壘打'],['打者上壘','你們一個出局'],['打者打全壘打','你們兩個出局']];busy=0;save();X.enter('menu');side('bat');X.show('');
  swT.innerHTML=`<div class="box"><h2>${h?'換你們打擊，<br>但是對手在得分':'你們守備，<br>就是你們在得分'}</h2><table>${L.map(([a,b])=>`<tr><td>${a}</td><td>＝</td><td><b>${b}</b></td></tr>`).join('')}</table><p>${h?'快點上壘，湊滿對手三個出局，他們就不能再得分。故意不揮被三振，也算對手一壘安打。':'壘上站的是你們的跑者。你們滿三個出局就換場。'}</p><button class="big">知道了</button></div>`;swT.hidden=false;swT.querySelector('button').onclick=()=>{swT.hidden=true;(g.swt||=[0,0])[h?1:0]=1;if(on&&Z.G===g)next()}}
/* 球迷接殺日：我們的全壘打可能被電腦球迷接走；對手的全壘打先記在 g.fan，由 fanGo() 換你當球迷。s0.k 是打席前的紀錄，接到時還原 */
const undo=(g,s)=>{const b=JSON.parse(s.k);[g.sx,g.hrs,g.pl,g.st,g.bases,g.rn,g.fh,g.ue]=b;g.us=s.us;g.th=s.th;g.outs=s.outs+1};
function fanHr(g,s){const p=rl(g).fan;if(g.half){/* 自己打的在 duel.js 已經決定過，這裡只管自動打的 */if(!g.fn0&&Math.random()<p[1]){undo(g,s);pa(g,1,g.line[(g.ord+8)%9],foeP(g),'out',1,0);flash('球迷接殺！','全壘打被看台上的球迷接走，出局');g.news.push('全壘打被球迷接走，出局')}}else if(g.qk){if(Math.random()<.2)fanOut(g,s)}else g.fan={k:'hr',s}}
function fanOut(g,s){const w=foe(g,(g.oo+8)%9);undo(g,s);pa(g,0,w,g.ace||ACE,'out',1,0);g.news.push(w+'的全壘打被你接走，出局')}
function fanGo(){const g=Z.G,f=g.fan;busy=0;X.scenes.fan({k:f.k},ok=>{g.fan=0;if(f.k==='hr'){if(ok)fanOut(g,f.s)}else{const w=foe(g,g.oo%9);if(ok){g.outs++;pa(g,0,w,g.ace||ACE,'out',1,0);g.oo++;g.news.push(w+'的界外球被你接到，出局')}}next()})}
/* 位置大風吹：開打前選一個人（Z.wm 是他原本守的位置），一開打就全隊換位，之後每半局再吹一次。整場守備只操作他一個人（作者定的），g.mi 是他在 line 裡的第幾個。
   這一天沒有指定打擊：先發投手排進第九棒，at.DH 記的是現在站投手丘的人，g.ace 跟著換；g.acs 是上次吹完時的投手，用來分辨中途換過投手沒有。
   g.blw 是你被吹到對手那隊的那一局（0 是沒有），那個打擊半局你不打擊，改幫對手守備，下半局就回來。
   每幫對手抓到一個出局有獎金；連跑都不跑算放水，會被對手打 */
const blown=g=>!!g.blw&&g.half===1&&g.blw===g.inn,ckPos=()=>PZ2[Z.cm]?Z.cm:PO.includes(Z.pm)?Z.pm:'',windPos=()=>PO.includes(Z.wm)?Z.wm:PO.includes(Z.pm)?Z.pm:'SS';
function wind0(g){const p=windPos(),i=g.at.DH,d=g.line[i];g.line[i]=g.ace;if(d!==g.ace)g.bench.push(d);g.acs=g.ace;g.mi=p==='P'?i:g.at[p];g.pos=p;g.wn=[p];g.wp0=p}
// 全隊換位：你的人先抽一個沒守過的位置，其他人盡量不留在原位
function mixUp(g){const K=['P','C','1B','2B','3B','SS','LF','CF','RF'],A=k=>k==='P'?'DH':k,L=K.map(k=>g.at[A(k)]);if(g.mi===undefined)g.mi=g.pos==='P'?g.at.DH:g.at[g.pos]??g.at.SS;
  if(g.ace!==g.acs&&g.acs)g.line[g.at.DH]=g.ace;const old=Object.fromEntries(K.map((k,i)=>[L[i],k]));if((g.wn||[]).length>7)g.wn=[];const to=pick(K.filter(k=>k!==old[g.mi]&&!(g.wn||[]).includes(k))),rest=K.filter(k=>k!==to);let ppl=L.filter(i=>i!==g.mi),best=null,bs=99;
  for(let t=0;t<12&&bs;t++){const q=ppl.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),s=q.filter((x,i)=>old[x]===rest[i]).length;if(s<bs){bs=s;best=q}}
  g.at[A(to)]=g.mi;rest.forEach((k,i)=>g.at[A(k)]=best[i]);g.pos=to;(g.wn||=[]).push(to);const n=g.line[g.at.DH],o=g.ace;if(n!==o){const i=g.inn-1,r=g.th;if(i>(g.pi||0)||r>(g.pr||0))mark(g,o,0,0,0,0,0,0,i-(g.pi||0),r-(g.pr||0));g.pi=i;g.pr=r;g.ace=n;g.slp=0}g.acs=g.ace;g.cat=US.indexOf(g.line[g.at.C])}
function wind(g){if(!rl(g).wind)return;g.mi??=g.pos==='P'?g.at.DH:g.at[g.pos]??g.at.SS;if(g.half&&!blown(g)){flash('大風吹！','對手的守備全部換位置');g.news.push('大風吹，對手的守備全部換位置');return}
  if(blown(g))g.pos=pick(PO.filter(p=>p!==g.pos&&!/^[PC]$/.test(p)));else mixUp(g);const me=g.line[g.mi];
  if(blown(g)){flash(me+'被吹到'+TEAMS[g.opp].s+'！','這半局你幫他們守'+PZ[g.pos]);g.news.push('大風把'+me+'吹到'+TEAMS[g.opp].s+'，這半局幫他們守'+PZ[g.pos]+'，對手的'+foe(g,rnd(0,8)|0)+'被吹來我們這邊')}else{flash('大風吹！','全隊換位！你是'+me+'，這半局守'+PZ[g.pos]);g.news.push('大風吹，'+me+'被吹去守'+PZ[g.pos])}}
// 直接帶過一個打席，兩隊都能用
function quickPA(g){const h=g.half,w=h?g.line[g.ord%9]:foe(g,g.oo%9),p=pitOf(g),q=Math.random();if(q<.68){g.outs++;const x=pick(['三振','滾地球出局','飛球出局']);if(h)mark(g,w,0,0,0,0,0,0,0,0,1,0);pa(g,h,w,p,x==='三振'?'k':'out',1,0);g.news.push(w+x)}else if(q<.76){const c=force(g,w);if(h&&c.length)mark(g,w,0,0,c.length);pa(g,h,w,p,'bb',0,c.length);runs(g,h,c,p);g.news.push(w+'保送')}
  else{const n=q<.91?1:q<.97?2:4,c=adv(g,n,w);if(h)mark(g,w,1,n>3?1:0,c.length,0,0,0,0,0,1,1);pa(g,h,w,p,['','1b','2b','','hr'][n],0,c.length);runs(g,h,c,p);g.news.push(w+['','一壘安打','二壘安打','','全壘打'][n])}if(h)g.ord++;else g.oo++;fin(g)}
function blowNow(){const g=Z.G;busy=0;while(g.outs<3&&!walked(g)){if(g.half&&(g.outs>=1+(g.tn||0)||(g.tn||0)<4&&Math.random()<.45))break;quickPA(g)}
  if(walked(g))return next();if(g.outs>=3)return turn();save();sky(g,0);
  const fp=g.pos,inn=!!X.IPOS[fp],B=g.bases,who=g.line[g.ord%9],f=inn?Object.keys(X.ITYPES).filter(k=>k!==g.last&&X.fits(k,B)&&!(g.outs>1&&/^(dp|bunt|pop)$/.test(k))):Object.keys(X.TYPES).filter(k=>k!==g.last),k=wpick(f);if(inn){opt.ipos=fp;opt.side='in'}else{opt.pos=fp;opt.side='out'}g.last=k;X.sideUI();const o=names(g);
  X.field({k,inn:g.inn,us:g.th,opp:g.us,outs:g.outs,bases:[...B],tn:[o[1],o[0]],hf:hf(g),rl:rl(g),dz:g.dz||0},g.inn+' 局'+hf(g)+'，你在幫'+o[1]+'守備'+(g.news.length?'、'+g.news.slice(-2).join('、'):''),'你守'+PZ[fp]+'，打者是我們的'+who+'。'+(GU?'':'抓到一個出局有 '+CFG.money.wind+' 元。')+(g.sus?'他們懷疑你放水，懷疑度 '+g.sus+'%，滿了會動手。':''),S=>{
    const pit=foeP(g),q=S.play,b=q.mv.find(m=>!m[0])?.[1]??0,n=Math.max(0,S.outs-g.outs),err=q.eu||q.et!==undefined?1:0,nm=f=>f?g.rn[f-1]:who,sc=q.mv.filter(m=>m[1]>3).slice(0,q.runs).map(m=>[nm(m[0]),err]),e=q.hr?'hr':!b?'out':err?'er':q.inf&&n&&!q.ca?'fc':['','1b','2b','3b','hr'][b],hit=['1b','2b','3b','hr'].includes(e)?1:0,N=[0,0,0];
    pa(g,1,who,pit,e,n,err?0:sc.length);runs(g,1,sc,pit);mark(g,who,hit,e==='hr'?1:0,err?0:sc.length,0,0,0,0,0,1,hit);for(const[f,t]of q.mv)if(t>0&&t<4)N[t-1]=nm(f);g.rn=N.map((x,i)=>S.bases[i]?x||'?':0);
    const Y=CFG.spy,s0=g.sus||0,d=n?Y.out:(S.sum.run<4?Y.lazy:0)+(err&&q.eu?Y.err:0);g.sus=cl(s0+d,0,100);const lazy=g.sus>=100;g.us=S.opp;g.outs=S.outs;g.bases=S.bases;g.ord++;g.tn=(g.tn||0)+1;g.n++;g.dz=0;g.st.bl=(g.st.bl||0)+n;g.news=n?['幫對手抓到 '+n+' 個出局'+(GU?'':'，獎金 '+n*CFG.money.wind+' 元')]:[];if(d>0)g.news.push(o[1]+'懷疑你放水');if(!lazy)return next();g.sus=Y.left;
    fin(g);save();const me=g.line[g.mi]||g.line[0];X.toast('他們說你放水！',[o[1]+'的人圍過來了，隊友衝來救你'],1500);DL.rumble([me,...g.line.filter(x=>x!==me)].slice(0,6),TEAMS[g.opp].r.slice(0,6),o,r=>{mark(g,me,0,0,0,r.win?3:r.tie?0:-1,0,0);g.st.win+=r.win?1:0;g.dz=r.win||r.tie?0:1;if(!r.win&&!r.tie){g.us--;g.from--;g.pnl=[(g.pnl?.[0]||0)+1,g.pnl?.[1]||0];flash('打輸了！',o[0]+'扣 1 分')}g.news=[r.win?'被說放水，還打贏了':r.tie?'被說放水，打成平手':'被說放水又打輸，'+o[0]+'扣 1 分，你也頭暈了'];next()},{wind:1})})}
// 觀眾點菜：每局開始前抽 3 種沒用過的，看觀眾喊哪一種最大聲
function menuGo(){const g=Z.G,L=spOf(g).menu.filter(k=>SP[k]&&!(g.mu||[]).includes(k)).map(k=>[Math.random(),k]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1]);busy=0;save();
  X.scenes.menu({inn:g.inn,list:L.map(k=>({n:SP[k].n.replace(/日$/,''),d:MD[k]}))},i=>{const k=L[i];g.mn=k;g.mnI=g.inn;(g.mu||=[]).push(k);g.s0=0;g.db=[1,1];g.news.push('觀眾點了'+SP[k].n.replace(/日$/,'')+'，'+MD[k]);onBase(g);dress();next()})}
const MD={1:'沒有主審，守備的隊自己判',2:'看台上接到球也算出局',3:'球變成三倍大，會從手套彈出來',7:'先動手的隊扣 1 分',8:'兩隊各能加倍一次',10:'一好一壞開始，兩隊都不能盜壘',11:'只有全壘打能得分，其他方式回本壘就出局',13:'半局開始一、二壘有人',15:'關燈，只有球具發光'};
// 一個打席的結果直接套用。t 是要寫在下一張卡片的話
function applyPA(g,e,t){const h=g.half,w=h?g.line[g.ord%9]:foe(g,g.oo%9),p=pitOf(g),n={'1b':1,'2b':2,hr:4}[e],u0=h?g.us:g.th;let c;if(!n&&e!=='bb'){g.outs++;pa(g,h,w,p,e,1,0)}else{c=n?adv(g,n,w):force(g,w);pa(g,h,w,p,e,0,c.length);runs(g,h,c,p);g.how=n>3?'hr':n?'hit':'bb'}
  if(h){g.ord++;if(n)g.st.h++;if(n>3)g.st.hr++}else{g.oo++;g.tn=(g.tn||0)+1}const r=(h?g.us:g.th)-u0;g.n++;g.rdy=0;g.news=[w+({k:'三振',bb:'保送',out:'被接殺','1b':'一壘安打','2b':'二壘安打',hr:'全壘打'}[e])+(r?'，得 '+r+' 分':'')]}
const SC=g=>({inn:g.inn,hf:hf(g),us:g.us,th:g.th,outs:g.outs,tn:names(g),top:g.inn+' 局'+hf(g)+(g.news.length?'，'+g.news.slice(-3).join('、'):''),on:X.basesT(g.bases)});
const fin=g=>{settle(g);bank(g);lead(g);if(!g.erl&&few(g)&&bot(g)&&up(g)){g.erl=1;g.news.push((g.half?'我們':'對手')+'已經超前，但要打滿 '+rl(g).min+' 個出局才結束')}};
let flT=0;function flash(a,b,d){if(!on)return;flB.classList.toggle('swf',!!d);flB.innerHTML='<b></b><span></span>'+(d||'');flB.firstChild.textContent=a;flB.children[1].textContent=b;flB.hidden=true;void flB.offsetWidth;flB.hidden=false;clearTimeout(flT);flT=setTimeout(()=>flB.hidden=true,d?3400:2600)}
// 這一球的球場狀況，air 是 1 時球會飛起來，才輪得到飛機經過。回傳要告訴玩家的話
function sky(g,air){const p=parkOf(g),e={...p};let s='';if(p.wd){if(g.wi!==g.inn){const a=rnd(0,6.28);g.wi=g.inn;g.wv=[+(Math.cos(a)*p.wd).toFixed(2),+(Math.sin(a)*p.wd).toFixed(2)]}e.w=g.wv}if(e.w)s=windT(e.w);if(p.wob){if(air&&g.pl8!==g.inn&&Math.random()<.4){g.pl8=g.inn;s='飛機剛好飛過，飛球會晃'}else e.wob=0}if(rl(g).glow)e.fog=0;X.env?.(YR.env(g,e));if(rl(g).hro&&g.bases.every(x=>x))s=(s?s+'。':'')+'滿壘了，再有人上壘又不是全壘打，三壘跑者就會被擠回本壘出局';return s?[s]:[]}
// 固定位置時，這個打席是不是一定要輪到你：每半局至少 min 次
const must=g=>(g.tn||0)<PQ.min*(xbk(g)?3:1)&&g.outs+(g.bk||0)>=1+(g.tn||0),yours=g=>(g.tn||0)<PQ.max*(xbk(g)?3:1)&&Math.random()<[PQ.sh[g.pos]||.4].flat().at(g.pos==='C'&&!g.bases.some(x=>x)?0:-1);
// 沒有打向你的球，由隊友處理
function mates(g,w,p){const q=Math.random(),M=PQ.mate,o=(rl(g).def||M.out)-(Z.str[g.opp]-.5)*.2-(dzOn(g)?.12:0)-(g.pail?.1:0)+YR.mate(g);if(q<o){if(slipUp(g,w,p))return;g.outs++;pa(g,0,w,p,'out',1,0);g.news.push(w+pick(['滾地球出局','飛球出局']));return}const n=q<o+M.b1?1:2,c=adv(g,n,w);pa(g,0,w,p,n+'b',0,c.length);runs(g,0,c,p);g.how='hit';g.news.push(w+(n>1?'二壘安打':'一壘安打'));dzHit(g,.5)}

/* ==================== 一場比賽 ==================== */
const newGame=(o,po,aw)=>({opp:o,po,aw,inn:1,half:aw,outs:0,bases:[0,0,0],us:0,th:0,from:0,ls:[[],[]],ord:0,oo:0,line:US.slice(0,9),bench:US.slice(9).filter(n=>posOf(0,n)!=='P'),at:{...AT0},k:turnNo(),ace:staff(0,turnNo())[0],pen:staff(0,turnNo()).slice(1),out:0,cat:0,rage:0,fix:0,hbp:0,n:0,used:[],fld:{n:0,err:0,errN:-9},news:[aw?'客場，先攻後守':'主場，先守後攻'],st:{h:0,hr:0,win:0,great:0,fn:0,fp:0},hrs:{},sx:[{},{}],rn:[0,0,0],ue:[]});
// 帶過的打席：w 是打者，回傳得分的人（給統計用）
// 全壘打才得分日：三壘的人被擠回本壘就出局，其他人停在該停的壘包（規則在 duel.js 的 hold）
const hrAdv=(g,mv,w)=>{const R=[w,...g.rn],[h,o]=DL.hold(g.bases,mv);g.bases=[0,0,0];g.rn=[0,0,0];for(const f in h)if(h[f]<4){g.bases[h[f]-1]=1;g.rn[h[f]-1]=R[f]}if(o){g.outs=Math.min(3,g.outs+1);gx(g,g.half?1:0,pitOf(g),{o:1});g.news.push(R[3]+'從三壘被擠回本壘出局')}return[]};
/* 板球日：踩到幾個壘包就得幾分，壘上不留人 */const rnAdd=(g,n,w)=>{g[g.half?'us':'th']+=n;return Array.from({length:n},()=>[w])};
const force=(g,w)=>{if(rl(g).rnd)return rnAdd(g,1,w);if(rl(g).hro&&g.bases.every(x=>x))return hrAdv(g,{0:1,1:2,2:3,3:4},w);const B=g.bases,R=g.rn,k=g.half?'us':'th',sc=[];if(B[0]&&B[1]&&B[2]){g[k]++;sc.push([R[2]]);R[2]=R[1];R[1]=R[0]}else if(B[0]&&B[1]){B[2]=1;R[2]=R[1];R[1]=R[0]}else if(B[0]){B[1]=1;R[1]=R[0]}B[0]=1;R[0]=w;return sc};
const adv=(g,n,w)=>{if(rl(g).rnd)return rnAdd(g,n,w);if(n<4&&rl(g).hro)return hrAdv(g,n>1?{0:2,1:3,2:4,3:4}:{0:1,1:2,2:Math.random()<.5?4:3,3:4},w);const B=g.bases,R=g.rn,k=g.half?'us':'th',u0=g[k];let sc;if(n>3){g[k]+=1+B[0]+B[1]+B[2];g.bases=[0,0,0];g.rn=[0,0,0];sc=[R[2],R[1],R[0],w]}else if(n===2){g[k]+=B[2]+B[1];g.bases=[0,1,B[0]];g.rn=[0,w,R[0]];sc=[R[2],R[1]]}else{const h=B[1]&&Math.random()<.5;g[k]+=B[2]+(h?1:0);g.bases=[1,B[0],h?0:B[1]];g.rn=[w,R[0],h?0:R[1]];sc=[R[2],h?R[1]:0]}/* 再見安打只算到超前那一分 */const o=g.half?'th':'us';if(n<4&&!rl(g).swap&&u0<=g[o]&&walked(g))g[k]=g[o]+1;return sc.filter(Boolean).slice(0,g[k]-u0).map(x=>[x])};
const mark=(g,n,...v)=>plus(g.pl||={},n,v),glove=(g,n,p)=>mark(g,n,0,0,0,0,1,p);
// 守備位置對應打線的第幾個，DH 是指定打擊
const AT0={C:0,'1B':1,'2B':2,SS:3,'3B':4,LF:5,CF:6,RF:7,DH:8};
// 舊存檔打到一半的比賽是 12 人名單，換成 22 人；已經被驅逐的人不能回來
function grow(g){if(!g||g.at)return;const on=n=>g.line.includes(n)||g.bench.includes(n)||n===(g.ace||ACE),gone=US.slice(0,12).filter(n=>!on(n));g.ace||=ACE;g.k=turnNo();g.at={...AT0};g.cat=US.indexOf(g.line[0]);g.out=Math.min(CFG.out,gone.length);
  const free=US.filter(n=>!g.line.includes(n)&&n!==g.ace&&!gone.includes(n));g.bench=free.filter(n=>posOf(0,n)!=='P');g.pen=free.filter(n=>posOf(0,n)==='P')}
// 有人被驅逐：同位置的替補上場；替補正在當指定打擊就由他去守，再換一個人來打；都沒有就找內野或外野的人
const zone=p=>/F$/.test(p)?1:0;
function rel(S,o){const i=S.line.indexOf(o),B=S.bench;if(i<0)return o;const p=Object.keys(S.at).find(k=>S.at[k]===i),d=S.at.DH;let j=B.findIndex(n=>posOf(0,n)===p);
  if(j<0&&p!=='DH'){if(posOf(0,S.line[d])===p){S.at[p]=d;S.at.DH=i;j=0}else j=B.findIndex(n=>zone(posOf(0,n))===zone(p))}
  return S.line[i]=B.splice(Math.max(0,j),1)[0]}
// 對手第 j 棒被驅逐，由同位置的替補上場；no 是不能上的人
const relF=g=>(j,no)=>{const r=TEAMS[g.opp].r,ok=n=>!no.includes(n)&&posOf(1,n)!=='P',L=r.slice(9).filter(ok);return L.find(n=>posOf(1,n)===F8[j])||L[0]};
// half 是 1 表示我們打擊。主場先守後攻，客場先攻後守；bot 是下半局，up 是先攻隊打完後主隊已經領先，或主隊在下半局超前
const bot=g=>g.aw?!g.half:!!g.half,hf=g=>bot(g)?'下':'上',btm=g=>(g.aw?1:0)^(rl(g).swap?1:0),up=g=>g.inn>=lastI(g)&&(btm(g)?g.th>g.us:g.us>g.th),/* 一局決勝日：後攻隊超前了也要打滿 rl.min 個出局才結束 */few=g=>!!rl(g).min&&g.inn===1&&(g.bk||0)+g.outs<rl(g).min,walked=g=>bot(g)&&up(g)&&!few(g);
const names=g=>[team(0).s,TEAMS[g.opp].s],foe=(g,i)=>g.sub?.[i%9]||TEAMS[g.opp].r[i%9],hits=(g,y=YR.hits(g))=>DL.HIT.map((h,i)=>({...h,n:foe(g,i),p:h.p+(Z.str[g.opp]-.5)*.2+y,r:cl(h.r+(club(g.opp).r||0)),t:cl(h.t+(club(g.opp).tp||0))}));
// 對手今天的投手：先發、後援，被驅逐或打到退場就輪到備用的
const foeN=g=>Math.max(g.inn>2?1:0,g.hk||0),foeP=(g,x=0)=>{const p=staff(g.opp,g.k),f=(+g.fix||0)+x,b=foeN(g);return p[Math.min(5,f?Math.max(1,b)+f:b)]};
function arm(g){const n=foeP(g),a=DL.ARMS[(g.opp+pens(g.opp).indexOf(n))%DL.ARMS.length],s=Z.str[g.opp]-.5,t=club(g.opp);return YR.arm(g,{...a,n,v:a.v*(1+s*.18)*(t.v||1),c:a.c+s*.18+(t.c||0),t:cl(a.t+(t.tp||0)),w:t.ch?{...a.w,change:(a.w.change||0)+t.ch}:a.w})}
// 換投手，投到第 i 局結束為止的局數和失分記在下來的人身上
function relay(g,i){const o=g.ace;mark(g,o,0,0,0,0,0,0,i-(g.pi||0),g.th-(g.pr||0));g.pi=i;g.pr=g.th;g.ace=g.pen.shift();g.slp=0;g.heat=0;return'換'+g.ace+'上來投'}
// 危機換投（pen.js），兩隊都會。特殊賽、明星賽和生涯借用的比賽規則不一樣，照原本的換法
function hook(g){if(GU||SG||spOf(g)||g.outs>=3||!window.PEN)return;if(g.half){const w=!g.fix&&foeN(g)<2&&PEN.see(g,1,foeP(g),{last:lastI(g)});if(w){g.hk=foeN(g)+1;PEN.did(g,1);g.rage=0;g.news.push(PEN.say(w,foeP(g),'對手教練'))}}else if(g.pen.length>1){const w=PEN.see(g,0,g.ace||ACE,{last:lastI(g)});if(w){relay(g,g.inn-1+g.outs/3);PEN.did(g,0);g.hki=g.inn;g.news.push(PEN.say(w,g.ace,'教練'))}}}
function next(){const g=Z.G;game0(g);fin(g);fightIn(g);if(g.inn>=lastI(g)&&g.us<g.th)g.bh=1;/* 最後一局落後過，贏了就是逆轉 */save();if(g.fan)return fanGo();if(spOf(g)?.menu&&g.mnI!==g.inn)return menuGo();if(walked(g)){g.walk=1;if(g.erl)g.how='';return finish()}if(g.outs>=3)return turn();hook(g);if(AG||GU&&!guIn(g))return roll(1);if(rl(g).swap&&!g.swt?.[g.half?1:0])return swTip(g);if(rl(g).zero&&g.half&&g.rzA===0)return raiseGo(g);const bl=blown(g);if(bl!==wasB){wasB=bl;dress()}if(GU&&g.half&&!bl&&g.line[g.ord%9]!==GU.me)return roll(0);bl?blowNow():g.half?batNow():fieldNow()}
let wasB=false,AG=0;// AG 是 1 的時候整場交給隊友打完
function turn(){const g=Z.G,L=rl(g),me=scr(g);let r=g[me]-g.from,wn='';g.pail=0;if(L.zero){const d=r>0?(g.rz&&g.inn>=L.load?1:0):-L.zero-(g.rz?1:0);if(r<=0)g.pail=1+pick([0,1,2,3,6,7,8]);r+=d;g[me]+=d;if(!g.half)g.pr=(g.pr||0)+d;if(d>0)wn='加碼成功，多送 1 分'}g.ls[me==='us'?0:1].push(r);if(L.swap){g.vb=[0,0,0];g.vr=[0,0,0]};g.outs=g.bk=0;g.dz=0;g.dzr='';g.bases=[0,0,0];g.rn=[0,0,0];g.ue=[];g.same=g.rdy=g.tn=0;
  const b=bot(g);
  // 贏一局得一分：前兩局的比分是這一局的得分，打完換成積分；第三局從積分接著算
  if(b&&early5(g)){const d=Math.sign(g.us-g.th),p=g.pt||=[0,0],go=g.inn+1>=L.pt,t0=g.th;if(d)p[d>0?0:1]++;wn=d>0?'這局我們贏，拿 1 分':d<0?'這局對手贏，拿 1 分':'這局平手，都沒有分';g.us=go?p[0]:0;g.th=go?p[1]:0;g.pr=(g.pr||0)+g.th-t0;g.ld=0;g.inn++}
  else{if(b?g.inn>=lastI(g)&&g.us!==g.th||!g.po&&g.inn>=CFG.extra:up(g))return finish();if(b)g.inn++}
  g.news=[me==='us'?(r>0?'我們這局得 '+r+' 分':'我們沒有得分'+(r?'，扣 '+-r+' 分':'')):r>0?'對手這局得 '+r+' 分':'對手沒有得分'+(r?'，扣 '+-r+' 分':'')];if(wn)g.news.push(wn);g.half=g.half?0:1;
  g.from=g[scr(g)];if(g.half){g.news.push(g.aw?'客場觀眾在噓你':'主場觀眾幫你加油');if(!g.fix&&g.inn===3)g.rage=0}else{if(g.inn>1&&g.inn%2&&g.pen.length&&!(g.hki>=g.inn-1)/* 上一局才換過就不再換 */&&!(GU&&g.ace===GU.me))g.news.push(relay(g,g.inn-1+(L.inn?2:0)))}
  if(g.pail){const P=['一壘手','二壘手','三壘手','游擊手','','','左外野手','中外野手','右外野手'][g.pail-1];flash(g.half?'對手戴水桶！':'全隊戴水桶！',g.half?'對手沒得分，他們的'+P+'戴著水桶守備':'剛才沒得分，這半局全隊戴著水桶守備');g.news.push(g.half?'對手的'+P+'戴著水桶守備，往那邊打':'全隊戴著水桶守備')}
  wind(g);onBase(g);next()}
function side(s){opt.side=s;X.sideUI()}
// 每個打席用複本打，中途離開時換人和驅逐才不會先算進去
const men=g=>{const b=[...g.bench];return{...spD(g),ub:{k:'sea',l:UMPD.list(Z,'pro'),c:UMPD.book(Z,store),q:UMPD.tally(Z)},fx:fxOf(g),aw:g.aw?1:0,tk:TALK.TEAM[TEAMS[g.opp].f],...!SG&&g.opp===rv()?{riv:1,rvl:RVK[Z.rvw?.k]?.q}:{riv:0},...YR.men(g),hf:hf(g),wl:g.aw&&g.inn>=lastI(g)&&!rl(g).swap&&!few(g),line:[...g.line],bench:b,spare:b,at:{...g.at},pen:[...g.pen],out:g.out,max:CFG.out,rel,relF:relF(g),mob:g.mob||0,gone:[...(g.gone||[])],sub:{...(g.sub||{})},used:[...g.used],rn:[...g.rn]}},back2=(g,S)=>{g.mob=S.mob;for(const k of['line','bench','at','pen','out'])g[k]=S[k];g.cat=US.indexOf(g.line[g.at.C]);for(const[n,v]of S.uj||[]){mark(g,n,0,0,0,0,0,0,0,0,0,0,v);if(v>0)g.st.uk=(g.st.uk||0)+1}for(const[n,v]of S.bj||[])mark(g,n,0,0,0,v);if(S.uw)g.st.uw=(g.st.uw||0)+S.uw;spB(g,S)};
/* 新手教學：這個位置第一次輪到你時先教，教完回來打同一個打席。特殊賽、明星賽和練習不教，規則不一樣 */
let TW='';const teach=(k,f)=>{const g=Z.G;if(GU||SG||RZ||spOf(g)||g.dz||!X.teach?.(k,()=>{TW=k;f()}))return false;busy=1;toast('');return true};
function batNow(){if(teach('bat',batNow))return;TW='';const g=Z.G,a=arm(g);side('bat');busy=0;cheer(.4);const sk=sky(g,1);
  const[pw,gl]=byD(CFG.bat);const ld=cl(g.us-g.th,-3,8);const yb=YR.bat(g,g.line[g.ord%9]);DL.sea({pw:yb.pw*pw*(1-ld*.012)*(club(g.opp).pw||1),gl:gl*(dzOn(g)&&dnOf(g)===undefined?.88:1)*(rl(g).wind?.96:1)*(club(g.opp).gl||1)*(1+(Z.str[g.opp]-.5)*.2+ld*CFG.lead),inn:g.inn,us:g.us,opp:g.th,outs:g.outs,bases:[...g.bases],ord:g.ord,...men(g),eye:yb.eye,legs:yb.legs,...(yb.rl?{rl:yb.rl}:{}),rage:g.rage,hbp:g.hbp,slip:g.slip||0,dug:g.dug,uf:g.uf||0,n:g.n,arm:g.fix?{...a,s:'臨時上場，控球很差',v:1.04,c:.42}:dnOf(g)===4?{...a,n:foeP(g,1),s:'臨時上場，控球很差',c:.42}:a,wo:!g.aw&&g.inn>=lastI(g)&&!rl(g).swap&&!few(g),wild:foeP(g,1),wild2:foeP(g,2),hits:hits(g),them:TEAMS[g.opp].r,trash:TEAMS[g.opp].t,tn:names(g),tot:n=>[0,1,2,8,9].map(i=>(Z.pl?.[0]?.[n]?.[i]||0)+(g.po?0:g.pl?.[n]?.[i]||0)),po:g.po,fine:fineN(),news:[...g.news,...sk]},(S,A)=>{const t0=S.st,rbi=Math.max(0,S.us-g.us+(S.pn?.[0]||0)-(t0.gift||0)-(A.end==='dp'?A.R.runs:0));/* 暴投回來的分數和雙殺時的得分不算打點 */mark(g,A.who,t0.h||0,t0.hr?1:0,rbi,t0.bp||0,0,0,0,0,...DL.atBat(A));logBat(g,S,A,a,rbi);back2(g,S);
    g.us=S.us;g.th=S.opp;g.outs=S.outs;g.bases=S.bases;g.ord=S.ord;g.rage=S.rage;g.hbp=S.hbp;g.slip=S.slip;g.dug=S.dug;g.uf=S.uf||0;g.used=S.used;g.how=A.wo||A.end;g.fn0=1;if(S.fixArm)g.fix=S.fixArm.n===foeP(g,2)?(+g.fix||0)+2:(+g.fix||0)+1;g.n++;g.news=A.R?.fan?['全壘打被球迷接走，出局']:[];const t=S.st;g.st.h+=t.h||0;g.st.win+=t.win||0;if(t.hr){g.st.hr++;g.hrs[A.who]=(g.hrs[A.who]||0)+1}next()})}
// 大球日你被打暈：這個打席躺在原地，由隊友處理（duel.js 的 koGo）
function koNow(g){side('cat');sky(g);save();DL.sea({inn:g.inn,us:g.us,opp:g.th,outs:g.outs,bases:[...g.bases],ord:g.oo,...men(g),ko:g.dzp??7,cat:g.cat,hbp:g.hbp,n:g.n,arm:{n:g.ace||ACE,v:1,c:.05},hits:hits(g),them:TEAMS[g.opp].r,tn:names(g),po:g.po,fine:fineN(),news:g.news},(S,A)=>{g.tn=(g.tn||0)+1;const h=A.head||'';logDuel(g,S,A,g.ace||ACE);back2(g,S);if(S.opp>g.th)cheer(.8,1);
  g.us=S.us;g.th=S.opp;g.outs=S.outs;g.bases=S.bases;g.oo=S.ord;g.hbp=S.hbp;g.n++;g.news=[A.who+h.replace(/[！…]/g,''),'你站起來了'];g.rdy=g.same=0;next()})}
function fieldNow(){const g=Z.G,s=Z.str[g.opp],Q=odds(g),fp=g.pos;busy=0;if(fp)g.same=0;
  while(!g.same&&!g.rdy&&!g.dz&&!g.fan&&g.outs<3&&!walked(g)){hook(g);if(rl(g).fan&&g.fq!==g.oo){g.fq=g.oo;if(Math.random()<rl(g).fan[2]){g.fan={k:'foul'};break}}if(fp&&must(g))break;const q=Math.random(),w=foe(g,g.oo%9);const p=g.ace||ACE;if(q<Q.k){g.outs++;pa(g,0,w,p,'k',1,0);g.news.push(w+'被三振')}else if(q<Q.k+Q.bb){const c=force(g,w);pa(g,0,w,p,'bb',0,c.length);runs(g,0,c,p);g.how='bb';g.news.push(w+'保送')}else if(q<Q.k+Q.bb+Q.hr*2*s){const c=adv(g,4,w);pa(g,0,w,p,'hr',0,c.length);runs(g,0,c,p);g.how='hr';(g.fh||=[]).push(w);g.news.push(w+'全壘打')}else if(q<Q.k+Q.bb+(Q.hr+Q.b1)*2*s){const c=adv(g,1,w);pa(g,0,w,p,'1b',0,c.length);runs(g,0,c,p);g.how='hit';g.news.push(w+'一壘安打')}else if(fp&&!yours(g))mates(g,w,p);else break;g.oo++;g.dzr='';fin(g)}
  if(g.fan)return next();if(walked(g))return next();if(g.outs>=3)return turn();if(rl(g).big&&g.dz)return koNow(g);const dn=dnOf(g);g.how='';g.rdy=1;save();const tw=TW;TW='';/* 剛教完的那個位置，不重抽 */const B=g.bases,any=B.some(x=>x),who=foe(g,g.oo%9);
  if(tw?tw==='cat':fp?fp==='C':!g.same&&Math.random()<CFG.cat[any?1:0]*(any&&club(g.opp).sb||1)){if(teach('cat',fieldNow))return;side('cat');sky(g);
    return DL.sea({inn:g.inn,us:g.us,opp:g.th,outs:g.outs,bases:[...B],ord:g.oo,...men(g),cat:g.cat,hbp:g.hbp,n:g.n,arm:{n:g.ace||ACE,v:rnd(.97,1.08),c:.05},hits:hits(g),them:TEAMS[g.opp].r,tn:names(g),po:g.po,fine:fineN(),news:g.news},(S,A)=>{g.tn=(g.tn||0)+1;const c0=US[g.cat]||US[0];logDuel(g,S,A,g.ace||ACE);gx(g,0,c0,{ch:Math.max(1,A.vs.length),e:S.st.er,as:S.st.cs,...sgn(S.st.bp)});back2(g,S);glove(g,c0,S.pts);if(S.st.bp)mark(g,c0,0,0,0,S.st.bp,0,0);
      g.us=S.us;g.th=S.opp;g.outs=S.outs;g.bases=S.bases;g.oo=S.ord;g.hbp=S.hbp;g.n++;g.news=[];g.rdy=0;g.same=A.nob&&S.outs<3?1:0;const t=S.st;g.st.win+=t.win||0;g.st.fn++;g.st.fp+=S.pts;g.st.great+=(t.cs||0)+(t.pk||0)+(t.tag||0)+(t.dp||0);next()})}
  // 投手：手滑、驅逐和換投手跟著這場比賽走
  const fre=rl(g).fre&&fp!=='P'&&!g.same&&g.fq!==g.oo&&Math.random()<rl(g).fre;if(fre)g.fq=g.oo;/* 自由心證日：守別的位置時，有些打席也換你來判好壞球 */
  if(fre||(tw?tw==='pit':fp?fp==='P':!g.same&&dn!==4&&Math.random()<(rl(g).dodge?CFG.dodge:CFG.pit))){if(teach('pit',fieldNow))return;side('pit');sky(g);const a0=g.ace||ACE;
    return DL.sea({only:fre?'jdg':0,inn:g.inn,us:g.us,opp:g.th,outs:g.outs,bases:[...B],ord:g.oo,...men(g),me:a0,slip:g.slp||0,dug:g.dgp,uf:g.uf||0,rosin:g.rosin??DL.CFG.pit.rosin,ros:g.rosI===g.inn?1:0,fb:g.fb??3,n:g.n+1,arm:{n:a0,v:GU&&a0===GU.me?GU.v*rnd(.97,1.03):rnd(.97,1.08),c:.05},hits:hits(g),them:TEAMS[g.opp].r,tn:names(g),po:g.po,fine:fineN(),news:g.news},(S,A)=>{g.tn=(g.tn||0)+1;const t=S.st,sp=DL.split(S,A),b0=sp?A.st0.bp||0:t.bp||0,s0=sp?A.st0:t;logDuel(g,S,A,a0);gx(g,0,a0,{ch:sp?A.sb:Math.max(1,A.vs.length),e:s0.er,sl:s0.sl,...sgn(b0)});if(sp)gx(g,0,S.me,{ch:A.vs.length-A.sb,e:(t.er||0)-(s0.er||0),sl:(t.sl||0)-(s0.sl||0),...sgn((t.bp||0)-b0)});back2(g,S);/* 中途被驅逐，後面的守備和打架算替補的 */glove(g,a0,sp?sp[0]:S.pts);if(sp)glove(g,S.me,sp[1]);if(b0)mark(g,a0,0,0,0,b0,0,0);if((t.bp||0)-b0)mark(g,S.me,0,0,0,t.bp-b0,0,0);
      for(const[n,r,o]of S.pout||[]){const i=g.inn-1+((g.bk||0)+o)/3+(rl(g).inn&&g.inn>1?2:0);mark(g,n,0,0,0,0,0,0,i-(g.pi||0),r-(g.pr||0));g.pi=i;g.pr=r}
      Object.assign(g,{us:S.us,th:S.opp,outs:S.outs,bases:S.bases,oo:S.ord,ace:S.me,slp:S.slip,dgp:S.dug,uf:S.uf||0,rosin:S.rosin,fb:S.fb,gone:S.gone,sub:S.sub,news:[],rdy:0,same:A.nob&&S.outs<3?1:0});if(S.ros)g.rosI=g.inn;g.n++;g.st.win+=t.win||0;g.st.fn++;g.st.fp+=S.pts;g.st.great+=(t.cov||0)+(t.pk||0)+(t.bk||0)+(t.ln||0);next()})}
  const inn=tw?tw==='in':fp?!!X.IPOS[fp]:Math.random()<CFG.inf;if(teach(inn?'in':'out',fieldNow))return;g.same=0;const ty=[club(g.opp).ty,parkOf(g).ty,cur(g)?.ty],sk=sky(g,!inn);let k,pos;
  if(inn){opt.ipos=fp||pick(Object.keys(X.IPOS).filter(k=>IDX[k]!==dn));opt.side='in';const f=Object.keys(X.ITYPES).filter(k=>k!==g.last&&X.fits(k,B)&&!(dn===4&&/^(cover|bunt)$/.test(k))&&!(g.outs>1&&/^(dp|bunt|pop)$/.test(k)));k=wpick(f,...ty);pos=X.IPOS[opt.ipos].n}
  else{opt.pos=fp||pick(Object.keys(X.PS()).filter(k=>IDX[k]!==dn));opt.side='out';k=wpick(Object.keys(X.TYPES).filter(k=>k!==g.last&&!(rl(g).rnd&&k==='carom')),...ty);pos=X.PS()[opt.pos].n}
  g.last=k;save();X.sideUI();const last1=xbk(g)?'再一個出局就換場':'兩出局',f=g.fld,/* 板球日多的四個人由板凳上場 */ex=inn?-1:Object.keys(X.PX).indexOf(opt.pos),me=ex<0?g.line[g.at[inn?opt.ipos:opt.pos]]:g.bench[ex]||g.line[g.at.DH];
  const tip=rl(g).rnd?'接到球就拿去砸跑者，趁他還沒踩到下一個壘包。':inn?(g.outs>1?last1+'，抓最有把握的那一個。':B[2]&&!rl(g).hro?'三壘有人，滾地球要想想傳本壘。':B[0]?'一壘有人，滾地球先想雙殺。':'穩穩接住，傳一壘。'):g.outs>1?last1+'，球一打跑者就會跑。':rl(g).hro&&(B[2]||B[1])?'跑者最多只會跑到三壘，別讓球飛過牆。':B[2]?'三壘跑者可能趁高飛球回本壘。':B[1]?'一支安打就可能失分，準備傳本壘。':'先穩穩解決打者。';
  X.field({k,...spD(g),...YR.fld(g,me),inn:g.inn,us:g.us,opp:g.th,outs:g.outs,bases:[...B],tn:names(g),hf:hf(g),fld:f},g.inn+' 局'+hf(g)+(g.news.length?'，'+g.news.slice(-3).join('、'):''),(fp&&rl(g).wind?'你是'+me+'，被吹來守'+pos+'，':fp?'你守'+pos+'（'+me+'），':'換你替'+me+'守'+pos+'，')+'打者是'+who+'。'+(dn!==undefined?DNN[dn]+'暈倒在地上，旁邊的人要幫忙補位。':sk.length?sk[0]+'。':'')+tip,S=>{g.tn=(g.tn||0)+1;glove(g,me,S.pts);logField(g,S,me,who);g.gp=S.play.ca&&k==='rob'?2:S.st.sp?1:0;if(S.opp>g.th)cheer(.8,1);spB(g,S);
    g.us=S.us;g.th=S.opp;g.outs=S.outs;g.bases=S.bases;g.oo++;g.n++;g.rdy=0;g.news=[];g.fld={n:S.n,err:S.err,errN:S.errN,mad:S.mad,madN:S.madN,rush:S.rush,rushN:S.rushN};g.st.fn++;g.st.fp+=S.pts;g.st.great+=S.st.sp+S.st.kill+S.st.dp;S.mob?mob(g,me):next()})}
// 自由心證日亂判太多次，對手衝過來打。打輸的話下一個打者跑比較慢
function mob(g,me){g.ang=0;fin(g);save();DL.rumble([me,...g.line.filter(x=>x!==me)].slice(0,6),TEAMS[g.opp].r.slice(0,6),names(g),r=>{mark(g,me,0,0,0,r.win?3:r.tie?0:-1,0,0);g.st.win+=r.win?1:0;g.dz=r.win||r.tie?0:1;g.news=[r.win?'亂判惹到對手，還打贏了':r.tie?'亂判惹到對手，打成平手':'亂判惹到對手，被打到頭暈'];next()})}
/* 交給隊友：這一個打席或守備直接算結果，all 是整個半局 */
function auto(all){const g=Z.G;if(busy||!g||!X.waiting())return;busy=1;DL.drop();X.enter('play');toast('');$('sit').hidden=true;roll(all)}
// 真的算結果。生涯借特殊賽來打時，隊友的打席也從這裡帶過
function roll(all){const g=Z.G,h=g.half,l=h?1:late(g),Q=YR.auto(g,{...CFG.auto,bb:CFG.auto.bb*(h?1:club(g.opp).bb||1),out:CFG.auto.out-(l-1)*.2}),k=(Z.str[g.opp]-.5)*.2*(h?1:-1);const sq=cur(g)?.q;if(sq){Q.b1*=sq.b1||1;Q.bb*=sq.bb||1;if(sq.hr)Q.b2+=(1-Q.out-Q.bb-Q.b1-Q.b2)*(1-sq.hr)}if(rl(g).def)Q.out=rl(g).def;g.dz=0;g.dzr='';g.news=GU?g.news.slice(-2):[];g.qk=1;
  do{const q=Math.random(),w=h?g.line[g.ord%9]:foe(g,g.oo%9);const p=pitOf(g);if(q<Q.out+k-(dzOn(g)?.12:0)-(g.pail?.06:0)){const x=pick(['三振','滾地球出局','飛球出局']);if(x==='三振'||!slipUp(g,w,p)){g.outs++;if(h)mark(g,w,0,0,0,0,0,0,0,0,1,0);pa(g,h,w,p,x==='三振'?'k':'out',1,0);g.news.push(w+x)}}else if(q<Q.out+k+Q.bb){const c=force(g,w);if(h&&c.length)mark(g,w,0,0,c.length);pa(g,h,w,p,'bb',0,c.length);runs(g,h,c,p);g.how='bb';g.news.push(w+'保送')}else{const n=q<Q.out+k+Q.bb+Q.b1?1:q<Q.out+k+Q.bb+Q.b1+Q.b2?2:4,u0=g.us,c=adv(g,n,w);pa(g,h,w,p,['','1b','2b','','hr'][n],0,c.length);runs(g,h,c,p);g.how=n>3?'hr':'hit';if(h)mark(g,w,1,n>3?1:0,g.us-u0,0,0,0,0,0,1,1);else if(n>3)(g.fh||=[]).push(w);g.news.push(w+['','一壘安打','二壘安打','','全壘打'][n]);if(h){g.st.h++;if(n>3){g.st.hr++;g.hrs[w]=(g.hrs[w]||0)+1}}if(n<3)dzHit(g,.5)}
    if(h)g.ord++;else{g.oo++;g.tn=(g.tn||0)+1}fin(g);g.same=g.rdy=0}while(all&&g.outs<3&&!walked(g));g.qk=0;next()}
function finish(){const g=Z.G,M=CFG.money,ag=AG;AG=0;
  // 全壘打才得分日：打到最後還同分，安打多的隊多拿 1 分
  if(spOf(g)?.rl?.hro&&g.us===g.th&&!g.po){const h=[0,1].map(i=>Object.values(g.sx?.[i]||{}).reduce((a,x)=>a+(x.h||0),0));g.hb=h;if(h[0]>h[1])g.us++;else if(h[1]>h[0]){g.th++;g.pr=(g.pr||0)+1}}
  const w=g.us>g.th,t=g.us===g.th,m=[['出賽',M.base]];const hm=btm(g);if(g.walk)g.ls[hm].push((hm?g.th:g.us)-g.from);else if(g.ls[1-hm].length>g.ls[hm].length)g.ls[hm].push('x');
  // 雙方投手投了幾局：對方打了幾個半局，被再見的半局照出局數算
  const X9=rl(g).inn?2:0,real=l=>{const n=l.filter(x=>x!=='x').length;return n?n+X9:0},ip=real(g.ls[1])-(g.walk&&g.aw?(xbk(g)?3:1)-((xbk(g)&&g.bk||0)+g.outs)/3:0),io=real(g.ls[0]);
  if(GU)return guEnd({us:g.us,th:g.th,w,d:t,t:guT(g),fs:g.fi,note:spR(g)});
  if(SG)return AS.over(g,w,t);if(RZ){R={g,m:[],w,t,others:[]};Z.G=null;back();view='res';render();show('sea');cheer(w?1:.3);return}
  if(w)m.push(['贏球',M.win]);if(w&&g.sp)m.push(['特殊賽贏球',M.sp]);if(t)m.push(['平手',M.tie]);if(g.po&&w)m.push(['季後賽勝利',M.po]);if(g.st.hr)m.push(['全壘打 '+g.st.hr+' 支',M.hr*g.st.hr]);if(g.st.win)m.push(['打贏架 '+g.st.win+' 次',M.win2*YR.win2()*g.st.win]);if(g.st.uk&&YR.won())m.push(['揍裁判改判成功 '+g.st.uk+' 次',YR.won()*g.st.uk]);if(g.st.bl)m.push(['幫對手抓出局 '+g.st.bl+' 個',M.wind*g.st.bl]);if(g.st.great)m.push(['美技 '+g.st.great+' 次',M.great*g.st.great]);
  if(g.st.uw)m.push(['亂揍裁判罰款 '+g.st.uw+' 次',-fineN()*g.st.uw]);Z.money=Math.max(0,Z.money+m.reduce((a,x)=>a+x[1],0));const st=Z.st;if(!g.po){for(const n in g.hrs)st.hr[n]=(st.hr[n]||0)+g.hrs[n];for(const n in g.pl)plus(Z.pl[0],n,g.pl[n]);hurl(Z.pl[0],0,/* 攻守對調日對手的分數不是投手丟的，只算他真的被打回來的分 */rl(g).swap?Object.values(g.sx?.[0]||{}).reduce((a,x)=>a+(x.pr||0),0):g.th-(g.pr||0),Math.max(0,ip-(g.pi||0)),g.ace);const c=foeIn(g,Z.pl,io);for(const n in c.M)gx(g,1,n,c.M[n])}st.fn+=g.st.fn;st.fp+=g.st.fp;st.br+=g.st.win;
  if(g.po){const F=Z.po.r?Z.fpl||={}:{},o=F[0]||={};for(const n in g.pl)plus(o,n,g.pl[n]);const c=foeIn(g,F,io);for(const n in c.M)gx(g,1,n,c.M[n])}
  closeG(g);R={g,m,w,t,ag,others:[]};
  if(g.po){const s=mine(),i=s.a===0?0:1;inPO(()=>tmAdd(0,g.opp,[g.us,g.th],!g.aw));(s.g||=[]).push(i?[g.th,g.us]:[g.us,g.th]);s.w[w?i:1-i]++;for(const o of Z.po.ser)if(o!==s)play1(o);R.ser=[s.w[i],s.w[1-i]];R.dec=won(s);R.last=Z.po.r;if(R.dec>=0)rest()}
  else{const sc=[g.us,g.th];book(0,g.opp,sc);tmAdd(0,g.opp,sc,!g.aw);for(const p of Z.sched[Z.g])if(!p.includes(0)){const s=sim(...p);book(...p,s);duo(...p,s);R.others.push([p,s])}Z.g++;for(const x of YR.after(g,w)){m.push(x);Z.money+=x[1]}if(Z.g>=CFG.games)startPO()}
  Z.G=null;save();const end=()=>{back();view='res';render();show('sea');cheer(w?1:.3)};g.po&&galaOn()?gala(w&&g.walk,1,end):end()}
/* 奪冠慶祝（party.js）：總冠軍和亞軍。打完馬上播，一季結束那一頁可以再看一次。kp 是要不要存大合照 */
const galaOn=()=>X.party&&Z.end&&/champ|run/.test(Z.end.got.join());
function gala(wk,kp,end){const e=Z.end,f=Z.po.ser[0],win=e.ch===0,o=TEAMS[f.a===0?f.b:f.a],oi=f.a===0?f.b:f.a,had=y=>Z.tro.some(q=>q.k==='champ'&&q.y===y),eq=k=>eq0(k)||null;let st=1;while(had(Z.y-st))st++;
  back();dress(0,{c:Z.team.c,l:Z.team.l,o:o.c,ph:Z.eq.park||'',eq:{bat:eq('bat'),glove:eq('glove'),ball:eq('ball'),uni:eq('uni')}});const mv=e.fm?.n||US[2];
  X.party.run({win,hs:false,c:Z.team.c,t:Z.team.n,title:'總冠軍',y:`第 ${Z.y} 季　`,oc:o.c,ot:team(oi).n,st,walk:wk,names:[mv,...US.filter(n=>n!==mv)],me:1,riv:team(rv()).s+'的隊長',mvp:{n:mv,me:1},keep:kp&&win?'sea':''},()=>{dress();end()})}

// 以前拿的總冠軍沒有大合照的，可以補拍。隊名照當季的紀錄，球衣顏色和球員沒有記，用現在的
function lacks(){const P=X.party;if(!P||!Z?.y)return[];const C=Z.tro.filter(t=>t.k==='champ');return P.lack('sea',C.map(t=>{let st=1;while(C.some(x=>x.y===t.y-st))st++;return{win:1,hs:false,title:'總冠軍',y:`第 ${t.y} 季　`,st,names:[],me:1,c:Z.team.c,t:(Z.hist||[]).find(h=>h.y===t.y)?.n||Z.team.n,oc:TEAMS[rv()].c,keep:'sea',wear(){dress(0,{c:Z.team.c,l:Z.team.l,o:this.oc,eq:{}})}}}))}
function regala(){const L=lacks();if(!L.length)return;back();const end=()=>{dress();back();phoN=-1;view='hub';render();show('sea')};X.party.album(L,end)}

/* ==================== 外觀：換顏色、球場、全壘打慶祝 ==================== */
const paint=(o,map)=>o?.traverse(m=>{const a=m.geometry?.attributes.color;if(!a)return;const c0=m.geometry.userData.c0??=a.array.slice(),d=a.array;d.set(c0);for(const[f,t]of map){const F=new T.Color(f),fn=typeof t==='function',P=m.geometry.attributes.position;let K=fn?0:new T.Color(t);for(let i=0;i<d.length;i+=3)if(Math.abs(c0[i]-F.r)+Math.abs(c0[i+1]-F.g)+Math.abs(c0[i+2]-F.b)<.006){if(fn)K=t(P.getY(i/3));d[i]=K.r;d[i+1]=K.g;d[i+2]=K.b}}a.needsUpdate=true});
const caps=[];function letters(l){if(!caps.length)for(const q of[...DG.kit.pool[0],DL.cast.arm[1],DL.cast.mask]){const m=new T.Mesh(new T.PlaneGeometry(.27,.27),new T.MeshBasicMaterial({transparent:true,depthWrite:false}));m.position.set(0,.235,.365);m.rotation.x=-.55;m.renderOrder=3;q.C.add(m);caps.push(m)}
  const map=l&&X.tex(128,128,g=>{g.font='900 96px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=14;g.strokeStyle='#17324a';g.lineJoin='round';g.strokeText(l,64,68);g.fillStyle='#fff';g.fillText(l,64,68)});if(caps[0].material.map)caps[0].material.map.dispose();for(const m of caps){m.visible=!!l;m.material.map=map||null;m.material.needsUpdate=true}}
const hemi=S3.children.find(x=>x.isHemisphereLight),L0={s:sun.intensity,sc:sun.color.clone(),h:hemi.intensity};
const PK=window.makeParks?.({...X,RM:cast.RM});
// k 是自己買的球場（只有主場看得到），f 是對手的隊；打客場時用對手的球場，在 parks.js
function park(k,f){const P=PK?.set(f),l=P?P.l:k,n=l==='night',d=l==='dusk',w=l==='dawn';dome.material.color.set(P?'#ffffff':n?'#25356e':d?'#ffb596':'#ffffff');sun.intensity=n?1.35:L0.s;sun.color.copy(L0.sc);if(n)sun.color.set('#dfe8ff');if(d)sun.color.set('#ffb877');if(w)sun.color.set('#ffdca0');hemi.intensity=n?.95:d?1.35:L0.h;
  cast.RM.forEach((m,i)=>{const c=m.userData.c0??=m.color.clone(),t=PK?.trim(P,i);t?m.color.set(t):m.color.copy(c);if(n&&i!==5)m.color.multiply(new T.Color('#8794c9'));if(d)m.color.multiply(new T.Color('#ffd6bd'))});PK?.view.material.color.set('#ffffff')}
const eq0=s=>{const k=Z?.eq?.[s];return k&&ITEMS[k]};
// 對手顏色和我們太像時，對手改穿深灰色，打架才分得出來
// 商店外觀的顏色：lit 的調亮。bands 是球棒花紋，照高度一段一段上色，one 的整支只排一次
const tint=(s,eq=eq0)=>{const t=eq(s);return t?.c&&(t.lit?t.c.map(NC):t.c)},bands=(eq=eq0)=>{const z=eq('bat')?.z?.map(c=>new T.Color(c)),n=z&&(eq('bat').one?z.length:12);return z&&(y=>z[Math.min(n-1,Math.max(0,(y+.1)/1.03*n|0))%z.length])};
/* 主題獎品的帽子，跟水桶同樣大小：頭的中心在原點、半徑約 .3，臉朝 +z */
const HATS=(()=>{const{bake,sweep,sph,at}=X,mk=P=>{const G=new T.Group();bake(P,.03,G);return G},bar=(p,w=.028)=>sweep(p,w,w,{n:12,m:8}),ringY=(r,y,w)=>at(new T.TorusGeometry(r,w,8,28).rotateX(Math.PI/2),0,y,0);
 return{htMask:mk([[new T.SphereGeometry(.37,20,8,0,Math.PI*2,0,Math.PI*.42).translate(0,.06,0),'#2b323b'],[ringY(.36,.12,.03),'#1d2329'],...[.1,-.04,-.18].map(y=>[bar([[-.34,y,.12],[-.22,y-.01,.36],[0,y-.02,.45],[.22,y-.01,.36],[.34,y,.12]]),'#aebbc6']),...[-.14,.14].map(x=>[bar([[x,.2,.34],[x*1.1,0,.42],[x*.9,-.24,.36]]),'#aebbc6']),[bar([[-.34,.12,.1],[-.32,-.12,.16],[-.16,-.3,.3],[0,-.33,.34],[.16,-.3,.3],[.32,-.12,.16],[.34,.12,.1]],.04),'#39424d'],...[-1,1].map(s=>[at(sph(.09).scale(.5,1.3,1),s*.35,-.02,.06),'#c4472b'])]),
  htChili:mk([[new T.SphereGeometry(.38,22,10,0,Math.PI*2,0,Math.PI*.5).translate(0,.03,0),'#e0281c'],...Array.from({length:13},(_,i)=>{const u=i/12;return[at(sph(.36*(1-u)**.8+.025),.3*u*u,.12+.68*u-.1*u*u*u,-.1*u*u),'#e0281c']}),[ringY(.36,.05,.05),'#3f9a3a'],...Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return[at(sph(.1).scale(.7,.28,1.1).rotateY(Math.PI/2-a),Math.cos(a)*.42,.03,Math.sin(a)*.42),'#57b847']}),[bar([[.2,.2,.26],[.16,.36,.22],[.15,.48,.12]],.022),'#ff9a86',1]]),
  // 雨衣球衣附的雨帽
  htHood:mk([[new T.SphereGeometry(.39,22,10,0,Math.PI*2,0,Math.PI*.5).translate(0,.04,-.01),'#ffd21f'],[at(new T.CylinderGeometry(.41,.56,.1,26),0,.03,-.02),'#ffd21f'],[ringY(.41,.08,.022),'#e0a21c'],[ringY(.555,-.02,.016),'#e0a21c']])}})();
// 全隊頭上戴的東西，第一次用到才做。守備畫面的小人和近看的角色大小不一樣
let hatL=null,hat0=0,hatP=false;/* hatP：強迫取分日沒得分，我們守備時全隊戴水桶，蓋過商店買的帽子 */function hats(k){if(!k&&!hatL)return;if(!hatL){const tm=DL.cast.crew(),A=[];hatL=[];for(const q of[...cast.DEF,...cast.OUTF,...tm[1].F,...tm[0].R])A.push([q.G,1.96,.8]);for(const q of[...DG.kit.pool[0],DL.cast.arm[1],DL.cast.mask,...DL.cast.mates])A.push([q.C,.24,1.3]);
  for(const[p,y,s]of A)for(const[id,o,z,dy]of[['htPail',DL.cast.pail,1.28,p.name==='C'?-.1:-.08],['htBall',cast.ball,p.name==='C'?9.2:9.6,p.name==='C'?-.27:-.18],...Object.entries(HATS).map(([k,o])=>[k,o,1.28,p.name==='C'?-.1:-.08])]){const h=o.clone(true);h.visible=false;h.position.set(0,y+dy,0);h.rotation.set(0,0,0);h.scale.setScalar(s*z);p.add(h);hatL.push([id,h])}}
  for(const[id,h]of hatL)h.visible=id===k}
const near=(a,b,m=.35)=>{const p=new T.Color(a),q=new T.Color(b);return Math.abs(p.r-q.r)+Math.abs(p.g-q.g)+Math.abs(p.b-q.b)<m};
// V 是生涯模式的球隊：c 我們的顏色、l 帽子上的字、o 對手顏色、d 對手深色、aw 客場、f 球場、ph 時段、eq 球棒和手套的顏色
/* 螢光球日：不關燈，而是把所有東西的顏色壓暗，只留球具、壘包、釘鞋和全壘打牆上緣，這樣不用另外打光。
   dim 記住原本的顏色，換裝前先還原。新增的材質不用特別處理，加了會發光的東西才要列進 keep */
const undo2=[],NC=c=>new T.Color(c).multiplyScalar(1.6),INK='#17324a',SKN=['#ffcfa3','#c98f62'],
  // 我們和對手的球具顏色不一樣：手套、手套深色、帽子和頭盔、鞋子、球棒、握把
  NEON=[['#fff23a','#ffb300','#37e6ff','#37e6ff','#8dff5a','#4fd62f'],['#ff8a1e','#ff5a00','#ff4fd0','#ff4fd0','#8dff5a','#4fd62f']].map(l=>l.map(NC)),
  halo=new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide});halo.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.045;')};
// 平常的球場沒有畫投手板，螢光球日才放一塊會亮的
const rubber=new T.Mesh(new T.BoxGeometry(1.1,.1,.3),new T.MeshBasicMaterial({color:NC('#ffe93a')}));rubber.position.set(0,.05,-18.1);rubber.visible=false;X.S3.add(rubber);
// 螢光球日的內野壘線，四個壘包之間都連起來；看台的螢光棒排成一片，中外野正後方留空，打者才看得清楚球
const paths=new T.Group();{const m=new T.MeshBasicMaterial({color:'#8ff5ff'}),B=[[0,0],[19.4,19.4],[0,38.8],[-19.4,19.4]];B.forEach(([x,y],i)=>{const[u,v]=B[(i+1)%4],l=new T.Mesh(new T.PlaneGeometry(Math.hypot(u-x,v-y)-2,.32),m);l.rotation.set(-Math.PI/2,0,Math.atan2(v-y,u-x));l.position.set((x+u)/2,.016,-(y+v)/2);paths.add(l)});paths.visible=false;X.S3.add(paths)}
const stT={value:0},sticks=(()=>{const g=new T.BoxGeometry(.3,1.9,.3);g.translate(0,.95,0);const m=new T.MeshBasicMaterial();m.onBeforeCompile=s=>{s.uniforms.uT=stT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float sw=sin(uT*4.5+instanceMatrix[3].x*.13+instanceMatrix[3].y*.9)*.62;transformed.x+=sw*position.y;transformed.y*=1.-sw*sw*.3;')};
  const n=420,q=new T.InstancedMesh(g,m,n),M=new T.Matrix4(),C=['#ff5fc8','#59e8ff','#9dff5c','#ffd84a','#b98cff'].map(c=>new T.Color(c).multiplyScalar(.75));for(let i=0;i<n;i++){let a;do a=rnd(0,Math.PI*2);while(Math.sin(a)<0&&Math.abs(Math.cos(a))<.16);const up=i%5>2,u=rnd(.05,.95),d=up?16+22*u:1.5+17.5*u,y=up?17.8+15.2*u:4.4+8.1*u;M.makeRotationY(Math.atan2(-Math.cos(a),-Math.sin(a)));M.setPosition((76+d)*Math.cos(a),y+.6,-45+(77+d)*Math.sin(a));q.setMatrixAt(i,M);q.setColorAt(i,C[i%C.length])}
  q.frustumCulled=false;q.visible=false;q.onBeforeRender=()=>{stT.value=performance.now()/1000%600};X.S3.add(q);return q})();
function night(v){while(undo2.length)undo2.pop()();rubber.visible=paths.visible=sticks.visible=!!v;if(!v)return;
  const seen=new Set(),set=(o,k,x)=>{const p=o[k];o[k]=x;undo2.push(()=>o[k]=p)},eqv=(d,i,c)=>Math.abs(d[i]-c.r)+Math.abs(d[i+1]-c.g)+Math.abs(d[i+2]-c.b)<.01;
  const g=tint('glove'),b=tint('bat'),K=l=>l.map(c=>new T.Color(c)),GL=K(['#e0873d',...(g?[g[0]]:[])]),GD=K(['#b8642a',...(g?[g[1]]:[])]),BT=K(['#e8b266',...(b?[b[0]]:[])]),BD2=K(['#c98a3c',...(b?[b[1]]:[])]),SK=K(SKN),IK=new T.Color(INK),CP=K(['#ff5a45','#1d62d8','#b32614']);
  /* t：0 我們、1 對手（兩隊的身體都是實心的，只是暗到看不到，會擋住後面的人和球具）、2 其他東西、3 整個都是球具、4 裁判（全暗）。kind 是 person（守備畫面的小人）或 guy（近看的角色） */
  function gear(m,t,kind){const G=m.geometry,a=G.attributes.color;if(!a||seen.has(G))return;seen.add(G);const now=a.array,was=now.slice(),c0=G.userData.c0||was,P=G.attributes.position.array,N=NEON[t===1?1:0],part=m.parent?.name||'',line=m.material.side===T.BackSide,on=new Uint8Array(now.length/3);
    for(let i=0,k=0;i<now.length;i+=3,k++){const y=P[i+1],ink=eqv(c0,i,IK);let n=null;
      if(GL.some(c=>eqv(was,i,c)||eqv(c0,i,c)))n=N[0];else if(GD.some(c=>eqv(was,i,c)||eqv(c0,i,c)))n=N[1];else if(BT.some(c=>eqv(was,i,c)||eqv(c0,i,c)))n=N[4];else if(BD2.some(c=>eqv(was,i,c)||eqv(c0,i,c)))n=N[5];
      else if(t===3)n=N[2];else if(t===4)n=null;
      else if(kind==='person')n=y>1.768&&!SK.some(c=>eqv(c0,i,c))&&(ink||CP.some(c=>eqv(c0,i,c)))?N[2]:ink&&y<0?N[3]:null;
      else if(kind==='guy')n=part==='C'?N[2]:/^L/.test(part)&&ink?N[3]:/^A/.test(part)&&SK.some(c=>eqv(c0,i,c))?N[0]:null;
      if(n){on[k]=1;const q=line?.45:1;now[i]=n.r*q;now[i+1]=n.g*q;now[i+2]=n.b*q}else{const q=kind?.002:.025;now[i]*=q;now[i+1]*=q;now[i+2]*=q}}
    a.needsUpdate=true;undo2.push(()=>{a.array.set(was);a.needsUpdate=true});
    /* 描邊只留會發光的部分，身體照樣整個畫 */if(kind&&line){const I=G.index,o=[];for(let i=0;i<I.count;i+=3)if(on[I.getX(i)])o.push(I.getX(i),I.getX(i+1),I.getX(i+2));G.setIndex(o);undo2.push(()=>G.setIndex(I))}}
  const all=(o,t,kind)=>o.traverse(m=>{if(m.isMesh)gear(m,t,kind)}),PR=DG.kit.PR,tm=DL.cast.crew(),bodyB=new Set();
  PR.forEach((p,i)=>{all(p,i>3?4:i>1?1:0,'guy');p.traverse(m=>m.geometry&&bodyB.add(m.geometry))});
  for(const q of[...cast.DEF,...cast.OUTF,...tm[1].F,...tm[0].R])all(q.G,0,'person');for(const q of[...cast.RUN,...tm[0].F,...tm[1].R])all(q.G,1,'person');
  {const h=new T.Group();for(const k of['bat','mask'])all(DG.kit.tool(k,h),3)}
  // 描邊換成會發光的，看起來比原本大一圈；兩隊的臉都不畫
  const keepG=new Set(),safe=new Set([cast.RM[1]]),keep=new Set([...cast.lines,...cast.bases,...cast.glow,cast.ball,DL.cast.ball,...DL.cast.over]),deep=new T.Color('#04060d'),mats=new Set();
  for(const o of keep)o.traverse(m=>{if(m.geometry)keepG.add(m.geometry);if(m.material&&!m.material.vertexColors)safe.add(m.material)});
  for(const l of cast.lines){const c=l.material.color.clone();l.material.color.set('#8ff5ff');undo2.push(()=>l.material.color.copy(c));const y=l.scale.y;if(l.geometry.parameters.width>9){l.scale.y=1.8;undo2.push(()=>l.scale.y=y)}}
  for(const q of cast.bases){const c=q.material.color.clone();q.material.color.copy(NC('#ffe93a'));q.scale.setScalar(1.35);undo2.push(()=>{q.material.color.copy(c);q.scale.setScalar(1)})}
  // 全壘打牆的亮線只留兩根界外標竿之間
  X.S3.traverse(o=>{if(o.material===cast.RM[1]){const g=o.geometry;g.setDrawRange(53*6,38*6);undo2.push(()=>g.setDrawRange(0,Infinity))}});
  (function go(o){if(keep.has(o)||o===rubber||o===paths||o===sticks)return;const m=o.material,a=m&&o.geometry?.attributes.color;
    if(a&&keepG.has(o.geometry)){}else if(a){const got=seen.has(o.geometry);if(!got&&m.vertexColors)gear(o,2);if(got&&m.side===T.BackSide&&!m.vertexColors)set(o,'material',halo)}
    else if(o.name==='F'){if(o.parent?.children.some(x=>x.name==='C'&&x.children.some(y=>bodyB.has(y.geometry))))set(o,'visible',false)}
    else if(m?.color&&!safe.has(m)&&!mats.has(m)&&m.depthTest!==false){mats.add(m);const c=m.color.clone();m.color.multiply(deep).addScalar(0);undo2.push(()=>m.color.copy(c))}
    for(const c of o.children)go(c)})(X.S3)}
function dress(off,V){night(0);const eq=V?k=>V.eq?.[k]||null:eq0,Q=V?{eq:{}}:Z,tm=DL.cast.crew(),bw=!off&&Q.G&&blown(Q.G),me=off?null:V?V.c:bw?TEAMS[Q.G.opp].c:Q.team.c,U=!off&&!bw&&eq('uni'),J=U?U.c?.[0]||'#'+new T.Color(me).lerp(new T.Color('#ffffff'),.55).getHexString():0,like=c=>near(c,me)||J&&near(c,J,.6),o0=bw?Q.team.c:!off&&V?V.o:!off&&Q.G?TEAMS[Q.G.opp].c:'#f0432f',o=!off&&like(o0)?['#454a55','#d8dde2','#f07c1a'].find(c=>!like(c)):o0,dk=o===o0&&!off&&Q.G&&!bw?TEAMS[Q.G.opp].d:'#'+new T.Color(o).multiplyScalar(.45).getHexString(),K=(a,...b)=>me?[[a,me],...b]:[],W=J?[['#ffffff',J]]:[],P=DG.kit.PR,g=!off&&tint('glove',eq),b=!off&&tint('bat',eq),bz=!off&&!(Q.G&&rl(Q.G).glow)&&bands(eq),G=g?[['#e0873d',g[0]],['#b8642a',g[1]]]:[],foeC=off?[]:[['#f0432f',o],['#b32614',dk]];
  for(const p of[P[0],P[1]])paint(p,K('#1d62d8',...W));for(const p of[P[2],P[3]])paint(p,foeC);paint(tm[0].F[0].G,foeC);paint(tm[1].R[0].G,foeC);paint(tm[0].R[0].G,K('#1d62d8',...W));paint(tm[1].F[0].G,K('#1d62d8',...W));
  for(const q of[...cast.DEF,...cast.OUTF])paint(q.G,K('#ff5a45',...W));for(const q of cast.RUN)paint(q.G,off?[]:[['#2b5fb0',o]]);/* 有造型的球具先換形狀再上色，螢光球日用原本的 */{const sp=s=>!off&&!(Q.G&&rl(Q.G).glow)&&eq(s)?.m||'';X.shapes.glove(cast.mitt,sp('glove'),'#ff5a45');X.shapes.glove(DL.cast.mitt,sp('glove'),'#1d62d8');X.shapes.bat(DL.cast.club,sp('bat'),'#1d62d8');X.shapes.ball(cast.ball,sp('ball'))}paint(cast.rig,[...K('#ff5a45'),...G]);paint(DL.cast.mitt,[...K('#1d62d8'),...G]);paint(DL.cast.hand,K('#1d62d8'));paint(DL.cast.club,[...K('#1d62d8'),...(b?[['#e8b266',bz||b[0]],['#c98a3c',b[1]]]:[])]);
  {const s=!off&&!(Q.G&&rl(Q.G).glow)&&eq('ball'),c=s&&tint('ball',eq);X.SKIN.bk=s?.b||1;paint(cast.ball,c?[['#ffffff',c[0]],['#ff5a45',c[1]]]:[]);hat0=!off&&!bw&&!(Q.G&&rl(Q.G).glow)&&(Q.eq.hat||Q.eq.uni==='uniWet'&&'htHood');hats(hatP?'htPail':hat0)}
  X.board?.(!off&&!bw&&V?.ad||null);X.squad?.(off||bw?'':V?V.sq&&me:GU?.sq&&!(Q.G&&rl(Q.G).rnd)&&me);/* 生涯請的啦啦隊 */
  letters(off||bw?'':V?V.l:Q.team.l);if(V&&!off){X.fans(V.aw?2:1,V.aw?o:me,V.aw?me:o);park(V.ph||'',V.f||'')}else{const G=!off&&Q.G,rd=!!(G&&rl(G).rnd);X.round?.(rd);const o=G&&TEAMS[G.opp].c;G?X.fans(G.aw?2:1,G.aw?o:me,G.aw?me:o):X.fans(0);park(off||G?.aw?'':Q.eq.park,G?.aw&&!rd?TEAMS[G.opp].f:'');night(!off&&G&&rl(G).glow);if(!off&&eq('fan'))sticks.visible=true}}
const homer=()=>{const e=on&&eq0('hr')?.e;if(!e)return;const d=document.createElement('div');d.className='rain';d.innerHTML=Array.from({length:36},()=>`<i style="left:${rnd(0,98).toFixed(1)}%;font-size:${rnd(20,42)|0}px;animation-delay:${rnd(0,1.4).toFixed(2)}s;animation-duration:${rnd(1.8,3.2).toFixed(2)}s">${pick(e)}</i>`).join('');document.body.append(d);setTimeout(()=>d.remove(),5000)};
const smack=k=>on&&TALK.STYLE[Z?.eq?.talk]?.[k]||[];

/* ==================== 畫面 ==================== */
const css=document.createElement('style');css.textContent=`
#sea{background:#2f8fd0e6;gap:12px;color:#fff;z-index:1}#sea>.box{color:var(--ink);width:min(560px,100%);padding:12px 14px;display:grid;gap:10px}#sea .hd{flex:none;height:96px;max-width:100%;object-fit:contain}#sea .big{width:100%}#sea>.big,#sea>.low{width:min(560px,100%);flex:none}
#sea .tm{display:flex;align-items:center;gap:10px;font-weight:900;font-size:21px;line-height:1.2}#sea .tm small{display:block;font-size:14px;font-weight:700}#sea .tm>span{flex:1;min-width:0}#sea .tm em{font-style:normal;font-size:19px;text-align:right;white-space:nowrap}
.cap{flex:none;vertical-align:middle}#sea .vs{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;text-align:center;font-weight:900;font-size:18px;line-height:1.25}#sea .vs.one{grid-template-columns:1fr}#sea .vs small{display:block;font-size:13px;font-weight:700}#sea .vs b{font-size:30px;font-variant-numeric:tabular-nums}
#sea .tag{justify-self:center;background:var(--ink);color:#fff;border-radius:9px;padding:2px 12px;font-weight:700;font-size:15px;text-align:center}#sea .tag.y{background:var(--sun);color:var(--ink)}
#seaT{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;background:#dfeaf0;border-radius:11px;padding:3px}#seaT button{min-height:44px;background:none;border-radius:9px;font-weight:700;font-size:16px}#seaT button[aria-pressed=true]{background:var(--ink);color:#fff}
#shT{display:flex;flex-wrap:wrap;gap:7px}#shT button{min-height:44px;padding:0 12px;border:3px solid var(--ink);border-radius:12px;background:#fff;font-weight:900;font-size:15px}#shT button[aria-pressed=true]{background:var(--ink);color:#fff}
#sea table{border-collapse:collapse;width:100%;font-weight:700;font-size:15px;font-variant-numeric:tabular-nums}#sea th{font-size:13px;text-align:right;color:#4c6577;padding:2px 5px}#sea td{padding:5px;text-align:right;border-top:2px solid #dfeaf0}#sea td:first-child,#sea th:first-child{text-align:left}#sea tr.me td{background:#fff0b8}#sea tr.cut td{border-top:3px solid var(--red)}#sea .ls td,#sea .ls th{text-align:center;min-width:26px}#sea .ls td:first-child{text-align:left}#sea .ls td:last-child{font-weight:900;font-size:20px}
#sea .tr2 .sp{background:#fff0b8;margin:-4px -6px 2px;padding:6px;border-radius:9px}#sea .tr2 .sp i{display:block;font-style:normal;padding-left:1em;text-indent:-1em}#sea .tr2 .sp i:before{content:'・'}
#spB{position:fixed;z-index:1;right:max(10px,env(safe-area-inset-right,0px));top:calc(62px + var(--st));max-width:112px;padding:2px 8px;background:var(--sun);border:3px solid var(--ink);border-radius:11px;font-weight:900;font-size:13px;line-height:1.3;text-align:center;pointer-events:none}#spB small{display:block;font-size:12px;font-weight:700}#spB small:empty{display:none}
#seaA [data-d]{grid-column:1/-1;order:-1;background:var(--sun)}#seaA [data-d].on{background:var(--red,#ff5a45);color:#fff}#flB.swf{animation-duration:3.4s}#flB.swf svg{display:block;margin:6px auto 0;filter:drop-shadow(0 2px 0 #17324a)}#pail{position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse 47vw 25vh at 50% 46%,#0000 97%,#17324a 98%,#17324a 101%,#8fa3b5 102%,#5d7286 135%,#43566a 200%)}@media(min-aspect-ratio:1/1){#pail{background:radial-gradient(ellipse 27vw 41vh at 50% 50%,#0000 97%,#17324a 98%,#17324a 101%,#8fa3b5 102%,#5d7286 135%,#43566a 200%)}}#swT td:first-child{white-space:nowrap}#swT .big.c{background:var(--paper);color:var(--ink)}#swT{z-index:3;background:#17324ae0}#swT .box{width:min(440px,100%);padding:16px;display:grid;gap:12px;margin:auto}#swT h2{text-align:center;line-height:1.3}#swT table{width:100%;border-collapse:collapse;font-size:17px}#swT td{padding:7px 4px;border-top:2px solid #dfeaf0}#swT p{font-size:16px;line-height:1.5}#swT .big{width:100%}#flB{position:fixed;z-index:3;left:0;right:0;top:44%;text-align:center;pointer-events:none;color:#fff;animation:flb 2.6s both}#flB b{display:block;font-size:34px;font-weight:900;line-height:1.2;-webkit-text-stroke:7px #17324a;paint-order:stroke fill}#flB span{display:inline-block;margin-top:4px;padding:3px 14px;border-radius:12px;background:#17324a;font-weight:900;font-size:17px}@keyframes flb{0%{transform:scale(.4);opacity:0}10%{transform:scale(1.12);opacity:1}18%,85%{transform:none;opacity:1}100%{opacity:0}}
#dzB{position:fixed;left:0;right:0;top:34%;margin:auto;width:190px;height:60px;pointer-events:none}#dzB i{position:absolute;left:80px;top:15px;font-style:normal;font-size:30px;color:#ffd23e;-webkit-text-stroke:2px #17324a;animation:dz 1.6s linear infinite}#dzB i:nth-child(2){animation-delay:-.53s}#dzB i:nth-child(3){animation-delay:-1.06s}@keyframes dz{0%{transform:translate(80px,0)}25%{transform:translate(0,18px) scale(1.25)}50%{transform:translate(-80px,0)}75%{transform:translate(0,-18px) scale(.75)}100%{transform:translate(80px,0)}}
.tr2{display:grid;gap:6px;background:#eef5f8;border-radius:11px;padding:9px 11px}#sea .tr2 p,#sea .tr2 label{display:grid;grid-template-columns:auto 1fr;gap:9px;align-items:baseline;margin:0;text-align:left;font-size:15px;font-weight:500;line-height:1.4}#sea .tr2 label{align-items:center}#sea .tr2 select{min-height:46px;font-size:17px}
#sea .sec{background:var(--sun);color:var(--ink)}#sea .prl{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px}#sea .prl button{min-height:52px;border:3px solid var(--ink);border-radius:14px;background:var(--sun);box-shadow:0 3px 0 var(--ink);font-weight:900;font-size:17px}
#sea h3{margin:4px 0 0;font-weight:900;font-size:18px}#sea p{font-size:15px;font-weight:500}
.it{display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center;font-weight:700;border-top:2px solid #dfeaf0;padding:6px 0}.it i{width:32px;height:32px;border-radius:9px;border:3px solid var(--ink);display:grid;place-items:center;font-style:normal;font-size:16px}.it small{display:block;font-size:13px}.it button{min-height:44px;min-width:86px;border-radius:12px;border:3px solid var(--ink);background:var(--sun);font-weight:900;font-size:15px}.it button:disabled{opacity:.5}.it button.on{background:var(--ink);color:#fff}.hear{padding:0 0 8px 44px}.hear button{min-height:44px;padding:0 14px;border-radius:12px;border:3px solid var(--ink);background:#fff;font-weight:900;font-size:14px}.hear p{margin:6px 0 0;font-weight:700;text-align:left}.hear small{display:inline-block;min-width:52px;font-size:13px}
.ro{width:100%;border-collapse:collapse;font-size:15px}.ro td{border-top:2px solid #dfeaf0;padding:6px 4px;vertical-align:top;text-align:left}.ro td:first-child{font-weight:900;white-space:nowrap;width:4.5em}
.tr{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}.tr div{text-align:center;font-weight:900;font-size:15px;line-height:1.3}.tr small{display:block;font-weight:500;font-size:12px}.tr svg{width:84px;height:84px}.tr .no{opacity:.4;filter:grayscale(1)}
.sw{display:grid;grid-template-columns:repeat(8,1fr);gap:6px}.sw button{aspect-ratio:1;border-radius:50%;border:3px solid var(--ink)}.sw button[aria-pressed=true]{outline:4px solid var(--sun);outline-offset:1px}
#sea input,#sea select{font:inherit;font-weight:900;font-size:20px;min-height:52px;border:3px solid var(--ink);border-radius:13px;background:#fff;color:var(--ink);padding:0 12px;width:100%;min-width:0;user-select:text;-webkit-user-select:text}#sea label{font-weight:700;font-size:15px;display:grid;gap:5px}.nm{display:grid;grid-template-columns:1fr auto;gap:8px}.nm button{min-height:52px;border:3px solid var(--ink);border-radius:13px;background:var(--sun);font-weight:900;padding:0 14px}
#seaA{position:fixed;left:12px;right:12px;margin:auto;bottom:calc(22px + var(--sb));width:min(440px,calc(100% - 24px));display:grid;grid-template-columns:1fr 1fr;gap:10px;z-index:2}#seaA button{min-height:54px;border:3px solid var(--ink);border-radius:15px;background:var(--paper);box-shadow:0 4px 0 var(--ink);font-weight:900;font-size:17px}
.rain{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:3}.rain i{position:absolute;top:-60px;font-style:normal;animation:rain linear both}@keyframes rain{to{transform:translateY(calc(100vh + 120px)) rotate(400deg)}}
#sea .dc{display:grid;justify-items:center;gap:6px;align-content:start}#bdC{position:static;display:block;height:auto;width:min(100%,340px,41vh);aspect-ratio:1;image-rendering:pixelated;touch-action:none;cursor:crosshair;border:3px solid var(--ink);border-radius:13px;background:conic-gradient(#eef4f7 25%,#fff 0 50%,#eef4f7 0 75%,#fff 0) 0 0/24px 24px}#bdN{height:56px;max-width:100%;object-fit:contain}.dt{display:grid;gap:10px;align-content:start}#sea .sw.pl{grid-template-columns:repeat(7,1fr);justify-items:center}.pl button{width:min(100%,42px)}
.tl{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-weight:700;font-size:15px}.tl button{flex:1 0 auto;min-width:44px;min-height:44px;padding:0 8px;display:grid;place-items:center;border:3px solid var(--ink);border-radius:12px;background:#fff;font-weight:900;font-size:15px}.tl button[aria-pressed=true]{background:var(--sun)}.tl button:disabled{opacity:.45}.tl i{display:block;border-radius:50%;background:var(--ink)}
@media(orientation:landscape) and (max-height:560px){#sea>.dz{width:min(860px,100%);grid-template-columns:auto 1fr}#sea .dz h2{display:none}#bdC{width:min(38vw,62vh)}#sea .hd{height:60px}#seaA{bottom:calc(10px + var(--sb))}#seaA.d{grid-template-columns:repeat(3,1fr);width:min(640px,calc(100% - 24px))}#seaA.d [data-d]{grid-column:auto}#flB{top:calc(6px + var(--st));left:310px;right:110px}#flB b{font-size:28px}#flB.swf svg{display:none}#swT .box{padding:10px 16px;gap:6px}#swT h2 br{display:none}#swT h2{font-size:20px}#swT td{padding:4px}}`;document.head.append(css);
const el=document.createElement('div');el.id='sea';el.className='screen';el.hidden=true;$('pick').before(el);const au=document.createElement('div');au.id='seaA';au.hidden=true;au.innerHTML='<button data-a="0">這次交給隊友</button><button data-a="1">快轉這半局</button><button data-d hidden></button>';$('hud').before(au);const bd=document.createElement('div');bd.id='spB';bd.hidden=true;bd.innerHTML='<span></span><small></small>';const flB=document.createElement('div');flB.id='flB';flB.hidden=true;$('hud').before(flB);const dzB=document.createElement('div');dzB.id='dzB';dzB.hidden=true;dzB.innerHTML='<i>★</i><i>★</i><i>★</i>';$('hud').before(bd,dzB);const swT=document.createElement('div');swT.id='swT';swT.className='screen';swT.hidden=true;$('pick').before(swT);
const dbK=au.lastChild,press=()=>{const g=Z?.G;if(!on||busy||!g||!rl(g).dbl||!X.waiting()||!((g.db||=[L5(g),L5(g)])[0]>0))return;g.dbu=g.dbu?0:1;save();cheer(.15)};addEventListener('keydown',e=>{if(e.code==='KeyX'&&!e.repeat)press()});
au.onclick=e=>{const b=e.target.closest('button');if(b)b===dbK?press():auto(+b.dataset.a)};
const rec=i=>{const r=Z.rec[i];return r.w+' 勝 '+r.l+' 敗'+(r.t?' '+r.t+' 和':'')},money=()=>Z.money.toLocaleString('en-US')+' 元';
// 每座獎盃一個造型
const star=(x,y,r,f)=>`<path d="M${Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,q=i%2?r*.45:r;return(x+Math.sin(a)*q).toFixed(1)+' '+(y-Math.cos(a)*q).toFixed(1)}).join('L')}Z" fill="${f}"/>`,
 seam=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><path d="M${x-r*.55} ${y-r*.75}Q${x-r*.05} ${y} ${x-r*.55} ${y+r*.75}M${x+r*.55} ${y-r*.75}Q${x+r*.05} ${y} ${x+r*.55} ${y+r*.75}" fill="none" stroke="#e23b2e" stroke-width="2"/>`,
 ped=(f,w=20)=>`<path d="M${40-w+5} 62H${35+w}L${40+w} 76H${40-w}Z" fill="${f}"/>`,stick=(a,f,g)=>`<g transform="rotate(${a} 40 36)"><path d="M35 9Q35 4 40 4T45 9V26Q45 36 42.500 44V62H37.500V44Q35 36 35 26Z" fill="${f}"/><path d="M36 64H44" stroke-width="5"/><path d="M38.500 10V26" stroke="${g}" stroke-width="2.500"/></g>`;
const ART={
 champ:`<path d="M20 14H8Q7 37 28 40M60 14H72Q73 37 52 40" fill="none" stroke-width="5"/><path d="M17 6H63Q63 42 44 47V56H36V47Q17 42 17 6Z" fill="#ffc93a"/><path d="M24 12Q25 30 32 38" fill="none" stroke="#fff3b8" stroke-width="3"/>${star(41,22,11,'#fff')}<path d="M27 55H53V63H27Z" fill="#ffc93a"/><path d="M20 63H60V77H20Z" fill="#8a4f2a"/><path d="M32 67H48V73H32Z" fill="#ffe28a" stroke-width="2"/>`,
 run:`<path d="M25 50L15 76H65L55 50Z" fill="#7d8794"/><circle cx="40" cy="33" r="28" fill="#dbe4ec"/><circle cx="40" cy="33" r="19" fill="#b3c1cd"/><text x="40" y="42" text-anchor="middle" font-size="26" font-weight="900" fill="#fff" stroke-width="5" paint-order="stroke">2</text>`,
 div:`<path d="M18 5V72" stroke-width="7"/><path d="M18 5V72" stroke="#ffc93a" stroke-width="2.500"/><path d="M21 9L75 29L21 49Z" fill="#ff8a1e"/><path d="M21 17L52 29L21 41Z" fill="#fff2d8" stroke-width="2.500"/>${star(31,29,7,'#d8402f')}<path d="M6 70H32V77H6Z" fill="#8a4f2a"/>`,
 mvp:`<path d="M31 40H49L53 62H27Z" fill="#7a3fd1"/>${star(40,25,23,'#ffc93a')}${ped('#4a2391',24)}<text x="40" y="74" text-anchor="middle" font-size="12" font-weight="900" fill="#fff" stroke="none">MVP</text>`,
 fmvp:`<path d="M40 3L58 20L52 62H28L22 20Z" fill="#8fe3f5"/><path d="M40 3L46 22L43 62H52L58 20Z" fill="#4fb8dc"/><path d="M22 20L46 22L58 20M46 22L43 62" fill="none" stroke-width="2.500"/>${seam(37,39,9)}<path d="M16 62H64V77H16Z" fill="#17324a"/><path d="M22 69.500H58" stroke="#ffc93a" stroke-width="3"/>`,
 avg:`${stick(0,'#ffc93a','#fff3b8')}<path d="M12 40L8 14L25 27L40 8L55 27L72 14L68 40Z" fill="#ff8a1e"/><path d="M12 40H68V48H12Z" fill="#ffc93a"/><circle cx="8" cy="13" r="4" fill="#fff"/><circle cx="40" cy="8" r="4" fill="#fff"/><circle cx="72" cy="13" r="4" fill="#fff"/>${ped('#17324a',24)}<text x="40" y="74" text-anchor="middle" font-size="12" font-weight="900" fill="#fff" stroke="none">.300</text>`,
 hr:`${stick(-38,'#e8a552','#ffd9a0')}${stick(38,'#e8a552','#ffd9a0')}${seam(40,34,14)}${ped('#d92f2f',22)}`,
 hit:`${stick(0,'#c9d6e0','#ffffff')}<path d="M24 50Q14 36 22 20M56 50Q66 36 58 20" fill="none" stroke="#1f9d55" stroke-width="5"/><path d="M20 24L13 20M19 33L11 32M21 42L14 45M60 24L67 20M61 33L69 32M59 42L66 45" stroke="#1f9d55" stroke-width="5"/>${ped('#1f9d55',18)}`,
 rbi:`<path d="M12 8H68V40L40 66L12 40Z" fill="#1d62d8"/><path d="M20 15H60V37L40 55L20 37Z" fill="#fff" stroke-width="2.500"/><text x="40" y="37" text-anchor="middle" font-size="17" font-weight="900" fill="#1d62d8" stroke="none">RBI</text><path d="M24 66H56V77H24Z" fill="#8a4f2a"/>`,
 pit:`<path d="M42 40Q44 56 52 64" fill="none" stroke-width="8"/><path d="M42 40Q44 56 52 64" fill="none" stroke="#1f9d55" stroke-width="3"/>${[0,90,180,270].map(a=>`<path transform="rotate(${a+45} 40 31)" d="M40 31Q22 20 27 8Q33 1 40 9Q47 1 53 8Q58 20 40 31Z" fill="#5fce5a"/>`).join('')}${seam(40,31,11)}${ped('#ffc93a',24)}<text x="40" y="74" text-anchor="middle" font-size="11" font-weight="900" fill="#17324a" stroke="none">好運</text>`,
 win:`${stick(0,'#c9d6e0','#ffffff')}<path d="M8 8H72V46L40 58L8 46Z" fill="#1d62d8"/><path d="M19 18L29 43L40 23L51 43L61 18" fill="none" stroke-width="10"/><path d="M19 18L29 43L40 23L51 43L61 18" fill="none" stroke="#ffc93a" stroke-width="5"/>${ped('#8a4f2a',22)}`,
 so:`<path d="M30 48L22 70L40 62L58 70L50 48Z" fill="#1d62d8"/><circle cx="40" cy="31" r="28" fill="#d92f2f"/><circle cx="40" cy="31" r="21" fill="#fff"/><path d="M33 19V43M49 19L34 32L49 43" fill="none" stroke="#d92f2f" stroke-width="6"/>`,
 sv:`<circle cx="40" cy="32" r="21" fill="none" stroke-width="19"/><circle cx="40" cy="32" r="21" fill="none" stroke="#fff" stroke-width="13"/><circle cx="40" cy="32" r="21" fill="none" stroke="#ff8a1e" stroke-width="13" stroke-dasharray="16.500 16.500" stroke-linecap="butt"/>${seam(40,32,9)}${ped('#17324a',22)}`,
 gold:`<path d="M24 60Q12 50 13 36Q9 28 15 25Q20 24 22 32L20 14Q21 7 27 9L30 24L31 8Q35 2 40 7L41 23L46 9Q52 6 54 13L51 28L57 20Q64 20 62 28Q60 48 50 60Z" fill="#ffc93a"/><path d="M24 36Q36 28 50 36" fill="none" stroke="#b9820f" stroke-width="2.500"/>${seam(37,44,10)}${ped('#17324a',22)}`,
 ump:`<path d="M14 34Q12 6 40 6T66 34L62 50Q54 62 40 62T18 50Z" fill="#39434f"/><path d="M21 29H59V38Q59 53 40 54Q21 53 21 38Z" fill="#f3c79a"/><path d="M27 35L34 41M34 35L27 41M46 35L53 41M53 35L46 41" stroke-width="3"/><path d="M35 48Q40 44 45 48" fill="none" stroke-width="3"/><path d="M21 32H59M22 44H58M40 29V54" fill="none" stroke="#c9d6e0" stroke-width="3.500"/><path d="M27 14L43 22M31 23L39 13" stroke="#ffe9d0" stroke-width="6"/>${ped('#d92f2f',24)}<path d="M33 69L38 73L48 66" fill="none" stroke="#fff" stroke-width="3.500"/>`,
 sb:`<path d="M4 20H20M2 32H16M6 44H18" stroke-width="5"/><path d="M4 20H20M2 32H16M6 44H18" stroke="#35a7e8" stroke-width="2"/><path d="M22 12Q30 8 36 14L40 30Q54 32 66 40Q74 45 72 52H24Q20 30 22 12Z" fill="#35a7e8"/><path d="M22 52H72V58H22Z" fill="#fff"/><path d="M37 24L46 21M40 31L49 27M47 34L54 29" stroke="#fff" stroke-width="3.500"/><path d="M25 20Q32 26 28 44" fill="none" stroke="#ffc93a" stroke-width="4"/><path d="M28 58V62M38 58V62M56 58V62M66 58V62" stroke-width="4"/>${ped('#ffc93a',26)}<path d="M40 64L47 69L40 74L33 69Z" fill="#fff" stroke-width="2.500"/>`,
 asg:`<path d="M22 34L10 74L26 66L34 77L40 48L46 77L54 66L70 74L58 34Z" fill="#1d62d8"/>${star(40,30,28,'#ffc93a')}${star(40,30,14,'#fff')}`,
 brk:`<path d="M14 10H66V46Q66 60 40 66Q14 60 14 46Z" fill="#ffc93a"/><path d="M25 26Q25 19 31 20Q34 16 39 19Q44 16 47 20Q55 20 55 28V40Q55 49 48 50V56H31V50Q25 46 25 38Z" fill="#d92f2f"/><path d="M25 36H40Q44 36 43 30" fill="none" stroke-width="2.500"/><path d="M8 18L2 12M10 32H2M72 18L78 12M70 32H78" stroke-width="4"/>${ped('#39434f',22)}<path d="M30 69H50" stroke="#ffc93a" stroke-width="3"/>`,
 brawl:`<path d="M3 27Q40 40 77 27V51Q40 64 3 51Z" fill="#d92f2f"/><path d="M9 35V48M71 35V48" stroke="#ffc93a" stroke-width="4"/><circle cx="40" cy="43" r="24" fill="#ffc93a"/><circle cx="40" cy="43" r="18" fill="#fff2b8" stroke-width="2.500"/><path d="M29 36Q29 30 34 31Q36 28 40 30Q44 28 46 31Q51 31 51 37V45Q51 51 46 52V56H33V51Q29 48 29 43Z" fill="#d92f2f"/><path d="M29 42H40Q43 42 42 38" fill="none" stroke-width="2.500"/>`};
const troI=k=>`<svg viewBox="0 0 80 80" aria-hidden="true"><g stroke="#17324a" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round">${ART[k]}</g></svg>`;
function table(d){return`<h3>${divN(d)}</h3><table><tr><th>球隊</th><th>勝</th><th>敗</th><th>和</th><th>得失分差</th></tr>${rank(d).map((i,n)=>{const r=Z.rec[i];return`<tr class="${i?'':'me'} ${n===2?'cut':''}"><td>${n+1}　${capI(i,26)} ${team(i).n}</td><td>${r.w}</td><td>${r.l}</td><td>${r.t}</td><td>${r.d>0?'+':''}${r.d}</td></tr>`}).join('')}</table>`}
const spN=n=>!Z.po&&SP[Z.sp?.[n]],stage=n=>spN(n)?'特殊賽':n%5?'':(n===15||n===25)===rv()>5?'宿敵戰':'強敵戰';
// 特殊賽的總分和每局得分加起來不一樣時，說明差在哪裡
const spR=g=>{const x=spOf(g);if(!x)return'';const L=[],[a,b]=g.pnl||[0,0];if(g.pt)L.push('前兩局的積分是 '+g.pt.join('：')+'，加上第三局以後的得分就是總分');if(a)L.push((x.rl?.wind?'幫對手守備時打架輸了，扣 ':'我們先動手，扣 ')+a+' 分');if(b)L.push('對手先動手，扣 '+b+' 分');if(g.hb)L.push('同分比安打，'+g.hb.join('：')+(g.hb[0]===g.hb[1]?'，還是平手':'，多的隊加 1 分'));return`<span class="tag y">${x.n}</span>${L.length?`<p>${L.join('。')}。</p>`:''}`};
// 比賽中右上角的小牌子：這場的特殊規則和目前狀況
/* 強迫取分日的水桶：戴在你頭上，只剩中間看得到 */
const pailB=document.createElement('div');pailB.id='pail';pailB.hidden=true;$('hud').before(pailB);
function badge(){const g=on&&Z?.G,x=g&&spOf(g),pw=!!x&&!!g.pail&&!g.half,v=!!x&&!$('hud').hidden&&!DL.brawl;if(hatP!==pw){hatP=pw;hats(pw?'htPail':hat0)}const pv=v&&pw&&$('sit').hidden&&(/^(in|out)$/.test(opt.side)||!/^(card|res)$/.test(DL.s.phase));if(pailB.hidden===pv)pailB.hidden=!pv;if(bd.hidden===v)bd.hidden=!v;const dz=v&&!!g.dz&&(!g.half||blown(g))&&DL.s.phase!=='hit';if(dzB.hidden===dz)dzB.hidden=!dz;if(!v)return;const L=rl(g),s=x.menu?(g.mnI===g.inn&&SP[g.mn]?.n.replace(/日$/,'')+(L.dbl?' 你 '+(g.db?.[0]??1)+'　對手 '+(g.db?.[1]??1):L.fre?' '+Math.round((g.ang||0)*100)+'%':'')||'點菜中'):L.pt?(early5(g)?'積分 '+(g.pt||[0,0]).join('：')+'，比這局':'每分都算'):xbk(g)?g.erl?'打滿 '+L.min+' 出局':'共 '+L.outs+' 出局':L.zero?g.rz?'加碼中，扣 2':'沒得分扣 1':L.pen?'先動手扣 1':L.hro?'':L.cnt?'一好一壞':L.dodge?'爆頭算兩好球':L.rnd?'沒有界外':L.wind?(blown(g)?g.sus?'被懷疑 '+g.sus+'%':'你在幫對手':g.half?'對手大搬風':(g.line[g.mi]||'你')+'守'+PZ[g.pos]):L.fre?'對手火氣 '+Math.round((g.ang||0)*100)+'%':L.fan?'看台接到算出局':L.dbl?'你 '+(g.db?.[0]??L.dbl)+'　對手 '+(g.db?.[1]??L.dbl):L.swap?(g.half?'對手':'我們')+'得分中，'+((g.vb||[]).some(x=>x)?'跑者在'+(g.vb.every(x=>x)?'滿壘':g.vb.map((b,i)=>b?'一二三'[i]:'').filter(Boolean).join('、')+'壘'):'壘上沒人'):L.big&&g.dz&&!g.half?'你倒在地上':dz?'你頭暈了':'';
  if(bd.firstChild.textContent!==x.n)bd.firstChild.textContent=x.n;if(bd.lastChild.textContent!==s)bd.lastChild.textContent=s}
// 季後賽對戰表。還沒打季後賽時用目前的戰績排
const tree=P=>SX.tree({...P,ch:Z.po&&Z.end?.ch,n:[CFG.semi,CFG.final],div:[divN(0),divN(1)],team:i=>({s:team(i).s,cap:capI(i,28),me:!i})}),
  bracket=()=>Z.po?`<h3>第 ${Z.y} 季季後賽</h3>${tree(Z.po)}<button class="big sec" data-pst>看季後賽數據</button>`:'',
  preT=()=>Z.po||!Z.g?'':`<h3>季後賽對戰表</h3><p>照目前的戰績排的，打完 ${CFG.games} 場才會確定。</p>${tree({r:0,ser:semis()})}`;
const itemI=k=>{const t=ITEMS[k];return`<i style="background:${t.z?`linear-gradient(135deg,${t.z.map((c,i)=>`${c} ${i/t.z.length*100}% ${(i+1)/t.z.length*100}%`).join()})`:t.s==='glove'||t.s==='ball'?`linear-gradient(135deg,${t.c[0]} 60%,${t.c[1]} 60%)`:t.c?.[0]||({park:k==='night'?'#25356e':'#ffb596',uni:Z.team.c,talk:'#fff'})[t.s]||'#fff'}">${t.e?.[0]||({park:k==='night'?'🌙':'🌇',talk:'💬'})[t.s]||''}</i>`};
// 本季的特殊賽排在哪幾場
const spL=()=>Z.sp&&Object.keys(Z.sp).length?`<h3>本季特殊賽</h3><table>${Object.keys(Z.sp).map(Number).filter(n=>SP[Z.sp[n]]).map(n=>`<tr><td>第 ${n} 場　${SP[Z.sp[n]].n}</td><td>${Z.g>=n?'打完了':Z.g===n-1?'這一場':'還有 '+(n-1-Z.g)+' 場'}</td></tr>`).join('')}</table>`:'';
function tabs(){if(tab==='rank')return(Z.po?'':spL())+(AS?.rank()||'')+table(0)+table(1)+'<p>紅線以上的前兩名進季後賽。</p>'+preT();
  if(tab==='shop')return`<p>獎金 <b>${money()}</b>。都只換外觀和台詞，不影響能力。</p><div id="shT">${Object.entries(SLOT).map(([s,n])=>`<button data-sh="${s}" aria-pressed="${s===shS}">${n}</button>`).join('')}</div>`+Object.entries(SLOT).filter(([s])=>s===shS).map(([s,n])=>`<h3>${n}</h3>`+Object.keys(ITEMS).filter(k=>ITEMS[k].s===s&&(ITEMS[k].price||Z.own.includes(k))).sort((a,b)=>(ITEMS[a].price||1e6)-(ITEMS[b].price||1e6)).map(k=>{const t=ITEMS[k],has=Z.own.includes(k),u=Z.eq[s]===k;return`<div class="it">${itemI(k)}<span>${t.n}<small>${has?(t.win?TRO[t.win][0]+'獎品，':t.y?'老闆送的獎品，':'')+(u?'使用中':'已擁有'):t.price+' 元'}</small></span>${has?`<button data-eq="${k}" class="${u?'on':''}">${u?'收起來':'使用'}</button>`:`<button data-buy="${k}" ${Z.money<t.price?'disabled':''}>購買</button>`}</div>${s==='talk'?hearH(k):''}`}).join('')).join('');
  if(tab==='ump')return UMPD.html(UMPD.book(Z,store),'sea',{have:Z.money,Z})+`<p>存款 ${money()}</p>`;
  if(tab==='tro')return`${X.party?.photos('sea').length||lacks().length?`<h3>冠軍大合照</h3>${X.party.again(lacks().length)}${X.party.wall('sea',phoN)}<h3>獎盃</h3>`:''}<div class="tr">${Object.entries(TRO).map(([k,[n,d]])=>{const q=Z.tro.filter(x=>x.k===k);return`<div class="${q.length?'':'no'}">${troI(k)}<br>${n}${q.length>1?' ×'+q.length:''}<small>${q.length?q.map(x=>'第 '+x.y+' 季'+(x.s?'，'+x.s:'')).join('、'):d}</small></div>`}).join('')}</div>`;
  const s=Z.st,h=Object.entries(s.hr).sort((a,b)=>b[1]-a[1]).slice(0,3);const P=Object.keys(PZ).map(p=>`<tr><td>${PZ[p]}</td><td>${roster(0).filter(n=>posOf(0,n)===p).map(n=>n+`<small>（${p==='P'?DL.LR(DL.handP(n),'投'):DL.LR(DL.handB(n),'打')}）</small>`).join('、')}</td></tr>`).join('');return`<h3>球員名單（22 人）</h3><table class="ro">${P}</table><p>每個位置排前面的是先發，投手輪流先發。${US[8]}平常當指定打擊，不守備。</p>${YR.roster()}<p>本季全壘打：${h.length?h.map(x=>x[0]+' '+x[1]+' 支').join('、'):'還沒有'}</p><p>守備平均：${s.fn?Math.round(s.fp/s.fn)+' 分（'+s.fn+' 次）':'還沒有'}</p><p>打贏的架：${s.br} 場</p><button class="big" data-draw>${BD.own?'修改隊徽':'畫隊徽'}</button><button class="big alt" data-edit>改隊名、顏色和帽子</button><button class="big alt" data-redo>重新建立球隊</button><button class="link" data-reset>放棄這個賽季，同一隊重新開始</button>`}
// 開打前：對手和客場的特色，還有這場守哪裡。比賽開始後位置就不能改
const PM={'':'每球隨機換位置',one:'隨機抽一個，守整場'};
function info(g,on){const c=club(g.opp).t,p=parkOf(g).t,x=on?spOf(g):spN(Z.g+1);return`<div class="tr2">${x?`<p class="sp"><b>特殊賽</b><span><b>${x.n}</b>${x.t.map(t=>`<i>${t}</i>`).join('')}<i>${RZ?'這是練習，不算戰績、成績和獎金。':'贏球多 '+CFG.money.sp+' 元，成績照算。'}</i></span></p>`:''}${!RZ&&g.opp===rv()&&rvT()?`<p><b>宿敵</b><span>${rvT()}他們的隊長說：「${RVK[Z.rvw.k].q[Z.g%3]}」</span></p>`:''}${c?`<p><b>對手</b><span>${c}</span></p>`:''}${p?`<p><b>球場</b><span>${p}</span></p>`:''}${!PQ?'':on?`<p><b>守備</b><span>${g.pos&&!rl(g).wind?'這場都守'+PZ2[g.pos]:rl(g).wind?'你是'+(g.line[g.mi]||'')+'，'+(g.half&&!blown(g)?'下次守備再重抽位置':'現在守'+PZ[g.pos]):PM['']}</span></p>`:`<label for="seaP"><b>守備</b><select id="seaP"${x?.rl?.wind?' data-w':x?.rl?.rnd?' data-c':''}>${(x?.rl?.rnd?[['',PM['']],...Object.keys(PZ2).map(k=>[k,PZ2[k]+'，守整場'])]:x?.rl?.wind?PO.map(k=>[k,(k==='P'?staff(0,turnNo())[0]:US[AT0[k]])+'（原本守'+PZ[k]+'）']):[...Object.entries(PM),...PO.map(k=>[k,PZ[k]+'，守整場'])]).map(([k,t])=>`<option value="${k}"${k===(x?.rl?.rnd?ckPos():x?.rl?.wind?windPos():Z.pm||'')?' selected':''}>${t}</option>`).join('')}</select></label>`}</div>`}
el.addEventListener('change',e=>{if(AS?.change(e.target))return;if(e.target.id==='seaP'){Z['w' in e.target.dataset?'wm':'c' in e.target.dataset?'cm':'pm']=e.target.value;save()}});
let draft=null,redo=0;// redo：重新建立球隊，按下開始才會蓋掉現在的賽季
const first=()=>redo||!Z?.y;
// 難度：建立球隊和每場開打前都看得到，隨時可以改
const difH='<div class="seg"><span>難度</span><div id="seaD"></div></div>',difB=()=>{if($('seaD'))$('seaD').innerHTML=Object.entries(X.DIF).map(([k,v])=>`<button data-d="${k}" aria-pressed="${k===opt.dif}">${v.n}</button>`).join('')};
// 下面的分頁，和「戰績」「球隊」裡面再分的小分頁
const NAV=[['play','ball','比賽'],['rank','bars','戰績'],['me','cap','球隊'],['shop','bag','商店'],['prac','bat','練習']],SUB={rank:[['rank','戰績'],['aw','排行榜'],['st','數據']],me:[['me','球員'],['ump','主審'],['tro','獎盃']]},navK=()=>Object.keys(SUB).find(k=>SUB[k].some(x=>x[0]===tab))||tab;
const pracH=()=>`<h3>特殊日練習</h3><p>挑一種來打，會先看到規則。不算戰績、成績和獎金。</p><div class="prl">${Object.keys(SP).filter(k=>+k).map(k=>`<button data-pr="${k}">${SP[k].n}</button>`).join('')}</div>${AS?'<h3>大亂鬥練習</h3><p>明星賽的大亂鬥也可以先練，沒有獎金和獎盃。</p><button class="big sec" data-as="pr">練習大亂鬥</button>':''}`;
function render(){draw1();el.classList.toggle('nv',!!el.querySelector('.nav'))}
function draw1(){const H='<img class="hd" src="logo-season.webp" alt="賽季大追擊">';
  if(view==='new'){const t=draft,edit=!first();el.innerHTML=H+`<div class="box"><h2>${edit?'修改球隊':'建立你的球隊'}</h2><div class="tm" id="seaV"></div><label>隊名（最多 6 個字）<span class="nm"><input id="seaN" maxlength="6" autocomplete="off" enterkeyhint="done"><button data-rand>隨機</button></span></label><label>球隊顏色<span class="sw">${COLS.map(c=>`<button data-col="${c}" style="background:${c}" aria-label="顏色" aria-pressed="${c===t.c}"></button>`).join('')}</span></label><label>帽子上的字母<select id="seaL">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l=>`<option${l===t.l?' selected':''}>${l}</option>`).join('')}</select></label>${edit?'':'<p>30 場例行賽，主場和客場各 15 場，每場 3 局，分區前兩名進季後賽。主場先守後攻，客場先攻後守。每個打席和守備都能自己玩，也能交給隊友。每場開打前可以選一個位置守整場，或每球隨機換位置。每隊 22 人，被驅逐就由同位置的替補上場。被觸身球可以衝上去，但那個球員這場不能再打，一場最多被驅逐 3 個人。隨時可以離開，下次從同一個打席接著打。</p>'}${edit?'':difH}<button class="big" ${edit?'data-ok>儲存':'data-draw>下一步，畫隊徽'}</button></div><button class="link" data-${edit||redo?'hub':'exit'}>${edit||redo?'取消':'回首頁'}</button>`;
    $('seaN').value=t.n;const pv=()=>{$('seaV').innerHTML=`<svg width="60" height="47" viewBox="0 0 46 36"><path d="M5 25Q4 4 22 4T39 23Q46 26 44 31Q30 24 5 25Z" fill="${t.c}" stroke="#17324a" stroke-width="3"/><text x="21.500" y="20" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">${t.l}</text></svg><span></span>`;$('seaV').lastChild.textContent=clean(t.n)||'藍莓隊'};pv();$('seaN').oninput=e=>{t.n=e.target.value;pv()};$('seaL').onchange=e=>{t.l=e.target.value;pv()};difB();return}
  if(view==='draw')return BD.ui(el,draft,first(),redo);
  if(view==='res'){const{g,m,w,t}=R,n=Math.max(g.ls[0].length,g.ls[1].length,3),row=(i,l,x)=>`<tr class="${i?'':'me'}"><td>${capI(i,26)} ${team(i).s}</td>${Array.from({length:n},(_,k)=>`<td>${l[k]??''}</td>`).join('')}<td>${x}</td></tr>`;
    el.innerHTML=H+`<div class="box"><h2>${w?(g.walk?(DL.WO[g.how]||'再見勝利')+'，贏球！':'贏球！'):t?'平手':g.walk?'被'+(DL.WO[g.how]||'對手再見得分')+'，輸球…':'輸球…'}</h2><table class="ls"><tr><th></th>${Array.from({length:n},(_,k)=>`<th>${k+1}</th>`).join('')}<th>總分</th></tr>${(L=>g.aw?L.reverse():L)([row(g.opp,g.ls[1],g.th),row(0,g.ls[0],g.us)]).join('')}</table>${R.ag?'<p>這場是隊友打完的。</p>':''}${spR(g)}${RZ?'':YR.res(g)}${R.ser?`<span class="tag">系列賽 ${R.ser[0]} 勝 ${R.ser[1]} 敗${R.dec===0?(R.last?'，總冠軍！':'，晉級！'):R.dec>0?'，被淘汰了':''}</span>`:''}
    ${RZ?`<p>這是練習，不算戰績、成績和獎金。</p></div><button class="big" data-pr="${prK}">再練一次</button><button class="big sec" data-prl>換一種練習</button><button class="link" data-prx>回賽季</button>`:`<h3>獎金 ${(q=>q<0?'−'+-q:'+'+q)(m.reduce((a,x)=>a+x[1],0))} 元</h3><p>${m.map(x=>x[0]+' '+(x[1]<0?'−'+-x[1]:x[1])).join('、')}</p>${R.others.length?`<h3>其他比賽</h3><p>${R.others.map(([p,s])=>team(p[0]).s+' '+s[0]+'：'+s[1]+' '+team(p[1]).s).join('　')}</p>`:''}</div><button class="big" data-hub>繼續</button>`}`;return}
  if(view==='star'){el.innerHTML=H+AS.html();return}
  if(RZ){const G=Z.G,o=G?G.opp:oppOf(Z.g);el.innerHTML=H+`<div class="box"><span class="tag y">練習　${SP[prK].n}　${(G?!G.aw:atHome())?'主場':'客場'}</span><div class="vs"><span>${BD.own?big(0,170):capI(0,58)+'<br><span class="un"></span>'}</span><b>${G?G.us+'：'+G.th:'對'}</b><span>${big(o,170)}</span></div>${G?`<p style="text-align:center">打到 ${G.inn} 局${hf(G)}，${outT(G)}，${rl(G).swap?swOn(G):X.basesT(G.bases)}</p>`:''}${info(G||{opp:o,aw:atHome()?0:1},G)}<button class="big" data-pgo>${G?'繼續練習':'開始練習'}</button></div><button class="big sec" data-prl>換一種練習</button><button class="link" data-prx>回賽季</button>`;const u=el.querySelector('.un');if(u)u.textContent=Z.team.n;return}
  if(Z.end&&!Z.end.seen){const e=Z.end;el.innerHTML=H+`<div class="box"><h2>${e.ch?'第 '+Z.y+' 季結束':'總冠軍！'}</h2><div class="vs one"><span>${big(e.ch,250)}<small>第 ${Z.y} 季總冠軍</small></span></div><p>你的例行賽成績是 ${rec(0)}，${divN(0)}第 ${e.place} 名。${e.got.includes('run')?'打進總決賽，拿下亞軍。':e.ch&&Z.po.semi?.some(s=>s.a===0||s.b===0)?'打進了季後賽。':e.ch?'差一點點，明年再來。':''}${e.top?'全隊最多全壘打是'+e.top[0]+'的 '+e.top[1]+' 支（全聯盟第一是 '+Math.max(e.lead,e.top[1])+' 支）。':''}</p>${e.mv?`<p>年度 MVP：${e.mv.t}的${e.mv.n}（${e.mv.v} 分）。${e.fm?`總決賽 MVP：${e.fm.t}的${e.fm.n}（${e.fm.v} 分）。`:''}</p>`:''}${e.got.length?`<h3>這一季的獎盃</h3><div class="tr">${e.got.map(k=>`<div>${troI(k)}<br>${TRO[k][0]}${Object.values(ITEMS).filter(t=>t.win===k).map(t=>`<small>獎品：${t.n}</small>`).join('')}</div>`).join('')}</div>`:'<p>這一季沒有拿到獎盃。</p>'}</div>${Z.po?`<div class="box">${bracket()}</div>`:''}<button class="big" data-seen>收進獎盃室</button>${galaOn()?`<button class="link" data-gala>再看一次${e.ch?'頒獎':'慶祝'}</button>`:''}`;return}
  // 第一次玩賽季：先用一頁說明怎麼進行，看過就不再出現
  if(Z.y===1&&!Z.g&&!Z.G&&!store.get('tut',{}).sea){el.innerHTML=H+`<div class="box"><h2>賽季怎麼玩？</h2><ul class="how"><li><b>目標</b>　帶著你的球隊打 ${CFG.games} 場，成績夠好就能打季後賽，搶總冠軍。</li><li><b>輪到我們打</b>　每個打者都由你來揮棒。</li><li><b>輪到對手打</b>　你會換不同的位置來守，其他打者快速帶過。<b>第一次守到的位置，會先停下來教你。</b></li><li><b>想打快一點</b>　按「這次交給隊友」跳過一次，按「快轉這半局」跳過整個半局。</li><li><b>隨時可以離開</b>　下次會從同一個打者接著打。</li></ul><button class="big" data-int>知道了</button><button class="big sec" data-words>先看棒球小知識</button></div>`;return}
  old2();const n=Z.g+1,G=Z.G,s=mine(),hv=G?!G.aw:Z.end?1:atHome(),o=G?G.opp:s?s.a||s.b:Z.end?0:oppOf(Z.g),tg=stage(n);
  const N=X.nav(NAV,navK(),'t'),T=X.topB(H);if(tab!=='play'){const q=SUB[navK()];el.innerHTML=T+`<div class="box">${q?`<div id="seaT">${q.map(([k,t])=>`<button data-t="${k}" aria-pressed="${k===tab}">${t}</button>`).join('')}</div>`:''}${tab==='prac'?pracH():tabs()}</div>`+N;return}
  if(YR.due()){el.innerHTML=T+`<div class="box">${YR.page()}</div>`+N;agS=0;return}
  el.innerHTML=T+`<div class="box"><div class="tm">${capI(0,54)}<span><span></span><small>第 ${Z.y} 季　${rec(0)}　<span style="white-space:nowrap">${divN(0)}第 ${rank(0).indexOf(0)+1}</span></small></span><em>${money()}</em></div>${Z.end?`<span class="tag">第 ${Z.y} 季冠軍是${team(Z.end.ch).n}</span>`:AS?.due()?`<span class="tag y">上半季打完了</span><h2>明星賽</h2><p>南區對北區，成績不算進球季。有全壘打大賽、明星對抗賽，最後是球迷票選的大亂鬥，連裁判都會進來打。</p>${Z.star?'':'<p>不想參加的話，進去以後可以跳過。</p>'}`:`
  <span class="tag ${s||tg?'y':''}">${s?(Z.po.r?'總決賽':'準決賽')+'第 '+(s.w[0]+s.w[1]+1)+' 戰，'+(s.a===0?s.w[0]+' 勝 '+s.w[1]:s.w[1]+' 勝 '+s.w[0])+' 敗':'第 '+n+' / '+CFG.games+' 場'+(tg?'　'+tg:'')}　${hv?'主場':'客場'}</span><div class="vs"><span>${BD.own?big(0,170):capI(0,58)+'<br><span class="un"></span>'}<small>${rec(0)}</small></span><b>${G?G.us+'：'+G.th:'對'}</b><span>${big(o,170)}<small>${rec(o)}</small></span></div>${Z.lg?.y===Z.y&&!Z.g&&!G?`<p style="text-align:center">抽籤結果：你取代了${POOL.find(t=>t.f===Z.lg.o).n}，加入${divN(0)}。</p>`:''}${G?`<p style="text-align:center">打到 ${G.inn} 局${hf(G)}，${outT(G)}，${rl(G).swap?swOn(G):X.basesT(G.bases)}</p>`:''}${!Z.g&&!G?YR.intro():''}${Z.umh&&!Z.g?`<p class="q">${Z.umh}</p>`:''}${!Z.g&&!G&&Z.rvw?`<p class="q">今年的宿敵是${team(rv()).n}。${o===rv()?'':rvT()}</p>`:''}${info(G||{opp:o,aw:hv?0:1},G)}${difH}`}</div>
  ${Z.po?`<div class="box">${bracket()}</div>`:''}${Z.end?`<button class="big go" data-newy>開始第 ${Z.y+1} 季</button>`:AS?.due()?`<button class="big go" data-as="in">${Z.star?.s?'繼續明星賽':'進入明星賽'}</button>`:`<button class="big go" data-play>${G?'繼續比賽':'開打'}</button>${canAG()?`<button class="link" data-ag>${G?'剩下的':'這一場'}交給隊友打完</button>`:''}`}${YR.card()}`+N;agS=0;
  el.querySelector('.tm>span>span').textContent=Z.team.n;const u=el.querySelector('.un');if(u)u.textContent=Z.team.n;
  difB()}
let sure=0,phoN=-1,agS=0;/* 正在看第幾張大合照 */
el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(view==='draw'&&BD.click(d)||AS?.click(d))return;if(YR.click(d)){render();el.scrollTop=0;return}const re=()=>{const y=el.scrollTop;render();el.scrollTop=y};
  if('gala'in d)gala(0,0,()=>{back();view='hub';render();show('sea')});else if('phx'in d)regala();else if(d.pho){phoN=phoN===+d.pho?-1:+d.pho;re()}else if(d.t==='st'||'pst'in d){const y=el.scrollTop;stats(()=>{show('sea');el.scrollTop=y},'pst'in d)}else if(d.t==='aw'){const y=el.scrollTop;X.honors(()=>{show('sea');el.scrollTop=y})}/* 和首頁同一份排行榜，看完回到這裡 */
  else if(d.t){tab=d.t;sure=0;render();el.scrollTop=0}else if(d.d){opt.dif=d.d;X.saveOpt();re()}
  else if(d.col){draft.c=d.col;re()}else if('rand'in d){draft.n=pick(TNAMES.filter(n=>n!==draft.n));re()}
  else if('ok'in d){const t={n:clean(draft.n)||'藍莓隊',c:draft.c,l:draft.l};if(view==='draw')BD.keep();if(!Z?.y){Z={v:1,um:{},money:0,own:[],eq:{},tro:[],team:t};newSeason()}else{Z.team=t;if(redo){if(!Z.end)Z.y--;Z.lg=null;newSeason();tab='play'}}redo=0;BD.make(t);save();dress();view='hub';re();el.scrollTop=0}
  else if('draw'in d){if(view!=='new')draft={...Z.team};draft.n=clean(draft.n)||'藍莓隊';if(!first())BD.load();view='draw';render();el.scrollTop=0}else if('back'in d){view='new';render();el.scrollTop=0}
  else if('redo'in d){redo=1;draft={n:'藍莓隊',c:COLS[0],l:'C'};BD.load(1);view='new';render();el.scrollTop=0}
  else if('edit'in d){draft={...Z.team};view='new';render();el.scrollTop=0}
  else if('reset'in d){if(!sure){sure=1;b.textContent='再按一次就會刪掉這一季的進度（獎盃和道具會留著）'}else{sure=0;if(!Z.end)Z.y--;newSeason();tab='play';render()}}
  else if(d.hear){hear={k:d.hear,n:hear.k===d.hear?hear.n+1:1};re()}
  else if(d.buy){const t=ITEMS[d.buy];if(t.price&&!Z.own.includes(d.buy)&&Z.money>=t.price){Z.money-=t.price;Z.own.push(d.buy);Z.eq[t.s]=d.buy;save();dress();re();if(t.s==='hr')homer()}}
  else if(d.ubr){const b=UMPD.book(Z,store),p=UMPD.cost(b,d.ubr,'sea');if(!p||Z.money<p)return;Z.money-=p;UMPD.pay(b,d.ubr);save();tab='ump';render();el.scrollTop=0}
  else if(d.sh){shS=d.sh;re()}
  else if(d.eq){const t=ITEMS[d.eq];Z.eq[t.s]=Z.eq[t.s]===d.eq?'':d.eq;save();dress();re();if(t.s==='hr')homer()}
  else if('seen'in d){Z.end.seen=1;save();tab='tro';render();el.scrollTop=0}else if('newy'in d){newSeason();tab='play';render();el.scrollTop=0}
  else if('hub'in d){redo=0;if(view==='res')tab='play';view='hub';render();el.scrollTop=0}else if('play'in d||'pgo'in d)play();else if('ag'in d){if(agS){agS=0;autoGame()}else{agS=1;b.textContent='再按一次，這一場就直接打完'}}else if(d.pr)prac(+d.pr);else if('prl'in d){pracEnd();view='hub';tab='prac';render();el.scrollTop=0}else if('prx'in d){pracEnd();view='hub';tab='play';render();el.scrollTop=0}else if('int'in d){const t=store.get('tut',{});t.sea=1;store.set('tut',t);render();el.scrollTop=0}else if('exit'in d)close()});
// 整場交給隊友：平常的例行賽才可以，特殊賽和季後賽要自己打
const canAG=()=>!RZ&&!SG&&!GU&&!Z.end&&!mine()&&Z.g<CFG.games&&!(Z.G?spOf(Z.G):spN(Z.g+1))&&!AS?.due()&&!YR.due();
function autoGame(){if(!canAG())return;AG=1;play()}
// 對手和主客場從賽程裡隨便挑一場
function prac(k){pracEnd();RZ=Z;prK=k;Z=JSON.parse(JSON.stringify(Z));const g=Math.random()*CFG.games|0;Object.assign(Z,{G:null,po:null,end:null,g,sp:{[g+1]:k},yr:null});view='hub';render();el.scrollTop=0}
function pracEnd(){if(!RZ)return;const p={pm:Z.pm,wm:Z.wm,cm:Z.cm};Z=RZ;RZ=null;prK=0;R=null;Object.assign(Z,p);save();dress()}
function play(){if(YR.due())return;if(Z.G)grow(Z.G);else{const s=mine(),wd=!s&&spN(Z.g+1)?.rl?.wind,cd=!s&&spN(Z.g+1)?.rl?.rnd;const g=Z.G=newGame(s?s.a||s.b:oppOf(Z.g),s?1:0,atHome()?0:1);if(wd)wind0(g);else if(cd){const p=ckPos();if(p)g.pos=p}else if(PQ&&Z.pm){g.pos=PO.includes(Z.pm)?Z.pm:drawPos();if(!PO.includes(Z.pm)){(Z.pn||={})[g.pos]=Z.bp0;g.news.push('這場抽到守'+PZ[g.pos])}}if(!s&&spN(Z.g+1)){g.sp=Z.sp[Z.g+1];g.news.push('今天是'+spOf(g).n);if(rl(g).wind){g.blw=Math.random()<.8?pick([2,3]):0;wind(g)}onBase(g)}if(!s)YR.start(g)}wasB=blown(Z.G);dress();next()}
/* 生涯的職棒借特殊賽來打：暫時換成那兩隊的名單，你只操作自己，隊友的打席和沒打向你的球自動帶過。不存檔，打完或中途離開就換回來。
   o：k 哪一種、me 你的名字、pos 守哪裡、bat 投手要不要打擊、v 投球的球速倍率、team 我們 {n,c,l}、foe 對手 {n,s,c,d,l,t,f}、us 和 them 是 22 人名單（9 個先發、6 個投手、7 個替補）、str 對手強度、aw 客場。中途離開時 done(null) */
let GU=null;const guIn=g=>g.line.includes(GU.me)||g.ace===GU.me,guT=g=>{const x=g.sx[0][GU.me]||{};return{h:x.h||0,hr:x.hr||0,rbi:x.rbi||0,bb:x.bb||0,ab:x.ab||0,o:x.o||0,pk:x.pk||0,pr:x.pr||0,sp:g.st.great,bw:x.bw||0,bl:x.bl||0}};
function guest(o,done){pracEnd();GU={...o,done,z:Z,u0:[...US],t2:TEAMS[2]};RZ={};const r=o.us;US.splice(0,US.length,...r.slice(0,9),...r.slice(15,17),...r.slice(9,15),...r.slice(17,22));TEAMS[2]={t:[],d:'#2b2f3c',...o.foe,r:o.them};
  Z={y:1,g:0,team:o.team,str:[.5,.5,o.str],sched:[[[0,2]]],sp:{1:o.k},pl:[{},{},{}],sx:[{},{},{}],rec:[],st:{hr:{}},money:0,own:[],eq:{},tro:[],pn:{},pm:o.pos,wm:o.pos,cm:o.pos,G:null};
  const g=Z.G=newGame(2,0,o.aw);g.pos=o.pos;if(o.pos==='P'){g.pen=[g.ace,...g.pen].filter(n=>n!==o.me);g.ace=o.me;if(o.bat)g.line[8]=o.me}/* 你固定打第三棒，和生涯一樣 */{const i=g.line.indexOf(o.me);if(i>=0){[g.line[2],g.line[i]]=[g.line[i],g.line[2]];for(const k in g.at)g.at[k]=g.at[k]===2?i:g.at[k]===i?2:g.at[k]}}g.sp=o.k;if(rl(g).wind)wind0(g);g.news.push('今天是'+spOf(g).n);if(rl(g).wind){g.blw=Math.random()<.8?pick([2,3]):0;wind(g)}onBase(g);on=true;busy=0;wasB=blown(g);dress();next()}
function guEnd(r){FQ=[];const q=GU;DL.drop();US.splice(0,US.length,...q.u0);TEAMS[2]=q.t2;Z=q.z;GU=RZ=null;on=false;for(const e of[swT,au,flB,dbK])e.hidden=true;X.env?.();dress(1);q.done(r)}
/* ==================== 明星賽 ====================
   內容在 allstar.js 和 champ.js。打活動時借用練習的做法：Z 換成複製出來的賽季，我們的 22 人換成明星隊，對手的明星隊坐在座位 6，結束就全部換回來 */
const STC=['#e0a21c','#7b45e0'],starT=k=>({n:divN(k)+'明星隊',s:divN(k)+'明星',f:'star',c:STC[k],d:k?'#35186b':'#7a5200',l:'星',r:Z.star?.th||TEAMS[6].r,t:['我票數比你多！','等等要不要合照？','我是來領車馬費的','你怎麼選上的？灌票喔！']});
function starOn({G=null,keep=0,ump=0}){starOff();SG={keep,us:[...US],t6:TEAMS[6],own:BD.own};const t=starT(1),m=starT(0);if(ump)Object.assign(t,{c:'#2b2f38',d:'#14171c'});RZ=Z;Z=JSON.parse(JSON.stringify(Z));if(RZ.star?.us)US.splice(0,US.length,...RZ.star.us);TEAMS[6]=t;BD.own=null;Z.yr=null;/* 明星賽不受主題影響 */Z.str[6]=AS.CFG.str;Object.assign(Z,{team:{n:m.n,c:m.c,l:m.l},po:null,end:null,sp:{},eq:{...Z.eq,park:'night'}});Z.G=G||newGame(6,0,0);dress();return Z.G}
function starOff(){FQ=[];if(!SG)return;const s=SG;SG=null;US.splice(0,US.length,...s.us);TEAMS[6]=s.t6;BD.own=s.own;const p=Z.pm;Z=RZ;RZ=null;Z.pm=p;dress()}
// 對抗賽：riv 是跟你同隊的宿敵
function starPlay(riv){const g=Z.G;if(!g.sg){g.sg=1;if(PQ&&Z.pm){g.pos=PO.includes(Z.pm)?Z.pm:drawPos();if(!PO.includes(Z.pm))g.news.push('這場抽到守'+PZ[g.pos])}if(riv)g.news.push('宿敵'+riv+'今天跟你同一隊')}wasB=false;next()}
// 全壘打大賽的一個打席：慢慢投，不會有人被驅逐
function starBat(g,k,n,db,cb){side('bat');busy=1;cheer(.4);DL.sea({...men(g),inn:1,us:0,opp:0,outs:0,bases:[0,0,0],ord:k,n,pw:1.02,gl:.8,rage:0,hbp:0,max:0,wo:0,wl:0,arm:{n:'餵球阿伯',s:'慢慢投，隨便你打',t:0,v:.8,c:.95},hits:hits(g),them:TEAMS[6].r,trash:TEAMS[6].t,tn:names(g),tot:()=>[0,0,0,0,0],news:[],db},cb)}
const AS=window.makeAllstar?.(X,{CFG,get Z(){return Z},SC:STC,save,team,roster,posOf,POSN,PZ,get RIVAL(){return rv()},mvpV,gift,divN,capI,troI,side,enter:starOn,leave:starOff,pitch:starBat,playStar:starPlay,render(k){const y=el.scrollTop;render();el.scrollTop=k?y:0},home(v){back();view=v;render();show('sea');el.scrollTop=0},trophy(k,s){Z.tro.push({k,y:Z.y,s})},
  posSel:()=>PQ?`<label>守備<select id="seaP">${[...Object.entries(PM),...PO.map(k=>[k,PZ[k]+'，守整場'])].map(([k,t])=>`<option value="${k}"${k===(Z.pm||'')?' selected':''}>${t}</option>`).join('')}</select></label>`:''})||null;
// 統計頁
function stats(close,on){const P=Z.po;SX.open({title:'第 '+Z.y+' 季數據',back:'回賽季',close,need:abNeed(),data:i=>Z.sx?.[i],pos:(i,n)=>PZ[posOf(i,n)]||(n?'指定打擊':''),
  note:!Z.sx?.length?'完整數據從下一季開始記錄。':(Z.fq>(Z.sg||0)?`打架的打中、擊倒、連擊這些從第 ${Z.fq+1} 場開始記錄。`:'')+(Z.sg?`完整數據從第 ${Z.sg+1} 場開始記錄，之前的沒有算進來，所以會比排行榜少。球隊的勝敗是整季的。`:'')+'只算例行賽，打完一場才更新。電腦球隊互打的比賽是模擬的。',
  teams:TEAMS.map((_,i)=>({i,s:team(i).s,n:team(i).n,cap:capI(i,44),me:!i,tm:Z.tm?.length?{...Z.rec[i],...Z.tm[i]}:null})),
  po:{on:on||P&&!Z.end&&P.sx?.some(o=>Object.keys(o).length),need:SX.poNeed(P?.tm,CFG.lg.ab),data:i=>P?.sx?.[i],none:!P?'打完 '+CFG.games+' 場例行賽，季後賽開始後才會有紀錄。':P.sx?undefined:'這一季的季後賽沒有留下紀錄，從下一次開始記。',
    note:(P?.late?'季後賽數據從更新後才開始記，之前打的沒有算進來。':'')+'只算季後賽，和例行賽分開。電腦球隊互打的比賽是模擬的。',
    teams:(P?(P.semi||P.ser).flatMap(s=>[s.a,s.b]).sort((a,b)=>a-b):[]).map(i=>({i,s:team(i).s,n:team(i).n,cap:capI(i,44),me:!i,tm:SX.poTm(P.tm?.[i])}))}})}
// 回到選單：背景放投手練投
function back(){swT.hidden=true;au.hidden=true;X.env?.();X.enter('menu');side('bat')}
function menu(){if(GU)return guEnd(null);starOff();AS?.stop();au.hidden=true;X.env?.();view=Z?.y?view==='res'||view==='star'?view:'hub':'new';render();show('sea');el.scrollTop=0}
function open(){on=true;keep={side:opt.side,pos:opt.pos,ipos:opt.ipos};R=null;view='hub';tab='play';redo=0;reseat();fill4();if(!Z?.y)draft||={n:'藍莓隊',c:COLS[0],l:'C'};else dress();back();menu()}
function close(){starOff();pracEnd();on=false;reseat();swT.hidden=true;X.env?.();Object.assign(opt,keep);keep=null;dress(1);X.enter('menu');X.sideUI();show('start')}
return{CFG,TEAMS,POOL,YR,dress,troI,
  // 一支電腦球隊原本的樣子，生涯簽約後用
  stock:f=>{const t=POOL.find(p=>p.f===f);return{...t,im:LG[f]&&'teams/'+f+'.png',im2:LG[f]&&'teams/'+f+'-name.png'}},
  // 12 支職棒球隊，自己的球隊取代掉的那一隊換成自己的隊名和隊徽
  clubs:()=>POOL.map(t=>Z?.lg?.o===t.f?{...t,own:1,n:Z.team.n,s:Z.team.n.slice(0,4),c:Z.team.c,l:Z.team.l,im:BD.own?.s,im2:BD.own?.n}:{...t,im:LG[t.f]&&'teams/'+t.f+'.png',im2:LG[t.f]&&'teams/'+t.f+'-name.png'}),
  open,close,menu,guest,homer,smack,auto,play,
  tick(){badge();YR.tick(on&&Z?.G,on&&!GU&&!SG&&!!Z?.G&&!$('hud').hidden&&!DL.brawl&&el.hidden);const v=on&&!busy&&X.waiting(),dv=v&&!!rl(Z.G||{}).dbl&&(Z.G.db?.[0]??1)>0;if(dbK.hidden===dv){dbK.hidden=!dv;au.classList.toggle('d',dv)}if(dv){const t=Z.G.dbu?'已加倍，再按取消':'加倍！（剩 '+(Z.G.db?.[0]??rl(Z.G).dbl)+' 次）';if(dbK.textContent!==t){dbK.textContent=t;dbK.classList.toggle('on',!!Z.G.dbu)}}if(au.hidden===v)au.hidden=!v},
  history,awards,get on(){return on},get keep(){return keep},get Z(){return Z},set Z(v){Z=v;reseat()},board:BD,get view(){return view}};
};
