/* 生涯的家：一進生涯先看到自己穿球衣站在家門口，右邊是車庫，天空的雲是去學校、去球場的按鈕。由 career.js 建立。
   房子存在存檔的 hm：fl 樓層、rf 屋頂、wc 牆壁顏色、rc 屋頂顏色、bk 腳踏車顏色、yd 院子擺了什麼、own 買過的。
   車子和穿戴用職棒「花錢」那一頁的同一份（pro.js 的 SHOP，存在 own 和 eq），兩邊買的會一起出現。
   全部只換外觀，不影響球技。金額單位是萬元。 */
window.makeHouse=function({K,X}){
const{cl,sfx}=X,{INK}=K,Z=()=>K.Z;
/* ==================== 可以調整的價錢和選項 ==================== */
const PAINT=10,BPAINT=5; // 換房子的顏色、換腳踏車的顏色。只有每排第一個（一開始那套）不用錢
const WALL=[['奶油白','#fff3d6'],['天空藍','#a9dcf5',PAINT],['薄荷綠','#b9ecc6',PAINT],['檸檬黃','#ffe66b',PAINT],['蜜桃粉','#ffc2cf',PAINT],['亮橘','#ffa654',PAINT],['葡萄紫','#c7b2f2',PAINT],['水泥灰','#c3cdd6',PAINT]],
 ROOF=[['磚紅','#d9523c'],['深藍','#2b5fb0',PAINT],['草綠','#3f9b57',PAINT],['香蕉黃','#ffcf3a',PAINT],['桃紅','#ff5f9e',PAINT],['紫色','#7d5bd0',PAINT],['巧克力','#7a4b2c',PAINT],['墨黑','#39434f',PAINT]],
 BIKE=[['紅色','#e8402f'],['藍色','#2b7fe0',BPAINT],['黃色','#ffc21f',BPAINT],['綠色','#35a35c',BPAINT],['粉紅','#ff7fb0',BPAINT]];
// 每一格：代號、名字、價錢（0 是一開始就有）
const HOUSE=[
 ['fl','樓層',[[1,'平房',0],[2,'兩層樓',200],[3,'三層樓',500],[4,'四層樓',1000],[5,'五層樓',2000]]],
 ['rf','屋頂樣式',[['gable','斜屋頂',0],['flat','屋頂露台',80],['castle','城堡',400],['dome','巨蛋',600],['cap','大球帽',900]]],
 ['wc','牆壁顏色',WALL.map(([n,c,p],i)=>[i,n,p||0,c])],
 ['rc','屋頂顏色',ROOF.map(([n,c,p],i)=>[i,n,p||0,c])],
 ['yd','院子',[['flower','花圃',30],['dog','狗和狗屋',50],['net','打擊練習網',120],['pool','游泳池',800],['statue','自己的銅像',1500]]]];
const BK=['bk','腳踏車的顏色',BIKE.map(([n,c,p],i)=>[i,n,p||0,c])];
const DEF={fl:1,rf:'gable',wc:0,rc:0,bk:0},WEAR=[['head','頭上'],['shades','眼睛'],['neck','脖子'],['back','背後'],['shoe','球鞋']];
// 正在用的顏色一律算買過，以前免費換的不會不見
const hm=()=>{const z=Z();z.hm||={};for(const k in DEF)z.hm[k]??=DEF[k];z.hm.yd||={};z.hm.own||={};for(const k of['wc','rc','bk'])z.hm.own[k+':'+z.hm[k]]=1;return z.hm};
const rich=()=>!!Z().T,money=()=>Z().money||0;

/* ==================== 狀態 ==================== */
// tab 是打開的那一頁（沒有就是門口），pv 是點了還沒買的，先讓玩家看樣子
let tab='',pv=null,was=0,hey=0,cur=null,szK='';
const eq=s=>pv?.s===s?pv.id:Z().eq?.[s]||'',now=()=>{const h=hm(),o={fl:h.fl,rf:h.rf,wc:h.wc,rc:h.rc,bk:h.bk,yd:{...h.yd},car:eq('car')};if(pv){if(pv.s==='yd')o.yd[pv.id]=1;else if(pv.s in DEF)o[pv.s]=pv.id}return o};
const item=(s,id)=>(s==='bk'?BK:HOUSE.find(x=>x[0]===s))?.[2].find(x=>String(x[0])===String(id));

/* ==================== 2D：自己一張畫布，不動到球場 ====================
   單位是公尺，x 往右，y 往上，0 是房子前面的地面，負的是前院（越負越靠近玩家）。線條粗細和捏臉一樣是深藍粗線 */
const cvs=document.createElement('canvas');cvs.id='hzC';cvs.hidden=true;cvs.setAttribute('aria-hidden','true');document.getElementById('car').before(cvs);
let g=cvs.getContext('2d'),lw=.09;const G0=g,WH='#fffdf2',GL='#8fd4f5',TY='#2a323c',FH=2.35;
// 填色加描邊。c 是顏色，n 是 1 就不描邊
const fin=(c,n)=>{if(c){g.fillStyle=c;g.fill()}if(!n){g.lineWidth=lw;g.strokeStyle=INK;g.stroke()}},
 R=(x,y,w,h,c,r=0,n)=>{g.beginPath();g.roundRect(x-w/2,-y-h,w,h,r);fin(c,n)},
 O=(x,y,a,b,c,n)=>{g.beginPath();g.ellipse(x,-y,a,b,0,0,7);fin(c,n)},
 half=(x,y,a,b,c,n)=>{g.beginPath();g.ellipse(x,-y,a,b,0,Math.PI,0);g.closePath();fin(c,n)},
 Y=(P,c,n)=>{g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,-y):g.moveTo(x,-y));g.closePath();fin(c,n)},
 L=(P,c,w)=>{g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,-y):g.moveTo(x,-y));for(const[q,k]of c===INK?[[c,w]]:[[INK,w+lw*1.7],[c,w]]){g.lineWidth=k;g.strokeStyle=q;g.stroke()}},
 tx=(s,x,y,z,c='#fff',o=INK)=>{g.font=`${z}px Huninn,"PingFang TC",sans-serif`;g.textAlign='center';g.textBaseline='middle';if(o){g.lineWidth=z*.28;g.strokeStyle=o;g.strokeText(s,x,-y)}g.fillStyle=c;g.fillText(s,x,-y)},
 dark=(c,k=.12)=>'#'+new X.T.Color(c).lerp(new X.T.Color(INK),k).getHexString();
