/* 生涯的裝飾品和人物動作：名字、價錢、2D 和 3D 的樣子都在這裡。
   跟 pro.js 的 SHOP 一樣存在存檔的 own（買過的）和 eq（正在用的），全部只換外觀，不影響球技。金額單位是萬元。
   要加新的：在 LIST 加一行，再到下面對應的那一段畫出來。代號存在存檔裡，用過的不要改名。 */
window.makeWear=function({INK}){
/* ==================== 可以調整的名單和價錢 ==================== */
// 每一行：代號、名字、價錢、說明、哪一格（同一格只能用一個）、顏色。打架時 3D 的自己也會戴著
const LIST=[
 ['party','派對帽',40,'','head'],['ear','貓耳朵',120,'','head'],['duck','黃色小鴨',180,'','head'],['halo','天使光環',350,'','head'],
 ['dive','潛水鏡',60,'','shades'],['heart','愛心眼鏡',100,'','shades'],['star','星星眼鏡',150,'','shades'],['mono','單片眼鏡',260,'','shades'],
 ['black','眼下黑膠',20,'','paint'],['cat','貓鬍鬚',40,'','paint'],['bolt','閃電彩繪',80,'','paint'],
 ['bow','紅領結',40,'','neck'],['scarf','加油圍巾',70,'','neck'],['lei','花圈',90,'','neck'],['medal','大金牌',400,'','neck'],
 ['band','紅白護腕',30,'','wrist',['#ff5a45','#fff']],['rain','彩色手環',50,'','wrist',['#ffd23e','#35b56a','#3f8fe8']],['watch','大金錶',900,'','wrist',['#ffcf3a']],
 ['bag','小學生書包',60,'','back'],['guitar','吉他',300,'','back'],['bfly','蝴蝶翅膀',500,'','back'],['jet','噴射背包',1500,'','back'],
 ['shoeB','天空藍球鞋',60,'','shoe','#4cb8ff'],['shoeG','青蛙綠球鞋',60,'','shoe','#58cf5a'],['shoeAu','黃金球鞋',1000,'','shoe','#e0a21c'],
 // 平常站著的樣子，在家門口看得到
 ['hips','手插腰',30,'','stand'],['cross','雙手抱胸',60,'','stand'],['warm','原地熱身',80,'','stand'],['toss','拋球玩',100,'','stand'],['phone2','滑手機',120,'','stand'],['nap','站著打瞌睡',150,'','stand'],['shoulder','扛著球棒',200,'','stand'],
 // 招牌動作：點自己、贏球和打贏架的時候會做
 ['thumb','比讚',40,'','sig'],['hop','握拳跳',80,'','sig'],['sky','手指天空',120,'','sig'],['flex','秀肌肉',180,'','sig'],['dance','左右搖擺',250,'','sig'],['spin','原地轉圈',350,'','sig'],['toss2','甩棒',600,'','sig'],['flip','後空翻',1200,'','sig']];
// 打扮自己的分頁：代號、名字、裡面有哪幾格。free 是一開始就有、不用錢的那個
const TABS=[['act','動作',['stand','sig']],['hd','頭上',['head']],['fc','臉上',['shades','paint']],['bd','身上',['neck','back']],['hf','手腳',['wrist','shoe']]];
const SLOT={stand:['平常站著','輕鬆站'],sig:['招牌動作（點自己、贏球時會做）','揮手'],head:['頭上'],shades:['眼睛'],paint:['臉上彩繪'],neck:['脖子'],back:['背後'],wrist:['手腕'],shoe:['球鞋']};
const BY=Object.fromEntries(LIST.map(x=>[x[0],x]));

/* ==================== 2D：臉上，256×256 的格子，3D 的臉也用這張 ==================== */
function feat(g,f){const E=(x,y,a,b,c)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fillStyle=c;g.fill()};g.save();g.lineCap=g.lineJoin='round';g.strokeStyle=INK;
 if(f.paint==='black')for(const s of[-1,1]){g.beginPath();g.roundRect(128+s*52-22,128,44,13,5);g.fillStyle=INK;g.fill()}
 if(f.paint==='cat'){E(128,136,11,8,'#ff7fb0');g.lineWidth=6;for(const s of[-1,1])for(const[a,b]of[[140,132],[152,153],[164,174]]){g.beginPath();g.moveTo(128+s*58,a);g.lineTo(128+s*100,b);g.stroke()}}
 if(f.paint==='bolt'){g.beginPath();for(const[x,y]of[[196,116],[170,146],[185,148],[172,178],[208,142],[192,140],[206,118]])g.lineTo(x,y);g.closePath();g.fillStyle='#ffd23e';g.fill();g.lineWidth=5;g.stroke()}
 const sh=f.shades;if(sh==='heart'||sh==='star'){g.lineWidth=10;g.beginPath();g.moveTo(112,92);g.lineTo(144,92);g.stroke();for(const s of[-1,1]){const x=128+s*50;g.beginPath();
   if(sh==='heart'){g.moveTo(x,140);g.bezierCurveTo(x-66,98,x-38,52,x,80);g.bezierCurveTo(x+38,52,x+66,98,x,140)}else for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?25:47;g.lineTo(x+Math.cos(a)*r,100+Math.sin(a)*r)}
   g.closePath();g.fillStyle=sh==='heart'?'#ff4f7b':'#ffc21f';g.fill();g.lineWidth=8;g.stroke();g.lineWidth=7;g.strokeStyle='#fffb';g.beginPath();g.moveTo(x-17,94);g.lineTo(x-7,84);g.stroke();g.strokeStyle=INK}}
 if(sh==='dive'){g.lineWidth=12;g.beginPath();g.moveTo(8,96);g.lineTo(248,96);g.stroke();g.beginPath();g.roundRect(34,60,188,76,34);g.fillStyle='#7fdcff88';g.fill();g.lineWidth=18;g.stroke();g.lineWidth=8;g.strokeStyle='#ff9d2e';g.stroke();g.lineWidth=8;g.strokeStyle='#fffc';g.beginPath();g.moveTo(58,104);g.lineTo(78,80);g.stroke()}
 if(sh==='mono'){g.beginPath();g.ellipse(178,98,38,38,0,0,7);g.fillStyle='#d8f3ff66';g.fill();g.lineWidth=15;g.stroke();g.lineWidth=7;g.strokeStyle='#ffcf3a';g.stroke();g.lineWidth=5;g.beginPath();g.moveTo(212,116);g.quadraticCurveTo(236,160,214,206);g.stroke()}
 g.restore()}
