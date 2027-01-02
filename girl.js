/* 女生對象專用的一整套：髮型、髮色、衣服、裝飾品和動作。男生對象用 wear.js 和 sweet.js 原本那一套。由 career.js 建立，sweet.js 決定什麼時候用。
   每一樣都要買，價錢是萬元，高中和職棒一樣。價錢後面的 1 是高中也買得到，只能放一般校園穿著、搞笑配件和普通動作。全部都要可愛好笑、不性感。
   代號存在存檔裡（都用 g 開頭），用過的不要改名。髮型號碼接在 career.js 的 FP.hair 後面，只有對象會用到。 */
window.makeGirl=function({T,sweep,INK,WX}){
/* ==================== 可以調整的名單和價錢 ==================== */
// 髮型：號碼、名字、價錢、高中有沒有
const HAIR=[[12,'鮑伯頭',30,1],[22,'外翹短髮',30,1],[13,'長直髮',30,1],[20,'公主頭',50,1],[14,'大波浪',60,1],[15,'馬尾',30,1],[23,'蝴蝶結側馬尾',60,1],[16,'雙馬尾',40,1],[17,'丸子頭',40,1],[19,'雙丸子頭',50,1],[18,'雙麻花辮',50,1],[21,'側邊麻花辮',50,1]];
// 髮色：代號（數字是 career.js 的 HAIRC）、名字、價錢、高中有沒有。高中只能染一般的顏色
const DYES=[[0,'黑色',10,1],[1,'深棕色',10,1],[2,'金棕色',20,0],['milk','奶茶色',30,0],['coral','珊瑚橘',30,0],[6,'粉紅色',30,0],['lilac','薰衣草紫',30,0],['mint','薄荷綠',30,0],[5,'金色',30,0]],HC={milk:'#c9a07a',coral:'#ff8f6b',lilac:'#bfa2ee',mint:'#7fd6b4'};
/* 衣服：代號、名字、價錢、高中有沒有、上衣、樣子。樣子裡 leg 是腿的顏色（沒寫就是膚色）、sk 裙子 [顏色, 裙擺多寬, 裙擺多低, 花邊顏色]、
   sl 長袖、pf 公主袖、sock 襪子、shoe 鞋子、hs 只有高中能穿、team 上衣是球隊顏色 */
const CLOTH=[
 ['gsail','水手制服',20,1,'#fffdf2',{hs:1,sk:['#2b4a7a',.45,-.36,'',1],sock:'#fffdf2',shoe:'#5d3520'}],
 ['ggym','粉色運動服',20,1,'#ff9fb8',{hs:1,leg:'#ff9fb8',sl:'#ff9fb8',shoe:'#fffdf2'}],
 ['gcard','開襟毛衣格子裙',60,1,'#ffe9b8',{sl:'#ffe9b8',sk:['#c9484f',.45,-.34,'#ffe9b8',1],sock:'#6b3f22',shoe:'#5d3520'}],
 ['gteam','球隊外套百褶裙',80,1,'',{team:1,sl:'#fffdf2',sk:['#fffdf2',.45,-.32,'team',1],sock:'#fffdf2',shoe:'#ff5a45'}],
 ['gover','吊帶褲',50,1,'#fffdf2',{leg:'#5b8fd6',pf:'#fffdf2',shoe:'#ffd23e'}],
 ['gflow','碎花洋裝',80,1,'#fff0b8',{pf:'#fff0b8',sk:['#fff0b8',.5,-.44,'#ffffff'],shoe:'#ff8fa8'}],
 ['gfrog','青蛙雨衣',60,1,'#6ccf5f',{sl:'#6ccf5f',sk:['#6ccf5f',.5,-.3,'#4fae45'],shoe:'#ffd23e',hood:1}],
 ['gcake','甜點師傅圍裙',70,0,'#ffc2d4',{pf:'#ffc2d4',sk:['#ffc2d4',.5,-.42,'#ffffff'],shoe:'#8a4b32'}],
 ['gquilt','阿嬤花布洋裝',150,0,'#e0394a',{pf:'#e0394a',sk:['#e0394a',.5,-.44,'#2f8f5b'],shoe:'#fffdf2'}],
 ['gfluff','棉花糖大衣',250,0,'#fffaf2',{sl:'#fffaf2',sk:['#fffaf2',.48,-.34,''],shoe:'#ff9fb8',leg:'#8a6a5a'}],
 ['gprin','澎澎公主裙',300,0,'#9fd0ff',{pf:'#ffffff',sk:['#9fd0ff',.64,-.48,'#ffffff'],shoe:'#ffffff'}],
 ['gberry','草莓裝',400,0,'#ff4f5f',{pf:'#4fae45',leg:'#fffdf2',shoe:'#4fae45'}],
 ['gstar','星空長禮服',500,0,'#2f3f86',{pf:'#2f3f86',sk:['#2f3f86',.6,-.56,'#ffe66b'],shoe:'#ffe66b'}]];
// 裝飾品和動作：代號、名字、價錢、高中有沒有、哪一格
const LIST=[
 ['gbow','頭頂大蝴蝶結',40,1,'head'],['gegg','荷包蛋髮夾',30,1,'head'],['gstraw','草莓髮夾',30,1,'head'],['gband','小花花圈',80,1,'head'],['gberet','貝雷帽',90,1,'head'],['gpom','毛球毛帽',90,1,'head'],['gnest','頭頂鳥窩',180,0,'head'],['gtiara','小皇冠',350,0,'head'],
 ['ground','圓框眼鏡',40,1,'shades'],['gcate','貓眼墨鏡',120,0,'shades'],['gflos','花朵墨鏡',150,0,'shades'],
 ['gblush','愛心腮紅',20,1,'paint'],['gspark','亮片星星',40,1,'paint'],['gdaisy','小花貼紙',40,1,'paint'],
 ['grib','緞帶領結',40,1,'neck'],['gcandy','糖果項鍊',50,1,'neck'],['gfur','毛茸茸圍巾',90,1,'neck'],['gpearl','珍珠項鍊',350,0,'neck'],
 ['gesta','星星耳環',50,1,'erg'],['gecher','櫻桃耳環',60,1,'erg'],['gefry','雞排耳環',80,1,'erg'],['gehoop','大圓圈耳環',180,0,'erg'],['gepea','珍珠耳環',250,0,'erg'],
 ['gbbead','糖果珠手環',30,1,'brc'],['gbsew','棒球縫線手環',40,1,'brc'],['gbflow','小花手環',50,1,'brc'],['gbbell','鈴鐺手環',120,0,'brc'],['gbgold','疊三圈金手鐲',400,0,'brc'],
 ['ghtote','雞排帆布袋',60,1,'hbg'],['ghstraw','草莓手提包',120,1,'hbg'],['ghbase','壘包手提包',150,1,'hbg'],['ghcat','貓咪手提包',200,0,'hbg'],['ghgem','亮晶晶晚宴包',450,0,'hbg'],
 ['gbear','熊熊背包',120,1,'back'],['gball','一串氣球',100,1,'back'],['gsash','超大腰後蝴蝶結',150,1,'back'],['gwing','小天使翅膀',500,0,'back'],
 ['gback','雙手放背後',30,1,'stand'],['gskirt','拉著衣角',60,1,'stand'],['gcheek','捧著臉',80,1,'stand'],['gsway','哼歌搖擺',100,1,'stand'],
 ['gheart','雙手比愛心',60,1,'sig'],['gpeace','蹦跳比耶',80,1,'sig'],['gcheer','應援舞',180,1,'sig'],['gjab','小拳頭連打',200,1,'sig'],['gtwirl','轉圈敬禮',350,0,'sig'],['gleap','芭蕾大跳',900,0,'sig']];
// 換好以後說的話
const SAID={gefry:'{n}甩了一下頭，整條街的狗都跟過來了。',gepea:'{n}：「聽得到海的聲音。」那是隔壁在洗碗。',gbsew:'{n}：「總共一百零八針，我數過了。」',gbbell:'{n}走到哪裡都有聲音，你再也不能偷懶了。',ghtote:'{n}：「裡面真的有雞排。」',ghbase:'主審打電話來問二壘去哪裡了。',ghcat:'{n}把手伸進包包，包包說：「喵。」',ghgem:'{n}：「裡面只放得下一顆花生。」',gegg:'{n}：「蛋黃要幾分熟？」',gstraw:'{n}：「不能吃。」你把手收回來。',gnest:'{n}：「小聲一點，裡面在睡覺。」',gtiara:'{n}：「平身。」',gberet:'{n}開始說自己是畫家，畫了一隻像馬鈴薯的狗。',gquilt:'你家阿嬤找不到棉被，一直看著{n}。',gberry:'{n}：「我是水果，今天不洗碗。」',gfrog:'{n}：「呱。」外面就下雨了。',gprin:'裙子太澎，{n}卡在門口五分鐘。',gfluff:'{n}：「不要舔。」',gstar:'{n}把燈關掉，說這樣比較像星空。你撞到桌子。',gjab:'{n}：「這招打過你們總教練。」',gcheer:'{n}：「加油！加油！加什麼油都可以！」',gleap:'{n}落地的時候，隔壁的狗都站起來鼓掌。',gtwirl:'{n}轉完敬禮，方向是對著冰箱。',gball:'{n}：「你拉著我，我怕飛走。」',gbear:'{n}：「它比你會背東西。」',gover:'{n}：「口袋裡有兩塊雞排。」'};

/* ==================== 大頭照和臉上的頭髮（格式看 career.js 的 HP） ==================== */
const TOP='M-103 4 C-114 -66 -76 -124 0 -124 C76 -124 114 -66 103 4 ',LOCK='M-103 -20 C-114 -76 -72 -124 0 -124 C72 -124 114 -76 103 -20 C110 20 106 56 98 84 Q86 80 80 66 C90 30 88 0 80 -30 ',FR='Q58 -20 40 -36 Q20 -20 0 -36 Q-20 -20 -40 -36 Q-58 -20 -80 -32 ';
const braid=s=>{const p=(x,y)=>`${s*x} ${y}`;return`M${p(78,40)} Q${p(140,54)} ${p(124,80)} Q${p(148,98)} ${p(126,120)} Q${p(146,138)} ${p(122,156)} L${p(128,186)} L${p(100,186)} L${p(104,156)} Q${p(82,138)} ${p(100,120)} Q${p(80,98)} ${p(98,80)} Q${p(70,64)} ${p(78,40)} Z `};
const bun=s=>`M${s*36} -106 C${s*30} -156 ${s*104} -156 ${s*92} -84 Z `;
const HP={18:{b:braid(1)+braid(-1),f:TOP+'L96 46 L84 20 C88 -14 74 -46 4 -84 C-74 -46 -88 -14 -84 20 L-96 46 Z'},
 19:{b:bun(1)+bun(-1),f:TOP+'L95 36 L84 12 C88 -8 86 -22 80 -32 '+FR+'C-86 -22 -88 -8 -84 12 L-95 36 Z'},
 20:{b:'M-100 -50 C-130 20 -124 130 -122 190 L122 190 C124 130 130 20 100 -50 Z',f:LOCK+FR+'C-88 0 -90 30 -80 66 Q-86 80 -98 84 C-106 56 -110 20 -103 -20 Z',l:'M-70 -84 Q0 -112 70 -84'},
 21:{b:braid(1),f:TOP+'L96 46 L84 20 C88 -20 76 -50 50 -74 C24 -44 -24 -30 -76 -32 C-86 -14 -88 0 -84 20 L-96 44 Z'},
 22:{b:'M-100 -50 C-118 10 -108 50 -142 84 C-100 104 -60 96 0 96 C60 96 100 104 142 84 C108 50 118 10 100 -50 Z',f:LOCK+'C70 -44 40 -40 22 -70 C6 -40 -40 -26 -80 -30 C-88 0 -90 30 -80 66 Q-86 80 -98 84 C-106 56 -110 20 -103 -20 Z'},
 23:{b:'M20 -112 C60 -176 160 -150 150 -70 C146 -20 170 20 136 66 C130 20 104 -20 112 -60 C104 -84 60 -96 20 -112 Z',f:TOP+'L96 40 L84 14 C88 -8 86 -22 80 -32 '+FR+'C-86 -22 -88 -8 -84 14 L-96 40 Z'}};
/* 3D 的頭髮：後腦的底已經有了，這裡只加形狀。c 是髮色，B(半徑,x,y,z) 加一顆 */
function hair(H,P,B,c,sph,at){const tie=(x,y,z,k='#ff6f91')=>P.push([at(sph(.055),x,y,z),k]),bow=(x,y,z,k,s=1)=>{for(const i of[-1,1])P.push([at(new T.ConeGeometry(.1*s,.18*s,8).rotateZ(i*Math.PI/2).scale(1,1,.6),x+i*.09*s,y,z),k]);P.push([at(sph(.045*s),x,y,z+.02),k])};
 const br=(s,x=.33)=>{[[.12,-.2,.02],[.125,-.33,.07],[.115,-.46,.1],[.1,-.58,.11]].forEach(([r,y,z],i)=>B(r,s*(x+(i%2?.045:.0)),y,z));tie(s*(x+.02),-.67,.12);B(.07,s*(x+.02),-.75,.12)};
 if(H===18){br(1);br(-1)}if(H===21){B(.16,.12,-.24,-.28);B(.14,.28,-.22,-.12);br(1,.34)}
 if(H===19)for(const s of[-1,1]){B(.165,s*.27,.36,-.04);tie(s*.2,.27,.0)}
 if(H===20){for(let i=0;i<4;i++)for(const x of[-.18,.18])B(.21-i*.012,x,-.16-i*.16,-.27);bow(0,.16,-.47,'#ff6f91',1.5);for(const s of[-1,1])P.push([sweep([[s*.37,-.02,.1],[s*.41,-.3,.14],[s*.33,-.62,.2]],[.1,.06],.08,{n:8,m:8}),c],[sweep([[s*.36,.16,.12],[s*.34,.18,-.18],[s*.08,.16,-.42]],.05,.05,{n:8,m:6}),c])}
 if(H===22){B(.24,0,-.14,-.26);for(const s of[-1,1]){B(.2,s*.24,-.16,-.18);P.push([sweep([[s*.36,-.08,.02],[s*.42,-.28,.02],[s*.58,-.33,.06]],[.13,.05],.1,{n:8,m:8}),c]);P.push([sweep([[s*.2,-.2,-.26],[s*.26,-.34,-.34],[s*.4,-.4,-.4]],[.13,.05],.1,{n:8,m:8}),c])}}
 if(H===23){B(.13,.3,.34,-.16);B(.17,.48,.26,-.18);B(.17,.58,.07,-.16);B(.15,.56,-.13,-.14);B(.12,.62,-.3,-.12);B(.08,.57,-.43,-.1);bow(.26,.42,-.04,'#ff4f7b',1.5)}}

/* ==================== 臉上（256×256 的格子）和大頭照的脖子 ==================== */
const petal=(g,x,y,r,c,m,w=4)=>{g.lineWidth=w;for(let i=0;i<5;i++){const a=i*Math.PI*.4-Math.PI/2;g.beginPath();g.arc(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.48,0,7);g.fillStyle=c;g.fill();g.stroke()}g.beginPath();g.arc(x,y,r*.4,0,7);g.fillStyle=m;g.fill()};
WX.FEAT=(g,f)=>{const heart=(x,y,r,c)=>{g.beginPath();g.moveTo(x,y+r);g.bezierCurveTo(x-r*1.7,y-r*.1,x-r*.8,y-r*1.2,x,y-r*.4);g.bezierCurveTo(x+r*.8,y-r*1.2,x+r*1.7,y-r*.1,x,y+r);g.fillStyle=c;g.fill()},star=(x,y,r,c)=>{g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,q=i%2?r*.38:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fillStyle=c;g.fill();g.lineWidth=3;g.stroke()};
 if(f.paint==='gblush')for(const s of[-1,1])heart(128+s*68,137,15,'#ff6f91');
 if(f.paint==='gspark')for(const s of[-1,1]){star(128+s*62,136,13,'#ffd23e');star(128+s*84,124,9,'#8fe0ff');star(128+s*82,146,7,'#ff9fc0')}
 if(f.paint==='gdaisy')for(const[x,y,r,c]of[[62,140,15,'#ffffff'],[194,142,15,'#ffffff'],[206,124,10,'#ffb3cf']])petal(g,x,y,r,c,'#ffc21f',3);
 const h=f.shades;if(h==='ground')for(const s of[-1,1]){g.beginPath();g.arc(128+s*50,99,40,0,7);g.fillStyle='#ffffff30';g.fill();g.lineWidth=11;g.stroke();g.lineWidth=5;g.strokeStyle='#e8a04a';g.stroke();g.strokeStyle=INK;if(s>0){g.lineWidth=7;g.beginPath();g.moveTo(118,93);g.quadraticCurveTo(128,86,138,93);g.stroke()}}
 if(h==='gcate'){for(const s of[-1,1]){const x=128+s*50;g.beginPath();g.moveTo(x-s*36,88);g.lineTo(x+s*20,76);g.lineTo(x+s*50,58);g.quadraticCurveTo(x+s*46,128,x,128);g.quadraticCurveTo(x-s*36,126,x-s*36,88);g.closePath();g.fillStyle='#2b2b46';g.fill();g.lineWidth=13;g.stroke();g.lineWidth=6;g.strokeStyle='#ff6f91';g.stroke();g.lineWidth=6;g.strokeStyle='#ffffff99';g.beginPath();g.moveTo(x-16,108);g.lineTo(x-4,92);g.stroke();g.strokeStyle=INK}g.lineWidth=9;g.beginPath();g.moveTo(114,90);g.lineTo(142,90);g.stroke()}
 if(h==='gflos'){g.lineWidth=9;g.beginPath();g.moveTo(112,98);g.lineTo(144,98);g.stroke();for(const s of[-1,1]){petal(g,128+s*50,99,44,'#ffb3cf','#5a3a6b',7);g.beginPath();g.arc(128+s*50,99,24,0,7);g.fillStyle='#5a3a6b';g.fill();g.lineWidth=5;g.stroke();g.fillStyle='#fff9';g.beginPath();g.arc(120+s*50,91,6,0,7);g.fill()}}};
WX.NECK=(g,id)=>{const E=(x,y,a,b,c)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fillStyle=c;g.fill();g.stroke()};
 if(id==='grib'){for(const s of[-1,1]){g.beginPath();g.moveTo(100,172);g.lineTo(100+s*18,206);g.lineTo(100+s*8,206);g.closePath();g.fillStyle='#ff8fb0';g.fill();g.stroke();E(100+s*15,170,14,10,'#ff8fb0')}E(100,171,6,7,'#ff5f8c')}
 if(id==='gfur'){for(let i=0;i<8;i++)E(58+i*12,166+Math.sin(i/7*Math.PI)*8,13,13,'#ffd9e6');E(122,192,13,15,'#ffd9e6')}
 if(id==='gpearl'||id==='gcandy')for(let i=0;i<9;i++){g.lineWidth=3;const a=.15+i/8*(Math.PI-.3);E(100+Math.cos(a)*38,160+Math.sin(a)*26,6.5,6.5,id==='gpearl'?'#fffaf0':['#ff7fb0','#ffd23e','#7fd6f5','#9be07a'][i%4])}};

