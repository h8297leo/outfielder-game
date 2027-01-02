/* 生涯的對象：送禮物、打扮對象、幫對象買動作。由 career.js 建立。
   禮物從「花錢」或「我」那一頁送，打扮在家裡的「打扮」，畫面由 house.js 借去用。
   都存在存檔的 love：gf 這一季送了幾次、gk 送過的東西喜不喜歡、dw 對象有的東西、dr 正在用的、dt 送錯被狗叼走的、sx 男生 m 或女生 f、of 換成另一邊以前的臉和打扮。還是朋友時存在那個朋友身上，交往後帶過來，分手就清掉。
   全部不影響球技。文字裡的 {n} 是對方，不分性別，不要寫他或她。金額單位是萬元。
   男生和女生的打扮是兩套：男生用這裡的衣服和 wear.js 的裝飾品，女生在 girl.js。買過的東西換了一邊也都留著。
   全部都要買，高中和職棒同一個價錢。高中花的是繼承的存款（inh），沒有繼承就只能看。高中只買得到 CAMPUS 和 girl.js 標 1 的。 */
window.makeSweet=function({K,X}){
const{cl,pick,sfx,cheer,T}=X,{V,WX,INK,FP,HAIRC}=K,Z=()=>K.Z,LV=()=>K.P0.LV,GL=K.GL,L=()=>LV().L(),HS=()=>Z().stage==='hs';
/* ==================== 可以調整的數值 ==================== */
const CFG={max:2, // 一季最多幾次會加好感
 love:8,ok:3,     // 送對、送普通的加多少好感，送錯不加
 fr:.7,           // 還是朋友時打幾折
 scare:15};       // 朋友階段送太貴，扣多少好感
/* 禮物。t：0 小東西（高中、朋友都能送）、1 交往後送、2 結婚後送。高中只有 0 */
const GIFT=[
 ['fry','雞排',1,0,'大塊的，不切'],['tea','手搖飲',1,0,'甜度冰塊你自己猜'],['card','手寫卡片',1,0,'字很醜，很有誠意'],['luck','自己縫的護身符',1,0,'縫線跟棒球一樣，是紅色的'],['note','手抄筆記',1,0,'重點全部畫起來，所以整本都是黃的'],
 ['flower','一大束花',3,1,'大到看不到路'],['doll','大玩偶',5,1,'結帳時要幫它買一個座位'],['jersey','情侶球衣',8,1,'背號跟你一樣'],['ticket','演唱會門票',12,1,'附一支很亮的螢光棒'],
 ['ring','大鑽戒',300,2,'戴著很難投球'],['stall','一整攤雞排攤',400,2,'直接擺在你家門口'],['car','一台車',600,2,'車頂綁了蝴蝶結']],G1=Object.fromEntries(GIFT.map(x=>[x[0],x]));
// 每一種身分喜歡什麼、不喜歡什麼。沒寫的就是普通
const TASTE={rep:['card ticket ring','tea flower'],chk:['tea flower car','fry doll'],mas:['tea ticket car','note doll'],mgr:['note card jersey stall','tea doll'],chr:['tea ticket doll car','note flower'],riv:['luck fry car','jersey card'],cls:['note card flower ring','luck ticket'],sen:['fry luck ticket ring','card doll'],jun:['card doll jersey stall','note ticket']};
const CLUE={rep:'{n}每天讀很多字，還是最想收到有寫字的東西。工作時喝太多飲料，看到杯子就想跑廁所。',chk:'{n}整天站在油鍋旁邊，身上已經夠多雞排味了，很想聞點別的。',mas:'{n}每天穿著三十公斤的毛，最需要涼的。家裡也已經有一隻很大的玩偶。',mgr:'{n}什麼都要記下來，抽屜裡有十二本筆記本，還嫌不夠。',chr:'{n}喊了一整天，喉嚨很乾，看到會發亮、抱得住的東西會尖叫。',riv:'{n}只相信好運跟吃飽。叫{n}穿別隊的衣服，會翻臉。',cls:'{n}喜歡安靜、可以放在書桌上的東西，人太多會頭暈。',sen:'{n}打完球只想吃肉，看到錯字會忍不住拿紅筆改。',jun:'{n}什麼都想拿來收藏，最好上面有你的字，或有你的背號。只有念書的東西不想收。'};
const YAY={fry:'{n}三口吃完，連紙袋上的胡椒粉都沒有放過。',tea:'甜度冰塊全部猜對，{n}看你的眼神好像你會通靈。',card:'{n}看了七遍，還糾正你一個錯字，然後收進皮夾裡。',luck:'{n}馬上掛起來，說今天走路都變順了。',note:'{n}抱著筆記本不放，說這是今年看過最感人的一本。',flower:'{n}抱著花走回家，路上有三個人問多少錢一把。',doll:'{n}抱住玩偶不放，你在旁邊站了十分鐘，沒有人理你。',jersey:'{n}當場套上去，還站到鏡子前面學你被三振的樣子。',ticket:'你們唱到沒有聲音。{n}把螢光棒帶回家，晚上上廁所不用開燈。',ring:'{n}戴上去，整條街的燈都反射了。隔壁的阿伯說他看到 UFO。',stall:'{n}看到攤子愣了五秒，然後問你炸油買了沒有。',car:'{n}繞著車走了三圈，先試喇叭，再試座椅，最後才試你開不開心。'};
const MEH={fry:'{n}說好吃，然後問有沒有飲料。',tea:'冰塊猜錯了，{n}還是喝完了。',card:'{n}說謝謝，看了很久還是看不出你寫什麼。',luck:'{n}收下了，問你這個是不是襪子。',note:'{n}翻了兩頁，說你的字很有力。',flower:'{n}找不到花瓶，最後插在水桶裡。',doll:'{n}把玩偶放在沙發上，從此你沒有位子坐。',jersey:'{n}說很合身，先收起來，下次你贏球再穿。',ticket:'{n}玩得很開心，只是坐在你前面的人很高。',ring:'{n}說很漂亮，可是洗碗的時候會卡到鍋子。',stall:'{n}說謝謝，然後問你這個要放哪裡。你說已經放好了。',car:'{n}說很好開，可是你家的車庫已經滿了。'};
// 送錯：對方吐槽，東西給狗。大的禮物不會送錯
const BOO={fry:'{n}看著雞排：「我今天炸了三百塊這個。」',tea:'{n}：「我今天已經跑六次廁所了。」',card:'{n}拿出紅筆改完還給你，六十二分。',luck:'{n}：「這個針還在上面。」',note:'{n}：「你送我作業？」',flower:'{n}開始打噴嚏，打了十一個。',doll:'{n}：「這個要放哪裡？放你那邊，你睡地上。」',jersey:'{n}：「我不穿別隊的衣服，包括你的。」',ticket:'{n}：「那天我要睡覺。」演唱會的主角聽了都想哭。'};
const DOGT=['{d}把它叼走了，看起來比誰都開心。','最後是{d}收下了，尾巴搖到停不下來。','{d}覺得很棒，當場埋在院子裡，又挖出來。'];
const SCARE=['{n}往後退了三步：「我們才認識多久？」東西退回來了，你們之間多了一條馬路的距離。','{n}：「這個我不能收。」然後突然說家裡的瓦斯沒關。東西退回來了。','{n}看了價錢，再看你，再看出口。東西退回來了。'];
const FULL='{n}收下了，不過說：「你今年送太多了，錢留著繳罰款。」',SORRY='地上的算盤被{n}收起來了，今天不用跪。',SORRYH='{n}把那疊空白的紙收起來，今天不用罰寫。',FIX='上次放鴿子的事，{n}說算了。';

/* ==================== 打扮對象 ==================== */
// 男生的衣服：代號、名字、價錢、上衣、下半身、p 是褲子。hs 只有高中能穿，g 是送了才有
const CLOTH=[['uni','學校制服',20,'#fffdf2','#2b4a7a',{hs:1,p:1}],['gym','學校運動服',20,'#3f8fe8','#2b5fb0',{hs:1,p:1}],['base','棒球隊外套',30,'','#39434f',{p:1}],['jersey','情侶球衣',0,'#ffffff','#fffdf2',{p:1,g:1}],['rain','黃色小雨衣',20,'#ffd23e','#ffb81f'],['hawa','花襯衫',40,'#ff7f6b','#fff3dc',{p:1}],['apr','雞排圍裙',60,'#fff3dc','#7a4b2c',{p:1}],['suit','西裝',150,'#39434f','#39434f',{p:1}],['gown','亮晶晶禮服',300,'#8a5fe0','#8a5fe0'],['dino','恐龍裝',400,'#58c24a','#58c24a',{p:1}]],C1=Object.fromEntries(CLOTH.map(x=>[x[0],x]));
const HCN=['黑色','深棕色','金棕色','紅色','銀灰色','金色','粉紅色','藍色','紫色','深藍色'],DYE=10,CUT=30,MH=12;// 男生染一種顏色、剪一種髮型多少錢，MH 是 FP.hair 前面幾種給男生
// 高中的男生對象買得到的（女生的標在 girl.js）
const CAMPUS=new Set('party duck star cat scarf bow bag band warm cross hips thumb uni gym base'.split(' '));
const SLOT={stand:['平常站著','輕鬆站'],sig:['招牌動作（點一下會做）','開心跳'],hair:['髮型','原本的髮型'],hc:['髮色','原本的髮色'],c:['衣服','平常的衣服'],head:['頭上的裝飾','不戴裝飾'],shades:['眼睛','不戴'],erg:['耳環','不戴'],brc:['手環','不戴'],hbg:['手提包','不拿'],paint:['臉上彩繪','不畫'],neck:['脖子','不戴'],back:['背後','不背'],hold:['手上拿的（你送的禮物）','空手'],ring:['手指上','不戴']};
const TABS=[['act','動作',['stand','sig']],['hr','頭髮',['hair','hc']],['cl','衣服',['c']],['hd','頭上',['head']],['fc','臉上',['shades','erg','paint']],['bd','身上',['neck','back']],['hn','手上',['hbg','brc','hold','ring']]];
// 換好以後對方說的話
const SAID={duck:'{n}：「這隻鴨子守備比你好。」',dino:'{n}：「吼。」',mask:'{n}：「戴這個跟你吵架比較安全。」',jet:'{n}：「下次你放我鴿子，我就飛走。」',gown:'{n}：「穿這樣要去哪裡？」你：「倒垃圾。」',suit:'{n}：「我看起來像你的經紀人。」',apr:'{n}：「一份多少錢？」已經有人在問了。',crown:'{n}：「以後叫我陛下。」',spin:'{n}轉完以後，走路歪了三分鐘。',nap:'{n}：「這個動作我本來就會。」',flip:'{n}：「這個才配得上我。」',cat:'{n}：「喵。」然後裝作沒有發生過。',...GL.SAID},SAY=['{n}：「有比較好看嗎？不准說都一樣。」','{n}在鏡子前面轉了兩圈，說還可以。','{n}：「你的眼光比你選球好。」','{n}：「那我可以幫你選一套嗎？」'];

/* ==================== 送的東西長什麼樣子，原點是手掌 ==================== */
const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z),cyl=(a,b,h,x,y,z,n=16)=>new T.CylinderGeometry(a,b,h,n).translate(x,y,z);
const SHAPE={
 fry:(s,at)=>[[box(.26,.26,.1,0,.1,0),'#fffdf2'],[box(.27,.07,.11,0,.08,0),'#e8402f'],[at(s(.15).scale(1,1,.45),-.02,.28,0),'#d98a2b'],[at(s(.08).scale(1,1,.6),.1,.27,.02),'#e8a33f']],
 tea:(s,at)=>[[cyl(.11,.08,.3,0,.12,0),'#d9a06b'],[cyl(.12,.12,.04,0,.28,0),'#fffdf2'],[cyl(.02,.02,.26,.03,.4,0,8),'#ff5a45'],...[[-.04,.02],[.04,.03],[0,.08]].map(([x,y])=>[at(s(.024),x,y,.085),INK,1])],
 card:(s,at)=>[[box(.36,.27,.03,0,.14,0),'#ffc2d4'],[at(s(.05).scale(1,1,.4),-.035,.17,.03),'#e8402f'],[at(s(.05).scale(1,1,.4),.035,.17,.03),'#e8402f'],[new T.ConeGeometry(.078,.11,14).scale(1,1,.3).rotateZ(Math.PI).translate(0,.1,.03),'#e8402f']],
 luck:(s,at)=>[[box(.2,.27,.06,0,-.16,.05),'#e8402f'],[box(.1,.14,.07,0,-.17,.05),'#fff0b8'],[new T.TorusGeometry(.05,.015,8,16).translate(0,.01,.05),'#ffcf3a'],[at(s(.035),0,-.33,.05),'#ffcf3a']],
 note:()=>[[box(.46,.56,.05,0,0,.07),'#3f8fe8'],[box(.43,.53,.09,0,0,.02),'#fffdf2'],[box(.46,.56,.05,0,0,-.04),'#3f8fe8'],[box(.3,.12,.02,0,.12,.1),'#ffe66b',1],...[0,1,2,3].map(i=>[new T.TorusGeometry(.03,.01,6,12).rotateY(Math.PI/2).translate(-.23,-.2+i*.13,.03),'#8ea1ae'])],
 flower:(s,at)=>[[cyl(.24,.05,.42,0,.1,0),'#ffc2d4'],...[[0,.42,.02,'#ff5a6e'],[-.15,.36,.06,'#ffd23e'],[.15,.36,.06,'#ffffff'],[-.08,.36,-.12,'#c78bff'],[.09,.35,-.11,'#ff9d2e'],[0,.34,.17,'#ff7fb0']].map(([x,y,z,c])=>[at(s(.1),x,y,z),c]),[at(s(.06).scale(1.9,.8,.6),0,-.02,.09),'#e8402f']],
 doll:(s,at)=>{const b='#c98a4f',w='#ffe6c4';return[[at(s(.3).scale(1,1.05,.8),0,-.12,.06),b],[at(s(.19).scale(1,1.1,.4),0,-.12,.28),w],[at(s(.24),0,.27,.08),b],[at(s(.09),-.19,.46,.06),b],[at(s(.09),.19,.46,.06),b],[at(s(.1).scale(1.1,.8,.7),0,.21,.29),w],[at(s(.035),0,.25,.36),INK,1],...[-1,1].flatMap(k=>[[at(s(.03),k*.09,.33,.29),INK,1],[at(s(.12),k*.2,-.38,.16),b],[at(s(.1).scale(.8,1.4,.8),k*.3,-.03,.14),b]])]},
 jersey:()=>[[box(.34,.3,.08,0,.1,0),'#ffffff'],[box(.14,.14,.08,-.22,.18,0),'#3f8fe8'],[box(.14,.14,.08,.22,.18,0),'#3f8fe8']],
 ticket:(s,at)=>[[cyl(.045,.045,.24,0,0,0,10),'#39434f'],[cyl(.055,.055,.56,0,.4,0,12),'#8dffb0'],[at(s(.055),0,.68,0),'#8dffb0']]};
