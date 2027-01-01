/* 生涯的球員卡和退休相簿。由 pro.js 建立，資料都從存檔的 pp（每季成績）、tot、tro、sg 算出來，只多存 pp[].c 和 ct。
   文字都在最上面的表：好笑的一句話 FUN、球迷留言 FAN。挑哪一句是照生涯代號算的，每次打開都一樣。
   不顯示能力。留言只寫真的發生過的事，條件不成立就不會出現。 */
window.makeAlbum=function({K,X}){
const{INK}=K,{SX}=X,Z=()=>K.Z,g3=(o,k)=>o?.[k]||0;
/* ==================== 可以調整的數值 ==================== */
const CFG={brawl:5,good:45}; // 一季打贏幾場架算「清空板凳」卡、表現多好卡片會閃
/* f 是一季或一段日子的數字：h hr rbi k bb sb d3 bw bl um（揍裁判）uo（改判）fn（罰款，萬元）ej o pk pr w l sv g ab avg era，還有 eat tea bad sm。
   {n} 換成第三欄的數字，{t} 球隊，{me} 名字 */
const FUN=[
 [f=>f.um>1,'今年揍了 {n} 個主審，裁判休息室貼了你的照片。',f=>f.um],
 [f=>f.um===1,'今年揍了 1 個主審。你說只有一個，語氣很驕傲。'],
 [f=>f.uo>0,'把裁判揍到改判 {n} 次，他說是自己想通的。',f=>f.uo],
 [f=>f.bw>=5,'打贏 {n} 場架，球隊幫你在板凳旁邊留了助跑的空間。',f=>f.bw],
 [f=>f.bw>0&&f.bw<5,'打贏 {n} 場架，手套比球棒還先壞掉。',f=>f.bw],
 [f=>f.bl>f.bw,'打輸 {n} 場架，防護員已經記得你喜歡哪種冰袋。',f=>f.bl],
 [f=>f.fn>=100,'罰單加起來 {n} 萬元，郵差知道你的全名。',f=>f.fn],
 [f=>f.fn>0&&f.fn<100,'被罰了 {n} 萬元，你跟會計說這是交朋友的費用。',f=>f.fn],
 [f=>f.ej>1,'被趕出場 {n} 次，更衣室的電視遙控器都是你在拿。',f=>f.ej],
 [f=>f.eat>0,'在板凳上吃了 {n} 個便當，球團說明年要編預算。',f=>f.eat],
 [f=>f.tea>1,'請隊友喝了 {n} 次飲料，手搖飲店幫你立了牌子。',f=>f.tea],
 [f=>f.bad>1,'沒有理由就揍了隊友 {n} 次，你旁邊的櫃子沒有人要。',f=>f.bad],
 [f=>f.hr>=8,'打了 {n} 支全壘打，停車場多了 {n} 個凹洞。',f=>f.hr],
 [f=>f.hr>0&&f.hr<3,'打了 {n} 支全壘打，每一支你都講了一整年。',f=>f.hr],
 [f=>f.k>=20,'被三振 {n} 次，全場觀眾都謝謝你送來的風。',f=>f.k],
 [f=>f.sb>=6,'盜壘 {n} 次，壘包已經開始上鎖。',f=>f.sb],
 [f=>f.d3>1,'打了 {n} 支三壘安打，跑到三壘的時候說不出話。',f=>f.d3],
 [f=>f.pk>=20,'投出 {n} 次三振，捕手的手腫到戴不下手套。',f=>f.pk],
 [f=>f.o>=30&&f.pr>f.o/3*1.5,'失了 {n} 分，記分板的燈泡換了兩次。',f=>f.pr],
 [f=>f.sm>=5,'嗆贏 {n} 次，對手開始戴耳塞上場。',f=>f.sm],
 [f=>f.ab>=20&&f.avg<.18,'打擊率不方便說，不過你揮棒的樣子很好看。'],
 [f=>f.ab>=20&&f.avg>=.4,'一半的時間都在壘包上，回休息室反而會迷路。'],
 [()=>1,'今年沒有出什麼大事，連記者都覺得可惜。'],
 [()=>1,'整季都有準時到球場，這件事你希望有人寫下來。']];
const FAN=[
 [f=>f.um>0,'主審的媽媽','我兒子回家都說沒事，可是他睡覺還戴著面罩。'],
 [f=>f.um>0,'裁判學校學員','老師把{me}的影片放給全班看，隔天少了一半的人。'],
 [f=>f.um>2,'護具行老闆','謝謝{me}，我把隔壁店面也租下來了。'],
 [f=>f.bw>2,'三壘側的阿伯','我買票是來看打架的，沒想到中間還會打棒球。'],
 [f=>f.bw>0,'國小三年級的小明','我的志願是當{me}。老師叫我重寫。'],
 [f=>f.bw>5,'對面球隊的家長','教練，可不可以不要跟他們排同一天？'],
 [f=>f.bl>1,'跌打損傷師傅','他又來了。他說是跌倒，全身都跌倒。'],
 [f=>f.fn>0,'聯盟會計','尾牙的錢都是{me}出的，大家敬他一杯。'],
 [f=>f.ej>0,'球場警衛','我們已經很熟了，他出來的時候會幫我帶一瓶水。'],
 [f=>f.eat>0,'便當店老闆娘','他說好吃。我說你要不要上場，他說再一個。'],
 [f=>f.hr>5,'外野第三排','我帶手套來三年了，今年終於接到。接到的是別人的熱狗。'],
 [f=>f.hr>9,'住在球場後面的人','請問玻璃可以報帳嗎？'],
 [f=>f.hr>0,'開車來的球迷','那支全壘打真的很漂亮，擋風玻璃也真的很貴。'],
 [f=>f.hr===0&&f.ab>=20,'外野清潔隊','{me}上場的時候，我們都安心掃地。'],
 [f=>f.k>=15,'坐在第一排的阿嬤','不用開冷氣，等他揮棒就好。'],
 [f=>f.k>=25,'隔壁隊投手','生涯三振紀錄有一半是{me}幫我的，過年會寄禮盒。'],
 [f=>f.h>=30,'補習班老師','我叫學生學{me}，一直打，總會打到。'],
 [f=>f.ab>=20&&f.avg>=.35,'賣球員卡的','這張我不賣。好啦，你出多少？'],
 [f=>f.ab>=20&&f.avg<.2,'親表弟','我跟同學說不認識他。'],
 [f=>f.sb>4,'壘包','我每天都被他踩。'],
 [f=>f.pk>=15,'捕手的媽媽','拜託丟慢一點，他回家拿不起筷子。'],
 [f=>f.o>=30&&f.era>=4,'記分板操作員','他投球那天，我都要先熱身。'],
 [f=>f.sv>1,'喜歡提早離場的人','我每次都在停車場聽到大家歡呼，明年我要看完。'],
 [f=>f.sm>=5,'巷口的廣播電台','我們缺一個主持人，不用試音了。'],
 [f=>f.bad>1,'某位隊友','我不能說我是誰，他也在看留言。'],
 [f=>f.r===3,'請假來看的上班族','總冠軍！我明天也不去上班了。老闆也在這裡。'],
 [f=>f.r===3,'遊行的司機','叫他不要站在車頂上，他說風景比較好。'],
 [f=>f.r===2,'撕了票根的人','亞軍也很好。我沒有哭，是洋蔥圈。'],
 [f=>f.mvp,'自稱早就看好的人','我三年前就說他會紅，不信你問我自己。'],
 [f=>f.y===1,'宿舍阿姨','新來的那個很有禮貌，就是衣服都不收。'],
 [f=>f.rk>=5&&f.r===0,'十年老球迷','今年又是重建的一年。去年也是。'],
 [f=>f.age>=36,'年輕時就在看的阿姨','他還在打喔？我女兒都嫁人了。'],
 [f=>f.age>=40,'國術館','歡迎{me}常來，第十次免費。'],
 [()=>1,'只看轉播的人','我每場都有看，只是常常看到睡著。'],
 [()=>1,'買錯票的觀眾','我以為是演唱會，後來也覺得還可以。'],
 [()=>1,'吉祥物裡面的人','只有{me}會記得問我熱不熱。很熱。']];
// 退休時的留言：從頭看到尾的人說的
const BYE=[
 [f=>f.um>4,'退休的主審','我提早退休就是因為他。結果他也退休了，我們現在一起釣魚。'],
 [f=>f.bw>9,'拳擊館老闆','大家都說他打錯行，我說沒有，他兩行都有打。'],
 [f=>f.hr>40,'球場附近的玻璃行','生意要變差了，心情很複雜。'],
 [f=>f.k>150,'電風扇公司','我們想請他代言，這是真心的。'],
 [f=>f.n>=15,'從小看到大的球迷','我第一次看他是爸爸帶我來，今天是我帶小孩來。小孩問他是誰，我講了兩個小時。'],
 [f=>f.n<8,'剛買球衣的人','我上禮拜才買他的球衣，不能退。'],
 [f=>f.champ>0,'有去遊行的人','他站在車頂的照片，我現在還放在皮夾裡。'],
 [f=>!f.champ,'一直等冠軍的人','沒有拿到冠軍沒關係，明年再……喔，沒有明年了。'],
 [f=>f.ej>5,'球場警衛','以後沒有人陪我聽比賽了，我會想他。'],
 [f=>f.eat>3,'便當店老闆娘','我還是會多做一個，放在老位子。'],
 [()=>1,'坐在最後一排的人','離太遠了，我其實一直看不清楚是哪一個，但我都有鼓掌。'],
 [()=>1,'國小三年級的小明','我現在國中了。老師，我的志願還是一樣。']];
const KIND={champ:['總冠軍','#d9a420','#fff0a8'],mvp:['年度 MVP','#7a3fb0','#e7c8ff'],brawl:['清空板凳','#c22f3a','#ffd0b8'],rook:['新人年','#1f9a6d','#c9ffe2'],norm:['','',''],ret:['退休紀念','#17324a','#ffe9a8']};

/* ==================== 資料 ==================== */
const KS=['bad','tea','eat','sm'];
function begin(){const z=Z();z.ct=Object.fromEntries(KS.map(k=>[k,g3(z.tot,k)]))}
const snap=()=>{const z=Z();return{pos:z.me.pos,no:z.me.no,...(z.ct?Object.fromEntries(KS.map(k=>[k,Math.max(0,g3(z.tot,k)-z.ct[k])])):{})}};
const mvpY=x=>(x.got||[]).includes('年度 MVP');
const kindOf=x=>x.r===3?'champ':mvpY(x)?'mvp':g3(x.L,'bw')>=CFG.brawl?'brawl':x.y===1?'rook':'norm';
function facts(L,x={}){const o={};for(const k of['h','hr','rbi','k','bb','sb','d3','bw','bl','uo','fn','ej','o','pk','pr','w','l','sv','g','ab'])o[k]=g3(L,k);o.um=g3(L,'uo')+g3(L,'ux');o.avg=o.ab?o.h/o.ab:0;o.era=o.o?SX.F.era(L,5):0;for(const k of KS)o[k]=g3(x.c,k);return Object.assign(o,{r:x.r,rk:x.rk,y:x.y,age:x.age,mvp:mvpY(x)})}
const fill=(s,n)=>s.replaceAll('{n}',n).replaceAll('{me}',Z().me.n);
// 照條件挑 n 句：有事發生的先講，沒事才用最後面那幾句。用過的 not 不再用
function choose(A,f,n,seed,not){const ok=A.map((a,i)=>[a,i]).filter(([a,i])=>a[0](f)&&!not?.has(i)),any=([a])=>/^\(\)/.test(a[0].toString()),R=q=>q.map(e=>[K.hash(Z().id+seed+e[1]),e]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]),L=[...R(ok.filter(e=>!any(e))),...R(ok.filter(any))].slice(0,n);L.forEach(e=>not?.add(e[1]));return L.map(e=>e[0])}
const funny=x=>{const f=facts(x.L,x);return choose(FUN,f,2,'fun'+x.y).map(a=>fill(a[1],a[2]?a[2](f):''))};
// 相鄰幾季盡量不重複：從第一季一路挑過來
function fansOf(x){const used=[];for(const p of Z().pp){const not=new Set(used.slice(-3).flat()),mine=choose(FAN,facts(p.L,p),2,'fan'+p.y,not);if(p.y===x.y)return mine.map(say);used.push(mine.map(a=>FAN.indexOf(a)))}return[]}
const say=a=>[a[1],fill(a[2],'')];
const total=()=>{const z=Z(),f=facts(z.car.me||{});for(const k of KS)f[k]=g3(z.tot,k);return Object.assign(f,{n:z.pp.length,champ:z.pp.filter(x=>x.r===3).length})};
const bye=n=>choose(BYE,total(),n,'bye').map(say);
const fanBox=(L,t='球迷留言')=>L.length?`<h3>${t}</h3><div class="nw fan">${L.map(([n,s])=>`<span><b>${n}</b>${s}</span>`).join('')}</div>`:'';

