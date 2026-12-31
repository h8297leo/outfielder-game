/* 球迷票選的票數，賽季和生涯共用。作者定的：成績、性格、球隊戰績都會影響票數。
   VOTES.kind(名字)      這個人的性格，照名字決定，每一季都一樣
   VOTES.count({perf,kind,win,luck,fight,pull})  票數
     perf 成績，0 到 1，1 是同一組裡最好的。大亂鬥傳打架的成績
     kind 性格的名字，見 KIND；也可以直接傳倍數
     win  球隊勝率 0 到 1、luck 運氣 0 到 1、fight 是 1 代表選誰出來打架、pull 是 1 代表有人幫他拉票
     bonus 其他加分，.1 是多一成（生涯的人緣、綽號） */
window.VOTES=(()=>{
const CFG={base:2600,perf:10400,win:[.75,.5],luck:[.9,.2],pull:1.1}; // 基本票、成績最多加幾票、勝率（底、加多少）、運氣（底、加多少）、拉票的倍數
// 性格：[一般票選的倍數, 選誰打架的倍數]
const KIND={熱血:[1.12,1.15],搞笑:[1.18,1],愛現:[1.15,1.08],冷靜:[1,.9],害羞:[.88,.78],火爆:[.94,1.3]},NAMES9=Object.keys(KIND);
const kind=n=>{let h=2166136261;for(const c of'性格'+(window.NAMES?.base(n)||n))h=Math.imul(h^c.codePointAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return NAMES9[((h^h>>>13)>>>0)%NAMES9.length]};
const c1=v=>Math.max(0,Math.min(1,v||0));
const count=({perf=0,kind:k=1,win=.5,luck=.5,fight=0,pull=0,bonus=0})=>Math.round((CFG.base+CFG.perf*c1(perf))*(typeof k==='number'?k:KIND[k]?.[fight?1:0]||1)*(CFG.win[0]+CFG.win[1]*c1(win))*(CFG.luck[0]+CFG.luck[1]*c1(luck))*(pull?CFG.pull:1)*(1+bonus));
return{CFG,KIND,kind,count}})();
