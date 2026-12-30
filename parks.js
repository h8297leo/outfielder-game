/* 12 支電腦球隊的主場外觀，賽季打客場時才會出現。
   這裡只有外觀：東西全部放在全壘打牆和看台外面，不會進到場內。球場對球的影響在 traits.js。
   每個球場：l 光線（night、dusk、dawn 或白天），sky 天空由上到下三色，cl 雲的顏色，
   pad 全壘打牆，trim 看台上的四種顏色，band 看台中間那圈燈飾，paint 看台後面的遠景，build 立體的東西 */
window.makeParks=X=>{
const{T,S3,flat,bake,sweep,sph,at,tex,dome,ball,time,RM}=X,INK='#1b2836',D=Math.PI/180,W=4096,H=512,S=165,mid=2048;
let sd=5;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;

/* ==================== 遠景畫筆。y 往上，看台大約擋到 y=100，S 是海平面 ==================== */
const pen=g=>{const o={g,
  ink(w=5,c=INK){if(w){g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke()}},
  poly(p,c,w){g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.closePath();if(c){g.fillStyle=c;g.fill()}o.ink(w)},
  box(x,y,w,h,c,k){g.beginPath();g.rect(x,y,w,h);g.fillStyle=c;g.fill();o.ink(k)},
  oval(x,y,a,b,c,w){g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fillStyle=c;g.fill();o.ink(w)},
  line(p,c,w){g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));o.ink(w,c)},
  // 連綿的山，左右接得起來；f 是 [起伏次數, 高度, 位移]
  hills(y,f,c,w=5,sharp){g.beginPath();g.moveTo(-20,-20);for(let x=-20;x<=W+20;x+=8){let v=y;for(const[n,a,q]of f){const s=Math.sin(x/W*Math.PI*2*n+q);v+=a*(sharp?1-2*Math.abs(s):s)}g.lineTo(x,v)}g.lineTo(W+20,-20);g.closePath();g.fillStyle=c;g.fill();o.ink(w)},
  sea(c,l,n=60){g.fillStyle=c;g.fillRect(0,0,W,S);g.fillStyle=l;for(let i=0;i<n;i++){const y=S-8-R()*75;g.beginPath();g.roundRect(R()*W,y,40+R()*90,4,2);g.fill()}},
  mount(x,y,w,h,c,k=5){g.beginPath();g.moveTo(x-w,y);g.bezierCurveTo(x-w*.5,y+h*.25,x-w*.3,y+h,x,y+h);g.bezierCurveTo(x+w*.3,y+h,x+w*.5,y+h*.25,x+w,y);g.closePath();g.fillStyle=c;g.fill();o.ink(k)},
  tree(x,y,r,c='#2f9a54'){o.box(x-r*.15,y,r*.3,r,'#8a5a3a',4);o.oval(x,y+r*1.5,r,r*.9,c,5)},
  win(x,y,w,h,n,m,c){const a=w/n,b=h/m;for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(typeof c==='string'||R()<.7){g.fillStyle=typeof c==='string'?c:c[R()*c.length|0];g.fillRect(x+i*a+a*.22,y+j*b+b*.2,a*.56,b*.6)}},
  mist(y,c,n=26){g.fillStyle=c;for(let i=0;i<n;i++){const x=i/n*W+R()*60,r=60+R()*70;for(const q of[x,x-W,x+W]){g.beginPath();g.ellipse(q,y+R()*12,r*1.7,r*.36,0,0,7);g.fill()}}},
  // 燕尾翹脊的屋頂
  roof(x,y,w,h,c,rim='#ffd23e'){g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w*.72,y+h*.35,x-w*.66,y+h*1.25);g.quadraticCurveTo(x,y+h*.62,x+w*.66,y+h*1.25);g.quadraticCurveTo(x+w*.72,y+h*.35,x+w,y);g.closePath();g.fillStyle=c;g.fill();o.ink(5);g.beginPath();g.moveTo(x-w*.7,y+h*1.36);g.quadraticCurveTo(x,y+h*.66,x+w*.7,y+h*1.36);o.ink(9,rim)}};return o};

/* ==================== 立體零件 ==================== */
const root=new T.Group();S3.add(root);
// 以外野正中央的方向為 0 度，往右為正；180 度在本壘後方
const spin=(g,a,r,y)=>g.rotateY(-a*D).translate(r*Math.sin(a*D),y,-45-r*Math.cos(a*D)),place=(G,a,r,y)=>{G.position.set(r*Math.sin(a*D),y,-45-r*Math.cos(a*D));G.rotation.y=-a*D;return G};
const glowM=flat({vertexColors:true}),put=(parts,w=.16,glow)=>{const G=bake(parts,w,root);if(glow)G.children[0].material=glowM;return G};
const box=(w,h,d,x=0,y=0,z=0)=>at(new T.BoxGeometry(w,h,d),x,y,z),cyl=(a,b,h,x=0,y=0,z=0,n=10)=>at(new T.CylinderGeometry(a,b,h,n),x,y,z),orb=(r,x=0,y=0,z=0)=>at(new T.SphereGeometry(r,12,9),x,y,z);
const rim=(n,f,z=1.35,off=0)=>{const A=[];for(let i=0;i<n;i++){const a=(i+off)/n*360;for(const[g,c,k]of f(i))A.push([g.scale(z,z,z).rotateY(-a*D).translate(108*Math.sin(a*D),37.2,-45-108*Math.cos(a*D)),c,k])}return A};
// 看台頂上的大型擺飾：外野和本壘後方各兩個
const statue=(f,s=1,a0=13)=>{const A=[];for(const a of[-a0,a0,180-a0,180+a0])for(const[g,c,k]of f(a<0||a>180?-1:1)){g.scale(s*1.25,s*1.25,s*1.25);A.push([spin(g,a,109,37),c,k])}return put(A,.2)};
// 會跳出海面的魚：y 是離水高度
const leap=(back,belly,fin,o={})=>{const A=[[sweep([[-4.2,0,0],[0,.5,0],[4.4,0,0]],[1.5,.5],1.1,{n:12,m:9}),back],[sweep([[-3.4,-.55,0],[0,-.25,0],[3.6,-.35,0]],[1.05,.4],1.18,{n:10,m:9}),belly,1],[sweep([[4.1,0,0],[5.6,1.9,0]],[.8,.3],.25,{n:6,m:7}),fin],[sweep([[4.1,0,0],[5.6,-1.7,0]],[.8,.3],.25,{n:6,m:7}),fin],[sweep([[-.6,1.4,0],[.9,3,0]],[.9,.25],.25,{n:6,m:7}),fin]];
  for(const s of[-1,1]){A.push([orb(.27,-3.6,.45,s*.95),INK,1]);if(o.wing)A.push([sweep([[-1.4,.2,s*.8],[.8,2.6,s*3],[3,3.6,s*4.4]],[1,.4],.18,{n:8,m:7}),'#c9f4ff'])}
  const G=put(A,.12);G.scale.setScalar(1.5);return(t,a,P=5,h=17)=>{const u=(t%P)/2.1;G.visible=u<1;if(u<1){place(G,a+(.5-u)*9,161,49+Math.sin(u*Math.PI)*h);G.rotation.z=-(u-.5)*1.9;G.rotation.order='YXZ'}}};
const sail=(G,t,sp,a0,r,y)=>{place(G,((a0+t*sp)%360),r,y+Math.sin(t*1.3+a0)*.25)};
const lantern=(x,y,s=1)=>[[orb(1.25*s,x,y,0).scale(1,.92,1),'#ff3b30'],[cyl(.62*s,.62*s,.4*s,x,y*.92+1.15*s),'#ffd23e'],[cyl(.62*s,.62*s,.4*s,x,y*.92-1.15*s),'#ffd23e'],[cyl(.16*s,.34*s,1*s,x,y*.92-1.8*s),'#ffd23e',1]];

