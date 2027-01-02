/* 生涯家裡的屋頂造型。正常款：現代單斜、四面斜、太陽能板、閣樓、日式瓦屋、草皮、廟宇飛簷。搞笑款：斗笠、計分板、珍珠奶茶、西瓜、接到球的大手套、飛碟。
   原本的斜屋頂、露台、城堡、巨蛋、大球帽還在 home3d.js。名字和價錢在 house.js 的 HOUSE。由 home3d.js 建立。
   每一款拿到 {w 牆寬, h 一半, y 屋頂從哪個高度開始, c 牆壁顏色, r 屋頂顏色, sign 畫字的板子}，
   回傳 {Q 零件, up 有多高, an 冠軍戒指套在哪裡, add 另外貼上去的字}。房子中間的 z 是 -2.5，牆的正面大約是 0。
   戒指的洞半徑大約 .66，最多往上疊 1.25 公尺，所以 an 那裡要有一根細的東西讓它套。每款都要有一大塊用 r，換顏色才看得出來 */
window.makeRoofs=function({T,at,sph,box,cyl,rod,poly,seam,INK}){
const PI=Math.PI,Z=-2.5,W='#fffdf2',GOLD='#ffcf3a',
 dark=(c,k=.72)=>'#'+new T.Color(c).multiplyScalar(k).getHexString(),
 tube=(P,r,n=24)=>new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),n,r,8),
 // 一片彎的面，f(u,v) 回傳位置。每一片各自有邊，接縫的粗線才會岔開
 surf=(f,nu,nv)=>{const P=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)P.push(...f(i/nu,j/nv));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g},
 half=(rx,ry,len,y,z,a=-PI/2,b=PI)=>at(new T.CylinderGeometry(1,1,len,Math.max(2,Math.round(b*10)),1,false,a,b).rotateX(-PI/2).scale(rx,ry,1),0,y,z),
 slab=(w,y,r)=>box(w+.5,.3,5.3,0,y+.08,Z);

/* 廟的一層屋頂：兩頭往上翹。hw 一半寬、hd 一半深、y 屋簷、rise 多高、lift 翹多少 */
const tier=(hw,hd,y,rise,lift,r)=>{const L=u=>lift*Math.abs(u*2-1)**3,X=u=>(u*2-1)*hw,S=(u,t,s)=>[X(u),y+L(u)+rise*t**1.45,Z+s*hd*(1-t)],E=(u,s,k)=>[X(u),y+L(u)-k*.22,Z+s*hd],P=[
  [surf((u,t)=>S(u,t,1),20,7),r],[surf((u,t)=>S(1-u,t,-1),20,7),r],
  [surf((u,k)=>E(u,1,1-k),20,1),GOLD],[surf((u,k)=>E(1-u,-1,1-k),20,1),GOLD],[surf((u,k)=>[X(u),y+L(u)-.22,Z-hd+2*hd*k],20,1),dark(r)],
  ...[0,1].map(u=>[surf((t,k)=>{const q=u?1-t:t,a=S(u,Math.abs(q*2-1)<1e-6?1:1-Math.abs(q*2-1),1),z=Z-hd+2*hd*q;return[a[0],k*(a[1]-(y+L(u)-.22))+y+L(u)-.22,z]},14,1),r])];
 // 瓦片一條一條的線
 const n=Math.round(hw*2.6);for(let i=1;i<n;i++)P.push([tube([0,.25,.5,.75,1].map(t=>{const a=S(i/n,t,1);return[a[0],a[1]+.02,a[2]+.03]}),.055,10),dark(r,.8),1]);
 // 屋脊，兩端像燕子尾巴
 P.push([tube([[-hw-.15,y+rise+lift+.55,Z],[-hw*.8,y+rise+lift*.55+.1,Z],[-hw*.4,y+rise+.1,Z],[hw*.4,y+rise+.1,Z],[hw*.8,y+rise+lift*.55+.1,Z],[hw+.15,y+rise+lift+.55,Z]],.17,30),GOLD]);return P};
