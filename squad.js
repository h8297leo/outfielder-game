/* 看台前面的啦啦隊：生涯職棒請了「整車啦啦隊」才出現，站在全壘打牆上面那圈走道，主場和客場都在。由 season.js 的 dress() 開關。
   人物照 dugout.js 的大頭粗線造型，每個零件只畫一次再複製很多份，手機才跑得順。
   站位和舞步在最上面。彩球不要用白色，會和球搞混；正中央要留空，打者才看得到球 */
window.makeSquad=X=>{
const{T,S3,bake,sweep,sph,at,mix,cl,time}=X,D=Math.PI/180,SIZE=1.75,
// 站在哪裡：以中外野正中央為 0 度，往右為正，180 度在本壘後方。左右兩邊對稱
SPOT=[8,11,14,17,40,43,46,49,96,100,104,108,163,167,171,175].flatMap(a=>[-a,a]),
// 舞步：兩個動作輪流做，[左手, 右手, 身體歪幾度（弧度）]，手 0 是垂下、3.1 是舉直；r 是轉圈
MOVE=[{k:[[2.5,2.5,0],[1,1,0]]},{k:[[2.5,.7,.16],[.7,2.5,-.16]]},{k:[[1.6,1.6,.2],[1.6,1.6,-.2]]},{k:[[2.5,2.5,.1],[2.5,2.5,-.1]],r:1}],
SAD=[.25,.25,0],HAIR=['#2b2024','#7a4526'],SKN=['#ffcfa3','#c98f62'];
const INK='#17324a',POM='#ffd23e';
const look=(v,c)=>{const sk=SKN[v],h=HAIR[v],bo=[[sweep([[0,-.12,0],[0,.24,0],[0,.58,0]],[.26,.28],.2,{n:6,m:10}),c],[sweep([[0,.2,0],[0,.32,0]],[.276,.28],.215,{n:3,m:10,open:1}),'#ffffff',1],
   [at(new T.SphereGeometry(.39,14,10),0,1,0),sk],[at(new T.SphereGeometry(.42,14,7,0,7,0,1.25),0,1.03,-.03),h]];
  for(const s of[-1,1])bo.push([at(new T.SphereGeometry(.05,8,6).scale(1,1.5,.5),s*.14,1,.375),INK,1]);
  bo.push([at(new T.TorusGeometry(.09,.022,5,8,Math.PI).rotateZ(Math.PI),0,.9,.385),INK,1]);
  // 一種綁雙馬尾穿裙子，一種短髮戴髮帶穿短褲
  if(v)bo.push([at(new T.TorusGeometry(.4,.035,5,18).rotateX(Math.PI/2+.25),0,1.16,-.01),POM],[at(new T.CylinderGeometry(.275,.29,.26,10).scale(1,1,.8),0,-.1,0),'#ffffff']);
  else{bo.push([at(new T.CylinderGeometry(.25,.44,.34,12).scale(1,1,.85),0,-.12,0),'#ffffff']);for(const s of[-1,1])bo.push([sweep([[s*.36,1.16,-.06],[s*.58,1.06,-.08],[s*.56,.72,-.06]],[.13,.07],.12,{n:6,m:7}),h],[at(new T.SphereGeometry(.075,8,6),s*.38,1.18,-.05),POM])}
  return{body:bo,
   arm:[[sweep([[0,.03,0],[0,-.22,0]],[.11,.1],.1,{n:3,m:7}),c],[sweep([[0,-.18,0],[0,-.5,0]],[.08,.07],.075,{n:3,m:7}),sk]],
   pom:[[new T.IcosahedronGeometry(.25,1),POM],...[0,1,2,3,4,5].map(i=>[at(new T.ConeGeometry(.1,.2,5).rotateX(Math.PI/2).translate(0,0,.27).rotateY(i*Math.PI/3),0,0,0),i%2?c:POM])],
   leg:[[sweep([[0,.03,0],[0,-.3,0]],[.125,.1],.12,{n:3,m:7}),sk],[sweep([[0,-.26,0],[0,-.46,0]],[.11,.105],.11,{n:3,m:7}),'#ffffff'],[sweep([[0,-.52,-.07],[0,-.52,.16]],.1,.08,{ref:[0,1,0],n:3,m:7}),c]]}};
const G=new T.Group();G.visible=false;S3.add(G);
const N=SPOT.length/2,M=new T.Matrix4(),A=new T.Matrix4(),B=new T.Matrix4(),E=new T.Euler(0,0,0,'YXZ'),O=SPOT.map((a,i)=>{const r=a*D,x=76.75*Math.sin(r),z=-45-77.75*Math.cos(r),out=Math.abs(a)<90;/* 外野的看本壘，內野的看球場中間 */return{v:(i>>1)%2,g:i>>3,M:new T.Matrix4().makeRotationY(Math.atan2(-x,(out?0:-45)-z)).scale(new T.Vector3(SIZE,SIZE,SIZE)).setPosition(x,3.06,z)}});
let col='',P=[],ph=0,last=0,hype=0,sad=0;
function build(c){for(const q of P)for(const m of q.m){m.geometry.dispose();m.dispose()}G.clear();P=[];col=c;
  for(const v of[0,1]){const L=look(v,c);for(const k in L){const n=k==='body'?N:N*2,b=bake(L[k],.045),m=b.children.map(o=>{const q=new T.InstancedMesh(o.geometry,o.material,n);q.frustumCulled=false;q.instanceMatrix.setUsage(T.DynamicDrawUsage);G.add(q);return q});P.push({v,k,m})}}
  // 兩層（上色和描邊）共用同一份位置
  for(const q of P)q.m[1].instanceMatrix=q.m[0].instanceMatrix;
  P[0].m[0].onBeforeRender=()=>dance();dance(1)}
const rot=(m,x,y,z,a,b,c)=>m.makeRotationFromEuler(E.set(x,y,z)).setPosition(a,b,c);
function dance(f){const t=time(),d=cl(t-last,0,.1);if(!f&&t===last)return;last=t;hype=Math.max(0,hype-d*.3);sad=Math.max(0,sad-d);ph+=d*mix(1.7,2.7,cl(hype));
  const n=[0,0],low=cl(sad*2);
  for(const o of O){const q=ph+o.g*.25,b=Math.floor(q),u=q-b,mv=MOVE[(Math.floor(b/8)+o.g)%MOVE.length],s=cl(u*2.2),e=s*s*(3-2*s),p=mv.k[(b+1)%2],w=mv.k[b%2],i=n[o.v]++;
    const g=j=>mix(mix(p[j],w[j],e),SAD[j],low),hop=Math.sin(u*Math.PI)*mix(.07,.5,cl(hype))*(1-low),tw=mv.r&&b%8>5?(b%8-6+u)*Math.PI*(1-low):0,kick=(b%2?1:-1)*Math.sin(u*Math.PI)*mix(.35,.8,cl(hype))*(1-low);
    M.multiplyMatrices(o.M,rot(A,0,tw,0,0,hop,0));const Bd=B.multiplyMatrices(M,rot(A,low*.18,0,g(2),0,.66,0));
    for(const x of P){if(x.v!==o.v)continue;const m=x.m[0];
      if(x.k==='body')m.setMatrixAt(i,Bd);
      else for(const s of[-1,1]){const j=i*2+(s>0?1:0);if(x.k==='leg')m.setMatrixAt(j,A.multiplyMatrices(M,rot(A,s*kick>0?-Math.abs(kick):0,0,0,s*.14,.66,0)));
        else{const a=g(s<0?0:1);rot(A,-.12,0,s*a,s*.29,.47,.03);if(x.k==='pom'){const y=-.66;A.multiply(C.makeTranslation(0,y,0))}m.setMatrixAt(j,A.premultiply(Bd))}}}}
  for(const q of P)q.m[0].instanceMatrix.needsUpdate=true}
const C=new T.Matrix4();
return{// c 是我們球隊的顏色，空的就收起來
  set(c){if(c&&c!==col)build(c);G.visible=!!c},
  // 球迷歡呼的時候跟著跳高；對手表現好就垂頭喪氣
  cheer(v,foe){if(foe){if(v>.6){sad=Math.max(sad,1.8);hype=0}}else if(v>.35){hype=Math.max(hype,v);sad=0}},
  get on(){return G.visible},G}};