/* ==================== 看台中間那圈 512x64，重複 24 次 ==================== */
const band=(bg,f,n=8)=>(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);const q=w/n;for(let i=0;i<n;i++){g.save();g.translate(i*q+q/2,h/2);f(g,i,q);g.restore()}};
const dot=(g,x,y,a,b,c,w=4)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fillStyle=c;g.fill();if(w){g.strokeStyle=INK;g.lineWidth=w;g.stroke()}},waves=(bg,c1,c2)=>(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);for(const[c,y]of[[c1,22],[c2,42]]){g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=4)g.lineTo(x,y+Math.sin(x/w*Math.PI*16+y)*9);g.lineTo(w,h);g.fill()}};

const L={
/* 滬尾阿給：夕陽、河口、拱橋和渡船 */
hobe:{l:'dusk',sky:['#5a58b0','#ff9a66','#ffe3a6'],cl:['#e87f7a','#ffc49a'],pad:['#a8501f','#8a3d14'],trim:['#ffd23e','#8f3d12','#ff8a1e','#ffe9c9'],
 band:band('#7a3413',(g,i)=>{g.fillStyle='#e8a13c';g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.roundRect(-20,-18,40,38,6);g.fill();g.stroke();g.fillStyle='#e23b26';g.beginPath();g.roundRect(-20,-20,40,14,6);g.fill();dot(g,0,-19,12,6,'#fff6e0',0)}),
 paint(p){const{g}=p;for(const[r,c]of[[175,'rgba(255,240,170,.35)'],[135,'rgba(255,240,170,.5)']])p.oval(mid,S+62,r,r,c,0);p.oval(mid,S+62,98,98,'#fff0a0',0);
  p.mount(1230,S-10,620,190,'#7a4a86');p.mount(900,S-10,430,130,'#8f5690');p.mount(3560,S-10,560,105,'#8f5690');p.mount(120,S-10,400,95,'#8f5690');p.mount(4216,S-10,400,95,'#8f5690');
  p.sea('#d9705c','#ffb478',90);for(let i=0;i<9;i++)p.oval(mid+(i%2?14:-14),S-8-i*11,92-i*4,4,'#fff0a0',0);
  g.fillStyle='#fff7ea';p.box(2440,S+4,760,13,'#fff7ea',5);g.beginPath();g.moveTo(2560,S+16);g.quadraticCurveTo(2820,S+290,3080,S+16);p.ink(20);g.beginPath();g.moveTo(2560,S+16);g.quadraticCurveTo(2820,S+290,3080,S+16);p.ink(11,'#fff7ea');for(let i=1;i<10;i++){const x=2560+i*52,u=i/10,y=S+16+2*u*(1-u)*274;p.line([[x,S+16],[x,y]],'#fff0d8',3)}
  for(let i=0;i<9;i++){const x=3300+i*82,h=38+R()*30;p.box(x,S-30,72,h+30,['#c8573a','#f0c27c','#d98e5a'][i%3],5);p.poly([[x-7,S+h],[x+36,S+h+26],[x+79,S+h]],'#7a2f2a',5);p.win(x+8,S+8,56,h-14,2,1,'#fff0a0')}
  p.box(420,S-30,230,120,'#c23b2a',6);p.poly([[405,S+90],[535,S+132],[665,S+90]],'#7a2620',6);for(let i=0;i<4;i++){p.box(440+i*52,S+8,32,50,'#ffdf9a',4)}},
 build(){const f=()=>put([[sweep([[-6.5,1.3,0],[-3,.2,0],[4,.1,0],[6.4,1,0]],[1.3,1.3],1.9,{n:10,m:9}),'#ffffff'],[box(11,.6,3.9,0,1.5),'#ff6a3a'],[box(7.5,2.1,3,.4,2.9),'#fff3dc'],[box(5.4,.35,3.4,.4,4.2),'#2f6fb5'],[box(2,1.7,2.4,-1.6,5.2),'#fff3dc'],[cyl(.5,.5,2,2.4,5.2),'#ff6a3a'],...[-2,0,2,3.4].map(x=>[box(1.1,1,.2,x,3,1.55),'#7fd0f0',1])],.16),a=f(),b=f();
  const l=put(rim(48,()=>[[cyl(.12,.12,3,0,1.5),'#6b3a2a'],[orb(.75,0,3.3),'#ffe08a']]),.1,1);return t=>{sail(a,t,.55,-15,160,57);sail(b,t,.55,166,160,57)}}},

/* 桃仔園機長：塔台、航廈、飛機起降，還有大桃子 */
taoyuan:{sky:['#2f9fe6','#9ddcf7','#ffe6ee'],cl:['#f6bfd2','#ffffff'],pad:['#8c2f5c','#75234b'],trim:['#ffffff','#a33a6c','#ff6f9d','#fff0f5'],
 band:band('#ffbdd2',(g,i)=>{if(i%2){g.fillStyle='#5b6b86';g.fillRect(-30,-5,60,10);g.fillStyle='#fff';g.fillRect(-18,-2,36,4)}else{dot(g,-8,2,15,17,'#ff8fab');dot(g,8,2,15,17,'#ff8fab');dot(g,0,3,15,15,'#ff9fb6',0);g.fillStyle='#3da35a';g.beginPath();g.ellipse(9,-17,12,6,-.4,0,7);g.fill()}}),
 paint(p){const{g}=p;p.hills(S+34,[[3,18,1],[7,9,2]],'#8fc7c0');p.hills(S+6,[[2,6,0]],'#7fcf74');p.box(-10,S-60,W+20,46,'#77859a',5);for(let x=20;x<W;x+=120)p.box(x,S-40,64,7,'#ffffff',0);
  for(const x0 of[900,2480]){g.beginPath();g.moveTo(x0,S-10);g.lineTo(x0,S+58);g.quadraticCurveTo(x0+330,S+165,x0+660,S+58);g.lineTo(x0+660,S-10);g.closePath();g.fillStyle='#f4fbff';g.fill();p.ink(6);p.box(x0+24,S-2,612,52,'#6fc6ea',5);for(let i=1;i<13;i++)p.line([[x0+24+i*47,S-2],[x0+24+i*47,S+50]],'#f4fbff',5)}
  // 塔台
  p.poly([[mid-26,S-12],[mid-17,S+175],[mid+17,S+175],[mid+26,S-12]],'#f7f1ea',6);p.box(mid-23,S+70,46,16,'#ff6f9d',4);p.poly([[mid-42,S+175],[mid-62,S+222],[mid+62,S+222],[mid+42,S+175]],'#5fb8e6',6);p.box(mid-66,S+222,132,14,'#ff6f9d',5);p.line([[mid,S+236],[mid,S+285]],INK,6);p.oval(mid,S+288,9,9,'#ff4a4a',4);
  for(const[x,c]of[[1690,'#ff6f9d'],[2290,'#3f8fe0'],[3330,'#ffb02e'],[640,'#3dae7a']]){p.oval(x,S+6,100,19,'#ffffff',5);p.poly([[x+60,S+14],[x+106,S+80],[x+128,S+80],[x+100,S+6]],c,5);p.poly([[x-10,S+2],[x+46,S-26],[x+64,S-26],[x+34,S+2]],'#dce6ee',4);for(let i=0;i<8;i++)p.oval(x-60+i*15,S+11,3.5,4,'#3b5a78',0)}
  for(let i=0;i<9;i++){const x=(3480+i*82)%W;p.tree(x,S-12,30,'#5fbf62');p.oval(x-10,S+36,8,8,'#ff8fab',3);p.oval(x+13,S+26,8,8,'#ff8fab',3)}},
 build(){statue(()=>[[orb(4.1,-1.5,4.6),'#ff9ab4'],[orb(4.1,1.5,4.6),'#ff86a5'],[cyl(.3,.3,2,0,9),'#8a5a3a'],[sph(1).scale(3,.6,1.4).rotateZ(.35).translate(2.6,9.2,0),'#3da35a'],[sph(1).scale(3,.6,1.4).rotateZ(-.35).translate(-2.6,9.2,0),'#3da35a']],.9);
  const f=c=>put([[sweep([[-7,0,0],[0,0,0],[6.5,.5,0]],[1.35,.7],1.35,{n:10,m:10}),'#ffffff'],[sweep([[-.6,-.3,0],[2.6,0,7.6]],[1.5,.5],.2,{n:6,m:7}),'#dfe8ef'],[sweep([[-.6,-.3,0],[2.6,0,-7.6]],[1.5,.5],.2,{n:6,m:7}),'#dfe8ef'],[sweep([[5,.8,0],[7.2,4,0]],[1.2,.8],.22,{n:6,m:7}),c],[sweep([[5.7,.7,-2.7],[5.4,.7,0],[5.7,.7,2.7]],[.7,.7],.18,{n:6,m:7}),c],[box(9.5,.35,2.8,-.5,-.35),c,1],[orb(.7,-6.7,.55),'#3b5a78',1]],.16),a=f('#ff6f9d'),b=f('#3f8fe0');
  // 一架起飛、一架降落
  const fly=(G,t,P,a0,up)=>{const u=(t%P)/14;G.visible=u<1;if(u<1){place(G,a0+34-u*68,158,56+(up?u*u:(1-u)*(1-u))*44);G.rotation.order='YXZ';G.rotation.z=(up?-1:1)*.16*(up?u:1-u)*1.6}};return t=>{fly(a,t+4,24,0,1);fly(b,t+15,24,180,0)}}},

/* 風城貢丸：風車、風箏、城門和貢丸串 */
hsinchu:{sky:['#1f9ad6','#8fdcec','#e6fbf4'],cl:['#a8dfe6','#ffffff'],streak:1,pad:['#0d7a70','#0a645c'],trim:['#ffd23e','#0a5d5c','#12b7a4','#e4fff8'],
 band:band('#0f6f69',(g,i)=>{g.fillStyle='#f0c987';g.fillRect(-32,-3,64,6);for(const x of[-17,0,17])dot(g,x,0,11,14,'#d79a80',3.5)}),
 paint(p){const{g}=p;p.hills(S+46,[[2,22,.6],[5,12,2]],'#7fc9b8');p.hills(S+12,[[3,10,2],[8,5,0]],'#63bd84');
  for(let i=0;i<17;i++){const x=(2620+i*98)%W,h=44+R()*74;p.box(x,S-40,82,h+40,['#8fb8cc','#b9d6e2','#7ba5bf'][i%3],5);p.win(x+6,S+2,70,h-10,4,4,'#e6fbff')}
  // 城門
  g.fillStyle='#b8a88f';p.poly([[mid-190,S-60],[mid-172,S+58],[mid+172,S+58],[mid+190,S-60]],'#c2b299',7);for(let j=0;j<4;j++)for(let i=0;i<8;i++)p.box(mid-162+i*41+(j%2)*12,S-28+j*21,30,3,'#a08f78',0);g.beginPath();g.moveTo(mid-36,S-60);g.lineTo(mid-36,S-5);g.arc(mid,S-5,36,Math.PI,0,true);g.lineTo(mid+36,S-60);g.fillStyle='#5a4a40';g.fill();p.ink(5);
  p.box(mid-118,S+58,236,34,'#d2452f',5);p.roof(mid,S+90,168,34,'#23805a');p.box(mid-74,S+124,148,28,'#d2452f',5);p.roof(mid,S+150,112,38,'#23805a');
  for(let i=0;i<10;i++)p.tree(1080+i*72+R()*20,S-14,24+R()*10,'#3f9f5c')},
 build(){statue(()=>[[cyl(.3,.3,17,0,8.5),'#f0c987'],...[4,8.3,12.6].map(y=>[orb(2.6,0,y),'#d08f78'])],.9);
  const spots=[-52,-31,-20,22,34,55,128,149,160,202,214,235],mast=put(spots.flatMap((a,i)=>{const h=i%3?24:29;return[[spin(cyl(.45,.9,h,0,h/2),a,160,46),'#ffffff'],[spin(box(1.3,1.3,2.4,0,h),a,160,46),'#dfe8ef']]}),.16),bl=spots.map((a,i)=>{const h=i%3?24:29,G=new T.Group(),A=[0,1,2].map(k=>[sweep([[0,.8,0],[.5,5,0],[0,11,0]],[.75,.15],.12,{n:6,m:6}).rotateZ(k*Math.PI*2/3),'#ffffff']);A.push([orb(.8),'#ff6a5a']);const m=bake(A,.12,G);root.add(G);place(G,a,158.2,46+h);return m});
  const K=[-38,-12,14,42,142,170,193,222].map((a,i)=>{const c=['#ff5a45','#ffd23e','#7b45e0','#ff8a1e'][i%4],G=put([[new T.OctahedronGeometry(2.4).scale(1,1.35,.12),c],...[1,2,3,4].map(k=>[box(1,.55,.1,Math.sin(k)*.5,-2.6-k*1.3),k%2?'#ffffff':c])],.12);return[G,a,64+i%3*7]});
  return t=>{bl.forEach((m,i)=>m.rotation.z=-t*(1.5+i%3*.25)-i);K.forEach(([G,a,y],i)=>{place(G,a+Math.sin(t*.5+i*2)*2.4,150,y+Math.sin(t*.9+i)*2.2);G.rotation.z=Math.sin(t*1.2+i*1.7)*.35})}}},

/* 台中石粽：石頭粽子山、彩色眷村、曲線牆的劇院 */
taichung:{sky:['#3a8fd8','#a6daf2','#fff3d2'],cl:['#d9d6e6','#ffffff'],pad:['#4d5566','#3d4454'],trim:['#a6e05a','#3a4152','#6d768a','#f0f4e4'],
 band:(g,w,h)=>{const c=['#ff6b5e','#ffb03a','#ffe14d','#6fd06a','#4fb5ea','#8f7ae8','#ff8fc0','#ffffff'];for(let i=0;i<8;i++){g.fillStyle=c[i];g.fillRect(i*w/8,0,w/8+1,h);g.save();g.translate(i*w/8+w/16,h/2+4);g.beginPath();g.moveTo(-21,18);g.lineTo(0,-24);g.lineTo(21,18);g.closePath();g.fillStyle='#8d95a5';g.fill();g.strokeStyle=INK;g.lineWidth=4;g.lineJoin='round';g.stroke();g.fillStyle='#4f9a3c';g.beginPath();g.moveTo(-21,18);g.lineTo(-13,2);g.lineTo(0,12);g.lineTo(13,2);g.lineTo(21,18);g.fill();g.restore()}},
 paint(p){const{g}=p;p.hills(S+40,[[2,20,2],[6,10,1]],'#a9c4b4');
  const z=(x,w,h,c)=>{p.poly([[x-w,S-40],[x-w*.18,S+h*.94],[x,S+h],[x+w*.2,S+h*.92],[x+w,S-40]],c,7);p.poly([[x+w*.2,S+h*.92],[x+w,S-40],[x+w*.35,S-40]],'rgba(30,35,55,.18)',0);p.poly([[x-w,S-40],[x-w*.62,S+h*.36],[x-w*.1,S+h*.02],[x+w*.55,S+h*.42],[x+w,S-40]],'#5fa845',6);p.line([[x-w*.5,S+h*.55],[x-w*.02,S+h*.44],[x+w*.45,S+h*.6]],'#e23b2e',9);p.line([[x-w*.12,S+h*.8],[x-w*.02,S+h*.68],[x-w*.1,S+h*.6]],'#6b7282',5)};
  z(1330,210,150,'#9aa2b2');z(1000,170,110,'#aab2c0');z(3560,230,165,'#9aa2b2');z(3900,150,95,'#aab2c0');z(330,190,130,'#a2aaba');
  // 劇院
  p.box(mid-190,S-50,380,150,'#f6efe2',7);g.fillStyle='#6a9fb8';for(const[x,y,a,b]of[[-130,10,34,46],[-52,62,40,28],[-40,-8,30,34],[48,30,40,58],[134,66,34,24],[132,2,36,34]]){g.beginPath();g.ellipse(mid+x,S+y,a,b,0,0,7);g.fill();p.ink(5)}
  const C=['#ff6b5e','#ffd23e','#4fb5ea','#ff8fc0','#6fd06a','#8f7ae8'];for(let i=0;i<10;i++){const x=2380+i*94;p.box(x,S-40,86,84,C[i%6],5);p.poly([[x-8,S+44],[x+43,S+78],[x+94,S+44]],C[(i+3)%6],5);p.box(x+12,S-6,24,28,C[(i+2)%6],4);p.oval(x+62,S+10,12,12,'#ffffff',4)}
  for(let i=0;i<6;i++)p.tree(1620+i*36,S-26,22,'#4f9f55')},
 build(){statue(()=>[[new T.ConeGeometry(5.6,11,4,1).rotateY(Math.PI/4).translate(0,5.5,0),'#a4acba'],[new T.CylinderGeometry(3.7,5.9,3.6,4,1).rotateY(Math.PI/4).translate(0,1.8,0),'#5fa845'],[new T.CylinderGeometry(2.9,3.3,.7,4,1).rotateY(Math.PI/4).translate(0,5,0),'#e23b2e'],[orb(.55,-1.1,6.9,1.9),INK,1],[orb(.55,1.1,6.9,1.9),INK,1]],1.05);
  put(rim(56,i=>[[cyl(.1,.1,3.2,0,1.6),'#6d768a'],[box(2.4,1.5,.14,1.25,2.4),['#ff6b5e','#ffb03a','#ffe14d','#6fd06a','#4fb5ea','#8f7ae8','#ff8fc0'][i%7]]]),.1);return null}},

/* 水沙連白鹿：山中的湖、雲霧、寶塔和茶園 */
shuishalian:{sky:['#4aa3cf','#b5e4e2','#f6fbe4'],cl:['#cfe8e2','#ffffff'],pad:['#1b6b48','#145639'],trim:['#ffd23e','#0b4a30','#0f8f58','#eefbe9'],
 band:band('#0d5a3a',(g,i)=>{if(i%2){for(const s of[-1,0,1]){g.save();g.rotate(s*.75);g.beginPath();g.ellipse(0,-9,7,16,0,0,7);g.fillStyle=s?'#7fd06a':'#a6e87a';g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();g.restore()}}else{dot(g,0,4,18,14,'#ffffff');g.fillStyle='#b5522a';g.beginPath();g.ellipse(0,-3,14,5,0,0,7);g.fill()}}),
 paint(p){const{g}=p;p.hills(S+128,[[2,46,.4],[5,22,1.2]],'#9fd0cf',5);p.mist(S+82,'rgba(205,234,232,.8)');p.hills(S+66,[[3,36,2.2],[7,14,.3]],'#5fae9c',5);p.mist(S+32,'rgba(196,228,226,.8)',20);
  p.sea('#4fb3b8','#c4f0ea',80);p.mount(mid,S-22,330,82,'#2f8a5c');p.mount(1000,S-24,420,96,'#3a9a62');p.mount(3260,S-24,460,104,'#3a9a62');
  for(let j=0;j<5;j++)for(const x0 of[1000,3260]){g.beginPath();g.ellipse(x0,S-34+j*18,300-j*54,13,0,.1,Math.PI-.1);p.ink(6,'#1f7a48')}
  // 寶塔
  p.box(mid-30,S+50,60,24,'#f3e6cf',5);for(let i=0;i<6;i++){const w=33-i*3.4,y=S+72+i*27;p.box(mid-w*.62,y,w*1.24,22,i%2?'#f7ecd4':'#e2553a',4);p.poly([[mid-w*1.35,y+15],[mid-w*.6,y+29],[mid+w*.6,y+29],[mid+w*1.35,y+15]],'#c23b2a',4)}p.line([[mid,S+238],[mid,S+272]],'#ffd23e',8);
  for(let i=0;i<16;i++)p.tree(mid-250+i*33+(i>7?28:-28),S-10+Math.sin(i/15*Math.PI)*26,19,'#237a4c')},
 build(){// 白鹿
  statue(s=>[[sweep([[-2.6*s,5.2,0],[0,5.3,0],[2.7*s,5.6,0]],[1.7,1.5],1.4,{n:8,m:9}),'#ffffff'],...[[-2.3,.5],[-1.9,-.6],[2,.5],[2.4,-.6]].map(([x,z])=>[cyl(.42,.32,4.4,x*s,2.2,z,7),'#f1f5ee']),[sweep([[2.6*s,5.9,0],[3.5*s,8,0],[4*s,9.6,0]],[1.05,.8],.8,{n:7,m:8}),'#ffffff'],[sph(1).scale(1.7,1.05,1).translate(4.7*s,10,0),'#ffffff'],[orb(.42,6.3*s,9.9),INK,1],[orb(.24,4.9*s,10.4,.85),INK,1],...[-1,1].flatMap(z=>[[sweep([[4*s,10.8,z*.4],[3.2*s,13,z*1.6],[4*s,15.4,z*2]],[.3,.16],.26,{n:7,m:6}),'#ffc93e'],[sweep([[3.3*s,12.8,z*1.5],[5*s,14,z*1.5]],[.24,.13],.2,{n:5,m:6}),'#ffc93e']]),[orb(.7,-4.4*s,6),'#ffffff']],.92);
  const f=c=>put([[sweep([[-4,.8,0],[0,.1,0],[4,.8,0]],[1,1],1.2,{n:8,m:8}),'#a8623a'],[box(4.4,.3,2.2,0,2.9),c],...[-1.9,1.9].map(x=>[cyl(.12,.12,2,x,1.9),'#6b3a2a'])],.14),a=f('#ff6a4a'),b=f('#ffd23e');return t=>{sail(a,t,.4,-19,160,57);sail(b,t,.4,162,160,57)}}},

/* 艋舺角頭：夜晚的廟口和整圈紅燈籠 */
bangka:{l:'night',sky:['#141a44','#2b2c68','#7a3a62'],cl:['#2a2f66','#3a3f7c'],star:1,pad:['#3a3046','#2c2437'],trim:['#ffd23e','#7a1f22','#c9302a','#4a4356'],
 band:band('#2a1c2e',(g,i)=>{g.strokeStyle='#ffd23e';g.lineWidth=3;g.beginPath();g.moveTo(-32,-28);g.lineTo(32,-28);g.stroke();dot(g,0,0,20,17,'#ff3b30',0);dot(g,0,0,10,17,'#ff7a4a',0);g.fillStyle='#ffd23e';g.fillRect(-9,-21,18,5);g.fillRect(-9,16,18,5);g.fillRect(-2,20,4,10)}),
 paint(p){const{g}=p;g.beginPath();g.arc(2700,S+235,56,.75,5.25);g.quadraticCurveTo(2668,S+226,2700+56*Math.cos(.75),S+235+56*Math.sin(.75));g.fillStyle='#ffeeb0';g.fill();p.hills(S+58,[[3,16,1],[8,8,0]],'#2a2a58',0);
  for(let i=0;i<34;i++){const x=i*121,h=52+R()*70;if(Math.abs(x+50-mid)<330)continue;p.box(x,S-60,112,h+60,['#5a3140','#46304e','#6b3a38','#3c3560'][i%4],5);p.win(x+8,S+6,96,h-12,3,2,['#ffd76a','#ffb84d','#ffe9a8']);if(i%3===1)p.box(x+92,S+18,22,h-14,['#ff4f7a','#3fd8d0','#ffb02e'][i%5%3],4);if(i%4===0)p.poly([[x-6,S+h],[x+20,S+h+24],[x+92,S+h+24],[x+118,S+h]],'#8a2f2a',5)}
  // 廟
  p.box(mid-270,S-60,540,96,'#a8281f',6);p.box(mid-60,S-60,120,84,'#ffcf5a',5);for(const x of[-240,-176,-112,-74,66,104,168,232])p.box(mid+x,S-60,14,96,'#e8b23a',4);p.roof(mid-190,S+34,120,36,'#d9622a');p.roof(mid+190,S+34,120,36,'#d9622a');p.box(mid-132,S+44,264,44,'#8f1f1c',5);for(let i=0;i<6;i++)p.oval(mid-105+i*42,S+62,13,14,'#ff4a35',4);p.roof(mid,S+86,205,62,'#e8762e');p.oval(mid,S+146,18,18,'#ff5a3a',5);
  for(const s of[-1,1]){g.beginPath();g.moveTo(mid+s*46,S+136);g.quadraticCurveTo(mid+s*70,S+190,mid+s*96,S+148);g.quadraticCurveTo(mid+s*112,S+178,mid+s*138,S+176);p.ink(17);g.beginPath();g.moveTo(mid+s*46,S+136);g.quadraticCurveTo(mid+s*70,S+190,mid+s*96,S+148);g.quadraticCurveTo(mid+s*112,S+178,mid+s*138,S+176);p.ink(9,'#3fc48a')}},
 build(){const N=6,G=[];for(let k=0;k<N;k++){const A=[];for(let i=k;i<54;i+=N){const a=i/54*360+3.3;for(const[g,c,n]of lantern(0,-2.6,1.15))A.push([spin(g,a,105.4,38.6),c,n])}G.push(put(A,.13,1))}
  put([[(()=>{const g=new T.TorusGeometry(105.4,.12,4,120).rotateX(Math.PI/2);return g.translate(0,38.4,-45)})(),'#ffd23e',1]],.05,1);put(rim(20,()=>[[cyl(.22,.3,6,0,3),'#8f1f1c'],...lantern(0,7.4,1.4).map(([g,c,n])=>[g,c,n])]),.14,1);
  return t=>G.forEach((m,k)=>m.position.y=Math.sin(t*1.4+k*1.05)*.22)}},

/* 諸羅火雞：山上的日出、雲海、神木和小火車 */
zhuluo:{l:'dawn',sky:['#4f86d0','#ffbd86','#fff1c4'],cl:['#ffc9a0','#fff3dc'],pad:['#8a4a1c','#723b14'],trim:['#ffd23e','#7a2c12','#e2572b','#fff4d6'],
 band:band('#7a2c12',(g,i)=>{for(const[a,c]of[[-.9,'#ff9a2e'],[-.45,'#ffc21f'],[0,'#ff9a2e'],[.45,'#ffc21f'],[.9,'#ff9a2e']]){g.save();g.translate(0,24);g.rotate(a);g.beginPath();g.ellipse(0,-27,8,20,0,0,7);g.fillStyle=c;g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();g.beginPath();g.arc(0,-38,4,0,7);g.fillStyle='#fff';g.fill();g.restore()}}),
 paint(p){const{g}=p;for(let i=0;i<12;i++){const a=i/12*Math.PI+.13;p.poly([[mid,S+70],[mid+Math.cos(a)*420,S+70+Math.sin(a)*270],[mid+Math.cos(a+.12)*420,S+70+Math.sin(a+.12)*270]],'rgba(255,236,150,.4)',0)}p.oval(mid,S+72,80,80,'#fff3a8',0);
  p.hills(S+58,[[3,34,2.4],[7,18,.8]],'#8a7fb8',5);p.hills(S+26,[[4,26,.5],[9,12,2]],'#5f6fa0',5);p.mist(S+22,'#f2b898',30);p.mist(S-8,'#f7cfae',34);g.fillStyle='#f7cfae';g.fillRect(0,0,W,S-16);p.hills(S-52,[[3,14,1],[8,8,2]],'#3f7a52');
  const big=(x,h,w)=>{p.poly([[x-w,S-90],[x-w*.5,S+h*.4],[x-w*.4,S+h],[x+w*.35,S+h],[x+w*.5,S+h*.4],[x+w,S-90]],'#8a5236',6);p.line([[x-w*.2,S-40],[x-w*.12,S+h*.7]],'#6b3c26',5);p.line([[x+w*.25,S-40],[x+w*.12,S+h*.6]],'#6b3c26',5);for(const[a,b,r]of[[-1.5,.62,.9],[1.4,.72,1],[-.9,.95,1.1],[.8,1.06,1.15],[0,1.25,1.2]])p.oval(x+a*w,S+h*b,r*w*1.25,r*w*.72,'#2f7a4a',6)};
  big(1500,190,44);big(2640,205,48);big(560,170,40);big(3560,185,44);for(let i=0;i<40;i++){const x=i*103+R()*40,h=54+R()*36;p.box(x-4,S-62,8,24,'#6b3c26',3);p.poly([[x-24,S-44],[x,S-44+h],[x+24,S-44]],i%2?'#2f7a4a':'#3a8a55',5)}},
 build(){const rail=put([[new T.TorusGeometry(108,.28,5,120).rotateX(Math.PI/2).translate(0,37.9,-45),'#6b4a3a',1],...rim(72,()=>[[box(.5,.7,2.4,0,.1),'#8a5a3a']])],.08);
  const car=()=>[[box(6,2.7,2.7,0,2.2),'#e23b2e'],[box(6.3,.5,3.1,0,3.8),'#8f1f1c'],[box(6.1,.45,2.8,0,1.5),'#ffe08a',1],...[-2,0,2].flatMap(x=>[[box(1.2,1,.2,x,2.6,1.35),'#fff0a8',1],[cyl(.5,.5,.3,x,.6,1.2).rotateX(0),INK,1]])],eng=()=>[[cyl(1.35,1.35,4.4,0,0,0,12).rotateZ(Math.PI/2).translate(1.2,2.3,0),'#2f3a4a'],[box(2.6,3.6,2.8,-2,2.6),'#e23b2e'],[box(3.1,.5,3.2,-2,4.6),'#8f1f1c'],[cyl(.75,.45,1.9,2.4,4.2),'#2f3a4a'],[orb(.5,3.6,2.5),'#ffe08a',1],[box(1.2,1.1,.2,-2,3.2,1.42),'#fff0a8',1]];
  const mk=()=>[eng,car,car,car].map(f=>put(f(),.14)),A=mk(),B=mk(),run=(q,t,a0)=>q.forEach((G,i)=>place(G,a0+t*2.6-i*3.6,108,38));
  const pf=[...Array(8)].map((_,i)=>{const s=new T.Mesh(new T.SphereGeometry(1,8,6),flat({color:'#ffffff',transparent:true,opacity:.6,depthWrite:false}));root.add(s);return s});
  return t=>{run(A,t,-14);run(B,t,166);pf.forEach((s,i)=>{const u=(t*.6+i/4)%1,h=i<4?-14:166;place(s,h+(t-u/.6)*2.6+1.2,108,43.5+u*6);s.scale.setScalar(.7+u*1.6);s.material.opacity=.6*(1-u)})}}},

/* 赤崁狂牛：紅磚城樓、鹽山和大牛頭 */
chikan:{sky:['#2a94e0','#9adcf5','#fff0c8'],cl:['#f3d9b8','#ffffff'],pad:['#9a2f28','#80231f'],trim:['#ffd23e','#7a1a1e','#e3222c','#fff0de'],
 band:band('#8a2420',(g,i)=>{g.strokeStyle='#c9604a';g.lineWidth=3;for(const y of[-20,-4,12,28]){g.beginPath();g.moveTo(-32,y);g.lineTo(32,y);g.stroke()}g.lineCap='round';for(const[w,c]of[[13,INK],[7,'#fff3d6']]){g.strokeStyle=c;g.lineWidth=w;for(const s of[-1,1]){g.beginPath();g.moveTo(s*6,10);g.quadraticCurveTo(s*26,10,s*20,-16);g.stroke()}}dot(g,0,11,10,9,'#8a4a2a',3)}),
 paint(p){const{g}=p;p.hills(S+14,[[2,8,1],[6,5,0]],'#a9cf8a');p.box(-10,-10,W+20,S-10,'#e8d3a0',5);
  // 鹽田和鹽山
  for(let i=0;i<8;i++)p.box(2660+i*150,S-72,128,34,'#9adbe8',5);for(const[x,w,h]of[[2760,105,90],[2960,130,118],[3180,100,84],[3370,125,108],[3590,90,72]]){p.poly([[x-w,S-36],[x-10,S+h],[x+10,S+h],[x+w,S-36]],'#ffffff',6);p.poly([[x+10,S+h],[x+w,S-36],[x+w*.3,S-36]],'#cfe3ee',0)}
  // 城樓
  p.box(mid-360,S-70,720,92,'#c8482f',7);for(let j=0;j<4;j++)for(let i=0;i<17;i++)p.box(mid-350+i*42+(j%2)*18,S-52+j*19,28,4,'#a33623',0);for(let i=0;i<15;i++)p.box(mid-360+i*49.5,S+22,28,20,'#c8482f',5);g.beginPath();g.moveTo(mid-38,S-70);g.lineTo(mid-38,S-28);g.arc(mid,S-28,38,Math.PI,0,true);g.lineTo(mid+38,S-70);g.fillStyle='#5a2a20';g.fill();p.ink(5);
  for(const x of[-210,210]){p.box(mid+x-74,S+40,148,44,'#fff0d8',5);p.box(mid+x-20,S+40,40,34,'#a33623',4);p.roof(mid+x,S+82,112,34,'#e2682e','#3a9a6a')}p.box(mid-92,S+40,184,56,'#fff0d8',5);for(const x of[-70,-30,18,58])p.box(mid+x,S+40,13,56,'#c23b2a',3);p.roof(mid,S+94,142,42,'#e2682e','#3a9a6a');p.box(mid-58,S+138,116,30,'#fff0d8',5);p.roof(mid,S+166,94,36,'#e2682e','#3a9a6a');
  for(const[x,r]of[[1500,62],[1380,48],[640,58],[760,46],[220,54]]){p.tree(x,S-34,r,'#3f9a4c');for(let i=-2;i<3;i++)p.line([[x+i*r*.3,S-20],[x+i*r*.3,S+r*.7]],'#8a5a3a',4)}for(let i=0;i<5;i++){const x=880+i*92;p.box(x,S-40,82,58,'#f3dcb0',5);p.poly([[x-8,S+18],[x+41,S+48],[x+90,S+18]],'#c8482f',5)}},
 build(){statue(()=>[[sph(1).scale(3.6,4.4,3).translate(0,6,0),'#8a4a2a'],[sph(1).scale(2.6,1.9,2.3).translate(0,3,1.7),'#f0c8a4'],[orb(.45,-.9,3.2,3.8),INK,1],[orb(.45,.9,3.2,3.8),INK,1],[new T.TorusGeometry(.95,.24,6,14).translate(0,1.9,3.9),'#ffd23e'],...[-1,1].flatMap(s=>[[sweep([[s*2.6,8,0],[s*6.4,8.6,0],[s*6.8,13,0]],[1.15,.2],1.05,{n:9,m:8}),'#fff3d6'],[orb(.62,s*1.5,7,2.7),'#ffffff'],[orb(.32,s*1.4,6.9,3.2),INK,1],[sweep([[s*.5,8.1,2.9],[s*2.5,8.9,2.3]],.35,.3,{n:4,m:6}),INK,1],[sph(1).scale(1.7,.8,.6).translate(s*4.3,6.6,0),'#a3603a']])],.88);
  const F=[0,1,2,3].map(k=>{const A=[];for(let i=k;i<40;i+=4){const a=i/40*360+4.5;A.push([spin(cyl(.16,.16,7,0,3.5),a,108,37),'#6b3a2a'],[spin(new T.ConeGeometry(1.7,4.6,3,1).rotateZ(-Math.PI/2).scale(1,1,.15).translate(2.4,5.6,0),a,108,37),i%2?'#e3222c':'#ffd23e'])}return put(A,.1)});return t=>F.forEach((G,k)=>G.position.y=Math.sin(t*2+k*1.6)*.12)}},

/* 打狗船長：港口、起重機、燈塔和貨輪 */
takao:{sky:['#1f86dc','#86cdf4','#e2f6ff'],cl:['#b3dcf2','#ffffff'],pad:['#1c3f7a','#153264'],trim:['#ffd23e','#0c1c48','#1c3f94','#e8f2ff'],
 band:band('#17356e',(g,i)=>{dot(g,0,0,22,22,'#ffd23e');dot(g,0,0,14,14,'#8fdcf7');g.fillStyle='#fff';g.beginPath();g.ellipse(-4,-5,5,3,-.6,0,7);g.fill()}),
 paint(p){const{g}=p;p.mount(560,S-20,520,125,'#5fae78');p.mount(4000,S-20,330,80,'#6fba86');p.mount(-96,S-20,330,80,'#6fba86');
  for(let i=0;i<19;i++){const x=1010+i*68,h=46+R()*88;if(Math.abs(x+30-mid)<96)continue;p.box(x,S-30,62,h+30,['#8fb0d8','#b5cdea','#6f97c8','#a3bfe0'][i%4],5);p.win(x+6,S+4,50,h-10,3,5,'#e8f6ff')}
  // 高樓
  p.box(mid-86,S-30,56,170,'#5f86bc',6);p.box(mid+30,S-30,56,170,'#5f86bc',6);p.box(mid-42,S+66,84,140,'#7aa2d6',6);p.win(mid-80,S+4,44,128,2,8,'#dff2ff');p.win(mid+36,S+4,44,128,2,8,'#dff2ff');p.win(mid-34,S+76,68,122,3,8,'#dff2ff');p.poly([[mid-42,S+206],[mid,S+248],[mid+42,S+206]],'#4a72ac',6);p.line([[mid,S+248],[mid,S+292]],INK,6);
  p.sea('#2f8fd0','#a8e2ff',90);
  // 雙塔
  for(const x of[1330,1450])for(let i=0;i<5;i++){const w=36-i*4,y=S-26+i*28;p.box(x-w*.7,y,w*1.4,22,'#ffe9b8',4);p.poly([[x-w*1.3,y+16],[x-w*.6,y+30],[x+w*.6,y+30],[x+w*1.3,y+16]],i%2?'#2f9a6a':'#ff8a1e',4)}
  // 碼頭起重機和貨櫃
  const C=['#e23b2e','#ffb02e','#2f9a6a','#2f6fd0','#8f5ad0'];p.box(2430,S-46,1230,30,'#8a96a6',5);for(let i=0;i<21;i++)for(let j=0;j<1+(i*7)%4;j++)p.box(2440+i*58,S-16+j*22,54,20,C[(i*3+j*2)%5],4);
  for(const x of[2560,2860,3160,3460]){for(const q of[0,86])p.line([[x+q,S-16],[x+q,S+140]],INK,17);p.line([[x-150,S+140],[x+130,S+140]],INK,19);p.line([[x+43,S+218],[x-140,S+144]],INK,8);p.line([[x+43,S+218],[x+124,S+144]],INK,8);for(const q of[0,86])p.line([[x+q,S-16],[x+q,S+140]],'#ff5a3a',9);p.line([[x-150,S+140],[x+130,S+140]],'#ff5a3a',11);p.line([[x+43,S+140],[x+43,S+218]],'#ff5a3a',9);p.line([[x-96,S+134],[x-96,S+74]],INK,4);p.box(x-122,S+54,52,20,C[(x/300|0)%5],4)}
  p.poly([[530,S+96],[540,S+182],[580,S+182],[590,S+96]],'#ffffff',6);p.box(534,S+182,52,26,'#ffe08a',5);p.oval(560,S+212,26,15,'#2b2f3c',5)},
 build(){// 船錨
  statue(()=>[[cyl(.75,.75,10,0,6),'#ffd23e'],[new T.TorusGeometry(1.5,.5,7,16).translate(0,12.3,0),'#ffd23e'],[box(6,1.1,1.1,0,9.3),'#ffd23e'],[sweep([[-5,4.6,0],[-3.4,1.6,0],[0,.6,0],[3.4,1.6,0],[5,4.6,0]],[.75,.75],.75,{n:14,m:8}),'#ffd23e'],...[-1,1].map(s=>[new T.ConeGeometry(1.4,2.6,6).rotateZ(-s*.5).translate(s*5.2,5.4,0),'#ffd23e'])],.95);
  const f=c=>put([[sweep([[-13,1.6,0],[-9,.2,0],[8,.1,0],[12,1.2,0]],[2,2],2.4,{n:12,m:9}),c],[box(23,.8,4.6,-.3,2.1),'#ffffff'],[box(3.2,5.4,4,9,5),'#ffffff'],[box(3.6,.7,4.4,9,7.9),'#1c3f94'],[cyl(.8,.8,2.4,10,9),'#e23b2e'],...[-8.6,-5.2,-1.8,1.6,5].flatMap((x,i)=>[0,1,2].slice(0,i%2?3:2).map(j=>[box(3.1,1.7,4,x,3.4+j*1.75),['#e23b2e','#ffb02e','#2f9a6a','#2f6fd0','#ff8fc0'][(i*2+j)%5]]))],.18),a=f('#1c3f94'),b=f('#c23b2a');
  const bo=put(rim(36,i=>[[new T.TorusGeometry(1.15,.42,7,16).translate(0,1.7,0),i%2?'#ff5a3a':'#ffffff']]),.1);return t=>{sail(a,t,.45,-19,158,56);sail(b,t,.45,162,158,56)}}},

/* 阿猴鮪魚：椰子樹、白色燈塔和跳出海面的鮪魚 */
akau:{sky:['#1493dc','#7fe0f0','#fdf7cf'],cl:['#bfeaf0','#ffffff'],pad:['#53309c','#432582'],trim:['#ffd23e','#30136e','#7b45e0','#f3ecff'],
 band:band('#4a2496',(g,i)=>{const s=i%2?1:-1;g.scale(s,1);g.beginPath();g.moveTo(16,0);g.lineTo(28,-13);g.lineTo(28,13);g.closePath();g.fillStyle='#ffd23e';g.fill();dot(g,-2,0,21,12,i%2?'#ffd23e':'#7fe0f0');dot(g,-13,-3,3,3,INK,0)}),
 paint(p){const{g}=p;p.mount(980,S-20,560,110,'#5fbf8a');p.mount(3300,S-20,620,128,'#5fbf8a');p.mount(3700,S-20,420,86,'#4fae7a');p.sea('#1fb8c8','#b8fbf2',100);
  p.mount(mid,S-60,520,72,'#f3dd9a');p.mount(mid+30,S-50,360,70,'#58b46a');
  // 燈塔
  p.box(mid-130,S+6,96,46,'#ffffff',5);p.box(mid+40,S+6,96,46,'#ffffff',5);p.poly([[mid-42,S+8],[mid-28,S+168],[mid+28,S+168],[mid+42,S+8]],'#ffffff',7);p.box(mid-38,S+168,76,11,'#3a4152',4);p.box(mid-23,S+178,46,34,'#ffe08a',5);g.beginPath();g.arc(mid,S+212,30,0,Math.PI);g.closePath();g.fillStyle='#3a4152';g.fill();p.ink(5);p.box(mid-13,S+44,26,30,'#7fb8d8',4);p.box(mid-10,S+108,20,24,'#7fb8d8',4);
  // 礁石和漁船
  for(const[x,h]of[[1500,60],[1570,86],[2700,74],[2620,48],[420,66]])p.poly([[x-60,S-20],[x-34,S+h*.7],[x-6,S+h],[x+26,S+h*.6],[x+58,S-20]],'#8a7f92',6);for(const x of[240,700,2960,3560]){p.poly([[x-62,S+16],[x-44,S-14],[x+46,S-14],[x+66,S+20]],'#ffffff',5);p.box(x-18,S+14,36,26,'#7b45e0',5);p.line([[x+28,S+16],[x+28,S+72]],INK,5)}},
 build(){const palm=s=>{const A=[[sweep([[0,0,0],[s*.8,4.5,0],[s*2.2,9,0]],[.62,.42],.55,{n:7,m:7}),'#a8764a']];for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.3;A.push([sweep([[s*2.2,9,0],[s*2.2+Math.cos(a)*2.8,10.2,Math.sin(a)*2.8],[s*2.2+Math.cos(a)*5,7.9,Math.sin(a)*5]],[.85,.2],.16,{n:7,m:6,ref:[0,1,0]}),i%2?'#3faf5a':'#58c96a'])}for(const[x,z]of[[.7,.4],[-.6,.5],[0,-.7]])A.push([orb(.6,s*2.2+x,8.5,z),'#7a4a2a']);return A};
  const G=[0,1,2].map(k=>{const A=[];for(let i=k;i<21;i+=3){const a=i/21*360+8.6;for(const[g,c,n]of palm(i%2?1:-1))A.push([spin(g.scale(1.15,1.15,1.15),a,109,36.8),c,n])}return put(A,.13)});
  const a=leap('#2b4fa8','#dfe9f5','#ffd23e'),b=leap('#2b4fa8','#dfe9f5','#ffd23e'),c=leap('#2b4fa8','#dfe9f5','#ffd23e');return t=>{G.forEach((m,k)=>{m.rotation.y=Math.sin(t*.9+k*2)*.0022;m.position.y=Math.sin(t*1.1+k)*.06});a(t,-14,6);b(t+3,16,6.7);c(t+1,176,5.6)}}},

