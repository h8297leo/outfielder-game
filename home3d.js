/* 家門口的 3D 場景：房子、車庫、車、院子、學校、球場，跟比賽裡的人物同一種粗線卡通。由 house.js 建立，要畫什麼也由它決定。
   自己一個場景，不動到球場。單位是公尺，x 往右，y 往上，z 往玩家 */
window.makeHome3D=function({K,X,WALL,ROOF,BIKE,PAL}){
const{T,ren,bake,at,sph,tex,flat,dome,cl}=X,{INK}=K,Z=()=>K.Z;
let S=null,cam,gH,gG,gY,gC,gX,gS,kS='',gM=null,kX='',kM='',kH='',kG='',kY='',kC='',top=5,cur=null,chr=null,szK='',font=0,dog,bk,gf,yd;
const box=(w,h,d,x,y,z)=>at(new T.BoxGeometry(w,h,d),x,y,z),cyl=(r,h,x,y,z,r2=r,n=16)=>at(new T.CylinderGeometry(r2,r,h,n),x,y,z),
 rod=(a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),7);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));const m=A.add(B).multiplyScalar(.5);return at(g,m.x,m.y,m.z)},
 poly=(P,d,b=0)=>{const s=new T.Shape();P.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!b,bevelSize:b,bevelThickness:b,bevelSegments:2});return g.translate(0,0,-d/2)},
 // 側面輪廓（前後、高度）往左右長出寬度，車子用
 side=(P,w,b=.07)=>poly(P,w-b*2,b).rotateY(-Math.PI/2),
 wheel=(x,y,z,r,w=.26)=>[[at(new T.CylinderGeometry(r,r,w,18).rotateZ(Math.PI/2),x,y,z),'#2a323c'],[at(new T.CylinderGeometry(r*.5,r*.5,w+.04,12).rotateZ(Math.PI/2),x,y,z),'#dfe7ec']];
const LW=.12;// 房子和車子的線要比人物粗，遠看才會一樣粗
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
 const F=[];for(let i=-15;i<=18;i++)F.push([box(.7,1.25,.12,i*1.15,.62,-8),'#fffdf2'],[at(new T.ConeGeometry(.495,.35,4).rotateY(Math.PI/4).scale(1,1,.17),i*1.15,1.42,-8),'#fffdf2']);F.push([box(39,.16,.1,1.7,.85,-7.9),'#e8dfc8']);bake(F,.07,S);
 const TR=(x,z,s)=>[[cyl(.28*s,2*s,x,s,z),'#9a6238'],[at(sph(1.35*s),x,2.9*s,z),'#3fa650'],[at(sph(1*s),x-.9*s,2.4*s,z+.2),'#4cb85c'],[at(sph(1*s),x+.9*s,2.5*s,z+.1),'#36974a']];
 bake([...TR(-7.2,-10.5,1.25),...TR(-14,-13,1.5),...TR(11.6,-11,1.35),...TR(18,-12,1.2),...TR(-20,-9,1.3),...TR(25,-14,1.6)],.1,S);
 bake([[at(sph(30).scale(1.7,.42,.6),-48,-1,-105),'#7ccf86',1],[at(sph(30).scale(1.9,.5,.6),12,-1,-125),'#8fd99a',1],[at(sph(30).scale(1.6,.38,.6),66,-1,-105),'#7ccf86',1]],.01,S);
 // 遠處：左邊學校、右邊球場
 const W=[];for(let i=0;i<5;i++)for(let j=0;j<2;j++)W.push([box(1.7,1.5,.2,-8+i*4,3+j*3.4,4.1),'#8fd0f2',1]);
 const sc=bake([[box(20,8,8,0,4,0),'#ffe9c9'],[box(21,.8,9,0,8.3,0),'#d9705a'],[box(5,12,8.6,0,6,0),'#fff3dc'],[at(new T.ConeGeometry(4.2,3,4).rotateY(Math.PI/4),0,13.4,0),'#d9705a'],[at(new T.CylinderGeometry(1.3,1.3,.3,20).rotateX(Math.PI/2),0,9.6,4.5),'#ffffff'],[box(.18,1,.1,0,10,4.75),INK,1],[box(.8,.18,.1,.35,9.6,4.75),INK,1],...W],.28,S);sc.position.set(-25,0,-60);
 const L=[];for(const x of[-13,13])L.push([cyl(.35,17,x,8.5,-3),'#e8eef2'],[box(6,3,.6,x,18,-3),'#fffbe0'],[box(6.4,.4,.8,x,16.4,-3),'#8ea1ae']);
 const st=bake([[at(new T.CylinderGeometry(14,11,7,30,1,true),0,3.5,0),'#2b5fb0'],[at(new T.TorusGeometry(14,.6,8,36).rotateX(Math.PI/2),0,7,0),'#ffd23e'],[cyl(11.4,.5,0,.4,0),'#ff5a45'],...L],.28,S);st.position.set(31,0,-62);
 gH=new T.Group();gG=new T.Group();gY=new T.Group();gC=new T.Group();gX=new T.Group();gS=new T.Group();S.add(gH,gG,gY,gC,gX,gS);bk=window.makeBikes({X,S,bike:bikeP,sign});gf=window.makeGifts({K,X,S,sign,rod,busP:cap=>CARS.car3({cap})});yd=window.makeYard({K,X,S,sign,rod});gf.feed(yd.feed);dog=window.makeDog({K,X,S,bk,gf,yd})}
