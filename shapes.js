/* 有造型的球具：平底鍋手套、熱狗球棒、板球這些不只換顏色，形狀也不一樣。賽季和生涯共用，全部只換外觀，判定不變。
   season.js 的 ITEMS 用 m、pro.js 的 SHOP 用第 7 格寫這裡的代號。沒寫代號的就是原本的形狀，只換顏色。
   要加新的：在 GLOVE、BAT 或 BALL 加一個，回傳 [形狀, 顏色, 不要描邊] 的清單。
   手套：手心朝 +z，球停在原點，手腕在下面。球棒：握把在 y=-.1，棒頭在 y=.92。單位是公尺 */
window.makeShapes=function({T,bake,sweep,sph,at}){
const SK='#ffcfa3',cyl=(a,b,h,n=18)=>new T.CylinderGeometry(a,b,h,n),box=(x,y,z)=>new T.BoxGeometry(x,y,z),PI=Math.PI,
 disc=(a,b,h,z,n=32)=>at(cyl(a,b,h,n).rotateX(PI/2),0,0,z),ring=(r,w,z)=>at(new T.TorusGeometry(r,w,8,36),0,0,z),line=(p,w)=>sweep(p,w,w,{n:10,m:6}),rod=(y0,y1,a,b=a)=>at(cyl(b,a,y1-y0,16),0,(y0+y1)/2,0),band=(y,r,w)=>at(new T.TorusGeometry(r,w,8,20).rotateX(PI/2),0,y,0);
// 縮小再往上移，讓大小和高度跟原本的手套差不多，平常站著時才看得出是什麼
const mv=(k,y,P)=>P.map(([g,...x])=>[g.scale(k,k,k).translate(0,y,0),...x]);
/* ==================== 手套 ==================== */
const GLOVE={
 // 平底鍋：手握著鍋柄，用鍋面接球。up 是人物拿的時候要往上移多少，手才會在鍋柄上
 pan:{wait:[[-.2,-.43,-1.05],[-.3,.25,.3]],up:.19,hand:-.185,P:()=>mv(.78,.055,[[disc(.185,.15,.06,-.02),'#39424d'],[ring(.185,.017,.012),'#77838f'],[disc(.168,.168,.006,.013),'#4b5561',1],[ring(.118,.0035,.017),'#39424d',1],[line([[-.135,.03,.02],[-.108,.088,.02],[-.05,.13,.02]],.0095),'#a9b6c1',1],
  [sweep([[0,-.16,-.012],[0,-.23,-.014]],.03,.016,{n:6,m:10}),'#aab6c0'],[sweep([[0,-.21,-.014],[0,-.33,-.02],[0,-.46,-.03]],[.03,.036],.02,{n:10,m:10}),'#c4472b'],[at(cyl(.011,.011,.05,10).rotateX(PI/2),0,-.435,-.028),'#17324a',1]])},
 // 隔熱手套：連指的厚布手套，有格子縫線、白色布邊和掛環
 oven:{P:()=>{const z=(x,y)=>.003+.056*Math.sqrt(Math.max(0,1-(x/.118)**2))+.03*Math.max(0,(y-.04)/.18),q=[];for(const s of[-1,1])for(let i=-1;i<3;i++){const a=[];for(let k=0;k<=6;k++){const x=-.078+k*.026,y=.035+i*.066+s*x*.9;if(y>-.085&&y<.185)a.push([x,y,z(x,y)])}if(a.length>2)q.push([line(a,.0042),'#ffb3a6',1])}
  return[[sweep([[0,-.13,-.01],[0,.04,0],[0,.235,.035]],[.112,.112],.056,{n:16,m:16}),'#e8453a'],[sweep([[-.07,-.055,.012],[-.15,-.005,.03],[-.178,.085,.045]],[.05,.043],.04,{n:10,m:12}),'#e8453a'],...q,[at(cyl(.108,.113,.07,20).scale(1,1,.58),0,-.145,-.005),'#fffdf2'],[at(new T.TorusGeometry(.026,.008,6,14),.128,-.15,-.005),'#fffdf2']]}},
 // 招財貓：圓圓的貓掌，粉紅肉球，手腕上有紅項圈和金鈴鐺
 cat:{P:()=>[[sph(.128).scale(1.06,1,.5),'#fffaf0'],...[[-.105,.088],[-.038,.135],[.038,.135],[.105,.088]].flatMap(([x,y])=>[[at(sph(.052).scale(.92,1.05,.8),x,y,.01),'#fffaf0'],[at(sph(.025).scale(.9,1.2,.5),x*1.02,y+.006,.048),'#ff8fb3',1]]),[at(sph(.05).scale(1.3,.85,.4),0,-.03,.06),'#ff8fb3',1],...[-1,1].map(s=>[at(sph(.028).scale(1,1,.4),s*.042,-.055,.058),'#ff8fb3',1]),
  [at(cyl(.088,.09,.05,20).scale(1,1,.72),0,-.145,-.005),'#e0322b'],[at(sph(.036),0,-.165,.075),'#ffcf3a'],[at(box(.05,.007,.01),0,-.168,.108),'#8a5a10',1],[at(sph(.009),0,-.18,.108),'#8a5a10',1]]},
 // 半顆西瓜
 melon:{P:()=>mv(.88,.035,[[new T.SphereGeometry(.174,24,8,0,PI*2,PI/2,PI/2).rotateX(PI/2).scale(1,1,.6).translate(0,0,-.01),'#2f8f3c'],[disc(.172,.176,.03,-.004),'#3f9d46'],[disc(.16,.16,.008,.013),'#e6f6cf',1],[disc(.143,.143,.008,.017),'#f0474d',1],...Array.from({length:11},(_,i)=>{const o=i<8,a=i*PI/(o?4:1.5)+(o?.2:.5),r=o?.1:.05;return[at(sph(.0105).scale(.7,1.25,.5).rotateZ(a-PI/2),Math.cos(a)*r,Math.sin(a)*r,.022),'#2a1d1a',1]})])},
 // 荷包蛋：邊邊不規則的蛋白，中間是蛋黃
 egg:{P:()=>{const s=new T.Shape(),n=40;for(let i=0;i<n;i++){const a=i/n*PI*2,r=.172+.017*Math.sin(a*3+.6)+.012*Math.sin(a*5+2);s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();return mv(.92,.03,[[new T.ExtrudeGeometry(s,{depth:.016,bevelEnabled:true,bevelSize:.01,bevelThickness:.012,bevelSegments:2}).translate(0,0,-.03),'#fffdf6'],[at(sph(.074).scale(1,1,.55),.006,.004,0),'#ffb51f'],[at(sph(.016).scale(1.5,.8,.4).rotateZ(.6),-.02,.036,.036),'#fff0b8',1]])}},
 // 鳳梨：格子皮加一叢綠葉子
 pine:{P:()=>{const z=(x,y)=>.062*Math.sqrt(Math.max(0,1-(x/.128)**2-(y/.158)**2))+.002,q=[];for(const s of[-1,1])for(let i=-2;i<3;i++){const a=[];for(let k=0;k<=12;k++){const x=-.12+k*.02,y=i*.07+s*x*1.05;if((x/.128)**2+(y/.158)**2<.93)a.push([x,y,z(x,y)])}if(a.length>2)q.push([line(a,.005),'#c9780f',1])}
  return[...[[-.085,.235,.9],[.085,.235,-.9],[-.045,.275,.42],[.045,.275,-.42],[0,.295,0]].map(([x,y,r],i)=>[sweep([[x*.3,.12,-.01],[x*.75,(y+.13)/2+.015,0],[x*1.25,y,.02]],[.034,.006],.014,{n:10,m:8}),i%2?'#3f9a3a':'#57b847']),[sph(.13).scale(1,1.23,.48),'#ffc72e'],...q]}}};
// 冰塊：幾塊透亮的方冰黏在一起，上面有白霜，下面在滴水
GLOVE.ice={P:()=>{const c=(x,y,z,s,a,k)=>{const g=()=>box(s,s,s*.8).rotateZ(a);return[[at(g(),x,y,z),k],[at(box(s*.62,s*.09,.006).rotateZ(a),x-Math.sin(a)*s*.3,y+Math.cos(a)*s*.3,z+s*.4),'#ffffff',1],[at(box(s*.09,s*.4,.006).rotateZ(a),x-Math.cos(a)*s*.32,y-Math.sin(a)*s*.32+.01,z+s*.4),'#ffffff',1]]};
  return mv(.95,.03,[...c(-.085,.085,0,.15,.12,'#bfe9ff'),...c(.085,.09,.004,.145,-.15,'#a9defa'),...c(-.07,-.07,.006,.15,-.1,'#a9defa'),...c(.085,-.065,0,.15,.14,'#cdf0ff'),...c(.005,.2,-.01,.1,.5,'#d9f5ff'),...[[-.13,-.165],[.03,-.17],[.13,-.16]].map(([x,y])=>[at(sph(.016).scale(.8,1.5,.8),x,y,.03),'#7cc8ee'])])}};
/* ==================== 球棒 ==================== */
const wood='#e9c58c',grip=(a=.017,b=.34)=>[[rod(-.1,b,a),wood]];
const BAT={
 // 冰棒棍：扁扁的木棍，頭上還剩一截冰棒
 pop:()=>[[sweep([[0,-.11,0],[0,.3,0],[0,.72,0]],.034,.012,{n:16,m:12}),'#f3d9a6'],[sweep([[0,.44,0],[0,.68,0],[0,.95,0]],.076,.04,{n:20,m:16}),'#ff6f8a'],[at(sph(.02).scale(1,1.7,.8),-.03,.43,.008),'#ff6f8a'],[at(sph(.016).scale(1,1.5,.8),.028,.44,.008),'#ff6f8a'],...[-.028,.028].map(x=>[line([[x,.55,.037],[x,.7,.039],[x,.85,.037]],.0075),'#ffc2cd',1])],
 // 熱狗：麵包夾香腸，擠一條黃芥末
 hot:()=>[...grip(.02),...[-1,1].map(s=>[sweep([[s*.032,.27,-.012],[s*.035,.58,-.012],[s*.032,.89,-.012]],[.04,.042],.046,{n:18,m:12}),'#e3a452']),[sweep([[0,.21,.018],[0,.58,.024],[0,.96,.018]],.036,.036,{n:20,m:12}),'#c4472b'],[line(Array.from({length:13},(_,i)=>[i%2?.017:-.017,.28+i*.05,.057]),.0085),'#ffd23e',1]],
 // 金箍棒：紅色長棍，兩頭包金
 rod:()=>[[rod(-.06,.82,.031),'#d8301f'],[rod(-.13,-.06,.04),'#ffcf3a'],[rod(.72,.96,.042),'#ffcf3a'],...[.72,.78,.9,.96].map(y=>[band(y,.042,.008),'#e0a21c']),[band(.15,.032,.008),'#ffcf3a'],[band(-.06,.038,.008),'#e0a21c'],...[0,1,2].map(i=>[band(.3+i*.12,.031,.0045),'#ffcf3a',1])],
 // 竹子：一節一節，旁邊長葉子
 bam:()=>[...[-.1,.1,.3,.5,.7].flatMap((y,i)=>{const r=.027+i*.0045;return[[rod(y,y+.2,r,r+.002),i%2?'#86c552':'#97d162'],[band(y+.2,r+.003,.0075),'#4f8a2c']]}),[rod(.9,.915,.036),'#e6f0bd'],...[[1,.5],[-1,.7]].flatMap(([s,y])=>[[sweep([[s*.04,y,0],[s*.1,y+.075,.01],[s*.13,y+.16,.01]],[.021,.005],.007,{n:10,m:8}),'#3f9a3a'],[sweep([[s*.04,y,0],[s*.125,y+.03,.01],[s*.19,y+.045,.01]],[.02,.005],.007,{n:10,m:8}),'#57b847']])],
 // 甘蔗：紫色的皮，節是淡色的，切口看得到白肉
 cane:()=>[...Array.from({length:6},(_,i)=>{const y=-.1+i*.165,r=.029+i*.0035;return[[at(sph(1).scale(r,.092,r),0,y+.0825,0),'#7a3a5c'],[rod(y+.004,y+.161,r*.93),'#6d3553'],[band(y+.165,r*.9,.0085),'#d8c48a']]}).flat(),[rod(.89,.93,.041),'#f4ecc4'],[rod(.93,.934,.03),'#dccf96',1]],
 // 烤香腸：插在竹籤上，有烤過的痕跡
 saus:()=>[...grip(.014,.3),[sweep([[0,.24,0],[.014,.58,0],[0,.95,0]],.058,.058,{n:22,m:14}),'#c2452b'],...[.36,.47,.58,.69,.8].map(y=>[line([[-.036,y-.02,.046],[.007,y,.0595],[.05,y+.02,.043]],.0095),'#6b1d10',1]),[line([[-.028,.36,.054],[-.022,.58,.056],[-.028,.8,.054]],.006),'#ee8a66',1],[at(sph(.02),0,.235,0),'#a33420'],[at(sph(.02),0,.957,0),'#a33420']],
 // 三角錐：尖的那頭是握把，方形底座在棒頭
 cone:()=>{const r=y=>.02+(y-.24)*.108,c=(a,b,k)=>[rod(a,b,r(a)+k,r(b)+k),k?'#ffffff':'#ff7a1f'];return[[rod(-.1,.26,.019),'#39434f'],c(.24,.9,0),[...c(.44,.55,.0025)],[...c(.66,.77,.0025)],[at(box(.24,.032,.24),0,.91,0),'#ff7a1f']]},
 // 糖葫蘆：一串裹糖的紅果子
 candy:()=>[[rod(-.1,.99,.013),wood],...[0,1,2,3,4].flatMap(i=>{const y=.42+i*.113;return[[at(sph(.06),0,y,0),'#e0202f'],[at(sph(.013).scale(1,1.5,.5).rotateZ(.5),-.024,y+.022,.052),'#ffd3d3',1]]})]};
// 煙火：沖天炮的紙筒，貼著星星，頭上正在噴火花
BAT.fwk=()=>[...grip(.016,.3),[rod(.28,.84,.055),'#27408f'],...[.3,.46,.64,.82].map(y=>[band(y,.056,.008),'#ffcf3a']),...[[.38,0],[.55,.9],[.73,-.5]].flatMap(([y,a])=>[0,PI].map(b=>{const s=new T.Shape();for(let i=0;i<10;i++){const t=i*PI/5,q=i%2?.013:.03;s[i?'lineTo':'moveTo'](Math.sin(t)*q,Math.cos(t)*q)}s.closePath();return[new T.ExtrudeGeometry(s,{depth:.006,bevelEnabled:false}).translate(0,y,.053).rotateY(a+b),'#ffffff',1]})),
 [at(new T.ConeGeometry(.07,.11,18),0,.895,0),'#e0322b'],...Array.from({length:9},(_,i)=>{const a=i*PI*2/9,k=i%2?.1:.15,c=['#ffcf3a','#ff6fa8','#6fd8ff'][i%3];return[[line([[0,.94,0],[Math.cos(a)*k*.5,1+k*.3,Math.sin(a)*k*.5],[Math.cos(a)*k,1+k*.35,Math.sin(a)*k]],.006),c,1],[at(sph(.014),Math.cos(a)*k,1+k*.35,Math.sin(a)*k),c,1]]}).flat()];
/* ==================== 比賽用球：半徑 .05 ==================== */
const BR=.05,S3=()=>new T.SphereGeometry(BR,24,16),hoop=(r,w,z)=>at(new T.TorusGeometry(r,w,5,48),0,0,z).rotateX(.5).rotateY(.5);
const BALL={
 // 板球：一條直的縫線繞一圈，不是棒球的彎縫線
 crk:()=>[[S3(),'#b3202a'],[hoop(BR*1.001,.0016,0),'#fff3e2',1],...[-1,1].flatMap(s=>[[hoop(BR*.991,.0009,s*.0062),'#fff3e2',1]]),...Array.from({length:30},(_,i)=>[at(box(.0011,.0025,.0095),0,BR,0).rotateZ(i*PI/15).rotateX(.5).rotateY(.5),'#fff3e2',1])],
 // 躲避球：像排球一樣一片一片的橡膠球
 dodge:()=>{const q=[[S3(),'#ff7a2f']],L=(f)=>{const p=[];for(let i=0;i<=8;i++)p.push(new T.Vector3(...f(-1+i/4)).normalize().multiplyScalar(BR));q.push([new T.TubeGeometry(new T.CatmullRomCurve3(p),10,.0013,4),'#fff3e2',1])},mv=(a,x,y,z)=>a===0?[x,y,z]:a===1?[z,x,y]:[y,z,x];
  for(let a=0;a<3;a++)for(const s of[-1,1]){for(const k of[-1/3,1/3])L(t=>mv(a,s,k,t));for(const k of[-1,1])L(t=>mv(a,s,k,t))}return q}};
// 彩虹：六種顏色像西瓜皮一樣一片一片，中間有白色縫線
BALL.rain=()=>['#f0433f','#ff9330','#ffd93a','#2fbf71','#3a7bf0','#8a55e0'].flatMap((c,i)=>{const a=i*PI/3,q=Array.from({length:13},(_,k)=>{const t=k*PI/12;return[Math.sin(t)*Math.cos(a)*BR*1.002,Math.cos(t)*BR*1.002,Math.sin(t)*Math.sin(a)*BR*1.002]});return[[new T.SphereGeometry(BR,8,16,PI-a-PI/3,PI/3),c],[line(q,.0011),'#ffffff',1]]});
/* ==================== 換上去 ==================== */
// 把群組裡的模型整個換掉，其他地方複製出去的也會一起變。k 沒有造型就換回原本的
const made={},swap=(G,name,make,w)=>{const M=[];G.traverse(m=>{if(m.geometry?.attributes.color)M.push(m.geometry)});const grab=g=>({a:['position','normal','color'].map(n=>g.attributes[n].clone()),i:g.index});
 const org=G.userData.org||=M.map(g=>{const o=grab(g);if(g.userData.c0)o.a[2].array.set(g.userData.c0);return o});if((G.userData.shp||'')===name)return;G.userData.shp=name;
 const src=name?made[name]||=bake(make(),w).children.map(m=>grab(m.geometry)):org;M.forEach((g,j)=>{['position','normal','color'].forEach((n,i)=>g.setAttribute(n,n==='color'?src[j].a[i].clone():src[j].a[i]));g.setIndex(src[j].i);g.userData.c0=undefined;g.boundingSphere=g.boundingBox=null})};
// 第一人稱的手和袖子，顏色用原本那套，換球隊顏色時會一起換
const armP=(h,c)=>[...(h?[[at(sph(.05).scale(1.05,.95,.95),0,h,-.018),SK],...[0,1,2,3].map(i=>[at(sph(.021).scale(1.5,.9,1),.004,h+.034-i*.024,.02),SK]),[sweep([[-.045,h+.005,0],[-.035,h+.05,.012],[-.006,h+.062,.02]],.018,.016,{n:8,m:8}),SK]]:[[sweep([[0,-.12,-.03],[0,-.17,-.045],[.01,-.21,-.06]],.05,.04),SK]]),[sweep(h?[[.004,h-.02,-.045],[.03,h-.14,-.1],[.06,h-.36,-.18]]:[[.004,-.19,-.05],[.02,-.33,-.09],[.05,-.6,-.17]],[.058,.075],.053),c]],
 hands=c=>[[at(sph(.055).scale(1.05,.85,1.1),0,-.02,0),'#ffffff'],[at(sph(.055).scale(1.05,.85,1.1),0,.075,0),'#ffffff'],[sweep([[.01,-.03,.04],[.1,-.16,.2],[.2,-.36,.42]],[.045,.07],.05),c],[sweep([[-.01,.06,.04],[-.06,-.1,.22],[-.04,-.32,.46]],[.045,.07],.05),c]];
return{GLOVE,BAT,BALL,
 /* wait 是等球時手套放哪裡，沒寫就放原本的位置 */glove(G,k,c){k=GLOVE[k]?k:'';const w=GLOVE[k]?.wait;G.userData.g0=w&&[new T.Vector3(...w[0]),new T.Quaternion().setFromEuler(new T.Euler(...w[1],'YXZ'))];swap(G,k&&'g'+k+c,()=>[...GLOVE[k].P(),...armP(GLOVE[k].hand,c)],.004)},
 bat(G,k,c){k=BAT[k]?k:'';swap(G,k&&'b'+k,()=>[...BAT[k](),...hands(c)],.007)},
 ball(G,k){k=BALL[k]?k:'';swap(G,k&&'o'+k,()=>BALL[k](),.0045)},
 // 家門口的人物比較胖，球具也放大。回傳零件，沒有造型就回傳 null
 bodyGlove(k){const q=GLOVE[k],s=q?.up?1.05:1.2;return q?q.P().map(([g,...x])=>[g.translate(0,q.up||0,0).scale(s,s,s),...x]):null},
 bodyBall(k){const s=.1/BR;return BALL[k]?BALL[k]().map(([g,...x])=>[g.scale(s,s,s),...x]):null},
 bodyBat(k,y=1){return BAT[k]?BAT[k]().map(([g,...x])=>[g.scale(1.75,y,1.75),...x]):null}}};