/* ==================== 畫卡片 600 x 840 ==================== */
const IM={},img=u=>IM[u]||=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
const mk=(w=600,h=840)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},FN='Huninn,"PingFang TC","Microsoft JhengHei",sans-serif';
function text(g,s,x,y,q,o={}){g.font=`${q}px ${FN}`;if(o.max)while(q>12&&g.measureText(s).width>o.max)g.font=`${--q}px ${FN}`;g.textAlign=o.al||'left';if(o.st!==0){g.lineJoin='round';g.lineWidth=q/4.5;g.strokeStyle=o.sc||INK;g.strokeText(s,x,y)}g.fillStyle=o.c||'#fff';g.fillText(s,x,y)}
function wrap(g,s,x,y,w,q,lh,c=INK,max=3){g.font=`${q}px ${FN}`;g.textAlign='left';g.fillStyle=c;const L=[''];for(const ch of s){const l=L.at(-1);if(g.measureText(l+ch).width>w&&!/[，。、！？」）]/.test(ch))L.push(ch);else L[L.length-1]=l+ch}L.slice(0,max).forEach((l,i)=>g.fillText(l,x,y+i*lh));return y+Math.min(max,L.length)*lh}
const rr=(g,x,y,w,h,r,f,s,lw=6)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke()}};
const old=a=>({...(a>=36?{old:a>=41?2:1}:{}),...(a>=42?{hc:4}:{})});
function head(o,w=600){const c=mk(w,w*1.1);K.face(c,Z().me.face,o);return c}
const clubKit=(k,no)=>({cap:k.c,l:k.l,j:'#fff',jc:k.c,no});
const mood=x=>x.r===3||mvpY(x)||x.pf>=CFG.good?'happy':g3(x.L,'bw')>=CFG.brawl?'angry':x.pf<18?'sorry':'smirk';
async function front(x){const z=Z(),R=x==='ret',k=K.club(R?z.club:x.f),kd=R?'ret':kindOf(x),[nm,c1,c2]=KIND[kd],c=mk(),g=c.getContext('2d'),fr=c1||k.c,age=R?z.age:x.age,no=R?z.me.no:x.c?.no??z.me.no,pos=R?z.me.pos:x.c?.pos||z.me.pos,shine=R||kd!=='norm'||x.pf>=CFG.good;
  rr(g,4,4,592,832,34,fr,INK,8);if(shine){g.save();g.beginPath();g.roundRect(8,8,584,824,30);g.clip();g.globalAlpha=.28;g.fillStyle='#fff';for(let i=-3;i<9;i++){g.beginPath();g.moveTo(i*110,840);g.lineTo(i*110+300,0);g.lineTo(i*110+345,0);g.lineTo(i*110+45,840);g.fill()}g.restore()}
  g.save();g.beginPath();g.roundRect(34,34,532,622,20);g.clip();g.fillStyle=c2||'#bfe6fb';g.fillRect(34,34,532,622);g.fillStyle=k.c;g.globalAlpha=kd==='norm'?.22:.3;
  if(kd==='brawl'){for(let i=0;i<16;i++){const a=i/16*Math.PI*2;g.beginPath();g.moveTo(300,360);g.lineTo(300+Math.cos(a)*640,360+Math.sin(a)*640);g.lineTo(300+Math.cos(a+.1)*640,360+Math.sin(a+.1)*640);g.fill()}}
  else if(kd==='norm'||kd==='rook')for(let i=-2;i<9;i++){g.beginPath();g.moveTo(i*90,660);g.lineTo(i*90+150,30);g.lineTo(i*90+195,30);g.lineTo(i*90+45,660);g.fill()}
  else for(let i=0;i<14;i++){const a=i/14*Math.PI*2;g.beginPath();g.moveTo(300,330);g.arc(300,330,700,a,a+.22);g.fill()}
  g.globalAlpha=1;text(g,String(no),548,250,190,{al:'right',c:'#ffffff66',st:0});
  const o={...clubKit(k,no),mood:R?'happy':mood(x),fx:{...old(age),...(g3(x.L,'bl')>g3(x.L,'bw')?{eye:1}:{}),...(kd==='brawl'?{bump:1}:{})}};g.drawImage(head(o),40,96,520,572);
  if(kd==='brawl'){g.font='74px sans-serif';g.textAlign='center';g.fillStyle='#000';for(const[e,a,b]of[['🥊',96,560],['💥',500,520],['🧤',92,330]])g.fillText(e,a,b)}
  if(kd==='champ'){g.font='120px sans-serif';g.textAlign='center';g.fillStyle='#000';g.fillText('🏆',486,620)}if(kd==='champ'||R||kd==='mvp')for(let i=0;i<44;i++){const h=n=>K.hash(z.id+'cf'+i+n);g.save();g.translate(34+h('x')*532,34+h('y')*600);g.rotate(h('r')*6);g.fillStyle=['#ffd23e','#ff5a45','#7fe0a0','#fff','#58b9ec'][i%5];g.fillRect(-8,-5,16,10);g.restore()}
  g.restore();rr(g,34,34,532,622,20,0,INK,8);
  const im=await img(k.im2||k.im||'');if(im){const s=Math.min(150/im.width,120/im.height);g.drawImage(im,50,50,im.width*s,im.height*s)}else text(g,k.s,54,100,42,{c:k.c,sc:'#fff'});
  if(nm){g.font=`34px ${FN}`;const w=g.measureText(nm).width+44;rr(g,560-w,52,w,56,28,c1,INK,6);text(g,nm,560-w/2,92,34,{al:'center'})}
  rr(g,34,672,532,134,20,'#fffdf2',INK,8);text(g,z.me.n,58,738,56,{c:INK,st:0,max:250});text(g,`${no} 號　${K.PN[pos]}`,58,784,28,{c:INK,st:0,w:700,max:300});text(g,R?`打了 ${z.pp.length} 季`:`第 ${x.y} 季`,544,732,38,{al:'right',c:INK,st:0});text(g,R?`${z.hof?.age||age} 歲退休`:`${age} 歲`,544,784,30,{al:'right',c:INK,st:0,w:700});return c}
