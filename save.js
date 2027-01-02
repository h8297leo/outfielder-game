/* 備份進度：首頁最下面的「備份進度」，把這台的進度存成一個檔案，到另一台再放回去。進度存不進去時也在這裡提醒。index.html 建好場景後呼叫 makeSave(共用工具)。
   檔案是純文字的 JSON：{app, v, t 備份時間, d:{代號: localStorage 裡的原文}}，代號就是 grass3d_ 後面那一段。home（看過加到主畫面的教學）不備份 */
window.makeSave=function(X){
const{$,store}=X,PRE='grass3d_',APP='outfielder-game',KEYS=['opt','best','rank','season','career','logo','photo','tut','umps','cage'],MAX=8e6;
const raw=k=>{try{return localStorage.getItem(PRE+k)}catch{return null}},grab=()=>Object.fromEntries(KEYS.map(k=>[k,raw(k)]).filter(x=>x[1]&&x[1]!=='null')),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const p2=n=>String(n).padStart(2,'0'),day=t=>{const d=new Date(t);return isNaN(d)?'':`${d.getFullYear()} 年 ${d.getMonth()+1} 月 ${d.getDate()} 日 ${p2(d.getHours())}:${p2(d.getMinutes())}`};
// 一份進度裡有什麼，用玩家看得懂的話寫
function list(d){const J=k=>{try{return JSON.parse(d[k])}catch{return null}},s=J('season'),c=J('career'),L=[];
 if(s?.y)L.push(['賽季',`${esc(s.team?.n||'')}，第 ${+s.y} 季，打了 ${+s.g||0} 場`]);
 if(c?.me)L.push(['生涯',`${esc(c.me.n||'')}，${c.stage==='hs'?`高中 ${+c.y||1} 年級`:c.stage==='ret'?`退休了，職棒打了 ${(c.pp?.length||0)} 季`:c.stage==='pro'?`職棒第 ${(c.pp?.length||0)+1} 季`:'準備進職棒'}`]);
 if(d.best||d.rank)L.push(['積分模式','最高分和排行榜']);if(d.photo)L.push(['大合照','奪冠的照片']);if(d.logo)L.push(['隊徽','自己畫的']);return L}
const tbl=d=>{const L=list(d);return L.length?`<ul class="how" style="padding:0">${L.map(([a,b])=>`<li><b>${a}</b>　${b}</li>`).join('')}</ul>`:'<p>還沒有進度。</p>'};
const pack=()=>JSON.stringify({app:APP,v:1,t:new Date().toISOString(),d:grab()});
// 檢查檔案。遊戲的存檔裡不會有 < > " 這些字，有的話可能是別人動過手腳，不收
const clean=(v,n=0)=>n<40&&(typeof v==='string'?!/[<>"]/.test(v):!v||typeof v!=='object'||Object.entries(v).every(([k,x])=>!/[<>"]/.test(k)&&k!=='__proto__'&&clean(x,n+1)));
function open1(t){let f;try{f=JSON.parse(t.trim())}catch{return'這不是備份檔，或是沒有複製完整。'}if(f?.app!==APP||!f.d||typeof f.d!=='object')return'這不是野球大追擊的備份檔。';if(f.v>1)return'這份備份是比較新的版本做的，重新整理網頁再試一次。';
 const d={};for(const k of KEYS){const v=f.d[k];if(v===undefined)continue;let o;try{o=JSON.parse(v)}catch{return'備份檔壞掉了，讀不出來。'}if(typeof v!=='string'||!clean(o))return'備份檔的內容怪怪的，不能用。';if(k==='season'&&o&&!(o.y>0&&o.team)||k==='career'&&o&&typeof o!=='object')return'備份檔壞掉了，讀不出來。';d[k]=v}
 return Object.keys(d).length?{t:f.t,d}:'這份備份是空的。'}
// 整份換掉。中途存不進去就全部還原
function put(d){const old=grab(),set=q=>{for(const k of KEYS)localStorage.removeItem(PRE+k);for(const k in q)localStorage.setItem(PRE+k,q[k])};try{set(d);return true}catch{try{set(old)}catch{}return false}}