/* 遠景：天空、小山、學校、球場、圍籬、草地 */
function back(W,H,v){const s=v.s,hy=v.Y0;g.save();g.setTransform(v.q,0,0,v.q,0,0);const k=g.createLinearGradient(0,0,0,hy);k.addColorStop(0,'#58b9ec');k.addColorStop(1,'#c9eefb');g.fillStyle=k;g.fillRect(0,0,W,H);g.restore();
 const x0=v.cx-v.X0/s-1,x1=x0+W/s+2;for(let i=Math.floor(x0/9);i<=x1/9;i++){half(i*9+2,0,6.5,2.5+((i*7)%3+3)%3*.5,'#9fdca3',1);half(i*9+6.5,0,5,1.9,'#86cf8f',1)}
 const b=Math.max(1.5,Math.min(2.6,60/s)),far=(x,f)=>{g.save();g.translate(x,-1.1);g.scale(b/2,b/2);f();g.restore()};
 far(Math.max(x0+1+b*1.4,-7.5),()=>{R(0,0,5,2.6,'#ffe9c9');Y([[-2.8,2.6],[2.8,2.6],[2.4,3.2],[-2.4,3.2]],'#d9705a');R(0,0,1.5,3.8,'#fff3dc');Y([[-1,3.8],[1,3.8],[0,4.8]],'#d9705a');O(0,3.1,.4,.4,'#fff');for(const x of[-1.9,-1.15,1.15,1.9])R(x,1.3,.45,.6,GL)});
 far(Math.min(x1-1-b*1.3,11.2),()=>{for(const x of[-2,2]){R(x,0,.18,4.2,'#e8eef2');R(x,4,1.3,.7,'#fffbe0')}Y([[-2.9,2],[2.9,2],[2.4,0],[-2.4,0]],'#2b5fb0');R(0,1.85,6,.35,'#ffd23e',.15);tx('⚾',0,1,1)});
 for(const[x,z]of[[-9.6,1],[-5.4,.8],[9.9,.9],[14,1.1],[-14,1.1],[18,.9]]){R(x,0,.5*z,1.8*z,'#9a6238');for(const[a,c,r]of[[-.8,2.1,.9],[.8,2.2,.9],[0,3,1.15]])O(x+a*z,c*z,r*z,r*z,'#3fa650');for(const[a,c,r]of[[-.8,2.1,.8],[.8,2.2,.8],[0,2.5,.9]])O(x+a*z,c*z,r*z,r*z,'#4cb85c',1)}
 for(let x=Math.floor(x0);x<x1;x+=.95)Y([[x+.1,0],[x+.1,1],[x+.43,1.3],[x+.76,1],[x+.76,0]],WH);R((x0+x1)/2,.45,x1-x0,.18,'#e8dfc8');
 const yb=(H-hy)/s;g.fillStyle='#6fcf60';g.fillRect(x0,0,x1-x0,yb+1);for(let i=0,y=0;y<yb;i++){const h=.45+i*.22;if(i%2){g.fillStyle='#7ddb6d';g.fillRect(x0,y,x1-x0,h)}y+=h}g.beginPath();g.moveTo(x0,0);g.lineTo(x1,0);fin(0);
 // 車道往右轉出去，門口小路彎到前面
 g.beginPath();g.moveTo(4.1,0);g.lineTo(3.8,1.6);g.quadraticCurveTo(3.8,2.4,4.7,2.4);g.lineTo(60,2.4);g.lineTo(60,1);g.lineTo(8.4,1);g.lineTo(8.3,0);g.closePath();fin('#cfd8de');
 for(let i=0;i<6;i++){const y=-.55-i*(.62+i*.07);O(1.75+Math.sin(i*.9)*.3,y,.62+i*.07,.2+i*.025,'#fbeecb')}}
