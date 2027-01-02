/* 生涯的家：一進生涯先看到自己穿球衣站在家門口，右邊是車庫，天空的雲是去學校、去球場的按鈕。由 career.js 建立。
   房子存在存檔的 hm：fl 樓層、rf 屋頂、wc 牆壁顏色、rc 屋頂顏色、bk 腳踏車顏色、cc 每台車的顏色、yd 院子擺了什麼、sc 幫母校蓋到第幾期、sn 哪一所母校、dn 狗的名字、own 買過的。
   左邊球場（bp）和右邊牧場（rn）也存在 yd，樣子在 yard.js。牧場要有年度 MVP 送的牛才買得到。
   外觀都在這裡買：房子、車子、穿戴、球具和休息室的座位。名單在 pro.js 的 SHOP，存在 own 和 eq。
   打扮對象的清單在 sweet.js，這裡只借畫面。
   更多裝飾品和人物動作在 wear.js。
   全部只換外觀，不影響球技。金額單位是萬元。 */
window.makeHouse=function({K,X}){
const{cl,sfx}=X,{INK}=K,Z=()=>K.Z;
/* ==================== 可以調整的價錢和選項 ==================== */
const PAINT=10,BPAINT=5,CPAINT=10; // 換房子、腳踏車、買來的車的顏色。只有每排第一個（一開始那套）不用錢
const WALL=[['奶油白','#fff3d6'],['天空藍','#a9dcf5',PAINT],['薄荷綠','#b9ecc6',PAINT],['檸檬黃','#ffe66b',PAINT],['蜜桃粉','#ffc2cf',PAINT],['亮橘','#ffa654',PAINT],['葡萄紫','#c7b2f2',PAINT],['水泥灰','#c3cdd6',PAINT]],
 ROOF=[['磚紅','#d9523c'],['深藍','#2b5fb0',PAINT],['草綠','#3f9b57',PAINT],['香蕉黃','#ffcf3a',PAINT],['桃紅','#ff5f9e',PAINT],['紫色','#7d5bd0',PAINT],['巧克力','#7a4b2c',PAINT],['墨黑','#39434f',PAINT]],
 BIKE=[['紅色','#e8402f'],['藍色','#2b7fe0',BPAINT],['黃色','#ffc21f',BPAINT],['綠色','#35a35c',BPAINT],['粉紅','#ff7fb0',BPAINT]],
 // 買來的車可以換的顏色，只能往後面加，存檔記的是第幾個。第 0 個是車子原本的顏色；CARC 是每台車原本的顏色，和後面不用再列的那一個
 PAL=[['原本的顏色',''],['紅色','#e8281c'],['橘色','#ff9d2e'],['黃色','#ffd23e'],['綠色','#35a35c'],['藍色','#2b7fe0'],['紫色','#8a5fe0'],['粉紅','#ff8fc0'],['白色','#fffdf2'],['黑色','#39434f']],
 CARC={car1:['#36b0a0'],car2:['#8fb7c9'],car3:[()=>K.kit().cap],car4:['#ff7f6b'],car5:['#fffdf2',8],car6:['#e8281c',1],car7:['#ffc21f',3],car8:['#35a35c',4],car9:['#ff9d2e',2],car10:[()=>K.kit().cap],car11:['#ffcf2e',3],car12:['#e8281c',1]};
// 每一格：代號、名字、價錢（0 是一開始就有）
const HOUSE=[
 ['fl','樓層',[[1,'平房',0],[2,'兩層樓',200],[3,'三層樓',500],[4,'四層樓',1000],[5,'五層樓',2000]]],
 // 屋頂正常款和搞笑款要一樣多（作者定的）。前 RFN 款是正常款，照價錢排
 ['rf','屋頂樣式',[['gable','斜屋頂',0],['grass','草皮屋頂',50],['flat','屋頂露台',80],['slant','現代單斜',100],['hip','四面斜',150],['solar','太陽能板',250],['attic','閣樓老虎窗',350],['wafu','日式瓦屋',550],['temple','廟宇飛簷',750],
  ['hat','大斗笠',150],['tea','珍珠奶茶',250],['board','計分板',300],['castle','城堡',400],['melon','切開的西瓜',500],['dome','巨蛋',600],['cap','大球帽',900],['glove','手套接球',1200],['ufo','飛碟',1800]]],
 ['wc','牆壁顏色',WALL.map(([n,c,p],i)=>[i,n,p||0,c])],
 ['rc','屋頂顏色',ROOF.map(([n,c,p],i)=>[i,n,p||0,c])],
 ['yd','院子',[['flower','花圃',30],['dog','狗和狗屋',50],['pool','游泳池',800],['statue','自己的銅像',1500],['gold','純金大銅像',5000]]],
 ['bp','球場',[['net','打擊籠',120],['mound','投手丘',150],['board','計分板',250]]],
 ['rn','牧場',[['trough','水槽',50],['fence','木柵欄',60]]],
 // 幫母校蓋球場，從門口往左後方看得到。要照順序一期一期蓋，校名存在 hm.sn，第一次捐錢時記下來，之後跟著家傳
 ['sc','母校',[[0,'原本的泥巴地',0],[1,'紅土球場',500],[2,'加蓋看台',1500],[3,'夜間照明',3000],[4,'全校巨蛋',6000]]]];
const SCH=['','學弟妹說，終於不用跟雞搶場地了','看台第一排永遠留給教練放便當','晚上也能練球，隔壁的阿伯說他睡不著','屋頂是一顆大棒球，校長說下雨也不能停課了'],schN=()=>hm().sn||K.SC[Z().sc]?.n||'母校';
const YD=s=>s==='yd'||s==='bp'||s==='rn';// 擺在外面、可以收起來的
const RFN=9;
const BK=['bk','腳踏車的顏色',BIKE.map(([n,c,p],i)=>[i,n,p||0,c])];
// 代號是 cc，id 是「車:第幾個顏色」
const ccOf=k=>PAL.map(([n,c],i)=>i?[k+':'+i,n,CPAINT,c]:[k+':0',CARC[k][0].call?'球隊的顏色':n,0,CARC[k][0].call?.()||CARC[k][0]]).filter((x,i)=>i!==CARC[k][1]),ccN=id=>+String(id).split(':')[1],ccK=id=>String(id).split(':')[0];
const DEF={fl:1,rf:'gable',wc:0,rc:0,bk:0,sc:0};
const WX=K.WX;// 打扮自己的名單、價錢和畫法都在 wear.js
// 正在用的顏色一律算買過，以前免費換的不會不見
const hm=()=>{const z=Z();z.hm||={};for(const k in DEF)z.hm[k]??=DEF[k];z.hm.yd||={};z.hm.cc||={};z.hm.own||={};if(z.hm.own['yd:net'])z.hm.own['bp:net']=1;/* 以前打擊練習網放在院子那一頁 */if(z.hm.own['bp:pen']){delete z.hm.own['bp:pen'];delete z.hm.yd.pen;K.SW.pay(-300);K.save()}/* 牛棚收掉了，買過的把 300 萬退回去 */for(const k of['wc','rc','bk'])z.hm.own[k+':'+z.hm[k]]=1;return z.hm};
const rich=()=>!!Z().T||K.HR.fam().length>0&&!(pv&&/^(bat|glove|ball|chair)$/.test(pv.s)),money=()=>K.SW.cash();// 富二代高中就能花繼承的存款，球具等進職棒再買

/* ==================== 狀態 ==================== */
// tab 是打開的那一頁（沒有就是門口），pv 是點了還沒買的，先讓玩家看樣子
let two=0,/* 打扮的是對象 */tab='',pv=null,was=0,hey=0,heyT=0,mc='act';
const RN=HOUSE.find(x=>x[0]==='rn')[2].map(x=>x[0]);
const eq=s=>pv?.s===s?pv.id:Z().eq?.[s]||'',now=()=>{const h=hm(),o={fl:h.fl,rf:h.rf,wc:h.wc,rc:h.rc,bk:h.bk,sc:h.sc,yd:{...h.yd},cc:{...h.cc},car:eq('car'),prize:sum(prizes()),gift:gifts(),ranch:RN.some(k=>h.yd[k])||pv?.s==='rn',love:K.SW.yard(),chair:tab==='me'&&!lvT()&&mc==='gr'?eq('chair'):''};if(pv){if(YD(pv.s))o.yd[pv.id]=1;else if(pv.s==='cc')o.cc[ccK(pv.id)]=ccN(pv.id);else if(pv.s in DEF)o[pv.s]=pv.id}if(o.yd.gold)o.yd.statue=1;o.sn=schN();o.look=pv?.s==='yd'&&/statue|gold/.test(pv.id);return o};
/* 拿獎送的東西，從獎盃數出來：[誰拿的, 幾個, 哪幾季，高中的是負數]。前幾代的也留著。
   腳踏車在 bikes.js，其他的在 gifts.js */
const MVPN='明星賽 MVP',AWD={bike:[MVPN,'腳踏車','台','停在門口'],cow:['年度 MVP','牛','頭','養在車道右邊的草皮'],ring:['總冠軍','戒指','枚','拿來當呼拉圈'],dig:['總決賽 MVP','挖土機','台','停在門前的空地']},
 mine=(n=MVPN)=>(Z().tro||[]).filter(t=>t.n===n).map(t=>t.p||n===MVPN?t.y:-t.y),sum=L=>L.reduce((s,x)=>s+x[1],0),
 prizes=(n=MVPN)=>{const L=K.HR.fam().map((a,i)=>[K.HR.call(i),a.tro?.[n]||0]).filter(x=>x[1]),y=mine(n);return y.length?[['你',y.length,y],...L]:L},
 prizeT=(k='bike')=>{const[n,,u]=AWD[k];return prizes(n).map(([w,c,y])=>{if(!y)return`${w}留下來的 ${c} ${u}`;const h=y.filter(v=>v<0),p=y.filter(v=>v>0);return[h.length&&`高中${h.map(v=>'一二三'[-v-1]).join('、')}年級`,p.length&&`職棒第 ${p.join('、')} 季`].filter(Boolean).join('，')})};
/* run 是連霸幾年，只有拿到冠軍那年的休賽季才算；hat 是同一年也拿總決賽 MVP；tilt 是自己拿滿 10 次，屋頂歪到退休 */
/* 每頭牛是哪一種，照 cows.js 的機率抽，抽過就記在 hm.cw，跟著家傳給下一代 */
function cowK(n){const c=hm().cw||=[];if(c.length<n){while(c.length<n)c.push(window.makeCows.pick());K.save()}return c}
function gifts(){const z=Z(),W=mine('總冠軍'),off=z.stage==='pro'&&/^(yr|deal|none|off)$/.test(z.ph),now=off&&W.includes(z.py);let run=0;if(now)while(W.includes(z.py-run))run++;
 const cow=sum(prizes('年度 MVP'));return{cow,cw:cowK(cow),ring:sum(prizes('總冠軍')),dig:sum(prizes('總決賽 MVP')),run,hat:now&&mine('總決賽 MVP').includes(z.py)?1:0,tilt:W.length>9&&z.stage!=='ret'?1:0,cap:K.kit().cap}}
// 點獎品跳出來的說明
const giftT=k=>{if(k==='bus'){const r=gifts().run,y=Z().py;return[`${r} 連霸遊行`,[`職棒第 ${y-r+1} 到 ${y} 季都是總冠軍`]]}const a=k==='hoop'?'ring':k,[n,w,u]=AWD[a];return[`${n}${/P$/.test(n)?' ':''}的${w}，${sum(prizes(n))} ${u}`,[...k==='cow'&&H3.gifts.pet()?[`這頭是${H3.gifts.pet()}`]:[],...prizeT(a)]]};
const HS=s=>s in DEF||YD(s)||s==='cc';// 存在 hm 的，其他是穿戴和車子
const item=(s,id)=>s==='cc'?ccOf(ccK(id)).find(x=>x[0]===id):(s==='bk'?BK:HOUSE.find(x=>x[0]===s))?.[2].find(x=>String(x[0])===String(id));

/* ==================== 畫面：場景在 home3d.js，人物在 body.js。這張畫布蓋在上面，只畫愛心和打瞌睡的 Z ==================== */
const H3=window.makeHome3D({K,X,WALL,ROOF,BIKE,PAL}),cvs=document.createElement('canvas'),g=cvs.getContext('2d');cvs.id='hzC';cvs.hidden=true;cvs.setAttribute('aria-hidden','true');document.getElementById('car').before(cvs);

/* ==================== 自己：捏臉那張大頭，加上全身 ==================== */

// 穿戴還沒買的先試穿
const FXK={head:'hat',back:'bk'};
function gearOf(){const f={...K.fx(),hold:eq('hold')};if(pv&&pv.s in WX.SLOT)f[FXK[pv.s]||pv.s]=pv.s==='shoe'?K.P0.wears()[pv.id][5]:pv.id;return f}
// 現在在做什麼動作：試看招牌動作時一直做，點自己時做一次，其他時候是平常站著的樣子
const UPH=[[32,136],[13,70]],HUP=[[28,160],[36,118]],SPA=[[24,176],[40,182]];// 把腳踏車舉過頭、搖呼拉圈、泡溫泉
/* 投球和揮棒的姿勢，v 是這一球過了幾秒。出手和打到的時間在 yard.js */
const DO={mound(v){const w=cl(v/.55,0,1),r=cl((v-.62)/.25,0,1);return r<=0?{f:1,L:[[16,206],[-8,206-w*60]],R:[[16,206],[-8,206-w*60]],split:w*.35}:{fr:1,L:[[30,204],[24,232]],R:r<1?[[34,160-r*10],[30,112+r*30]]:[[20,196],[4,214]],split:r*.8,mood:'happy'}},
 net(v){const u=cl((v-.45)/.3,0,1);return{it:'bat',f:1,a:.3+u*1.35,R:[[24,200],[12,186-u*4]],L:[[16,208],[-10,200]],yaw:-.5+u*1.7,split:.3+u*.25,mood:u>=1?'happy':'smirk'}}};
const play1=()=>{heyT=X.time();hey=heyT+(WX.DUR[eq('sig')]||2)},acting=t=>pv?.s==='sig'||hey>t;
/* 人物是 body.js 畫的，跟比賽裡的守備球員同一種造型。回傳畫好的那一塊，y 是腳底離下緣多少 */
const BD=window.makeBody({K,X});
function myself(mood){const f=gearOf(),k=K.kit(),me=Z().me,W=K.P0.wears(),F=f.hc===undefined?me.face:{...me.face,hc:f.hc},bare=!!f.bare,gl=W[eq('glove')]?.[5]||['#e0873d','#b8642a'],q=BD.make({key:JSON.stringify([F,k.cap,k.l,f,me.no,gl,eq('glove'),eq('bat'),eq('ball'),fontK]),fx:f,hold:f.hold,sk:K.SKIN[F.skin],hair:K.hair3(F,bare),draw:(g,m)=>{if(bare)K.bangs(g,F);K.feat(g,F,m,f)},j:'#ffffff',pn:'#fffdf2',cp:bare?'':k.cap,cc:k.cap,l:k.l,no:me.no,jc:k.jc,sock:k.cap,shoe:f.shoe||'#17324a',glove:gl,bat:W[eq('bat')]?.[5],gs:W[eq('glove')]?.[6],ls:W[eq('ball')]?.[6],bs:W[eq('bat')]?.[6],w:[.86,1,1.12,1.26,.93][F.body],gear:K.P0.gear(f)},'me');q.face(mood);return q}
const TALL=2.16,ROOM=3.5;let fontK=0;
/* 另一半：結婚後都在，交往中照感情決定這次回家有沒有遇到（感情 80 就是八成）。離家出走時不會在。衣服照身分 */
const CLO={rep:['#8f7bd8','#4b3f7d'],chk:['#ff9d2e','#7a4b2c'],mas:['#58cf9a','#2f7d5c'],mgr:['#ff5a45','#17324a'],chr:['#ffd23e','#e8402f'],riv:['#3f8fe8','#22304f'],cls:['#ff9fc0','#5a6fb0'],sen:['#9fd8f2','#39537f'],jun:['#fff0b8','#d9705a']};
let luck=Math.random();const lover=()=>{const l=Z()?.love,st=l?.st;return st&&l.f&&l.e?.k!=='away'&&(st===3||luck*100<l.hp)?l:null};
const lvT=()=>two&&tab==='me'&&K.SW.mine();let ML=null;// ML 是對象現在的打扮（sweet.js 的 look()）
function mate(mood){const l=lvT()||lover();if(!l)return null;const c=CLO[l.w]||CLO.cls,o=ML=K.SW.look(l,c),F=o.F,q=BD.make({key:JSON.stringify([o.key,c,fontK]),sk:K.SKIN[F.skin],hair:K.hair3(F,1),draw:(g,m)=>{K.bangs(g,F);K.feat(g,F,m,o.fx)},j:o.j,pn:o.g?o.pn||K.SKIN[F.skin]:o.skirt?K.SKIN[F.skin]:o.b,nb:o.g,sock:o.sock,skirt:o.skirt?o.b:0,belt:o.b,no:o.no,jc:o.jc,hold:o.hold,fx:o.fx,gear:o.gear,shoe:o.shoe||(o.skirt?'#fffdf2':'#39434f'),w:[.84,.96,1.06,1.16,.9][F.body]},'love');q.face(mood);return q}
// 對象的動作：點一下做招牌動作，在打扮的那一頁試看招牌動作時一直做
const mateP=(t,on)=>{const u=t-heyT,v=t-K.SW.t0,T2=lvT()&&K.SW.cat==='act',d=WX.DUR[ML.sig]||2,go=K.SW.pv?.s==='sig'||T2&&K.SW.pv?.s!=='stand'&&v<d||on&&u<d,at=T2&&!(on&&u<d)?v:u;return[WX.carry(WX.pose(go?ML.sig:ML.stand,go?Math.max(0,at):t),ML.hold,go,t),go]};
function man(px,mood,ac,t,w){const q=w||myself(mood);BD.put(q,w?WX.pose(ac,t):WX.carry(WX.pose(ac,t),eq('hold'),1,t));const m=px*.75/TALL;return[BD.shot([q],Math.round(m*3.2),Math.round(m*ROOM),ROOM),m]}
function stamp(g,[[c,x,y,w,h],m],px,py,br=1){g.drawImage(c,x,y,w,h,px-w/2,py-(h-.12*m)*br,w,h*br)}
/* 贏球畫面上的自己，一直做招牌動作 */
/* 交棒的畫面（heir.js）：兩個人站在家門口，手套從左邊換到右邊 */
const fig=(slot,o,age,gl)=>{const F=age?{...o.f,hc:4}:o.f;return BD.make({key:JSON.stringify([F,o.cap,o.no,gl,fontK]),sk:K.SKIN[F.skin],hair:K.hair3(F),draw:(g,m)=>K.feat(g,F,m),j:o.cap?'#ffffff':'#ffd23e',pn:o.cap?'#5a6b8c':'#2b5fb0',belt:INK,cp:o.cap||'',l:o.l,no:o.no,jc:o.jc,shoe:o.cap?'#7a4b2c':'#fffdf2',w:[.86,1,1.12,1.26,.93][F.body],...(gl?{glove:['#c9762f','#8a4f1f']}:{})},slot)};
function onDuo(){const c=document.querySelector('#car canvas[data-duo]'),d=c&&K.HR.duo();if(!d)return;const t=X.time(),n=t*20|0;if(c.n===n)return;c.n=n;const g=c.getContext('2d'),h=hm(),hand=d.st===2;g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=7;
 g.fillStyle='#8fd4f5';g.fillRect(0,0,640,380);g.fillStyle='#6cc04a';g.fillRect(0,292,640,88);const R=(x,y,w,q,f)=>{g.fillStyle=f;g.beginPath();g.rect(x,y,w,q);g.fill();g.stroke()};R(130,96,380,200,WALL[h.wc][1]);g.fillStyle=ROOF[h.rc][1];g.beginPath();g.moveTo(90,104);g.lineTo(190,18);g.lineTo(450,18);g.lineTo(550,104);g.closePath();g.fill();g.stroke();R(276,160,88,136,'#8a5330');
 for(const x of[160,410]){R(x,142,76,70,'#bfe9fb');if(x===410&&!hand){g.fillStyle=INK;g.beginPath();for(let i=0;i<16;i++){const r=i%2?10:26,a=i/8*Math.PI;g.lineTo(x+38+Math.cos(a)*r,177+Math.sin(a)*r)}g.fill()}}
 stamp(g,man(330,hand?'happy':'smirk','',t,fig('old',d.old,1,!hand)),215,362);stamp(g,man(262,hand?'happy':'sorry',hand?'hop':'',t,fig('kid',d.kid,0,hand)),425,362)}
let manT=0;function onRes(){onDuo();const c=document.querySelector('#car canvas[data-man]');if(!c||!Z()?.me)return;const t=X.time();if(c.width!==276){c.width=276;c.height=300;manT=t;c.n=-1}const n=(t-manT)*20|0;if(c.n===n)return;c.n=n;const g=c.getContext('2d');g.clearRect(0,0,276,300);stamp(g,man(315,'happy',eq('sig')||'wave',t-manT),138,288)}
// 字形晚一點才載入好，再畫一次
document.fonts?.addEventListener?.('loadingdone',()=>{fontK++;H3.font()});

/* ==================== 每一格 ==================== */
let cat='fl',gc='car',pan=0,panT=0;
function draw(){onRes();const el=document.getElementById('car'),on=K.view==='house'&&!el.hidden&&Z()?.me;
 if(cvs.hidden===!!on)cvs.hidden=!on;if(!on){was=0;return false}
 const first=!was;if(first){was=1;hey=0;pan=panT=0}pan+=(panT-pan)*.2;
 // 自己和另一半。另一半站在小路那邊，點一下兩個人一起動
 const t=X.time(),on1=acting(t),mood=on1?'happy':Z().fx?.eye>0?'sorry':'smirk',ac=on1?eq('sig')||'wave':pv?.s==='bat'?'shoulder':pv?.s==='ball'?'toss':eq('stand'),at=on1?Math.max(0,t-heyT):t,mn=H3.man(),P=mn?{...WX.pose('',at),...(mn.up?{L:UPH,R:UPH}:{}),...(mn.act?DO[mn.act](mn.v):{}),...(mn.hula===1?{L:HUP,R:HUP,tilt:Math.sin(t*9)*.1,feet:4,mood:'happy'}:mn.soak?{L:SPA,R:SPA,mood:'happy'}:mn.fill?{L:[[10,206],[-14,206+Math.sin(t*12.5)*16]],R:[[10,206],[-14,206+Math.sin(t*12.5)*16]],f:1}:{})}:WX.carry(WX.pose(ac,at),eq('hold'),on1,at),me=myself(P.mood||mood),lv=!tab||tab==='sf'||lvT()?mate(on1?'happy':'normal'):null,pa=!lv&&!tab&&K.HR.elder(),w=lv||(pa?fig('old',pa,1,0):null),who=[[me,0]];if(pa&&w)w.face(on1?'happy':'smirk');
 let wP=null;BD.put(me,P);if(w){if(lv){const[p,go]=mateP(t,on1);wP=p;w.face(p.mood||(go?'happy':'normal'))}BD.put(w,wP||WX.pose(on1?'hop':'',at));if(lvT())who[0]=[w,0];else who.push([w,/hand|two/.test(WX.HOLD[eq('hold')]?.m)||/^g_/.test(eq('hold'))?1.62:1.25])}
 const at2=H3.draw(now(),tab,tab==='car'?gc:cat,mc==='act',pan,who,first,on1||call>t),q=Math.min(2,devicePixelRatio||1),W=cvs.clientWidth,H=cvs.clientHeight;if(cvs.width!==Math.round(W*q)||cvs.height!==Math.round(H*q)){cvs.width=Math.round(W*q);cvs.height=Math.round(H*q)}g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,W,H);g.lineJoin='round';
 if(lv&&on1&&!lvT()){const u=at%1,[x,y,s]=at2(.62,2.3+u*.5),z=s*.2*(1-u*.3),hx=x+Math.sin(u*6)*z*.4;g.globalAlpha=Math.min(1,(1-u)*2);g.beginPath();g.moveTo(hx,y+z);g.bezierCurveTo(hx-z*1.9,y-z*.3,hx-z*.9,y-z*1.5,hx,y-z*.5);g.bezierCurveTo(hx+z*.9,y-z*1.5,hx+z*1.9,y-z*.3,hx,y+z);g.fillStyle='#ff5a6e';g.fill();g.lineWidth=z*.28;g.strokeStyle=INK;g.stroke();g.globalAlpha=1}
 const zs=(h,k,p)=>{for(let i=0;i<3;i++){const u=(t*.45+i/3)%1,[x,y,s]=at2((.55+u*.35)*k,h+u*.6*k,p),z=s*.22*(1+u)*k;g.globalAlpha=Math.min(1,(1-u)*2);g.font=`${z}px Huninn,sans-serif`;g.textAlign='center';g.lineWidth=z*.28;g.strokeStyle='#fff';g.strokeText('Z',x,y);g.fillStyle=INK;g.fillText('Z',x,y);g.globalAlpha=1}};if(P.z&&!lvT()||lvT()&&wP?.z)zs(2.1,1);if(at2.nap)zs(1.15,1.3,at2.nap);see=at2;dogTag(t);{const b=el.querySelector('[data-hzw]'),s=panT>3?'‹ 回門口':'看牛 ›';if(b&&b.textContent!==s)b.textContent=s;const c=el.querySelector('[data-hzf]'),r=panT<-3?'回門口 ›':'‹ '+fldN();if(c&&c.textContent!==r)c.textContent=r}
 return true}

