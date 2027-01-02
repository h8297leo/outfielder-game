/* 危機換投：看場上狀況，教練要不要換投手。賽季和生涯共用，兩隊都用同一套標準。
   PEN.see(g,h,p,{last,me})  每個打者上場前問一次，要換就回傳原因，不用換回傳空字串
     h 是 1 代表投球的是對手，p 現在的投手名字，last 正規打到第幾局，me 是 1 代表投手是玩家自己（教練比較有耐心）
   只看這個投手自己上場以後的事，記在存檔 g.pq：[我們, 對手]，每個是 {n 名字, b 上場時輪到第幾個打者, r 上場時已經丟幾分}。
   g.hn 是兩隊各換了幾次，真的換了人才由呼叫的那邊加。 */
window.PEN=(()=>{
const CFG={
  min:3,             // 至少面對幾個打者才會考慮換，剛上來的不會馬上被換掉
  inn:[3,4],         // 同一局丟幾分就換：[一般, 玩家自己]
  all:[5,6],         // 上場以後總共丟幾分就換
  jam:3,             // 後段領先幾分以內（平手也算），壘上兩人以上、還沒兩出局，就換人滅火。玩家自己不會因為這樣被換
  max:2              // 一隊一場最多因為危機換幾次
};
function see(g,h,p,{last,me=0}){
  const ord=h?g.ord:g.oo,sc=h?g.us:g.th,L=g.pq||=[null,null],q=L[h],k=me?1:0;
  if(!q||q.n!==p){L[h]={n:p,b:ord,r:sc};return''}
  if(ord-q.b<CFG.min||(g.hn?.[h]||0)>=CFG.max)return'';
  const all=sc-q.r,inn=Math.min(all,sc-g.from),up=(h?g.th:g.us)-sc;
  if(inn>=CFG.inn[k])return'inn';
  if(all>=CFG.all[k])return'all';
  return!k&&g.inn>last*.6&&up>=0&&up<=CFG.jam&&g.outs<2&&g.bases.filter(x=>x).length>1?'jam':''}
const did=(g,h)=>{(g.hn||=[0,0])[h]++};
// 換人時報一聲。p 是上來的人，who 是喊暫停的教練
const say=(w,p,who)=>who+{inn:'喊暫停，這局丟太多分，換',all:'喊暫停，投手累了，換',jam:'喊暫停，壘上都是人，換'}[w]+p+'上來投';
return{CFG,see,did,say}})();