function grid(g,L,y,n=4){L.forEach(([t,v],i)=>{const x=36+i%n*(528/n),Y=y+(i/n|0)*92;rr(g,x+3,Y,528/n-6,84,12,'#eef4f7');text(g,String(v),x+264/n,Y+45,34,{al:'center',c:INK,st:0,max:528/n-16});text(g,t,x+264/n,Y+73,20,{al:'center',c:INK,st:0,w:500})});return y+Math.ceil(L.length/n)*92}
async function back(x){const z=Z(),R=x==='ret',L=R?z.car.me||{}:x.L,k=K.club(R?z.club:x.f),kd=R?'ret':kindOf(x),c1=KIND[kd][1]||k.c,c=mk(),g=c.getContext('2d');rr(g,4,4,592,832,34,c1,INK,8);rr(g,20,20,560,800,22,'#fffdf2',INK,6);
  rr(g,20,20,560,84,[22,22,0,0],k.c,INK,6);text(g,R?z.me.n+'　生涯總計':`${k.n}　第 ${x.y} 季`,40,76,36,{max:520});
  let y=grid(g,[['出賽',g3(L,'g')],['打擊率',SX.r3(SX.F.avg(L))],['安打',g3(L,'h')],['全壘打',g3(L,'hr')],['打點',g3(L,'rbi')],['盜壘',g3(L,'sb')],['被三振',g3(L,'k')],['打架贏',g3(L,'bw')],...(g3(L,'o')?[['勝敗',g3(L,'w')+'－'+g3(L,'l')],['防禦率',SX.r2(SX.F.era(L,5))],['投球局數',SX.ip(L.o)],['三振',g3(L,'pk')]]:[])],118);
  const got=R?[...new Set(z.tro.filter(t=>t.p).map(t=>t.n))]:[['分區第 '+x.rk+' 名','四強','亞軍','總冠軍'][x.r],...(x.got||[])];y+=30;if(got.length)y=wrap(g,got.slice(0,6).join('、')+(got.length>6?'等 '+got.length+' 種獎':''),40,y,520,27,36,'#b0483c',2);
  const f=total(),fun=R?choose(FUN,f,2,'funR').map(a=>fill(a[1].replaceAll('今年','這輩子').replace('整季','每一季'),a[2]?a[2](f):'')):funny(x),room=y<450?2:1;y+=6;for(const s of fun.slice(0,room))y=wrap(g,'・'+s,40,y,496,27,37,INK,3)+4;
  const F=R?bye(2):fansOf(x);let Y=Math.max(y+4,g3(L,'o')?590:560);text(g,'球迷留言',40,Y+4,24,{c:'#57758a',st:0});Y+=18;for(const[n,s]of F){if(Y>716)break;const n0=`${n}：「${s}」`;g.font=`24px ${FN}`;const ln=Math.ceil(g.measureText(n0).width/480+.12),h=ln*32+18;if(Y+h>812)break;rr(g,36,Y,528,h,14,'#dff1fb');wrap(g,n0,52,Y+34,496,24,32,INK,4);Y+=h+8}return c}