/* 後山飛魚：大海、高山、稻田、熱氣球和飛魚 */
houshan:{sky:['#1a8fe0','#8fe0fa','#e9fbf4'],cl:['#bfe6f5','#ffffff'],pad:['#0f5f8c','#0b4d74'],trim:['#ffd23e','#0b4f7c','#16b9e6','#eafaff'],
 band:waves('#0f5f8c','#1f8fd0','#5fcdf0'),
 paint(p){const{g}=p;p.hills(S-30,[[1,150,1.7],[1,0,0]],'#8fcfb0',0);const rk=(x,w,h,c)=>{p.poly([[x-w,S-40],[x-w*.62,S+h*.5],[x-w*.4,S+h*.46],[x-w*.12,S+h],[x+w*.14,S+h*.72],[x+w*.36,S+h*.84],[x+w*.7,S+h*.34],[x+w,S-40]],c,7);p.line([[x-w*.1,S+h*.8],[x-w*.22,S+h*.3]],'rgba(20,70,60,.35)',7);p.line([[x+w*.32,S+h*.62],[x+w*.2,S+h*.16]],'rgba(20,70,60,.35)',7)};
  g.clearRect(0,0,W,H);rk(900,420,210,'#4fa886');rk(340,380,170,'#5fb894');rk(3420,430,220,'#4fa886');rk(3920,300,150,'#5fb894');rk(1370,250,120,'#6fc49c');rk(2860,250,112,'#6fc49c');p.sea('#1f9fdc','#bdf2ff',110);
  // 礁岩和拱橋
  for(const[x,w,h]of[[mid-20,120,74],[mid+130,84,52],[mid-150,66,38]])p.mount(x,S-30,w,h,'#5f7a6a',6);g.beginPath();for(let i=0;i<5;i++){const x=mid+190+i*84;g.moveTo(x,S-14);g.quadraticCurveTo(x+42,S+52,x+84,S-14)}p.ink(19);g.beginPath();for(let i=0;i<5;i++){const x=mid+190+i*84;g.moveTo(x,S-14);g.quadraticCurveTo(x+42,S+52,x+84,S-14)}p.ink(10,'#fff3dc');
  // 稻田
  for(const x0 of[560,3080])for(let i=0;i<4;i++)p.poly([[x0+i*30,S-46+i*18],[x0+18+i*30,S-28+i*18],[x0+590-i*30,S-28+i*18],[x0+610-i*30,S-46+i*18]],i%2?'#ffd95a':'#c8dc5a',5)},
 build(){const C=[['#ff5a45','#ffd23e'],['#ffffff','#16b9e6'],['#7b45e0','#ff8fc0'],['#ffb02e','#ffffff'],['#2f9a6a','#ffe14d'],['#ff6f9d','#ffffff']],B=[[-24,72],[-9,80],[19,75],[158,76],[188,82],[205,71]].map(([a,y],i)=>{const[c,d]=C[i],A=[];for(let k=0;k<8;k++)A.push([new T.SphereGeometry(4.6,3,12,k*Math.PI/4,Math.PI/4,0,2.35).scale(1,1.12,1),k%2?c:d]);A.push([cyl(3.1,1.2,1.6,0,-4.3),c],[box(1.9,1.5,1.9,0,-7.6),'#b5733a']);for(const x of[-.8,.8])A.push([cyl(.07,.07,2,x,-6),INK,1]);return[put(A,.15),a,y]});
  const f=()=>leap('#1f9fe0','#e8f8ff','#0b4f7c',{wing:1}),a=f(),b=f(),c=f(),d=f();return t=>{B.forEach(([G,q,y],i)=>{place(G,q+Math.sin(t*.05+i)*3,152,y+Math.sin(t*.35+i*1.3)*2.2)});a(t,-12,4.6,20);b(t+.5,-7,4.6,16);c(t+2.4,14,5.4,19);d(t+1,178,4.8,19)}}},

