/* 生涯的裝飾品和人物動作：名字、價錢、2D 和 3D 的樣子都在這裡。
   跟 pro.js 的 SHOP 一樣存在存檔的 own（買過的）和 eq（正在用的），全部只換外觀，不影響球技。金額單位是萬元。
   要加新的：在 LIST 加一行，再到下面對應的那一段畫出來。代號存在存檔裡，用過的不要改名。 */
window.makeWear=function({INK,sweep}){
/* ==================== 可以調整的名單和價錢 ==================== */
// 每一行：代號、名字、價錢、說明、哪一格（同一格只能用一個）、顏色。打架時 3D 的自己也會戴著
const LIST=[
 ['bare','脫下帽子',0,'','cap'],// 不用錢，露出捏臉選的髮型，高中就能用。跟頭上的裝飾分開選，存在存檔的 nocap
 ['party','派對帽',40,'','head'],['ear','貓耳朵',120,'','head'],['duck','黃色小鴨',180,'','head'],['halo','天使光環',350,'','head'],['mask','捕手面罩',150,'','head'],
 ['dive','潛水鏡',60,'','shades'],['heart','愛心眼鏡',100,'','shades'],['star','星星眼鏡',150,'','shades'],['mono','單片眼鏡',260,'','shades'],
 ['black','眼下黑膠',20,'','paint'],['cat','貓鬍鬚',40,'','paint'],['bolt','閃電彩繪',80,'','paint'],
 ['bow','紅領結',40,'','neck'],['scarf','加油圍巾',70,'','neck'],['lei','花圈',90,'','neck'],['medal','大金牌',400,'','neck'],
 ['band','紅白護腕',30,'','wrist',['#ff5a45','#fff']],['rain','彩色手環',50,'','wrist',['#ffd23e','#35b56a','#3f8fe8']],['watch','大金錶',900,'','wrist',['#ffcf3a']],
 ['bag','小學生書包',60,'','back'],['guitar','吉他',300,'','back'],['bfly','蝴蝶翅膀',500,'','back'],['jet','噴射背包',1500,'','back'],
 ['shoeB','天空藍球鞋',60,'','shoe','#4cb8ff'],['shoeG','青蛙綠球鞋',60,'','shoe','#58cf5a'],['shoeAu','黃金球鞋',1000,'','shoe','#e0a21c'],
 // 手上拿的，家門口和贏球畫面看得到，打架時會先放下
 ['hbat','拄著球棒',30,'','hold'],['hstick','加油棒',40,'','hold'],['hball','一桶棒球',60,'','hold'],['hbase','抱著壘包',80,'','hold'],['hflag','加油大旗',100,'','hold'],['hhorn','大聲公',120,'','hold'],['hbase2','頭頂壘包',150,'','hold'],['hhome','拔走的本壘板',300,'','hold'],
 // 平常站著的樣子，在家門口看得到
 ['hips','手插腰',30,'','stand'],['cross','雙手抱胸',60,'','stand'],['warm','原地熱身',80,'','stand'],['toss','拋球玩',100,'','stand'],['phone2','滑手機',120,'','stand'],['nap','站著打瞌睡',150,'','stand'],['shoulder','扛著球棒',200,'','stand'],
 // 招牌動作：點自己、贏球和打贏架的時候會做
 ['thumb','比讚',40,'','sig'],['hop','握拳跳',80,'','sig'],['sky','手指天空',120,'','sig'],['flex','秀肌肉',180,'','sig'],['dance','左右搖擺',250,'','sig'],['spin','原地轉圈',350,'','sig'],['toss2','甩棒',600,'','sig'],['flip','後空翻',1200,'','sig']];
// 打扮自己的分頁：代號、名字、裡面有哪幾格。free 是一開始就有、不用錢的那個
const TABS=[['act','動作',['stand','sig']],['hd','頭上',['cap','head']],['fc','臉上',['shades','paint']],['bd','身上',['neck','back']],['hd2','手上',['hold']],['hf','手腳',['wrist','shoe']],['gr','球具',['bat','glove','ball','chair']]];
const SLOT={stand:['平常站著','輕鬆站'],sig:['招牌動作（點自己、贏球時會做）','揮手'],cap:['球帽','戴球帽'],head:['頭上的裝飾','不戴裝飾'],shades:['眼睛'],paint:['臉上彩繪'],hold:['手上拿的','空手'],neck:['脖子'],back:['背後'],wrist:['手腕'],shoe:['球鞋'],bat:['球棒','原本的球棒'],glove:['手套','原本的手套'],ball:['比賽用球（只是樣子不同）','原本的球'],chair:['休息室的座位','普通板凳']};
const BY=Object.fromEntries(LIST.map(x=>[x[0],x]));

/* ==================== 2D：臉上，256×256 的格子，3D 的臉也用這張 ==================== */
function feat(g,f){const E=(x,y,a,b,c)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fillStyle=c;g.fill()};g.save();g.lineCap=g.lineJoin='round';g.strokeStyle=INK;
 if(f.paint==='black')for(const s of[-1,1]){g.beginPath();g.roundRect(128+s*52-25,127,50,17,6);g.fillStyle=INK;g.fill()}
 if(f.paint==='cat'){E(128,136,11,8,'#ff7fb0');g.lineWidth=6;for(const s of[-1,1])for(const[a,b]of[[140,132],[152,153],[164,174]]){g.beginPath();g.moveTo(128+s*58,a);g.lineTo(128+s*100,b);g.stroke()}}
 if(f.paint==='bolt'){g.beginPath();for(const[x,y]of[[200,112],[160,152],[181,155],[164,194],[212,146],[191,143],[214,114]])g.lineTo(x,y);g.closePath();g.fillStyle='#ffd23e';g.fill();g.lineWidth=5;g.stroke()}
 const sh=f.shades;if(sh==='heart'||sh==='star'){g.lineWidth=10;g.beginPath();g.moveTo(112,92);g.lineTo(144,92);g.stroke();for(const s of[-1,1]){const x=128+s*50;g.beginPath();
   if(sh==='heart'){g.moveTo(x,140);g.bezierCurveTo(x-66,98,x-38,52,x,80);g.bezierCurveTo(x+38,52,x+66,98,x,140)}else for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?25:47;g.lineTo(x+Math.cos(a)*r,100+Math.sin(a)*r)}
   g.closePath();g.fillStyle=sh==='heart'?'#ff4f7b':'#ffc21f';g.fill();g.lineWidth=8;g.stroke();g.lineWidth=7;g.strokeStyle='#fffb';g.beginPath();g.moveTo(x-17,94);g.lineTo(x-7,84);g.stroke();g.strokeStyle=INK}}
 if(sh==='dive'){g.lineWidth=12;g.beginPath();g.moveTo(8,96);g.lineTo(248,96);g.stroke();g.beginPath();g.roundRect(34,60,188,76,34);g.fillStyle='#7fdcff88';g.fill();g.lineWidth=18;g.stroke();g.lineWidth=8;g.strokeStyle='#ff9d2e';g.stroke();g.lineWidth=8;g.strokeStyle='#fffc';g.beginPath();g.moveTo(58,104);g.lineTo(78,80);g.stroke()}
 if(sh==='mono'){g.beginPath();g.ellipse(178,98,38,38,0,0,7);g.fillStyle='#d8f3ff66';g.fill();g.lineWidth=15;g.stroke();g.lineWidth=7;g.strokeStyle='#ffcf3a';g.stroke();g.lineWidth=5;g.beginPath();g.moveTo(212,116);g.quadraticCurveTo(236,160,214,206);g.stroke()}

 R.FEAT?.(g,f);g.restore()}
