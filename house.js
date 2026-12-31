/* 生涯的家：一進生涯先看到自己穿球衣站在家門口，右邊是車庫，天空的雲是去學校、去球場的按鈕。由 career.js 建立。
   房子存在存檔的 hm：fl 樓層、rf 屋頂、wc 牆壁顏色、rc 屋頂顏色、bk 腳踏車顏色、yd 院子擺了什麼、own 買過的。
   車子和穿戴用職棒「花錢」那一頁的同一份（pro.js 的 SHOP，存在 own 和 eq），兩邊買的會一起出現。
   全部只換外觀，不影響球技。金額單位是萬元。 */
window.makeHouse=function({K,X}){
const{T,ren,bake,at,sph,tex,flat,dome,cl,sfx,DG}=X,{INK}=K,Z=()=>K.Z;
/* ==================== 可以調整的價錢和選項 ==================== */
const PAINT=10; // 換一種要錢的顏色
const WALL=[['奶油白','#fff3d6'],['天空藍','#a9dcf5'],['薄荷綠','#b9ecc6'],['檸檬黃','#ffe66b',PAINT],['蜜桃粉','#ffc2cf',PAINT],['亮橘','#ffa654',PAINT],['葡萄紫','#c7b2f2',PAINT],['水泥灰','#c3cdd6',PAINT]],
 ROOF=[['磚紅','#d9523c'],['深藍','#2b5fb0'],['草綠','#3f9b57'],['香蕉黃','#ffcf3a',PAINT],['桃紅','#ff5f9e',PAINT],['紫色','#7d5bd0',PAINT],['巧克力','#7a4b2c',PAINT],['墨黑','#39434f',PAINT]],
 BIKE=[['紅色','#e8402f'],['藍色','#2b7fe0'],['黃色','#ffc21f'],['綠色','#35a35c'],['粉紅','#ff7fb0']];
// 每一格：代號、名字、價錢（0 是一開始就有）
const HOUSE=[
 ['fl','樓層',[[1,'平房',0],[2,'兩層樓',200],[3,'三層樓',500],[4,'四層樓',1000],[5,'五層樓',2000]]],
 ['rf','屋頂樣式',[['gable','斜屋頂',0],['flat','屋頂露台',80],['castle','城堡',400],['dome','巨蛋',600],['cap','大球帽',900]]],
 ['wc','牆壁顏色',WALL.map(([n,c,p],i)=>[i,n,p||0,c])],
 ['rc','屋頂顏色',ROOF.map(([n,c,p],i)=>[i,n,p||0,c])],
 ['yd','院子',[['flower','花圃',30],['dog','狗和狗屋',50],['net','打擊練習網',120],['pool','游泳池',800],['statue','自己的銅像',1500]]]];
const DEF={fl:1,rf:'gable',wc:0,rc:0,bk:0},WEAR=[['head','頭上'],['shades','眼睛'],['neck','脖子'],['back','背後'],['shoe','球鞋']];
const hm=()=>{const z=Z();z.hm||={};for(const k in DEF)z.hm[k]??=DEF[k];z.hm.yd||={};z.hm.own||={};return z.hm};
const rich=()=>!!Z().T,money=()=>Z().money||0;

/* ==================== 狀態 ==================== */
// tab 是打開的那一頁（沒有就是門口），pv 是點了還沒買的，先讓玩家看樣子
let tab='',pv=null,was=0,yaw=0,yawT=0,spin=.12,spinT=.12,hey=0,cur=null,chr=null,szK='';
const eq=s=>pv?.s===s?pv.id:Z().eq?.[s]||'',now=()=>{const h=hm(),o={fl:h.fl,rf:h.rf,wc:h.wc,rc:h.rc,bk:h.bk,yd:{...h.yd},car:eq('car')};if(pv){if(pv.s==='yd')o.yd[pv.id]=1;else if(pv.s in DEF)o[pv.s]=pv.id}return o};
const item=(s,id)=>HOUSE.find(x=>x[0]===s)?.[2].find(x=>String(x[0])===String(id));

/* ==================== 3D：自己一個場景，不動到球場 ==================== */
let S=null,cam,gH,gG,gY,gC,kH='',kG='',kY='',kC='',top=5;
const box=(w,h,d,x,y,z)=>at(new T.BoxGeometry(w,h,d),x,y,z),cyl=(r,h,x,y,z,r2=r,n=16)=>at(new T.CylinderGeometry(r2,r,h,n),x,y,z),
 rod=(a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),7);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));const m=A.add(B).multiplyScalar(.5);return at(g,m.x,m.y,m.z)},
 poly=(P,d,b=0)=>{const s=new T.Shape();P.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!b,bevelSize:b,bevelThickness:b,bevelSegments:2});return g.translate(0,0,-d/2)},
 // 側面輪廓（前後、高度）往左右長出寬度，車子用
 side=(P,w,b=.07)=>poly(P,w-b*2,b).rotateY(-Math.PI/2),
 wheel=(x,y,z,r,w=.26)=>[[at(new T.CylinderGeometry(r,r,w,18).rotateZ(Math.PI/2),x,y,z),'#2a323c'],[at(new T.CylinderGeometry(r*.5,r*.5,w+.04,12).rotateZ(Math.PI/2),x,y,z),'#dfe7ec']];
