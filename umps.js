/* 主審的名單和恩怨，賽季和生涯共用。
   高中和職棒的主審是兩批人。積分模式和賽季用職棒的名單，生涯高中用 HS，職棒用 PRO。
   恩怨存在各自的存檔（Z.um），一份一份分開：{名字:{c 被揍幾次, y 這一季揍過}}
   每季結束看表現，高中和職棒互相升降（rotate）。現在的名單存在 Z.ul：{pro, hs, mv 剛換過來的人}，
   這一季判過幾球、看錯幾球存在 Z.uq：{名字:[判幾球, 看錯幾球]}。恩怨跟著人走
   和好有兩種：一整季沒揍他（heal），或是賄賂（pay、treat） */
window.UMPD=(()=>{
const PRO=['林老花','吳看錯','蔡沒看','甄準','賈公平','郝像','莊沒事','尤看沒'],HS=['白判了','游沒有','田才判','簡單看','曾經準','鍾午睡','杜咕咕','史習生'];
const MOVE=4,            // 每一季升上去和調下來各幾個人
  SIM=[120,.06,.16],      // 你沒看到的比賽：一季判幾球、看錯的機率從多少到多少，每季重抽
  SEEN=4,                // 你親眼看到的每一球，算幾球
  OLD=3,                 // 揍過幾次算記仇，質疑時可能直接趕人
  PRICE={sea:100,pro:20}; // 賄賂的價錢，乘上被揍的次數。賽季是元，職棒生涯是萬元。高中沒有錢，用一杯飲料消一次氣
const pick=a=>a[Math.random()*a.length|0];
const TAKE=['他說他什麼都沒看到，袋子已經不見了。','他說這是喉糖，就收下了。','他打開看了一眼，說你今天很有精神。','他說不能收，然後把口袋打開。'],
  TEA=['他喝了一口：「上次的事，我少記一筆。」','他問是不是全糖，然後點點頭。','他說比賽的時候不能喝，然後喝完了。'],
  OK=['他說看在{t}的份上，以前的事算了','他說他本來就記性不好','他說其實他也覺得那球怪怪的'];
// 舊存檔沒有 um：把以前所有模式共用的次數搬過來
const book=(Z,store)=>Z.um||=Object.fromEntries(Object.entries(store.get('umps',{})?.c||{}).filter(([n,c])=>PRO.includes(n)&&c>0).map(([n,c])=>[n,{c}]));
const hit=(b,n)=>{const e=b[n]||={c:0};e.c++;e.y=1};
// 現在的名單。舊存檔沒有 ul，就用最上面的名單
const lists=Z=>Z.ul||={pro:[...PRO],hs:[...HS],mv:[]},list=(Z,k)=>lists(Z)[k==='hs'?'hs':'pro'];
const tally=Z=>Z.uq||={},call=(q,n,bad)=>{if(!q||!n)return;const e=q[n]||=[0,0];e[0]++;if(bad)e[1]++};
// 一季結束：職棒看錯最多的調去高中，高中看得最準的升上職棒，回傳要寫在最近發生的事的句子
const rotate=Z=>{const u=lists(Z),q=tally(Z),R={};for(const n of[...u.pro,...u.hs]){const[c,w]=q[n]||[0,0],p=SIM[1]+Math.random()*(SIM[2]-SIM[1]);R[n]=(SIM[0]*p+w*SEEN)/(SIM[0]+c*SEEN)+Math.random()*1e-6}
  const dn=[...u.pro].sort((a,b)=>R[b]-R[a]).slice(0,MOVE),up=[...u.hs].sort((a,b)=>R[a]-R[b]).slice(0,MOVE);
  u.pro=[...u.pro.filter(n=>!dn.includes(n)),...up];u.hs=[...u.hs.filter(n=>!up.includes(n)),...dn];u.mv=[...up,...dn];Z.uq={};
  return nm(up.join('、'))+'升上職棒，因為判得很準。'+nm(dn.join('、'))+'調去高中，因為看錯太多球。'};
// 一季結束：這一季沒被揍的都和好，回傳名字
const heal=b=>{const L=[];for(const n in b){if(b[n].y)delete b[n].y;else{if(b[n].c>0)L.push(n);delete b[n]}}return L};
let said='';/* 剛剛和好時他說的話，畫在名單上面，只出現一次 */const tell=t=>said=t;
// 句子裡的名字前面都加「裁判」，才不會和球員弄混。名單頁的標題已經寫主審，不用加
const nm=n=>'裁判'+n;
// 舊存檔裡已經寫好的句子沒有「裁判」，補上去
const fix=s=>typeof s==='string'&&/跟你和好了|還有一點氣/.test(s)&&[...PRO,...HS].some(n=>s.startsWith(n))?nm(s):s;
const made=(n,t)=>nm(n)+'跟你和好了。'+pick(OK).replace('{t}',t)+'。';
const healN=L=>L.length?nm(L.join('、'))+'整季沒被你揍，跟你和好了。':'';
const cost=(b,n,k)=>PRICE[k]*(b[n]?.c||0);
const pay=(b,n)=>{delete b[n];return tell(made(n,'這包喉糖')+pick(TAKE))};
const treat=(b,n)=>{if(--b[n].c>0)return tell(nm(n)+'還有一點氣。'+pick(TEA));delete b[n];return tell(made(n,'這杯飲料'))};
const css=document.createElement('style');css.textContent='.umr{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;border-top:2px solid #dfeaf0;padding:9px 0;min-height:44px;font-weight:700}.ums{background:#fff2b8;border-radius:12px;padding:10px 12px;font-weight:700}.umr small{display:block;font-weight:400;font-size:14px;line-height:1.4}.umr button{min-height:42px;padding:6px 12px;border:3px solid #17324a;border-radius:12px;background:#ffc93a;color:#17324a;font:inherit;font-size:15px}.umr button:disabled{opacity:.45}';document.head.append(css);
// k 是 sea、pro 或 hs。have 是存款，can 是高中這一場還能不能請客
const html=(b,k,{have=0,can=0,unit='元',Z={}}={})=>{const hs=k==='hs',mv=lists(Z).mv,t=said;said='';return`${t?`<p class="ums">${t}</p>`:''}<h3>${hs?'高中':'職棒'}的主審</h3><p>揍過的主審會記得你，揍滿 ${OLD} 次，你去質疑就可能直接被趕出去。一整季都沒揍他，他會跟你和好。${hs?'你沒有錢，可以請他喝飲料，一杯消一次氣。比賽之間只能找一個人，請了他就不能找隊友。':'等不及的話，可以賄賂他。'}</p><p>每季結束會看表現，看得準的高中裁判升上職棒，看錯太多的職棒裁判調去高中。換了地方，他還是記得你。</p>`+list(Z,k).map(n=>{const e=b[n],c=e?.c||0,p=cost(b,n,k);return`<div class="umr"><span>${n}<small>${mv.includes(n)?(hs?'剛從職棒調下來。':'剛從高中升上來。'):''}${c?`被你揍過 ${c} 次，${c>=OLD?'記仇了':'看到你會瞪一下'}${e.y?'':'。這一季還沒揍他'}`:'跟你沒有過節'}</small></span>${c?`<button data-ubr="${n}" ${(hs?can:have>=p)?'':'disabled'}>${hs?'請喝飲料':'賄賂 '+p+' '+unit}</button>`:''}</div>`}).join('')};
return{PRO,HS,OLD,nm,fix,list,tally,call,rotate,book,hit,heal,healN,cost,pay,treat,html}})();
