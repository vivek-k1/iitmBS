/* two patterns, step by step */
(()=>{
  let mode='code',i=0;const m=say(),W=620,pic=svg(W,190,'What moves through development, staging and production'),E=['Development','Staging','Production'];
  // each step: [active environment, text, what is there after it]
  const P={code:[[0,'You write the training code and try it on a small sample.',{c:[1,0,0],t:[1,0,0]}],[1,'The code is merged and moves to staging. The whole pipeline trains there once, on data that looks like the real data. This proves that the code works.',{c:[1,1,0],t:[1,1,0]}],[2,'The same code moves to production and trains on the real data. Only production reads that data.',{c:[1,1,1],t:[1,1,1],r:2}],[2,'The new model is compared with the champion there, and it goes live if it wins.',{c:[1,1,1],t:[1,1,1],r:2,l:1}],[2,'Two months later new data arrives. The pipeline trains again in production. Nobody has to move anything.',{c:[1,1,1],t:[1,1,2],r:2,l:1}]],
   model:[[0,'You train the final model in development. For this, development needs the real data.',{c:[1,0,0],t:[1,0,0],r:0}],[1,'The model file moves to staging. It is tested there, but not trained again.',{c:[1,0,0],t:[1,0,0],f:[1,1,0],r:0}],[2,'The same file goes to production. Exactly the tested model is live.',{c:[1,0,0],t:[1,0,0],f:[1,1,1],r:0,l:1}],[1,'The code around the model, which cleans inputs and watches the results, needs its own way through the environments.',{c:[1,1,1],t:[1,0,0],f:[1,1,1],r:0,l:1}],[0,'Two months later new data arrives. Somebody trains again in development, and the whole trip starts from the beginning.',{c:[1,1,1],t:[2,0,0],f:[1,1,1],r:0,l:1}]]};
  const nx=btn('Next step',()=>{i=(i+1)%P[mode].length;draw()});
  function draw(){const[a,t,s]=P[mode][i];pic.replaceChildren();E.forEach((n,k)=>{const x=8+k*206;pic.append(S('rect',{x,y:30,width:190,height:152,rx:10,class:'ln',fill:'none','stroke-width':k===a?3:1}),S('text',{x:x+95,y:20,class:'lab'+(k===a?' strong':''),'text-anchor':'middle'},n));
      const L=[];if(s.c[k])L.push([mode==='code'?'training code':k?'code around it':'code',mode==='code'?'f-o':'f-m']);if(s.t[k])L.push([s.t[k]>1?'trains again':'trains','f-b']);if(s.f&&s.f[k])L.push(['model file','f-o']);if(s.l&&k===2)L.push(['live','f-g']);
      L.forEach(([w,c],j)=>pic.append(S('rect',{x:x+14,y:40+j*29,width:162,height:24,rx:5,class:c}),S('text',{x:x+95,y:57+j*29,class:'lab strong','text-anchor':'middle',style:'fill:var(--bg)'},w)));
      if(s.r===k)pic.append(S('text',{x:x+95,y:174,class:'lab','text-anchor':'middle'},'reads the real data'))});
    nx.textContent=i===P[mode].length-1?'From the start':'Next step';m.textContent=t}
  body('d-pattern').append(row(choice('Pattern',[['Deploy code','code'],['Deploy model','model']],mode,v=>{mode=v;i=0;draw()})),pic,m,row(nx));draw();
})();

/* choose a pattern */
(()=>{
  const L=[['Recommendations are trained again each night on the new clicks. Training takes 20 minutes.',0,'Frequent and cheap training should run by itself in production.'],['One training run costs 2 million euros and takes six weeks.',1,'You train once and move the result.'],['Developers must not see patient data. Only the production system may read it.',0,'With deploy code, the real data never leaves production.'],['A regulator tests one model file and approves exactly this file.',1,'A model trained again would be a different file and would need a new approval.'],['Prices are predicted for 40 countries, each with its own data. All use the same code.',0,'The code moves once, and each country trains on its own data.'],['A small team downloads a finished speech model and changes nothing in it.',1,'There is no training code of their own, so the file moves.']];
  let i=0,miss=0;const m=say(),q=el('p',{}),b=['Deploy code','Deploy model'].map((t,k)=>btn(t,()=>{const ok=k===L[i][1];if(!ok)miss++;b.forEach(x=>x.disabled=true);nx.hidden=false;m.textContent=(ok?'Right. ':`${['Deploy code','Deploy model'][L[i][1]]} fits better. `)+L[i][2]+(i===L.length-1?` ${L.length-miss} of ${L.length} right.`:'')},'btn quiet')),nx=btn('Next',()=>{if(i<L.length-1)i++;else{i=0;miss=0}show()});
  function show(){q.textContent=`${i+1} of ${L.length}: ${L[i][0]}`;b.forEach(x=>x.disabled=false);nx.hidden=true;nx.textContent=i<L.length-1?'Next':'Start again';m.textContent='What does training cost, and who may read the data?'}
  body('d-choose').append(q,row(...b),m,row(nx));show();
})();

