/* 加到主畫面的教學：首頁最下面的連結和說明頁。index.html 建好場景後呼叫 makeHome(共用工具)。
   iPhone 開著「打開為網頁 App」加進主畫面時，圖示和 Safari 的進度是分開的，所以已經有進度的人要關掉。 */
window.makeHome=function(X){
const{$,store}=X,ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,and=/Android/.test(ua),app=/Line\/|FBAN|FBAV|Instagram|Threads/i.test(ua);
if(navigator.standalone||matchMedia('(display-mode:standalone)').matches)return null;// 已經是從圖示打開的
const seen=()=>store.get('home',0),had=()=>['season','career','rank'].some(k=>{try{return!!localStorage.getItem('grass3d_'+k)}catch(e){return false}});
function steps(){
  if(app&&(ios||and))return[[`先用 ${ios?'Safari':'Chrome'} 打開`,'現在是在別的 App 裡面看網頁。按右上角或右下角的選單，選「用瀏覽器開啟」，再回來看這一頁。']];
  if(ios)return[['按分享','方形加一個往上箭頭的按鈕。沒看到的話，先按網址旁邊的「⋯」。'],['選「加入主畫面」','往下滑才看得到。'],
    had()?['關掉「打開為網頁 App」','你已經有進度了，關掉才會接著玩。沒有看到這個開關就不用管。']:['「打開為網頁 App」開著','沒有看到這個開關就不用管。'],['按「加入」','桌面上就會有遊戲的圖示。']];
  if(and)return[['按右上角的「⋮」','用 Chrome 打開這個網頁才有。'],['選「加到主畫面」','有些手機寫「新增至主畫面」。'],['按「新增」','進度和現在一樣，直接接著玩。']];
  return[['把網頁視窗縮小一點','要看得到後面的桌面。'],['拖曳網址左邊的小圖示','按住它，拖到桌面上放開。'],['點兩下桌面的捷徑','進度和現在一樣，直接接著玩。']]}
const note=()=>app||!ios?'':had()?'進度存在 Safari 裡。超過一個星期沒來玩，Safari 可能會把進度清掉，記得常常回來。':'之後都從主畫面的圖示玩。圖示和 Safari 的進度是分開的，不會互通。';

const css=document.createElement('style');css.textContent=`
#homeA{background:#2f8fd0;color:#fff;justify-content:safe center;gap:14px;z-index:6}#homeA>*{flex:none}#homeA .box{color:var(--ink);width:min(480px,100%);padding:6px 14px}#homeA ol{list-style:none;margin:0;padding:0;counter-reset:s}#homeA li{counter-increment:s;display:grid;grid-template-columns:40px 1fr;gap:12px;align-items:center;padding:12px 0;border-top:2px solid #dfeaf0}#homeA li:first-child{border:0}#homeA li::before{content:counter(s);width:40px;height:40px;border-radius:50%;background:var(--sun);border:3px solid var(--ink);display:grid;place-items:center;font-weight:900;font-size:19px}#homeA b{display:block;font-weight:900;font-size:18px;line-height:1.3}#homeA li span span{font-size:15px}#homeA p{width:min(480px,100%);font-weight:700;font-size:15px}#homeA .big{width:min(480px,100%)}
#homeR{display:flex;gap:10px;width:min(440px,100%);flex:none}#start #homeR .big{width:auto;flex:1 1 0;padding:0 6px}@media(max-width:359px){#start #homeR .big{font-size:18px}}`;document.head.append(css);
const el=document.createElement('div');el.id='homeA';el.className='screen';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','homeH');document.body.append(el);
const b=document.createElement('button'),row=document.createElement('div'),R=$('goR'),dev=ios||and?'加到主畫面':'放到桌面';b.id='goA';b.textContent=dev;b.className='big'+(seen()?' alt':'');row.id='homeR';R.before(row);row.append(R,b);
function close(){el.hidden=true;b.focus({preventScroll:true})}
b.onclick=()=>{store.set('home',1);b.className='big alt';el.innerHTML=`<h2 id="homeH">把遊戲${dev}</h2><p style="text-align:center">下次點圖示就能玩，不用再找網址。</p><div class="box"><ol>${steps().map(([t,d])=>`<li><span><b>${t}</b><span>${d}</span></span></li>`).join('')}</ol></div>${note()?`<p>${note()}</p>`:''}<button class="big alt">知道了</button>`;el.querySelector('.big').onclick=close;el.hidden=false;el.scrollTop=0;el.querySelector('.big').focus({preventScroll:true})};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!el.hidden){e.stopPropagation();close()}},true);
return{close}};
