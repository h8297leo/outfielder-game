/* 家門口的人物：跟比賽裡的打者、捕手和打架的球員（dugout.js 的 proto()）同一種大頭造型，臉和頭髮是自己捏的。由 career.js 建立。
   用遊戲原本的 3D 畫面畫好一張去背的人物，再貼到贏球畫面上。家門口是把人物直接放進 home3d.js 的場景 */
window.makeBody=function({K,X}){
const{T,bake,sweep,sph,at,flat,ren}=X,WX=K.WX,V=(x,y,z)=>new T.Vector3(x,y,z);
const S=new T.Scene(),cam=new T.PerspectiveCamera(17,1,.5,40),UNIT=.0084,HY=1.62;
S.add(new T.HemisphereLight('#ffffff','#cfe3d2',1.7));const sun=new T.DirectionalLight('#fff6dc',2.1);sun.position.set(-3,6,6);S.add(sun);
const mk=(parts,par,w=.032)=>bake(parts,w,par);
// 轉角和接縫的粗線會岔開，是作者喜歡的樣子（跟比賽裡的人物一樣）。分段數 n、m 跟 dugout.js 的 proto() 相同，不要加多或補圓
const LL=.27,limb=(a,b,c)=>[sweep([[0,-.03,0],[0,LL+.03,0]],[a,b],a*.92,{n:6,m:8}),c];// 一節手臂，畫的時候再拉到兩個關節之間
const UP=V(0,1,0),v=V(),aim=(m,a,b)=>{v.subVectors(b,a);const l=v.length();m.position.copy(a);m.quaternion.setFromUnitVectors(UP,v.normalize());m.scale.set(1,l/LL,1)};
/* o：f 臉的設定、key、sk 膚色、hair、draw(g,mood)、j 球衣、pn 褲子、cp 帽子（沒有就不戴）、l 帽上的字、no 背號、jc 背號顏色、shoe、glove [主色,深色]、w 體型、fx 裝飾品、gear、dress 裙子顏色 */
const SHG=new T.CircleGeometry(.5,14),SHM=flat({color:'#1d3a2a',transparent:true,opacity:.3,depthWrite:false}),made=new Map();function make(o,slot){const old=made.get(slot);if(old){if(old.key===o.key)return old;old.G.removeFromParent();old.G.traverse(m=>{if(m!==old.sh)m.geometry?.dispose()});for(const k in old.fT){old.fT[k].map.dispose();old.fT[k].dispose()}old.tx?.forEach(t=>t.dispose())}
 const G=new T.Group(),R=new T.Group(),B=new T.Group(),H=new T.Group(),C=new T.Group(),q={key:o.key,G,R,H,C,fT:{},tx:[],legs:[],arms:[],o};G.add(R);R.add(H);H.position.y=HY;B.position.y=.62;R.add(B);q.B=B;const w=o.w||1;
 for(const s of[-1,1]){const L=mk([[sweep([[0,.03,0],[0,-.42,0]],[.14,.115],.13,{n:6,m:8}),o.pn],...(o.sock?[[sweep([[0,-.3,0],[0,-.46,0]],[.136,.124],.142,{n:6,m:8,open:1}),o.sock]]:[]),[sweep([[0,-.5,-.08],[0,-.5,.17]],.1,.08,{ref:[0,1,0],n:6,m:8}),o.shoe||'#17324a']],R);L.position.set(s*.14*w,.62,0);q.legs.push(L);
  const A={s,u:mk([limb(.12,.105,o.j)],R),f:mk([limb(.078,.07,o.sk)],R),h:mk([[sph(.115),o.sk]],R),b:new T.Group()};R.add(A.b);q.arms.push(A)}
 mk([[sweep([[0,.5,0],[0,.86,0],[0,1.2,0]],[.27*w,.29*w],.21*w,{n:10,m:12}),o.j],...(o.skirt||o.nb?[]:[[at(new T.CylinderGeometry(.274*w,.274*w,.09,14).scale(1,1,.8),0,.6,0),o.belt||'#17324a'],[at(new T.BoxGeometry(.11,.085,.04),0,.6,.215*w),'#ffd23e']])],R);
 const plate=(txt,z,c,sz)=>{const t=X.tex(256,160,g=>{g.font='150px "Jersey 10",Huninn,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(txt,128,86)});q.tx.push(t);const m=new T.Mesh(new T.PlaneGeometry(sz,sz*.625),flat({map:t,transparent:true,depthWrite:false}));m.position.set(0,.93,z);R.add(m);return m};
 if(o.no!==undefined)plate(o.no,.222*w+.006,o.jc,.46);
 mk([[sph(.39),o.sk],[at(sph(.085),-.39,-.04,0),o.sk],[at(sph(.085),.39,-.04,0),o.sk]],H,.026);
 const F=new T.Mesh(new T.SphereGeometry(.397,18,14,Math.PI/2-.85,1.7,1.02,1.2),null);F.renderOrder=2;H.add(F);q.F=F;q.face=m=>{F.material=q.fT[m]||=flat({transparent:true,depthWrite:false,map:X.tex(256,256,g=>o.draw(g,m))})};q.face('normal');
 if(o.skirt)mk([[at(new T.CylinderGeometry(.27*w,.42*w,.44,12).scale(1,1,.85),0,.46,0),o.skirt]],R);
 const h=o.hair?.((p)=>bake(p,.026),sph,at);if(h)H.add(h);
 C.position.y=.06;H.add(C);if(o.cp){mk([[sph(.418,0,7,0,1.45),o.cp],[at(new T.CylinderGeometry(.27,.27,.05,18),0,.09,.31),o.cp],[at(sph(.05),0,.415,0),o.cp]],C,.026);if(o.l){const t=X.tex(128,128,g=>{g.font='92px Huninn,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=14;g.strokeStyle='#17324a';g.lineJoin='round';g.strokeText(o.l,64,68);g.fillStyle='#fff';g.fillText(o.l,64,68)});q.tx.push(t);const m=new T.Mesh(new T.PlaneGeometry(.27,.27),flat({map:t,transparent:true,depthWrite:false}));m.position.set(0,.235,.368);m.rotation.x=-.55;m.renderOrder=3;C.add(m)}}
 if(o.glove){const g=new T.Group(),[a,b]=o.glove,P=[[at(sph(.15).scale(1,1.12,.5),0,0,0),a],[at(sph(.09).scale(1,1.1,.4),0,-.02,.055),b],[sweep([[-.09,-.05,0],[-.16,.03,.04],[-.15,.13,.06]],[.05,.04],.04,{n:6,m:6}),a]];for(const x of[-.08,0,.08])P.push([sweep([[x,.08,0],[x*1.25,.2,.02]],[.045,.04],.04,{n:5,m:6}),a]);/* 平底鍋這種有造型的手套，形狀在 shapes.js */mk(X.shapes.bodyGlove(o.gs)||P,g,.02);g.scale.setScalar(1.3);R.add(g);q.glove=g}
 // 手上拿的東西，做動作時才出現。原點是手掌
 const it=(k,P)=>{const g=new T.Group();mk(P,g,.022);g.visible=false;R.add(g);(q.it||={})[k]=g};
 if(!o.plain){const[a,b]=o.bat||['#e8b266','#8a5330'];it('bat',X.shapes.bodyBat(o.bs)||[[sweep([[0,-.14,0],[0,.3,0],[0,.95,0]],[.045,.1],.1,{n:12,m:12}),a],[at(sph(.065).scale(1,.6,1),0,-.15,0),b]]);it('ball',X.shapes.bodyBall(o.ls)||[[sph(.1),'#ffffff'],[new T.TorusGeometry(.1,.012,6,20).rotateY(1.1),'#e8402f',1]]);it('phone',[[at(new T.BoxGeometry(.17,.3,.03),0,.12,.1),'#39434f'],[at(new T.BoxGeometry(.05,.05,.02),-.04,.21,.12),'#8fe0ff',1]]);it('thumb',[[sweep([[0,.05,.02],[-.02,.22,.02]],.05,.05,{n:6,m:10}),o.sk]]);it('finger',[[sweep([[0,.05,.02],[.02,.26,.02]],.042,.042,{n:6,m:10}),o.sk]])}
 // 家裡買的「手上拿的」，形狀在 wear.js
 const hd=WX.HOLD[o.hold];if(hd){const mkH=(par,s)=>{const g=new T.Group();mk(o.hold==='hbat'&&X.shapes.bodyBat(o.bs,.87)||WX.held(o.hold,T,sweep,sph,at,o.cc||o.cp,o.bat||['#e8b266','#8a5330'],s),g,.026);par.add(g);return g};q.hd=mkH(hd.m==='top'?H:R,1);if(hd.m==='two')q.hd2=mkH(R,-1);if(hd.m==='top')q.hd.position.y=({party:.95,duck:.9,halo:.78,crown:.82,prop:.75,ear:.62})[o.fx?.hat]||(o.fx?.hat==='phone'?.5:o.cp?.47:.42)+WX.lift(o.fx||{})}
 q.HB=new T.Group();q.HB.position.y=-1;H.add(q.HB);q.AL=q.arms[0].b;q.AR=q.arms[1].b;if(o.fx?.neck==='neck'){const m=mk(WX.chain(T,sph,at),B);if(o.nb){/* 女生的衣服肩膀比較寬，掛高一點才不會埋進去 */m.position.y=.09;m.scale.x=.88}}
 o.gear?.(q,bake,sph,at);q.sh=new T.Mesh(SHG,SHM);q.sh.rotation.x=-Math.PI/2;q.sh.position.y=.012;G.add(q.sh);S.add(G);made.set(slot,q);return q}
/* 擺姿勢：p 是 wear.js 的 pose()，手的位置跟 2D 用同一份表 */
function put(q,p){const w=q.o.w||1,up=.72,pv=q.R.position,rx=p.rot*Math.PI*2;q.R.rotation.set(rx,p.yaw||.16,0);/* 後空翻繞著身體中間轉 */pv.set(0,p.dy*UNIT+up*(1-Math.cos(rx)),-up*Math.sin(rx));q.R.rotation.z=-p.tilt;q.sh.scale.setScalar(1-Math.min(.5,p.dy/240));
 for(const a of q.arms){const[e,h]=a.s<0?p.L:p.R,sh=V(a.s*.26*w,1.09,0),P=([u,y],z)=>V(a.s*(.26*w+(u+6)*UNIT*.95),1.09-(y-180)*UNIT,z+(fr&&p.z2||0)+(p.jab&&fr?a.s*p.jab*.16:0)),low=h[1]>215,fr=p.f||p.fr&&a.s>0,E=P(e,p.bk?-.12:fr?.2:.03),W=P(h,p.bk?-.27:fr?(a.s>0?.4:.33):low?.2:.08);aim(a.u,sh,E);aim(a.f,E,W);a.h.position.copy(W);a.b.position.copy(a.f.position);a.b.quaternion.copy(a.f.quaternion);if(a.s<0&&q.glove){q.glove.position.copy(W).add(V(.02,.02,.1));q.glove.rotation.set(0,0,low?-.2:.1)}}
 if(q.bag){q.bag.visible=!(p.bk||p.it==='gpom'||p.f&&!p.hang);q.bag.position.copy(q.arms[0].h.position);q.bag.position.z+=.1;q.bag.rotation.z=(p.tilt||0)*1.5}
 if(q.it2)for(const k in q.it2){q.it2[k].visible=p.it===k;q.it2[k].position.copy(q.arms[0].h.position)}
 if(q.it){for(const k in q.it)q.it[k].visible=p.it===k&&!(p.fly>=1);const g=q.it[p.it],h=q.arms[1].h.position;if(g){g.position.copy(h);g.rotation.set(0,0,0);if(p.it==='ball')g.position.y+=.2+p.u*.55;if(p.it==='bat'){if(p.fly===undefined){g.rotation.set(-.35,0,-p.a)}else{const u=p.fly;g.position.x+=.1+u*.12;g.position.y+=.1+u*(1-u)*3-u*.5;g.rotation.z=-.5-u*Math.PI*6}}}}
 if(q.hd){const h=WX.HOLD[q.o.hold],on=p.hold===q.o.hold,P=i=>q.arms[i].h.position,r=h.r;q.hd.visible=on;if(q.glove)q.glove.visible=!(on&&(h.m==='two'||h.m==='hug'));if(h.m==='hug'&&!p.hang){q.hd.position.set(0,.93,.37);q.hd.rotation.set(-.12,0,.06)}else if(h.m!=='top'){q.hd.position.copy(P(1));q.hd.rotation.set(...r);if(h.m==='hug')q.hd.position.y-=.34}if(q.hd2){q.hd2.visible=on;q.hd2.position.copy(P(0));q.hd2.rotation.set(r[0],0,-r[2])}}
 q.legs.forEach((l,i)=>{l.rotation.x=(i?1:-1)*(p.split||0)*.95;l.rotation.z=(i?1:-1)*p.feet*.03})}
/* 畫一張去背的。w、h 是像素，回傳主畫布上的那一塊 [canvas,x,y,w,h]，要馬上用 drawImage 拿走 */
const size=new T.Vector2();function shot(show,w,h,hi=3){ren.getDrawingBufferSize(size);const d=ren.getPixelRatio();w=Math.min(w,size.x);h=Math.min(h,size.y);for(const q of made.values()){if(show.includes(q)){if(q.G.parent!==S)S.add(q.G);q.G.visible=true;q.G.position.set(0,0,0);q.G.rotation.y=0;q.G.scale.setScalar(1)}else if(q.G.parent===S)q.G.visible=false}
 const a=w/h,D=hi/2/Math.tan(cam.fov*Math.PI/360);cam.aspect=a;cam.position.set(0,hi/2-.12+.5,D);cam.lookAt(0,hi/2-.12,0);cam.updateProjectionMatrix();
 const ca=ren.getClearAlpha();ren.setClearAlpha(0);ren.setScissorTest(true);ren.setScissor(0,0,w/d,h/d);ren.setViewport(0,0,w/d,h/d);ren.render(S,cam);ren.setScissorTest(false);ren.setViewport(0,0,size.x/d,size.y/d);ren.setClearAlpha(ca);return[ren.domElement,0,size.y-h,w,h]}
return{make,put,shot}};