/* ==================== 按鈕和裝修清單 ==================== */
const css=document.createElement('style');css.textContent=`#hzC{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}#car.hm{background:none;padding:0;overflow:hidden;display:block;touch-action:none}#car.hm>*{position:absolute}
#car .hzt{left:10px;right:10px;top:calc(8px + var(--st));display:flex;justify-content:space-between;align-items:center;pointer-events:none}#car .hzt>*{pointer-events:auto}#car .hzt button{min-height:44px;padding:0 14px;background:var(--paper);color:var(--ink);border:3px solid var(--ink);border-radius:14px;font-weight:900;font-size:16px;box-shadow:0 3px 0 var(--ink)}#car .hzt .mo{color:var(--ink)}
#car .hzs{left:0;right:0;top:calc(62px + var(--st));display:flex;justify-content:center;gap:10px;padding:0 10px;pointer-events:none}#car .hzs button{pointer-events:auto;position:relative;width:min(182px,47vw);height:104px;background:none;color:var(--ink);font-weight:900;font-size:22px;line-height:1.2;padding:22px 12px 0;animation:hzf 5s ease-in-out infinite alternate}#car .hzs button+button{animation-delay:-2.5s}#car .hzs svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1;overflow:visible}#car .hzs small{display:block;font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#car .hzs button:active svg path{fill:var(--sun)}#car .hzs .go1 path{fill:var(--sun)}#car .hzs .go1{animation:hzj 1.1s ease-in-out infinite}@keyframes hzf{to{transform:translateY(7px)}}@keyframes hzj{0%,45%,100%{transform:none}20%{transform:translateY(-13px) scale(1.04)}}@media(prefers-reduced-motion:reduce){#car .hzs button,#car .hzs .go1{animation:none}}
#car .hzq button{pointer-events:auto;min-height:44px;margin:6px 0 2px;padding:0 18px;background:var(--sun);color:var(--ink);border:3px solid var(--ink);border-radius:14px;box-shadow:0 3px 0 var(--ink);font-weight:900;font-size:16px}#car .hzq{left:12px;right:12px;margin:auto;top:calc(182px + var(--st));width:fit-content;max-width:min(420px,calc(100% - 24px));background:var(--paper);color:var(--ink);border:3px solid var(--ink);border-radius:16px;box-shadow:0 4px 0 var(--ink);padding:8px 16px;text-align:center;pointer-events:none}#car .hzq b,#car .hzq span{display:block;font-weight:900;font-size:17px;line-height:1.4}#car .hzq span{font-weight:700;font-size:15px}
#car .hzb{left:12px;right:12px;margin:auto;bottom:calc(14px + var(--sb));width:min(520px,calc(100% - 24px));display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#car .hzb button{min-height:62px;background:var(--paper);color:var(--ink);border:3px solid var(--ink);border-radius:16px;box-shadow:0 4px 0 var(--ink);font-weight:900;font-size:clamp(14px,4.4vw,18px);padding:0 2px;white-space:nowrap}#car .hzb button:active{transform:translateY(3px);box-shadow:none}
#car .hzk{right:12px;bottom:calc(90px + var(--sb));display:flex;gap:8px;pointer-events:none}#car .hzw{pointer-events:auto;min-height:44px;padding:0 14px;background:var(--sun);color:var(--ink);border:3px solid var(--ink);border-radius:14px;box-shadow:0 3px 0 var(--ink);font-weight:900;font-size:16px}@media(orientation:landscape){#car .hzw:not(.mny){display:none}}
#car .hzp{left:0;right:0;bottom:0;height:50%;background:var(--paper);color:var(--ink);border-top:4px solid var(--ink);border-radius:22px 22px 0 0;display:grid;grid-template-rows:auto auto 1fr auto;gap:8px;padding:10px 12px calc(10px + var(--sb))}#car .hzp header{display:flex;justify-content:space-between;align-items:center;gap:8px}#car .hzp header button{min-height:44px;padding:0 16px;border:3px solid var(--ink);border-radius:12px;background:var(--sun);font-weight:900;font-size:16px}
#car .hzp .tb{grid-template-columns:repeat(var(--n),1fr)}#car .hzp .tb button{font-size:14px;line-height:1.15}#car .hzp .tb.hz2{flex:1;max-width:300px}#car .hzp .tb.hz2 button{font-size:17px;border:0;min-height:44px;background:none}#car .hzp .tb.hz2 button[aria-pressed=true]{background:var(--ink)}#car .hzl{overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;align-content:start;grid-auto-rows:max-content;padding:2px 2px 6px}#car .hzl h4{grid-column:1/-1;margin:2px 0 -2px;font-size:15px;font-weight:900}#car .hzl button{min-height:62px;padding:5px;border:3px solid var(--ink);border-radius:14px;background:#fff;font-weight:900;font-size:16px;line-height:1.25;color:var(--ink)}#car .hzl small{display:block;font-size:13px;font-weight:700}#car .hzl button[aria-pressed=true]{background:var(--sun)}#car .hzl button.pv{outline:4px solid var(--red);outline-offset:-1px}#car .hzn{grid-column:1/-1;font-weight:900;font-size:15px}#car .hzl u{display:block;height:22px;margin:0 6px 3px;border:2px solid var(--ink);border-radius:8px}
#car .hzy{min-height:0}#car .hzy .big{min-height:52px;font-size:18px}#car .hzy .big:disabled{background:#c3cdd6;color:var(--ink);text-shadow:none}#car .hzy p{text-align:center;font-size:14px;font-weight:700}
@media(orientation:landscape){#car .hzp{left:auto;top:0;height:auto;width:min(430px,47vw);border:0;border-left:4px solid var(--ink);border-radius:22px 0 0 22px;padding-top:calc(10px + var(--st));padding-right:max(12px,env(safe-area-inset-right,0px))}#car.hmo .hzt{right:calc(min(430px,47vw) + 10px)}}
@media(orientation:landscape) and (max-height:560px){#car .hzs{top:calc(4px + var(--st));justify-content:space-between;padding:0 max(120px,16vw);gap:20px}#car .hzs button{width:158px;height:84px;font-size:19px;padding-top:16px}#car .hzq{top:calc(96px + var(--st))}#car .hzb{width:min(420px,56%);bottom:calc(8px + var(--sb))}#car .hzb button{min-height:46px;font-size:16px}#car .hzp{gap:5px}#car .hzl button{min-height:52px}#car .hzy .big{min-height:44px;font-size:16px}}
`;document.head.append(css);
const cloud=(d,t,s,a=`data-hzgo="${d}"`)=>`<button ${a}><svg viewBox="0 0 182 104" preserveAspectRatio="none" aria-hidden="true"><path d="M34 94C10 94 4 78 6 66C8 54 20 48 30 50C28 30 46 20 62 26C70 8 104 4 114 24C132 14 152 28 150 46C168 44 180 56 177 72C175 86 164 94 150 94Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>${t}<small>${s}</small></button>`;
// 生涯第一場球還沒開始打：球場那朵雲會跳，告訴玩家點哪裡
const first0=()=>{const z=Z();return z.stage==='hs'&&z.y===1&&!z.g&&!z.G};
function sky(){const z=Z(),g=z.G&&z.G.k!=='pk'?'比賽打到一半':'';if(z.stage==='hs'){K.cup().ready();const e=K.cup().end();return cloud('sch','去學校',z.wk&&!z.G?'放學後練拳':'隊友和成績')+cloud('park','去球場',first0()?'點這裡開始比賽':z.G?'比賽打到一半':z.wk?'打野團':e?'這一年打完了':'對'+K.SC[K.cup().opp()].s,first0()?'data-hzgo="park" class="go1"':undefined)}
 if(z.stage==='ret')return cloud('','翻相簿','你的生涯回顧')+(z.hof?cloud('','交棒','手套交給下一代','data-hrs'):'');if(z.stage==='pro')return cloud('park','去球場',g||`職棒第 ${z.py} 季`);
 return({iv:cloud('','去見球探','他們在等你'),draft:cloud('','去選秀大會','穿好看一點'),signed:cloud('','去球隊報到','第一天上班'),try:cloud('','去測試會','記得帶手套')})[z.stage]||cloud('','出門','')}