async function both(x){const[a,b]=await Promise.all([front(x),back(x)]),c=mk(1260,900),g=c.getContext('2d');g.fillStyle='#2f8fd0';g.fillRect(0,0,1260,900);g.drawImage(a,20,20);g.drawImage(b,640,20);text(g,'野球大追擊　球星大追擊',630,890,20,{al:'center',st:0});return c}

/* ==================== 看大張：翻面、換張、存成圖片 ==================== */
const ov=document.createElement('div');ov.id='alb';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-label','球員卡');document.body.append(ov);
let cur=null,flip=0,url='',file=null,tick=0,last=null;const list=()=>{const z=Z();return[...z.pp.map(x=>x.y),...(z.stage==='ret'?['ret']:[])]},get=i=>i==='ret'?'ret':Z().pp.find(x=>x.y===+i);
async function open(i){const x=get(i);if(!x)return;if(ov.hidden)last=document.activeElement;cur=i==='ret'?i:+i;flip=0;const t=++tick,[a,b]=await Promise.all([front(x),back(x)]);if(t!==tick)return;const L=list(),j=L.indexOf(cur);ov.innerHTML=`<div class="acd"><button class="flp" data-a="flip" aria-label="翻面"><span class="f0"></span><span class="f1"></span></button></div><div class="abt"><button data-a="prev" aria-label="上一張" ${j?'':'disabled'}>◀</button><button data-a="flip">翻面</button><button data-a="save" class="y">存成圖片</button><button data-a="next" aria-label="下一張" ${j<L.length-1?'':'disabled'}>▶</button><button data-a="close" class="w">關閉</button></div>`;ov.querySelector('.f0').append(a);ov.querySelector('.f1').append(b);ov.hidden=false;ov.querySelector('.flp').focus({preventScroll:true})}
function close(){tick++;ov.hidden=true;ov.innerHTML='';if(url)URL.revokeObjectURL(url);url='';file=null;last?.isConnected&&last.focus({preventScroll:true})}
async function save(){const t=++tick,c=await both(get(cur)),b=await new Promise(r=>c.toBlob(r,'image/png'));if(!b||t!==tick)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);const n=`${Z().me.n}-${cur==='ret'?'退休':'第'+cur+'季'}.png`;file=new File([b],n,{type:'image/png'});let sh=false;try{sh=!!navigator.canShare?.({files:[file]})&&matchMedia('(pointer:coarse)').matches}catch{}
  ov.innerHTML=`<img class="sav" alt="球員卡正反面"><p>手機長按圖片就能存。電腦在圖片上按右鍵，選另存圖片。</p><div class="abt">${sh?'<button data-a="share" class="y">分享</button>':'<button data-a="down" class="y">下載</button>'}<button data-a="again">回到卡片</button><button data-a="close" class="w">關閉</button></div>`;ov.querySelector('img').src=url;ov.querySelector('button').focus({preventScroll:true})}