const star=(g,x,y,r,c)=>{g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.5:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fillStyle=c;g.fill();g.stroke()};

// 脖子上的，大頭照看得到。單位和捏臉一樣，c 是球隊顏色
function neck(g,id,c){const P=(f,col)=>{g.beginPath();f();g.fillStyle=col;g.fill();g.stroke()};g.save();g.lineWidth=5;g.strokeStyle=INK;g.lineJoin=g.lineCap='round';
 if(id==='bow'){for(const s of[-1,1])P(()=>{g.moveTo(100,172);g.lineTo(100+s*26,159);g.quadraticCurveTo(100+s*32,172,100+s*26,186);g.closePath()},'#ff5a45');P(()=>g.ellipse(100,172,7,8,0,0,7),'#d9382a')}
 if(id==='scarf'){P(()=>g.roundRect(116,166,23,50,5),c);g.lineWidth=4;g.strokeStyle='#fffdf2';for(const y of[190,202]){g.beginPath();g.moveTo(119,y);g.lineTo(136,y);g.stroke()}g.strokeStyle=INK;g.lineWidth=5;P(()=>g.roundRect(56,154,88,23,11),c);g.fillStyle='#fffdf2';for(const x of[70,90,110,128])g.fillRect(x,157,7,17)}
 if(id==='lei')for(let i=0;i<9;i++){const a=.1+i/8*(Math.PI-.2),x=100+Math.cos(a)*42,y=160+Math.sin(a)*32;g.lineWidth=3.5;P(()=>g.ellipse(x,y,10,10,0,0,7),['#ff7fb0','#fff','#ffd23e'][i%3]);P(()=>g.ellipse(x,y,3,3,0,0,7),'#ff9d2e')}
 if(id==='medal'){for(const[w,col]of[[13,INK],[7,'#3f8fe8']]){g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(74,160);g.lineTo(100,196);g.lineTo(126,160);g.stroke()}g.strokeStyle=INK;g.lineWidth=5;P(()=>g.ellipse(100,207,19,19,0,0,7),'#ffcf3a');g.lineWidth=2.5;star(g,100,207,10,'#fff3b0')}
 R.NECK?.(g,id);g.restore()}