const star=(g,x,y,r,c)=>{g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.5:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fillStyle=c;g.fill();g.stroke()};

/* ==================== 2D：全身。單位和捏臉一樣，臉的中間是 100,94，肩膀高 180，腳底 314 ==================== */
// 脖子上的，大頭照也看得到。c 是球隊顏色
function neck(g,id,c){const P=(f,col)=>{g.beginPath();f();g.fillStyle=col;g.fill();g.stroke()};g.save();g.lineWidth=5;g.strokeStyle=INK;g.lineJoin=g.lineCap='round';
 if(id==='bow'){for(const s of[-1,1])P(()=>{g.moveTo(100,172);g.lineTo(100+s*26,159);g.quadraticCurveTo(100+s*32,172,100+s*26,186);g.closePath()},'#ff5a45');P(()=>g.ellipse(100,172,7,8,0,0,7),'#d9382a')}
 if(id==='scarf'){P(()=>g.roundRect(116,166,23,50,5),c);g.lineWidth=4;g.strokeStyle='#fffdf2';for(const y of[190,202]){g.beginPath();g.moveTo(119,y);g.lineTo(136,y);g.stroke()}g.strokeStyle=INK;g.lineWidth=5;P(()=>g.roundRect(56,154,88,23,11),c);g.fillStyle='#fffdf2';for(const x of[70,90,110,128])g.fillRect(x,157,7,17)}
 if(id==='lei')for(let i=0;i<9;i++){const a=.1+i/8*(Math.PI-.2),x=100+Math.cos(a)*42,y=160+Math.sin(a)*32;g.lineWidth=3.5;P(()=>g.ellipse(x,y,10,10,0,0,7),['#ff7fb0','#fff','#ffd23e'][i%3]);P(()=>g.ellipse(x,y,3,3,0,0,7),'#ff9d2e')}
 if(id==='medal'){for(const[w,col]of[[13,INK],[7,'#3f8fe8']]){g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(74,160);g.lineTo(100,196);g.lineTo(126,160);g.stroke()}g.strokeStyle=INK;g.lineWidth=5;P(()=>g.ellipse(100,207,19,19,0,0,7),'#ffcf3a');g.lineWidth=2.5;star(g,100,207,10,'#fff3b0')}
 g.restore()}
