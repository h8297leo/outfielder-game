/* 家門口的獎品腳踏車：拿過幾次明星賽 MVP 就有幾台。第 1、2 台停好，第 3 台起往上疊成歪歪的塔。由 home3d.js 建立。
   點一下會搖，偶爾整座垮掉，自己再默默疊回去。狗也會來騎走最上面那台（dog.js）。
   座標跟 home3d.js 一樣，單位公尺。幾台是從獎盃數出來的，不另外存 */
window.makeBikes=function({X,S,bike,sign}){
const{T,bake,at,cl,sfx}=X;
/* ==================== 可以調整的數值 ==================== */
const MAX=7,SPOT=[3.6,7],SIDE=5,// 最多畫幾台、塔的位置、有銅像又疊起來時往右移到哪裡才不會擋住
 FALL=.3,FALLN=3,// 點一下垮掉的機會、至少幾台才會垮
 STEP=.62,// 每疊一台高多少
 LIFT=.55,WALK=2.2;// 疊一台幾秒、走過去幾秒
const C=['#ffc21f','#58b9ec','#ff7fb0','#7fd06a','#ff9d2e','#a98bf0','#ffffff'];// 籃子和輪胎的顏色，疊起來才分得出來
// 每一台停的樣子：[x, 高, z, 轉, 歪]
const PUT=[[-.15,0,-.5,1.3,0],[.1,0,.5,-1.45,0],...[[.1,.5,.42],[-.25,2.1,-.5],[.22,-.8,.45],[-.16,1.4,-.55],[.3,-2.3,.5]].map(([x,r,z],i)=>[x,1.05+i*STEP,0,r,z])];
// 垮掉以後躺的樣子
const LIE=[[-1.5,.1,-.7,1.1,1.45],[1.2,.1,.9,-1.2,-1.45],[-.5,.15,1.5,.4,1.5],[1.9,.1,-.6,2.3,-1.5],[-1.9,.1,.9,-.7,1.5],[.3,.3,-.9,1.7,-1.5],[.2,.55,.3,-2.2,1.5]];
const G=new T.Group(),B=[];G.position.set(SPOT[0],.03,SPOT[1]);S.add(G);
let n=-1,st='',t0=0,out=0,tag=null,last=0;
function wipe(){for(const g of[...B,tag])if(g){g.traverse(m=>{m.geometry?.dispose();if(m.userData.own){m.material.map.dispose();m.material.dispose()}});g.removeFromParent()}B.length=0;tag=null}
let font=-1;
function build(k,f){n=k;font=f;st='';out=0;wipe();
 for(let i=0;i<Math.min(n,MAX);i++){const g=new T.Group(),q=bake(bike('#ffcf3a',C[i],C[i]),.06,g,1);q.position.y=-.8;// 繞著中間轉，歪的時候才不會跑掉
  const s=sign(.52,.52,(c,W)=>{c.fillStyle='#e8402f';c.strokeStyle='#17324a';c.lineWidth=16;c.beginPath();c.arc(W/2,W/2,W/2-12,0,7);c.fill();c.stroke();c.beginPath();for(let j=0;j<10;j++){const a=j*Math.PI/5-Math.PI/2,r=j%2?38:84;c.lineTo(W/2+Math.cos(a)*r,W/2+Math.sin(a)*r)}c.closePath();c.fillStyle='#fff';c.fill()});
  for(const d of[1,-1]){const m=d>0?s:s.clone();m.userData.own=d>0?1:0;m.position.set(d*.1,.22,.1);m.rotation.y=d*Math.PI/2;g.add(m)}// 車身兩邊的星星牌子
  g.rotation.order='YXZ';G.add(g);B.push(g)}
 if(n>MAX){tag=new T.Group();bake([[at(new T.CylinderGeometry(.06,.06,1.2,10),0,.6,0),'#b0602f'],[at(new T.BoxGeometry(1.5,.8,.1),0,1.6,0),'#fffdf2']],.06,tag,1);const m=sign(1.4,.7,(c,W,H)=>{c.font='900 92px Huninn,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#17324a';c.fillText('共 '+n+' 台',W/2,H/2+4)});m.position.set(0,1.6,.1);tag.add(m);tag.position.set(1.05,0,1.6);tag.rotation.y=-.12;G.add(tag)}}
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),pose=(g,[x,y,z,r,w])=>{g.position.set(x,y+(Math.abs(w)>1?.35:.8),z);g.rotation.set(0,r,w)};
const len=()=>B.length*LIFT;
/* 每格畫一次。k 是幾台，f 是字形的版本，statue 是院子有沒有銅像，on 是要不要畫（看車庫時會擋在車子前面，先收起來） */
function draw(k,f,statue,on){G.visible=on;G.position.x=SPOT[0]=statue&&k>2?SIDE:3.6;if(k!==n||f!==font&&k>MAX)build(k,f);const t=X.time(),dt=cl(t-last,0,.1);last=t;if(!n)return;
 let u=t-t0;if(st==='shake'&&u>1.4)st='';if(st==='fall'&&u>1.7){st='go';t0=t;u=0}if(st==='go'&&u>WALK){st='fix';t0=t;u=0}if(st==='fix'&&u>len()){st='back';t0=t;u=0}if(st==='back'&&u>WALK)st='';
 const a=st==='shake'?(1-u/1.4)*Math.sin(u*15):Math.sin(t*1.1)*.05;
 B.forEach((g,i)=>{if(out&&i===B.length-1)return;const p=PUT[i],l=LIE[i];
  if(st==='fall'){const v=cl((u-.25-(B.length-1-i)*.05)/.65,0,1),q=mix(p,l,v);q[1]=p[1]+(l[1]-p[1])*v*v+(v>=1?Math.abs(Math.sin((u-.9)*9))*.18*cl(1.6-u,0,1):0);q[0]+=Math.sin(u*25)*.07*(1-v);q[4]=p[4]+(l[4]-p[4])*v;pose(g,q);return}
  if(st==='go')return pose(g,l);
  if(st==='fix'){const v=cl(u/LIFT-i,0,1),q=mix(l,p,v);q[1]+=Math.sin(v*Math.PI)*.7;if(v>0&&v<1)g.v=1;else if(g.v){g.v=0;sfx('drop')}return pose(g,q)}
  const h=p[1]+.5;g.rotation.set(0,p[3],p[4]+a*.12*(i+1)/2);g.position.set(p[0]+a*.11*h,p[1]+.8,p[2])})}