/* ==================== 家門口的動作（body.js 照這個擺） ====================
   單位跟大頭照一樣：肩膀高 180，腳底 314，數字越小越高。L、R 是兩隻手的手肘和手掌：[離身體邊緣多遠, 高度]，往外是正的。f:1 手在身體前面，it 是右手拿的東西。
   dy 跳多高，rot 轉幾圈，yaw 轉向哪裡，tilt 身體歪多少，feet 兩腳往外站多少，mood 表情 */
const REST=[[16,206],[10,234]],RESTR=[[14,208],[8,236]],sin=Math.sin,abs=Math.abs;
function pose(id,t){const o={L:REST,R:RESTR,dy:0,rot:0,tilt:0,feet:0};switch(id){
 case'wave':o.R=[[24,178],[32+sin(t*12)*10,136]];break;
 case'hips':o.L=o.R=[[32,206],[-4,226]];break;
 case'cross':o.L=[[16,212],[-38,206]];o.R=[[16,216],[-34,220]];o.f=1;break;
 case'warm':{const a=sin(t*9);o.dy=abs(a)*9;o.L=[[22,204],[14,180+a*12]];o.R=[[22,204],[14,180-a*12]];o.feet=a*3;break}
 case'toss':{const u=(t*.9)%1;o.R=[[20,210],[36,190+(u<.12||u>.9?5:0)]];o.it='ball';o.u=u*(1-u)*4;break}
 case'phone2':o.R=[[16,216],[-22,206]];o.fr=1;o.it='phone';o.mood='normal';o.tilt=.02;break;
 case'nap':o.tilt=sin(t*1.3)*.09;o.mood='nap';o.z=1;break;
 case'shoulder':o.R=[[24,210],[16,184]];o.it='bat';o.a=.5;break;
 case'thumb':o.R=[[26,200],[34,162+sin(t*9)*4]];o.it='thumb';break;
 case'hop':o.dy=abs(sin(t*7))*46;o.L=o.R=[[26,160],[30,116]];o.feet=o.dy>12?7:0;break;
 case'sky':o.L=[[32,206],[-4,226]];o.R=[[24,156],[38,104+sin(t*6)*3]];o.it='finger';break;
 case'flex':{const a=sin(t*8)*5;o.L=o.R=[[38,180],[24,142+a]];o.big=1;break}
 case'dance':{const a=sin(t*7);o.tilt=a*.13;o.dy=abs(a)*9;o.L=[[24,178-a*16],[34,146-a*40]];o.R=[[24,178+a*16],[34,146+a*40]];o.feet=5;break}
 case'spin':{o.yaw=t*8;o.dy=6;o.L=o.R=[[28,176],[52,170]];break}
 case'toss2':{const u=t%2.2;o.it='bat';if(u<.35){o.R=[[24,210],[16,184]];o.a=.5}else{const k=Math.min(1,(u-.35)/1.1);o.R=[[24,158],[38,118]];o.fly=k;o.L=[[32,206],[-4,226]]}break}
 case'flip':{const u=Math.min(1,(t%1.5)/.95);o.rot=-u*u*(3-2*u);o.dy=sin(u*Math.PI)*120;o.L=o.R=u>0&&u<1?[[20,200],[8,226]]:[[26,160],[34,118]];break}
 default:R.POSE?.[id]?.(o,t)}
 return o}
