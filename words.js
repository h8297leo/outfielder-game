/* 棒球小知識：用白話解釋遊戲裡會看到的棒球詞，獨立一頁。index.html 建好場景後呼叫 makeWords(共用工具)。
   要加詞或改說明，改下面的 W 就好。任何地方放一個有 data-words 的按鈕就能打開，看完會回到原本的畫面（data-words="守備" 直接開那一類）。 */
window.makeWords=function(X){
const{$,show}=X;
/* 每一類：[名字,一句話,[[詞,說明],…]] */
const W=[
 ['規則','先看這幾個，就看得懂一場比賽',[
  ['一局','兩隊各打一次、各守一次，叫一局。先打的是「上半局」，後打的是「下半局」。打完規定的局數，分數高的贏。'],
  ['得分','打者要照順序踩過一壘、二壘、三壘，再回到本壘。回來一個人，就是一分。'],
  ['出局','這個人這次結束，要下場。守備抓到三個出局，就換對方來守。'],
  ['壘包','地上的白色墊子。跑者踩在上面就是安全的，離開了就可能被抓。'],
  ['跑者','已經站上壘包，等著往前跑的人。'],
  ['滿壘','一、二、三壘上都有人。這時候打得好可以一次得很多分。'],
  ['主場和客場','在自己的球場打是主場，後攻。去別人的球場是客場，先攻。'],
  ['再見','最後一局，後攻的球隊一超前，比賽就馬上結束，叫再見。用安打結束就叫再見安打。'],
  ['先發和板凳','一開始就上場的是先發。坐在休息室等著替補的是板凳球員。']]],
 ['打擊','輪到你拿球棒的時候',[
  ['好球帶','本壘板正上方，大約膝蓋到胸口的範圍。球通過這裡就是好球。'],
  ['好球','球進了好球帶，或是你揮棒沒打到。三個好球就出局。'],
  ['壞球','球沒進好球帶，你也沒揮棒。四個壞球就能免費上一壘。'],
  ['三振','累積三個好球，打者出局。'],
  ['保送','累積四個壞球，打者直接走到一壘。'],
  ['界外球','球打到兩條白線外面，重來一次。算一個好球，但不會因為這樣變成第三個。'],
  ['安打','把球打出去，而且安全站上壘包。跑到二壘叫二壘安打，跑到三壘叫三壘安打。'],
  ['全壘打','球直接飛過全壘打牆。打者和壘上所有人都回來得分。'],
  ['打點','因為你這一打，讓幾個人回來得分，就有幾分打點。'],
  ['觸身球','投手的球砸到打者，打者直接上一壘。'],
  ['短打','不揮棒，只用球棒輕輕碰球，讓球滾很慢，幫隊友往前跑。'],
  ['盜壘','投手準備投球時，跑者偷偷衝向下一個壘包。'],
  ['打擊率','每次打擊有多少機會打出安打。三成（.300）就是十次打出三支，已經很厲害了。']]],
 ['守備','對方打，你們去抓人',[
  ['高飛球','飛得很高的球。落地前接住，打者就出局。'],
  ['平飛球','又平又快的球，反應時間很短。落地前接住一樣是出局。'],
  ['滾地球','在地上滾的球。撿起來傳到一壘，比打者先到就出局。'],
  ['強襲球','又快又直接往守備員身上飛過來的球。'],
  ['落點','球會掉下來的地方。先跑到那裡等，比追著球跑輕鬆。'],
  ['撲接','整個人飛出去接球。差一兩步才用，撲空了球會滾到後面。'],
  ['封殺','後面有人要上來，跑者非往前跑不可的時候，守備拿球踩住那個壘包，他就出局，不用碰到他。'],
  ['觸殺','跑者可以退回去的時候，要用拿著球的手套碰到他才算出局。'],
  ['雙殺','一次抓到兩個人出局。最常見的是先傳二壘，再傳一壘。'],
  ['傳殺','外野手把球傳回來，讓跑者出局。'],
  ['補位','球打向隊友時，你去站在沒人顧的壘包上，等他傳給你。'],
  ['中繼','離壘包太遠時，先傳給中間的隊友，再由他傳下去。'],
  ['高飛犧牲','外野手接住高飛球之後，三壘跑者才起跑回本壘。打者出局，但是換到一分。'],
  ['失誤','應該接好或傳好的球卻漏掉、傳歪，讓對方多跑了。']]],
 ['投手和捕手','負責投球和蹲在本壘後面的人',[
  ['球種','同一個投手會投不同的球。直球快又直，變化球會轉彎、往下掉或突然變慢，用來騙打者。'],
  ['牽制','跑者離壘包太遠時，突然把球傳過去抓他。'],
  ['投手犯規','投手做了騙人的動作，壘上的人都能往前走一個壘包。在這個遊戲裡，跑者沒離開壘包就牽制也會算。'],
  ['抓盜壘','捕手接到球後，馬上傳到跑者要偷的壘包，在他踩到之前碰到他。'],
  ['擋球','球快掉到地上時，捕手用身體擋住，不讓球滾到後面。'],
  ['暴投和捕逸','球跑到捕手後面，跑者趁機往前跑。投太歪叫暴投，捕手沒接好叫捕逸。'],
  ['先發和後援','一開場就投的是先發投手，中途換上來接手的是後援投手。'],
  ['救援成功','後援投手上場投到最後，球隊贏 3 分以內，而且勝投不是他，就是一次救援成功。'],
  ['危機換投','投手丟太多分，或壘上都是人快撐不住的時候，教練馬上換人來投。'],
  ['主審','站在捕手後面的裁判，負責喊好球和壞球。偶爾會看錯。'],
  ['驅逐出場','被裁判趕出去，這場不能再打，要換別人上。']]],
 ['位置','九個人各站哪裡',[
  ['投手','站在中間的土丘上投球。球打回來時，也要自己守。'],
  ['捕手','蹲在本壘後面接球，還要顧跑者。'],
  ['一壘手','顧一壘。大部分的傳球最後都傳給他。'],
  ['二壘手','站在一壘和二壘中間，常常參與雙殺。'],
  ['游擊手','站在二壘和三壘中間，球最常往這裡來。'],
  ['三壘手','顧三壘。離打者近，球來得特別快。'],
  ['左外野手','草地的左邊，從本壘看出去的方向。'],
  ['中外野手','草地的正中間，要跑的範圍最大。'],
  ['右外野手','草地的右邊，離三壘最遠，常常要傳很遠。'],
  ['內野和外野','有壘包的紅土區是內野，後面的草地是外野。'],
  ['指定打擊','只負責打擊、不用守備的人，通常代替投手打。']]]];
// 九個位置站在哪裡，[簡稱,x,y]
const MAP=[['投',100,138],['捕',100,186],['一',148,124],['二',126,98],['游',74,98],['三',52,124],['左',42,62],['中',100,30],['右',158,62]];
const field=()=>`<svg id="wdM" viewBox="0 0 200 200" role="img" aria-label="九個守備位置的站位圖"><path d="M100 172L4 76Q20 4 100 4Q180 4 196 76Z" fill="#63b34b"/><path d="M100 172L42 114Q62 82 100 82Q138 82 158 114Z" fill="#e39a5c"/><path d="M100 160L122 138L100 116L78 138Z" fill="#63b34b"/><path d="M100 172L4 76M100 172L196 76" stroke="#fff" stroke-width="2.5"/>${[[100,170],[134,138],[100,104],[66,138]].map(([x,y])=>`<rect x="${x-4}" y="${y-4}" width="8" height="8" fill="#fff" stroke="#17324a" transform="rotate(45 ${x} ${y})"/>`).join('')}${MAP.map(([t,x,y])=>`<circle cx="${x}" cy="${y}" r="12" fill="#ffd23e" stroke="#17324a" stroke-width="2.5"/><text x="${x}" y="${y+4.5}" text-anchor="middle" font-size="13" font-weight="900" fill="#17324a">${t}</text>`).join('')}</svg>`;

const css=document.createElement('style');css.textContent=`
#words{background:#2f8fd0;gap:12px}#words>*{flex:none}#words h2{color:#fff;margin:0}#words .panel{width:min(560px,100%)}#wdT{display:flex;flex-wrap:wrap;gap:6px}#wdT button{flex:1 0 auto;min-height:44px;padding:0 10px;border-radius:11px;background:#dfeaf0;font-weight:700;font-size:16px}#wdT button[aria-pressed=true]{background:var(--ink);color:#fff}#words .sub{margin:0;font-weight:700;color:#4c6577;font-size:15px}
#words dl{margin:0;display:grid}#words dl>div{padding:10px 0;border-top:2px solid #dfeaf0}#words dt{font-weight:900;color:var(--deep);font-size:18px}#words dd{margin:2px 0 0;font-size:16px;line-height:1.55;text-wrap:pretty}#wdM{display:block;width:min(300px,100%);margin:0 auto}#wdB{width:min(560px,100%)}#goW{flex:none;min-height:44px;padding:0 18px;background:var(--paper);border:3px solid var(--ink);border-radius:22px;font-weight:900;font-size:16px}`;document.head.append(css);
const el=document.createElement('div');el.id='words';el.className='screen';el.hidden=true;$('pause').before(el);
let k=0,from='start',y=0;
function render(){const[,d,L]=W[k];el.innerHTML=`<h2>棒球小知識</h2><div class="panel box"><div id="wdT">${W.map(([n],i)=>`<button data-wt="${i}" aria-pressed="${i===k}">${n}</button>`).join('')}</div><p class="sub">${d}</p>${W[k][0]==='位置'?field():''}<dl>${L.map(([t,s])=>`<div><dt>${t}</dt><dd>${s}</dd></div>`).join('')}</dl></div><button class="big" id="wdB">看完了</button>`}
function open(n){const s=[...document.querySelectorAll('.screen')].find(e=>!e.hidden&&e!==el);from=s?.id||'start';y=s?.scrollTop||0;k=Math.max(0,W.findIndex(x=>x[0]===n));render();show('words');el.scrollTop=0}
function close(){show(from);const s=$(from);if(s)s.scrollTop=y}
el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='wdB')return close();if(b.dataset.wt){k=+b.dataset.wt;render();el.scrollTop=0}});
// 用捕捉階段，原本那一頁的按鈕處理就不會收到這一下
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-words]');if(!b)return;e.stopPropagation();open(b.dataset.words)},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!el.hidden){e.stopPropagation();close()}},true);
return{open,close,W}};