function act(a){const L=list(),j=L.indexOf(cur);if(a==='flip'){flip^=1;ov.querySelector('.acd')?.classList.toggle('on',!!flip)}else if(a==='prev'||a==='next'){const n=L[j+(a==='next'?1:-1)];if(n!==undefined)open(n)}else if(a==='save')save();else if(a==='close')close();else if(a==='again')open(cur);else if(a==='share')navigator.share({files:[file]}).catch(()=>{});else if(a==='down'){const d=document.createElement('a');d.href=url;d.download=file.name;d.click()}}
ov.addEventListener('click',e=>{const b=e.target.closest('button');if(b){if(!b.disabled)act(b.dataset.a)}else if(e.target===ov)close()});
ov.addEventListener('contextmenu',e=>{if(e.target.matches('.sav'))e.stopPropagation()});
addEventListener('keydown',e=>{if(ov.hidden)return;const a={Escape:'close',ArrowLeft:'prev',ArrowRight:'next'}[e.code];if(!a)return;e.stopImmediatePropagation();e.preventDefault();if(!e.repeat&&(a==='close'||ov.querySelector('.acd')))act(a)},true);

/* ==================== 生涯畫面裡的卡 ==================== */
const thumb=(i,s='')=>`<button class="cdt" data-cdv="${i}" style="${s}" aria-label="${i==='ret'?'退休紀念卡':'第 '+i+' 季球員卡'}"><canvas data-cd="${i}" width="300" height="420"></canvas></button>`;
const shelf=()=>Z().pp.length?`<h3>球員卡 ${Z().pp.length} 張</h3><div class="cdg">${Z().pp.slice().reverse().map(x=>thumb(x.y)).join('')}</div>`:'';
const fresh=()=>{const x=Z().pp.at(-1);return x?`<div class="box cdn"><h3>今年的球員卡印好了</h3>${thumb(x.y)}<p style="text-align:center">點一下可以翻面，也可以存成圖片。</p></div>`:''};
async function paint(el){for(const c of el.querySelectorAll('canvas[data-cd]')){const x=get(c.dataset.cd);if(x)front(x).then(a=>c.getContext('2d').drawImage(a,0,0,300,420))}for(const c of el.querySelectorAll('canvas[data-pg]'))snapP(c)}