/* 手上拿的東西。m 是拿法：hand 右手、two 兩手各一個、hug 抱在胸前、top 頂在頭上。P 是平常的手勢，r 是做動作時東西轉多少 */
const HOLD={hbat:{m:'hand',R:[[20,206],[26,222]],r:[.12,0,2.95]},hstick:{m:'two',r:[-.15,0,-.3]},hball:{m:'hand',R:[[16,208],[20,232]],r:[0,0,0]},hbase:{m:'hug',r:[.1,0,.2]},hflag:{m:'hand',R:[[26,206],[34,174]],r:[-.1,0,-.12]},hhorn:{m:'hand',R:[[32,196],[6,158]],fr:1,r:[-.1,1.05,0]},hbase2:{m:'top'},hhome:{m:'hug',r:[.1,0,.2]}};
// 把拿東西的手勢加到動作上。sig 是正在做招牌動作：手照動作走，東西跟著右手
function carry(o,id,sig,t){const h=HOLD[id];if(!h||o.it)return o;o.hold=id;if(h.m==='top'){if(!o.rot)o.L=o.R=[[32,136],[13,70]];o.f=o.fr=0;return o}if(sig){o.hang=1;return o}
 if(h.m==='hug'){o.L=[[20,214],[-4,214]];o.R=[[20,214],[-5,214]];o.f=1;o.z2=.15}else if(h.m==='two'){const a=sin(t*6)*9;o.L=[[24,204],[22+a,172]];o.R=[[24,204],[22+a,172]];o.f=0}else{if(o.f)o.L=REST;o.R=h.R;o.f=0;o.fr=h.fr}return o}