const dragon=(s,x,y)=>{const g='#2f9d6a',p=(a,b)=>[s*(x-a),y+b,Z+.15];return[[tube([p(-1.15,.1),p(-.85,.55),p(-.45,.2),p(-.1,.5),p(.2,.75)],.2,26),g],[at(sph(.31).scale(1.25,.9,1),...p(.34,.8)),g],[at(sph(.055),s*(x-.42),y+.92,Z+.43),INK,1],[rod(p(.2,.95),p(.02,1.3),.045),GOLD],[at(new T.ConeGeometry(.13,.34,8).rotateZ(s*.5),...p(-1.2,.0)),'#ff8a3a']]};

// 平的多邊形，點照順序圍一圈，各自有邊
const face=(...p)=>{const P=[],I=[];p.forEach(q=>P.push(...q));for(let i=1;i<p.length-1;i++)I.push(0,i,i+1);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g},
 // 四面斜的屋頂：下面半寬 a 半深 b，上面半寬 c 半深 e，高 H
 hip=(a,b,c,e,y,H,r)=>{const p=(x,z,h)=>[x,y+h,Z+z],A=[p(-a,b,0),p(a,b,0),p(a,-b,0),p(-a,-b,0)],B=[p(-c,e,H),p(c,e,H),p(c,-e,H),p(-c,-e,H)];return[...[0,1,2,3].map(i=>{const j=(i+1)%4;return[face(A[i],A[j],B[j],B[i]),r]}),[face(...B),r]]},
 chim=(x,y,z,H)=>[[box(.75,H,.75,x,y+H/2,z),'#b5583f'],[box(.95,.22,.95,x,y+H,z),W]],
 pane=(x,y,z,w,h)=>[[box(w+.24,h+.24,.16,x,y,z),W],[box(w,h,.2,x,y,z+.02),'#8fd4f5',1],[box(.08,h,.24,x,y,z+.02),W,1],[box(w,.08,.24,x,y,z+.02),W,1]];