const css=document.createElement('style');css.textContent=`
#saveA{background:#2f8fd0;color:#fff;justify-content:safe center;gap:14px;z-index:6}#saveA>*{flex:none}#saveA .box{color:var(--ink);width:min(480px,100%);padding:12px 14px;display:grid;gap:10px}#saveA .big{width:min(480px,100%)}#saveA .box .big{width:100%}#saveA h3,#saveA p{margin:0}#saveA textarea{width:100%;box-sizing:border-box;min-height:84px;font:inherit;font-size:16px;border:3px solid var(--ink);border-radius:13px;padding:8px;user-select:text;-webkit-user-select:text}#saveA .bad{color:#c9301f;font-weight:900}
#goV{flex:none;min-height:44px;padding:0 18px;background:var(--paper);border:3px solid var(--ink);border-radius:22px;font-weight:900;font-size:16px}
#saveX{position:fixed;left:12px;right:12px;top:calc(12px + var(--st));margin:auto;width:min(440px,calc(100% - 24px));z-index:30;color:var(--ink);padding:12px 14px;display:grid;gap:8px}#saveX[hidden]{display:none}#saveX p{margin:0}`;document.head.append(css);
const el=document.createElement('div');el.id='saveA';el.className='screen';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','saveH');document.body.append(el);
const b=document.createElement('button');b.id='goV';b.textContent='備份進度，或搬到另一台';$('goW').after(b);
let got=null,msg='';
const close=()=>{el.hidden=true;got=null;msg='';b.focus({preventScroll:true})};
function main(){const d=grab(),any=list(d).length;el.innerHTML=`<h2 id="saveH">備份進度</h2><div class="box"><p>進度只存在這一台的這個瀏覽器裡。換手機或清除瀏覽器資料以前，先備份一份。</p><h3>這一台的進度</h3>${tbl(d)}${any?`<button class="big" data-s="out">存成備份檔</button><button class="link" data-s="copy">改用複製文字</button>`:''}</div><div class="box"><h3>把備份放回來</h3><p>選剛才存的備份檔，或是把複製的文字貼在下面。</p><button class="big alt" data-s="pick">選備份檔</button><input type="file" accept=".txt,.json,text/plain,application/json" hidden><textarea aria-label="貼上備份文字" placeholder="貼上備份文字" autocomplete="off" spellcheck="false"></textarea><button class="link" data-s="paste">用貼上的文字</button></div><p class="${msg?'':'no'}" role="status">${msg}</p><button class="big alt" data-s="x">回首頁</button>`;
 el.querySelector('input').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{read(f.size>MAX?'':await f.text())}catch{read('')}}}
function read(t){const r=open1(t);if(typeof r==='string'){msg=r;main();el.querySelector('[role=status]').scrollIntoView({block:'nearest'});return}got=r;const now=grab();el.innerHTML=`<h2 id="saveH">換成這份進度？</h2><div class="box"><h3>備份檔${day(r.t)?`（${day(r.t)}）`:''}</h3>${tbl(r.d)}</div>${list(now).length?`<div class="box"><h3>這一台現在的進度</h3>${tbl(now)}<p class="bad">按下去以後，這一台現在的進度會全部不見。</p><button class="link" data-s="out">先備份現在的進度</button></div>`:''}<p role="status"></p><button class="big" data-s="yes">換成備份的進度</button><button class="big alt" data-s="no">先不要</button>`;el.scrollTop=0}
const say=t=>{const s=el.querySelector('[role=status]');if(s)s.textContent=t};
async function out(){const t=pack(),d=new Date(),n=`野球大追擊備份-${d.getFullYear()}${p2(d.getMonth()+1)}${p2(d.getDate())}.txt`,f=new File([t],n,{type:'text/plain'});
 // 手機用分享，才能選「儲存到檔案」或傳給自己；電腦直接下載
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});say('備份檔做好了。');return}catch(e){if(e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);say('備份檔已經下載了。')}
async function copy(){const t=pack();try{await navigator.clipboard.writeText(t);say('複製好了，貼到記事本或傳給自己。')}catch{const a=el.querySelector('textarea');a.value=t;a.select();say('下面框框裡就是備份文字，請自己全選複製。')}}
b.onclick=()=>{msg='';main();el.hidden=false;el.scrollTop=0;el.querySelector('.big').focus({preventScroll:true})};
el.addEventListener('click',e=>{const s=e.target.closest('button')?.dataset.s;if(s==='x')close();else if(s==='out')out();else if(s==='copy')copy();else if(s==='pick')el.querySelector('input').click();else if(s==='paste')read(el.querySelector('textarea').value);else if(s==='no'){got=null;msg='';main();el.scrollTop=0}else if(s==='yes'&&got){if(put(got.d))location.reload();else say('空間不夠，放不進去。原本的進度沒有動。')}});
addEventListener('keydown',e=>{if(el.hidden)return;e.stopPropagation();if(e.key==='Escape')close()},true);
// 存不進去時提醒，關掉以後五分鐘內不再跳
const w=document.createElement('div');w.id='saveX';w.className='box';w.hidden=true;w.setAttribute('role','alert');w.innerHTML='<b>進度存不進去了</b><p>可能是這個瀏覽器的空間滿了，或是開了無痕視窗。接下來打的不會留下來。先回首頁備份已經存好的進度，再清出一點空間。</p><button class="big alt">知道了</button>';document.body.append(w);let mute=0;w.querySelector('button').onclick=()=>{w.hidden=true;mute=Date.now()+3e5};
store.bad=()=>{if(Date.now()>mute)w.hidden=false};
// 請瀏覽器不要自動清掉進度，不支援就算了
if(raw('season')||raw('career'))navigator.storage?.persist?.().catch(()=>{});
return{pack,open:open1,put,list}};
