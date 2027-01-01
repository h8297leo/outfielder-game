/* 家門口的人物：跟比賽裡的守備球員（index.html 的 person()）同一種造型，臉和頭髮是自己捏的。由 career.js 建立。
   用遊戲原本的 3D 畫面畫好一張去背的人物，再貼到 2D 的家門口上。平常不畫，只有家門口和贏球畫面用到 */
window.makeBody=function({K,X}){
const{T,bake,sweep,sph,at,flat,ren}=X,WX=K.WX,V=(x,y,z)=>new T.Vector3(x,y,z);
const S=new T.Scene(),cam=new T.PerspectiveCamera(17,1,.5,40),UNIT=.0098,HY=1.75,HR=.54;
S.add(new T.HemisphereLight('#ffffff','#cfe3d2',1.7));const sun=new T.DirectionalLight('#fff6dc',2.1);sun.position.set(-3,6,6);S.add(sun);
const mk=(parts,par,w=.028)=>bake(parts,w,par);
// 一節手臂：從原點往上長 1，畫的時候再拉到兩個關節之間
const limb=(a,b,c)=>[sweep([[0,0,0],[0,.5,0],[0,1,0]],[a,b],a,{n:5,m:10}),c];
const UP=V(0,1,0),v=V(),aim=(m,a,b)=>{v.subVectors(b,a);const l=v.length();m.position.copy(a);m.quaternion.setFromUnitVectors(UP,v.normalize());m.scale.set(1,l,1)};
/* o：f 臉的設定、key、sk 膚色、hair、draw(g,mood)、j 球衣、pn 褲子、cp 帽子（沒有就不戴）、l 帽上的字、no 背號、jc 背號顏色、shoe、glove [主色,深色]、w 體型、fx 裝飾品、gear、dress 裙子顏色 */
const made=new Map();function make(o,slot){const old=made.get(slot);if(old){if(old.key===o.key)return old;old.G.removeFromParent();old.G.traverse(m=>{m.geometry?.dispose()});for(const k in old.fT){old.fT[k].map.dispose();old.fT[k].dispose()}old.tx?.forEach(t=>t.dispose())}
 const G=new T.Group(),R=new T.Group(),B=new T.Group(),H=new T.Group(),C=new T.Group(),q={key:o.key,G,R,H,C,fT:{},tx:[],legs:[],arms:[],o};G.add(R);R.add(H);H.position.y=HY;H.scale.setScalar(HR);B.scale.setScalar(.84);B.position.y=1.03;R.add(B);q.B=B;const w=o.w||1;
 for(const s of[-1,1]){const L=mk([[sweep([[0,.02,0],[0,-.42,.03],[0,-.82,0]],[.115,.088],.11,{n:8,m:10}),o.pn],...(o.sock?[[sweep([[0,-.6,.015],[0,-.7,.01],[0,-.82,0]],[.112,.1],.108,{n:8,m:12,open:1}),o.sock]]:[]),[sweep([[0,-.86,-.07],[0,-.86,.2]],.078,.062,{ref:[0,1,0],n:6,m:10}),o.shoe||'#17324a']],R);L.position.set(s*.12*w,.93,0);q.legs.push(L);
  const A={s,u:mk([limb(.082,.072,o.j)],R),f:mk([limb(.064,.055,o.sk)],R),h:mk([[sph(.075),o.sk]],R),e:mk([[sph(.071),o.j]],R)};q.arms.push(A)}
 const body=mk([[sweep([[0,.86,0],[0,1.2,0],[0,1.5,0]],[.205*w,.25*w],.16*Math.sqrt(w),{n:10,m:14}),o.j],[at(new T.CylinderGeometry(.212*w,.212*w,.07,18).scale(1,1,.8),0,.92,0),o.belt||'#17324a'],[at(new T.BoxGeometry(.09,.07,.03),0,.92,.175*w),'#ffd23e'],[at(new T.CylinderGeometry(.075,.085,.14,12),0,1.53,0),o.sk]],R,.024);
 const plate=(txt,z,c,sz)=>{const t=X.tex(256,160,g=>{g.font='150px "Jersey 10",Huninn,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(txt,128,86)});q.tx.push(t);const m=new T.Mesh(new T.PlaneGeometry(sz,sz*.625),flat({map:t,transparent:true,depthWrite:false}));m.position.set(0,1.25,z);R.add(m);return m};
 if(o.no!==undefined)plate(o.no,.2*Math.sqrt(w)+.012,o.jc,.52);
 mk([[sph(.39),o.sk],[at(sph(.085),-.39,-.04,0),o.sk],[at(sph(.085),.39,-.04,0),o.sk]],H,.026);
 const F=new T.Mesh(new T.SphereGeometry(.398,18,14,Math.PI/2-.85,1.7,1.02,1.2),null);F.renderOrder=2;H.add(F);q.F=F;q.face=m=>{F.material=q.fT[m]||=flat({transparent:true,depthWrite:false,map:X.tex(256,256,g=>o.draw(g,m))})};q.face('normal');
 const h=o.hair?.((p)=>bake(p,.026),sph,at);if(h)H.add(h);
 C.position.y=.06;H.add(C);if(o.cp){mk([[sph(.418,0,7,0,1.45),o.cp],[at(new T.CylinderGeometry(.27,.27,.05,18),0,.09,.31),o.cp],[at(sph(.05),0,.415,0),o.cp]],C,.026);if(o.l){const t=X.tex(128,128,g=>{g.font='92px Huninn,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=14;g.strokeStyle='#17324a';g.lineJoin='round';g.strokeText(o.l,64,68);g.fillStyle='#fff';g.fillText(o.l,64,68)});q.tx.push(t);const m=new T.Mesh(new T.PlaneGeometry(.27,.27),flat({map:t,transparent:true,depthWrite:false}));m.position.set(0,.235,.368);m.rotation.x=-.55;m.renderOrder=3;C.add(m)}}
 if(o.glove){const g=new T.Group(),[a,b]=o.glove,P=[[at(sph(.15).scale(1,1.12,.5),0,0,0),a],[at(sph(.09).scale(1,1.1,.4),0,-.02,.055),b],[sweep([[-.09,-.05,0],[-.16,.03,.04],[-.15,.13,.06]],[.05,.04],.04,{n:6,m:6}),a]];for(const x of[-.08,0,.08])P.push([sweep([[x,.08,0],[x*1.25,.2,.02]],[.045,.04],.04,{n:5,m:6}),a]);mk(P,g,.02);R.add(g);q.glove=g}
 q.HB=new T.Group();q.HB.position.y=-1;H.add(q.HB);q.AL=q.arms[0].b;q.AR=q.arms[1].b;if(o.fx?.neck==='neck')mk([[at(new T.TorusGeometry(.25,.035,8,20).rotateX(1.25),0,.5,.05),'#ffcf3a'],[at(sph(.075),0,.42,.3),'#ffcf3a']],B);
 o.gear?.(q,bake,sph,at);S.add(G);made.set(slot,q);return q}
/* 擺姿勢：p 是 wear.js 的 pose()，手的位置跟 2D 用同一份表 */
function put(q,p){const w=q.o.w||1;q.R.position.y=p.dy*UNIT;q.R.rotation.set(0,p.yaw||0,0);q.G.rotation.z=-p.tilt;
 for(const a of q.arms){const[e,h]=a.s<0?p.L:p.R,sh=V(a.s*.2*w,1.43,0),P=([u,y],z)=>V(a.s*(.2*w+(u+4)*UNIT*.9),1.43-(y-180)*UNIT,z),E=P(e,p.f?.12:.02),W=P(h,p.f?.27:h[1]>215?.14:.06);aim(a.u,sh,E);aim(a.f,E,W);a.e.position.copy(E);a.h.position.copy(W);if(a.s<0&&q.glove){q.glove.position.copy(W).add(V(.02,.02,.09));q.glove.rotation.set(0,0,h[1]>215?-.25:.1)}}
 q.legs.forEach((l,i)=>{const s=i?1:-1;l.rotation.z=s*p.feet*.03;l.rotation.x=0})}
/* 畫一張去背的。w、h 是像素，回傳主畫布上的那一塊 [canvas,x,y,w,h]，要馬上用 drawImage 拿走 */
const size=new T.Vector2();function shot(show,w,h,hi=3){ren.getDrawingBufferSize(size);const d=ren.getPixelRatio();w=Math.min(w,size.x);h=Math.min(h,size.y);for(const q of made.values())q.G.visible=show.includes(q);
 const a=w/h,D=hi/2/Math.tan(cam.fov*Math.PI/360);cam.aspect=a;cam.position.set(0,hi/2-.12+.5,D);cam.lookAt(0,hi/2-.12,0);cam.updateProjectionMatrix();
 const ca=ren.getClearAlpha();ren.setClearAlpha(0);ren.setScissorTest(true);ren.setScissor(0,0,w/d,h/d);ren.setViewport(0,0,w/d,h/d);ren.render(S,cam);ren.setScissorTest(false);ren.setViewport(0,0,size.x/d,size.y/d);ren.setClearAlpha(ca);return[ren.domElement,0,size.y-h,w,h]}
return{make,put,shot}};