/* 漁翁島海豚：夜晚的跨海大橋、玄武岩、海豚和煙火 */
penghu:{l:'night',sky:['#0f1c50','#1f3f8c','#3f7ab8'],cl:['#22387a','#2f4c94'],star:1,pad:['#22408c','#1a3274'],trim:['#8fe8ff','#12267c','#2b5cf0','#2a3a78'],
 band:waves('#16307a','#2f62d8','#57b6ee'),
 paint(p){const{g}=p;p.hills(S+16,[[2,14,1.2],[5,6,0]],'#243a78',5);p.sea('#1f4a98','#6fb0f0',110);
  // 玄武岩
  const rock=(x0,n,h)=>{for(let i=0;i<n;i++){const y=h*(.6+.4*Math.sin((i+.8)/n*Math.PI))+(i*37%5)*5;p.box(x0+i*30,S-50,30,y+50,i%3?'#5f6a92':'#727ea8',5);p.box(x0+i*30+5,S-44,6,y+34,'#8794c4',0);p.box(x0+i*30+4,S+y-9,22,7,'#8f9cc8',0)}};rock(700,15,120);rock(3180,13,104);
  // 跨海大橋
  const a=mid-760,b=mid+900;for(let i=0;i<=12;i++){const x=a+i*(b-a)/12;p.box(x-8,S-60,16,72,'#5f7ab8',4)}p.box(a,S+8,b-a,18,'#a8c0f0',5);for(const x of[mid-230,mid+230]){p.line([[x-34,S+10],[x,S+190],[x+34,S+10]],INK,20);p.line([[x-34,S+10],[x,S+190],[x+34,S+10]],'#e8f2ff',11);for(let i=1;i<7;i++)for(const s of[-1,1])p.line([[x,S+184-i*9],[x+s*i*34,S+24]],'#8fe8ff',3)}
  for(let i=0;i<=40;i++){const x=a+i*(b-a)/40;p.oval(x,S+34,6,6,['#ffe08a','#ff8fc0','#8fe8ff'][i%3],0);p.box(x-5,S-26-(i%3)*12,10,30,'rgba(255,224,138,.35)',0)}
  // 小漁村
  for(let i=0;i<8;i++){const x=120+i*66;p.box(x,S-30,58,58,'#4a5890',5);p.poly([[x-6,S+28],[x+29,S+50],[x+64,S+28]],'#c8584a',5);p.box(x+18,S-4,20,20,'#ffd76a',0)}p.poly([[3780,S-20],[3788,S+120],[3820,S+120],[3828,S-20]],'#e8f2ff',6);p.box(3782,S+120,44,26,'#ffe08a',5)},
 build(){const f=()=>leap('#5fb8f5','#eef8ff','#3f8fd8'),a=f(),b=f(),c=f();put(rim(60,i=>[[orb(.62,0,.9),['#8fe8ff','#ffe08a','#ff8fc0'][i%3]]]),.08,1);
  // 煙火：只在沒有球在飛的時候放，免得搶眼
  const sh=[];{const pos=[];for(let i=0;i<18;i++){const q=i/18*Math.PI*2,c=Math.cos(q),s=Math.sin(q);for(const[r0,r1,w]of[[.45,1,.035],[.2,.36,.02]])pos.push(c*r0-s*.008,s*r0+c*.008,0,c*r1-s*w,s*r1+c*w,0,c*r1+s*w,s*r1-c*w,0)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   for(let i=0;i<6;i++){const m=new T.Mesh(G,flat({color:['#ff8fc0','#ffe08a','#8fe8ff'][i%3],transparent:true,depthWrite:false,side:T.DoubleSide}));root.add(m);sh.push({m,a:[-15,6,17,168,184,197][i],y:[84,92,80,90,82,88][i],o:i%3*1.25+(i>2?.6:0),k:0})}}
  let fade=1,lt=0;return t=>{a(t,-9,5.4,17);b(t+.45,-3,5.4,14);c(t+2,178,5,17);fade+=((ball.visible?0:1)-fade)*Math.min(1,Math.max(0,t-lt)*5);lt=t;for(const s of sh){const u=((t+s.o)%3.8)/1.7;s.m.visible=u<1&&fade>.03;if(!s.m.visible)continue;const e=1-(1-u)**3;place(s.m,s.a,164,s.y-u*u*3);s.m.scale.setScalar(2+e*11);s.m.material.opacity=(1-u*u)*fade*.95}}}}
};