const art=(k,sph,at)=>SHAPE[k](sph,at);
const HUG=['note','doll'],HELD=Object.keys(SHAPE).filter(k=>k!=='jersey');
for(const k of HELD)WX.HOLD['g_'+k]={m:HUG.includes(k)?'hug':'hand',...(HUG.includes(k)?{}:k==='luck'?{R:[[20,206],[24,214]]}:{R:[[24,206],[24,178]],fr:1}),r:HUG.includes(k)?[0,0,0]:[-.1,0,-.08],P:(sph,at)=>art(k,sph,at)};
// 衣服上多出來的花樣和戒指，B 是上半身（腰是 0），w 是身材
const extra=(c,ring)=>(q,bake,sph,at)=>{const w=q.o.w||1,f=.222*w,P=[],j=C1[c];
 if(c==='uni')P.push([new T.ConeGeometry(.06,.26,4).rotateZ(Math.PI).translate(0,.28,f),'#e8402f'],[at(sph(.045),0,.42,f),'#e8402f']);
 if(c==='gym')P.push([box(.34*w,.05,.03,0,.2,f),'#fffdf2',1]);
 if(c==='base')P.push([box(.045,.5,.03,0,.18,f),'#fffdf2',1],...[.05,.18,.31].map(y=>[at(sph(.026),.0,y,f+.02),INK,1]));
 if(c==='rain')P.push(...[.05,.2,.35].map(y=>[at(sph(.04),0,y,f),'#fffdf2']),[new T.TorusGeometry(.24,.07,8,20).rotateX(Math.PI/2).translate(0,.5,-.03),'#ffb81f']);
 if(c==='hawa')P.push(...[[-.13,.36,'#ffd23e'],[.12,.28,'#ffffff'],[-.07,.13,'#ffffff'],[.14,.07,'#ffd23e'],[-.18,-.02,'#4cb85c']].map(([x,y,k])=>[at(sph(.055).scale(1,1,.5),x*w,y,f-.01),k]));
 if(c==='apr')P.push([box(.4*w,.52,.04,0,.1,f+.01),'#ff9d2e'],[at(sph(.1).scale(1.1,.9,.3),0,.18,f+.04),'#d98a2b'],[box(.3*w,.05,.03,0,-.06,f+.04),'#fffdf2',1]);
 if(c==='suit')P.push([new T.ConeGeometry(.15,.34,3).rotateZ(Math.PI).scale(1,1,.25).translate(0,.34,f-.02),'#ffffff'],[new T.ConeGeometry(.045,.3,4).rotateZ(Math.PI).scale(1,1,.5).translate(0,.3,f+.04),'#e8402f']);
 if(c==='gown')P.push(...[[-.14,.34],[.1,.38],[.16,.16],[-.06,.16],[-.17,.02],[.05,-.02],[-.2,-.22],[.02,-.26],[.2,-.2]].map(([x,y],i)=>[at(sph(.028),x*w,y,f+(y<0?.08:0)),i%2?'#ffe66b':'#ffffff',1]));
 if(c==='dino')P.push([at(sph(.23).scale(1,1.3,.3),0,.18,f-.03),'#fff0b8'],...[.45,.2,-.05].map(y=>[new T.ConeGeometry(.1,.22,4).rotateX(-Math.PI/2).translate(0,y,-f-.07),'#ffb81f']),[new T.ConeGeometry(.15,.6,10).rotateX(-1.9).translate(0,-.12,-f-.22),'#58c24a']);
 if(P.length)q.B.add(bake(P,.02));
 if(c==='dino')q.H.add(bake([.36,.2].map((y,i)=>[new T.ConeGeometry(.1,.24,4).rotateX(i?-1.3:-.5).translate(0,y+.06,i?-.4:-.16),'#ffb81f']),.02));
 // 鑽石大到看得見
 if(ring)q.AL.add(bake([[new T.TorusGeometry(.1,.025,8,18).rotateX(Math.PI/2).translate(0,.31,0),'#ffcf3a'],[new T.OctahedronGeometry(.13).translate(0,.34,.16),'#9ff0ff']],.018))};

