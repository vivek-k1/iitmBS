/* read one CSV line by the rules */
(()=>{
  function parse(t){const f=[];let i=0,bad='';for(;;){let v='';
      if(t[i]==='"'){i++;for(;;){if(i>=t.length){bad='The opening quote is never closed, so the reader would run on into the next line.';break}if(t[i]==='"'){if(t[i+1]==='"'){v+='"';i+=2}else{i++;break}}else v+=t[i++]}
        if(!bad&&i<t.length&&t[i]!==','){bad='There is text after the closing quote. A quote inside a field must be written twice.';while(i<t.length&&t[i]!==',')v+=t[i++]}}
      else while(i<t.length&&t[i]!==',')v+=t[i++];
      f.push(v);if(t[i]===',')i++;else break}return{f,bad}}
  const ex=[['Plain','7,Asha,Pune'],['Comma in a name','8,Rao, K.,Delhi'],['Same, quoted','9,"Rao, K.",Delhi'],['Quote in a name','10,"Ravi "RK" Kumar",Goa'],['Same, doubled','11,"Ravi ""RK"" Kumar",Goa'],['Missing field','12,Meera']];
  const m=say(),out=el('tr'),head=el('tr'),inp=el('input',{type:'text',id:'csvline',value:ex[0][1],autocomplete:'off',spellcheck:'false',on:{input:draw}});
  function draw(){const{f,bad}=parse(inp.value),n=Math.max(3,f.length);head.replaceChildren(...Array.from({length:n},(_,i)=>el('th',{text:['id','name','city'][i]||'?'})));out.replaceChildren(...Array.from({length:n},(_,i)=>el('td',{text:i<f.length?f[i]||'(empty)':'(missing)'})));
    m.textContent=bad||(f.length===3?'Three fields, as the header says. This line is read correctly.':f.length>3?`${f.length} fields, but the header has 3. An unquoted comma split a value, so every later value sits in the wrong column.`:`Only ${f.length} field${f.length===1?'':'s'}, but the header has 3. The line is incomplete.`)}
  body('d-csv').append(row(...ex.map(([t,v])=>btn(t,()=>{inp.value=v;draw()},'btn quiet'))),el('p',{class:'ans'},el('label',{for:'csvline',text:'The line'}),inp),el('div',{class:'scroll'},el('table',{style:'min-width:0'},el('thead',{},head),el('tbody',{},out))),m);inp.style.width='min(100%,26em)';draw();
})();

/* three ways to update a dimension */
(()=>{
  const v=[['glued box','1753-01-01'],['pasted box','2024-05-12'],['folded box','2025-03-01']],INF='9999-12-31';let pol='over',n=1;const m=say(),h=el('tr'),b=el('tbody');
  const nx=btn('Next change',()=>{n=Math.min(3,n+1);draw()}),rs=btn('Start again',()=>{n=1;draw()},'btn quiet');
  function draw(){const s=pol==='scd',rows=pol==='over'?[v[n-1]]:v.slice(0,n);h.replaceChildren(...['id','description',...(s?['valid from','valid to']:[])].map(t=>el('th',{text:t})));
    b.replaceChildren(...rows.map((r,i)=>el('tr',{},...['010',r[0],...(s?[r[1],i<rows.length-1?rows[i+1][1]:INF]:[])].map(t=>el('td',{text:t})))));nx.disabled=n===3;
    const now=n===1?'No change yet. ':`Change${n>2?'s':''} on ${v.slice(1,n).map(x=>x[1]).join(' and ')}. `;
    m.textContent=now+(n===1?'Press Next change.':pol==='over'?`What was it called on 10 June 2024? The table says ${v[n-1][0]}. ${n===2?'That happens to be right, but the glued box is already forgotten.':'That is wrong. The pasted box has been overwritten.'}`:pol==='app'?`What was it called on 10 June 2024? The table offers ${n} descriptions and no dates, so it cannot say.`:'What was it called on 10 June 2024? Exactly one row covers that day: pasted box.')}
  body('d-scd').append(row(choice('Method',[['Overwrite','over'],['Append','app'],['Type 2','scd']],pol,x=>{pol=x;draw()})),el('div',{},el('table',{style:'min-width:0;width:100%'},el('thead',{},h),b)),m,row(nx,rs));draw();
})();