/* ==================== 換球場 ==================== */
// 遠景：一圈畫，重複兩次，所以外野方向和本壘方向都看得到主景
const R0=170,Y0=40,HT=H*(Math.PI*R0/W),skyG=(()=>{const n=96,pos=[],uv=[],ix=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);for(const y of[18,Y0+HT]){pos.push(R0*c,y,-45+R0*s);uv.push(i/n*2,(y-Y0)/HT)}}for(let i=0;i<n;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g})();
const view=new T.Mesh(skyG,flat({transparent:true,depthWrite:false,side:T.DoubleSide}));view.renderOrder=-1;view.frustumCulled=false;view.visible=false;S3.add(view);
const sky=q=>tex(1024,512,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h*.5);a.addColorStop(0,q.sky[0]);a.addColorStop(.62,q.sky[1]);a.addColorStop(1,q.sky[2]);g.fillStyle=a;g.fillRect(0,0,w,h);
  // 星星小而暗，不會和球搞混
  if(q.star){g.fillStyle='rgba(200,215,255,.55)';for(let i=0;i<150;i++)g.fillRect(R()*w,R()*h*.36,1.3,1.3)}
  for(let i=0;i<12;i++){const x=i*85+R()*36,y=h*(.13+.2*R()),k=8+R()*9;for(const[c,dy]of[[q.cl[0],4],[q.cl[1],0]]){g.fillStyle=c;for(const X of[x,x-w,x+w]){g.beginPath();if(q.streak){g.roundRect(X-k*4,y+dy,k*8,k*.55,k*.3);g.roundRect(X-k*2.2,y+dy+k*.9,k*7,k*.42,k*.2)}else for(const[a,b,r]of[[0,0,1],[-1.2,.25,.72],[1.2,.2,.75],[.55,-.5,.8],[-.5,-.35,.7],[-2.1,.45,.45],[2.1,.42,.5]]){g.moveTo(X+a*k+r*k,y+b*k+dy);g.arc(X+a*k,y+b*k+dy,r*k,0,7)}g.fill()}}}});