/* ==================== 對象現在的樣子 ==================== */
const mine=()=>{const l=Z()?.love;return l?.st&&l.f&&l.e?.k!=='away'?l:null},bag=c=>{c.dw||={};c.dr||={};c.gk||={};/* 以前有些不用錢，正在用的都算買過了 */if(!c.pd){c.pd=1;for(const s in c.dr)if(c.dr[s]!==''&&!/^(hold|ring)$/.test(s))c.dw[key(s,c.dr[s])]=1}return c};
const sx=c=>c.sx||(/學長|學弟/.test(c.j||'')?'m':'f'),TWIN={學姐:'學長',學長:'學姐',學妹:'學弟',學弟:'學妹'};
// 換成男生或女生：臉和正在用的打扮各存一份，換回來時還在。買過的（dw）兩邊共用
function setSx(c,s){const a=sx(c);if(s!==a){bag(c);const d=c.dr;(c.of||={})[a]={f:c.f,dr:d};const o=c.of[s];c.f=o?.f||{...LV().look(c.w,'',s),skin:c.f.skin,ec:c.f.ec,hc:c.f.hc};c.dr=o?.dr||{hold:d.hold||'',ring:d.ring||'',...(d.c==='jersey'?{c:'jersey'}:{})};if(TWIN[c.j])c.j=TWIN[c.j]}c.sx=s}
const SXN={f:'女生',m:'男生'},sexH=c=>`<div class="tb gsx" style="--n:2">${['f','m'].map(k=>`<button data-swx="${k}" aria-pressed="${(c===L().c||c.sx?sx(c):'')===k}">對方是${SXN[k]}</button>`).join('')}</div>`;
// 高中花的是繼承的存款，進職棒時剩下的會併進存款
const cash=()=>(Z().T?Z().money:Z().inh)||0,pay=p=>{const z=Z();if(z.T)z.money-=p;else{z.inh0||=z.inh;z.inh-=p}},short=p=>`存款不夠，還差 ${p-cash()} 萬`;
let cat='act',pv=null,said='',at0=0;
const css=document.createElement('style');css.textContent='#car .gfg{position:sticky;bottom:calc(10px + var(--sb,0px));z-index:2}#car .gfg:disabled{opacity:1;background:#c3cdd6;color:var(--ink);text-shadow:none}#car .gsx button{min-height:48px;font-size:16px}#car .hzl .gsx{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:8px}';document.head.append(css);
// 沒辦法用的（例如畢業後的制服）就當沒選。還沒買的先試看
const val=(l,s)=>{let v=pv&&pv.s===s?pv.id:bag(l).dr[s];if(s==='c'&&v&&((C1[v]||GL.C1[v])?.[5]?.hs&&!HS()))v='';return v??''};
const faceOf=l=>{const h=val(l,'hair'),c=val(l,'hc');return{...l.f,...(h!==''?{hair:+h}:{}),...(c!==''?{hc:c}:{})}};
/* 給 house.js 畫人物。CL0 是身分原本的 [上衣, 下半身]。g 是女生那套的衣服，身體和腿的顏色照 girl.js */
function look(l,CL0){const v=s=>val(l,s),F=faceOf(l),c=v('c'),k=K.kit(),girl=sx(l)==='f',x=c&&C1[c],gx=c?GL.C1[c]:girl?GL.plain(...CL0):null,fx={bare:1,hr:F.hair,hat:v('head')||undefined,bk:v('back')||undefined,erg:v('erg')||undefined,brc:v('brc')||undefined,hbg:v('hbg')||undefined};for(const s of['neck','shades','paint'])if(v(s))fx[s]=v(s);
 const D=gx&&GL.dress(gx,k.cap),flip=/^(flip|gleap)$/.test(v('sig')),j=D?D.j:x?x[3]||k.cap:CL0[0],b=x?x[4]:CL0[1],sk=!D&&x&&!x[5]?.p&&!flip;// 後空翻要穿褲子
 const base=K.P0.gear(fx),ex=x||v('ring')?extra(c,v('ring')):null,gg=GL.gear(gx,fx,k.cap);
 return{F,fx,j,b,g:!!D,pn:D&&(D.leg||(flip?'#39434f':'')),sock:D?.sock,shoe:D?.shoe,skirt:sk,no:c==='jersey'?Z().me.no:undefined,jc:k.jc,hold:v('hold')?'g_'+v('hold'):'',gear:(...a)=>{base?.(...a);ex?.(...a);gg(...a)},key:JSON.stringify([F,fx,c,girl,flip,v('ring'),v('hold'),sk,k.cap,Z().me.no]),stand:v('stand'),sig:v('sig')||'hop'}}
