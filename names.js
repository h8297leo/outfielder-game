/* 每個球員的姓。名單在各檔案裡只寫綽號（眼鏡仔），載入時用 full() 加上姓（陳眼鏡仔），畫面和存檔都用加過姓的名字。
   姓是照綽號算的，同一個人在哪個模式都一樣。能力、左右手照綽號算，要先用 base() 拿掉姓，才不會改姓就換能力。
   這個檔案要在 dugout.js、duel.js、season.js、career.js 之前載入。 */
window.NAMES=(()=>{
const SUR=[...'陳林黃張李王吳劉蔡楊許鄭謝洪郭邱曾廖賴徐周葉蘇莊呂江何羅高蕭潘簡朱鍾游彭詹胡施沈余盧趙梁顏柯翁魏孫戴范方宋鄧杜傅侯曹薛丁卓阮董唐藍石古紀姚連馮歐程湯田康鄒白涂尤巫韓龔嚴袁鐘黎金阮陸倪夏童邵柳錢溫'];
// 自動配到不順的，在這裡指定
const PICK={};
const F=new Map(),B=new Map(),num=n=>{let h=2166136261;for(const c of '姓'+n)h=Math.imul(h^c.codePointAt(0),16777619);h^=h>>>13;h=Math.imul(h,1540483477);return(h^h>>>15)>>>0};
// 前面的姓比較常見，抽到的機會比較大
const full=n=>{if(B.has(n))return n;let f=F.get(n);if(!f){let h=num(n),i=Math.floor(((h%1e4)/1e4)**1.5*SUR.length);while(n.includes(SUR[i]))i=(i+1)%SUR.length;f=(PICK[n]||SUR[i])+n;F.set(n,f);B.set(f,n)}return f},base=n=>B.get(n)??n;
/* 舊存檔：把物件裡的名字換掉，鍵和值都換。to(名字) 回傳新名字或 undefined，skip 是不要動的欄位（隊名和名字同字的地方） */
const swap=(o,to,skip=[],up='')=>{if(typeof o==='string'){const i=o.indexOf(' '),a=i>0?o.slice(0,i):o,b=to(a);return b?b+o.slice(a.length):o}if(!o||typeof o!=='object')return o;if(Array.isArray(o))return o.map(x=>swap(x,to,skip,up));
  const r={};for(const k in o)r[skip.includes(k)||skip.includes(up+'.'+k)?k:to(k)||k]=skip.includes(k)||skip.includes(up+'.'+k)?o[k]:swap(o[k],to,skip,k);return r};
return{full,base,swap,known:n=>F.has(n)?F.get(n):undefined}})();