const win=(x,y,w=1.35,h=1.15)=>{R(x,y,w,h,WH,.1);R(x,y+.13,w-.26,h-.26,GL,.05);g.beginPath();g.moveTo(x-w*.28,-y-.32);g.lineTo(x-w*.06,-y-h+.3);g.lineWidth=lw*.9;g.strokeStyle='#fffc';g.stroke();L([[x,y+.13],[x,y+h-.13]],INK,lw*.8);R(x,y-.14,w+.25,.16,WH,.05)};
let top=5;const roofH={gable:2.4,flat:2.2,castle:4,dome:2.9,cap:2.9};
function house(o){const c=WALL[o.wc][1],r=ROOF[o.rc][1],sh=dark(c);let w=7.2;
 if(o.rf==='gable'){const y=o.fl*FH,h=(7.2-(o.fl-1)*.3)/2;R(h*.55,y+.5,.75,1.9,'#c96a50');R(h*.55,y+2.3,1,.25,WH)}
 for(let i=o.fl-1;i>=0;i--){w=7.2-i*.3;const y=i*FH;R(0,y,w,FH,c);R(0,y+FH-.24,w-lw,.16,sh,0,1);R(0,y+FH-.1,w+.25,.2,WH,.06);
  if(!i){R(0,0,w,.3,'#c9b894');win(-1.7,.85,2.1,1.15);R(1.75,.3,1.5,1.85,WH,.1);R(1.75,.3,1.15,1.68,'#b0602f',.08);O(2.12,1.05,.08,.08,'#ffd23e');R(1.75,1.35,.55,.4,GL,.06);R(1.75,0,1.9,.3,'#d8cdb4',.05);
   Y([[.6,2],[2.9,2],[2.65,2.4],[.85,2.4]],r);R(3.15,.95,.35,.5,'#ff5a45',.06)}
  else{win(-2,y+.65);win(2,y+.65);if(i%2){R(0,y+.25,1.1,1.75,WH,.08);R(0,y+.25,.8,1.6,GL,.06);for(let k=-3;k<=3;k++)R(k*.42,y+.12,.1,.7,WH);R(0,y+.78,3,.15,r,.05);R(0,y,3.1,.16,WH,.05)}else win(0,y+.65,1.1)}}
 const y=o.fl*FH+.08,h=w=(7.2-(o.fl-1)*.3)/2;top=y+roofH[o.rf];
 if(o.rf==='gable'){Y([[-h-.6,y],[h+.6,y],[0,y+2.3]],r);Y([[-h+.35,y+.14],[h-.35,y+.14],[0,y+1.85]],c);O(0,y+.75,.42,.42,WH);O(0,y+.75,.26,.26,GL)}
 if(o.rf==='flat'){R(0,y,h*2+.5,.25,r,.06);R(1.9,y+.25,.1,1.75,WH);half(1.9,y+1.6,1.35,.6,'#ff5a45');half(1.9,y+1.6,.45,.6,WH);Y([[-2.5,y+.35],[-.8,y+.35],[-.8,y+.55],[-2.1,y+.6],[-2.7,y+1.3],[-2.95,y+1.2]],'#ffd23e');for(let i=0;i<=10;i++)R(-h+.1+i*(h*2-.2)/10,y+.2,.1,.7,WH);R(0,y+.85,h*2+.1,.15,WH,.05)}
 if(o.rf==='castle'){R(0,y,1.9,2,c);Y([[-1.3,y+2],[1.3,y+2],[0,y+3.4]],r);L([[0,y+3.35],[0,y+4]],WH,.07);Y([[.05,y+4],[.9,y+3.75],[.05,y+3.5]],'#ffd23e');g.beginPath();g.arc(0,-y-1.25,.3,Math.PI,0);g.lineTo(.3,-y-.8);g.lineTo(-.3,-y-.8);g.closePath();fin(GL);R(0,y,h*2,.45,c);for(let i=0;i<7;i++)R(-h+.9+i*(h*2-1.8)/6,y+.4,.5,.4,c);for(const x of[-h,h]){R(x,y-.5,1.4,2.1,c);Y([[x-1,y+1.6],[x+1,y+1.6],[x,y+3]],r);R(x,y+.35,.3,.7,INK,.15)}}
 if(o.rf==='dome'){O(0,y+2.65,.25,.25,WH);half(0,y+.3,h+.15,2.3,r);for(const k of[.32,.68]){g.beginPath();g.ellipse(0,-y-.3,(h+.15)*k,2.3,0,Math.PI,0);g.lineWidth=lw*.8;g.strokeStyle='#fffc';g.stroke()}R(0,y,h*2+.7,.4,WH,.1)}
 if(o.rf==='cap'){const m=K.kit();O(-.1,y+2.75,.32,.22,r);g.beginPath();g.moveTo(h-.5,-y-.55);g.quadraticCurveTo(h+1.9,-y-.7,h+2.1,-y-.08);g.quadraticCurveTo(h+1,-y-.02,h-.9,-y-.05);g.closePath();fin(dark(r));half(-.1,y,h+.1,2.7,r);for(const k of[.4]){g.beginPath();g.ellipse(-.1,-y,(h+.1)*k,2.7,0,Math.PI,0);g.lineWidth=lw*.8;g.strokeStyle=INK+'66';g.stroke()}O(.1,y+1.25,.95,.85,WH);tx(m.l,.1,y+1.2,1.15,r,0)}}
function garage(o){const c=WALL[o.wc][1],r=ROOF[o.rc][1],x=6.2;R(x,0,4.5,2.75,c);R(x,.02,3.9,2.25,'#6c7a86');for(const[a,k]of[[-1.3,'#ff5a45'],[-.75,'#ffd23e']])R(x+a,1.5,.4,.4,k,.05);R(x-1,1.4,1.3,.1,'#b0602f');O(x+1.35,1.55,.33,.33,TY);O(x+1.35,1.55,.14,.14,'#6c7a86');
 for(let i=0;i<2;i++)R(x,2.27-i*.17,3.9,.17,'#dfe7ec');Y([[x-2.55,2.7],[x+2.55,2.7],[x+2.25,3.3],[x-2.25,3.3]],r);O(x,2.95,.48,.48,WH);tx(Z().me.no,x,2.92,.55,INK,0)}