// 大頭照也要換（love.js 的 draw()）。回傳 [臉, 裝飾, 衣服顏色]
const head=l=>{if(l!==Z().love||!l.st)return[l.f,{},''];const c=val(l,'c'),fx={};for(const s of['neck','shades','paint','erg'])if(val(l,s))fx[s]=val(l,s);return[faceOf(l),fx,c?(C1[c]?C1[c][3]:GL.C1[c][4])||K.kit().cap:'']};

/* ==================== 打扮的清單 ==================== */
const key=(s,id)=>/^(hair|hc|c)$/.test(s)?s+':'+id:id;
// 每一格：代號、名字、價錢、色塊、是不是送了才有、能不能在高中買、只有高中能穿
function items(s){const hs=HS(),l=bag(mine()),W=K.P0.wears(),g=sx(l)==='f',H1=x=>CAMPUS.has(x[0]);
 if(s==='hold')return HELD.filter(k=>l.dw[k]).map(k=>[k,G1[k][1],0]);if(s==='ring')return l.dw.ring?[['ring','大鑽戒',0]]:[];
 const M=s==='hair'?FP.hair[1].slice(0,MH).map((n,i)=>[i,n,CUT,0,0,1]):s==='hc'?HCN.map((n,i)=>[i,n,DYE,HAIRC[i],0,i<2]):s==='c'?CLOTH.map(x=>[x[0],x[1],x[2],x[3]||K.kit().cap,x[5]?.g,H1(x),x[5]?.hs]):Object.values(W).filter(x=>x[4]===s&&x[0]!=='hop').map(x=>[x[0],x[1],x[2],0,0,H1(x)]),
  F=s==='hair'?GL.HAIR.map(x=>[x[0],x[1],x[2],0,0,x[3]]):s==='hc'?GL.DYES.map(x=>[x[0],x[1],x[2],HAIRC[x[0]],0,x[3]]):s==='c'?[...GL.CLOTH.map(x=>[x[0],x[1],x[2],x[4]||K.kit().cap,0,x[3],x[5].hs]),M.find(x=>x[0]==='jersey')]:GL.LIST.filter(x=>x[4]===s).map(x=>[x[0],x[1],x[2],0,0,x[3]]);
 const A=g?F:M,B=(g?M:F),own=x=>!!l.dw[key(s,x[0])],ids=new Set(A.map(x=>x[0]));
 // 以前買過、不在這一套裡的排在最後面
 return A.concat(B.filter(x=>own(x)&&!ids.has(x[0]))).filter(x=>!(s==='hair'&&x[0]===l.f.hair||s==='hc'&&x[0]===l.f.hc)&&(x[6]?hs:!hs||x[5]||own(x))).sort((a,b)=>own(b)-own(a)||a[2]-b[2])}