// 背後的，S 是身體一半的寬
function back(q,id,S,t,P){
 if(id==='bag'){P(()=>q.roundRect(100-S-15,166,S*2+30,64,16),'#e0322b');for(const s of[-1,1])P(()=>q.roundRect(100+s*(S+9)-5,186,10,22,4),'#ffd23e')}
 if(id==='guitar'){q.save();q.translate(100,206);q.rotate(.72);P(()=>q.roundRect(-7,-142,14,112,4),'#8a5330');P(()=>q.roundRect(-11,-160,22,26,5),'#5d3520');P(()=>q.ellipse(0,54,46,40,0,0,7),'#e8923a');P(()=>q.ellipse(0,0,34,32,0,0,7),'#e8923a');q.restore()}
 if(id==='bfly'){const k=.86+Math.sin(t*5)*.14;for(const s of[-1,1]){q.save();q.translate(100+s*(S-8),196);q.scale(s*k,1);P(()=>{q.moveTo(0,0);q.bezierCurveTo(20,-80,92,-72,76,-22);q.bezierCurveTo(70,2,30,10,0,0)},'#ff8ac0');P(()=>{q.moveTo(0,2);q.bezierCurveTo(50,4,76,34,48,56);q.bezierCurveTo(24,70,4,40,0,2)},'#b58cf0');P(()=>q.ellipse(52,-36,11,11,0,0,7),'#ffe66b');P(()=>q.ellipse(40,32,8,8,0,0,7),'#fff');q.restore()}}
 if(id==='jet')for(const s of[-1,1]){const x=100+s*(S+11),f=10+Math.sin(t*23+s)*5;P(()=>{q.moveTo(x-11,246);q.quadraticCurveTo(x-10,260+f,x,272+f);q.quadraticCurveTo(x+10,260+f,x+11,246);q.closePath()},'#ff9d2e');P(()=>q.ellipse(x,252,5,9,0,0,7),'#fff3a0');P(()=>q.roundRect(x-13,236,26,12,3),'#56636f');P(()=>{q.moveTo(x-17,178);q.quadraticCurveTo(x,138,x+17,178);q.closePath()},'#ff5a45');P(()=>q.roundRect(x-17,176,34,62,7),'#dfe7ec')}}
// 頭上的，蓋在帽子外面。hy 是帽子頂端
function hat(q,id,hy,t,P){
 if(id==='party'){P(()=>{q.moveTo(68,hy+14);q.lineTo(100,hy-54);q.lineTo(132,hy+14);q.quadraticCurveTo(100,hy+2,68,hy+14);q.closePath()},'#3fb8e8');for(const[x,y,c]of[[90,-2,'#ffd23e'],[108,-16,'#ff7fb0'],[113,3,'#fff'],[98,-30,'#fff']]){q.beginPath();q.arc(x,hy+y,4.5,0,7);q.fillStyle=c;q.fill()}P(()=>q.arc(100,hy-56,9,0,7),'#ff5a45')}
 if(id==='ear')for(const s of[-1,1]){P(()=>{q.moveTo(100+s*16,hy+5);q.lineTo(100+s*50,hy-30);q.lineTo(100+s*54,hy+28);q.quadraticCurveTo(100+s*36,hy+10,100+s*16,hy+5);q.closePath()},'#39434f');q.beginPath();q.moveTo(100+s*30,hy+4);q.lineTo(100+s*45,hy-14);q.lineTo(100+s*48,hy+13);q.closePath();q.fillStyle='#ff9fc0';q.fill()}
 if(id==='duck'){const y=hy+Math.sin(t*3)*1.5;P(()=>{q.moveTo(66,y-10);q.quadraticCurveTo(72,y+12,100,y+10);q.quadraticCurveTo(132,y+10,128,y-12);q.quadraticCurveTo(112,y-20,98,y-10);q.quadraticCurveTo(84,y-4,66,y-10);q.closePath()},'#ffd23e');P(()=>q.ellipse(134,y-26,13,6,0,0,7),'#ff8a1e');P(()=>q.arc(114,y-27,18,0,7),'#ffd23e');q.beginPath();q.arc(120,y-31,3.5,0,7);q.fillStyle=INK;q.fill()}
 if(id==='halo'){const y=hy-22+Math.sin(t*2.2)*4;q.save();for(const[w,c]of[[17,INK],[8,'#ffe066']]){q.beginPath();q.ellipse(100,y,40,11,0,0,7);q.lineWidth=w;q.strokeStyle=c;q.stroke()}q.restore()}}

