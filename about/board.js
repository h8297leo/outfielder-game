/* 官網評論區和審核頁共用。資料放在 Firebase 的 Firestore：
   inbox 是剛送出、還沒審的留言，只有作者讀得到；comments 是作者審過的，大家都看得到。
   FB 是 Firebase 專案的公開設定，不是密碼，能不能讀寫由 firestore.rules 決定。projectId 空白時，官網不顯示評論區。 */
window.FB={apiKey:'AIzaSyAaMX9JEeuV31DW_ydFiObU4PDqijWiIIc',authDomain:'outfielder-games.firebaseapp.com',projectId:'outfielder-games'};
window.BOARD=(()=>{
const F=window.FB,N=12,T=200,root='projects/'+F.projectId+'/databases/(default)/documents',url='https://firestore.googleapis.com/v1/'+root,key='key='+encodeURIComponent(F.apiKey);
const call=async(path,body,tok)=>{const r=await fetch(url+path,{method:body?'POST':'GET',headers:{...body&&{'Content-Type':'application/json'},...tok&&{Authorization:'Bearer '+tok}},body:body&&JSON.stringify(body)});if(!r.ok)throw Object.assign(new Error('firestore '+r.status),{status:r.status});return r.json()};
const S=v=>({stringValue:v}),star=s=>s?{s:{integerValue:String(s)}}:{},id=()=>[...crypto.getRandomValues(new Uint8Array(10))].map(b=>b.toString(16).padStart(2,'0')).join('');
return{on:!!F.projectId,N,T,
 /* 讀一頁，新的在前面。回傳 {list,next}，next 是這頁最後一則，拿來當下一頁的 page */
 async list(col,{size=20,page=null,tok}={}){
  const q={from:[{collectionId:col}],orderBy:['at','__name__'].map(f=>({field:{fieldPath:f},direction:'DESCENDING'})),limit:size+1};
  if(page)q.startAt={before:false,values:[{timestampValue:page.at},{referenceValue:`${root}/${col}/${page.id}`}]};
  const a=(await call(':runQuery?'+key,{structuredQuery:q},tok)).filter(r=>r.document).map(({document:x})=>({id:x.name.split('/').pop(),n:x.fields.n?.stringValue||'',t:x.fields.t?.stringValue||'',s:+x.fields.s?.integerValue||0,at:x.fields.at?.timestampValue})),list=a.slice(0,size);
  return{list,next:a.length>size?list[size-1]:null}},
 /* 公開留言裡有給星的平均和則數，s 是 1 到 5，沒給星就沒有這個欄位 */
 async score(){const f={fieldPath:'s'},r=await call(':runAggregationQuery?'+key,{structuredAggregationQuery:{structuredQuery:{from:[{collectionId:'comments'}],where:{fieldFilter:{field:f,op:'GREATER_THAN_OR_EQUAL',value:{integerValue:'1'}}}},aggregations:[{alias:'n',count:{}},{alias:'a',avg:{field:f}}]}}),a=r[0].result.aggregateFields;return{n:+a.n.integerValue,avg:+(a.a.doubleValue??a.a.integerValue??0)}},
 send:(n,t,s)=>call(':commit?'+key,{writes:[{update:{name:`${root}/inbox/${id()}`,fields:{n:S(n),t:S(t),...star(s)}},updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]}),
 /* 公開：搬到 comments，同時從 inbox 刪掉 */
 ok:(c,tok)=>call(':commit?'+key,{writes:[{update:{name:`${root}/comments/${c.id}`,fields:{n:S(c.n),t:S(c.t),...star(c.s),at:{timestampValue:c.at}}}},{delete:`${root}/inbox/${c.id}`}]},tok),
 del:(col,ids,tok)=>call(':commit?'+key,{writes:ids.map(i=>({delete:`${root}/${col}/${i}`}))},tok),
 day:at=>{const d=new Date(at);return d.getFullYear()+' 年 '+(d.getMonth()+1)+' 月 '+d.getDate()+' 日'},
 /* 一則留言的畫面，文字一律用 textContent，不會被當成網頁程式 */
 item(c){const li=document.createElement('li');for(const[g,v]of[['b',c.n],['time',this.day(c.at)],['p',c.t]]){const e=document.createElement(g);e.textContent=v;if(g==='time')e.dateTime=c.at;li.append(e);if(g==='time'&&c.s){const r=document.createElement('span');r.className='st';r.setAttribute('role','img');r.setAttribute('aria-label',c.s+' 顆星');r.textContent='★'.repeat(c.s);const o=document.createElement('i');o.textContent='★'.repeat(5-c.s);r.append(o);li.append(r)}}return li}};
})();