/* 車子側面，車頭朝右，原點是車子中間的地面 */
const wh=(x,r=.42)=>{O(x,r,r,r,TY);O(x,r,r*.5,r*.5,'#dfe7ec')},lamp=(x,y)=>O(x,y,.13,.16,'#fff6b8');
const CARS={
 bike:o=>{const c=BIKE[o.bk][1],r=.52;for(const x of[-.85,.85]){g.beginPath();g.arc(x,-r,r,0,7);g.lineWidth=.16;g.strokeStyle=TY;g.stroke();for(let i=0;i<4;i++){const a=i*Math.PI/4;L([[x-Math.cos(a)*.44,r-Math.sin(a)*.44],[x+Math.cos(a)*.44,r+Math.sin(a)*.44]],'#9fb0bc',-lw*1.7+.03)}}
  const A=[-.85,r],B=[-.1,.48],C=[-.38,1.2],D=[.5,1.18];L([A,B,C,A],c,.09);L([C,D,B],c,.09);L([[.85,r],D,[.44,1.5]],'#dfe7ec',.07);L([[.2,1.55],[.48,1.52],[.62,1.4]],TY,.1);R(-.42,1.24,.6,.14,TY,.07);O(-.1,.48,.14,.14,'#dfe7ec');R(.95,1.08,.55,.42,'#d9a35c',.05);O(.9,1.55,.15,.15,'#fff');L([[1.05,1.4],[1.3,2]],'#e0b070',.07)},
 car1:()=>{wh(-.8,.4);wh(.95,.4);Y([[-1.25,.55],[-1.2,1.05],[-.1,1.1],[.1,.55],[.55,.5],[.7,1.5],[.95,1.5],[1.15,.75],[.85,.4],[-.3,.35]],'#36b0a0');R(-.65,1.08,1,.18,TY,.09);O(.95,1.35,.14,.16,'#fff6b8');L([[.55,1.7],[.85,1.62]],TY,.1);half(-.7,1.28,.36,.36,'#ff5a45')},
 car2:()=>{Y([[-1.9,.4],[-1.9,1.1],[-1.35,1.2],[-1,1.95],[.4,1.95],[.9,1.2],[1.75,1.08],[1.9,.4]],'#8fb7c9');Y([[-1.05,1.22],[-.82,1.75],[-.35,1.75],[-.35,1.22]],GL);Y([[-.2,1.22],[-.2,1.75],[.3,1.75],[.65,1.22]],GL);Y([[-.3,.45],[-.3,1.1],[.7,1.1],[.8,.45]],'#d98b5a');R(.4,.9,.2,.07,WH);lamp(1.78,.85);R(1.85,.35,.3,.18,'#dfe7ec',.05);wh(-1.15);wh(1.15)},
 car4:()=>{O(-.35,1.35,.22,.3,'#fff3dc');O(-.95,1.35,.22,.3,'#fff3dc');Y([[.35,1.05],[.05,1.75],[.18,1.78],[.6,1.05]],GL);g.beginPath();g.arc(.05,-1.25,.2,0,7);g.lineWidth=.07;g.strokeStyle=INK;g.stroke();Y([[-1.9,.4],[-1.95,1],[-1.5,1.12],[.6,1.1],[1.65,.98],[1.9,.45]],'#ff7f6b');L([[-1.75,.78],[1.7,.75]],WH,-lw*.6);lamp(1.72,.8);wh(-1.1);wh(1.2)},
 car5:()=>{R(-.5,2.55,1.5,.25,'#8ea1ae',.05);Y([[-2.1,.4],[-2.1,2.5],[1,2.5],[1.35,1.6],[2,1.35],[2.05,.4]],WH);Y([[-2.1,.85],[-2.1,1.2],[2,1.2],[2.04,.85]],'#ff9d2e');R(-1.35,1.45,.9,.7,GL,.08);R(-.25,.45,.7,1.8,'#fff3dc',.06);R(-.25,1.45,.44,.6,GL,.05);Y([[.35,1.45],[.35,2.15],[.85,2.15],[1.12,1.45]],GL);lamp(1.9,.75);wh(-1.25,.45);wh(1.3,.45)},
 car6:()=>{Y([[-1.7,1],[-1.65,1.5],[-1.45,1.5],[-1.4,1]],TY);R(-1.65,1.45,.7,.13,TY,.04);Y([[-2,.35],[-2.05,.95],[-1.2,1.05],[-.5,1.5],[.25,1.48],[.95,1],[2,.68],[2.1,.35]],'#e8281c');Y([[-.75,1.05],[-.4,1.37],[.2,1.35],[.65,1.02]],'#26313c');L([[-1.9,.62],[1.95,.52]],'#ffd23e',-lw*.5);lamp(1.75,.66);wh(-1.2);wh(1.25)},
 car3:()=>{const k=K.kit();Y([[-2.75,.4],[-2.75,2.6],[2.45,2.6],[2.7,2.1],[2.8,.4]],k.cap);for(let i=0;i<4;i++)R(-2.2+i*.95,1.45,.78,.8,'#bfe9fb',.06);R(1.65,.5,.75,1.8,'#bfe9fb',.06);Y([[2.2,1.3],[2.2,2.25],[2.45,2.25],[2.68,1.3]],'#bfe9fb');R(-.7,1,3.9,.2,WH,0,1);tx(k.l,-.7,.78,.55);lamp(2.68,.8);wh(-1.7,.48);wh(1,.48)}};
let more=0;const park=(k,x,y,o)=>{g.save();g.translate(x,-y);O(0,0,k==='bike'?1.2:k==='car3'?2.8:2,.16,'#17324a33',1);CARS[k](o);g.restore()};
function cars(o){const ow=K.P0.garage().filter(k=>Z().own?.[k]),m=o.car||'bike',L=['bike',...ow].filter(k=>k!==m);more=L.length;L.forEach((k,i)=>park(k,11+i*4.6,-1.75,o));park(m,m==='bike'?6:6.25,m==='bike'?-.25:-.7,o)}
/* 院子。狗在前景，尾巴會搖 */
function yard(y){if(y.net){const x=-6.9;for(let i=0;i<=8;i++)L([[x-1.9+i*.475,0],[x-1.9+i*.475,3]],'#fff',-lw*1.2+.02);for(let i=1;i<7;i++)L([[x-1.9,i*.45],[x+1.9,i*.45]],'#fff',-lw*1.2+.02);L([[x-1.9,-.1],[x-1.9,3],[x+1.9,3],[x+1.9,-.1]],'#2b5fb0',.12);R(x+.7,-.5,.9,.6,'#ff5a45',.06);for(let i=0;i<3;i++)O(x+.45+i*.25,.18,.14,.14,'#fff');half(x-.7,-.45,.5,.16,'#fff')}
 if(y.flower)for(const[x,i]of[-3.3,-2.65,-2,-1.35,-.7,-.05,3.1].map((x,i)=>[x,i])){O(x,.1,.36,.27,'#3fa650');const c=['#ff5f7e','#ffd23e','#ffffff','#ff9d2e','#c78bff'][i%5];for(const[a,b]of[[-.14,.38],[.16,.3]]){for(let q=0;q<5;q++)O(x+a+Math.cos(q*1.257)*.1,b+Math.sin(q*1.257)*.1,.075,.075,c,1);O(x+a,b,.06,.06,c==='#ffd23e'?'#ff8a1e':'#ffd23e',1)}}
 if(y.dog){const x=-4,b=-1.2;R(x,b,1.35,1,'#e8643c');Y([[x-.95,b+.95],[x+.95,b+.95],[x,b+1.75]],'#fff3dc');g.beginPath();g.arc(x,-b-.45,.34,Math.PI,0);g.lineTo(x+.34,-b);g.lineTo(x-.34,-b);g.closePath();fin(INK)}
 if(y.statue){const x=3.2,b=-1.75,c='#d9a13a';R(x,b,1.5,.6,'#c3cdd6',.05);R(x,b+.55,1.7,.2,'#e4eaee',.05);const q=b+.75;L([[x-.28,q],[x-.12,q+.55]],c,.2);L([[x+.3,q],[x+.12,q+.55]],c,.2);L([[x,q+.5],[x,q+.85]],c,.42);L([[x+.35,q+1.1],[x+.95,q+2]],'#ffcf3a',.11);L([[x-.2,q+.95],[x+.38,q+1.12]],c,.15);O(x,q+1.38,.38,.36,c);half(x,q+1.42,.41,.38,'#b9822a');R(x+.25,q+1.36,.6,.1,'#b9822a',.05);R(x,b+.14,.7,.32,WH,.05);tx(Z().me.no,x,b+.29,.28,INK,0)}
 if(y.pool){const x=6.1,b=-3.9;O(x,b,2.3,.85,WH);O(x,b-.04,1.95,.63,'#4cc3f0');for(const[a,c]of[[-.9,.15],[.2,-.3],[1,.1]])L([[x+a-.25,b+c],[x+a+.25,b+c]],'#ffffffcc',-lw*1.1);O(x+.5,b+.05,.45,.22,'#ff7fb0');O(x+.5,b+.08,.2,.08,'#4cc3f0');for(const a of[0,.35])L([[x-1.9+a,b-.1],[x-1.9+a,b+.75],[x-2.15+a,b+.75],[x-2.15+a,b+.3]],'#dfe7ec',.05)}}