/* 點到了嗎？at 把場景裡的位置換成畫面座標 */
function hit(x,y,at){if(!n||!G.visible)return false;const[a,b,s]=at(SPOT[0],0,SPOT[1]),h=B.length>2?(B.length-2)*STEP+2.5:1.9;return Math.abs(x-a)<Math.max(30,s*1.7)&&y<b+s*.9&&y>b-s*h}
function poke(){if(st&&st!=='shake')return;t0=X.time();if(!out&&B.length>=FALLN&&Math.random()<FALL){st='fall';sfx('bat');setTimeout(()=>sfx('drop'),650);setTimeout(()=>sfx('drop'),850)}else{st='shake';sfx('glove')}}
/* 自己走去疊車：u 是走了多遠（0 在原地，1 在塔旁邊），up 是正在舉車 */
function man(){const u=(X.time()-t0)/WALK;return st==='go'?{u:cl(u,0,1),w:1,d:1}:st==='fix'?{u:1,up:1,d:1}:st==='back'?{u:cl(1-u,0,1),w:1,d:-1}:null}
return{draw,hit,poke,man,SPOT,stop(){if(st&&st!=='shake')st=''},
 // 給狗用的：有沒有車可以騎、騎走、每格放在哪、還回來
 any:()=>n>0,free:()=>n>0&&!st&&!out,take(){out=1},ride(x,y,z,r,w){const g=B.at(-1);if(g&&out){g.position.set(x-SPOT[0],y+.8-.03,z-SPOT[1]);g.rotation.set(0,r,w)}},back(){out=0},riding:()=>!!out}};