const pads=([a,b])=>tex(512,128,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.28)';for(let i=0;i<4;i++)g.fillRect(i*128,0,5,h)});
const own={d:dome.material.map,p:RM[0].map,b:RM[5].map},TR=[1,3,7,9];let cur='',anim=null;
view.onBeforeRender=()=>anim?.(time());
function set(k){const q=L[k];k=q?k:'';if(k===cur)return q;cur=k;anim=null;
  for(const[m,o]of[[dome.material,own.d],[RM[0],own.p],[RM[5],own.b]])if(m.map!==o)m.map.dispose();
  root.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.transparent)o.material.dispose()}});root.clear();view.material.map?.dispose();view.visible=!!q;
  sd=5;dome.material.map=q?sky(q):own.d;RM[0].map=q?pads(q.pad):own.p;RM[5].map=q?tex(512,64,q.band):own.b;view.material.map=null;
  if(q){view.material.map=tex(W,H,g=>{g.save();g.translate(0,H);g.scale(1,-1);q.paint(pen(g));g.restore()});view.material.needsUpdate=true;anim=q.build();/* 先擺好位置，第一格才不會出現在場中央 */anim?.(time())}
  return q}
return{L,set,view,trim:(q,i)=>q&&TR.includes(i)?q.trim[TR.indexOf(i)]:null,get cur(){return cur}}};