/* ==================== 2D：動作 ====================
   L、R 是兩隻手的手肘和手掌：[離身體邊緣多遠, 高度]，往外是正的。f:1 手在身體前面，it 是右手拿的東西。
   dy 跳多高，rot 轉幾圈，sx 左右壓扁，tilt 身體歪多少，feet 兩腳往外站多少，mood 表情 */
const REST=[[18,208],[-2,232]],RESTR=[[14,206],[-4,226]],sin=Math.sin,abs=Math.abs;
function pose(id,t,S){const o={L:REST,R:RESTR,dy:0,rot:0,sx:1,tilt:0,feet:0};switch(id){
 case'wave':o.R=[[24,178],[32+sin(t*12)*10,136]];break;
 case'hips':o.L=o.R=[[32,206],[-4,226]];break;
 case'cross':o.L=[[16,206],[14-S*1.6,198]];o.R=[[16,210],[14-S*1.6,212]];o.f=1;break;
 case'warm':{const a=sin(t*9);o.dy=abs(a)*9;o.L=[[22,204],[14,180+a*12]];o.R=[[22,204],[14,180-a*12]];o.feet=a*3;break}
 case'toss':{const u=(t*.9)%1;o.R=[[20,210],[36,190+(u<.12||u>.9?5:0)]];o.it='ball';o.u=u*(1-u)*4;break}
 case'phone2':o.R=[[16,214],[-24,200]];o.f=1;o.it='phone';o.mood='normal';o.tilt=.02;break;
 case'nap':o.tilt=sin(t*1.3)*.09;o.mood='nap';o.z=1;break;
 case'shoulder':o.R=[[24,210],[16,184]];o.it='bat';o.a=.5;break;
 case'thumb':o.R=[[26,200],[34,162+sin(t*9)*4]];o.it='thumb';break;
 case'hop':o.dy=abs(sin(t*7))*46;o.L=o.R=[[26,160],[30,116]];o.feet=o.dy>12?7:0;break;
 case'sky':o.L=[[32,206],[-4,226]];o.R=[[24,156],[38,104+sin(t*6)*3]];o.it='finger';break;
 case'flex':{const a=sin(t*8)*5;o.L=o.R=[[38,180],[24,142+a]];o.big=1;break}
 case'dance':{const a=sin(t*7);o.tilt=a*.13;o.dy=abs(a)*9;o.L=[[24,178-a*16],[34,146-a*40]];o.R=[[24,178+a*16],[34,146+a*40]];o.feet=5;break}
 case'spin':{const c=Math.cos(t*8);o.sx=Math.sign(c||1)*Math.max(.1,abs(c));o.dy=6;o.L=o.R=[[28,176],[52,170]];break}
 case'toss2':{const u=t%2.2;o.it='bat';if(u<.35){o.R=[[24,210],[16,184]];o.a=.5}else{const k=Math.min(1,(u-.35)/1.1);o.R=[[24,158],[38,118]];o.fly=k;o.L=[[32,206],[-4,226]]}break}
 case'flip':{const u=Math.min(1,(t%1.5)/.95);o.rot=-u*u*(3-2*u);o.dy=sin(u*Math.PI)*120;o.L=o.R=u>0&&u<1?[[20,200],[8,226]]:[[26,160],[34,118]];break}}
 return o}