// 大頭照的耳環，x、y 是耳垂
const ears=(g,id,x,y,s)=>{const C=(u,v,r,c)=>{g.beginPath();g.arc(x+u,y+v,r,0,7);if(c){g.fillStyle=c;g.fill()}g.stroke()};g.save();g.lineWidth=3;g.strokeStyle=INK;
 if(id==='gesta'){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?4.5:10;g.lineTo(x+Math.cos(a)*r,y+8+Math.sin(a)*r)}g.closePath();g.fillStyle='#ffd23e';g.fill();g.stroke()}
 if(id==='gecher'){C(-4,11,5.5,'#e8303f');C(5,13,5.5,'#e8303f')}if(id==='gefry'){g.beginPath();g.ellipse(x,y+10,8,11,.2,0,7);g.fillStyle='#d98a2b';g.fill();g.stroke()}
 if(id==='gehoop'){g.lineWidth=8;C(0,13,11);g.lineWidth=3.5;g.strokeStyle='#ffcf3a';C(0,13,11)}if(id==='gepea'){C(0,2,4,'#fffaf0');C(0,11,6.5,'#fffaf0')}g.restore()};

/* ==================== 動作（單位和 wear.js 的 pose 一樣） ==================== */
const sin=Math.sin,abs=Math.abs,HIP=[[30,206],[0,224]];
WX.POSE={
 gback(o,t){o.L=o.R=[[10,212],[-16,236]];o.bk=1;o.tilt=sin(t*1.8)*.045},
 gskirt(o,t){const a=sin(t*2.4);o.L=o.R=[[26,204],[36,228-abs(a)*5]];o.tilt=a*.05;o.dy=0},
 gcheek(o,t){o.L=o.R=[[16,206],[-10,160]];o.f=1;o.z2=.12;o.tilt=sin(t*2)*.07;o.mood='happy'},
 gsway(o,t){const a=sin(t*3.4);o.tilt=a*.1;o.L=[[22,204],[26+a*8,222]];o.R=[[22,204],[26-a*8,222]];o.mood='happy'},
 gheart(o,t){o.L=o.R=[[26,188],[-9,186+sin(t*7)*3]];o.f=1;o.z2=.1;o.it='gh';o.dy=abs(sin(t*3.5))*6},
 gpeace(o,t){o.dy=abs(sin(t*6))*30;o.L=HIP;o.R=[[28,178],[28,136]];o.it='gp';o.tilt=-.06},
 gcheer(o,t){const k=(t*2.6|0)%4,d=abs(sin(t*2.6*Math.PI))*8;o.dy=d;o.L=k===0||k===3?[[26,160],[36,112]]:k===1?HIP:[[34,182],[64,182]];o.R=k===1||k===3?[[26,160],[36,112]]:k===0?HIP:[[34,182],[64,182]];o.feet=k===3?8:4;o.it='gpom'},
 gjab(o,t){const k=sin(t*16);o.L=[[18,200],[k>0?-4:10,k>0?172:190]];o.R=[[18,200],[k<0?-4:10,k<0?172:190]];o.f=1;o.jab=k;o.dy=abs(k)*4;o.mood='angry'},
 gtwirl(o,t){const u=t%2.4;if(u<1.5){o.yaw=.16+u/1.5*Math.PI*4;o.L=o.R=[[28,178],[50,186]];o.dy=6}else{o.L=[[26,204],[40,224]];o.R=[[18,206],[-30,196]];o.fr=1;o.tilt=.14*sin(Math.min(1,(u-1.5)/.9)*Math.PI)}},
 gleap(o,t){const u=Math.min(1,(t%1.6)/1.1),s=sin(u*Math.PI);o.dy=s*105;o.yaw=.16+u*u*(3-2*u)*Math.PI*2;o.L=o.R=[[24+s*4,188-s*36],[30+s*18,214-s*92]];o.split=s}};