/* ==================== 退休相簿：一頁一個階段 ==================== */
let pg=0,dir=0;
const ST=[['新人的日子',19,25],['每天都在打球',26,33],['還不想走',34,99]];
const part=([,a,b])=>Z().pp.filter(x=>x.age>=a&&x.age<=b);
const sum=P=>{const o={};for(const x of P)SX.add(o,'me',x.L);return o.me||{}};
const lines=(a,b)=>K.ST.lines().filter(x=>x[0]>=a&&x[0]<=b),story=L=>L.length?`<div class="sgl">${L.map(([a,x])=>`<span><b>${a} 歲</b><i>${x}</i></span>`).join('')}</div>`:'';
// 這一章在同一隊連續待最久的那一段，相片的球衣、隊名和年齡都用它
const stay=P=>{let b=[],c=[];for(const x of P){c=c.at(-1)?.f===x.f?[...c,x]:[x];if(c.length>=b.length)b=c}return b};
// 相片：高中的操場或職棒的球場，球衣和樣子照那時候
function snapP(c){const z=Z(),g=c.getContext('2d'),v=c.dataset.pg,H=v==='hs',P=H?null:stay(part(ST[+v])),x=P?.at(-1),k=H?null:K.club(x.f),s=H?K.SC[z.sc]:null,col=H?s.c:k.c,no=x?.c?.no??z.me.no;g.fillStyle='#9fdcf7';g.fillRect(0,0,800,520);g.fillStyle='#fff';for(const[a,b,r]of[[120,90,34],[165,80,44],[215,94,32],[640,120,30],[680,108,42],[724,122,28]]){g.beginPath();g.arc(a,b,r,0,7);g.fill()}
  if(H){g.fillStyle='#e8d3b0';g.fillRect(430,150,340,190);g.fillStyle='#7fa8bd';for(let i=0;i<5;i++)for(let j=0;j<2;j++)g.fillRect(452+i*64,176+j*70,40,40);g.fillStyle='#c9502f';g.fillRect(420,134,360,20)}else{g.fillStyle=col;g.fillRect(0,210,800,110);g.fillStyle='#ffffff44';for(let i=0;i<60;i++){g.beginPath();g.arc(14+i%30*27,236+(i/30|0)*38,9,0,7);g.fill()}}
  g.fillStyle='#5cb85c';g.fillRect(0,320,800,200);g.fillStyle='#d39a5f';g.beginPath();g.ellipse(560,470,260,70,0,0,7);g.fill();
  const o=H?{cap:s.c,l:s.l,j:'#fff',jc:s.c,no:z.me.no,mood:'normal'}:{...clubKit(k,no),mood:mood(x),fx:old(x.age)};g.drawImage(head(o),30,66,430,473);text(g,H?s.n:k.n,770,440,42,{al:'right',max:380});text(g,H?'十八歲的夏天':`${P[0].age===x.age?x.age:P[0].age+' 到 '+x.age} 歲`,770,490,32,{al:'right',c:'#ffd23e'})}
