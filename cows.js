/* 年度 MVP 送的牛：12 種花色，第幾頭就是第幾種，所以每次送的都不一樣，超過 12 頭才從頭輪。
   由 gifts.js 建立，怎麼走路和吃草也在那裡。要加新花色就在 KIND 最後面加一行，順序不要動，不然玩家已經有的牛會變樣子 */
window.makeCows=function({T,bake,at,sph,rod,INK,GOLD}){
/* ==================== 花色 ==================== */
// n 名字、w 身體、b 腳和尾巴尖、p 鼻子、h 牛角、e 耳朵。花紋：spot 斑點（顏色輪流）、ring 一圈一圈的條紋、melon 從頭到尾的條紋、seed 小點點、seam 棒球縫線。big 是大彎角
const KIND=[
 {n:'乳牛',w:'#fffdf2',b:'#39434f',p:'#ffb3c4',spot:['#39434f']},
 {n:'黃牛',w:'#e0a458',b:'#8a5a2c',p:'#fff0d2',e:'#e0a458'},
 {n:'草莓牛',w:'#ff8fa8',b:'#3fa650',p:'#ffd9e0',h:'#58b95f',e:'#58b95f',seed:'#fff3b0'},
 {n:'虎斑牛',w:'#ff9d2e',b:'#3a3330',p:'#fff3dc',ring:'#3a3330'},
 {n:'水牛',w:'#8996a3',b:'#4b5762',p:'#c5ced6',h:'#4b5762',e:'#8996a3',big:1},
 {n:'巧克力牛',w:'#8a5638',b:'#5b3724',p:'#ffcfae',spot:['#fff0d2']},
 {n:'棒球牛',w:'#ffffff',b:'#e8402f',p:'#ffd5cf',seam:'#e8402f'},
 {n:'斑馬牛',w:'#ffffff',b:'#2b333d',p:'#6a7580',ring:'#2b333d'},
 {n:'西瓜牛',w:'#4fb85a',b:'#1f6b3a',p:'#ff6b6b',melon:'#1f6b3a',e:'#ff6b6b'},
 {n:'彩虹牛',w:'#fffdf2',b:'#7a5bd0',p:'#ffc2dc',spot:['#ff5a6e','#ff9d2e','#ffd23e','#58c46a','#58b9ec','#b07cf0']},
 {n:'黑牛',w:'#3b424d',b:'#232932',p:'#9a8f96',e:'#3b424d'},
 {n:'黃金牛',w:'#ffcf3a',b:'#c98a12',p:'#fff0a8',h:'#fffdf2',spot:['#ffe88a']}];

const RX=.46,RY=.43,RZ=.71,CY=.98;// 身體的大小和高度
function coat(k){const P=[],on=g=>at(g.scale(RX,RY,RZ),0,CY,0);
 if(k.spot){const c=i=>k.spot[i%k.spot.length];P.push([at(sph(.3).scale(.7,1,1.15),.27,1.12,.22),c(0)],[at(sph(.3).scale(.8,.9,1.3),-.24,1.1,-.32),c(1)]);if(k.spot.length>1)P.push([at(sph(.2).scale(.7,1,1),.33,1,-.36),c(2)],[at(sph(.2).scale(.7,1,1),-.33,1,.26),c(3)],[at(sph(.18).scale(1,.7,1),.02,1.32,-.02),c(4)],[at(sph(.17).scale(1,1,.7),.02,1.1,-.62),c(5)])}
 if(k.ring)for(const z of[-.72,-.42,-.1,.22,.52]){const r=Math.sqrt(1-z*z);P.push([on(new T.TorusGeometry(r,.075,6,26).translate(0,0,z)),k.ring,1])}
 if(k.melon)for(let i=0;i<5;i++)P.push([on(new T.TorusGeometry(.985,.07,6,34).rotateY(Math.PI/2).rotateZ(i*Math.PI/5+.3)),k.melon,1]);
 if(k.seed)for(let i=0;i<34;i++){const y=1-(i+.5)/17,a=i*2.4,r=Math.sqrt(1-y*y);if(y>-.6)P.push([at(sph(.032).scale(.8,1.3,.8),Math.cos(a)*r*RX,CY+y*RY,Math.sin(a)*r*RZ),k.seed,1])}
 if(k.seam){const q=[];for(let i=0;i<70;i++){const t=i/70*Math.PI*2;q.push(new T.Vector3(.866*Math.sin(2*t),.75*Math.cos(t)+.25*Math.cos(3*t),.75*Math.sin(t)-.25*Math.sin(3*t)))}const C=new T.CatmullRomCurve3(q,true);P.push([on(new T.TubeGeometry(C,90,.05,6,true)),k.seam,1]);for(let i=0;i<40;i++){const u=i/40,a=C.getPointAt(u),d=C.getTangentAt(u).cross(a).normalize().multiplyScalar(.12),f=v=>[v.x*RX*1.02,CY+v.y*RY*1.02,v.z*RZ*1.02];P.push([rod(f(a.clone().add(d)),f(a.clone().sub(d)),.014),k.seam,1])}}
 return P}
const made={};
/* 第 i 種的樣子。頭、兩組腳和尾巴分開，gifts.js 用名字（h、l0、l1、t）找來動 */
function make(i){i%=KIND.length;if(made[i])return made[i].clone();const k=KIND[i],{w:W,b:B,p:P}=k,S=k.spot?.[0],e=k.e||(S||B),g=new T.Group();
 bake([[at(sph(.5).scale(.92,.86,1.42),0,CY,0),W],...coat(k),[at(sph(.2).scale(1.1,.8,1),0,.56,-.3),P],[at(new T.TorusGeometry(.3,.06,8,18).rotateX(.5),0,1.13,.62),k.w==='#ff8fa8'||k.seam?'#2b5fb0':'#e8402f'],[at(sph(.13),0,.82,.84),GOLD]],.045,g,1);
 const horn=k.big?[-1,1].map(s=>[at(new T.TorusGeometry(.26,.07,8,14,2.3).rotateZ(s>0?-1.1:Math.PI-1.2),s*.3,.5,.14),k.h]):[-1,1].map(s=>[at(new T.ConeGeometry(.07,.24,8).rotateZ(-s*.5),s*.2,.48,.16),k.h||'#ffe28a']);
 const hd=bake([[at(sph(.33),0,.12,.22),W],...S?[[at(sph(.2).scale(.8,1,.7),.17,.2,.38),S]]:[],...k.ring?[-.1,0,.1].map(x=>[at(sph(.05).scale(.7,2.2,1),x,.38,.38),k.ring,1]):[],[at(sph(.24).scale(1.15,.75,.85),0,-.02,.5),P],...[-1,1].flatMap(s=>[[at(sph(.035),s*.1,0,.71),INK,1],...(S&&s>0||i===10)?[[at(sph(.085),s*.14,.22,.5),'#ffffff',1],[at(sph(.045),s*.14,.22,.57),INK,1]]:[[at(sph(.055),s*.14,.22,.52),INK,1]],[at(sph(.14).scale(1.5,.6,.6),s*.42,.2,.12),s>0?e:k.e||W]]),...horn],.045,g,1);hd.position.set(0,1.18,.66);hd.name='h';
 [[1,-1],[-1,1]].forEach((q,i)=>{const l=bake(q.flatMap((s,j)=>{const z=j?-.42:.42;return[[at(new T.CylinderGeometry(.12,.11,.5,10),s*.25,-.28,z),W],[at(new T.CylinderGeometry(.125,.14,.16,10),s*.25,-.56,z),B]]}),.045,g,1);l.position.y=.66;l.name='l'+i});
 const tl=bake([[rod([0,0,0],[0,-.5,-.12],.035),W],[at(sph(.09),0,-.54,-.13),B]],.04,g);tl.position.set(0,1.15,-.7);tl.name='t';made[i]=g;return g.clone()}
return{make,name:i=>KIND[i%KIND.length].n,N:KIND.length}};
