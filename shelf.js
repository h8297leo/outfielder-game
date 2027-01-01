/* 生涯的獎盃獎項收藏櫃：從家門口的「收藏櫃」打開。只讀存檔裡已經有的紀錄（tro 獎盃、sg 故事線、hof 名人堂），不另外存東西。
   獎盃的樣子跟賽季同一份（season.js 的 ART），生涯才有的畫在下面的 ART2。由 house.js 建立 */
window.makeShelf=function({K,X}){
const Z=()=>K.Z,I='fill="none"',
 cup=(c,mid)=>`<path d="M20 14H8Q7 37 28 40M60 14H72Q73 37 52 40" ${I} stroke-width="5"/><path d="M17 6H63Q63 42 44 47V58H36V47Q17 42 17 6Z" fill="${c}"/><path d="M24 12Q25 30 32 38" ${I} stroke="#fff9" stroke-width="3"/>${mid}<path d="M20 58H60V77H20Z" fill="#8a4f2a"/><path d="M30 64H50V71H30Z" fill="#ffe28a" stroke-width="2"/>`,
 ball='<circle cx="40" cy="30" r="24" fill="#fff"/><path d="M25 11Q39 30 25 49M55 11Q41 30 55 49" fill="none" stroke="#e23b2e" stroke-width="3"/>';
const ART2={
 cup1:cup('#ffc93a','<circle cx="40" cy="23" r="10" fill="#fff"/><path d="M34 16Q39 23 34 30M46 16Q41 23 46 30" fill="none" stroke="#e23b2e" stroke-width="2"/>'),
 cup2:cup('#bfe3f2','<path d="M24 34L36 15L42 24L47 18L56 34Z" fill="#3f9b57"/><path d="M36 15L31 23L36 21L40 23Z" fill="#fff" stroke-width="2"/>'),
 flag:'<path d="M16 4V74" stroke-width="7"/><path d="M16 4V74" stroke="#ffc93a" stroke-width="2.500"/><path d="M19 8Q36 1 48 9T75 8V46Q62 53 48 46T19 47Z" fill="#ff7fb0"/><path d="M33 20L37 12L43 18H51L57 12L61 20Q64 38 47 40Q30 38 33 20Z" fill="#ffd3e2" stroke-width="2.500"/><path d="M41 26V27M53 26V27M44 32Q47 35 50 32" stroke-width="3.500" fill="none"/><path d="M5 72H28V78H5Z" fill="#8a4f2a"/>',
 derby:'<path d="M40 2Q63 22 59 44Q56 61 40 61T21 44Q20 32 29 24Q30 32 35 32Q32 16 40 2Z" fill="#ff8a1e"/><circle cx="40" cy="44" r="13" fill="#fff"/><path d="M33 34Q39 44 33 54M47 34Q41 44 47 54" fill="none" stroke="#e23b2e" stroke-width="2"/><path d="M22 62H58L63 77H17Z" fill="#17324a"/><path d="M29 69.500H51" stroke="#ffc93a" stroke-width="3"/>',
 wed:'<path d="M8 10H72V70H8Z" fill="#fff3d6"/><path d="M14 16H66V64H14Z" fill="none" stroke="#d9a13a" stroke-width="2.500"/><path d="M40 48Q20 34 28 25Q35 19 40 28Q45 19 52 25Q60 34 40 48Z" fill="#ff5a6e"/><path d="M26 56H54" stroke-width="3"/>',
 hr1:`${ball}<path d="M22 58H58L64 76H16Z" fill="#8a4f2a"/><path d="M30 65H50V72H30Z" fill="#ffe28a" stroke-width="2"/>`,
 ej1:'<path d="M14 5H66V75L57 69L48 75L40 69L32 75L23 69L14 75Z" fill="#fff"/><path d="M23 18H57M23 27H46" stroke-width="3"/><path d="M28 38L52 58M52 38L28 58" stroke="#d92f2f" stroke-width="7"/>',
 hof:'<path d="M8 10H72V72H8Z" fill="#8a4f2a"/><path d="M15 17H65V65H15Z" fill="#d9a13a"/><path d="M28 47Q28 35 40 35T52 47V50H28Z" fill="#ffe28a" stroke-width="2.500"/><path d="M31 29Q31 21 40 21T49 29L57 31H31Z" fill="#ffe28a" stroke-width="2.500"/><path d="M24 58H56" stroke-width="4"/>'};
// 每一層：標題和裡面的獎。一個獎是 [存檔裡的名字, 圖, 怎麼拿到, 短名字]
const ROWS=[
 ['高中三大盃',[['高中棒球聯賽冠軍','cup1','高中拿下高中棒球聯賽冠軍'],['神山盃冠軍','cup2','高中拿下神山盃冠軍'],['粉紅豹旗冠軍','flag','高中拿下粉紅豹旗冠軍']]],
 ['職棒大賽',[['總冠軍','champ','職棒拿下總冠軍'],['亞軍','run','職棒打進總決賽'],['總決賽 MVP','fmvp','總決賽表現最好的球員'],['明星賽 MVP','asg','明星賽表現最好的球員'],['全壘打大賽冠軍','derby','贏下明星賽的全壘打大賽'],['打架冠軍','brk','在明星賽大亂鬥打到最後']]],
 ['年度個人獎',[['年度 MVP','mvp','整年綜合表現第一'],['打擊王','avg','打擊率第一'],['全壘打王','hr','全壘打最多'],['安打王','hit','安打最多'],['打點王','rbi','打點最多'],['盜壘王','sb','盜壘最多'],['最好運投手','pit','丟分最少的投手'],['勝投王','win','勝投最多'],['三振王','so','投手三振最多'],['救援王','sv','救援成功最多'],['金手套','gold','守備最好'],['打架王','brawl','打架積分第一'],['裁判收集者','ump','揍裁判揍到改判最多次']]],
 ['人生紀念品',[['第一支全壘打','hr1','打出生涯第一支全壘打'],['第一張驅逐單','ej1','第一次被趕出場'],['結婚證書','wed','跟喜歡的人結婚'],['名人堂銅牌','hof','退休後選進名人堂']]]];
const when=t=>t.p?`職棒第 ${t.y} 季`:`高中${'一二三'[t.y-1]||''}年級`;
// 拿過幾次、什麼時候拿的
function got(n){const z=Z(),s=z.sg||{};if(n==='第一支全壘打')return s.hr1?[s.hr1.o?`${s.hr1.t}，對手是${s.hr1.o}`:'很久以前打的']:[];if(n==='第一張驅逐單')return s.ej1?[s.ej1==='上次'?'很久以前的事':s.ej1]:[];if(n==='名人堂銅牌')return z.hof?.w?[`${z.hof.age} 歲退休`]:[];
 return z.tro.filter(t=>t.n===n).map(t=>n==='結婚證書'?`職棒第 ${t.y} 季`:when(t))}
const svg=k=>ART2[k]?`<svg viewBox="0 0 80 80" aria-hidden="true"><g stroke="#17324a" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round">${ART2[k]}</g></svg>`:X.SN.troI(k);
const css=document.createElement('style');css.textContent=`#car .hzp.sf{top:calc(62px + var(--st));height:auto;left:0;width:auto;border-radius:22px 22px 0 0;border:0;border-top:4px solid var(--ink);background:#9a5f35;color:#fff;grid-template-rows:auto 1fr auto;padding-left:max(12px,env(safe-area-inset-left,0px))}#car .sf header small{font-size:14px;font-weight:700;display:block}#car .sf header button{color:var(--ink)}
#car .sfl{overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain;padding-bottom:6px}#car .sfl h4{display:inline-block;margin:8px 0 6px;padding:2px 12px;background:#ffe28a;color:var(--ink);border:3px solid var(--ink);border-radius:9px;font-size:15px;font-weight:900}
#car .sfr{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));grid-auto-rows:112px;background:repeating-linear-gradient(#6d3f20 0 68px,var(--ink) 68px 70px,#c98a4e 70px 77px,var(--ink) 77px 79px,#6d3f20 79px 112px);border:4px solid var(--ink);border-radius:10px;overflow:hidden}#car .sfr button{position:relative;background:none;color:#fff;padding:9px 2px 5px;font-weight:900;font-size:13px;line-height:1.2;display:grid;justify-items:center;align-content:start;gap:12px;border-radius:0}#car .sfr svg{width:60px;height:60px;position:relative}#car .sfr .no svg{filter:brightness(0);opacity:.3}#car .sfr .no{color:#e9c9a6}#car .sfr button[aria-pressed=true]{background:#ffd23e33}#car .sfr i{position:absolute;right:4px;top:4px;background:var(--red);color:#fff;border:2px solid var(--ink);border-radius:9px;padding:0 6px;font-style:normal;font-size:13px}
#car .sfd{min-height:58px;background:var(--paper);color:var(--ink);border:3px solid var(--ink);border-radius:14px;padding:6px 12px;font-weight:700;font-size:15px;line-height:1.35}#car .sfd b{font-weight:900;font-size:17px;display:block}`;document.head.append(css);
let sel='';
function html(){const all=ROWS.flatMap(r=>r[1]),n=all.filter(x=>got(x[0]).length).length,x=all.find(a=>a[0]===sel),g=x?got(sel):[];
 return`<div class="hzp sf" role="group" aria-label="收藏櫃"><header><h3>收藏櫃<small>${n?`收集到 ${n} 種，共 ${all.length} 種`:'還是空的，去拿第一座回來吧'}</small></h3><button data-hzt="">好了</button></header><div class="sfl hzl2">${ROWS.map(([t,L])=>`<h4>${t}</h4><div class="sfr">${L.map(([k,a])=>{const c=got(k).length;return`<button data-sf="${k}" class="${c?'':'no'}" aria-pressed="${k===sel}" aria-label="${k}，${c?'拿過 '+c+' 次':'還沒拿到'}">${svg(a)}${k}${c>1?`<i>${c}</i>`:''}</button>`}).join('')}</div>`).join('')}</div><div class="sfd">${x?`<b>${sel}</b>${g.length?[...new Set(g)].join('、'):'還沒拿到。'+x[2]+'就有。'}`:'點一個看看是什麼時候拿到的。'}</div></div>`}
return{html,pick(k){sel=sel===k?'':k},reset(){sel=''}}};
