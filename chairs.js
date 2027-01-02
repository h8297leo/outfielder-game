/* 休息室的座位：沙發、馬桶、電競椅這些，生涯在家裡的「打扮 → 球具」買。
   同一個造型用在三個地方：家裡試看（home3d.js）、球員卡（pro.js）、比賽的休息室（dugout.js、duel.js），全部只換外觀。
   要加新的：在 LIST 加一行 [代號, 名字, 價錢（萬）]，再到 P 加同一個代號，回傳 [形狀, 顏色, 不要描邊] 的清單。
   單位是公尺，正面朝 +z，坐的地方大約在 y=.65。買過的存在 own，代號不要改 */
window.makeChairs=function({T,bake,sweep,sph,at,ren}){
const LIST=[['cs1','塑膠紅板凳',5],['cs2','廟口長板凳',20],['cs3','阿嬤的藤椅',60],['cs4','會轉的辦公椅',100],['cs5','馬桶',180],['ch1','按摩椅',300],['cs6','電競椅',400],['cs7','花布沙發',600],['ch2','龍椅',1500],['cs8','球棒王座',3000]];
const INK='#17324a',PI=Math.PI,box=(w,h,d,x,y,z)=>at(new T.BoxGeometry(w,h,d),x,y,z),cyl=(a,b,h,x,y,z,n=18)=>at(new T.CylinderGeometry(a,b,h,n),x,y,z),
 line=(p,w)=>sweep(p,w,w,{n:10,m:8}),lean=(g,a,x,y,z)=>at(g.rotateX(a),x,y,z),two=f=>[-1,1].flatMap(f);
const P={
 // 塑膠紅板凳：上窄下寬，四隻腳中間挖空，椅面有洞
 cs1:()=>[[box(.82,.12,.82,0,.7,0),'#e8302a'],[cyl(.09,.09,.02,0,.77,0),'#8f1712',1],...two(a=>two(b=>[[line([[a*.34,.66,b*.34],[a*.47,0,b*.47]],.075),'#e8302a']])),...two(s=>[[box(.72,.2,.07,0,.56,s*.37),'#e8302a'],[box(.07,.2,.72,s*.37,.56,0),'#e8302a']])],
 // 廟口長板凳：長長的木板、外八的腳，旁邊放一包瓜子和茶
 cs2:()=>[[box(1.75,.13,.46,0,.68,0),'#c0773a'],[box(1.6,.012,.05,0,.75,.1),'#8f5524',1],[box(1.6,.012,.05,0,.75,-.1),'#8f5524',1],...two(a=>[...two(b=>[[line([[a*.6,.64,b*.13],[a*.72,0,b*.3]],.06),'#a5622c']]),[box(.07,.07,.42,a*.66,.3,0),'#a5622c']]),[box(1.3,.07,.07,0,.3,0),'#a5622c'],[cyl(.1,.08,.16,.62,.83,0),'#fffdf2'],[cyl(.08,.08,.01,.62,.912,0),'#b5651d',1],[at(sph(.15).scale(1.1,.8,.8),-.6,.84,0),'#e8302a']],
 // 阿嬤的藤椅：圓圓的椅背、編織的格子、花布坐墊
 cs3:()=>{const c='#d9a25a',d='#a86f30',q=[];for(let i=-2;i<=2;i++)q.push([line([[i*.17,.68,-.36],[i*.19,1.15,-.44],[i*.15,1.62-Math.abs(i)*.09,-.47]],.022),d,1]);for(let i=0;i<4;i++)q.push([line([[-.46,.85+i*.19,-.34],[0,.85+i*.19,-.47],[.46,.85+i*.19,-.34]],.022),d,1]);
  return[[cyl(.56,.5,.14,0,.52,0,24),c],[line([[-.5,.55,-.2],[-.56,1.15,-.34],[-.34,1.62,-.44],[0,1.75,-.48],[.34,1.62,-.44],[.56,1.15,-.34],[.5,.55,-.2]],.065),c],...q,...two(s=>[[line([[s*.54,1.02,-.3],[s*.64,1,.1],[s*.52,.92,.42],[s*.46,.55,.4]],.06),c],[line([[s*.4,.5,.34],[s*.46,0,.44]],.06),c],[line([[s*.4,.5,-.34],[s*.46,0,-.44]],.06),c]]),[cyl(.47,.47,.13,0,.66,.03,24),'#e84a6a'],...[[-.2,.1],[.2,.16],[0,-.1],[.03,.34],[-.28,-.16],[.28,-.14]].flatMap(([x,z])=>[[cyl(.075,.075,.012,x,.73,z,8),'#ffffff',1],[cyl(.03,.03,.02,x,.735,z,8),'#ffd23e',1]])]},
 // 會轉的辦公椅：五爪輪子、氣壓棒
 cs4:()=>[...[0,1,2,3,4].flatMap(i=>{const a=i*PI*2/5+.3,x=Math.sin(a)*.5,z=Math.cos(a)*.5;return[[line([[0,.2,0],[x,.13,z]],.05),'#39434f'],[at(sph(.085),x,.08,z),'#20272f']]}),[cyl(.06,.06,.4,0,.38,0),'#aab6c0'],[box(.95,.17,.88,0,.64,.03),'#3d7be0'],[box(.13,.5,.08,0,.85,-.47),'#39434f'],[lean(new T.BoxGeometry(.86,.85,.14),-.12,0,1.32,-.46),'#3d7be0'],[lean(new T.BoxGeometry(.6,.05,.02),-.12,0,1.45,-.395),'#2558ad',1],[lean(new T.BoxGeometry(.6,.05,.02),-.12,0,1.22,-.37),'#2558ad',1],...two(s=>[[line([[s*.46,.62,0],[s*.57,.7,0],[s*.57,.93,0]],.04),'#39434f'],[box(.14,.07,.5,s*.57,.96,.05),'#39434f']])],
 // 馬桶：水箱、掀起來的蓋子、捲筒衛生紙
 cs5:()=>{const w='#fbfdff';return[[at(new T.CylinderGeometry(.3,.36,.4,24).scale(1,1,1.2),0,.2,.02),w],[at(new T.SphereGeometry(.47,24,12,0,7,PI/2,PI/2).scale(1,.75,1.18),0,.66,.08),w],[at(new T.TorusGeometry(.37,.085,10,28).rotateX(PI/2).scale(1,.8,1.2),0,.68,.08),'#e9f1f6'],[cyl(.3,.3,.02,0,.665,.08,24),'#6cc4f5',1],[box(.98,.66,.32,0,1.02,-.55),w],[box(1.06,.1,.4,0,1.4,-.55),w],[cyl(.07,.07,.05,0,1.47,-.55),'#ffd23e'],[lean(new T.CylinderGeometry(.42,.42,.06,24).rotateX(PI/2).scale(1,1.1,1),-.1,0,1.14,-.33),'#e9f1f6'],
  [line([[.5,1,-.4],[.66,1,-.25]],.03),'#aab6c0'],[at(new T.CylinderGeometry(.15,.15,.24,18).rotateX(PI/2),.68,1,-.1),'#ffffff'],[at(new T.CylinderGeometry(.05,.05,.25,12).rotateX(PI/2),.68,1,-.1),'#c9a06a',1],[box(.02,.34,.22,.83,.84,-.1),'#ffffff']]},
 ch1:()=>{const b='#6b4a3a',l='#8a6249';return[[box(1.05,.45,.95,0,.3,0),b],[box(.75,.2,.9,0,.58,.06),l],[at(box(.95,1.4,.26,0,.7,0).rotateX(-.2),0,.5,-.42),b],[at(box(.7,1.2,.16,0,.7,0).rotateX(-.2),0,.5,-.3),l],[at(sph(.26).scale(1.2,.6,.6),0,1.72,-.5),'#a97c5e'],...two(s=>[[box(.24,.34,.95,s*.55,.66,.04),b]]),[box(.16,.05,.24,.55,.86,.25),'#7fe0ff'],[box(.75,.5,.2,0,.28,.58),l]]},
 // 電競椅：賽車椅背、螢光條、頸枕和腰枕
 cs6:()=>{const k='#262b36',g='#39f0a0';return[...[0,1,2,3,4].flatMap(i=>{const a=i*PI*2/5+.3,x=Math.sin(a)*.52,z=Math.cos(a)*.52;return[[line([[0,.2,0],[x,.13,z]],.055),g],[at(sph(.085),x,.08,z),k]]}),[cyl(.07,.07,.36,0,.36,0),'#aab6c0'],[box(.9,.18,.92,0,.62,.04),k],...two(s=>[[box(.15,.26,.92,s*.46,.68,.04),g]]),[lean(new T.BoxGeometry(.74,1.35,.16),-.13,0,1.36,-.5),k],
  ...two(s=>[[lean(new T.BoxGeometry(.17,.8,.24),-.13,s*.43,1.12,-.44),g],[lean(new T.BoxGeometry(.15,.34,.2),-.13,s*.36,1.84,-.54),g],[box(.16,.08,.5,s*.68,1.02,.02),k],[line([[s*.5,.6,0],[s*.68,.66,0],[s*.68,1,0]],.04),'#aab6c0']]),[at(sph(.2).scale(1.35,.6,.5),0,1.78,-.4),g],[at(sph(.22).scale(1.4,.7,.5),0,1.02,-.32),g]]},
 // 花布沙發：紅花布、圓扶手、蕾絲頭巾
 cs7:()=>{const c='#e0405e',F=[];for(const[x,y]of[[-.5,1.1],[-.12,.98],[.3,1.14],[.58,.95]])F.push([x,y,-.235,0]);for(const[x,z]of[[-.5,.1],[-.1,.3],[.24,.02],[.55,.28]])F.push([x,.755,z,1]);for(const[x,y]of[[-.5,.3],[0,.24],[.48,.32]])F.push([x,y,.535,0]);
  return[[box(1.7,.42,1.05,0,.3,0),c],[box(.74,.2,.8,-.38,.65,.1),'#ef6178'],[box(.74,.2,.8,.38,.65,.1),'#ef6178'],[box(1.6,.85,.3,0,.95,-.4),c],[at(new T.CylinderGeometry(.17,.17,1.62,18).rotateZ(PI/2),0,1.37,-.4),c],...two(s=>[[box(.3,.6,1.02,s*.88,.42,.02),c],[at(new T.CylinderGeometry(.2,.2,1.06,18).rotateX(PI/2),s*.88,.8,.02),c],[at(sph(.07),s*.75,.05,.42),'#8a5a2b']]),[box(.62,.36,.02,0,1.28,-.215),'#fffdf2'],[box(.62,.03,.3,0,1.55,-.38),'#fffdf2'],
   ...F.flatMap(([x,y,z,f])=>{const o=f?[0,.012,0]:[0,0,.012],d=(r,h,c,k)=>{const g=new T.CylinderGeometry(r,r,h,8);return[at(f?g:g.rotateX(PI/2),x+o[0]*k,y+o[1]*k,z+o[2]*k),c,1]};return[d(.1,.014,'#fff3dc',0),d(.042,.014,'#ffd23e',1)]})]},
 ch2:()=>{const r='#c22f3a',a='#d9a420';return[[box(1.1,.5,.9,0,.25,0),a],[box(.9,.16,.8,0,.56,.04),r],[box(1.1,1.7,.18,0,1.2,-.4),a],[box(.8,1.2,.12,0,1.2,-.29),r],...two(s=>[[box(.16,.5,.9,s*.55,.7,0),a],[at(sph(.17).scale(1,.9,1.3),s*.55,1,.42),a],[at(sph(.035),s*.55-.07,1.07,.6),INK,1],[at(sph(.035),s*.55+.07,1.07,.6),INK,1],[at(new T.ConeGeometry(.05,.22,8).rotateX(-.5),s*.55,1.2,.34),'#fff3dc'],[at(new T.ConeGeometry(.12,.4,10),s*.45,2.2,-.4),a]]),[at(sph(.2),0,2.15,-.4),'#ff5a45']]},
 // 球棒王座：椅背是一整排散開的球棒，扶手是棒球
 cs8:()=>{const W=['#e0a860','#c98a3c','#2b2f3c','#d9483a'],B=[];for(let i=-4;i<=4;i++){const a=i*.17,h=1.62-Math.abs(i)*.09,q=sweep([[0,0,0],[0,.5*h,0],[0,h,0]],[.05,.105],.1,{n:8,m:10}).rotateZ(-a);B.push([at(q,i*.085,.62,-.4-(i&1)*.09),W[(i+8)%4]])}
  return[[box(1.1,.5,.95,0,.27,0),'#5a6472'],[box(1.22,.12,1.06,0,.08,0),'#39434f'],[box(.9,.14,.82,0,.59,.04),'#b32614'],...B,[box(.95,.2,.3,0,.72,-.42),'#39434f'],...two(s=>[[line([[s*.56,.5,-.36],[s*.56,.86,-.3],[s*.56,.9,.1],[s*.56,.88,.4]],.075),'#c98a3c'],[line([[s*.54,.5,.36],[s*.56,.88,.4]],.075),'#c98a3c'],[at(sph(.17),s*.56,1.03,.4),'#ffffff'],[at(new T.TorusGeometry(.171,.012,6,24).rotateY(.7),s*.56,1.03,.4),'#e0322b',1]])]}};
const has=k=>!!P[k],make=(k,w,par,sh)=>has(k)?bake(P[k](),w,par,sh):null;
// 放在某個群組裡，換了才重做
function put(par,k,w,sh){const o=par.userData.ch;if(o?.k===k)return o.g;if(o?.g){o.g.traverse(m=>m.geometry?.dispose());o.g.removeFromParent()}const g=make(k,w,par,sh);par.userData.ch={k,g};return g}
/* 拍一張照片給球員卡用，背景透明。拍過的留著 */
const pic={};let S,cam;
function shot(k,px=360){if(!has(k))return null;if(pic[k])return pic[k];if(!S){S=new T.Scene();S.add(new T.HemisphereLight('#ffffff','#c8d6e0',1.7));const l=new T.DirectionalLight('#fff6dc',2);l.position.set(-3,6,6);S.add(l);cam=new T.PerspectiveCamera(22,1,.1,40)}
 const g=make(k,.035,S);g.rotation.y=-.42;const b=new T.Box3().setFromObject(g),c=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3()),r=Math.max(z.x,z.y)*.56+.1;cam.position.set(c.x,c.y+2.2,c.z+r/Math.tan(11*PI/180)+.5);cam.lookAt(c);
 const size=ren.getSize(new T.Vector2()),d=ren.getPixelRatio(),e=Math.min(px/d,size.x,size.y),ca=ren.getClearAlpha();ren.setClearAlpha(0);ren.setScissorTest(true);ren.setScissor(0,0,e,e);ren.setViewport(0,0,e,e);ren.render(S,cam);ren.setScissorTest(false);ren.setViewport(0,0,size.x,size.y);ren.setClearAlpha(ca);
 const o=document.createElement('canvas'),q=Math.floor(e*d);o.width=o.height=q;o.getContext('2d').drawImage(ren.domElement,0,ren.domElement.height-q,q,q,0,0,q,q);S.remove(g);g.traverse(m=>m.geometry?.dispose());return pic[k]=o}
return{LIST,make,put,shot}};
