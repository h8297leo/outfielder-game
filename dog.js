/* 家門口院子裡的狗：自己散步、聞地上、坐下搖尾巴、趴著睡覺，也會跑到主人旁邊。由 home3d.js 建立。
   座標跟 home3d.js 一樣，單位公尺，x 往右、z 往玩家，狗頭朝 +z */
window.makeDog=function({K,X,S,bk,gf,yd}){
const{T,bake,at,sph,cl}=X,{INK}=K;
/* ==================== 可以調整的數值 ==================== */
const SIZE=1.15,WALK=1.1,RUN=7.5,// 一秒幾公尺。超過 RUNAT 公尺的路用跑的
 RUNAT=3.5,YARD=[-2.6,3.6,1.75,6.2],// 散步的範圍：x 最小、最大，z 最小、最大
 NAP=[-2.75,3.3],HOME=[-1.5,3.1],// 白天睡覺的地方、一出現站的地方
 DOOR=[-3.1,3.3],DEN=[-3.1,2.5],// 狗屋門口、睡在狗屋裡的位置（頭露在外面）
 NIGHT=h=>h>=21||h<6,// 晚上照手機或電腦的時間，晚上都在狗屋裡睡，叫牠才會出來
 ODDS=[['com',.38],['walk',.34],['sit',.16],['nap',.12]],// 接下來要做什麼
 RIDE=.16,LAPS=[5,8],BIKE=3.2,SEAT=1.43,GET=[1.5,7.3],// 去騎獎品腳踏車的機會、騎幾個轉彎、一秒幾公尺、坐墊多高、牽車的地方
 CHASE=.3,CHS=[6,10],// 有牛的時候去追牛的機會、追幾秒
 STAY={sit:[3,7],sniff:[1.5,3],nap:[8,15],com:[5,10],den:[20,40],cow:[1,2],spa:[99,99]};// 每件事做幾秒
const R=(a,b)=>a+Math.random()*(b-a),C='#d9a35c',W='#fff3dc',B='#9a6238',L=.05;
const G=new T.Group(),trunk=new T.Group(),head=new T.Group(),tail=new T.Group(),legs=[],eyes=[];
const cap=(r,h,x,y,z)=>at(new T.CylinderGeometry(r,r*1.1,h,12),x,y,z);
G.scale.setScalar(SIZE);G.add(trunk);trunk.add(head,tail);
// 身體以屁股為軸心，坐下時整個往上抬
bake([[at(sph(.3).scale(.95,.95,1.6),0,.12,.27),C],[at(sph(.2).scale(1,1,1.1),0,.08,.6),W],[at(sph(.2).scale(1.1,.6,1.3),0,.31,.1),B],[at(new T.TorusGeometry(.2,.055,8,18).rotateX(1.05),0,.33,.58),'#e8402f']],L,trunk,1);
bake([[at(sph(.33),0,.14,.08),C],[at(sph(.17).scale(1.1,.85,1),0,.05,.37),W],[at(sph(.065),0,.13,.53),INK,1],...[-1,1].map(s=>[at(sph(.14).scale(.55,1.5,.8),s*.33,.13,.03),B])],L,head,1);
for(const s of[-1,1]){const e=new T.Group();e.position.set(s*.14,.24,.36);bake([[sph(.052),INK,1]],.01,e);head.add(e);eyes.push(e)}
bake([[at(new T.CylinderGeometry(.045,.075,.4,10),0,.2,0),C],[at(sph(.075),0,.4,0),W]],L*.8,tail,1);
for(const[x,z]of[[-.16,0],[.16,0],[-.16,.56],[.16,.56]]){const g=new T.Group();bake([[cap(.08,.34,0,-.17,0),C],[at(sph(.1).scale(1,.6,1.25),0,-.32,.03),W]],L*.8,g,1);g.position.set(x,0,z);trunk.add(g);legs.push(g)}
tail.position.set(0,.3,-.16);S.add(G);

const q={x:HOME[0],z:HOME[1],r:.4,k:'sit',t:0,on:0,ph:0,v:0,way:[],in:0,sit:1,lie:0,snf:0,hop:0};let last=0;
/* 會擋路的東西：狗屋、游泳池、銅像、人。每個是中心和半徑（已經加上狗的寬度） */
const walls=(y,P)=>[[-3.1,2,1.1,1.05],...y.pool?[[-3.6,5.4,2.5,1.75]]:[],...y.statue?[[2.85,3,1.35,1.35]]:[],...y.stall?[[1,1.75,1.6,1]]:[],...bk.any()?[[...bk.SPOT,1.9,1.5]]:[],...gf.walls(),...P.map(([x,z])=>[x,z,.75,.75])];
const hit=(x,z,O)=>O.some(([a,b,w,h])=>((x-a)/w)**2+((z-b)/h)**2<1);
// 直直走過去會不會撞到。一開始就站在裡面的話，只看後半段，才走得出來
const clear=(x,z,O,a=q.x,b=q.z)=>{const n=Math.ceil(Math.hypot(x-a,z-b)/.25)||1;for(let i=hit(a,b,O)?n>>1:1;i<=n;i++)if(hit(a+(x-a)*i/n,b+(z-b)*i/n,O))return false;return true};
// 直走會撞到就先繞到 VIA 的其中一點
const VIA=[[1,5],[1.5,9],[-.3,2.6],[.2,6],[.2,8],[2.6,7]],route=(p,O,f)=>clear(...p,O,...f)?[p]:VIA.filter(v=>clear(...v,O,...f)&&clear(...p,O,...v)).map(v=>[v,p])[0];
// 坐在主人右邊；另一半在的話換左邊，左邊是游泳池就坐到另一半旁邊
const beside=(y,P)=>{const[a,m]=P,z=a[1]+.12,l=a[0]-1.02;return[!m?a[0]+1.15:hit(l,z,walls(y,P))?m[0]+1.1:l,z]};
const stay=k=>{q.k=k;q.way=[];q.t=R(...STAY[k])};
/* 騎獎品腳踏車：走到塔旁邊，騎走最上面那台，在院子繞幾圈再放回去 */
function lap(y,P){const O=walls(y,P),W=[];let f=GET;for(let i=0,n=R(...LAPS)|0;i<60&&W.length<n;i++){const c=[R(YARD[0],YARD[1]),R(2.5,9)];if(Math.hypot(c[0]-f[0],c[1]-f[1])>2&&clear(...c,O,...f)){W.push(c);f=c}}while(W.length&&!clear(...GET,O,...W.at(-1)))W.pop();return W.length?[...W,GET]:null}
const drop=()=>{if(q.k==='ride')bk.back()};
function start(k,y,P){const O=walls(y,P),f=q.in?DOOR:[q.x,q.z];let p=null;if(k==='com')p=beside(y,P);else if(k==='nap')p=NAP;else if(k==='den')p=DOOR;else if(k==='get')p=GET;else if(k==='cow'){gf.pickCow();p=gf.prey();q.ct=R(...CHS)}else if(k==='spa')p=gf.spa();else if(k==='walk')for(let i=0;i<12&&!p;i++){const c=[R(YARD[0],YARD[1]),R(YARD[2],YARD[3])];if(Math.hypot(c[0]-f[0],c[1]-f[1])>1.2&&clear(...c,O,...f))p=c}
 const w=p&&(k==='spa'?[p]:route(p,O,f));if(!w)return stay(q.in?'den':'sit');q.k=k;q.way=[...q.in?[DOOR]:[],...w,...k==='den'?[DEN]:[]];q.in=0;q.run=Math.hypot(p[0]-f[0],p[1]-f[1])>RUNAT}
/* 每格畫一次。y 是院子有什麼，P 是 [自己, 另一半] 的位置，cam 是鏡頭位置，near 是鏡頭有沒有拍到主人那邊，hey 是主人正在做招牌動作 */
function draw(y,P,cam,near,hey){G.visible=!!y.dog;if(!y.dog){drop();q.k='sit';q.on=0;return}
 const t=X.time(),nt=NIGHT(new Date().getHours()),dt=cl(t-last,0,.1);last=t;
 if(!q.on){q.on=1;q.in=nt?1:0;[q.x,q.z]=nt?DEN:HOME;stay(nt?'den':'sit');if(nt){q.r=0;q.sit=0;q.lie=1}}
 // 去裝修房子或看車庫時，主人換了位置，狗也要回院子
 if(!near&&q.k!=='ride'&&(q.z>YARD[3]+.5||q.way.length&&q.way.at(-1)[1]>YARD[3]+.5)){q.x=-.4;q.z=5.8;stay('sit')}
 if(q.k==='ride'&&!bk.riding())stay('sit');
 const b=beside(y,P),by=Math.hypot(b[0]-q.x,b[1]-q.z)<.5;
 if(q.k==='ride'&&gf.spa()){bk.back();stay('sit')}if(gf.spa()){if(q.k!=='spa')start('spa',y,P)}else if(q.k==='spa'){q.z+=1.3;stay('sit')}
 // 追牛：一直往牛那邊跑，追到牛就跑開
 if(q.k==='cow'){const c=gf.cowOn()&&gf.prey();if(!c||(q.ct-=dt)<0)stay('sit');else{q.way[q.way.length-1]=c;q.run=1;if(Math.hypot(c[0]-q.x,c[1]-q.z)<1.15){gf.scare();q.way=[c]}}}
 if(hey&&!by&&(q.k!=='com'||!q.way.length)&&!/ride|spa/.test(q.k))start('com',y,P);// 叫牠就會過來
 let v=0,face=null;
 if(q.way.length){if(q.k==='com')q.way[q.way.length-1]=b;const p=q.way[0],n=q.way.length,dx=p[0]-q.x,dz=p[1]-q.z,d=Math.hypot(dx,dz);v=q.k==='ride'?BIKE:q.run&&!(q.k==='den'&&n<2)?n>1&&p!==DOOR?RUN:cl(d*3,WALK,RUN):WALK;if(q.k==='cow'&&n<2)v=d>1?3.9:0;const s=Math.min(d,v*dt);
  if(d<(n>1?.2:.05)){q.way.shift();if(n<2){if(q.k==='get'){const w=bk.free()&&lap(y,P);if(w){q.k='ride';q.way=w;bk.take()}else stay('sit')}else if(q.k==='ride'){bk.back();stay('sit')}else if(q.k==='walk')stay(Math.random()<.6?'sniff':'sit');else{q.in=q.k==='den'?1:0;stay(q.k)}v=0}}else{face=Math.atan2(dx,dz);q.x+=dx/d*s;q.z+=dz/d*s}}
 else if((q.t-=dt)<0&&!(hey&&by)){if(nt){q.in?stay('den'):start('den',y,P)}else if(gf.cowOn()&&Math.random()<CHASE)start('cow',y,P);else if(bk.free()&&Math.random()<RIDE)start('get',y,P);else{let u=Math.random();for(const[k,o]of ODDS)if((u-=o)<0){start(k==='com'&&by?'walk':k,y,P);break}}}
 const st=!q.way.length,zz=st&&(q.k==='nap'||q.k==='den'),spa=st&&q.k==='spa',sit=st&&(q.k==='sit'||q.k==='com'||spa),jump=st&&hey&&by;if(face===null)face=q.k==='nap'?1.15:q.k==='den'?0:sit?Math.atan2(cam.x-q.x,cam.z-q.z)+(q.k==='com'?0:.3):q.r;
 const ride=q.k==='ride',e=1-Math.exp(-dt*(ride?5:9)),to=(k,a)=>q[k]+=(a-q[k])*e;let dr=face-q.r;dr=Math.atan2(Math.sin(dr),Math.cos(dr));q.r+=dr*e;
 to('sit',sit&&!jump||ride?1:0);to('lie',zz?1:0);to('snf',st&&q.k==='sniff'?1:0);to('v',v);to('hop',jump?1:0);
 // 擺姿勢
 const run=cl((q.v-WALK)/(RUN-WALK),0,1),mv=cl(q.v/WALK,0,1);q.ph+=dt*(mv*9+run*9);
 const a=-.46*q.sit,sw=(.45+run*.45)*mv,bob=ride?0:Math.abs(Math.sin(q.ph))*(.02+run*.14)*mv+Math.abs(Math.sin(t*7))*.38*q.hop;
 G.position.set(q.x,.03+bob*SIZE+yd.hop(q.x,q.z)+(ride?SEAT:spa?-.42:0),q.z);gf.collar(trunk,q.v,1);G.rotation.set(0,q.r,0);if(ride)bk.ride(q.x,.03,q.z,q.r,-cl(dr,-1,1)*.3+Math.sin(t*5)*.04);
 trunk.position.set(0,.38-.2*q.sit-.22*q.lie,-.27);trunk.rotation.x=a+(ride?0:Math.sin(q.ph)*run*.12*mv);trunk.scale.y=1+Math.sin(t*2)*.035*q.lie;
 legs.forEach((g,i)=>{const f=i>1,s=Math.sin(q.ph+(run>.5?f?0:2.4:i===0||i===3?0:Math.PI))*sw;g.rotation.x=s+(f?-a:-1.05*q.sit)-1.4*q.lie;g.rotation.z=0;if(ride)g.rotation.x=f?-a-1.1:-.5+Math.sin(t*12+i*Math.PI)*.5});
 head.position.set(0,.5-.2*q.lie-.2*q.snf,.62+.14*q.snf);
 head.rotation.set(-a+.85*q.snf+Math.sin(t*9)*.06*q.snf+.12*q.lie,Math.sin(t*.9)*.3*(1-mv)*(1-q.lie)*(1-q.snf),q.k==='com'&&st?Math.sin(t*1.3)*.16:0);
 const wag=(q.k==='com'||hey?15:7),w=(1-q.lie)*(q.snf>.5?.35:.6);q.wg=(q.wg||0)+dt*wag;tail.rotation.set(-.45-.5*q.sit-.8*q.lie,0,Math.sin(q.wg)*w);
 const bl=q.lie>.6||t%3.7<.12?.15:1;for(const o of eyes)o.scale.y=bl;
 return q.lie>.8&&[q.x,q.z+.5]}// 睡著時回傳頭在哪裡，畫 Z 用
return{draw,q,head}};