function dog(t){const x=-2.75,b=-1.55,a=Math.sin(t*9)*.35;L([[x-.4,b+.35],[x-.62-a*.1,b+.72+Math.abs(a)*.1]],'#d9a35c',.12);O(x-.1,b+.3,.42,.32,'#d9a35c');for(const q of[-.3,.12])R(x+q,b-.05,.17,.25,'#d9a35c',.06);O(x+.25,b+.68,.34,.31,'#d9a35c');O(x+.02,b+.66,.12,.25,'#9a6238');O(x+.42,b+.58,.18,.13,'#fff3dc');O(x+.54,b+.62,.055,.045,INK,1);O(x+.3,b+.76,.04,.05,INK,1)}

/* ==================== 自己：捏臉那張大頭，加上全身 ==================== */
const BW=[.78,.92,1.08,1.24,.84],BX=90,BY=66,BH=390;let man=null,mk='';
// 穿戴還沒買的先試穿
function gearOf(){const f={...K.fx()};if(pv&&WEAR.some(w=>w[0]===pv.s)){if(pv.s==='head')f.hat=pv.id;if(pv.s==='back')f.bk=pv.id;if(pv.s==='neck')f.neck=1;if(pv.s==='shades')f.shades=1;if(pv.s==='shoe')f.shoe=K.P0.wears()[pv.id][5]}return f}
function paintMan(px,mood,arm,sw){const f=gearOf(),k=K.kit(),me=Z().me,z=Math.max(.3,px/BH);const c=man||=document.createElement('canvas'),w=Math.ceil((200+BX*2)*z),h=Math.ceil((BH+10)*z);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const q=c.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,h);
 const b=BW[me.face.body]||1,S=46*b,P=(fn,col)=>{q.beginPath();fn();if(col){q.fillStyle=col;q.fill()}q.stroke()},line=(pts,col,wd)=>{q.beginPath();pts.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.strokeStyle=INK;q.lineWidth=wd+10;q.stroke();q.strokeStyle=col;q.lineWidth=wd;q.stroke();q.strokeStyle=INK;q.lineWidth=5};
 const skin=K.SKIN[(f.hc===undefined?me.face:me.face).skin];
 K.face(c,me.face,{cap:k.cap,l:k.l,fx:f,mood,k:z,ox:BX,oy:BY,
  back(){if(f.bk==='cape')P(()=>{q.moveTo(100-S*.7,164);q.quadraticCurveTo(100-S-34-sw*6,230,100-S-30-sw*12,290);q.quadraticCurveTo(100,306,100+S+30-sw*12,290);q.quadraticCurveTo(100+S+30-sw*6,230,100+S*.7,164);q.closePath()},'#e0301f');
   if(f.bk==='wing')for(const s of[-1,1])for(const[x,y,r,a]of[[S+52,168,34,-.5],[S+48,192,30,-.1],[S+38,212,24,.3]])P(()=>q.ellipse(100+s*x,y,r,15,s*a,0,7),'#fff')},
  body(){const X0=S*.45;for(const s of[-1,1]){P(()=>q.roundRect(100+s*X0-17,226,34,70,8),WH);P(()=>q.roundRect(100+s*X0-15,270,30,26,6),k.cap);P(()=>q.ellipse(100+s*(X0+6),302,25,12,0,0,7),f.shoe||'#2a323c')}
   line([[100-S+4,180],[100-S-18,208],[100-S+2,232]],skin,15);P(()=>q.ellipse(100-S-1,234,21,18,-.3,0,7),'#b5652f');P(()=>{q.moveTo(100-S-8,224);q.lineTo(100-S-4,240)},0);
   P(()=>q.roundRect(100-S,160,S*2,78,20),'#fff');q.save();q.beginPath();q.roundRect(100-S,160,S*2,78,20);q.clip();q.strokeStyle=k.cap;q.lineWidth=6;q.beginPath();q.moveTo(100,160);q.lineTo(100,182);q.stroke();q.restore();q.strokeStyle=INK;q.lineWidth=5;P(()=>q.roundRect(100-S,226,S*2,13,4),INK);P(()=>q.roundRect(91,225,18,15,3),'#ffd23e');
   q.font='38px "Jersey 10",Huninn,sans-serif';q.textAlign='center';q.textBaseline='alphabetic';q.lineWidth=9;q.strokeStyle='#fff';q.strokeText(me.no,100,212);q.fillStyle=q.strokeStyle=k.jc;q.lineWidth=2;q.strokeText(me.no,100,212);q.fillText(me.no,100,212);q.strokeStyle=INK;q.lineWidth=5;
   line(arm===null?[[100+S-4,180],[100+S+14,206],[100+S-4,226]]:[[100+S-4,182],[100+S+24,178],[100+S+32+arm*10,136]],skin,15);
   for(const s of[-1,1])P(()=>q.ellipse(100+s*(S-2),178,15,16,s*.4,0,7),'#fff')}});
 // 頭上的東西蓋在帽子外面
 q.setTransform(z,0,0,z,BX*z,BY*z);q.lineJoin=q.lineCap='round';q.strokeStyle=INK;q.lineWidth=5;const hy=94-64*([1,.98,1.16,.94,1.04,1.05,1.04][me.face.shape]||1)*1.24;
 if(f.hat==='crown'){P(()=>{q.moveTo(64,hy+16);q.lineTo(56,hy-30);q.lineTo(80,hy-8);q.lineTo(100,hy-38);q.lineTo(120,hy-8);q.lineTo(144,hy-30);q.lineTo(136,hy+16);q.closePath()},'#ffcf3a');for(const[x,y]of[[56,-32],[100,-40],[144,-32]])P(()=>q.arc(x,hy+y,6,0,7),'#ff5a45')}
 if(f.hat==='prop'){line([[100,hy+4],[100,hy-14]],'#dfe7ec',5);const a=Math.cos(X.time()*9);P(()=>q.ellipse(100-22*a,hy-18,Math.abs(22*a)+4,7,0,0,7),'#ff5a45');P(()=>q.ellipse(100+22*a,hy-18,Math.abs(22*a)+4,7,0,0,7),'#ffd23e');P(()=>q.arc(100,hy-18,6,0,7),'#2b5fb0')}
 if(f.hat==='phone'){const w2=62*([1,1.04,.9,1.17,.95,.95,.96][me.face.shape]||1)+8;q.beginPath();q.ellipse(100,88,w2,100-hy,0,Math.PI,0);q.lineWidth=17;q.stroke();q.strokeStyle='#39434f';q.lineWidth=8;q.stroke();q.strokeStyle=INK;q.lineWidth=5;for(const s of[-1,1]){P(()=>q.roundRect(100+s*w2-14,76,28,48,12),'#ff5a45')}}
 return c}