// 棒球的紅縫線，r 是球的半徑
const seam=(r,x,y,z)=>{const q=[];for(let i=0;i<60;i++){const t=i/60*Math.PI*2;q.push(new T.Vector3(.75*Math.cos(t)+.25*Math.cos(3*t),.75*Math.sin(t)-.25*Math.sin(3*t),.866*Math.sin(2*t)).multiplyScalar(r*1.004))}return at(new T.TubeGeometry(new T.CatmullRomCurve3(q,true),90,r*.045,6,true).rotateX(.5).rotateY(.55),x,y,z)};
const FH=2.7,RF=window.makeRoofs({T,at,sph,box,cyl,rod,poly,seam,INK});
function mkHouse(o){const c=WALL[o.wc][1],r=ROOF[o.rc][1],P=[],wh='#fffdf2',gl='#8fd4f5';wipe(gH);
 const win=(x,y,z,w=1.35,h=1.25)=>P.push([box(w+.28,h+.28,.16,x,y,z),wh],[box(w,h,.2,x,y,z+.02),gl,1],[box(.09,h,.24,x,y,z+.02),wh,1],[box(w,.09,.24,x,y,z+.02),wh,1]);
 let w=7.4;for(let i=0;i<o.fl;i++){w=7.4-i*.42;const y=i*FH,d=5-i*.2,f=-i*.1;P.push([box(w,FH,d,0,y+FH/2,-2.5),c],[box(w+.24,.22,d+.24,0,y+FH,-2.5),wh]);
  if(!i){P.push([box(1.45,2.15,.16,-1.3,1.08,.03),wh],[box(1.15,1.95,.2,-1.3,.98,.06),'#b0602f'],[at(sph(.08),-.9,1,.2),'#ffd23e'],[box(1.9,.18,.9,-1.3,.09,.4),'#d8cdb4'],[box(2.1,.16,1.1,-1.3,2.42,.5),r],[box(7.5,.3,5.1,0,.15,-2.5),'#c9b894']);win(1.6,1.5,.03,1.9)}
  else{for(const x of[-1.75,1.75])win(x,y+1.42,f+.03);if(i%2)P.push([box(3.1,.16,.95,0,y+.3,f+.4),wh],...[-1.5,-1,-.5,0,.5,1,1.5].map(x=>[box(.09,.75,.09,x,y+.7,f+.82),wh]),[box(3.2,.1,.14,0,y+1.1,f+.82),r],[box(.95,1.75,.18,0,y+1.25,f+.03),wh],[box(.72,1.55,.22,0,y+1.18,f+.05),gl,1])}}
 const y=o.fl*FH+.1,h=w/2;let up=2.4,an=[0,y+3.14,-2.6];const Q=[],rn=o.gift.ring;// 屋頂另外一組，才能被冠軍戒指壓歪。an 是戒指套在哪裡
 if(o.rf==='gable'){Q.push([at(poly([[-h-.55,0],[h+.55,0],[0,2.35]],5.9),0,y,-2.45),r],[at(poly([[-h+.3,.12],[h-.3,.12],[0,1.95]],.1),0,y,.52),c,1],[at(new T.CylinderGeometry(.42,.42,.14,20).rotateX(Math.PI/2),0,y+.85,.6),wh],[at(new T.CylinderGeometry(.3,.3,.18,20).rotateX(Math.PI/2),0,y+.85,.62),gl,1],[box(.75,1.7,.75,h*.55,y+1.7,-3.2),'#b5583f'],[box(.95,.22,.95,h*.55,y+2.6,-3.2),wh]);up=2.8;an=[h*.55,y+1.75,-3.2]}
 if(o.rf==='flat'){Q.push([box(w+.5,.25,5.3,0,y+.05,-2.5),r]);for(let i=0;i<=8;i++)Q.push([box(.1,.85,.1,-h+i*w/8,y+.55,-.05),wh]);Q.push([box(w+.2,.12,.16,0,y+1,-.05),wh],[box(.12,.12,4.9,-h,y+1,-2.5),wh],[box(.12,.12,4.9,h,y+1,-2.5),wh],[cyl(.06,2.3,1.6,y+1.2,-2),wh],[at(new T.ConeGeometry(1.5,.7,10),1.6,y+2.4,-2),r],[box(1.5,.2,.7,-1.4,y+.7,-1.6),'#ffd23e'],[box(.2,.9,.7,-2.1,y+1,-1.6),'#ffd23e']);up=2.9;an=[-.2,y+.75,-3.2];if(rn>2)Q.push([box(.75,2,.75,an[0],y+1,an[2]),'#b5583f'],[box(.95,.22,.95,an[0],y+2,an[2]),wh])}
 if(o.rf==='castle'){Q.push([box(w+.4,.5,5.4,0,y+.2,-2.5),c]);for(let i=0;i<6;i++)Q.push([box(w/11,.6,.5,-h+.35+i*(w-.7)/5,y+.7,.0),c]);for(const x of[-h,h])Q.push([cyl(.95,3.1,x,y+.6,-.4),c],[at(new T.ConeGeometry(1.25,1.9,18),x,y+3.1,-.4),r],[box(.32,.75,.2,x,y+1.1,.52),INK,1]);Q.push([cyl(1.15,2.6,0,y+1.5,-2.8),c],[at(new T.ConeGeometry(1.5,2.1,18),0,y+3.85,-2.8),r],[cyl(.05,1.2,0,y+5.3,-2.8),wh],[box(.95,.55,.06,.5,y+5.6,-2.8),'#ffd23e']);up=6;an=[h,y+3.05,-.4]}
 if(o.rf==='dome'){const D=g=>at(g.scale(h+.3,2.7,2.95),0,y+.45,-2.5);Q.push([at(new T.CylinderGeometry(1,1,.55,30).scale(h+.5,1,3.05),0,y+.2,-2.5),wh],[D(new T.SphereGeometry(1,30,12,0,7,0,Math.PI/2)),r]);for(let i=0;i<6;i++)Q.push([D(new T.TorusGeometry(1.005,.018,6,30,Math.PI).rotateY(i*Math.PI/6)),wh,1]);Q.push([at(new T.SphereGeometry(.45,14,8),0,y+3.2,-2.5),wh]);up=3.7}
 if(o.rf==='cap'){Q.push([at(new T.SphereGeometry(1,30,14,0,7,0,Math.PI/2).scale(h+.15,3,2.8),0,y+.1,-2.7),r],/* 帽簷往前斜下來，從門口才看得出來 */[at(new T.CylinderGeometry(1,1,.24,30,1,false,-Math.PI/2,Math.PI).scale(h*.86,1,2.5).rotateX(.3),0,y+.34,-.3),r],[at(sph(.32),0,y+3.15,-2.7),r]);for(let i=0;i<3;i++)Q.push([at(new T.TorusGeometry(1.004,.012,6,30,Math.PI).rotateY(i*Math.PI/3+.52).scale(h+.15,3,2.8),0,y+.1,-2.7),wh,1]);up=3.6}
 // 其他造型在 roofs.js
 const rf=RF[o.rf]?.({w,h,y,c,r,sign});if(rf){Q.push(...rf.Q);up=rf.up;an=rf.an}
 const gR=new T.Group(),gI=new T.Group(),k=gf.stackN(rn);gR.position.set(0,y,-2.5);gI.position.set(0,-y,2.5);if(o.gift.tilt)gR.rotation.z=-.1;gR.add(gI);gH.add(gR);gf.roof(gI,an,rn);
 top=Math.max(y+up,k?an[1]+k*.25+(rn>8?1.5:.4):0);bake(P,LW,gH,1);bake(Q,LW,gI,1);if(rf?.add)gI.add(...rf.add);
 if(o.rf==='cap'){const k=K.kit(),m=sign(1.9,1.9,(g,W,H)=>{g.font='900 190px Huninn,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=30;g.strokeStyle=INK;g.strokeText(k.l,W/2,H/2+8);g.fillStyle='#fff';g.fillText(k.l,W/2,H/2+8)});m.position.set(0,y+1.6,-.18);m.rotation.x=-.5;gI.add(m)}}
function mkGarage(o){const c=WALL[o.wc][1],r=ROOF[o.rc][1],wh='#fffdf2';wipe(gG);const x=6.2;
 bake([[box(.3,3.1,5,x-2.25,1.55,-2.3),c],[box(.3,3.1,5,x+2.25,1.55,-2.3),c],[box(4.6,3.1,.3,x,1.55,-4.7),'#8d9aa5'],[box(4.8,.62,.34,x,2.95,.12),c],[box(5.2,.3,5.6,x,3.38,-2.25),r],[box(3.9,.32,.2,x,2.55,.05),'#dfe7ec'],[box(3.9,.08,.24,x,2.55,.06),'#9fb0bc',1],
  // 牆上的工具架、輪胎和球棒
  [box(2,.12,.4,x-.6,1.95,-4.4),'#b0602f'],[box(.4,.4,.3,x-1.2,2.2,-4.4),'#ff5a45'],[box(.3,.55,.3,x-.6,2.28,-4.4),'#ffd23e'],[at(new T.TorusGeometry(.36,.14,8,18),x+1.35,2,-4.4),'#2a323c'],[rod([x+1.75,.1,-3.6],[x+1.95,1.4,-4.3],.07),'#e0b070']],LW*.85,gG,1);
 const no=Z().me.no,m=sign(.95,.95,(g,W)=>{g.fillStyle='#fffdf2';g.strokeStyle=INK;g.lineWidth=16;g.beginPath();g.arc(W/2,W/2,W/2-12,0,7);g.fill();g.stroke();g.font='900 128px Huninn,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.fillText(no,W/2,W/2+8)});m.position.set(x,3.02,.64);gG.add(m)}
/* 車子：車頭朝 +z。bake 出來的群組，r 是停的角度。cc 是玩家換的顏色，沒換就用原本的 */
const cc=(o,k,c)=>PAL[o.cc?.[k]]?.[1]||c;
// 腳踏車：c 車身、b 籃子、r 輪胎的顏色。獎品腳踏車（bikes.js）也用這個
const bikeP=(c,b='#d9a35c',r='#2a323c')=>{const w=.62,P=[];for(const z of[-.85,.85])P.push([at(new T.TorusGeometry(w-.05,.075,8,26).rotateY(Math.PI/2),0,w,z),r],[at(new T.CylinderGeometry(.09,.09,.16,10).rotateZ(Math.PI/2),0,w,z),'#dfe7ec'],...[0,1,2].map(i=>{const a=i*Math.PI/3,s=Math.sin(a)*.54,k=Math.cos(a)*.54;return[rod([0,w-s,z-k],[0,w+s,z+k],.014),'#b9c6cf',1]}));
  const A=[0,w,-.85],B=[0,.58,-.1],C=[0,1.36,-.32],D=[0,1.34,.52],E=[0,w,.85];for(const[a,b]of[[A,B],[A,C],[B,C],[C,D],[B,D]])P.push([rod(a,b,.055),c]);P.push([rod(D,E,.05),'#dfe7ec'],[rod(D,[0,1.68,.46],.045),'#dfe7ec'],[rod([-.42,1.7,.36],[.42,1.7,.36],.045),INK],[box(.3,.13,.5,0,1.5,-.38),INK],[box(.5,.36,.4,0,1.3,.92),b],[at(sph(.13),-.1,1.52,.9),'#ffffff'],[rod([.12,1.4,.95],[.2,2.15,.75],.05),'#e0b070']);return P};
const CARS={
 bike:o=>bikeP(BIKE[o.bk][1]),
 car1:o=>[...wheel(0,.42,-.85,.42,.24),...wheel(0,.42,.95,.42,.24),[side([[-1.15,.6],[-1.2,1.05],[-.2,1.12],[.05,.62],[.45,.55],[.78,1.55],[.95,1.5],[.85,.45],[-.2,.4]],.62),cc(o,'car1','#36b0a0')],[at(sph(.3).scale(1,.35,1.7),0,1.2,-.62),INK],[at(sph(.2),0,1.5,.95),'#fff6b8'],[rod([-.45,1.75,.72],[.45,1.75,.72],.05),INK],[at(sph(.34).scale(1,.9,1),0,1.55,-.65),'#ff5a45']],
 car2:o=>car(cc(o,'car2','#8fb7c9'),{patch:'#d98b5a'}),
 car4:o=>[...axle(.42),[side([[-1.75,.45],[-1.8,1],[-1.1,1.12],[.5,1.1],[1.6,.98],[1.75,.5]],2.1),cc(o,'car4','#ff7f6b')],[box(1.7,.35,1.5,0,1.1,-.35),'#fff3dc'],[box(1.6,.75,.28,0,1.35,-1),'#fff3dc'],[at(poly([[-.9,0],[.9,0],[.78,.6],[-.78,.6]],.08).rotateX(-.35),0,1.1,.5),'#bfe9fb'],[at(new T.TorusGeometry(.2,.04,6,16).rotateX(-.4),-.42,1.4,.18),INK],...lamps(.8,1.7)],
 car5:o=>[...axle(.45,-1.25,1.35),[side([[-2.1,.45],[-2.1,2.75],[1.05,2.75],[1.25,2],[2,1.45],[2.05,.45]],2.2),cc(o,'car5','#fffdf2')],[side([[-2.13,.95],[-2.13,1.3],[1.99,1.3],[2.08,.95]],2.24,.02),o.cc?.car5?'#fffdf2':'#ff9d2e',1],[at(poly([[-.88,0],[.88,0],[.8,.62],[-.8,.62]],.1).rotateX(-.75),0,1.5,1.88),'#8fd4f5'],[side([[-1.7,1.6],[-1.7,2.3],[-.6,2.3],[-.6,1.6]],2.28,.02),'#8fd4f5',1],[box(1.9,.22,1.6,0,2.92,-.6),'#8ea1ae'],...lamps(.85,2.08)],
 car6:o=>[...axle(.42),[side([[-1.95,.4],[-2,1],[-1.2,1.05],[-.5,1.5],[.25,1.48],[.95,.95],[2.05,.62],[2.1,.35]],2.15),cc(o,'car6','#e8281c')],[at(poly([[-.85,0],[.85,0],[.68,.7],[-.68,.7]],.08).rotateX(-.92),0,1.05,1),'#26313c'],[side([[-.75,1.08],[-.4,1.38],[.2,1.36],[.6,1.05]],2.2,.02),'#26313c',1],[box(2.2,.1,.45,0,1.55,-1.85),'#26313c'],...[-.75,.75].map(x=>[box(.1,.5,.2,x,1.28,-1.85),'#26313c']),[box(.5,.05,1.3,0,.94,1.35).rotateX(0),PAL[o.cc?.car6]?.[0]==='黃色'?'#fffdf2':'#ffd23e',1],...lamps(.72,1.95,.13)],
 car3:o=>{const c=cc(o,'car3',o.cap||K.kit().cap),P=[...axle(.5,-1.5,1.6),[side([[-2.7,.45],[-2.7,2.8],[2.55,2.8],[2.75,2.4],[2.8,.45]],2.4,.12),c],[box(2,1.05,.12,0,2,2.82),'#bfe9fb'],[box(1.7,.3,.14,0,2.68,2.66),'#ffd23e'],...lamps(.85,2.86)];for(let i=0;i<4;i++)P.push([box(2.5,.75,.95,0,2.05,-2+i*1.18),'#bfe9fb',1]);P.push([box(2.47,.2,5.2,0,1.25,.05),PAL[o.cc?.car3]?.[0]==='白色'?'#ff9d2e':'#fffdf2',1]);return P}};
const lamps=(x,z,r=.17)=>[-x,x].flatMap(q=>[[at(new T.CylinderGeometry(r,r,.12,14).rotateX(Math.PI/2),q,.85,z),'#fff6b8']]),axle=(r,a=-1.1,b=1.15)=>[-1,1].flatMap(s=>[...wheel(s*.95,r,a,r),...wheel(s*.95,r,b,r)]);
function car(c,o){return[...axle(.42),[side([[-1.85,.45],[-1.85,1.15],[-1.5,1.2],[-1.15,1.95],[.35,1.95],[.8,1.2],[1.75,1.08],[1.85,.45]],2.1),c],[at(poly([[-.84,0],[.84,0],[.72,.62],[-.72,.62]],.08).rotateX(-.56),0,1.29,.88),'#bfe9fb'],[side([[-1.2,1.28],[-1,1.8],[.25,1.8],[.55,1.28]],2.15,.02),'#bfe9fb',1],[box(2.14,.6,.95,0,.85,-.2),o.patch,1],[box(1.9,.18,.16,0,.5,1.9),'#dfe7ec'],...lamps(.75,1.82)]}
/* 立體停車塔：地上停 ROW 台，再多的兩台一層往上疊（超過 6 台改三台一層），每一層照最高的那台留高度。回傳下一個車位在哪裡 */
const ROW=3,TS=.68,TW=3.2;let towH=0;
function tower(L,x0,put){const P=[],N=L.length>6?3:2,mx=x0+TW*N/2,st='#8ea1ae',ye='#ffcf3a',z0=-1.2,d=1.85,X=Array.from({length:N+1},(_,i)=>x0+i*TW);let y=.12;
 const deck=y=>P.push([box(TW*N+.3,.2,d*2+.2,mx,y,z0),'#c3cdd6'],[box(TW*N+.36,.24,.12,mx,y,z0+d+.1),ye]);deck(.06);
 for(let i=0;i<L.length;i+=N){let hi=0;L.slice(i,i+N).forEach((k,j)=>{const g=put(k,x0+TW*(j+.5),z0,k==='bike'?1.2:Math.min(.3,TURN[k]||.12));g.scale.setScalar(TS);g.position.y=y+.06;hi=Math.max(hi,new T.Box3().setFromObject(g).max.y)});y=hi+.3;deck(y);y+=.1}
 for(const x of X)for(const s of[-1,1])P.push([box(.2,y,.2,x,y/2,z0+s*d),st]);
 P.push([box(2.9,.95,.3,mx,y+.75,z0+d-.1),'#2b5fb0'],...[-1,1].map(s=>[box(.16,.4,.16,mx+s*.9,y+.15,z0+d-.1),st]));bake(P,.07,gC,1);
 const m=sign(2.7,.8,(g,W,H)=>{g.font=`${H*.72}px Huninn,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fffdf2';g.fillText('停車塔',W/2,H/2+4)},384);m.position.set(mx,y+.75,z0+d+.07);gC.add(m);towH=y+1.4;return x0+TW*N+1.8}
const TURN={bike:1.05,car1:.75},NC=window.makeCars({T,K,at,sph,box,cyl,rod,poly,side,wheel,axle,lamps,sign,seam,car}),PK=NC.PARK;for(const k in PK){TURN[k]=PK[k].r;CARS[k]=o=>NC.CARS((i,c)=>cc(o,i,c),(i,n)=>PAL[o.cc?.[i]]?.[0]===n)[k]()}
const carG=(k,o,w,par)=>{const P=CARS[k](o),g=bake(P,w,par,1);if(P.add)g.add(...P.add);return g};
/* 拍一張車子的照片給球員卡，背景透明，顏色跟車庫裡的一樣 */
let pS,pC;function photo(k,o,px=440){if(!CARS[k])return null;if(!pS){pS=new T.Scene();pS.add(new T.HemisphereLight('#ffffff','#c8d6e0',1.7));const l=new T.DirectionalLight('#fff6dc',2);l.position.set(-3,6,6);pS.add(l);pC=new T.PerspectiveCamera(22,1,.1,80)}
 const g=carG(k,o,.07,pS);g.rotation.y=.62;const b=new T.Box3().setFromObject(g),m=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3()),r=Math.max(z.x,z.y)*.54+.15;pC.position.set(m.x,m.y+2.4,m.z+r/Math.tan(11*Math.PI/180)+z.z*.3);pC.lookAt(m);
 const size=ren.getSize(new T.Vector2()),d=ren.getPixelRatio(),e=Math.min(px/d,size.x,size.y),ca=ren.getClearAlpha();ren.setClearAlpha(0);ren.setScissorTest(true);ren.setScissor(0,0,e,e);ren.setViewport(0,0,e,e);ren.render(pS,pC);ren.setScissorTest(false);ren.setViewport(0,0,size.x,size.y);ren.setClearAlpha(ca);
 const c=document.createElement('canvas'),q=Math.floor(e*d);c.width=c.height=q;c.getContext('2d').drawImage(ren.domElement,0,ren.domElement.height-q,q,q,0,0,q,q);wipe(g);g.removeFromParent();return c}
function mkCars(o){wipe(gC);towH=0;const ow=K.P0.garage(),m=o.car||'bike',put=(k,x,z,r)=>{const g=carG(k,o,.06,gC);g.position.set(x,.03,z);g.rotation.y=r;return g};put(m,6.2,PK[m]?.z??(m==='car3'?.6:m==='bike'?-.2:.1),TURN[m]||0);
 const L=['bike',...ow].filter(k=>k!==m&&Z().own?.[k]||k==='bike'&&k!==m);// 有的車比較寬，一台一台往右排。gC.n 是總共幾個車位（一個 2.95 公尺）
 let X1=10.3;const up=L.length>ROW+1?L.splice(ROW):[];L.forEach((k,i)=>{const w=PK[k]?.w||2.95;if(i)X1+=(w-2.95)/2;put(k,X1,k==='car3'?.6:.4,k==='bike'?1.2:TURN[k]||.12);X1+=(w+2.95)/2});if(up.length)X1=tower(up,X1-1.2,put);gC.n=(X1-10.3)/2.95;
 // 車子排到圍籬外面時，車道和圍籬跟著接長
 const X2=X1+(o.love.car?3:0);if(X2>22.2){const F=[[new T.PlaneGeometry(X2-21.9,7.4).rotateX(-Math.PI/2).translate((X2+21.9)/2,.024,.4),'#cfd8de',1]];for(let x=19*1.15;x<X2+1;x+=1.15)F.push([box(.7,1.25,.12,x,.62,-8),'#fffdf2'],[at(new T.ConeGeometry(.495,.35,4).rotateY(Math.PI/4).scale(1,1,.17),x,1.42,-8),'#fffdf2'],[box(1.2,.16,.1,x,.85,-7.9),'#e8dfc8']);bake(F,.07,gC,1)}
 // 送給對象的車，車頂綁蝴蝶結，停在最後面
 if(o.love.car){const g=bake([...car('#ff8fc0',{patch:'#fffdf2'}),[box(2.2,.1,.24,0,2,-.4),'#e8402f'],[box(.24,.1,1.6,0,2.01,-.4),'#e8402f'],...[-1,1].map(s=>[at(sph(.4).scale(1.25,.7,.5).rotateZ(s*.5),s*.42,2.35,-.4),'#e8402f']),[at(sph(.2),0,2.22,-.4),'#ffd23e']],.06,gC,1);g.position.set(10.3+gC.n*2.95,.03,.4);g.rotation.y=.12;gC.n++}}
/* 休息室的座位，在「打扮自己」的球具那一頁放在旁邊給你看，造型在 chairs.js */
function mkChair(k){X.chairs.put(gX,k,.05,1)}
/* 送錯的禮物被狗叼在嘴上 */
function mkToy(k){if(gM){gM.removeFromParent();gM.traverse(m=>m.geometry?.dispose());gM=null}if(!k)return;gM=new T.Group();bake(K.SW.art(k,sph,at),.03,gM);const s=k==='doll'||k==='note'?.75:1;gM.scale.setScalar(s);gM.position.set(0,-.08,.66);gM.rotation.set(.25,0,1.35);dog.head.add(gM)}
/* 游泳池在打擊籠的左邊 */
let gP=null;const poolAt=ls=>ls?[-12.4,-.9]:[-11.3,1];
function mkYard(o){wipe(gY);const P=[],y=o.yd;
 if(y.flower)for(let i=0;i<9;i++){const x=i<4?-3.5+i*.42:.05+(i-4)*.75,c=['#ff5f7e','#ffd23e','#ffffff','#ff9d2e','#c78bff'][i%5];P.push([at(sph(.3),x,.25,.75),'#3fa650'],[at(sph(.17),x-.06,.58,.9),c],[at(sph(.13),x+.18,.42,.98),c])}
 if(y.dog)P.push([box(1.5,1.1,1.4,-3.1,.55,2),'#e8643c'],[at(poly([[-1,0],[1,0],[0,.8]],1.6),-3.1,1.1,2),'#fff3dc'],[at(new T.CylinderGeometry(.4,.4,.1,18).rotateX(Math.PI/2),-3.1,.5,2.7),INK,1]);
 gP=null;if(y.pool){gP=new T.Group();gY.add(gP);bake([[at(new T.CylinderGeometry(1,1,.24,36).scale(2.1,1,1.45),0,.12,0),'#fffdf2'],[at(new T.CylinderGeometry(1,1,.26,36).scale(1.82,1,1.18),0,.13,0),'#4cc3f0',1],...o.gift.ring>3?[]:[[at(new T.TorusGeometry(.42,.15,8,20).rotateX(Math.PI/2),.5,.32,.2),'#ff7fb0']],[rod([-1.5,.1,-.8],[-1.5,1.1,-.8],.05),'#dfe7ec'],[rod([-1.5,.1,-.4],[-1.5,1.1,-.4],.05),'#dfe7ec']],.06,gP,1)}
 if(y.net){const x=-6.9,z=-1.6;for(const a of[-1.5,1.5])for(const b of[-2.4,2.4])P.push([cyl(.08,3.4,x+a,1.7,z+b),'#2b5fb0']);for(const a of[-1.5,1.5])P.push([rod([x+a,3.4,z-2.4],[x+a,3.4,z+2.4],.07),'#2b5fb0']);for(const b of[-2.4,2.4])P.push([rod([x-1.5,3.4,z+b],[x+1.5,3.4,z+b],.07),'#2b5fb0']);for(let i=1;i<8;i++)P.push([rod([x-1.5+i*.375,0,z-2.4],[x-1.5+i*.375,3.4,z-2.4],.018),'#ffffff',1],[rod([x-1.5,i*.42,z-2.4],[x+1.5,i*.42,z-2.4],.018),'#ffffff',1]);for(let i=1;i<12;i++)P.push([rod([x-1.5,0,z-2.4+i*.4],[x-1.5,3.4,z-2.4+i*.4],.018),'#ffffff',1]);for(let i=1;i<8;i++)P.push([rod([x-1.5,i*.42,z-2.4],[x-1.5,i*.42,z+2.4],.018),'#ffffff',1]);/* 網子前面放本壘板和打擊座，才不會像足球門 */P.push([at(poly([[-.42,.4],[.42,.4],[.42,-.05],[0,-.45],[-.42,-.05]],.08).rotateX(-Math.PI/2),x+.1,.06,z+3.3),'#ffffff'],[rod([x+.1,.1,z+3.3],[x+.1,1.15,z+3.3],.06),INK],[at(sph(.2),x+.1,1.34,z+3.3),'#ffffff'],[rod([x-1.35,.05,z+2.75],[x-1.05,1.75,z+2.5],.09),'#e0b070']);P.push([box(1,.7,.6,x+.6,.35,z-1.6),'#ff5a45'],...[0,1,2,3].map(i=>[at(sph(.14),x+.3+i*.2,.78+(i%2)*.08,z-1.6),'#ffffff']))}
 // 送給對象的雞排攤，擺在窗戶前面
 if(o.love.stall){const x=1,z=1.75,aw=['#e8402f','#fffdf2'];P.push([box(2.1,.95,.8,x,.5,z),'#ffcf3a'],[box(2.25,.12,.95,x,1.02,z),'#fffdf2'],...[-1,1].map(s=>[cyl(.05,1.5,x+s*.98,1.75,z-.3),'#b0602f']),...Array.from({length:6},(_,i)=>[at(box(.4,.1,1.25,0,0,0).rotateX(.3),x-1+i*.4,2.5,z),aw[i%2]]),[box(.7,.22,.5,x-.55,1.18,z),'#8ea1ae'],...[0,1,2].map(i=>[at(sph(.2).scale(1,.45,.8),x+.15+i*.33,1.14+(i%2)*.06,z+.12),'#d98a2b']))
  const m=sign(1.5,.56,(g,W,H)=>{g.font='84px Huninn,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.fillText('雞排',W/2,H/2+4)});m.position.set(x,.52,z+.45);gY.add(m)}
 // 銅像：揮棒的自己，石台上有背號
 if(y.statue){const x=2.85,z=3,b=y.gold?'#ffd23e':'#d9a13a',S0=y.gold?1.6:1.15,q=(g,c=b,k)=>P.push([g.scale(S0,S0,S0).translate(x,1,z),c,k]);P.push([box(1.7,.75,1.7,x,.38,z),'#c3cdd6'],[box(1.95,.22,1.95,x,.85,z),'#e4eaee']);q(rod([-.3,0,0],[-.14,.75,0],.15));q(rod([.34,0,.1],[.14,.75,0],.15));q(rod([0,.7,0],[0,1.35,0],.28));q(at(sph(.38),0,1.75,0));q(at(new T.SphereGeometry(.41,16,8,0,7,0,1.4),0,1.8,0),'#b9822a');q(at(new T.CylinderGeometry(.27,.27,.05,14),0,1.86,.32),'#b9822a');q(rod([-.28,1.25,0],[.32,1.45,.38],.1));q(rod([.28,1.25,0],[.42,1.5,.36],.1));q(rod([.36,1.45,.38],[.85,2.75,.1],.085),'#ffcf3a')}
 if(P.length)bake(P,.06,gY,1)}
/* 幫母校蓋的球場，直的畫面在學校和家中間的遠方，橫的畫面那裡被房子擋住，改到學校左後方、畫大一點。n 是蓋到第幾期：1 紅土和看板、2 看台、3 燈、4 巨蛋 */
const SP=ls=>ls?[-37,-70,1.35]:[-10.5,-58,1];// 往右、往前、放大幾倍
function mkSchool(n,name){wipe(gS);if(!n)return;const P=[[cyl(8.2,.3,0,.2,0,8.2,36),'#c9824a'],[cyl(4.6,.3,0,.32,1,4.6,30),'#6cc04a']],wh='#fffdf2';
 if(n<2)for(let i=0;i<=8;i++){const a=Math.PI+i/8*Math.PI;P.push([cyl(.13,4.4,Math.cos(a)*7.8,2.2,Math.sin(a)*7.8),'#3f9b57'])}
 if(n<2)P.push([at(new T.TorusGeometry(7.8,.14,6,30,Math.PI).rotateX(-Math.PI/2),0,4.4,0),'#3f9b57'],[at(new T.TorusGeometry(7.8,.1,6,30,Math.PI).rotateX(-Math.PI/2),0,2.3,0),'#3f9b57']);
 else{P.push([at(new T.CylinderGeometry(8.6,7,4.6,36,1,true),0,2.3,0),'#ff7f6b'],[at(new T.TorusGeometry(8.6,.35,8,36).rotateX(Math.PI/2),0,4.7,0),wh]);for(let i=0;i<9;i++){const a=Math.PI*(1.06+i*.11);P.push([at(sph(.75),Math.cos(a)*7.7,5.1,Math.sin(a)*7.7),['#ffd23e','#8fd4f5',wh][i%3]])}}
 if(n>2)for(const x of[-9.3,9.3])P.push([cyl(.28,13,x,6.5,-1),'#e8eef2'],[box(4,2.3,.5,x,13.6,-1),'#fffbe0'],[box(4.3,.35,.7,x,12.3,-1),'#8ea1ae']);
 if(n>3){const R=8.3;P.push([at(new T.SphereGeometry(R,32,14,0,7,0,Math.PI/2),0,4.8,0),wh]);for(const s of[-1,1]){const C=Array.from({length:17},(_,i)=>{const e=i/16*1.35+.1,x=s*(.62-.34*Math.sin(e*1.1)),y=Math.sin(e)*Math.sqrt(1-x*x);return new T.Vector3(x,y,Math.sqrt(Math.max(0,1-x*x-y*y))).multiplyScalar(R*1.01)}),q=new T.CatmullRomCurve3(C);P.push([at(new T.TubeGeometry(q,24,.16,6),0,4.8,0),'#e8402f',1]);for(const p of C.slice(1,-1))P.push([rod([p.x-.5,p.y+4.95,p.z+.05],[p.x+.5,p.y+4.65,p.z+.05],.1),'#e8402f',1])}}
 P.push(...[-1,1].map(s=>[cyl(.2,2.4,s*4.2,1.2,9),'#8d9aa5']),[box(11,2.5,.4,0,3,9),'#1f5c43'],[box(11.5,.3,.6,0,4.3,9),wh]);bake(P,.2,gS,1);
 const b=sign(10.4,2.1,(g,W,H)=>{let z=H*.62;g.textAlign='center';g.textBaseline='middle';do g.font=`${z}px Huninn,sans-serif`;while(g.measureText(name).width>W*.94&&(z-=4)>10);g.fillStyle='#ffd23e';g.fillText(name,W/2,H*.54)},512);b.position.set(0,3,9.27);gS.add(b)}
// 有改到的才重做。o 是 house.js 的 now()
function sync(o){const a=[o.fl,o.rf,o.wc,o.rc,o.rf==='cap'?K.kit().l:'',font,o.gift.ring,o.gift.tilt].join(),b=[o.wc,o.rc,Z().me.no,font].join(),c=JSON.stringify(o.yd)+(o.gift.ring>3)+o.love.stall+(o.love.stall?font:''),d=[o.car,o.bk,JSON.stringify(o.cc),...K.P0.garage().map(k=>Z().own?.[k]?k:''),K.kit().cap,K.kit().l,font,o.love.car].join(),toy=o.yd.dog?o.love.dog:'';if(toy!==kM){kM=toy;mkToy(toy)}const sk=o.sc+o.sn+(o.sc?font:'');if(sk!==kS){kS=sk;mkSchool(o.sc,o.sn)}if(o.chair!==kX){kX=o.chair;mkChair(kX)}if(a!==kH){kH=a;mkHouse(o)}if(b!==kG){kG=b;mkGarage(o)}if(c!==kY){kY=c;mkYard(o)}if(d!==kC){kC=d;mkCars(o)}}

/* ==================== 鏡頭：照畫面大小把房子放進按鈕中間的空位 ==================== */
const TAN=Math.tan(20*Math.PI/180);
// 牛吃草的草皮，在車道右邊，牛越多越大。x、z 是中間，w、d 是往左右、往前後幾公尺
// rn 是有沒有買牧場的東西，有的話往右邊放大，牛多也住得下。zb 是圍欄最後面可以放到哪裡，再後面就會擋到車子
const lawnW=(n,rn)=>rn?Math.max(2.4,1.6+Math.min(n,10)*.45):1.25+cl((n-3)/7,0,1)*1.75,lawn=(n,ls,zc,rn,zb)=>{const k=cl((n-3)/7,0,1),w=lawnW(n,rn),d=ls?rn?1.5+k*.4:1.4+k*1.3:Math.max(rn?2.2:0,1.9+k*3);return{x:9.4+w,z:ls?rn?zb+.5+d:4.9+d:zc,w,d}};
let look=0;
function shot(W,H,tab,cat,tall,big,cows,rn){const ls=W>H,low=ls&&H<=560,sw=ls?Math.min(430,W*.47):0,o=tab==='sf'?'':tab;
 // s 是房子那個深度一公尺幾個像素，X0、Y0 是地面基準點在畫面哪裡，yc 是鏡頭高度
 const home=()=>{const t0=low?H*.1:ls?H*.2:H*.27,Y0=low?H*.72:ls?H*.72:H*(big?.62:.66),s=Math.min((W-(ls?W*.14:14))/(ls?big?22:15:13.2),(Y0-t0)/top,H/9),sc=Math.max(s*1.5,(low?.44:ls?.36:.235)*H/2.55),Fy=H-(low?64:ls?110:118),X0=ls?W*(big?.46:.54):W/2,xc=ls?W*.27:W*.23,yc=cl((Fy-Y0)/(sc-s),.8,9);const D=H/(2*s*TAN),zk=k=>D-H/(2*k*TAN),kx=(px,k)=>2.15+(px-X0)/k,ks=sc*(ls?.97:.72),kl=sc*(ls?.9:.72);
  // lot 是牛和挖土機的空地、遊行的車道（gifts.js）。big 是有這些獎品的時候，鏡頭會讓出一點空間
  return{x:2.15,z:0,s,X0,Y0,yc,D,lot:{ls,D,x:kx(W*(ls?.77:.76),ks),lawn:lawn(cows,ls,zk(sc*.69),rn,zk(yc*s/Math.max(yc-.85,yc*.45))),z:zk(ks),lane:zk(kl),mid:kx(W/2,kl),half:W/2/kl,E:W*(ls?.25:.45)/ks+1.5},ch:{x:2.15+(xc-X0)/sc,z:H/(2*s*TAN)-H/(2*sc*TAN)}}},h=home();if(!o)return h;const lot=h.lot;
 const Rw=W-sw,Rt=ls?(low?52:90):74,Rb=ls?H-24:H*.5-14,fit=(x0,x1,hh,yc,z,ch)=>{const s=Math.min((Rw-24)/(x1-x0),(Rb-Rt)/hh);return{x:(x0+x1)/2,z,s,X0:Rw/2,Y0:Rb-(ls?H*.05:6),yc,D:H/(2*s*TAN),ch,lot}};
 if(o==='me')return fit(h.ch.x-1.7,h.ch.x+1.7,tall?4.3:3.7,1.5,h.ch.z,h.ch);
 if(o==='car')return fit(3.3,cat!=='col'&&gC.n?Math.min(17.5,9.3+gC.n*2.95):9.6,4.6,2.6,1,{x:3.1,z:2.4});
 if(cat==='bp'){const r=fit(ls?-14.2:-14,ls?-3:1.6,7,3.6,1,{x:1,z:4.4});r.Y0-=r.s*(ls?1.9:3);return r}if(cat==='rn'){const q=lot.lawn,r=fit(q.x-q.w-1.2,q.x+q.w+(ls?3:.8),5,3.4,q.z,{x:3,z:ls?3:8});r.Y0-=r.s;return r}
 if(cat==='sc'){const[x,z,k]=SP(0);return fit(x-11*k,x+11*k,17*k,5.5,z,{x:1,z:4.4})}// 近的東西（房子、樹、圍籬）用 cam.near 切掉
 if(cat==='yd'&&look)return fit(-.6,6.3,6.6,3,3,{x:-3,z:3});// 試看銅像，走近一點
 if(cat==='yd')return fit(-13.4,5,Math.min(top,9),4.6,1,{x:1,z:4.4});// 要看得到打擊籠左邊的游泳池
 return fit(-4.4,8.7,top+.4,3.4,0,{x:1.9,z:2.2})}
/* 畫一格。who 是 [人物, 往右幾公尺] 的名單，第一個是自己。pan 是拖曳往左右看。回傳把某個人頭上的位置換成畫面座標的函式，nap 是狗睡著的位置 */
function draw(o,tab,cat,tall,pan,who,snap,hey){if(!S)build();sync(o);look=o.look;const cv=ren.domElement,W=cv.clientWidth||innerWidth,H=cv.clientHeight||innerHeight,Q=o.gift,a=shot(W,H,tab,cat,tall,Q.dig||Q.run>1||W>H&&Q.cow,Q.cow,o.ranch),k=W+'x'+H;if(snap||!cur||szK!==k){szK=k;cur={...a,ch:null};chr={...a.ch}}
 for(const n of['x','z','s','X0','Y0','yc'])cur[n]+=(a[n]-cur[n])*.12;for(const n of['x','z'])chr[n]+=(a.ch[n]-chr[n])*.14;
 const D=H/(2*cur.s*TAN),/* 往右看到停車塔時退後一點，才看得到塔頂 */far=Math.max(W>H&&!tab&&Q.cow?D*.3*cl((pan-2)/3,0,1):0,/* 電腦看牛時也退後一點，牛才不會被下面的按鈕擋住 */towH?D*Math.max(0,(towH-cur.yc)*cur.s/Math.max(40,cur.Y0-cur.yc*cur.s-(tab?70:W>H&&H<=560?100:180))-1)*cl((pan-11)/6,0,1):0);cam.aspect=W/H;cam.near=tab==='house'&&cat==='sc'?Math.max(.3,Math.min(30,D-16)):.3;{const[x,z,k]=SP(W>H&&!(tab==='house'&&cat==='sc'));gS.position.set(x,0,z);gS.scale.setScalar(k)}cam.position.set(cur.x+pan,cur.yc,cur.z+D+far);cam.rotation.set(0,0,0);cam.setViewOffset(W,H,W/2-cur.X0,H/2+cur.yc*cur.s-cur.Y0,W,H);S.sky.position.copy(cam.position);
 for(const q of S.ppl||[])if(!who.some(w=>w[0]===q))q.G.visible=false;S.ppl=who.map(w=>w[0]);if(tab==='me'||tab==='sf'||snap)bk.stop();const PA=poolAt(W>H);gP?.position.set(PA[0],0,PA[1]);bk.draw(o.prize||0,font,o.yd.statue,tab!=='car');gf.draw(Q,{me:[chr.x,chr.z],lot:a.lot,dog:!!o.yd.dog,pool:o.yd.pool?PA:0,show:!tab&&!snap,ranch:tab==='house'&&cat==='rn',fence:!!o.yd.fence,font,pan});yd.draw(o.yd,{lot:a.lot,show:!tab&&!snap,field:!tab||tab==='house',near:tab==='house',ranch:!tab&&Q.cow>0||tab==='house'&&cat==='rn',font});{const w=/^cs[27]$/.test(o.chair);/* 沙發和長板凳比較寬，往後放才不會擋到人 */gX.position.set(chr.x-(w?1.05:1.2),.03,chr.z-(w?1.15:.15));gX.scale.setScalar(w?.95:1)}gX.rotation.y=.3;const mn=man();who.forEach(([q,dx],i)=>{if(q.G.parent!==S)S.add(q.G);q.G.visible=true;q.G.scale.setScalar(1.2);q.G.position.set(chr.x+dx,.03,chr.z);q.G.rotation.y=Math.atan2(cam.position.x-chr.x-dx,cam.position.z-chr.z)*.8;
  // 自己走去疊腳踏車、填挖土機挖的洞或泡溫泉
  if(mn?.u&&!i){const a=mn.x-chr.x,b=mn.z-chr.z,t=X.time()*13,p=q.G.position;p.x+=a*mn.u;p.z+=b*mn.u;q.G.rotation.y=mn.w&&!mn.free?Math.atan2(a*mn.d,b*mn.d):mn.r;if(mn.y)p.y+=mn.y;if(mn.soak)p.y-=1.02+Math.sin(t*.12)*.03;if(mn.fill)gf.hold(p.x,p.z,mn.r);if(mn.w){p.y+=Math.abs(Math.sin(t))*.08;q.legs.forEach((l,j)=>l.rotation.x=Math.sin(t+j*Math.PI)*.6)}}});
 // 狗自己會動，在 dog.js
 const nap=dog.draw({...o.yd,pool:0,stall:o.love.stall},who.map(w=>[chr.x+w[1],chr.z]),cam.position,tab!=='house'&&tab!=='car',hey);
 ren.render(S,cam);const v=new T.Vector3();const at2=(dx,y,p)=>{const x=p?p[0]:chr.x,z=p?p[1]:chr.z;v.set(x+dx,y,z).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H,H/(2*TAN*(D+far+cur.z-z))]};at2.nap=nap;tap=(x,y)=>{const f=(a,b,c)=>at2(0,b,[a,c]),k=tab?'':gf.tap(x,y,f);if(k)return k;const j=tab?'':yd.tap(x,y,f,o.yd,!!man()||gf.busy(),[chr.x,chr.z]);if(j)return'y:'+j;if(!bk.hit(x,y,f)){const[u,v,q]=SP(W>H),[a,b,m]=f(u,0,v),s=m*q;return o.sc&&!tab&&Math.abs(x-a)<9*s&&y<b&&y>b-Math.max(40,(o.sc>2?15:6)*s)?'sc':''}if(!gf.busy()&&!yd.busy())bk.poke();return'bike'};return at2}
/* 自己正在忙什麼：u 走了多遠，x、z 是目的地 */
const man=()=>{const m=bk?.man();return m?{x:bk.SPOT[0]-2.3,z:bk.SPOT[1]+.9,r:1.5,...m}:gf?.man()||yd?.man()};
let tap=()=>'';
return{draw,photo,lawnW,info:k=>yd.info(k),tap:(x,y)=>tap(x,y),man,get gifts(){return gf},more:()=>gC?.n||0,dog:()=>dog?.q,font(){font++}}};