const has1=(l,s,x)=>s==='hold'||s==='ring'||!!l.dw[x[4]?x[0]:key(s,x[0])];
function list(){const l=bag(mine());if(!l.sx)return`<h4>對方是男生還是女生？</h4>${sexH(l)}<p style="grid-column:1/-1">男生和女生的打扮不一樣，選了以後才看得到。已經買過的都會留著。</p>`;return TABS.find(x=>x[0]===cat)[2].map(s=>{const[n,f]=SLOT[s],u=String(s==='c'?val({...l},'c'):l.dr[s]??''),I=items(s);if(/^(ring|erg|brc|hbg)$/.test(s)&&!I.length)return'';
  return`<h4>${n}</h4>`+(f?[['',f,0]]:[]).concat(I).map(x=>{const on=!(pv&&pv.s===s)&&String(x[0])===u,own=x[0]===''||has1(l,s,x),p=pv&&pv.s===s&&String(pv.id)===String(x[0]);return`<button data-swi="${s}:${x[0]}" aria-pressed="${on}" class="${p?'pv':''}">${x[3]?`<u style="background:${x[3]}"></u>`:''}${x[1]}<small>${on?'使用中':own?x[0]===''?'不用錢':'已經有了':x[4]?'送禮物才有':x[2]+' 萬'+(x[6]?'，高中限定':'')}</small></button>`}).join('')+(s==='hold'&&!I.length?'<p style="grid-column:1/-1">送過的小禮物會放在這裡，可以選一個拿著。</p>':'')}).join('')+(cat==='hr'?`<h4>長相</h4><button data-swx="${sx(l)==='f'?'m':'f'}">改成${sx(l)==='f'?'男生':'女生'}<small>兩邊的打扮都會留著</small></button>`:'')}