// 一個東西的形狀，原點是手掌（頂在頭上的是頭頂）。two 的左右手顏色不同
function held(id,T,sweep,sph,at,c,bat,s=1){const cyl=(a,b,h,n=14,...x)=>new T.CylinderGeometry(a,b,h,n,...x),box=(x,y,z)=>new T.BoxGeometry(x,y,z);if(HOLD[id].P)return HOLD[id].P(sph,at);/* 送對象的禮物，在 sweet.js */switch(id){
 case'hbat':return[[sweep([[0,-.1,0],[0,.2,0],[0,.78,0]],[.045,.1],.1,{n:12,m:12}),bat[0]],[at(sph(.065).scale(1,.6,1),0,-.11,0),bat[1]]];
 case'hstick':return[[sweep([[0,-.12,0],[0,.3,0],[0,.72,0]],.1,.1,{n:8,m:10}),s<0?'#3f8fe8':'#ff5a45'],[at(cyl(.106,.106,.07),0,.36,0),'#fffdf2']];
 case'hball':{const B=[[-.11,-.17,.13],[.11,-.17,.13],[0,-.17,-.09],[0,-.07,.06]];return[[at(cyl(.25,.19,.36),0,-.4,.03),'#3f8fe8'],[at(cyl(.262,.262,.06),0,-.24,.03),'#fffdf2'],[sweep([[-.23,-.22,.03],[-.17,-.03,.03],[0,.02,.03],[.17,-.03,.03],[.23,-.22,.03]],.022,.022,{n:10,m:6}),'#56636f'],...B.map(([x,y,z])=>[at(sph(.11),x,y,z),'#ffffff']),...B.flatMap(([x,y,z])=>[-1,1].map(s=>[at(new T.TorusGeometry(.075,.011,6,18).rotateY(s*1.05),x+s*.07,y,z+.045),'#e8402f',1]))]}
 case'hbase':{/* 帆布壘包：厚厚的方枕頭，邊邊有滾邊，沾到紅土 */const q=new T.Shape(),h=.31;q.moveTo(-h,-h);q.lineTo(h,-h);q.lineTo(h,h);q.lineTo(-h,h);q.closePath();const e=(a,b)=>[sweep([a,[(a[0]+b[0])/2,(a[1]+b[1])/2,.125],b],.011,.011,{n:6,m:6}),'#b9c6cf',1],c=.29,P=[[-c,-c,.12],[c,-c,.12],[c,c,.12],[-c,c,.12]];return[[new T.ExtrudeGeometry(q,{depth:.14,bevelEnabled:true,bevelSize:.06,bevelThickness:.05,bevelSegments:3}).translate(0,0,-.07),'#ffffff'],...P.map((p,i)=>e(p,P[(i+1)%4])),[at(sph(.1).scale(1.5,.7,.12),.1,.16,.118),'#c98750',1],[at(sph(.06).scale(1.4,.8,.15),-.06,.07,.118),'#c98750',1],[at(sph(.05).scale(1,1.3,.15),.2,-.02,.118),'#c98750',1]].map(([g,...x])=>[g.rotateY(-.3),...x])}
 case'hbase2':return[[at(box(.84,.19,.8),0,.1,0),'#ffffff'],[at(box(.86,.05,.1),0,.1,0),'#dfe7ec']];
 case'hhome':{const q=new T.Shape();q.moveTo(-.38,.34);q.lineTo(.38,.34);q.lineTo(.38,-.05);q.lineTo(0,-.42);q.lineTo(-.38,-.05);q.closePath();return[[new T.ExtrudeGeometry(q,{depth:.12,bevelEnabled:false}).translate(0,0,-.06),'#ffffff'],[at(sph(.07).scale(1.5,.8,.5),-.2,-.28,.07),'#b5713a'],[at(sph(.05).scale(1.4,1,.5),.24,.22,.07),'#b5713a']]}
 case'hflag':return[[sweep([[0,-.45,0],[0,.5,0],[0,1.2,0]],.03,.03,{n:6,m:8}),'#e8b266'],[at(sph(.06),0,1.22,0),'#ffd23e'],[at(box(.72,.5,.03),.38,.9,0),c],[at(box(.72,.12,.04),.38,.9,0),'#fffdf2']];
 case'hhorn':return[[at(cyl(.09,.24,.36).rotateX(-Math.PI/2),0,.1,.2),'#fffdf2'],[at(cyl(.25,.25,.07).rotateX(Math.PI/2),0,.1,.39),'#ff5a45'],[at(cyl(.17,.17,.02).rotateX(Math.PI/2),0,.1,.43),'#39434f'],[at(cyl(.11,.11,.14).rotateX(Math.PI/2),0,.1,-.03),'#ff5a45'],[at(box(.06,.14,.07),0,-.04,0),'#39434f']]}}
