/* 年度 MVP 送的牛：12 種現實裡有的牛，第幾頭就是第幾種，所以每次送的都不一樣，超過 12 頭才從頭輪。
   由 gifts.js 建立，怎麼走路和吃草也在那裡。要加新的牛就在 KIND 最後面加一行，順序不要動，不然玩家已經有的牛會變樣子 */
window.makeCows=function({T,bake,at,sph,rod,INK,GOLD}){
/* ==================== 花色 ==================== */
// 只用現實裡有的牛和顏色（作者定的）。n 名字、w 身體、b 腳和尾巴尖、p 鼻子。沒寫的就跟身體或一般的牛一樣：f 臉、e 耳朵、u 乳房、h 牛角的顏色、s 身上的斑塊、belt 腰間一圈、horn 牛角（big 往上彎、long 往兩邊長、no 沒有角）、hair 額頭的長毛
const KIND=[
 {n:'黑白乳牛',w:'#fffdf2',b:'#39434f',p:'#ffb3c4',s:'#39434f',u:'#ffb3c4'},
 {n:'黃牛',w:'#d99b52',b:'#8a5a2c',p:'#f3d9b0'},
 {n:'娟珊牛',w:'#c08a5a',b:'#4a3528',p:'#4a3a35',f:'#a87347',u:'#ffcdb8'},
 {n:'水牛',w:'#7c8792',b:'#4b5762',p:'#a9b3bd',h:'#4b5762',horn:'big'},
 {n:'紅白花乳牛',w:'#fffdf2',b:'#8f4428',p:'#ffc2b8',s:'#a8502e',u:'#ffc2b8'},
 {n:'安格斯黑牛',w:'#3b424d',b:'#232932',p:'#6b6f78',horn:'no'},
 {n:'海福特牛',w:'#9c4a2b',b:'#fffdf2',p:'#ffcdb8',f:'#fffdf2',e:'#9c4a2b'},
 {n:'夏洛萊牛',w:'#f4e6c8',b:'#cdb78e',p:'#f2b9a8'},
 {n:'高地牛',w:'#c8702f',b:'#8a4a20',p:'#e8b48c',h:'#f4e6c8',horn:'long',hair:'#dd8a45'},
 {n:'腰帶牛',w:'#333a45',b:'#232932',p:'#6b6f78',belt:'#fffdf2',horn:'no'},
 {n:'瑞士褐牛',w:'#8f7f70',b:'#4f443c',p:'#efe4d6',f:'#7c6d5f',u:'#ffcdb8'},
 {n:'德州長角牛',w:'#fff6e4',b:'#7a4a2c',p:'#e6b79a',s:'#9a5c34',h:'#f4e6c8',horn:'long'}];

const RX=.46,RY=.43,RZ=.71,CY=.98;// 身體的大小和高度
const dark=c=>{const k=new T.Color(c);return k.r+k.g+k.b<.45},made={};
/* 第 i 種的樣子。頭、兩組腳和尾巴分開，gifts.js 用名字（h、l0、l1、t）找來動 */
function make(i){i%=KIND.length;if(made[i])return made[i].clone();const k=KIND[i],{w:W,b:B,p:P,s:S}=k,F=k.f||W,e=k.e||F,g=new T.Group();
 bake([[at(sph(.5).scale(.92,.86,1.42),0,CY,0),W],...S?[[at(sph(.3).scale(.7,1,1.15),.27,1.12,.22),S],[at(sph(.3).scale(.8,.9,1.3),-.24,1.1,-.32),S]]:[],
  // 腰帶牛的白腰帶，順著身體的弧度
  ...k.belt?[[at(new T.SphereGeometry(1.02,26,8,0,Math.PI*2,1.27,.6).rotateX(Math.PI/2).scale(RX,RY,RZ),0,CY,0),k.belt,1]]:[],
  [at(sph(.2).scale(1.1,.8,1),0,.56,-.3),k.u||W],[at(new T.TorusGeometry(.3,.06,8,18).rotateX(.5),0,1.13,.62),'#e8402f'],[at(sph(.13),0,.82,.84),GOLD]],.045,g,1);
 const H=k.h||'#ffe28a',horn=[-1,1].flatMap(s=>k.horn==='no'?[]:k.horn==='big'?[[at(new T.TorusGeometry(.26,.07,8,14,2.3).rotateZ(s>0?-1.1:Math.PI-1.2),s*.3,.5,.14),H]]:k.horn==='long'?[[rod([s*.2,.38,.14],[s*.68,.44,.14],.065),H],[rod([s*.68,.44,.14],[s*.84,.68,.16],.045),H]]:[[at(new T.ConeGeometry(.07,.24,8).rotateZ(-s*.5),s*.2,.48,.16),H]]);
 const hd=bake([[at(sph(.33),0,.12,.22),F],...S?[[at(sph(.2).scale(.8,1,.7),.17,.2,.38),S]]:[],[at(sph(.24).scale(1.15,.75,.85),0,-.02,.5),P],...k.hair?[-.15,0,.15].map(x=>[at(sph(.1).scale(.9,1.7,.7),x,.36,.42-Math.abs(x)*.3),k.hair]):[],
  // 深色的臉要加眼白才看得到眼睛
  ...[-1,1].flatMap(s=>[[at(sph(.035),s*.1,0,.71),dark(P)?'#fffdf2':INK,1],...(S&&s>0||dark(F))?[[at(sph(.085),s*.14,.2,.5),'#ffffff',1],[at(sph(.045),s*.14,.2,.57),INK,1]]:[[at(sph(.055),s*.14,.2,.53),INK,1]],[at(sph(.14).scale(1.5,.6,.6),s*.42,.2,.12),s>0&&S||e]]),...horn],.045,g,1);hd.position.set(0,1.18,.66);hd.name='h';
 [[1,-1],[-1,1]].forEach((q,i)=>{const l=bake(q.flatMap((s,j)=>{const z=j?-.42:.42;return[[at(new T.CylinderGeometry(.12,.11,.5,10),s*.25,-.28,z),W],[at(new T.CylinderGeometry(.125,.14,.16,10),s*.25,-.56,z),B]]}),.045,g,1);l.position.y=.66;l.name='l'+i});
 const tl=bake([[rod([0,0,0],[0,-.5,-.12],.035),W],[at(sph(.09),0,-.54,-.13),B]],.04,g);tl.position.set(0,1.15,-.7);tl.name='t';made[i]=g;return g.clone()}
return{make,name:i=>KIND[i%KIND.length].n,N:KIND.length}};