/* table of runs with conditions */
(()=>{
  const R=[['A',.941,120,.86,'v3'],['B',.936,38,.71,'v3'],['C',.934,30,.88,'v2'],['D',.927,41,.84,'v3'],['E',.915,12,.85,'v3'],['F',.902,9,.79,'v3']];
  let key=0,flt=false,sel=null;const m=say(),tb=el('tbody'),ok=r=>r[2]<=50&&r[3]>=.8&&r[4]==='v3';
  const why=r=>r[2]>50?`Run ${r[0]} has the best accuracy, but it needs ${r[2]} milliseconds. The page would wait too long.`:r[4]!=='v3'?`Run ${r[0]} was trained and tested on data version v2. Its numbers cannot be compared with the others.`:r[3]<.8?`Run ${r[0]} is weak for new customers: only ${r[3].toFixed(2)}. The average hides that.`:r[0]==='D'?'Run D meets every condition, and among those runs it has the highest accuracy. This is the choice.':'Run E meets every condition too, but D is more accurate and still fast enough.';
  function draw(){const L=R.filter(r=>!flt||ok(r)).sort((a,b)=>key===0?b[1]-a[1]:key===1?a[2]-b[2]:b[3]-a[3]);tb.replaceChildren(...L.map(r=>{const b=btn(r[0],()=>{sel=r[0];m.textContent=why(r);draw()},'btn quiet');b.setAttribute('aria-pressed',sel===r[0]);b.setAttribute('aria-label','Choose run '+r[0]);const c=sel===r[0]?`font-weight:600;color:var(--${r[0]==='D'?'b':'o'})`:'';return el('tr',{},el('td',{},b),...[r[1].toFixed(3),r[3].toFixed(2),r[2],r[4]].map(t=>el('td',{text:t,style:c})))}))}
  body('d-runs').append(el('div',{},el('table',{style:'min-width:0;width:100%'},el('thead',{},el('tr',{},...['Run','Accuracy','New cust.','ms','Data'].map(t=>el('th',{text:t})))),tb)),m,row(choice('Sort by',[['Accuracy',0],['Speed',1],['New customers',2]],key,v=>{key=v;draw()})),row(btn('Show only runs that meet the conditions',()=>{flt=!flt;draw()},'btn quiet')));draw();m.textContent='Which run goes into production?';
})();

/* alias on versions */
(()=>{
  const V=[[.90,.90],[.92,.92],[.94,.81],[.93,.93]];let n,live,prev,checked;const m=say(),W=620,pic=svg(W,136,'Model versions and the label champion'),B={};
  const init=()=>{n=1;live=0;prev=null;checked=true};
  function draw(){pic.replaceChildren();for(let i=0;i<4;i++){const x=8+i*154,on=i<n;pic.append(S('rect',{x,y:44,width:138,height:60,rx:8,class:!on?'ln':i===live?'f-b':'f-m',fill:on?null:'none','stroke-dasharray':on?'none':'4 5'}),S('text',{x:x+69,y:70,'text-anchor':'middle',class:'lab strong',style:on?'fill:var(--bg)':''},on?'version '+(i+1):'–'));if(on)pic.append(S('text',{x:x+69,y:91,'text-anchor':'middle',class:'lab',style:'fill:var(--bg)'},'test '+V[i][0].toFixed(2)));if(i===live)pic.append(S('text',{x:x+69,y:18,'text-anchor':'middle',class:'lab strong'},'champion'),S('path',{d:`M${x+69} 24V42`,class:'c-b','marker-end':'none'}),S('text',{x:x+69,y:126,'text-anchor':'middle',class:'lab'},'live '+V[i][1].toFixed(2)))}
    pic.querySelectorAll('[fill="null"]').forEach(e=>e.removeAttribute('fill'));B.t.disabled=n===4||live!==n-1&&!(n===3&&live===1&&prev===2);B.p.disabled=live===n-1||n===3&&prev===2;B.r.disabled=prev===null||live<prev}
  B.t=btn('Train a new version',()=>{n++;draw();m.textContent=`Version ${n} is registered with a test result of ${V[n-1][0].toFixed(2)}. Users notice nothing, because the label has not moved.`});
  B.p=btn('Move champion to the newest',()=>{prev=live;live=n-1;draw();m.textContent=V[live][1]<V[live][0]-.05?`The test said ${V[live][0].toFixed(2)}, but live only ${V[live][1].toFixed(2)} are right. The test set did not contain what users do today. What now?`:`Version ${n} is live. The service loads "champion" and did not have to be changed.`});
  B.r=btn('Go back to the previous one',()=>{const o=live;live=prev;prev=o;draw();m.textContent=`One call, and version ${live+1} is live again. Version ${o+1} stays in the registry, so you can find out what went wrong.`},'btn quiet');
  body('d-alias').append(pic,m,row(B.t,B.p,B.r),row(btn('Start again',()=>{init();draw();m.textContent='Version 1 is live.'},'btn quiet')));init();draw();m.textContent='Version 1 is live.';
})();
