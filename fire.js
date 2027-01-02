/* 火球：禁止揍人日，火氣夠高的人投或傳的球會著火。只是外觀，球速照原本的火氣加成。
   整個遊戲共用一個，由 index.html 建立（X.fire）。每一格畫完球呼叫 draw(球, 要不要著火)，火焰會拖在球飛的反方向 */
window.makeFire=function({T,S3,flat,rnd}){
const R=.05,HOT=2;                                 // 球的半徑、火氣幾格以上會著火
const g=new T.Group(),add=(geo,c,o,i)=>{const m=new T.Mesh(geo,flat({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide}));m.renderOrder=i;g.add(m);return m};
// 水滴形：圓頭貼在球的後面，尖端朝 -z 拖在後面。球的前半露在外面，才看得清楚
const drop=(r,l)=>{const q=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;q.push(new T.Vector2(Math.cos(a)*r*R,Math.sin(a)*r*R))}q.reverse();q.push(new T.Vector2(r*.62*R,-l*.45*R),new T.Vector2(0,-l*R));return new T.LatheGeometry(q.reverse(),20).rotateX(Math.PI/2).translate(0,0,(.3-r)*R)};
const red=add(drop(2.1,9),'#ff4a1c',.9,1),org=add(drop(1.7,6.5),'#ff9a1e',.95,2),yel=add(drop(1.32,4),'#ffe14a',1,3);
g.visible=false;S3.add(g);
const last=new T.Vector3(),dir=new T.Vector3(0,0,1),d=new T.Vector3(),to=new T.Vector3();let live=0;
function draw(ball,on){if(!on||!ball.visible){g.visible=false;live=0;return}
  const p=ball.position;if(live){d.subVectors(p,last);if(d.lengthSq()>1e-6)dir.copy(d).normalize()}
  last.copy(p);g.visible=!!live;live=1;/* 第一格還不知道往哪飛，先不畫 */
  g.position.copy(p);to.copy(dir);to.y-=.55;/* 火往上竄，正對著球飛過來時也看得到 */g.lookAt(to.add(p));g.scale.setScalar(ball.scale.x);
  for(const m of[red,org,yel])m.scale.set(rnd(.9,1.1),rnd(.9,1.1),rnd(.75,1.2))}
return{g,draw,HOT}};