const pvx=()=>items(pv.s).find(x=>String(x[0])===String(pv.id));
function bar(){const l=mine();if(!l.sx)return'<p>選錯了也沒關係，之後可以在「頭髮」那一頁改。</p>';if(!pv)return`<p>${said||(HS()&&!cash()?'高中生沒有存款，先點來看看樣子。等進職棒領到錢，或是家裡有留存款，就買得起。':`點一下先看樣子，喜歡再買給${l.n}。`)}</p>`;const x=pvx();if(x[4])return HS()?'<button class="big" disabled>進職棒以後才能送</button>':`<button class="big" data-gfo>去送「${x[1]}」</button>`;return`<button class="big" data-swb ${cash()<x[2]?'disabled':''}>${cash()<x[2]?short(x[2]):`買「${x[1]}」給${l.n}　${x[2]} 萬`}</button>`}
const talk=id=>{said=fill(SAID[id]||pick(SAY),mine())},fill=(s,c)=>s.replaceAll('{n}',c.n).replaceAll('{d}',Z().hm?.yd?.dog?Z().hm.dn||'你家的狗':'隔壁的狗');
function choose(s,id){const l=bag(mine()),x=id===''&&SLOT[s][1]?['','',0]:items(s).find(x=>String(x[0])===id);if(!x)return;if(id!==''&&!has1(l,s,x))pv=pv&&pv.s===s&&pv.id===x[0]?null:{s,id:x[0]};else{pv=null;l.dr[s]=l.dr[s]===x[0]&&SLOT[s][1]?'':x[0];if(l.dr[s]!=='')talk(x[0])}at0=X.time();K.save()}
function buy(){const l=bag(mine()),x=pv&&pvx();if(!x||x[4]||cash()<x[2])return;pay(x[2]);l.dw[key(pv.s,x[0])]=1;l.dr[pv.s]=x[0];talk(x[0]);at0=X.time();pv=null;sfx('throw');cheer(1);K.save()}

