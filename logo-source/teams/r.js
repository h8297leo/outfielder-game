// 把 logos.js 的圖形畫成 out/ 裡的 PNG。需要 playwright 和 fonts/ 裡的 Noto Sans TC，見 ../README.md
const {chromium}=require('playwright'),fs=require('fs');const {L,M,W2}=require('./logos.js');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1024,height:1024}});fs.mkdirSync('out',{recursive:true});
for(const k in L){const ls=L[k]();for(let i=0;i<ls.length;i++){await p.setContent(`<body style="margin:0;background:transparent"><svg width="1024" height="1024" viewBox="0 0 128 128" shape-rendering="crispEdges">${ls[i]}</svg>`);await p.screenshot({path:`out/${k}_${i}.png`,omitBackground:true})}}
await p.setViewportSize({width:2048,height:512});
const ft=fs.readFileSync('fonts/package/900Black/NotoSansTC_900Black.ttf').toString('base64');
const fb=fs.readFileSync('fonts/package/700Bold/NotoSansTC_700Bold.ttf').toString('base64');
await p.setContent(`<style>@font-face{font-family:NB;src:url(data:font/ttf;base64,${fb})}@font-face{font-family:NT;src:url(data:font/ttf;base64,${ft})}body{margin:0;background:transparent}</style><div id=d></div>`);
for(const k in W2){await p.evaluate(async h=>{d.innerHTML=h;await document.fonts.load('40px NT','滬');await document.fonts.load('40px NB','艋舺');await document.fonts.ready},`<svg width="2048" height="512" viewBox="0 0 256 64">${W2[k]}</svg>`);await p.screenshot({path:`out/${k}_word.png`,omitBackground:true})}
fs.writeFileSync('out/meta.json',JSON.stringify(M));await b.close()})()