function sync(){mk=''}
// 字形晚一點才載入好，再畫一次
document.fonts?.addEventListener?.('loadingdone',()=>{mk=bk=''});

/* ==================== 鏡頭：照畫面大小把房子放進按鈕中間的空位 ==================== */
// s 是一公尺幾個像素，X0、Y0 是 cx 和地面在畫面哪裡，ch 是自己站的位置（公尺）和高度（像素）
function shot(W,H){const ls=W>H,low=ls&&H<=560,sw=ls?Math.min(430,W*.47):0;top=now().fl*FH+.08+roofH[now().rf];
 if(!tab){const t0=low?H*.14:ls?H*.2:H*.26,Y0=low?H*.7:ls?H*.7:H*.66,s=Math.min((W-(ls?W*.14:10))/(ls?15:13.4),(Y0-t0)/top,H/9),f=H-(low?62:ls?104:112),h=(low?.5:ls?.36:.29)*H;return{cx:2.1,s,X0:ls?W*.52:W/2,Y0,ch:{x:2.1+(W*(ls?.24:.24)-(ls?W*.52:W/2))/s,y:-(f-Y0)/s,h}}}
 const Rw=W-sw,Rt=ls?(low?52:90):70,Rb=ls?H-20:H*.5-12,fit=(x0,x1,yt,yb,x,y,h)=>{const s=Math.min((Rw-20)/(x1-x0),(Rb-Rt)/(yt-yb));return{cx:(x0+x1)/2,s,X0:Rw/2,Y0:Rb+yb*s,ch:{x,y,h:h*s}}};
 if(tab==='me')return fit(-1.6,1.6,3.2,-.45,0,-.25,3);
 if(tab==='car')return fit(more?2.2:2.6,more?Math.min(17.5,9+more*4.6):8.8,3.4,-2.5,3,-1.6,2.2);
 return cat==='yd'?fit(-9,8.7,Math.min(top,6),-5,-.7,-3.6,2.5):fit(-4.4,8.7,top+.3,-1.9,3.6,-1.5,2.1)}
let cat='fl',bg=null,bk='',pan=0,panT=0,lastT=-1;
const view=(W,H,v,q)=>{g.setTransform(v.s*q,0,0,v.s*q,(v.X0-v.cx*v.s)*q,v.Y0*q);g.lineJoin=g.lineCap='round';lw=Math.max(.085,2/v.s)};
function draw(){const el=document.getElementById('car'),on=K.view==='house'&&!el.hidden&&Z()?.me;
 if(cvs.hidden===!!on)cvs.hidden=!on;if(!on){was=0;return false}
 const t=X.time(),W=cvs.clientWidth,H=cvs.clientHeight,q=Math.min(2,devicePixelRatio||1);if(!W||!H)return true;
 if(!was){was=1;cur=null;pan=panT=0;lastT=-1}const o=now();if(tab==='car')more=['bike',...K.P0.garage().filter(k=>Z().own?.[k])].filter(k=>k!==(o.car||'bike')).length;
 const a=shot(W,H),k=W+'x'+H;if(!cur||szK!==k){szK=k;cur={...a,ch:{...a.ch}}}let mv=0;const go=(p,b,n)=>{const d=b[n]-p[n];if(Math.abs(d)>(n==='x'||n==='y'||n==='cx'||n==='s'?.004:.15)){p[n]+=d*.16;mv=1}else p[n]=b[n]};
 for(const n of['cx','s','X0','Y0'])go(cur,a,n);for(const n of['x','y','h'])go(cur.ch,a.ch,n);if(Math.abs(panT-pan)>.005){pan+=(panT-pan)*.2;mv=1}
 // 沒有在移動鏡頭時一秒畫 20 張就夠，比較省電
 if(!mv&&mk&&t-lastT<.05&&t>=lastT)return true;lastT=t;mk='1';
 const v={...cur,cx:cur.cx+pan,q},bw=Math.round(W*q),bh=Math.round(H*q),key=[JSON.stringify(v),bw,bh,JSON.stringify(o),K.kit().l,K.kit().cap,Z().me.no,Object.keys(Z().own||{})].join('|');
 if(cvs.width!==bw||cvs.height!==bh){cvs.width=bw;cvs.height=bh}
 if(key!==bk){bk=key;bg||=document.createElement('canvas');if(bg.width!==bw||bg.height!==bh){bg.width=bw;bg.height=bh}g=bg.getContext('2d');view(W,H,v,q);if(tab==='me'){g.save();g.setTransform(q,0,0,q,0,0);g.fillStyle='#bfe6fb';g.fillRect(0,0,W,H);g.restore();O(0,-.3,1.5,.22,'#8fc9e6',1)}else{back(W,H,v);house(o);garage(o);yard(o.yd);cars(o)}g=G0}
 g.setTransform(1,0,0,1,0,0);g.drawImage(bg,0,0);view(W,H,v,q);if(o.yd.dog&&tab!=='me')dog(t);
 const wave=hey>t,mood=wave?'happy':Z().fx?.eye>0?'sorry':'smirk',c=cur.ch,br=Math.sin(t*2.4)*.008,m=paintMan(c.h*q,mood,wave?Math.sin(t*12):null,Math.sin(t*1.7));
 if(tab!=='me')O(c.x,c.y+.02,c.h/v.s*.24,c.h/v.s*.035,'#17324a40',1);
 g.setTransform(1,0,0,1,0,0);const px=(v.X0+(c.x-(tab==='me'?cur.cx+pan:v.cx))*v.s)*q,py=(v.Y0-c.y*v.s)*q,hh=m.height*(1+br),f=(BY+314)/(BH+10);g.drawImage(m,px-m.width/2,py-hh*f,m.width,hh);return true}