const price=(p,own)=>own||!p?'已經有了':p+' 萬';
function tile(s,id,n,p,own,on,c){const v=pv&&pv.s===s&&String(pv.id)===String(id);return`<button data-hzi="${s}:${id}" aria-pressed="${!!on}" class="${v?'pv':''}">${c?`<u style="background:${c}"></u>`:''}${n}<small>${on?'使用中':price(p,own)}</small></button>`}
function list(){const h=hm(),z=Z(),W=K.P0.wears();if(tab==='car'&&gc==='col'){const k=z.eq?.car;return k?`<h4>${W[k][1]}的顏色</h4>`+ccOf(k).map(([i,n,p,c])=>tile('cc',i,n,p,h.own['cc:'+i],(h.cc[k]||0)===ccN(i),c)).join(''):`<h4>腳踏車的顏色</h4>`+BK[2].map(([i,n,p,c])=>tile('bk',i,n,p,h.own['bk:'+i],h.bk===i,c)).join('')}
 if(tab==='car')return tile('car','','腳踏車',0,1,!z.eq?.car)+K.P0.garage().map(k=>{const x=W[k];return tile('car',k,x[1],x[2],z.own?.[k],z.eq?.car===k)}).join('')+Object.entries(AWD).filter(([,a])=>prizes(a[0]).length).map(([k,[n,w,u,d]])=>`<h4>${n}${/P$/.test(n)?' ':''}的獎品</h4><p style="grid-column:1/-1">${w} ${sum(prizes(n))} ${u}，${d}。${prizeT(k).join('，')}。</p>`).join('');
 if(lvT())return K.SW.list();if(tab==='me')return WX.TABS.find(x=>x[0]===mc)[2].map(s=>{const[n,f]=WX.SLOT[s],u=s==='cap'?z.nocap?'bare':'':z.eq?.[s]||'';return`<h4>${n}</h4>`+(f?tile(s,'',f,0,1,!u):'')+Object.values(W).filter(x=>x[4]===s).sort((a,b)=>a[2]-b[2]).map(x=>tile(s,x[0],x[1],x[2],z.own?.[x[0]],u===x[0],s==='shoe'?x[5]:0)).join('')}).join('');
 return(cat==='yd'?dogBox():cat==='sc'?`<h4>幫${schN()}蓋球場</h4>`:'')+HOUSE.find(x=>x[0]===cat)[2].map(([id,n,p,c],i)=>(cat==='rf'&&i%RFN===0?`<h4>${i?'搞笑款':'正常款'}</h4>`:'')+tile(cat,id,id==='statue'&&h.who?h.who+'的銅像':id==='gold'&&h.who?h.who+'的純金大銅像':n,p,h.own[cat+':'+id]||cat==='fl'&&id<h.fl,YD(cat)?h.yd[id]:h[cat]===id,c)).join('')}