const wipe=g=>{for(const o of[...g.children]){o.traverse(m=>{m.geometry?.dispose();if(m.material?.map&&m.userData.own){m.material.map.dispose();m.material.dispose()}});g.remove(o)}};
const sign=(w,h,f,px=256)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),flat({transparent:true,map:tex(px,Math.round(px*h/w),f)}));m.userData.own=1;return m};
function build(){S=new T.Scene();cam=new T.PerspectiveCamera(40,1,.3,900);S.add(new T.HemisphereLight('#ffffff','#a7d98a',1.6));
 const sun=new T.DirectionalLight('#fff6dc',2.1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-15,right:20,top:18,bottom:-14,near:1,far:70});sun.shadow.bias=-.0012;sun.shadow.normalBias=.06;sun.position.set(-13,26,22);sun.target.position.set(2,2,0);S.add(sun,sun.target);
 const sky=new T.Mesh(dome.geometry,flat({map:X.skyT,side:T.BackSide,depthWrite:false}));sky.renderOrder=-1;sky.rotation.y=.35;S.add(sky);S.sky=sky;
 // 草地、門口小路、車道
 const gr=tex(1024,1024,g=>{g.fillStyle='#64c657';g.fillRect(0,0,1024,1024);for(let i=0;i<16;i+=2){g.fillStyle='#72d163';g.fillRect(i*64,0,64,1024)}},{rep:1});gr.repeat.set(9,9);
 {const m=bake([[new T.CircleGeometry(170,48).rotateX(-Math.PI/2),'#ffffff',1]],.01,S).children[0];m.material=m.material.clone();m.material.map=gr;m.receiveShadow=true}
 const fl=(w,d,x,y,z,c)=>[new T.PlaneGeometry(w,d).rotateX(-Math.PI/2).translate(x,y,z),c,1];
 bake([fl(4.6,46,6.2,.03,23,'#cfd8de'),fl(14,7.4,15.2,.025,.4,'#cfd8de'),fl(1.7,46,-1.3,.03,23,'#efdcb2'),...Array.from({length:12},(_,i)=>fl(1.35,.95,-1.3+(i%2?.09:-.09),.045,1.3+i*1.9,'#fbeecb'))],.01,S,1);
 // 後面的圍籬、樹、小山
 const F=[];for(let i=-15;i<=18;i++)F.push([box(.7,1.25,.12,i*1.15,.62,-8),'#fffdf2'],[at(new T.ConeGeometry(.495,.35,4).rotateY(Math.PI/4).scale(1,1,.17),i*1.15,1.42,-8),'#fffdf2']);F.push([box(39,.16,.1,1.7,.85,-7.9),'#e8dfc8']);bake(F,.03,S);
 const TR=(x,z,s)=>[[cyl(.28*s,2*s,x,s,z),'#9a6238'],[at(sph(1.35*s),x,2.9*s,z),'#3fa650'],[at(sph(1*s),x-.9*s,2.4*s,z+.2),'#4cb85c'],[at(sph(1*s),x+.9*s,2.5*s,z+.1),'#36974a']];
 bake([...TR(-7.2,-10.5,1.25),...TR(-14,-13,1.5),...TR(11.6,-11,1.35),...TR(18,-12,1.2),...TR(-20,-9,1.3),...TR(25,-14,1.6)],.05,S);
 bake([[at(sph(30).scale(1.7,.42,.6),-48,-1,-105),'#7ccf86',1],[at(sph(30).scale(1.9,.5,.6),12,-1,-125),'#8fd99a',1],[at(sph(30).scale(1.6,.38,.6),66,-1,-105),'#7ccf86',1]],.01,S);
 // 遠處：左邊學校、右邊球場
 const W=[];for(let i=0;i<5;i++)for(let j=0;j<2;j++)W.push([box(1.7,1.5,.2,-8+i*4,3+j*3.4,4.1),'#8fd0f2',1]);
 const sc=bake([[box(20,8,8,0,4,0),'#ffe9c9'],[box(21,.8,9,0,8.3,0),'#d9705a'],[box(5,12,8.6,0,6,0),'#fff3dc'],[at(new T.ConeGeometry(4.2,3,4).rotateY(Math.PI/4),0,13.4,0),'#d9705a'],[at(new T.CylinderGeometry(1.3,1.3,.3,20).rotateX(Math.PI/2),0,9.6,4.5),'#ffffff'],[box(.18,1,.1,0,10,4.75),INK,1],[box(.8,.18,.1,.35,9.6,4.75),INK,1],...W],.12,S);sc.position.set(-25,0,-60);
 const L=[];for(const x of[-13,13])L.push([cyl(.35,17,x,8.5,-3),'#e8eef2'],[box(6,3,.6,x,18,-3),'#fffbe0'],[box(6.4,.4,.8,x,16.4,-3),'#8ea1ae']);
 const st=bake([[at(new T.CylinderGeometry(14,11,7,30,1,true),0,3.5,0),'#2b5fb0'],[at(new T.TorusGeometry(14,.6,8,36).rotateX(Math.PI/2),0,7,0),'#ffd23e'],[cyl(11.4,.5,0,.4,0),'#ff5a45'],...L],.12,S);st.position.set(31,0,-62);
 gH=new T.Group();gG=new T.Group();gY=new T.Group();gC=new T.Group();S.add(gH,gG,gY,gC)}