/* ==================== 送禮物 ==================== */
let who='',sel='',res=null,sure=0;
const gf=()=>{const l=L(),y=HS()?'h'+Z().y:Z().py,g=l.gf||={};if(g.y!==y)Object.assign(g,{y,n:0,s:[]});return g},left=()=>Math.max(0,CFG.max-gf().n);
const ppl=()=>{const l=Z()?.love;return!l?[]:l.st?mine()?[l]:[]:l.off?[]:l.crs||[]};
const price=x=>x[2],sent=(c,x)=>x[3]===2?!!c.gk?.[x[0]]:gf().s.includes(c.n+x[0]),can=()=>!!Z()?.me&&/^(hs|pro)$/.test(Z().stage)&&!Z().G&&ppl().length>0;
const like=(c,id)=>{const[a,b]=TASTE[c.w].map(s=>s.split(' '));return a.includes(id)?1:b.includes(id)?-1:0};
function send(){const z=Z(),l=L(),c=ppl().find(c=>c.n===who),x=G1[sel];if(!c||!x||!can()||sent(c,x))return;const p=price(x),fr=!l.st,T=[];if(cash()<p||x[3]&&HS()||x[3]===2&&l.st!==3)return;bag(c);sfx('throw');
 if(fr&&x[3]){gf().s.push(c.n+sel);c.hp-=CFG.scare;res={n:c.n,m:'sorry',t:fill(pick(SCARE),c)};if(c.hp<=0){LV().gone(c);res.t+=fill('後來{n}就沒有再回訊息了。',c);res.gone=1}return done()}
 if(p)pay(p);const g=gf(),q=x[3]===2?Math.max(0,like(c,sel)):like(c,sel),cnt=g.n<CFG.max;g.s.push(c.n+sel);g.n++;c.gk[sel]=q;
 if(cnt)c.hp=cl(c.hp+Math.round((q>0?CFG.love:q?0:CFG.ok)*(fr?CFG.fr:1)),0,100);
 if(q<0){l.dt={id:sel,y:g.y};T.push(BOO[sel],pick(DOGT))}
 else{T.push((q?YAY:MEH)[sel]);c.dw[sel]=1;if(q||x[3]===2){if(sel==='jersey')c.dr.c='jersey';else if(sel==='ring')c.dr.ring='ring';else if(HELD.includes(sel))c.dr.hold=sel}
  // 賠罪：剛被趕出場的這次不用跪，或放鴿子少算一次
  if(!fr&&cnt){if(l.e?.k==='kneel'){l.e=null;T.push(HS()?SORRYH:SORRY)}else if(q>0&&l.no>0){l.no--;T.push(FIX)}}if(q>0)cheer(1)}
 if(!cnt&&q>=0)T.push(FULL);
 res={n:c.n,m:q>0?'happy':q?'angry':'normal',t:T.map(s=>fill(s,c)).join(''),home:!fr&&(q>0||x[3]===2||q<0&&z.hm?.yd?.dog)};done()}
