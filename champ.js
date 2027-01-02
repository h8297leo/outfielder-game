/* 明星賽的打架冠軍：兩回合。第一回合兩隊互打，第二回合贏的那隊打裁判。你兩回合都會上場。
   規則是作者定的。這裡不管是哪個模式，賽季的明星賽（allstar.js）和生涯的職棒（pro.js）都用這一套。
   用法：const C=makeChamp(共用工具)
     q=C.vote({us,them,me,hot})   us、them 是兩隊的名單，hot(名字) 是球迷多想看他打。回傳可以存檔的狀態
     C.html(q,names)              現在該顯示的畫面，按鈕是 data-chg（上場）；q.end 有值就是打完了
     C.go(q,names,幫忙換衣服的函式(0 對手、1 裁判),cb)   打現在這一回合，打完更新 q 再叫 cb(r) */
window.makeChamp=function(X){
const{DG,DL,show}=X;if(!DG||!DL)return null;
/* ==================== 可以調整的數值 ==================== */
const CFG={n:6,foe:1.15,ump:1.3,sec:36.4}; // 一隊幾個人、第一回合對手和裁判的血量是一般人幾倍、一回合打幾秒
// 職棒的裁判每季會換，打的是選人那時候的名單（q.um）
const ump=q=>[...(q.um||DL.UMPS||['主審']).slice(0,4),'裁判長','紀錄員','場務阿伯'].slice(0,CFG.n);
const RULE=['球迷投票選人，兩隊各派 '+CFG.n+' 個人出來打。','第一回合兩隊互打。','第二回合，贏的那隊要打裁判。','第一回合輸了也不用走，對手會拉你進他們那隊，一起打裁判。','打贏裁判，你就是打架冠軍。打輸或打平，全部的人都被驅逐，今年沒有冠軍。'];
function vote({us,them,me,hot,um}){const f=(L,n)=>[...new Set(L)].filter(x=>x&&x!==me).sort((a,b)=>hot(b)-hot(a)).slice(0,n);return{us:[me,...f(us,CFG.n-1)],them:f(them,CFG.n),r:1,w1:0,end:'',um:um?.slice(0,4)}}
const side=q=>q.r>1&&!q.w1?[q.us[0],...q.them.slice(0,CFG.n-1)]:q.us;
const li=(n,t,L)=>`<div class="ln"><span>${n}<small>${L.join('、')}</small></span><em>${t}</em></div>`;
function html(q,names){const A=side(q);
  if(q.end)return{h:q.end==='win'?'你是打架冠軍！':'全部被驅逐',mood:q.end==='win'?'happy':'sorry',say:q.end==='win'?'裁判躺在本壘板上，自己喊了一聲：「出局。」':'裁判拍拍身上的土，把所有人都趕出球場。今年沒有打架冠軍。',box:'',btn:''};
  if(q.r===1)return{h:'打架冠軍',mood:'angry',say:'球迷投票選好人了，大家都在喊你的名字。',box:`${li(names[0],'第一回合',A)}${li(names[1],'對手',q.them)}<h3>怎麼打</h3><ul>${RULE.map(t=>`<li>${t}</li>`).join('')}</ul>`,btn:'把手套丟在地上'};
  return{h:'第二回合：打裁判',mood:'angry',say:q.w1?'你們贏了第一回合。裁判把面罩拿下來，走進場了。':'第一回合輸了。'+q.them[0]+'把你拉起來：「一起打裁判啦！」',box:`${li('你這一隊','第二回合',A)}${li('裁判團','對手',ump(q))}<p>打贏就是打架冠軍，打輸或打平就全部被驅逐。</p>`,btn:'衝向裁判'}}
function go(q,names,dress,cb){const u=q.r>1;dress(u?1:0);X.enter('play');DG.guest({us:side(q),them:u?ump(q):q.them,names:u?['明星','裁判']:names,hp:u?CFG.ump:CFG.foe,ref:u?0:1,sec:CFG.sec},r=>{if(u)q.end=r.win?'win':'out';else{/* 打平的話觀眾鼓掌，讓你們晉級 */q.w1=r.win||r.tie?1:0;q.r=2}cb(r)});show('')}
return{CFG,RULE,vote,html,go}};