const photo=v=>`<div class="pol"><canvas data-pg="${v}" width="800" height="520" role="img" aria-label="老照片"></canvas></div>`;
// 相簿每一頁：[標題, 內容]。o 是 pro.js 給的現成內容
function pages(o){const z=Z(),L=[['生涯相簿',()=>o.cover+fanBox(bye(1))]];L.push(['高中三年',()=>photo('hs')+story(lines(0,18))+(z.hs?o.stat(z.hs,5):'')]);
  const used=new Set;ST.forEach((s,i)=>{const P=part(s);if(!P.length)return;const S=sum(P),f=Object.assign(facts(S),{y:0,r:Math.max(...P.map(x=>x.r)),age:P.at(-1).age,mvp:P.some(mvpY)});for(const k of KS)f[k]=P.reduce((a,x)=>a+g3(x.c,k),0);const F=choose(FAN,f,2,'st'+i,used).map(say);L.push([s[0],()=>photo(i)+story(lines(s[1],s[2]).filter(x=>!/歲退休，|名人堂/.test(x[1])))+o.stat(S)+fanBox(F)])});
  L.push(['說再見',()=>o.bye+fanBox(bye(3),'球迷寫給你的')]);L.push(['所有的球員卡',()=>{const A=list(),n=A.length;return`<div class="fanw ${n>12?'dn':''}">${A.map(i=>thumb(i)).join('')}</div><p style="text-align:center">從 ${z.pp[0]?.age||19} 歲到退休，總共 ${n} 張。點一張可以翻面，也可以存成圖片。</p>`}]);L.push(['成績和名人堂',()=>o.rec]);return L}