/* ==================== 按鈕和裝修清單 ==================== */
const css=document.createElement('style');css.textContent=`#hzC{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}#car.hm{background:none;padding:0;overflow:hidden;display:block;touch-action:none}#car.hm>*{position:absolute}
#car .hzt{left:10px;right:10px;top:calc(8px + var(--st));display:flex;justify-content:space-between;align-items:center;pointer-events:none}#car .hzt>*{pointer-events:auto}#car .hzt button{min-height:44px;padding:0 14px;background:var(--paper);color:var(--ink);border:3px solid var(--ink);border-radius:14px;font-weight:900;font-size:16px;box-shadow:0 3px 0 var(--ink)}#car .hzt .mo{color:var(--ink)}
#car .hzs{left:0;right:0;top:calc(62px + var(--st));display:flex;justify-content:center;gap:10px;padding:0 10px;pointer-events:none}#car .hzs button{pointer-events:auto;position:relative;width:min(182px,47vw);height:104px;background:none;color:var(--ink);font-weight:900;font-size:22px;line-height:1.2;padding:22px 12px 0;animation:hzf 5s ease-in-out infinite alternate}#car .hzs button+button{animation-delay:-2.5s}#car .hzs svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1;overflow:visible}#car .hzs small{display:block;font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#car .hzs button:active svg path{fill:var(--sun)}@keyframes hzf{to{transform:translateY(7px)}}@media(prefers-reduced-motion:reduce){#car .hzs button{animation:none}}
#car .hzb{left:12px;right:12px;margin:auto;bottom:calc(14px + var(--sb));width:min(520px,calc(100% - 24px));display:grid;grid-template-columns:repeat(3,1fr);gap:9px}#car .hzb button{min-height:62px;background:var(--paper);color:var(--ink);border:3px solid var(--ink);border-radius:16px;box-shadow:0 4px 0 var(--ink);font-weight:900;font-size:18px}#car .hzb button:active{transform:translateY(3px);box-shadow:none}
#car .hzp{left:0;right:0;bottom:0;height:50%;background:var(--paper);color:var(--ink);border-top:4px solid var(--ink);border-radius:22px 22px 0 0;display:grid;grid-template-rows:auto auto 1fr auto;gap:8px;padding:10px 12px calc(10px + var(--sb))}#car .hzp header{display:flex;justify-content:space-between;align-items:center;gap:8px}#car .hzp header button{min-height:44px;padding:0 16px;border:3px solid var(--ink);border-radius:12px;background:var(--sun);font-weight:900;font-size:16px}
#car .hzp .tb{grid-template-columns:repeat(var(--n),1fr)}#car .hzp .tb button{font-size:14px;line-height:1.15}#car .hzl{overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;align-content:start;grid-auto-rows:max-content;padding:2px 2px 6px}#car .hzl h4{grid-column:1/-1;margin:2px 0 -2px;font-size:15px;font-weight:900}#car .hzl button{min-height:62px;padding:5px;border:3px solid var(--ink);border-radius:14px;background:#fff;font-weight:900;font-size:16px;line-height:1.25;color:var(--ink)}#car .hzl small{display:block;font-size:13px;font-weight:700}#car .hzl button[aria-pressed=true]{background:var(--sun)}#car .hzl button.pv{outline:4px solid var(--red);outline-offset:-1px}#car .hzl u{display:block;height:22px;margin:0 6px 3px;border:2px solid var(--ink);border-radius:8px}
#car .hzy{min-height:0}#car .hzy .big{min-height:52px;font-size:18px}#car .hzy .big:disabled{background:#c3cdd6;color:var(--ink);text-shadow:none}#car .hzy p{text-align:center;font-size:14px;font-weight:700}
@media(orientation:landscape){#car .hzp{left:auto;top:0;height:auto;width:min(430px,47vw);border:0;border-left:4px solid var(--ink);border-radius:22px 0 0 22px;padding-top:calc(10px + var(--st));padding-right:max(12px,env(safe-area-inset-right,0px))}#car.hmo .hzt{right:calc(min(430px,47vw) + 10px)}}
@media(orientation:landscape) and (max-height:560px){#car .hzs{top:calc(4px + var(--st));justify-content:space-between;padding:0 max(120px,16vw);gap:20px}#car .hzs button{width:158px;height:84px;font-size:19px;padding-top:16px}#car .hzb{width:min(420px,56%);bottom:calc(8px + var(--sb))}#car .hzb button{min-height:46px;font-size:16px}#car .hzp{gap:5px}#car .hzl button{min-height:52px}#car .hzy .big{min-height:44px;font-size:16px}}
`;document.head.append(css);
const cloud=(d,t,s)=>`<button data-hzgo="${d}"><svg viewBox="0 0 182 104" preserveAspectRatio="none" aria-hidden="true"><path d="M34 94C10 94 4 78 6 66C8 54 20 48 30 50C28 30 46 20 62 26C70 8 104 4 114 24C132 14 152 28 150 46C168 44 180 56 177 72C175 86 164 94 150 94Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>${t}<small>${s}</small></button>`;
function sky(){const z=Z(),g=z.G&&z.G.k!=='pk'?'比賽打到一半':'';if(z.stage==='hs'){K.cup().ready();const e=K.cup().end();return cloud('sch','去學校',z.wk&&!z.G?'放學後練拳':'隊友和成績')+cloud('park','去球場',z.G?'比賽打到一半':z.wk?'打野團':e?'這一年打完了':'對'+K.SC[K.cup().opp()].s)}
 if(z.stage==='ret')return cloud('','翻相簿','你的生涯回顧');if(z.stage==='pro')return cloud('park','去球場',g||`職棒第 ${z.py} 季`);
 return({iv:cloud('','去見球探','他們在等你'),draft:cloud('','去選秀大會','穿好看一點'),signed:cloud('','去球隊報到','第一天上班'),try:cloud('','去測試會','記得帶手套')})[z.stage]||cloud('','出門','')}