// 一個動作做多久（秒）
const DUR={flip:1.5,toss2:2.2,spin:Math.PI/4*3,hop:Math.PI/7*4};
/* 沒戴球帽時，頭上的裝飾直接放在頭髮上：照髮型（career.js 的 FP.hair 順序）往上或往下移多少。3 爆炸頭、4 地中海、8 刺蝟頭、9 微捲、17 丸子頭，其他用 d */
const LIFT={top:{d:-.05,3:.22,4:-.08,8:0,9:0,17:.15},ring:{d:-.05,3:.17,4:-.08,9:0}},lift=f=>{if(!f.bare||!f.hat||/^(mask|phone|gegg|gstraw|gband|gberet|gpom)$/.test(f.hat))return 0;const L=LIFT[f.hat==='crown'||f.hat==='ear'?'ring':'top'];return L[f.hr]??L.d};
/* ==================== 3D：家門口、打架和坐板凳時的自己 ==================== */
// 有沒有 3D 的東西要加；q 是角色，B 上半身、C 帽子、AL 和 AR 是兩隻手
function gear(f,T,q,bake,sph,at,cap){const B=(a,p)=>p.add(bake(a,.02)),cyl=(a,b,h,n=16,...x)=>new T.CylinderGeometry(a,b,h,n,...x),tor=(r,w,x=Math.PI/2)=>new T.TorusGeometry(r,w,8,24).rotateX(x);
 if(f.hat==='party')B([[at(new T.ConeGeometry(.24,.5,16),0,.6,0),'#3fb8e8'],[at(sph(.08),0,.87,0),'#ff5a45']],q.C);
 if(f.hat==='ear')B([-1,1].flatMap(s=>[[at(new T.ConeGeometry(.16,.36,4),s*.26,.42,0),'#39434f'],[at(new T.ConeGeometry(.09,.22,4),s*.26,.41,.08),'#ff9fc0']]),q.C);
 if(f.hat==='duck')B([[at(sph(.2).scale(1,.7,1.2),0,.5,-.02),'#ffd23e'],[at(sph(.13),0,.69,.12),'#ffd23e'],[at(sph(.06).scale(1.3,.5,1),0,.67,.26),'#ff8a1e']],q.C);
 if(f.hat==='halo')B([[at(tor(.27,.04),0,.66,0),'#ffe066']],q.C);
 if(f.hat==='mask'){const c='#39434f',arc=(y,z)=>[sweep([[-.34,y,.19],[-.2,y,z-.05],[0,y,z],[.2,y,z-.05],[.34,y,.19]],.026,.026,{n:10,m:6}),c];B([[sweep(Array.from({length:13},(_,i)=>{const a=i*Math.PI/6,x=Math.sin(a)*.35;return[x,-.09+Math.cos(a)*.27,.46-x*x*2.2]}),.045,.045,{n:20,m:6}),'#e0322b'],arc(.07,.49),arc(-.2,.5),[sweep([[0,.17,.45],[0,-.1,.53],[0,-.35,.45]],.026,.026,{n:8,m:6}),c],...[-1,1].map(s=>[sweep([[s*.34,-.02,.22],[s*.43,.02,0],[s*.3,.08,-.32]],.03,.03,{n:8,m:6}),'#e0322b'])],q.C)}
 if(f.neck==='bow')B([[at(new T.ConeGeometry(.1,.17,10).rotateZ(-Math.PI/2),-.1,.42,.25),'#ff5a45'],[at(new T.ConeGeometry(.1,.17,10).rotateZ(Math.PI/2),.1,.42,.25),'#ff5a45'],[at(sph(.05),0,.42,.27),'#d9382a']],q.B);
 if(f.neck==='scarf'){/* 圍巾：繞一圈打結，兩條尾巴有白條紋和流蘇 */const w='#fffdf2',tl=(x,y,r,z)=>[[new T.BoxGeometry(.15,.36,.05),cap],...[-.06,-.125].map(k=>[at(new T.BoxGeometry(.156,.032,.06),0,k,0),w,1]),...[-.055,0,.055].map(k=>[at(new T.BoxGeometry(.03,.07,.035),k,-.21,0),w])].map(([g,...o])=>[g.rotateZ(r).translate(x,y,z),...o]);B([[tor(.26,.085,Math.PI/2+.32).translate(0,.47,.03),cap],...[-.95,-.5,.5,.95].map(a=>[new T.TorusGeometry(.087,.014,6,16).rotateY(a+Math.PI/2).translate(Math.sin(a)*.26,.47-Math.cos(a)*.08,Math.cos(a)*.25+.03),w,1]),...tl(.02,.16,-.14,.28),...tl(.16,.18,.16,.25),[at(sph(.09).scale(1.1,.9,.8),.07,.37,.29),cap]],q.B)};
 if(f.neck==='lei')B(Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return[at(sph(.075),Math.sin(a)*(q.o?.nb?.24:.27),(q.o?.nb?.55:.47)-Math.cos(a)*.09,Math.cos(a)*.26+.03),['#ff7fb0','#fff','#ffd23e'][i%3]]}),q.B);
 if(f.neck==='medal')B([...[-1,1].map(s=>[sweep([[s*.2,.55,.08],[s*.13,.42,.22],[0,.26,.25]],.035,.022,{n:8,m:6}),'#3f8fe8']),[at(cyl(.13,.13,.05,20).rotateX(Math.PI/2),0,.18,.28),'#ffcf3a'],[at(cyl(.08,.08,.06,20).rotateX(Math.PI/2),0,.18,.285),'#fff3b0']],q.B);
 const strap=c=>[-1,1].map(s=>[sweep([[s*.17,.56,-.02],[s*.17,.5,.19],[s*.18,.3,.235],[s*.2,.1,.2]],.035,.022,{n:8,m:6}),c]);
 if(f.bk==='bag')B([...strap('#c22a24'),[at(new T.BoxGeometry(.78,.6,.24),0,.22,-.34),'#e0322b'],[at(new T.BoxGeometry(.8,.26,.27),0,.42,-.35),'#c22a24'],[at(new T.BoxGeometry(.1,.1,.04),0,.24,-.49),'#ffd23e']],q.B);
 if(f.bk==='guitar'){/* 琴身在沒戴手套的那一邊，才不會被擋住 */const R=g=>g.rotateZ(.78).translate(.1,-.04,0),bd=(r,y,z,h,k=1)=>R(at(new T.CylinderGeometry(r,r,h,28).rotateX(Math.PI/2).scale(1,k,1),0,y,z));B([[sweep([[-.2,.56,0],[-.08,.45,.2],[.1,.25,.24],[.27,.05,.16]],.035,.022,{n:10,m:6}),'#5d3520'],[bd(.42,-.42,-.4,.15,.9),'#e8923a'],[bd(.3,.02,-.4,.15,.9),'#e8923a'],[bd(.37,-.42,-.32,.01,.9),'#ffc77a',1],[bd(.25,.02,-.32,.01,.9),'#ffc77a',1],[R(at(new T.BoxGeometry(.24,.05,.03),0,-.6,-.31)),'#5d3520'],[R(at(new T.BoxGeometry(.1,.85,.06),0,.62,-.33)),'#8a5330'],...[.5,.62,.74,.86,.98].map(y=>[R(at(new T.BoxGeometry(.104,.016,.064),0,y,-.33)),'#ffe6b8',1]),[R(at(new T.BoxGeometry(.19,.24,.07),0,1.12,-.33)),'#5d3520'],...[-1,1].flatMap(s=>[1.06,1.17].map(y=>[R(at(sph(.032),s*.12,y,-.33)),'#dfe7ec']))],q.B)}
 if(f.bk==='bfly')B([-1,1].flatMap(s=>[[at(sph(.36).scale(1,.85,.12).rotateZ(s*.5),s*.45,.55,-.34),'#ff8ac0'],[at(sph(.25).scale(1,.9,.14).rotateZ(-s*.5),s*.36,.02,-.34),'#b58cf0'],[at(sph(.1).scale(1,1,.6),s*.52,.6,-.35),'#ffe66b']]),q.B);
 if(f.bk==='jet')B([...strap('#56636f'),...[-1,1].flatMap(s=>[[at(cyl(.15,.15,.56),s*.36,.3,-.38),'#dfe7ec'],[at(new T.ConeGeometry(.14,.2,16),s*.36,.68,-.38),'#ff5a45'],[at(cyl(.08,.13,.12),s*.36,-.1,-.38),'#56636f'],[at(new T.ConeGeometry(.11,.34,12).rotateX(Math.PI),s*.36,-.28,-.38),'#ff9d2e']])],q.B);
 const c9='#ffcf3a',w=f.wrist&&BY[f.wrist]?.[5];if(w&&q.AL)for(const[a,s]of[[q.AL,-1],[q.AR,1]])B(w.map((c,i)=>q.arms?[at(cyl(.1,.1,w.length>1?.05:.09),0,.17-i*.05,0),c]:[at(cyl(.1,.1,w.length>1?.055:.09),s*.055,-.37+i*.055,0),c]).concat(f.wrist==='watch'?(q.arms?[1,-1]:[1]).flatMap(k=>{/* 錶面。家門口的手臂會轉，兩面都放才看得到 */const[x,y]=q.arms?[0,.13]:[s*.055,-.36],d=(r,h,z,...c)=>[at(cyl(r,r,h,20).rotateX(Math.PI/2),x,y,k*z),...c],l=(w,h,dx,dy)=>[at(new T.BoxGeometry(w,h,.01),x+dx,y+dy,k*.137),INK,1];return[d(.1,.05,.1,c9),d(.078,.01,.13,'#fffdf2',1),l(.014,.055,0,.022),l(.042,.014,.018,0)]}):[]),a)}