// 一個動作做多久（秒）
const DUR={flip:1.5,toss2:2.2,spin:Math.PI/4*3,hop:Math.PI/7*4};
/* 畫一隻手。s 是 -1 左邊或 1 右邊 */
function arm(q,o,s,S,k){const[e,h]=s<0?o.L:o.R,A=[100+s*(S-4),o.dyS||181],E=[100+s*(S+e[0]),e[1]],H=[100+s*(S+h[0]),h[1]],{line,P,skin,wr}=k;line([A,E,H],skin,15);
 if(o.big){P(()=>q.ellipse((A[0]+E[0])/2+s*4,A[1]-10,17,14,0,0,7),skin)}
 if(wr){const n=wr.length,d=n>1?.13:.2;for(let i=0;i<n;i++){const u=.66-i*d,v=u-(n>1?d:.24),at=x=>[E[0]+(H[0]-E[0])*x,E[1]+(H[1]-E[1])*x];q.save();q.lineCap='butt';const w=n>1?17:19;line([at(u),at(v)],wr[i],w);q.restore()}if(k.watch){const u=.54,x=E[0]+(H[0]-E[0])*u,y=E[1]+(H[1]-E[1])*u;P(()=>q.ellipse(x,y,12,12,0,0,7),'#ffcf3a');P(()=>q.ellipse(x,y,6.5,6.5,0,0,7),'#fff')}}
 return H}
function bat(q,x,y,a,P,c){q.save();q.translate(x,y);q.rotate(a);P(()=>{q.moveTo(-5,16);q.lineTo(-5,-20);q.quadraticCurveTo(-13,-60,-11,-96);q.quadraticCurveTo(0,-108,11,-96);q.quadraticCurveTo(13,-60,5,-20);q.lineTo(5,16);q.closePath()},c[0]);P(()=>q.ellipse(0,17,9,5,0,0,7),c[1]);q.restore()}
/* 右手的東西。x,y 是手掌 */
function item(q,o,x,y,P,k){const c=k.bat;
 if(o.it==='ball'){P(()=>q.ellipse(x+2,y-17-o.u*64,12,12,0,0,7),'#fff');q.save();q.strokeStyle='#e8402f';q.lineWidth=2.5;q.beginPath();q.arc(x-7,y-17-o.u*64,9,-.8,.8);q.stroke();q.restore();P(()=>q.ellipse(x,y,11,10,0,0,7),k.skin)}
 if(o.it==='phone'){P(()=>q.roundRect(x-12,y-29,24,38,5),'#39434f');q.fillStyle='#8fe0ff';q.fillRect(x-7.5,y-24,15,26);P(()=>q.ellipse(x+6,y+3,9,8,0,0,7),k.skin)}
 if(o.it==='thumb'){k.line([[x-3,y-4],[x-5,y-24]],k.skin,8);P(()=>q.ellipse(x,y,15,13,0,0,7),k.skin)}
 if(o.it==='finger'){k.line([[x,y],[x+3,y-25]],k.skin,7);P(()=>q.ellipse(x,y,12,12,0,0,7),k.skin)}
 if(o.it==='bat'){if(o.fly===undefined)bat(q,x,y,o.a,P,c);else if(o.fly<1){const u=o.fly;bat(q,x+10-u*16,y-20-u*(1-u)*150+u*64,.5+u*Math.PI*6,P,c)}P(()=>q.ellipse(x,y,11,11,0,0,7),k.skin)}}