const price=(p,own)=>own||!p?'已經有了':p+' 萬';
function tile(s,id,n,p,own,on,c){const v=pv&&pv.s===s&&String(pv.id)===String(id);return`<button data-hzi="${s}:${id}" aria-pressed="${!!on}" class="${v?'pv':''}">${c?`<u style="background:${c}"></u>`:''}${n}<small>${on?'使用中':price(p,own)}</small></button>`}
function list(){const h=hm(),z=Z(),W=K.P0.wears();if(tab==='car')return`<h4>腳踏車的顏色</h4>`+BK[2].map(([i,n,p,c])=>tile('bk',i,n,p,h.own['bk:'+i],h.bk===i,c)).join('')+'<h4>停在車庫裡的車</h4>'+tile('car','','腳踏車',0,1,!z.eq?.car)+K.P0.garage().map(k=>{const x=W[k];return tile('car',k,x[1],x[2],z.own?.[k],z.eq?.car===k)}).join('');
 if(tab==='me')return WEAR.map(([s,n])=>`<h4>${n}</h4>`+Object.values(W).filter(x=>x[4]===s).map(x=>tile(s,x[0],x[1],x[2],z.own?.[x[0]],z.eq?.[s]===x[0])).join('')).join('');
 return HOUSE.find(x=>x[0]===cat)[2].map(([id,n,p,c])=>tile(cat,id,n,p,h.own[cat+':'+id]||cat==='fl'&&id<h.fl,cat==='yd'?h.yd[id]:h[cat]===id,c)).join('')}
function buyBar(){if(!pv)return`<p>${rich()?'點一下先看樣子，喜歡再買。':'打進職棒領到獎金，就能慢慢裝修。先點來看看樣子。'}</p>`;const p=cost();return rich()?`<button class="big" data-hzbuy ${money()<p?'disabled':''}>${money()<p?`還差 ${p-money()} 萬`:`買下「${pvN()}」　${p} 萬`}</button>`:`<button class="big" disabled>打進職棒再來買，${p} 萬</button>`}
const cost=()=>pv.s in DEF||pv.s==='yd'?item(pv.s,pv.id)[2]:K.P0.wears()[pv.id][2],pvN=()=>pv.s in DEF||pv.s==='yd'?item(pv.s,pv.id)[1]:K.P0.wears()[pv.id][1];
function html(){const T2={house:'裝修房子',car:'車庫',me:'打扮自己'},mo=rich()?`<span class="mo">存款 ${money()} 萬</span>`:'<span></span>';
 if(tab)return`<div class="hzt">${mo}</div><div class="hzp" role="group" aria-label="${T2[tab]}"><header><h3>${T2[tab]}</h3><button data-hzt="">好了</button></header>${tab==='house'?`<div class="tb" style="--n:5">${HOUSE.map(([k,n])=>`<button data-hzc="${k}" aria-pressed="${k===cat}">${n.replace('顏色','<br>顏色').replace('樣式','<br>樣式')}</button>`).join('')}</div>`:'<span></span>'}<div class="hzl">${list()}</div><div class="hzy">${buyBar()}</div></div>`;
 return`<div class="hzt"><button data-exit>回首頁</button>${mo}</div><div class="hzs">${sky()}</div><div class="hzb">${Object.entries(T2).map(([k,n])=>`<button data-hzt="${k}">${n}</button>`).join('')}</div>`}
function re(){const l=document.querySelector('#car .hzl'),y=l?.scrollTop||0;K.render();const n=document.querySelector('#car .hzl');if(n)n.scrollTop=y}
/* 點一格：有的直接換上，沒有的先試看 */
function choose(s,id){const h=hm(),z=Z(),wear=!(s in DEF)&&s!=='yd';if(wear){if(!id||z.own?.[id]){pv=null;z.eq||={};z.eq[s]=z.eq[s]===id&&s!=='car'?'':id;if(rich())K.dress()}else pv=pv?.id===id?null:{s,id}}
 else{const t=item(s,id),v=t[0],own=!t[2]||h.own[s+':'+v]||s==='fl'&&v<h.fl;if(!own)pv=pv&&pv.s===s&&pv.id===v?null:{s,id:v};else{pv=null;if(s==='yd')h.yd[v]=h.yd[v]?0:1;else h[s]=v;if(s==='fl')for(const x of item0('fl'))if(x[0]<=Math.max(v,h.mx||1))h.own['fl:'+x[0]]=1}}
 K.save();sync();re()}
const item0=k=>HOUSE.find(x=>x[0]===k)[2];
function buy(){if(!pv||!rich())return;const p=cost(),z=Z(),h=hm();if(money()<p)return;const{s,id}=pv;z.money-=p;if(s in DEF||s==='yd'){h.own[s+':'+id]=1;if(s==='yd')h.yd[id]=1;else{if(s==='fl')for(const x of item0('fl'))if(x[0]<=id)h.own['fl:'+x[0]]=1;h[s]=id}}else{z.own[id]=1;z.eq[s]=id;K.dress()}
 pv=null;sfx('throw');X.cheer(1);hey=X.time()+2;K.save();sync();re()}
function click(d,has){if(has('hzgo')){tab='';pv=null;K.tab=d.hzgo==='sch'&&(Z().G||!Z().wk)?'mate':'play';K.go(K.home0())}
 else if(has('hzh')){tab='';pv=null;K.go('house')}else if(has('hzt')){tab=d.hzt;pv=null;panT=0;sync();K.render(1)}else if(has('hzc')){cat=d.hzc;pv=null;sync();K.render(1)}
 else if(has('hzi')){const i=d.hzi.indexOf(':');choose(d.hzi.slice(0,i),d.hzi.slice(i+1))}else if(has('hzbuy'))buy();else return;return 1}
/* 拖曳看左右，點一下會揮手 */
let drag=null;const el=document.getElementById('car');
el.addEventListener('pointerdown',e=>{if(K.view!=='house'||e.target!==el)return;drag={x:e.clientX,m:0,p:panT};el.setPointerCapture(e.pointerId)});
el.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.abs(d));if(tab!=='me'&&cur)panT=cl(drag.p-d/cur.s,-5,6+more*3)});
for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>{if(drag&&drag.m<6)hey=X.time()+2;drag=null});
return{draw,html,click,open(){tab='';pv=null},hm,now}};