/* polling a row that is overwritten */
(()=>{
  const H=8;let every=60,rate=3,times=[];const m=say(),W=620,pic=svg(W,120,'Changes of a row over eight hours and the moments it is read'),X=t=>20+t*(W-40)/H;
  function neu(){times=[];let t=0;for(;;){t+=-Math.log(1-Math.random())/rate;if(t>=H)break;times.push(t)}draw()}
  function draw(){const T=every/60;pic.replaceChildren(S('path',{d:`M20 62H${W-20}`,class:'axis'}));for(let h=0;h<=H;h+=2)pic.append(S('text',{x:X(h),y:112,class:'tick','text-anchor':'middle'},h+' h'));
    for(let k=1;k*T<=H+1e-9;k++)pic.append(S('path',{d:`M${X(k*T)} 40V84`,class:'ln','stroke-width':1}));
    let got=0;times.forEach((t,i)=>{const p=Math.ceil(t/T-1e-12)*T,ok=p<=H+1e-9&&!(i+1<times.length&&times[i+1]<=p);if(ok)got++;pic.append(S('circle',{cx:X(t),cy:62,r:6,class:ok?'f-b':'f-o'}))});
    pic.append(S('text',{x:20,y:18,class:'lab'},'blue: seen, orange: overwritten before the next read'));
    const x=rate*T,e=(1-Math.exp(-x))/x;m.textContent=times.length?`You saw ${got} of ${times.length} changes. On average over many days you would see ${Math.round(e*100)}% of them. Change data capture would deliver all ${times.length}.`:'Nothing changed in these 8 hours. Press Another day.'}
  body('d-poll').append(pic,m,row(choice('Read the row',[['Every 2 h',120],['Every hour',60],['Every 30 min',30],['Every 10 min',10]],every,v=>{every=v;draw()})),slider('Changes per hour',.5,8,.5,rate,v=>v.toFixed(1),v=>{rate=v;neu()}),row(btn('Another day',neu)));neu();
})();

/* eight jobs, eight stores */
(()=>{
  const st=['Transaction database','Data lake','Data warehouse','Data mart','Feature store','Vector database','Log store','Model registry'];
  const jobs=[['Record every ticket sale as it happens','Thousands of small writes per second need a transaction database.'],['Keep raw sensor files for uses nobody knows yet','A lake takes data as it comes and asks no questions.'],['One agreed revenue figure for the whole company','Combining sources into one view is the job of a warehouse.'],['Only the tables that the finance team reports on','A mart is one team\'s part of the warehouse.'],['Average spend of a customer, ready for a model within milliseconds','That is a model input, computed once and served fast.'],['Product photos that look like this one','Similar items are found by comparing embeddings.'],['Error messages of last night\'s failed service','Messages of running systems are searched in a log store.'],['Which version of the fraud model is live?','The registry knows versions and their status.']];
  let cur=null,done=0,miss=0;const m=say(),jb=el('div',{class:'ctl'}),sb=el('div',{class:'ctl'});
  const J=jobs.map(([t],i)=>{const b=btn(t,()=>{cur=i;J.forEach((x,j)=>x.setAttribute('aria-pressed',j===i));m.textContent='Now pick the store.'},'btn quiet');b.style.textAlign='left';b.setAttribute('aria-pressed','false');jb.append(b);return b});
  st.forEach((s,k)=>sb.append(btn(s,()=>{if(cur===null){m.textContent='Pick a job first.';return}if(k===cur){J[cur].disabled=true;J[cur].setAttribute('aria-pressed','false');done++;m.textContent=`Right. ${jobs[cur][1]} `+(done===8?`All eight done, with ${miss} wrong ${miss===1?'try':'tries'}.`:`${done} of 8.`);cur=null}else{miss++;m.textContent=`Not the ${s.toLowerCase()}. Think about who asks, how often, and how much data one question touches.`}})));
  body('d-store').append(el('p',{class:'lab',text:'Jobs'}),jb,el('p',{class:'lab',text:'Stores'}),sb,m,row(btn('Start again',()=>{cur=null;done=miss=0;J.forEach(b=>{b.disabled=false;b.setAttribute('aria-pressed','false')});m.textContent='Pick a job, then its store.'},'btn quiet')));m.textContent='Pick a job, then its store.';
})();