/* ==================== 3D：打架和坐板凳時的自己 ==================== */
// 有沒有 3D 的東西要加；q 是角色，B 上半身、C 帽子、AL 和 AR 是兩隻手
function gear(f,T,q,bake,sph,at,cap){const B=(a,p)=>p.add(bake(a,.02)),cyl=(a,b,h,n=16,...x)=>new T.CylinderGeometry(a,b,h,n,...x),tor=(r,w,x=Math.PI/2)=>new T.TorusGeometry(r,w,8,24).rotateX(x);
 if(f.hat==='party')B([[at(new T.ConeGeometry(.24,.5,16),0,.6,0),'#3fb8e8'],[at(sph(.08),0,.87,0),'#ff5a45']],q.C);
 if(f.hat==='ear')B([-1,1].flatMap(s=>[[at(new T.ConeGeometry(.13,.28,4),s*.25,.43,0),'#39434f'],[at(new T.ConeGeometry(.07,.17,4),s*.25,.42,.07),'#ff9fc0']]),q.C);
 if(f.hat==='duck')B([[at(sph(.2).scale(1,.7,1.2),0,.5,-.02),'#ffd23e'],[at(sph(.13),0,.69,.12),'#ffd23e'],[at(sph(.06).scale(1.3,.5,1),0,.67,.26),'#ff8a1e']],q.C);
 if(f.hat==='halo')B([[at(tor(.27,.04),0,.66,0),'#ffe066']],q.C);
 if(f.neck==='bow')B([[at(new T.ConeGeometry(.1,.17,10).rotateZ(-Math.PI/2),-.1,.42,.25),'#ff5a45'],[at(new T.ConeGeometry(.1,.17,10).rotateZ(Math.PI/2),.1,.42,.25),'#ff5a45'],[at(sph(.05),0,.42,.27),'#d9382a']],q.B);
 if(f.neck==='scarf')B([[at(tor(.25,.085),0,.5,.02),cap],[at(new T.BoxGeometry(.14,.36,.06),.14,.28,.27),cap]],q.B);
 if(f.neck==='lei')B(Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return[at(sph(.075),Math.sin(a)*.27,.47-Math.cos(a)*.09,Math.cos(a)*.26+.03),['#ff7fb0','#fff','#ffd23e'][i%3]]}),q.B);
 if(f.neck==='medal')B([[at(tor(.25,.03,1.25),0,.5,.05),'#3f8fe8'],[at(cyl(.12,.12,.05,20).rotateX(Math.PI/2),0,.32,.3),'#ffcf3a']],q.B);
 if(f.bk==='bag')B([[at(new T.BoxGeometry(.5,.56,.24),0,.2,-.34),'#e0322b'],[at(new T.BoxGeometry(.52,.24,.27),0,.38,-.35),'#c22a24'],[at(new T.BoxGeometry(.1,.1,.04),0,.24,-.49),'#ffd23e']],q.B);
 if(f.bk==='guitar'){const R=g=>g.rotateZ(-.65);B([[R(at(sph(.27).scale(1,.9,.35),0,-.22,-.34)),'#e8923a'],[R(at(sph(.2).scale(1,.9,.4),0,.1,-.34)),'#e8923a'],[R(at(new T.BoxGeometry(.08,.75,.06),0,.55,-.34)),'#8a5330'],[R(at(new T.BoxGeometry(.14,.18,.07),0,.98,-.34)),'#5d3520']],q.B)}
 if(f.bk==='bfly')B([-1,1].flatMap(s=>[[at(sph(.36).scale(1,.85,.12).rotateZ(s*.5),s*.45,.55,-.34),'#ff8ac0'],[at(sph(.25).scale(1,.9,.14).rotateZ(-s*.5),s*.36,.02,-.34),'#b58cf0'],[at(sph(.1).scale(1,1,.6),s*.52,.6,-.35),'#ffe66b']]),q.B);
 if(f.bk==='jet')B([-1,1].flatMap(s=>[[at(cyl(.14,.14,.5),s*.17,.2,-.38),'#dfe7ec'],[at(new T.ConeGeometry(.14,.2,16),s*.17,.55,-.38),'#ff5a45'],[at(cyl(.08,.13,.12),s*.17,-.1,-.38),'#56636f'],[at(new T.ConeGeometry(.09,.26,12).rotateX(Math.PI),s*.17,-.28,-.38),'#ff9d2e']]),q.B);
 const w=f.wrist&&BY[f.wrist]?.[5];if(w&&q.AL)for(const[a,s]of[[q.AL,-1],[q.AR,1]])B(w.map((c,i)=>[at(cyl(.1,.1,w.length>1?.055:.09),s*.055,-.37+i*.055,0),c]),a)}
// 招牌動作在 3D 用哪個姿勢（dugout.js 的 POSE）
const ACT={thumb:'point',hop:'jump',sky:'sky',flex:'flex',dance:'dance',spin:'spin',toss2:'up',flip:'jump'};
return{LIST,BY,TABS,SLOT,DUR,ACT,feat,neck,back,hat,pose,arm,item,gear}};