const R={
 // 現代單斜：一整片往右邊高起來，下面一排長窗
 slant({h,y,c,r}){const a=h+.55,t=.42,P=[[at(poly([[-h,0],[h,0],[h,1.75],[-h,.3]],4.9),0,y,Z),c],[at(poly([[-a,.1],[a,1.78],[a,1.78+t],[-a,.1+t]],6),0,y,Z+.1),r],[at(poly([[-h*.1,.3],[h*.86,.3],[h*.86,1.32],[-h*.1,.72]],.14),0,y,.02),W],[at(poly([[-h*.06,.38],[h*.82,.38],[h*.82,1.2],[-h*.06,.67]],.2),0,y,.02),'#8fd4f5',1],...[.22,.52].map(u=>[box(.09,.75,.24,h*u,y+.72,.02),W,1]),...chim(-h*.5,y+.3,-3.3,2)];return{Q:P,up:2.7,an:[-h*.5,y+1.3,-3.3]}},
 // 四面斜：四邊都有屋簷的洋房，正面一道小山牆
 hip({h,y,c,r}){const a=h+.6,P=[[box(a*2,.2,6.1,0,y+.02,Z),W],...hip(a,3.05,a*.42,.05,y+.12,2.3,r),[rod([-a*.42,y+2.44,Z],[a*.42,y+2.44,Z],.12),dark(r)],[at(poly([[-1.5,0],[1.5,0],[0,1.45]],2.4),0,y+.1,-.55),r],[at(poly([[-1.12,.1],[1.12,.1],[0,1.15]],.1),0,y+.1,.68),c,1],[at(new T.CylinderGeometry(.24,.24,.12,18).rotateX(PI/2),0,y+.55,.74),'#8fd4f5'],...chim(h*.58,y+.6,-3,2.3)];return{Q:P,up:3.2,an:[h*.58,y+2.05,-3]}},
 // 太陽能板：前面整片斜屋頂鋪滿藍色的板子
 solar({h,y,r}){const a=h+.5,H=2.1,zf=.55,L=Math.hypot(H,zf-Z),q=Math.atan2(H,zf-Z),on=g=>g.rotateX(q).translate(0,y+.15+H/2,(zf+Z)/2),P=[[at(poly([[-3.05,0],[3.05,0],[0,H]],a*2).rotateY(PI/2),0,y+.1,Z),r],[rod([-a,y+.14+H,Z],[a,y+.14+H,Z],.13),dark(r)]];for(let i=0;i<5;i++)for(let j=0;j<2;j++){const w=(a*2-1.2)/5,d=(L-.9)/2,x=(i-2)*w,z=(j-.5)*d;P.push([on(box(w-.1,.14,d-.1,x,.12,z)),'#1f4f9a'],...[1,2].map(k=>[on(box(.035,.16,d-.14,x-w/2+k*w/3,.125,z)),'#8fc4f0',1]),...[-1,1].map(k=>[on(box(w-.14,.16,.035,x,.125,z+k*d/6)),'#8fc4f0',1]))}P.push(...chim(-h*.62,y+1,-3.2,1.95));return{Q:P,up:3.2,an:[-h*.62,y+1.95,-3.2]}},
 // 閣樓：下半截很陡，開三扇老虎窗
 attic({h,y,r}){const a=h+.4,P=[[box(a*2+.2,.22,5.9,0,y+.04,Z),W],...hip(a,2.85,a-.55,2.1,y+.14,1.9,r),[box(a*2-.85,.16,4.5,0,y+2.08,Z),W],...hip(a-.6,2.05,a*.45,.3,y+2.14,.75,dark(r,.88)),...[-.62,0,.62].flatMap(u=>{const x=u*h;return[[box(1.02,1.15,1.3,x,y+.92,-.35),W],[at(poly([[-.72,0],[.72,0],[0,.52]],1.6),x,y+1.45,-.35),r],...pane(x,y+.9,.33,.62,.75)]}),...chim(h*.34,y+2.2,-3,1.25)];return{Q:P,up:3.7,an:[h*.34,y+2.72,-3]}},
 // 日式瓦屋：屋簷很寬，微微往上彎，一排圓瓦，上面還有一截山牆
 wafu({h,y,r}){const a=h+1,d=dark(r,.8),k=h*.62,S=(u,t,s)=>[(u*2-1)*(a+(k-a)*t),y+.1+.28*Math.abs(u*2-1)**4*(1-t)+1.15*t**1.3,Z+s*(3.25+(1.3-3.25)*t)],D=(v,t,s)=>[s*(a+(k-a)*t),y+.1+.28*Math.abs(v*2-1)**4*(1-t)+1.15*t**1.3,Z+(v*2-1)*(3.25+(1.3-3.25)*t)],P=[[surf((u,t)=>S(u,t,1),16,6),r],[surf((u,t)=>S(1-u,t,-1),16,6),r],[surf((v,t)=>D(1-v,t,1),12,6),r],[surf((v,t)=>D(v,t,-1),12,6),r],[box(h*2+.5,.25,5.4,0,y+.02,Z),'#8a5a34']];
  const n=Math.round(a*3);for(let i=0;i<=n;i++){const u=i/n;P.push([tube([0,.33,.66,1].map(t=>{const q=S(u,t,1);return[q[0],q[1]+.03,q[2]+.03]}),.06,8),d,1],[at(sph(.13),...S(u,0,1)),d])}
  // 上面的山牆屋頂
  P.push([box(k*2-.3,.5,2.3,0,y+1.35,Z),'#fffdf2'],[at(poly([[-1.75,0],[1.75,0],[0,1.15]],k*2+.5).rotateY(PI/2),0,y+1.45,Z),r]);for(let i=1;i<Math.round(k*3);i++){const x=-k-.25+i*(k*2+.5)/Math.round(k*3);P.push([rod([x,y+1.5,Z+1.78],[x,y+2.62,Z+.05],.055),d,1])}
  P.push([box(k*2+.7,.3,.36,0,y+2.68,Z),d],...[-1,1].map(s=>[at(box(.28,.62,.44,0,0,0).rotateZ(-s*.2),s*(k+.36),y+2.85,Z),d]),...chim(h*.3,y+2,-3.1,1.9));return{Q:P,up:4.1,an:[h*.3,y+2.9,-3.1]}},
 // 草皮：屋頂是一層厚厚的草，邊邊的草亂長，還開了花
 grass({h,y,c,r}){const g='#57b84a',q=h+.6,H=2.05,P=[[at(poly([[-q,0],[q,0],[0,H+.35]],5.7),0,y,Z),g],[at(poly([[-q+.5,-.02],[q-.5,-.02],[0,H-.15]],.2),0,y,.42),r],[at(poly([[-h+.4,.1],[h-.4,.1],[0,H-.6]],.1),0,y,.55),c,1],[at(new T.CylinderGeometry(.34,.34,.16,20).rotateX(PI/2),0,y+.62,.6),W],[at(new T.CylinderGeometry(.23,.23,.2,20).rotateX(PI/2),0,y+.62,.62),'#8fd4f5',1]];
  const n=9;for(const s of[-1,1])for(let i=0;i<=n;i++)for(const z of[.2,-1.1]){const u=(i+.15)/(n+.3),l=.42+(i*7%5)*.07;P.push([at(new T.ConeGeometry(.2,l,5).rotateZ(-s*(.35+(i%3-1)*.25)),s*q*(1-u),y+(H+.35)*u+l*.3,z),i%2?'#6ccb5c':'#43a33f'])}
  ['#ffffff','#ffd23e','#ff7fb0','#ffffff','#ff9d2e'].forEach((k,i)=>{const u=[.18,.5,.78,.62,.3][i],s=i>2?1:-1,x=s*q*(1-u),Y=y+(H+.35)*u;P.push([rod([x,Y,.45],[x+s*.08,Y+.55,.5],.035),'#3a8f38'],[at(sph(.17).scale(1,1,.6),x+s*.08,Y+.62,.52),k],[at(sph(.07),x+s*.08,Y+.62,.64),k==='#ffd23e'?'#ff9d2e':'#ffd23e',1])});
  P.push([box(.75,1.9,.75,h*.5,y+1.7,-3.2),'#b5583f'],[box(.95,.22,.95,h*.5,y+2.7,-3.2),W]);return{Q:P,up:2.9,an:[h*.5,y+1.8,-3.2]}},
 // 斗笠：竹編的大圓錐，緞帶和綁帶是屋頂顏色
 hat({h,y,r}){const q=h+1.05,H=2.75,d=.82,b='#ecc978',cone=(a,b2,t,y0,o=0)=>at(new T.CylinderGeometry(b2,a,t,32,1,!!o).scale(1,1,d),0,y0+t/2,Z),at0=v=>q*(1-v/H),P=[[at(new T.ConeGeometry(q,H,32).scale(1,1,d),0,y+.1+H/2,Z),b],[cone(at0(.55)+.07,at0(1)+.07,.45,y+.65),r]];
  for(const v of[.16,.34,1.25,1.55,1.85,2.15])P.push([at(new T.TorusGeometry(at0(v)+.02,.035,6,40).rotateX(PI/2).scale(1,1,d),0,y+.1+v,Z),'#c99a45',1]);
  for(let i=0;i<22;i++){const a=i/22*PI*2,p=(v,o=.02)=>[Math.cos(a)*(at0(v)+o),y+.1+v,Z+Math.sin(a)*(at0(v)+o)*d];if(Math.sin(a)>-.3)P.push([rod(p(.02),p(.5),.03),'#c99a45',1],[rod(p(1.08),p(2.4),.025),'#c99a45',1])}
  for(const s of[-1,1])P.push([tube([[s*(q-.5),y+.15,-.9],[s*(q-.35),y-.5,-.75],[s*(q-.55),y-1.05,-.7]],.08,12),r],[at(sph(.17),s*(q-.55),y-1.15,-.7),r]);
  return{Q:P,up:H+.1,an:[0,y+.1+H*(1-.6/q),Z]}},
 // 計分板：頂樓變成球場外面那塊大計分板
 board({w,h,y,r,sign}){const a=w*.94,b=2.15,z=-1.3,Y=y+.45+b/2,P=[[slab(w,y),r],[box(a+.4,b+.4,.42,0,Y+.1,z),r],[box(a,b,.5,0,Y+.1,z),'#1f5a3c'],...[-1,1].flatMap(s=>[[rod([s*a*.36,y+.2,z-1.7],[s*a*.36,Y+.5,z-.1],.1),'#8ea1ae'],[cyl(.1,3.1,s*(h+.02),y+1.7,-3.2),'#dfe7ec'],[box(1.25,.75,.25,s*(h-.1),y+3.35,-3.1),W],...[0,1,2].flatMap(i=>[0,1].map(j=>[at(sph(.13),s*(h-.1)-.38+i*.38,y+3.19+j*.32,-2.96),'#ffe98a']))]),[cyl(.07,1.75,0,Y+b/2+1.1,z),W],[box(.95,.5,.06,.5,Y+b/2+1.68,z),GOLD]];
  const m=sign(a-.15,b-.1,(g,WW,HH)=>{const R0=[['','1','2','3','4','5','6','7','R'],['別人','0','1','0','0','0','0','0','1'],['我家','1','0','2','0','3','0','3','9']],cw=WW*.8/8,x0=WW*.2;g.textAlign='center';g.textBaseline='middle';g.strokeStyle='#ffffff66';g.lineWidth=4;for(let i=1;i<3;i++){g.beginPath();g.moveTo(14,HH*i/3);g.lineTo(WW-14,HH*i/3);g.stroke()}g.beginPath();g.moveTo(x0+cw*7,12);g.lineTo(x0+cw*7,HH-12);g.stroke();
   R0.forEach((L,j)=>L.forEach((t,i)=>{const n=/[0-9R]/.test(t);g.font=n?`${HH*.34}px "Jersey 10",Huninn,sans-serif`:`${HH*.2}px Huninn,sans-serif`;g.fillStyle=i===8||j===2?'#ffd23e':'#fffdf2';g.fillText(t,i?x0+cw*(i-.5):x0*.52,HH*(j+.53)/3)}))},768);m.position.set(0,Y+.1,z+.27);return{Q:P,up:b+2.5,an:[0,Y+b/2+.42,z],add:[m]}},
 // 珍珠奶茶：吸管和封膜是屋頂顏色，戒指套在吸管上
 tea({w,y,r}){const H=2.25,Y=y+.23,rad=v=>1.18+.4*v,P=[[slab(w,y),r],[at(new T.CylinderGeometry(1.58,1.18,H,30),0,Y+H/2,Z),'#dba876'],[cyl(1.72,.3,0,Y+H+.1,Z),r],[at(new T.CylinderGeometry(.24,.24,2.1,14),.35,Y+H+.85,Z),W],...[0,1,2].map(i=>[at(new T.CylinderGeometry(.25,.25,.3,14),.35,Y+H+.55+i*.52,Z),r,1])];
  for(let j=0;j<4;j++)for(let i=0;i<13;i++){const a=(i+(j%2)/2)/13*PI*2,v=(.18+j*.24)/H,q=rad(v)-.05;if(Math.sin(a)>-.35&&(j<3||i%3))P.push([at(sph(.145),Math.cos(a)*q,Y+v*H+(i*5%3)*.03,Z+Math.sin(a)*q),'#3a2420',1])}
  // 笑臉
  const f=Z+rad(.68)+.01;for(const s of[-1,1])P.push([at(sph(.11).scale(1,1.3,.5),s*.42,Y+H*.72,f-.07),INK,1],[at(sph(.14).scale(1.2,.6,.4),s*.72,Y+H*.6,f-.2),'#ff8f8f',1]);P.push([at(new T.TorusGeometry(.2,.045,6,14,PI).rotateZ(PI),0,Y+H*.66,f),INK,1]);
  for(const s of[-1,1])P.push([box(.16,.5,5,s*(w/2+.1),y+.45,Z),W]);return{Q:P,up:H+2.1,an:[.35,Y+H+.38,Z]}},
 // 切開的西瓜，果肉是屋頂顏色，換黃色就是小玉西瓜
 melon({h,y,r}){const a=h+.45,b=2.75,P=[[half(a,b,5.5,y,Z-.05),'#3f9b4a'],[half(a-.22,b-.2,.3,y,.68-.15+.04),'#eaf5c8'],[half(a-.42,b-.38,.3,y,.68-.15+.12),r]];
  for(let i=0;i<9;i++)P.push([half(a*1.006,b*1.006,5.52,y,Z-.05,-PI/2+.1+i*.345,.13),'#1f6a35',1]);
  for(const[x,v]of[[-.72,.16],[-.38,.2],[0,.16],[.38,.2],[.72,.16],[-.56,.42],[-.18,.45],[.2,.43],[.56,.42],[-.3,.69],[.02,.72],[.33,.68]])P.push([at(new T.SphereGeometry(.12,10,8).scale(.75,1.25,.5).rotateZ(-x*.6),x*(a-.42),y+v*(b-.38),.83),INK,1]);
  // 插在上面的叉子
  const Y=y+b;P.push(...[-.24,0,.24].map(x=>[cyl(.05,.7,x,Y+.1,Z),'#dfe7ec']),[box(.66,.16,.14,0,Y+.5,Z),'#dfe7ec'],[cyl(.085,1.6,0,Y+1.3,Z),'#dfe7ec'],[at(sph(.17).scale(1,1.3,.7),0,Y+2.1,Z),'#dfe7ec']);return{Q:P,up:b+2.2,an:[0,Y+.68,Z]}},
 // 廟：兩層翹起來的屋頂、兩條龍搶珠，中間的葫蘆套戒指
 temple({h,y,r}){const k=h*.68,P=[...tier(h+.75,3.1,y+.15,1.15,.75,r),[box(k*2-.3,1.1,2.6,0,y+1.45,Z),'#e8453a'],...[-.72,-.36,0,.36,.72].map(x=>[box(.2,.62,.14,x*k,y+1.72,Z+1.34),GOLD]),...tier(k+.35,2,y+2,1.05,.6,r),...dragon(-1,1.35,y+3.15),...dragon(1,1.35,y+3.15),[cyl(.22,.5,0,y+3.3,Z),GOLD],[at(sph(.42),0,y+3.72,Z),'#ff5a45'],[at(sph(.29),0,y+4.25,Z),GOLD],[at(new T.ConeGeometry(.1,.45,8),0,y+4.7,Z),GOLD]];return{Q:P,up:4.9,an:[0,y+3.45,Z]}},
 // 手套接到全壘打球，戒指套在大拇指上
 glove({w,h,y,r}){const d=dark(r,.78),F=(x,y0,L,q,a=0,z=Z)=>{const t=new T.CylinderGeometry(q,q*1.08,L,14);return[[at(t.rotateZ(-a),x+Math.sin(a)*L/2,y0+Math.cos(a)*L/2,z),r],[at(sph(q),x+Math.sin(a)*L,y0+Math.cos(a)*L,z),r]]},P=[[slab(w,y),W],[at(sph(1).scale(2.35,1.5,1.15),.25,y+1.45,Z-.1),r],[at(sph(1).scale(1.5,1.05,.5),.05,y+1.5,Z+.9),d],[at(new T.CylinderGeometry(1.5,1.35,.6,22).scale(1,1,.7),.35,y+.4,Z),d],...F(-.35,y+2.1,1.4,.44,-.1),...F(.58,y+2.1,1.55,.44,.03),...F(1.42,y+1.9,1.45,.42,.16),...F(2.1,y+1.5,1.25,.4,.3),...F(-2.25,y+1.15,2.15,.43)];
  // 大拇指和食指中間的網子
  for(let i=0;i<4;i++)P.push([rod([-1.85,y+1.75+i*.3,Z],[-.55,y+1.95+i*.3,Z],.085),d]);for(let i=0;i<2;i++)P.push([rod([-1.45+i*.45,y+1.6,Z+.04],[-1.45+i*.45,y+2.9,Z+.04],.085),d]);
  P.push([at(sph(.86),-.1,y+1.72,Z+1.45),'#ffffff'],[seam(.86,-.1,y+1.72,Z+1.45),'#e0322b',1]);return{Q:P,up:4.2,an:[-2.25,y+2.25,Z]}},
 // 飛碟停在屋頂，外星人也戴球帽。戒指套在天線上
 ufo({w,h,y,r}){const a=h+.35,Y=y+1.45,P=[[slab(w,y),'#c3cdd6'],...[-1,1].map(s=>[rod([s*a*.5,Y-.3,Z+.7],[s*a*.66,y+.2,Z+1.5],.11),'#8ea1ae']),...[-1,1].map(s=>[cyl(.35,.14,s*a*.66,y+.27,Z+1.5),'#8ea1ae']),[rod([0,Y-.3,Z-.8],[0,y+.2,Z-1.6],.11),'#8ea1ae'],
   [at(new T.SphereGeometry(1,32,14).scale(a,.72,2.5),0,Y,Z),r],[at(new T.TorusGeometry(1,.075,8,40).rotateX(PI/2).scale(a,2.2,2.5),0,Y,Z),'#dfe7ec'],[at(new T.CylinderGeometry(1.25,1.55,.45,26),0,Y+.75,Z),'#dfe7ec'],
   [at(sph(.62).scale(1.1,1,1),0,Y+1.5,Z),'#8fe06a'],[at(new T.SphereGeometry(.7,20,8,0,7,0,1.35).scale(1.06,1,1.02),0,Y+1.62,Z),r],[at(new T.CylinderGeometry(.58,.58,.09,20,1,false,-PI/2,PI).scale(1,1,1.1).rotateX(.18),0,Y+1.78,Z+.52),r],...[-1,1].flatMap(s=>[[at(sph(.17).scale(.85,1.25,.5).rotateZ(s*.35),s*.26,Y+1.42,Z+.55),INK,1],[at(sph(.045),s*.22,Y+1.5,Z+.66),W,1],[rod([s*.62,Y+.7,Z+.5],[s*1.05,Y+1.35,Z+.75],.1),'#8fe06a'],[at(sph(.17),s*1.07,Y+1.42,Z+.77),'#8fe06a']]),[at(new T.TorusGeometry(.13,.03,6,12,PI).rotateZ(PI),0,Y+1.16,Z+.58),INK,1]];
  for(let i=0;i<9;i++){const q=PI*(.06+i*.11);P.push([at(sph(.17),Math.cos(q)*a*1.02,Y,Z+Math.sin(q)*2.58),i%2?'#7fe0ff':'#ffe14a'])}
  const x=a*.6;P.push([cyl(.07,1.8,x,Y+1.25,Z),'#8ea1ae'],[at(sph(.2),x,Y+2.2,Z),'#ff5a45']);return{Q:P,up:4,an:[x,Y+.72,Z]}}};
return R};