function buyBar(){if(lvT())return K.SW.bar();if(!pv)return`<p>${tab==='house'&&cat==='rn'&&!gifts().cow?'拿到年度 MVP，球團會送你一頭牛。有牛才能買牧場的東西，先點來看看樣子。':tab==='car'&&gc==='col'&&K.P0.garage().some(k=>Z().own?.[k])?'要換別台的顏色，先到「換車」選那一台。':rich()?'點一下先看樣子，喜歡再買。':'打進職棒領到獎金，就能慢慢裝修。先點來看看樣子。'}</p>`;const p=cost();if(pv.s==='rn'&&!gifts().cow)return'<button class="big" disabled>先拿年度 MVP，有牛才能買</button>';if(!scOk())return'<button class="big" disabled>要先蓋好前一期</button>';return rich()?`<button class="big" data-hzbuy ${money()<p?'disabled':''}>${money()<p?`還差 ${p-money()} 萬`:pv.s==='sc'?`捐 ${p} 萬，蓋「${pvN()}」`:`買下「${pvN()}」　${p} 萬`}</button>`:`<button class="big" disabled>打進職棒再來買，${p} 萬</button>`}
const cost=()=>HS(pv.s)?item(pv.s,pv.id)[2]:K.P0.wears()[pv.id][2],pvN=()=>HS(pv.s)?item(pv.s,pv.id)[1]:K.P0.wears()[pv.id][1];
/* 狗的名字存在 hm.dn，傳給下一代時跟著房子一起留下。點狗會叫牠過來，還沒取名字就帶去取 */
const DOGN=6,dogN=()=>hm().dn||'',esc=s=>s.replace(/[<>&"]/g,q=>`&#${q.charCodeAt()};`),setDog=v=>{hm().dn=[...v.trim()].slice(0,DOGN).join('')};let see=null,call=0;
const dogBox=()=>hm().yd.dog?`<label class="hzn">狗的名字（最多 ${DOGN} 個字）<input id="hzD" maxlength="${DOGN}" value="${esc(dogN())}" placeholder="例如：滷蛋" autocomplete="off" enterkeyhint="done"></label>`:'';
const dogAt=h=>{const q=H3.dog();return see&&q&&hm().yd.dog&&see(0,h+(q.k==='ride'?1.4:0),[q.x,q.z])};
function dogTap(x,y){const p=dogAt(.5);if(!p||Math.hypot(x-p[0],y-p[1])>Math.max(24,p[2]*.65))return;if(dogN())call=X.time()+3.5;else{tab='house';cat='yd';pv=null;panT=0;K.render(1)}return 1}
function dogTag(t){const n=dogN(),p=n&&(tab==='house'&&cat==='yd'||!tab&&call>t)&&dogAt(1.75);if(!p)return;const z=cl(p[2]*.42,17,30);g.font=`${z}px Huninn,sans-serif`;const w=g.measureText(n).width/2+6,x=cl(p[0],w,cvs.clientWidth-w);g.textAlign='center';g.lineWidth=z*.32;g.strokeStyle='#fff';g.strokeText(n,x,p[1]);g.fillStyle=INK;g.fillText(n,x,p[1])}
const SF=window.makeShelf({K,X});
function html(){const T2={house:'裝修房子',car:'車庫',me:K.SW.mine()?'打扮':'打扮自己',sf:'收藏櫃'},lv=K.SW.mine(),mo=rich()?`<span class="mo">存款 ${money()} 萬</span>`:lvT()?`<span class="mo">存款 ${money()} 萬</span>`:'<span></span>';
 if(tab==='sf')return`<div class="hzt">${mo}</div>${SF.html()}`;
 if(tab)return`<div class="hzt">${mo}</div><div class="hzp" role="group" aria-label="${T2[tab]}"><header>${tab==='me'&&lv?`<div class="tb hz2" style="--n:2">${[['','自己'],['1',lv.n]].map(([k,n])=>`<button data-hz2="${k}" aria-pressed="${!!k===!!two}">${n}</button>`).join('')}</div>`:`<h3>${T2[tab]}</h3>`}<button data-hzt="">好了</button></header>${tab==='house'?`<div class="tb" style="--n:8">${HOUSE.map(([k,n])=>`<button data-hzc="${k}" aria-pressed="${k===cat}">${n.replace('顏色','<br>顏色').replace('樣式','<br>樣式')}</button>`).join('')}</div>`:lvT()?`<div class="tb" style="--n:${K.SW.TABS.length}">${K.SW.TABS.map(([k,n])=>`<button data-swm="${k}" aria-pressed="${k===K.SW.cat}">${n}</button>`).join('')}</div>`:tab==='me'?`<div class="tb" style="--n:${WX.TABS.length}">${WX.TABS.map(([k,n])=>`<button data-hzm="${k}" aria-pressed="${k===mc}">${n}</button>`).join('')}</div>`:`<div class="tb" style="--n:2">${[['car','換車'],['col','換顏色']].map(([k,n])=>`<button data-hzg="${k}" aria-pressed="${k===gc}">${n}</button>`).join('')}</div>`}<div class="hzl">${list()}</div><div class="hzy">${buyBar()}</div></div>`;
 return`<div class="hzt"><span style="display:flex;gap:6px"><button data-exit>回首頁</button>${K.HR.fam().length?'<button data-hrt>族譜</button>':''}</span>${mo}</div><div class="hzs">${sky()}</div><div class="hzb">${Object.entries(T2).map(([k,n])=>`<button data-hzt="${k}">${n}</button>`).join('')}</div><div class="hzk">${BPK.some(k=>hm().yd[k])||hm().yd.pool?`<button class="hzw mny" data-hzf>‹ ${fldN()}</button>`:''}${gifts().cow?`<button class="hzw${gifts().cow>3||hasRn()?' mny':''}" data-hzw>看牛 ›</button>`:''}</div>`}
function re(){const l=document.querySelector('#car .hzl,#car .sfl'),y=l?.scrollTop||0;K.render();const n=document.querySelector('#car .hzl,#car .sfl');if(n)n.scrollTop=y}
/* 點一格：有的直接換上，沒有的先試看 */
function choose(s,id){const h=hm(),z=Z(),wear=!HS(s);if(wear){if(!id||z.own?.[id]||!K.P0.wears()[id][2]){pv=null;z.eq||={};if(s==='cap')z.nocap=id&&!z.nocap?1:0;else z.eq[s]=z.eq[s]===id&&s!=='car'?'':id;if(rich())K.dress();if(s==='sig')play1()}else{pv=pv?.id===id?null:{s,id};heyT=X.time()}}
 else{const t=item(s,id),v=t[0],own=!t[2]||h.own[s+':'+v]||s==='fl'&&v<h.fl;if(!own)pv=pv&&pv.s===s&&pv.id===v?null:{s,id:v};else{pv=null;if(YD(s))h.yd[v]=h.yd[v]?0:1;else if(s==='cc')h.cc[ccK(v)]=ccN(v);else h[s]=v;if(s==='fl')for(const x of item0('fl'))if(x[0]<=Math.max(v,h.mx||1))h.own['fl:'+x[0]]=1}}
 K.save();re()}
const item0=k=>HOUSE.find(x=>x[0]===k)[2];
const scOk=()=>pv.s!=='sc'||pv.id<2||hm().own['sc:'+(pv.id-1)];
function buy(){if(!pv||!rich()||pv.s==='rn'&&!gifts().cow||!scOk())return;const p=cost(),z=Z(),h=hm();if(money()<p)return;const{s,id}=pv;K.SW.pay(p);z.own||={};z.eq||={};if(HS(s)){h.own[s+':'+id]=1;if(YD(s))h.yd[id]=1;else if(s==='cc')h.cc[ccK(id)]=ccN(id);else{if(s==='fl')for(const x of item0('fl'))if(x[0]<=id)h.own['fl:'+x[0]]=1;h[s]=id;if(s==='sc'){h.sn||=schN();K.news(`你捐 ${p} 萬幫${h.sn}蓋「${item(s,id)[1]}」，${SCH[id]}`)}}}else{z.own[id]=1;z.eq[s]=id;K.dress()}
 pv=null;sfx('throw');X.cheer(1);if(!/stand|hold|bat|ball|glove|chair/.test(s))play1();K.save();re()}
function click(d,has){if(has('hzw'))panT=panT>3?0:cowX();else if(has('hzf'))panT=panT<-3?0:fldX();else if(has('hzplay'))K[d.hzplay]();else if(has('hzgo')){tab='';pv=null;K.tab=d.hzgo==='sch'&&(Z().G||!Z().wk)?'mate':'play';K.go(K.home0())}
 else if(has('hzh')){tab='';pv=null;luck=Math.random();K.go('house')}else if(has('sf')){SF.pick(d.sf);re()}else if(has('pho')){SF.photo(+d.pho);re()}else if(has('hz2')){two=d.hz2?1:0;pv=null;K.SW.reset();K.render(1)}else if(has('hzm')){mc=d.hzm;pv=null;K.render(1)}else if(has('hzg')){gc=d.hzg;pv=null;panT=0;K.render(1)}else if(has('hzt')){if(K.view!=='house')K.go('house');tab=d.hzt;two=0;K.SW.reset();gc='car';pv=null;panT=0;K.render(1)}else if(has('hzc')){cat=d.hzc;pv=null;K.render(1)}
 else if(has('hzi')){const i=d.hzi.indexOf(':');choose(d.hzi.slice(0,i),d.hzi.slice(i+1))}else if(has('hzbuy'))buy();else return;return 1}
/* 點腳踏車跳出來的說明，過一下自己消失 */
/* 球場和牧場的東西。投手丘和打擊籠可以進去練，比賽打到一半不行 */
function yardB(k){const[h,L]=H3.info(k),p={mound:['mound','進去練投'],net:['cage','進去練打擊']}[k];bub(h,p&&Z().G?['比賽打到一半，先打完再來練']:L,p&&!Z().G&&p)}
let bubT=0;function bub(h,L,p){document.querySelector('#car .hzq')?.remove();clearTimeout(bubT);const e=document.createElement('div');e.className='hzq';e.setAttribute('role','status');for(const[t,s]of[['b',h],...L.map(x=>['span',x])]){const n=document.createElement(t);n.textContent=s;e.append(n)}if(p){const b=document.createElement('button');b.dataset.hzplay=p[0];b.textContent=p[1];e.append(b)}document.getElementById('car').append(e);bubT=setTimeout(()=>e.remove(),p?7000:3200)}
/* 拖曳看左右，點一下會揮手 */
// 按「看牛」往右看多遠。直的對準草皮中間，橫的本來就看得到一部分，少移一點
const fldN=()=>BPK.some(k=>hm().yd[k])?'看球場':'看泳池',BPK=HOUSE.find(x=>x[0]==='bp')[2].map(x=>x[0]),hasRn=()=>RN.some(k=>hm().yd[k]),fldX=()=>innerWidth>innerHeight?-6.4:-9.3,// 往左最多看到這裡，球場都蓋在這個畫面裡
 cowX=()=>innerWidth>innerHeight?hasRn()?6+Math.min(3,H3.lawnW(gifts().cow,1)):5:7.25+Math.min(3.1,H3.lawnW(gifts().cow,hasRn())),right=()=>Math.max(tab==='car'?H3.more()*3:6+H3.more()*3,!tab&&gifts().cow?cowX()+(hasRn()?H3.lawnW(gifts().cow,1)*2:0):0);// 最多能往右看多遠，要看得到右邊草皮的牛
let drag=null;const el=document.getElementById('car');
// 取狗的名字：邊打邊換，打完才存檔
el.addEventListener('input',e=>{if(e.target.id==='hzD')setDog(e.target.value)});el.addEventListener('change',e=>{if(e.target.id==='hzD'){setDog(e.target.value);e.target.value=dogN();K.save()}});el.addEventListener('keydown',e=>{if(e.target.id==='hzD'&&e.key==='Enter'&&!e.isComposing)e.target.blur()});
el.addEventListener('pointerdown',e=>{if(K.view!=='house'||e.target!==el)return;drag={x:e.clientX,m:0,p:panT};el.setPointerCapture(e.pointerId)});
el.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.abs(d));if(tab!=='me'&&tab!=='sf')panT=cl(drag.p-d/30,fldX(),right())});
for(const n of['pointerup','pointercancel'])el.addEventListener(n,e=>{if(drag&&drag.m<6&&n==='pointerup'){let k;if((!tab||tab==='house')&&dogTap(e.clientX,e.clientY));else if(k=tab!=='me'&&tab!=='sf'&&H3.tap(e.clientX,e.clientY))k==='sc'?bub(schN()+'的球場',[SCH[hm().sc]]):k.startsWith('y:')?yardB(k.slice(2)):bub(...giftT(k));else if(!H3.man())play1()}drag=null});
return{re,/* 送完禮物回家：這次一定遇得到對象，d 是直接打開打扮 */meet(d){tab=d?'me':'';two=d?1:0;pv=null;K.SW.reset();luck=0;K.go('house')},H3,art:SF.svg,draw,html,click,open(){tab='';two=0;pv=null;luck=Math.random()},hm,now}};