// 招牌動作在 3D 用哪個姿勢（dugout.js 的 POSE）
/* 粗金項鍊：一節一節的鍊子，下面掛一個錢幣 */
function chain(T,sph,at){const c='#ffcf3a';return[...Array.from({length:18},(_,i)=>{const a=i*Math.PI/9;return[at(sph(.045).scale(1.15,.9,.9),Math.sin(a)*.26,.47-Math.cos(a)*.1,Math.cos(a)*.245+.03),i%2?c:'#f0b41e']}),[at(new T.CylinderGeometry(.115,.115,.05,22).rotateX(Math.PI/2),0,.24,.28),c],[sweep([[.045,.285,.308],[0,.302,.308],[-.045,.275,.308],[0,.24,.308],[.045,.205,.308],[0,.178,.308],[-.045,.195,.308]],.011,.008,{n:18,m:6}),'#8a5a10',1],[at(new T.BoxGeometry(.016,.155,.01),0,.24,.306),'#8a5a10',1]]}
const ACT={thumb:'point',hop:'jump',sky:'sky',flex:'flex',dance:'dance',spin:'spin',toss2:'up',flip:'jump'};
// FEAT、NECK、POSE 是 girl.js 加進來的（臉上、大頭照的脖子、動作）
const R={chain,lift,LIST,BY,TABS,SLOT,DUR,ACT,feat,neck,pose,gear,HOLD,carry,held};return R};