function done(){sel='';K.save();K.nicks();K.go('gift')}
V.gift=()=>{const l=L(),hs=HS(),P=ppl(),z=Z();
 if(res){const r=res;return`<h2>送禮物</h2><div class="box"><div class="lvp big2">${r.gone?'':LV().pic(r.m,0,l.st?'':r.n)}<p class="q">${r.t}</p></div></div>${r.home&&!l.e?'<button class="big alt" data-gfh>回家看看</button>':''}<button class="big" data-gfx>繼續</button>`}
 if(!can())return V[K.view=LV().home()]();if(!P.some(c=>c.n===who))who=P[0].n;const c=bag(P.find(c=>c.n===who)),n=left(),T=hs?[0]:l.st===3?[0,1,2]:[0,1],x=G1[sel];
 const row=x=>{const s=sent(c,x),k=c.gk[x[0]];return`<button data-gfs="${x[0]}" aria-pressed="${sel===x[0]}" ${s?'disabled':''}>${x[1]}<small>${x[2]} 萬</small><small>${s?x[3]===2?'已經送過了':'今年送過了':k>0?'上次收到很開心':k<0?'上次不太喜歡':k===0?'上次覺得還可以':x[4]}</small></button>`};
 return`<h2>送禮物給${c.n}</h2><span class="mo" style="color:var(--ink);justify-self:center">存款 ${cash()} 萬</span><div class="box">${P.length>1?K.seg('gfp',P.map(c=>[c.n,c.n]),who):''}<div class="lvp">${LV().pic('normal',0,l.st?'':c.n)}<div class="nw"><span>${fill(CLUE[c.w],c)}</span></div></div>
 <p>${hs&&!cash()?'高中生沒有存款，先看看就好。等進職棒領到錢，或是家裡有留存款，就買得起。':n?`今年還有 ${n} 次會讓感情變好，感情不能一直用買的。`:'今年送夠多了，再送感情也不會變好。'}${l.st&&l.no?'送對禮物，可以抵掉一次放鴿子。':''}</p>
 ${T.map(t=>`<h3>${['小東西',l.st?'約會的禮物':'交往以後才適合送的','大禮物'][t]}</h3>${t===1&&!l.st?'<p>你們還只是朋友，送太貴會把人嚇跑。</p>':''}<div class="op o2">${GIFT.filter(x=>x[3]===t).map(row).join('')}</div>`).join('')}${!hs&&l.st&&l.st<3?'<p>結婚以後，可以送更大的。</p>':''}</div>
 <button class="big gfg" data-gfg ${!x||cash()<price(x)?'disabled':''}>${!x?'選一個禮物':cash()<price(x)?short(price(x)):`送出「${x[1]}」　${x[2]} 萬`}</button><button class="link" data-gfx>${l.e?.k==='kneel'?'算了，還是回家面對':'先不送'}</button>`};
// 「花錢」和「我」那一頁的按鈕
const shopH=()=>{const P=ppl(),l=Z()?.love;return`<h3>送對象禮物</h3>`+(can()?`<button class="big alt" data-gfo>挑禮物送${l.st?l.n:'朋友'}</button>${l.st?`<button class="big alt" data-gfd>回家打扮${l.n}</button>`:''}`:`<p>${P.length?'比賽打到一半，先打完再說。':'還沒有人可以送。認識新朋友以後再來。'}</p>`)},btn=n=>can()?`<button class="lvs" data-gfo="${n||''}">送禮物</button>`:'';
function click(d,has){
 if(has('swx')){const l=L(),c=l.e?.k==='meet'&&!l.e.r&&K.view==='love'?l.c:mine();if(c){setSx(c,d.swx);if(c===l.c&&l.e?.x)l.e.x.j=c.j;pv=null;said='';K.save();K.render()}}
 else if(has('swm')){cat=d.swm;pv=null;said='';K.render(1)}else if(has('swi')){const i=d.swi.indexOf(':');choose(d.swi.slice(0,i),d.swi.slice(i+1));K.house().re()}else if(has('swb')){buy();K.house().re()}
 else if(has('gfo')){if(d.gfo)who=d.gfo;sel='';res=null;pv=null;K.go(can()?'gift':LV().home())}else if(has('gfp')){who=d.gfp;sel='';K.render(1)}else if(has('gfs')){sel=sel===d.gfs?'':d.gfs;K.render()}else if(has('gfg'))send()
 else if(has('gfx')){res=null;sel='';K.go(LV().home())}else if(has('gfh')){res=null;K.house().meet()}else if(has('gfd'))K.house().meet(1);else return;return 1}
return{cash,pay,sx,setSx,sexH,CFG,GIFT,CLOTH,TABS,art,mine,look,head,list,bar,can,left,shopH,btn,click,bag,send,
 get cat(){return cat},get t0(){return at0},get pv(){return pv},reset(){pv=null;said=''},
 // 院子裡看得到的：車、雞排攤，還有今年送錯被狗叼走的
 yard(){const l=Z()?.love,y=HS()?'h'+Z().y:Z().py;return{car:l?.st&&l.dw?.car?1:0,stall:l?.st&&l.dw?.stall?1:0,dog:l?.dt?.y===y?l.dt.id:''}}}};