function album(o){const P=pages(o);pg=Math.min(pg,P.length-1);const c=dir>0?'pgn':dir<0?'pgp':'';dir=0;return`<h2>${P[pg][0]}</h2><div class="box alp ${c}">${P[pg][1]()}</div><div class="pgb"><button data-apg="-1" ${pg?'':'disabled'} aria-label="上一頁">◀ 上一頁</button><span>${pg+1} / ${P.length}</span><button data-apg="1" ${pg<P.length-1?'':'disabled'} aria-label="下一頁">下一頁 ▶</button></div>${pg===P.length-1?o.end:''}<button class="link" data-exit>回首頁</button>`}
function click(d,has){if(has('cdv')){open(d.cdv);return 1}if(has('apg')){dir=+d.apg;pg=Math.max(0,pg+dir);K.render(1);return 1}}

const css=document.createElement('style');css.textContent=`#alb{position:fixed;inset:0;z-index:60;background:#0d2233e6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}#alb[hidden]{display:none}#alb .acd{perspective:1400px;height:min(calc(100dvh - 160px),calc((100vw - 28px)*1.4),760px);aspect-ratio:5/7}#alb .flp{all:unset;cursor:pointer;display:block;position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .5s;touch-action:manipulation}#alb .on .flp{transform:rotateY(180deg)}#alb .flp:focus-visible{outline:4px solid #ffd23e;outline-offset:4px;border-radius:18px}#alb .flp span{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}#alb .f1{transform:rotateY(180deg)}#alb canvas{position:static;width:100%;height:100%;display:block}
#alb .abt{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#alb .abt button{min-height:48px;min-width:48px;padding:0 14px;border:3px solid var(--ink);border-radius:14px;background:#fff;color:var(--ink);font-weight:900;font-size:16px;font-family:inherit}#alb .abt button:disabled{opacity:.35}#alb .abt .y{background:var(--sun)}#alb p{color:#fff;margin:0;font-weight:700;text-align:center;font-size:16px}#alb .sav{max-width:100%;max-height:calc(100dvh - 170px);object-fit:contain;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto}
#car .cdt{all:unset;cursor:pointer;display:block;touch-action:manipulation}#car .cdt:focus-visible{outline:4px solid var(--sun);border-radius:10px}#car .cdt canvas{width:100%;height:auto;display:block;filter:drop-shadow(0 3px 3px #0005)}#car .cdg{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px}#car .cdn{justify-items:center}#car .cdn .cdt{width:min(52vw,210px)}
#car .hd{justify-self:center}#car .fan span b{display:block;font-size:13px;font-weight:900;opacity:.75}#car .pol{background:#fff;padding:10px 10px 26px;border:3px solid var(--ink);transform:rotate(-1.2deg);justify-self:center;width:min(100%,430px);box-sizing:border-box;box-shadow:0 5px 0 #17324a22}#car .pol canvas{width:100%;height:auto;display:block}
#car .fanw{display:flex;flex-wrap:wrap;justify-content:center;padding:14px 0 6px}#car .fanw .cdt{width:104px;margin:-8px -10px;animation:fanin .5s backwards;transition:transform .15s}#car .fanw.dn .cdt{width:88px;margin:-14px -10px}#car .fanw .cdt:nth-child(3n+1){transform:rotate(-7deg)}#car .fanw .cdt:nth-child(3n+2){transform:rotate(3deg)}#car .fanw .cdt:nth-child(3n){transform:rotate(8deg)}@keyframes fanin{from{transform:translateY(120px) rotate(0);opacity:0}}
#car .pgb{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;width:min(560px,100%);font-weight:900}#car .pgb button{min-height:52px;border:3px solid var(--ink);border-radius:15px;background:var(--sun);color:var(--ink);font-weight:900;font-size:17px}#car .pgb button:disabled{opacity:.35}#car .pgn{animation:pgn .35s}#car .pgp{animation:pgp .35s}#car .alp{transform-origin:left center}@keyframes pgn{from{transform:perspective(1200px) rotateY(50deg);opacity:0}}@keyframes pgp{from{transform:perspective(1200px) rotateY(-50deg);opacity:0}}
@media(orientation:landscape) and (max-height:560px){#alb{flex-direction:row}#alb .acd{height:calc(100dvh - 24px)}#alb .abt{flex-direction:column}#alb .sav{max-height:calc(100dvh - 24px);max-width:62vw}#alb p{max-width:20vw}#car .pgb{width:min(760px,100%)}}@media(prefers-reduced-motion:reduce){#car .pgn,#car .pgp,#car .fanw .cdt{animation:none}#alb .flp{transition:none}}`;document.head.append(css);
return{CFG,FUN,FAN,BYE,begin,snap,kindOf,facts,funny,fansOf,front,back,both,open,close,fresh,shelf,paint,album,click,start(){pg=0},get page(){return pg}};
};