Object.assign(WX.DUR,{gheart:2,gpeace:Math.PI/2,gcheer:3.08,gjab:1.6,gtwirl:2.4,gleap:1.6});
// 做動作時手上出現的東西，原點是右手掌
const ITEM={gh:(sph,at)=>[[at(new T.ConeGeometry(.15,.24,14).scale(1,1,.5).rotateZ(Math.PI),-.3,.09,.1),'#ff4f7b'],[at(sph(.1).scale(1,1,.6),-.375,.25,.1),'#ff4f7b'],[at(sph(.1).scale(1,1,.6),-.225,.25,.1),'#ff4f7b']],gp:(sph,at,sk)=>[-1,1].map(s=>[sweep([[s*.03,.06,.02],[s*.085,.27,.03]],.036,.036,{n:6,m:8}),sk]),gpom:(sph,at)=>pom(sph,at)};
const pom=(sph,at)=>[[0,0,0],[.13,.05,0],[-.13,.05,0],[0,.14,0],[.08,-.1,.03],[-.08,-.1,.03],[0,.02,.13]].map(([x,y,z],i)=>[at(sph(.12),x,y,z),i%2?'#ffd23e':'#ff6f91']);

/* ==================== 3D：衣服和裝飾品。B 是上半身，腰的高度是 0 ==================== */
const box=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z),cyl=(a,b,h,n=16)=>new T.CylinderGeometry(a,b,h,n),ring=(r,w,sx,sz,y)=>new T.TorusGeometry(r,w,8,26).rotateX(Math.PI/2).scale(sx,1,sz).translate(0,y,0);
// 裙子：一圈一圈的點拉成面，pl 是百褶
function skirt(w,r,y1,pl){const N=pl?28:24,R=[[.255*w,.08],[.285*w,.0],[(.285*w+r)/2+.02,y1*.5],[r,y1]],p=[],ix=[];R.forEach(([a,y],k)=>{for(let i=0;i<=N;i++){const t=i/N*Math.PI*2,q=a*(pl&&k>1&&i%2?.9:1);p.push(Math.sin(t)*q,y,Math.cos(t)*q*.86)}});for(let k=0;k<3;k++)for(let i=0;i<N;i++){const a=k*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const top=new T.CircleGeometry(r*.98,N).rotateX(Math.PI/2).scale(1,1,.86).translate(0,y1+.01,0);return[g,top]}
const C1=Object.fromEntries(CLOTH.map(x=>[x[0],x]));
/* 平常的衣服照身分換顏色：j 上衣、b 裙子 */
const plain=(j,b)=>['','平常的衣服',0,0,j,{pf:j,sk:[b,.48,-.38,j],col:1,shoe:'#fffdf2'}];
function dress(x,cap){const o=x[5];return{j:o.team?cap:x[4],leg:o.leg,sock:o.sock,shoe:o.shoe}}
function gear(x,f,cap){return(q,bake,sph,at)=>{const id=x?.[0],o=x?.[5]||{},w=q.o.w||1,F=.222*w,P=[],b=(a,p,k=.02)=>a.length&&p.add(bake(a,k)),c=k=>k==='team'?cap:k,bw=(x,y,z,k,s,m=k)=>[...[-1,1].map(i=>[at(new T.ConeGeometry(.11*s,.2*s,9).rotateZ(i*Math.PI/2).scale(1,1,.6),x+i*.1*s,y,z),k]),[at(sph(.05*s),x,y,z+.02*s),m]];
 if(o.sk){const[k,r,y,h,pl]=o.sk,[g,t]=skirt(w,r*Math.max(.92,w),y,pl);P.push([g,k],[t,k,1]);if(h)P.push([ring(r*Math.max(.92,w),.028,1,.86,y+.015),c(h)])}
 // 袖子接在手臂上，跟著手臂動
 for(const a of q.arms){if(o.pf)b([[at(sph(.165).scale(1,.85,1),0,.05,0),o.pf],[at(new T.TorusGeometry(.118,.02,6,16).rotateX(Math.PI/2),0,.15,0),o.pf==='#ffffff'?'#9fd0ff':'#ffffff']],a.u);if(o.sl){b([[at(cyl(.102,.11,.24),0,.1,0),o.sl],[at(sph(.1),0,-.01,0),o.sl],[at(cyl(.112,.112,.05),0,.22,0),id==='gteam'?cap:id==='gfluff'?'#ffe3ee':'#ffffff']],a.f)}}
 if(o.col)P.push(...[-1,1].map(s=>[at(sph(.1).scale(1.15,.45,.55).rotateZ(-s*.35),s*.1,.43,F-.01),'#ffffff']),...[.26,.13].map(y=>[at(sph(.028),0,y,F+.005),'#ffffff']));
 if(id==='gsail')P.push([new T.ConeGeometry(.2,.3,3).rotateZ(Math.PI).scale(1,1,.2).translate(0,.34,F-.01),'#2b4a7a'],[new T.ConeGeometry(.1,.17,3).rotateZ(Math.PI).scale(1,1,.24).translate(0,.4,F+.02),'#ffffff'],...bw(0,.23,F+.05,'#ff5a6e',.9),[box(.44,.3,.03,0,.34,-F-.015),'#2b4a7a'],[box(.38,.03,.04,0,.25,-F-.02),'#ffffff',1]);
 if(id==='ggym')P.push([box(.05,.5,.03,0,.2,F),'#fffdf2',1],[new T.TorusGeometry(.2,.06,8,18).rotateX(Math.PI/2).translate(0,.47,0),'#fffdf2'],[at(sph(.05).scale(1,1,.4),.13,.32,F),'#ffd23e']);
 if(id==='gcard')P.push([new T.ConeGeometry(.14,.3,3).rotateZ(Math.PI).scale(1,1,.25).translate(0,.37,F-.015),'#ffffff'],...bw(0,.42,F+.04,'#c9484f',.7),[box(.03,.26,.03,0,.07,F),'#d8b56a',1],...[.16,.04].map(y=>[at(sph(.03),.05,y,F+.01),'#8a5330']),[ring(.275*w,.04,1,.8,-.02),'#f3d48c']);
 if(id==='gcard')P.push(...[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4+.2;return[new T.BoxGeometry(.03,.36,.012).rotateX(-.42).translate(0,-.17,.4*w).applyMatrix4(new T.Matrix4().makeRotationY(a)).scale(1,1,.87),'#ffd9a0',1]}));
 if(id==='gteam')P.push([box(.04,.48,.03,0,.22,F),'#fffdf2',1],...[.1,.23,.36].map(y=>[at(sph(.026),0,y,F+.02),INK,1]),[at(sph(.07).scale(1.1,.95,.35).translate(0,0,0),.13,.3,F-.01),'#ff6f91'],[ring(.27*w,.035,1,.8,.0),'#fffdf2']);
 if(id==='gover')P.push([at(cyl(.288*w,.3*w,.2).scale(1,1,.82),0,-.02,0),'#5b8fd6'],[box(.3*w,.28,.05,0,.2,F-.01),'#5b8fd6'],[box(.17,.1,.03,0,.2,F+.03),'#7facec'],...[-1,1].flatMap(s=>[[sweep([[s*.12*w,.3,F],[s*.15*w,.5,F*.7],[s*.13*w,.54,-.05],[s*.1*w,.3,-F]],.034,.02,{n:12,m:6}),'#5b8fd6'],[at(sph(.032),s*.12*w,.31,F+.03),'#ffd23e']]),...[-1,1].map(s=>[sweep([[s*.12,-.02,F*.9],[s*.13,-.1,F*.95]],.04,.02,{n:4,m:6}),'#4a7bc2']),...[.44,.36].map(y=>[at(new T.TorusGeometry(.245*w,.014,6,24).rotateX(Math.PI/2).scale(1,1,.82),0,y,0),'#ff8fa8',1]));
 if(id==='gflow'||id==='gquilt'){const Q=id==='gquilt';for(let i=0;i<(Q?17:26);i++){const a=i*2.4+.3,y=i%3?-.1-(i*.073%.27):.1+(i*.05%.27),r=y<0?(.285*w+(.5*Math.max(.92,w)-.285*w)*(-y/.44)):.24*w,z=y<0?.86:.8,s=Q?1.55:.9,x0=Math.sin(a)*(r+.0),z0=Math.cos(a)*(r+.0)*z,cs=Q?['#ffb3cf','#ffffff','#ffd23e'][i%3]:['#ff8fa8','#8fb8f0','#ffb347'][i%3];for(let k=0;k<5;k++){const t=k*Math.PI*.4,u=Math.cos(t)*.032*s,v=Math.sin(t)*.032*s;P.push([at(sph(.026*s,),x0+u*Math.cos(a),y+v,z0-u*Math.sin(a)),cs,1])}P.push([at(sph(.02*s),x0*1.06,y,z0*1.06),Q?'#ffcf3a':'#ffe66b',1]);if(Q)P.push([at(sph(.04).scale(1.5,.7,.6),x0+.085*Math.cos(a),y-.05,z0-.085*Math.sin(a)),'#2f8f5b',1])}P.push(...(Q?[[box(.05,.1,.03,0,.44,F-.02),'#ffcf3a'],[sweep([[.0,.44,F],[.1,.34,F+.02],[.2,.24,F-.05]],.02,.02,{n:8,m:6}),'#ffcf3a'],[ring(.265*w,.045,1,.82,.03),'#2f8f5b']]:[[ring(.265*w,.04,1,.82,.03),'#ff8fa8'],...bw(0,.04,F+.05,'#ff8fa8',.8)]))}
 if(id==='gfrog'){P.push(...[.08,.22,.36].map(y=>[at(sph(.042),0,y,F),'#ffd23e']));b([[new T.SphereGeometry(.46,20,12,0,Math.PI*2,0,1.55).rotateX(-.42),'#6ccf5f'],...[-1,1].flatMap(s=>[[at(sph(.13),s*.22,.44,.06),'#6ccf5f'],[at(sph(.085),s*.22,.47,.14),'#ffffff'],[at(sph(.045),s*.22,.475,.215),INK,1]])],q.H)}
 if(id==='gcake')P.push([box(.38*w,.34,.04,0,.16,F),'#ffffff'],[new T.BoxGeometry(.44*w,.36,.03).rotateX(-.45).translate(0,-.17,F+.15),'#ffffff'],[at(cyl(.07,.055,.08),0,.16,F+.04),'#e8a04a'],[at(sph(.075).scale(1,.8,1),0,.225,F+.045),'#ff8fb0'],[at(sph(.03),0,.29,F+.05),'#e8402f'],...bw(0,.02,-F-.06,'#ffffff',1.7));
 if(id==='gfluff')P.push(...Array.from({length:11},(_,i)=>{const a=i*Math.PI*2/11;return[at(sph(.1),Math.sin(a)*.25,.47-Math.cos(a)*.07,Math.cos(a)*.23+.02),'#ffe3ee']}),...Array.from({length:14},(_,i)=>{const a=i*Math.PI/7;return[at(sph(.1),Math.sin(a)*.46,-.33,Math.cos(a)*.4),'#ffe3ee']}),...[.28,.1].map(y=>[at(sph(.06),0,y,F+.01),'#ff8fb0']));
 if(id==='gprin')P.push([ring(.27*w,.04,1,.82,.03),'#ffd23e'],...Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return[at(sph(.105).scale(1,.75,.8),Math.sin(a)*.58,-.43,Math.cos(a)*.5),'#ffffff']}),...bw(0,.36,F+.02,'#ffffff',.9,'#ffd23e'),...Array.from({length:5},(_,i)=>{const a=(i-2)*.5;return bw(Math.sin(a)*.47,-.24,Math.cos(a)*.42,'#ff9fc0',.5)}).flat());
 if(id==='gberry'){P.push([at(sph(.44).scale(1.02,1.02,.86),0,.1,0),'#ff4f5f'],...Array.from({length:18},(_,i)=>{const y=.34-(i%4)*.16,a=i*1.05+(i%4)*.4,r=Math.sqrt(Math.max(.02,1-((y)/.449)**2))*.449;return[at(sph(.026).scale(.8,1.4,.8),Math.sin(a)*r,.1+y,Math.cos(a)*r*.85),'#fff0a8',1]}),...Array.from({length:7},(_,i)=>{const a=i*Math.PI*2/7;return[new T.ConeGeometry(.1,.32,5).scale(1,1,.4).rotateX(Math.PI/2+.45).translate(0,.47,.24).applyMatrix4(new T.Matrix4().makeRotationY(a)),'#4fae45']}));if(!f.hat)b([...Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return[new T.ConeGeometry(.1,.3,5).scale(1,1,.4).rotateX(Math.PI/2+.55).translate(0,.4,.15).applyMatrix4(new T.Matrix4().makeRotationY(a)),'#4fae45']}),[sweep([[0,.38,0],[0,.5,0],[.05,.6,0]],.035,.035,{n:6,m:6}),'#4fae45']],q.H)}
 if(id==='gstar')P.push([ring(.27*w,.035,1,.82,.03),'#ffe66b'],...Array.from({length:44},(_,i)=>{const a=i*2.4,y=i%3?-.08-(i*.061%.42):.1+(i*.043%.28),r=y<0?.285*w+(.6*Math.max(.92,w)-.285*w)*(-y/.56):.27*w;return[i%4?at(sph(.02),Math.sin(a)*r,y,Math.cos(a)*r*(y<0?.86:.8)):at(new T.OctahedronGeometry(.045),Math.sin(a)*(r+.01),y,Math.cos(a)*(r+.01)*(y<0?.86:.8)),i%2?'#ffffff':'#ffe66b',1]}));
 b(P,q.B);
 /* 裝飾品。頭上的在 C，已經照髮型調過高低 */
 let C=q.C;if(f.hat?.[0]==='g'){C=new T.Group();C.position.y=WX.lift(f);q.C.add(C)}
 const h=f.hat,H=[];if(h==='gbow')H.push(...[-1,1].map(s=>[at(new T.ConeGeometry(.2,.36,10).rotateZ(s*Math.PI/2).scale(1,1,.55),s*.19,.5,0),'#ff4f7b']),[at(sph(.1),0,.5,.02),'#ff85a5'],...[-1,1].map(s=>[at(sph(.035).scale(1,1,.5),s*.2,.53,.1),'#ffffff',1]));
 if(h==='gegg')H.push([at(sph(.17).scale(1.25,.9,.3).rotateY(.5),.24,.24,.27),'#ffffff'],[at(sph(.085).scale(1,1,.65).rotateY(.5),.255,.245,.325),'#ffc21f']);
 if(h==='gstraw')for(const[x,y,z,s]of[[.27,.25,.26,1],[-.3,.22,.24,.8]])H.push([at(sph(.1*s).scale(1,1.2,.8),x,y,z),'#ff4f5f'],[at(new T.ConeGeometry(.09*s,.08*s,6).rotateX(Math.PI),x,y+.12*s,z),'#4fae45'],...[[-.03,.02],[.035,-.02],[0,.06]].map(([u,v])=>[at(sph(.014),x+u*s,y+v*s,z+.085*s),'#fff0a8',1]));
 if(h==='gband'){H.push([new T.TorusGeometry(.38,.03,8,26).rotateX(Math.PI/2-.16).translate(0,.2,0),'#4fae45']);for(let i=0;i<9;i++){const a=i*Math.PI*2/9,x=Math.sin(a)*.4,z=Math.cos(a)*.4,y=.2+z*.16;H.push([at(sph(.085).scale(1,1,.9),x,y,z),['#ff9fc0','#ffffff','#ffd23e'][i%3]],[at(sph(.035),x*1.19,y,z*1.19),i%3===2?'#ff8a3d':'#ffc21f',1])}}
 if(h==='gberet')H.push([at(sph(.4).scale(1.12,.42,1.05).rotateZ(-.22),.07,.36,-.03),'#c9484f'],[sweep([[.13,.5,-.03],[.15,.6,-.03]],.03,.03,{n:4,m:6}),'#c9484f'],[new T.TorusGeometry(.335,.035,8,24).rotateX(Math.PI/2).rotateZ(-.08).translate(0,.26,0),'#9c343b']);
 if(h==='gpom')H.push([at(sph(.425,0,7,0,1.4),0,.02,-.01),'#8fc8f5'],[new T.TorusGeometry(.41,.07,8,26).rotateX(Math.PI/2-.08).translate(0,.1,0),'#ffffff'],[at(sph(.14),0,.52,0),'#ffffff'],...[-1,1].flatMap(s=>[[sweep([[s*.42,.05,.06],[s*.45,-.16,.1]],.03,.03,{n:5,m:6}),'#8fc8f5'],[at(sph(.085),s*.45,-.24,.11),'#ffffff']]));
 if(h==='gnest')H.push([new T.TorusGeometry(.22,.09,8,16).rotateX(Math.PI/2).translate(0,.42,0),'#a8743f'],[new T.TorusGeometry(.19,.06,7,13).rotateX(Math.PI/2+.1).translate(0,.5,0),'#c9945a'],[at(sph(.13),-.08,.56,.02),'#ffe066'],[at(sph(.11),.12,.53,-.03),'#ffe066'],[at(new T.ConeGeometry(.035,.07,6).rotateX(Math.PI/2),-.08,.56,.16),'#ff8a1e'],[at(new T.ConeGeometry(.03,.06,6).rotateX(Math.PI/2),.12,.53,.09),'#ff8a1e'],...[[-.125,.6,.125],[-.035,.6,.125],[.085,.56,.06],[.155,.56,.06]].map(p=>[at(sph(.02),...p),INK,1]));
 if(h==='gtiara')H.push([new T.TorusGeometry(.24,.03,8,22,Math.PI).rotateX(-Math.PI/2+.0).rotateY(Math.PI).rotateX(0).translate(0,.37,.05),'#ffd23e'],...[-2,-1,0,1,2].flatMap(i=>{const a=i*.5,x=Math.sin(a)*.24,z=Math.cos(a)*.24+.05,l=.24-Math.abs(i)*.05;return[[at(new T.ConeGeometry(.055,l,6),x,.38+l/2,z),'#ffd23e'],[at(sph(.035),x,.4+l,z),i%2?'#8fe0ff':'#ff6f91']]}));
 b(H,C);
 const n=f.neck,N=[];if(n==='grib')N.push(...bw(0,.41,.27,'#ff8fb0',1.25,'#ff5f8c'),...[-1,1].map(s=>[sweep([[s*.02,.4,.27],[s*.09,.26,.28],[s*.07,.14,.26]],[.03,.04],.015,{n:6,m:6}),'#ff8fb0']));
 if(n==='gcandy')N.push(...Array.from({length:14},(_,i)=>{const a=i*Math.PI/7;return[at(sph(.05),Math.sin(a)*.26,.46-Math.cos(a)*.1,Math.cos(a)*.245+.03),['#ff7fb0','#ffd23e','#7fd6f5','#9be07a'][i%4]]}),[at(sph(.085),0,.25,.29),'#ff5a6e'],...[-1,1].map(s=>[at(new T.ConeGeometry(.07,.1,7).rotateZ(s*Math.PI/2).scale(1,1,.6),s*.12,.25,.29),'#ffffff']));
 if(n==='gfur')N.push(...Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return[at(sph(.125),Math.sin(a)*.27,.47-Math.cos(a)*.07,Math.cos(a)*.25+.02),'#ffd9e6']}),...[[.12,.32,.3],[.14,.19,.31],[.14,.06,.29]].map(p=>[at(sph(.1),...p),'#ffd9e6']));
 if(n==='gpearl')N.push(...Array.from({length:20},(_,i)=>{const a=i*Math.PI/10;return[at(sph(.045),Math.sin(a)*.26,.45-Math.cos(a)*.13,Math.cos(a)*.245+.035),'#fffaf0']}),[at(sph(.07),0,.25,.285),'#fffaf0']);
 // 耳環掛在兩邊耳垂下面
 const e=f.erg,ER=[];if(e)for(const s of[-1,1]){const x=s*.455,y=-.12,z=.07,A=(a,c,i)=>ER.push([a.translate(x,y,z),c,i]);
  if(e==='gesta'){const S=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.05:.11;S.lineTo(Math.cos(a)*r,Math.sin(a)*r)}A(new T.ExtrudeGeometry(S,{depth:.035,bevelEnabled:false}).translate(0,-.07,0),'#ffd23e')}
  if(e==='gecher'){for(const[u,v]of[[-.045,-.15],[.05,-.17]]){A(sph(.062).translate(u,v,0),'#e8303f');A(sweep([[u,v+.05,0],[u*.5,v+.11,0],[0,0,0]],.01,.01,{n:5,m:5}),'#4fae45')}A(sph(.04).scale(1.5,.6,.6).translate(.03,0,0),'#4fae45')}
  if(e==='gefry'){A(sph(.1).scale(1,1.3,.45).rotateZ(s*.2).translate(0,-.11,0),'#d98a2b');for(const[u,v]of[[-.03,-.07],[.035,-.13],[-.02,-.17]])A(sph(.018).translate(u,v,.045),'#8a4f1f',1)}
  if(e==='gehoop')A(new T.TorusGeometry(.11,.022,8,22).rotateY(-s*.35).translate(0,-.11,0),'#ffcf3a');
  if(e==='gepea'){A(sph(.035).translate(0,0,0),'#ffcf3a');A(sph(.075).translate(0,-.1,0),'#fffaf0')}}
 b(ER,q.H,.016);
 // 手環套在兩隻手腕上，手臂轉了也看得到
 const r=f.brc;if(r)for(const a of q.arms){const R=[],rg=(y,t,c,rr=.118)=>R.push([at(new T.TorusGeometry(rr,t,8,20).rotateX(Math.PI/2),0,y,0),c]),rnd=(n,fn)=>{for(let i=0;i<n;i++){const t=i*Math.PI*2/n;fn(Math.sin(t)*.125,Math.cos(t)*.125,i)}};
  if(r==='gbbead')rnd(9,(x,z,i)=>R.push([at(sph(.043),x,.17,z),['#ff7fb0','#ffd23e','#7fd6f5','#9be07a'][i%4]]));
  if(r==='gbsew'){R.push([at(cyl(.125,.125,.1),0,.17,0),'#ffffff']);rnd(9,(x,z,i)=>R.push([at(new T.BoxGeometry(.016,.07,.016).rotateZ(.5),x*1.03,.17,z*1.03),'#e8402f',1]))}
  if(r==='gbflow'){rg(.17,.022,'#4fae45');rnd(6,(x,z,i)=>{R.push([at(sph(.05),x,.17,z),i%2?'#ffffff':'#ff9fc0']);R.push([at(sph(.022),x*1.35,.17,z*1.35),'#ffc21f',1])})}
  if(r==='gbbell'){rg(.19,.024,'#ff5f6f');rnd(4,(x,z)=>{R.push([at(sph(.05),x*1.1,.14,z*1.1),'#ffd23e']);R.push([at(sph(.014),x*1.45,.125,z*1.45),INK,1])})}
  if(r==='gbgold')for(const y of[.1,.155,.21])rg(y,.023,'#ffcf3a');b(R,a.b,.014)}
 // 手提包：原點是左手掌，body.js 讓它一直垂直掛著
 const g=f.hbg;if(g){const G=new T.Group(),Q=[],hd=(w,h,c)=>Q.push([sweep([[-w,-.2,0],[-w*.8,-.2+h*.75,0],[0,-.2+h,0],[w*.8,-.2+h*.75,0],[w,-.2,0]],.02,.02,{n:12,m:6}),c]);
  if(g==='ghtote'){hd(.11,.24,'#c9a06a');Q.push([box(.36,.36,.13,0,-.36,0),'#fff3dc'],[at(sph(.09).scale(1,1.25,.25).rotateZ(.2),0,-.37,.07),'#d98a2b'],[at(sph(.016),-.03,-.33,.095),'#8a4f1f',1],[at(sph(.016),.03,-.39,.095),'#8a4f1f',1])}
  if(g==='ghstraw'){hd(.1,.24,'#4fae45');Q.push([at(sph(.2).scale(1,1.05,.55),0,-.37,0),'#ff4f5f'],...[-.1,0,.1].map(x=>[at(new T.ConeGeometry(.06,.11,5).rotateX(Math.PI),x,-.2,.05),'#4fae45']),...[[-.09,-.33],[.09,-.33],[0,-.38],[-.07,-.46],[.07,-.46]].map(([x,y])=>[at(sph(.016).scale(.8,1.4,.8),x,y,.107),'#fff0a8',1]))}
  if(g==='ghbase'){hd(.12,.24,'#e8402f');Q.push([at(new T.BoxGeometry(.38,.38,.14),0,-.37,0),'#ffffff'],[at(new T.BoxGeometry(.3,.3,.01),0,-.37,.073),'#e8eef2',1],[at(sph(.055).scale(1.4,.7,.2),.07,-.45,.075),'#c98750',1],[at(sph(.035),0,-.24,.08),'#ffd23e'])}
  if(g==='ghcat'){hd(.1,.24,'#ff6f91');Q.push([at(sph(.2).scale(1.05,.95,.6),0,-.37,0),'#39434f'],...[-1,1].flatMap(s=>[[at(new T.ConeGeometry(.07,.13,4),s*.12,-.19,0),'#39434f'],[at(sph(.035).scale(1,1.2,.5),s*.075,-.35,.11),'#ffd23e',1],[at(sph(.014).scale(.7,1.8,1),s*.075,-.35,.13),INK,1]]),[at(sph(.022),0,-.4,.125),'#ff8fb0',1])}
  if(g==='ghgem'){hd(.12,.2,'#ffcf3a');Q.push([box(.38,.24,.12,0,-.32,0),'#8a5fe0'],[box(.4,.03,.14,0,-.2,0),'#ffcf3a'],[at(new T.OctahedronGeometry(.06),0,-.27,.08),'#9ff0ff'],...Array.from({length:10},(_,i)=>[at(sph(.016),-.15+(i*.113%.3),-.27-(i*.047%.13),.062),i%2?'#ffe66b':'#ffffff',1]))}
  b(Q,G,.018);q.R.add(G);q.bag=G}
 const k=f.bk;if(k==='gbear')N.push(...[-1,1].map(s=>[sweep([[s*.17,.56,-.02],[s*.17,.5,.19],[s*.18,.3,.235],[s*.2,.1,.2]],.035,.022,{n:8,m:6}),'#8a5a34']),...(()=>{const X=.34,Y=.72,b='#c98a4f';return[[at(sph(.33).scale(1.1,1,.6),0,.16,-.36),b],[at(sph(.25).scale(1.08,.95,.8),X,Y,-.28),b],...[-1,1].flatMap(s=>[[at(sph(.095),X+s*.21,Y+.2,-.28),b],[at(sph(.03),X+s*.09,Y+.05,-.085),INK,1]]),[at(sph(.1).scale(1.1,.8,.6),X,Y-.05,-.1),'#ffe6c4'],[at(sph(.033),X,Y-.02,-.04),INK,1],[at(sph(.085),X+.1,Y-.2,-.06),b]]})());
 if(k==='gball')for(const[x,y,z,c]of[[-.5,1.3,-.35,'#ff6f91'],[.52,1.42,-.4,'#ffd23e'],[-.16,1.75,-.5,'#7fd6f5'],[.26,1.9,-.45,'#9be07a']])N.push([at(sph(.2).scale(1,1.18,1),x,y,z),c],[at(new T.ConeGeometry(.045,.07,6),x,y-.25,z),c],[sweep([[x,y-.27,z],[x*.6,(y+.1)/2,-.5],[0,.05,-.25]],.011,.011,{n:8,m:5}),INK,1]);
 if(k==='gsash')N.push(...[-1,1].flatMap(s=>[[at(new T.ConeGeometry(.42,.7,10).rotateZ(s*Math.PI/2).scale(1,1,.4),s*.4,.24,-.36),'#ff8fb0'],[sweep([[s*.05,.02,-.36],[s*.17,-.24,-.46],[s*.22,-.48,-.54]],[.06,.1],.025,{n:8,m:6}),'#ff8fb0']]),[at(sph(.14),0,.24,-.4),'#ff5f8c'],[ring(.275*w,.045,1,.82,.04),'#ff8fb0']);
 if(k==='gwing')N.push(...[-1,1].flatMap(s=>[[.5,.58,.24,.5],[.62,.36,.2,.25],[.5,.16,.16,0]].map(([x,y,r,z])=>[at(sph(r).scale(1.5,.72,.35).rotateZ(s*z),s*x,y,-.36),'#ffffff'])));
 b(N,q.B);
 // 做動作用的東西：愛心、比耶的兩根手指、兩顆彩球
 for(const i in ITEM){const g=new T.Group();g.add(bake(ITEM[i](sph,at,q.o.sk),.02));g.visible=false;q.R.add(g);(q.it||={})[i]=g}const p2=new T.Group();p2.add(bake(pom(sph,at),.02));p2.visible=false;q.R.add(p2);q.it2={gpom:p2}}}
return{HAIR,DYES,HC,CLOTH,C1,LIST,SAID,HP,hair,plain,dress,gear,ears}};