const FH=2.7;
function mkHouse(o){const c=WALL[o.wc][1],r=ROOF[o.rc][1],P=[],wh='#fffdf2',gl='#8fd4f5';wipe(gH);
 const win=(x,y,z,w=1.35,h=1.25)=>P.push([box(w+.28,h+.28,.16,x,y,z),wh],[box(w,h,.2,x,y,z+.02),gl,1],[box(.09,h,.24,x,y,z+.02),wh,1],[box(w,.09,.24,x,y,z+.02),wh,1]);
 let w=7.4;for(let i=0;i<o.fl;i++){w=7.4-i*.42;const y=i*FH,d=5-i*.2,f=-i*.1;P.push([box(w,FH,d,0,y+FH/2,-2.5),c],[box(w+.24,.22,d+.24,0,y+FH,-2.5),wh]);
  if(!i){P.push([box(1.45,2.15,.16,-1.3,1.08,.03),wh],[box(1.15,1.95,.2,-1.3,.98,.06),'#b0602f'],[at(sph(.08),-.9,1,.2),'#ffd23e'],[box(1.9,.18,.9,-1.3,.09,.4),'#d8cdb4'],[box(2.1,.16,1.1,-1.3,2.42,.5),r],[box(7.5,.3,5.1,0,.15,-2.5),'#c9b894']);win(1.6,1.5,.03,1.9)}
  else{for(const x of[-1.75,1.75])win(x,y+1.42,f+.03);if(i%2)P.push([box(3.1,.16,.95,0,y+.3,f+.4),wh],...[-1.5,-1,-.5,0,.5,1,1.5].map(x=>[box(.09,.75,.09,x,y+.7,f+.82),wh]),[box(3.2,.1,.14,0,y+1.1,f+.82),r],[box(.95,1.75,.18,0,y+1.25,f+.03),wh],[box(.72,1.55,.22,0,y+1.18,f+.05),gl,1])}}
 const y=o.fl*FH+.1,h=w/2;let up=2.4;
 if(o.rf==='gable'){P.push([at(poly([[-h-.55,0],[h+.55,0],[0,2.35]],5.9),0,y,-2.45),r],[at(poly([[-h+.3,.12],[h-.3,.12],[0,1.95]],.1),0,y,.52),c,1],[at(new T.CylinderGeometry(.42,.42,.14,20).rotateX(Math.PI/2),0,y+.85,.6),wh],[at(new T.CylinderGeometry(.3,.3,.18,20).rotateX(Math.PI/2),0,y+.85,.62),gl,1],[box(.75,1.7,.75,h*.55,y+1.7,-3.2),'#b5583f'],[box(.95,.22,.95,h*.55,y+2.6,-3.2),wh]);up=2.8}
 if(o.rf==='flat'){P.push([box(w+.5,.25,5.3,0,y+.05,-2.5),r]);for(let i=0;i<=8;i++)P.push([box(.1,.85,.1,-h+i*w/8,y+.55,-.05),wh]);P.push([box(w+.2,.12,.16,0,y+1,-.05),wh],[box(.12,.12,4.9,-h,y+1,-2.5),wh],[box(.12,.12,4.9,h,y+1,-2.5),wh],[cyl(.06,2.3,1.6,y+1.2,-2),wh],[at(new T.ConeGeometry(1.5,.7,10),1.6,y+2.4,-2),r],[box(1.5,.2,.7,-1.4,y+.7,-1.6),'#ffd23e'],[box(.2,.9,.7,-2.1,y+1,-1.6),'#ffd23e']);up=2.9}
 if(o.rf==='castle'){P.push([box(w+.4,.5,5.4,0,y+.2,-2.5),c]);for(let i=0;i<6;i++)P.push([box(w/11,.6,.5,-h+.35+i*(w-.7)/5,y+.7,.0),c]);for(const x of[-h,h])P.push([cyl(.95,3.1,x,y+.6,-.4),c],[at(new T.ConeGeometry(1.25,1.9,18),x,y+3.1,-.4),r],[box(.32,.75,.2,x,y+1.1,.52),INK,1]);P.push([cyl(1.15,2.6,0,y+1.5,-2.8),c],[at(new T.ConeGeometry(1.5,2.1,18),0,y+3.85,-2.8),r],[cyl(.05,1.2,0,y+5.3,-2.8),wh],[box(.95,.55,.06,.5,y+5.6,-2.8),'#ffd23e']);up=6}
 if(o.rf==='dome'){const D=g=>at(g.scale(h+.3,2.7,2.95),0,y+.45,-2.5);P.push([at(new T.CylinderGeometry(1,1,.55,30).scale(h+.5,1,3.05),0,y+.2,-2.5),wh],[D(new T.SphereGeometry(1,30,12,0,7,0,Math.PI/2)),r]);for(let i=0;i<6;i++)P.push([D(new T.TorusGeometry(1.005,.018,6,30,Math.PI).rotateY(i*Math.PI/6)),wh,1]);P.push([at(new T.SphereGeometry(.45,14,8),0,y+3.2,-2.5),wh]);up=3.7}
 if(o.rf==='cap'){P.push([at(new T.SphereGeometry(1,30,14,0,7,0,Math.PI/2).scale(h+.15,3,2.8),0,y+.1,-2.7),r],[at(new T.CylinderGeometry(1,1,.24,30,1,false,-Math.PI/2,Math.PI).scale(h*.92,1,2.7),0,y+.2,-.3),r],[at(sph(.32),0,y+3.15,-2.7),r]);for(let i=0;i<3;i++)P.push([at(new T.TorusGeometry(1.004,.012,6,30,Math.PI).rotateY(i*Math.PI/3+.52).scale(h+.15,3,2.8),0,y+.1,-2.7),wh,1]);up=3.6}
 top=y+up;bake(P,.045,gH,1);
 if(o.rf==='cap'){const k=K.kit(),m=sign(1.9,1.9,(g,W,H)=>{g.font='900 190px "Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=30;g.strokeStyle=INK;g.strokeText(k.l,W/2,H/2+8);g.fillStyle='#fff';g.fillText(k.l,W/2,H/2+8)});m.position.set(0,y+1.6,-.18);m.rotation.x=-.5;gH.add(m)}}
function mkGarage(o){const c=WALL[o.wc][1],r=ROOF[o.rc][1],wh='#fffdf2';wipe(gG);const x=6.2;
 bake([[box(.3,3.1,5,x-2.25,1.55,-2.3),c],[box(.3,3.1,5,x+2.25,1.55,-2.3),c],[box(4.6,3.1,.3,x,1.55,-4.7),'#8d9aa5'],[box(4.8,.62,.34,x,2.95,.12),c],[box(5.2,.3,5.6,x,3.38,-2.25),r],[box(3.9,.32,.2,x,2.55,.05),'#dfe7ec'],[box(3.9,.08,.24,x,2.55,.06),'#9fb0bc',1],
  // 牆上的工具架、輪胎和球棒
  [box(2,.12,.4,x-.6,1.95,-4.4),'#b0602f'],[box(.4,.4,.3,x-1.2,2.2,-4.4),'#ff5a45'],[box(.3,.55,.3,x-.6,2.28,-4.4),'#ffd23e'],[at(new T.TorusGeometry(.36,.14,8,18),x+1.35,2,-4.4),'#2a323c'],[rod([x+1.75,.1,-3.6],[x+1.95,1.4,-4.3],.07),'#e0b070']],.04,gG,1);
 const no=Z().me.no,m=sign(.95,.95,(g,W)=>{g.fillStyle='#fffdf2';g.strokeStyle=INK;g.lineWidth=16;g.beginPath();g.arc(W/2,W/2,W/2-12,0,7);g.fill();g.stroke();g.font='900 128px "Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.fillText(no,W/2,W/2+8)});m.position.set(x,3.02,.64);gG.add(m)}
/* 車子：車頭朝 +z。bake 出來的群組，r 是停的角度 */
const CARS={
 bike:o=>{const c=BIKE[o.bk][1],w=.62,P=[];for(const z of[-.85,.85])P.push([at(new T.TorusGeometry(w-.05,.075,8,26).rotateY(Math.PI/2),0,w,z),'#2a323c'],[at(new T.CylinderGeometry(.09,.09,.16,10).rotateZ(Math.PI/2),0,w,z),'#dfe7ec'],...[0,1,2].map(i=>{const a=i*Math.PI/3,s=Math.sin(a)*.54,k=Math.cos(a)*.54;return[rod([0,w-s,z-k],[0,w+s,z+k],.014),'#b9c6cf',1]}));
  const A=[0,w,-.85],B=[0,.58,-.1],C=[0,1.36,-.32],D=[0,1.34,.52],E=[0,w,.85];for(const[a,b]of[[A,B],[A,C],[B,C],[C,D],[B,D]])P.push([rod(a,b,.055),c]);P.push([rod(D,E,.05),'#dfe7ec'],[rod(D,[0,1.68,.46],.045),'#dfe7ec'],[rod([-.42,1.7,.36],[.42,1.7,.36],.045),INK],[box(.3,.13,.5,0,1.5,-.38),INK],[box(.5,.36,.4,0,1.3,.92),'#d9a35c'],[at(sph(.13),-.1,1.52,.9),'#ffffff'],[rod([.12,1.4,.95],[.2,2.15,.75],.05),'#e0b070']);return P},
 car1:()=>[...wheel(0,.42,-.85,.42,.24),...wheel(0,.42,.95,.42,.24),[side([[-1.15,.6],[-1.2,1.05],[-.2,1.12],[.05,.62],[.45,.55],[.78,1.55],[.95,1.5],[.85,.45],[-.2,.4]],.62),'#36b0a0'],[at(sph(.3).scale(1,.35,1.7),0,1.2,-.62),INK],[at(sph(.2),0,1.5,.95),'#fff6b8'],[rod([-.45,1.75,.72],[.45,1.75,.72],.05),INK],[at(sph(.34).scale(1,.9,1),0,1.55,-.65),'#ff5a45']],
 car2:()=>car('#8fb7c9',{patch:'#d98b5a'}),
 car4:()=>[...axle(.42),[side([[-1.75,.45],[-1.8,1],[-1.1,1.12],[.5,1.1],[1.6,.98],[1.75,.5]],2.1),'#ff7f6b'],[box(1.7,.35,1.5,0,1.1,-.35),'#fff3dc'],[box(1.6,.75,.28,0,1.35,-1),'#fff3dc'],[at(poly([[-.9,0],[.9,0],[.78,.6],[-.78,.6]],.08).rotateX(-.35),0,1.1,.5),'#bfe9fb'],[at(new T.TorusGeometry(.2,.04,6,16).rotateX(-.4),-.42,1.4,.18),INK],...lamps(.8,1.7)],
 car5:()=>[...axle(.45,-1.25,1.35),[side([[-2.1,.45],[-2.1,2.75],[1.05,2.75],[1.25,2],[2,1.45],[2.05,.45]],2.2),'#fffdf2'],[side([[-2.13,.95],[-2.13,1.3],[1.99,1.3],[2.08,.95]],2.24,.02),'#ff9d2e',1],[at(poly([[-.88,0],[.88,0],[.8,.62],[-.8,.62]],.1).rotateX(-.75),0,1.5,1.88),'#8fd4f5'],[side([[-1.7,1.6],[-1.7,2.3],[-.6,2.3],[-.6,1.6]],2.28,.02),'#8fd4f5',1],[box(1.9,.22,1.6,0,2.92,-.6),'#8ea1ae'],...lamps(.85,2.08)],
 car6:()=>[...axle(.42),[side([[-1.95,.4],[-2,1],[-1.2,1.05],[-.5,1.5],[.25,1.48],[.95,.95],[2.05,.62],[2.1,.35]],2.15),'#e8281c'],[at(poly([[-.85,0],[.85,0],[.68,.7],[-.68,.7]],.08).rotateX(-.92),0,.98,.93),'#26313c'],[side([[-.75,1.08],[-.4,1.38],[.2,1.36],[.6,1.05]],2.2,.02),'#26313c',1],[box(2.2,.1,.45,0,1.55,-1.85),'#26313c'],...[-.75,.75].map(x=>[box(.1,.5,.2,x,1.28,-1.85),'#26313c']),[box(.5,.05,1.3,0,.94,1.35).rotateX(0),'#ffd23e',1],...lamps(.72,1.95,.13)],
 car3:()=>{const k=K.kit(),P=[...axle(.5,-1.5,1.6),[side([[-2.7,.45],[-2.7,2.8],[2.55,2.8],[2.75,2.4],[2.8,.45]],2.4,.12),k.cap],[box(2,1.05,.12,0,2,2.82),'#bfe9fb'],[box(1.7,.3,.14,0,2.68,2.66),'#ffd23e'],...lamps(.85,2.86)];for(let i=0;i<4;i++)P.push([box(2.5,.75,.95,0,2.05,-2+i*1.18),'#bfe9fb',1]);P.push([box(2.47,.2,5.2,0,1.25,.05),'#fffdf2',1]);return P}};
const lamps=(x,z,r=.17)=>[-x,x].flatMap(q=>[[at(new T.CylinderGeometry(r,r,.12,14).rotateX(Math.PI/2),q,.85,z),'#fff6b8']]),axle=(r,a=-1.1,b=1.15)=>[-1,1].flatMap(s=>[...wheel(s*.95,r,a,r),...wheel(s*.95,r,b,r)]);
function car(c,o){return[...axle(.42),[side([[-1.85,.45],[-1.85,1.15],[-1.5,1.2],[-1.15,1.95],[.35,1.95],[.8,1.2],[1.75,1.08],[1.85,.45]],2.1),c],[at(poly([[-.84,0],[.84,0],[.72,.62],[-.72,.62]],.08).rotateX(-.56),0,1.25,.8),'#bfe9fb'],[side([[-1.2,1.28],[-1,1.8],[.25,1.8],[.55,1.28]],2.15,.02),'#bfe9fb',1],[box(2.14,.6,.95,0,.85,-.2),o.patch,1],[box(1.9,.18,.16,0,.5,1.9),'#dfe7ec'],...lamps(.75,1.82)]}
const TURN={bike:1.05,car1:.75};
function mkCars(o){wipe(gC);const ow=K.P0.garage(),m=o.car||'bike',put=(k,x,z,r)=>{const g=bake(CARS[k](o),.04,gC,1);g.position.set(x,.03,z);g.rotation.y=r;return g};put(m,6.2,m==='car3'?.6:m==='bike'?-.2:.1,TURN[m]||0);
 const L=['bike',...ow].filter(k=>k!==m&&Z().own?.[k]||k==='bike'&&k!==m);gC.n=L.length;L.forEach((k,i)=>put(k,10.3+i*2.95,k==='car3'?.6:.4,k==='bike'?1.2:TURN[k]||.12))}
function mkYard(o){wipe(gY);const P=[],y=o.yd;
 if(y.flower)for(let i=0;i<9;i++){const x=i<4?-3.5+i*.42:.05+(i-4)*.75,c=['#ff5f7e','#ffd23e','#ffffff','#ff9d2e','#c78bff'][i%5];P.push([at(sph(.3),x,.25,.75),'#3fa650'],[at(sph(.17),x-.06,.58,.9),c],[at(sph(.13),x+.18,.42,.98),c])}
 if(y.dog)P.push([box(1.5,1.1,1.4,-3.1,.55,2),'#e8643c'],[at(poly([[-1,0],[1,0],[0,.8]],1.6),-3.1,1.1,2),'#fff3dc'],[at(new T.CylinderGeometry(.4,.4,.1,18).rotateX(Math.PI/2),-3.1,.5,2.7),INK,1],[at(sph(.34).scale(.9,1.05,1.1),-1.95+-.35,.45,3.05),'#d9a35c'],[at(sph(.32),-2.3,.98,3.25),'#d9a35c'],[at(sph(.16),-2.3,.9,3.52),'#fff3dc'],[at(sph(.06),-2.3,.98,3.66),INK,1],...[-1,1].flatMap(s=>[[at(sph(.05),-2.3+s*.13,1.08,3.52),INK,1],[at(sph(.13).scale(.6,1.5,.7),-2.3+s*.32,1,3.22),'#9a6238'],[cyl(.09,.3,-2.3+s*.18,.15,3.25),'#d9a35c']]));
 if(y.pool)P.push([at(new T.CylinderGeometry(1,1,.24,36).scale(2.1,1,1.45),-3.6,.12,5.4),'#fffdf2'],[at(new T.CylinderGeometry(1,1,.26,36).scale(1.82,1,1.18),-3.6,.13,5.4),'#4cc3f0',1],[at(new T.TorusGeometry(.42,.15,8,20).rotateX(Math.PI/2),-3.1,.32,5.6),'#ff7fb0'],[rod([-5.1,.1,4.6],[-5.1,1.1,4.6],.05),'#dfe7ec'],[rod([-5.1,.1,5],[-5.1,1.1,5],.05),'#dfe7ec']);
 if(y.net){const x=-6.9,z=-1.6;for(const a of[-1.5,1.5])for(const b of[-2.4,2.4])P.push([cyl(.08,3.4,x+a,1.7,z+b),'#2b5fb0']);for(const a of[-1.5,1.5])P.push([rod([x+a,3.4,z-2.4],[x+a,3.4,z+2.4],.07),'#2b5fb0']);for(const b of[-2.4,2.4])P.push([rod([x-1.5,3.4,z+b],[x+1.5,3.4,z+b],.07),'#2b5fb0']);for(let i=1;i<8;i++)P.push([rod([x-1.5+i*.375,0,z-2.4],[x-1.5+i*.375,3.4,z-2.4],.018),'#ffffff',1],[rod([x-1.5,i*.42,z-2.4],[x+1.5,i*.42,z-2.4],.018),'#ffffff',1]);for(let i=1;i<12;i++)P.push([rod([x-1.5,0,z-2.4+i*.4],[x-1.5,3.4,z-2.4+i*.4],.018),'#ffffff',1]);for(let i=1;i<8;i++)P.push([rod([x-1.5,i*.42,z-2.4],[x-1.5,i*.42,z+2.4],.018),'#ffffff',1]);P.push([box(1,.7,.6,x+.6,.35,z-1.6),'#ff5a45'],...[0,1,2,3].map(i=>[at(sph(.14),x+.3+i*.2,.78+(i%2)*.08,z-1.6),'#ffffff']))}
 // 銅像：揮棒的自己，石台上有背號
 if(y.statue){const x=2.85,z=3,b='#d9a13a',S0=1.15,q=(g,c=b,k)=>P.push([g.scale(S0,S0,S0).translate(x,1,z),c,k]);P.push([box(1.7,.75,1.7,x,.38,z),'#c3cdd6'],[box(1.95,.22,1.95,x,.85,z),'#e4eaee']);q(rod([-.3,0,0],[-.14,.75,0],.15));q(rod([.34,0,.1],[.14,.75,0],.15));q(rod([0,.7,0],[0,1.35,0],.28));q(at(sph(.38),0,1.75,0));q(at(new T.SphereGeometry(.41,16,8,0,7,0,1.4),0,1.8,0),'#b9822a');q(at(new T.CylinderGeometry(.27,.27,.05,14),0,1.86,.32),'#b9822a');q(rod([-.28,1.25,0],[.32,1.45,.38],.1));q(rod([.28,1.25,0],[.42,1.5,.36],.1));q(rod([.36,1.45,.38],[.85,2.75,.1],.085),'#ffcf3a')}
 if(P.length)bake(P,.04,gY,1)}
function sync(){const o=now(),a=[o.fl,o.rf,o.wc,o.rc,o.rf==='cap'?K.kit().l:''].join(),b=[o.wc,o.rc,Z().me.no].join(),c=JSON.stringify(o.yd),d=[o.car,o.bk,...K.P0.garage().map(k=>Z().own?.[k]?k:''),K.kit().cap].join();if(a!==kH){kH=a;mkHouse(o)}if(b!==kG){kG=b;mkGarage(o)}if(c!==kY){kY=c;mkYard(o)}if(d!==kC){kC=d;mkCars(o)}
 // 穿戴先試穿：暫時換上再捏一次人偶
 const e=Z().eq,s=pv&&WEAR.some(w=>w[0]===pv.s)&&e;const old=s&&e[pv.s];if(s)e[pv.s]=pv.id;K.hero(0);DG.hero(null);if(s)e[pv.s]=old}

/* ==================== 鏡頭：照畫面大小把房子放進按鈕中間的空位 ==================== */
const TAN=Math.tan(20*Math.PI/180);
function shot(W,H){const ls=W>H,low=ls&&H<=560,sw=ls?Math.min(430,W*.47):0,o=tab;
 // s 是房子那個深度一公尺幾個像素，X0、Y0 是地面基準點在畫面哪裡，yc 是鏡頭高度
 const home=()=>{const t0=low?H*.1:ls?H*.2:H*.27,Y0=low?H*.72:ls?H*.72:H*.66,s=Math.min((W-(ls?W*.14:14))/(ls?15:13.2),(Y0-t0)/top,H/9),sc=Math.max(s*1.5,(low?.44:ls?.36:.27)*H/2.55),Fy=H-(low?64:ls?110:118),X0=ls?W*.54:W/2,xc=ls?W*.27:W*.31,yc=cl((Fy-Y0)/(sc-s),.8,9);return{x:2.15,z:0,s,X0,Y0,yc,D:H/(2*s*TAN),ch:{x:2.15+(xc-X0)/sc,z:H/(2*s*TAN)-H/(2*sc*TAN)}}},h=home();if(!o)return h;
 const Rw=W-sw,Rt=ls?(low?52:90):74,Rb=ls?H-24:H*.5-14,fit=(x0,x1,hh,yc,z,ch)=>{const s=Math.min((Rw-24)/(x1-x0),(Rb-Rt)/hh);return{x:(x0+x1)/2,z,s,X0:Rw/2,Y0:Rb-(ls?H*.05:6),yc,D:H/(2*s*TAN),ch}};
 if(o==='me')return fit(h.ch.x-1.5,h.ch.x+1.5,3.1,1.5,h.ch.z,h.ch);
 if(o==='car')return fit(3.3,gC.n?Math.min(17.5,9.3+gC.n*2.95):9.6,4.6,2.6,1,{x:3.1,z:2.4});
 return cat==='yd'?fit(-8.6,8.6,Math.min(top,9),4.6,1,{x:1,z:4.4}):fit(-4.4,8.7,top+.4,3.4,0,{x:1.9,z:2.2})}
let cat='fl';
function draw(){const el=document.getElementById('car'),on=K.view==='house'&&!el.hidden&&Z()?.me;
 if(!on){if(was){was=0;const q=DG.me();if(q){q.G.visible=false;DG.kit.root.add(q.G)}}return false}
 if(!S)build();if(!was){was=1;cur=null;yaw=yawT=0;sync()}
 const cv=ren.domElement,W=cv.clientWidth||innerWidth,H=cv.clientHeight||innerHeight,a=shot(W,H),k=W+'x'+H;if(!cur||szK!==k){szK=k;cur={...a,ch:null};chr={...a.ch}}
 for(const n of['x','z','s','X0','Y0','yc'])cur[n]+=(a[n]-cur[n])*.12;for(const n of['x','z'])chr[n]+=(a.ch[n]-chr[n])*.14;yaw+=(yawT-yaw)*.15;spin+=(spinT-spin)*.2;
 const D=H/(2*cur.s*TAN);cam.aspect=W/H;cam.position.set(cur.x+Math.sin(yaw)*D,cur.yc,cur.z+Math.cos(yaw)*D);cam.rotation.set(0,yaw,0);cam.setViewOffset(W,H,W/2-cur.X0,H/2+cur.yc*cur.s-cur.Y0,W,H);S.sky.position.copy(cam.position);
 const q=DG.me();if(q){if(q.G.parent!==S)S.add(q.G);q.G.visible=true;q.C.visible=true;q.z=0;const t=X.time();q.pose=hey>t?'wave':tab==='me'?'idle':'hips';q.mood=hey>t?'happy':Z().fx?.eye>0?'sorry':'smirk';DG.kit.pose(q,.14);q.G.position.set(chr.x,.03,chr.z);q.G.rotation.set(0,Math.atan2(cam.position.x-chr.x,cam.position.z-chr.z)+(tab==='me'?spin:.12),0);q.sh.visible=true}
 ren.render(S,cam);return true}

/* ==================== 按鈕和裝修清單 ==================== */
const css=document.createElement('style');css.textContent=`#car.hm{background:none;padding:0;overflow:hidden;display:block;touch-action:none}#car.hm>*{position:absolute}
#car .hzt{left:10px;right:10px;top:calc(8px + var(--st));display:flex;justify-content:space-between;align-items:center;pointer-events:none}#car .hzt>*{pointer-events:auto}#car .hzt button{min-height:44px;padding:0 14px;background:var(--paper);color:var(--ink);border:3px solid var(--ink);border-radius:14px;font-weight:900;font-size:16px;box-shadow:0 3px 0 var(--ink)}#car .hzt .mo{color:var(--ink)}
#car .hzs{left:0;right:0;top:calc(62px + var(--st));display:flex;justify-content:center;gap:10px;padding:0 10px;pointer-events:none}#car .hzs button{pointer-events:auto;position:relative;width:min(182px,47vw);height:104px;background:none;color:var(--ink);font-weight:900;font-size:22px;line-height:1.2;padding:22px 12px 0;animation:hzf 5s ease-in-out infinite alternate}#car .hzs button+button{animation-delay:-2.5s}#car .hzs svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1;overflow:visible}#car .hzs small{display:block;font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#car .hzs button:active svg path{fill:var(--sun)}@keyframes hzf{to{transform:translateY(7px)}}@media(prefers-reduced-motion:reduce){#car .hzs button{animation:none}}
#car .hzb{left:12px;right:12px;margin:auto;bottom:calc(14px + var(--sb));width:min(520px,calc(100% - 24px));display:grid;grid-template-columns:repeat(3,1fr);gap:9px}#car .hzb button{min-height:62px;background:var(--paper);color:var(--ink);border:3px solid var(--ink);border-radius:16px;box-shadow:0 4px 0 var(--ink);font-weight:900;font-size:18px}#car .hzb button:active{transform:translateY(3px);box-shadow:none}
#car .hzp{left:0;right:0;bottom:0;height:50%;background:var(--paper);color:var(--ink);border-top:4px solid var(--ink);border-radius:22px 22px 0 0;display:grid;grid-template-rows:auto auto 1fr auto;gap:8px;padding:10px 12px calc(10px + var(--sb))}#car .hzp header{display:flex;justify-content:space-between;align-items:center;gap:8px}#car .hzp header button{min-height:44px;padding:0 16px;border:3px solid var(--ink);border-radius:12px;background:var(--sun);font-weight:900;font-size:16px}
#car .hzp .tb{grid-template-columns:repeat(var(--n),1fr)}#car .hzp .tb button{font-size:14px;line-height:1.15}#car .hzl{overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;align-content:start;grid-auto-rows:max-content;padding:2px 2px 6px}#car .hzl h4{grid-column:1/-1;margin:2px 0 -2px;font-size:15px;font-weight:900}#car .hzl button{min-height:62px;padding:5px;border:3px solid var(--ink);border-radius:14px;background:#fff;font-weight:900;font-size:16px;line-height:1.25;color:var(--ink)}#car .hzl small{display:block;font-size:13px;font-weight:700}#car .hzl button[aria-pressed=true]{background:var(--sun)}#car .hzl button.pv{outline:4px solid var(--red);outline-offset:-1px}#car .hzl u{display:block;height:22px;margin:0 6px 3px;border:2px solid var(--ink);border-radius:8px}
#car .hzy{min-height:0}#car .hzy .big{min-height:52px;font-size:18px}#car .hzy .big:disabled{background:#c3cdd6;color:var(--ink);text-shadow:none}#car .hzy p{text-align:center;font-size:14px;font-weight:700}
@media(orientation:landscape){#car .hzp{left:auto;top:0;height:auto;width:min(430px,47vw);border:0;border-left:4px solid var(--ink);border-radius:22px 0 0 22px;padding-top:calc(10px + var(--st));padding-right:max(12px,env(safe-area-inset-right,0px))}#car.hmo .hzt{right:calc(min(430px,47vw) + 10px)}}
@media(orientation:landscape) and (max-height:560px){#car .hzs{top:calc(4px + var(--st));justify-content:space-between;padding:0 max(120px,16vw);gap:20px}#car .hzs button{width:158px;height:84px;font-size:19px;padding-top:16px}#car .hzb{width:min(420px,56%);bottom:calc(8px + var(--sb))}#car .hzb button{min-height:46px;font-size:16px}#car .hzp{gap:5px}#car .hzl button{min-height:52px}#car .hzy .big{min-height:44px;font-size:16px}}
#car.sch>.box{order:1}#car.sch>.mt{order:2}#car.sch>.link{order:3}`;document.head.append(css);
const cloud=(d,t,s)=>`<button data-hzgo="${d}"><svg viewBox="0 0 182 104" preserveAspectRatio="none" aria-hidden="true"><path d="M34 94C10 94 4 78 6 66C8 54 20 48 30 50C28 30 46 20 62 26C70 8 104 4 114 24C132 14 152 28 150 46C168 44 180 56 177 72C175 86 164 94 150 94Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>${t}<small>${s}</small></button>`;
function sky(){const z=Z(),g=z.G&&z.G.k!=='pk'?'比賽打到一半':'';if(z.stage==='hs'){K.cup().ready();const e=K.cup().end();return cloud('sch','去學校',z.wk&&!z.G?'放學後練拳':'隊友和成績')+cloud('park','去球場',z.G?'比賽打到一半':z.wk?'打野團':e?'這一年打完了':'對'+K.SC[K.cup().opp()].s)}
 if(z.stage==='ret')return cloud('','翻相簿','你的生涯回顧');if(z.stage==='pro')return cloud('park','去球場',g||`職棒第 ${z.py} 季`);
 return({iv:cloud('','去見球探','他們在等你'),draft:cloud('','去選秀大會','穿好看一點'),signed:cloud('','去球隊報到','第一天上班'),try:cloud('','去測試會','記得帶手套')})[z.stage]||cloud('','出門','')}
const price=(p,own)=>own?'已經有了':p?p+' 萬':'免費';
function tile(s,id,n,p,own,on,c){const v=pv&&pv.s===s&&String(pv.id)===String(id);return`<button data-hzi="${s}:${id}" aria-pressed="${!!on}" class="${v?'pv':''}">${c?`<u style="background:${c}"></u>`:''}${n}<small>${on?'使用中':price(p,own)}</small></button>`}
function list(){const h=hm(),z=Z(),W=K.P0.wears();if(tab==='car')return`<h4>腳踏車的顏色</h4>`+BIKE.map(([n,c],i)=>tile('bk',i,n,0,0,h.bk===i,c)).join('')+'<h4>停在車庫裡的車</h4>'+tile('car','','腳踏車',0,1,!z.eq?.car)+K.P0.garage().map(k=>{const x=W[k];return tile('car',k,x[1],x[2],z.own?.[k],z.eq?.car===k)}).join('');
 if(tab==='me')return WEAR.map(([s,n])=>`<h4>${n}</h4>`+Object.values(W).filter(x=>x[4]===s).map(x=>tile(s,x[0],x[1],x[2],z.own?.[x[0]],z.eq?.[s]===x[0])).join('')).join('');
 return HOUSE.find(x=>x[0]===cat)[2].map(([id,n,p,c])=>tile(cat,id,n,p,h.own[cat+':'+id]||cat==='fl'&&id<h.fl,cat==='yd'?h.yd[id]:h[cat]===id,c)).join('')}
function buyBar(){if(!pv)return`<p>${rich()?'點一下先看樣子，喜歡再買。':'打進職棒領到獎金，就能慢慢裝修。先點來看看樣子。'}</p>`;const p=cost();return rich()?`<button class="big" data-hzbuy ${money()<p?'disabled':''}>${money()<p?`還差 ${p-money()} 萬`:`買下「${pvN()}」　${p} 萬`}</button>`:`<button class="big" disabled>打進職棒再來買，${p} 萬</button>`}
const cost=()=>pv.s in DEF||pv.s==='yd'?item(pv.s,pv.id)[2]:K.P0.wears()[pv.id][2],pvN=()=>pv.s in DEF||pv.s==='yd'?item(pv.s,pv.id)[1]:K.P0.wears()[pv.id][1];
function html(){const T2={house:'裝修房子',car:'車庫',me:'打扮自己'},mo=rich()?`<span class="mo">存款 ${money()} 萬</span>`:'<span></span>';
 if(tab)return`<div class="hzt">${mo}</div><div class="hzp" role="group" aria-label="${T2[tab]}"><header><h3>${T2[tab]}</h3><button data-hzt="">好了</button></header>${tab==='house'?`<div class="tb" style="--n:5">${HOUSE.map(([k,n])=>`<button data-hzc="${k}" aria-pressed="${k===cat}">${n.replace('顏色','<br>顏色').replace('樣式','<br>樣式')}</button>`).join('')}</div>`:'<span></span>'}<div class="hzl">${list()}</div><div class="hzy">${buyBar()}</div></div>`;
 return`<div class="hzt"><button data-exit>回首頁</button>${mo}</div><div class="hzs">${sky()}</div><div class="hzb">${Object.entries(T2).map(([k,n])=>`<button data-hzt="${k}">${n}</button>`).join('')}</div>`}
function re(){const l=document.querySelector('#car .hzl'),y=l?.scrollTop||0;K.render();const n=document.querySelector('#car .hzl');if(n)n.scrollTop=y}
/* 點一格：有的、免費的直接換上，要錢的先試看 */
function choose(s,id){const h=hm(),z=Z(),wear=!(s in DEF)&&s!=='yd';if(s==='bk'){h.bk=+id;pv=null}
 else if(wear){if(!id||z.own?.[id]){pv=null;z.eq||={};z.eq[s]=z.eq[s]===id&&s!=='car'?'':id;if(rich())K.dress()}else pv=pv?.id===id?null:{s,id}}
 else{const t=item(s,id),v=t[0],own=!t[2]||h.own[s+':'+v]||s==='fl'&&v<h.fl;if(!own)pv=pv&&pv.s===s&&pv.id===v?null:{s,id:v};else{pv=null;if(s==='yd')h.yd[v]=h.yd[v]?0:1;else h[s]=v;if(s==='fl')for(const x of item0('fl'))if(x[0]<=Math.max(v,h.mx||1))h.own['fl:'+x[0]]=1}}
 K.save();sync();re()}
const item0=k=>HOUSE.find(x=>x[0]===k)[2];
function buy(){if(!pv||!rich())return;const p=cost(),z=Z(),h=hm();if(money()<p)return;const{s,id}=pv;z.money-=p;if(s in DEF||s==='yd'){h.own[s+':'+id]=1;if(s==='yd')h.yd[id]=1;else{if(s==='fl')for(const x of item0('fl'))if(x[0]<=id)h.own['fl:'+x[0]]=1;h[s]=id}}else{z.own[id]=1;z.eq[s]=id;K.dress()}
 pv=null;sfx('throw');X.cheer(1);hey=X.time()+2;K.save();sync();re()}
function click(d,has){if(has('hzgo')){tab='';pv=null;K.sch=d.hzgo==='sch';K.go(K.home0())}
 else if(has('hzh')){tab='';pv=null;K.go('house')}else if(has('hzt')){tab=d.hzt;pv=null;yawT=0;spinT=.12;sync();K.render(1)}else if(has('hzc')){cat=d.hzc;pv=null;sync();K.render(1)}
 else if(has('hzi')){const i=d.hzi.indexOf(':');choose(d.hzi.slice(0,i),d.hzi.slice(i+1))}else if(has('hzbuy'))buy();else return;return 1}
/* 拖曳看旁邊，打扮時轉自己，點自己會揮手 */
let drag=null;const el=document.getElementById('car');
el.addEventListener('pointerdown',e=>{if(K.view!=='house'||e.target!==el)return;drag={x:e.clientX,m:0,y0:yawT,s0:spinT};el.setPointerCapture(e.pointerId)});
el.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.abs(d));if(tab==='me')spinT=drag.s0+d*.012;else yawT=cl(drag.y0-d*.003,-.5,.5)});
for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>{if(drag&&drag.m<6)hey=X.time()+2;drag=null});
return{draw,html,click,open(){tab='';pv=null},hm,get S(){return S},now}};
