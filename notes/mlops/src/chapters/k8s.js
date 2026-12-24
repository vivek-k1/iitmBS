/* wanted against real state */
(()=>{
  let want=3,P,N,id;const m=say(),W=620,pic=svg(W,168,'Three machines with running Pods');
  const init=()=>{N=[true,true,true];id=0;P=[0,1,2].map(n=>({n,v:++id}))};
  function draw(){pic.replaceChildren();[0,1,2].forEach(n=>{const x=8+n*206;pic.append(S('rect',{x,y:28,width:190,height:132,rx:10,class:'ln',fill:'none','stroke-dasharray':N[n]?'none':'5 5'}),S('text',{x:x+95,y:18,class:'lab','text-anchor':'middle'},`machine ${n+1}`+(N[n]?'':' (down)')));
      P.filter(p=>p.n===n).forEach((p,i)=>pic.append(S('rect',{x:x+12+(i%2)*86,y:38+Math.floor(i/2)*40,width:80,height:32,rx:6,class:p.fresh?'f-o':'f-b'}),S('text',{x:x+52+(i%2)*86,y:59+Math.floor(i/2)*40,class:'lab strong','text-anchor':'middle',style:'fill:var(--bg)'},'Pod '+p.v)))});
    A.disabled=!P.length;B.disabled=N.filter(Boolean).length<2;C.disabled=N.every(Boolean)}
  const gap=()=>`Wanted: ${want}. Running: ${P.length}.`,old=()=>P.forEach(p=>p.fresh=false);
  const A=btn('A Pod crashes',()=>{old();const[p]=P.splice(Math.floor(Math.random()*P.length),1);draw();m.textContent=`Pod ${p.v} is gone. ${gap()} The Service sends requests only to the others.`},'btn quiet');
  const B=btn('A machine fails',()=>{old();const L=[0,1,2].filter(n=>N[n]),n=L.sort((a,b)=>P.filter(p=>p.n===b).length-P.filter(p=>p.n===a).length)[0];N[n]=false;const k=P.filter(p=>p.n===n).length;P=P.filter(p=>p.n!==n);draw();m.textContent=`Machine ${n+1} is down and ${k===1?'one Pod':k+' Pods'} with it. ${gap()}`},'btn quiet');
  const C=btn('Repair the machines',()=>{old();N=[true,true,true];draw();m.textContent='All machines are back. Running Pods do not move by themselves. New ones will use the free space.'},'btn quiet');
  const G=btn('Compare and act',()=>{old();let a=0,d=0;while(P.length<want){const n=[0,1,2].filter(n=>N[n]).sort((a,b)=>P.filter(p=>p.n===a).length-P.filter(p=>p.n===b).length)[0];P.push({n,v:++id,fresh:true});a++}while(P.length>want){P.pop();d++}draw();m.textContent=a?`${a===1?'One Pod was':a+' Pods were'} missing, so ${a===1?'a new one starts':'new ones start'} on the emptiest machine (orange). ${gap()}`:d?`${d===1?'One Pod was':d+' Pods were'} too many and stopped. ${gap()}`:'Wanted and real are the same. Nothing to do.'});
  body('d-heal').append(pic,m,slider('Wanted copies',1,6,1,want,v=>String(v),v=>{want=v;m.textContent=`You changed the wish. ${gap()}`}),row(G),row(A,B,C));init();draw();m.textContent=gap();
})();

/* autoscaler, minute by minute */
(()=>{
  let load=80,n,t,H,R,mx=8;const TG=70,m=say(),W=620,pic=svg(W,200,'Copies and traffic over the last minutes');
  const init=()=>{n=1;t=0;H=[];R=[1]},X=i=>44+i*37;
  function draw(){pic.replaceChildren(S('path',{d:`M40 14V166H${W-10}`,class:'axis'}));[0,4,8].forEach(k=>pic.append(S('text',{x:32,y:170-k*18,class:'tick','text-anchor':'end'},k)));const L=H.slice(-15);L.forEach((h,i)=>pic.append(S('rect',{x:X(i)+4,y:166-h.n*18,width:28,height:h.n*18,rx:3,class:'f-b'}),S('path',{d:`M${X(i)+2} ${166-Math.min(8.2,h.l/TG)*18}h32`,class:'c-o'}),S('text',{x:X(i)+18,y:184,class:'tick','text-anchor':'middle'},h.t)));pic.append(S('text',{x:W-10,y:198,class:'lab','text-anchor':'end'},'minutes'))}
  function step(k){let s='';for(let i=0;i<k;i++){t++;const need=load/(n*100)*100,u=Math.min(need,100);const r=Math.abs(u/TG-1)<=.1?n:Math.min(mx,Math.max(1,Math.ceil(n*u/TG-1e-9)));R.push(r);R=R.slice(-5);H.push({t,n,l:load});const nx=r>n?r:Math.max(...R)<n?Math.max(...R):n;
      s=`Minute ${t}: ${n} ${n===1?'copy':'copies'} at ${Math.round(u)}% CPU. `+(need>100.01?`Together they manage ${n*100} of ${load} requests a second, the rest waits. `:'')+(nx>n?`${n} × ${Math.round(u)}/${TG} = ${(n*u/TG).toFixed(1)}, so ${nx} copies from now on.`:nx<n?`For five minutes fewer copies would have been enough, so it goes down to ${nx}.`:r<n?`${r} would be enough, but it waits five minutes before it removes anything.`:n===mx&&u>TG*1.1?'The maximum is reached. More is not allowed.':'That is close enough to the target of 70%.');n=nx}draw();m.textContent=s}
  body('d-hpa').append(pic,el('p',{class:'lab',text:'Blue: copies. Orange line: copies needed for 70% CPU.'}),m,slider('Requests a second',20,700,20,load,v=>String(v),v=>{load=v}),slider('Maximum of copies',1,8,1,mx,v=>String(v),v=>{mx=v;if(n>mx){n=mx;R=[mx]}}),row(btn('Next minute',()=>step(1)),btn('Five minutes',()=>step(5),'btn quiet'),btn('Start again',()=>{init();step(1)},'btn quiet')));init();step(1);
})();

/* rolling update with a faulty version */
(()=>{
  let kind='good',probe=true,P,extra,stop;const m=say(),W=620,pic=svg(W,120,'Four Pods and one additional Pod during the update'),init=()=>{P=[1,1,1,1];extra=0;stop=false};
  const bad=()=>P.filter(v=>v===2).length;
  function draw(){pic.replaceChildren();[...P,extra].forEach((v,i)=>{const x=8+i*122+(i===4?12:0),c=!v?'ln':v===1?'f-b':kind==='good'?'f-g':'f-o';pic.append(S('rect',{x,y:28,width:108,height:62,rx:8,class:c,fill:v?null:'none','stroke-dasharray':v?'none':'4 5'}),S('text',{x:x+54,y:54,class:'lab strong','text-anchor':'middle',style:v?'fill:var(--bg)':''},v?'version '+v:'–'));if(v)pic.append(S('text',{x:x+54,y:76,class:'lab','text-anchor':'middle',style:'fill:var(--bg)'},i===4?(probe&&kind==='load'?'not ready':'ready'):'in use'))});pic.append(S('text',{x:8,y:18,class:'lab'},'in the Service'),S('text',{x:508,y:18,class:'lab'},'new Pod'),S('text',{x:8,y:112,class:'lab'},''));pic.querySelectorAll('[fill="null"]').forEach(e=>e.removeAttribute('fill'));nx.disabled=stop||bad()===4&&!extra}
  const share=()=>Math.round(bad()/4*100);
  const nx=btn('Next step',()=>{if(!extra){extra=2;draw();m.textContent=kind==='load'&&probe?'The new Pod cannot load its model. The probe says: not ready. So it gets no requests, and no old Pod is removed.':'A new Pod starts. '+(probe?'The probe says: ready.':'There is no probe, so it counts as ready as soon as the program runs.');if(kind==='load'&&probe){stop=true;draw();m.textContent+=' The update stops here, and the users notice nothing.'}return}
    P[P.indexOf(1)]=2;extra=0;draw();m.textContent=`It takes the place of an old Pod. ${share()}% of the requests now go to version 2. `+(kind==='good'?(bad()===4?'The update is complete, without a break.':'Everything works.'):kind==='load'?`All of these fail.${bad()===4?' The service is down.':''}`:`They get wrong predictions, but no probe notices this.${bad()===4?' Only monitoring or a canary could have shown it.':''}`)});
  const undo=btn('Roll back',()=>{const b=bad();init();draw();m.textContent=b?'All Pods run version 1 again.':'Version 1 was still serving everything. The new Pod is removed.'},'btn quiet');
  const reset=()=>{init();draw();m.textContent='Version 1 serves all requests.'};
  body('d-roll').append(row(choice('Version 2',[['Works',"good"],['Cannot load its model','load'],['Predicts badly','pred']],kind,v=>{kind=v;reset()})),row(choice('Readiness probe',[['With probe',true],['Without',false]],probe,v=>{probe=v;reset()})),pic,m,row(nx,undo));reset();
})();

/* person or machine */
(()=>{
  const L=[['Run the tests for a pull request',0,'It is the same work every time.'],['Approve the merge into develop',1,'A colleague judges whether the change makes sense.'],['Build the image and deploy it to staging',0,'The pipeline does it after the merge.'],['Compare the answers of staging with the expected ones',0,'Numbers against limits: a machine is faster and never tired.'],['Approve the merge into main',1,'After this step customers are affected.'],['Deploy to production',0,'It follows from the approved merge. Nobody types commands there.'],['Decide that the challenger becomes the champion',1,'The comparison is automatic, the responsibility is not.']];
  let i=0,miss=0;const m=say(),q=el('p',{}),b=['Machine','Person'].map((t,k)=>btn(t,()=>{const ok=k===L[i][1];if(!ok)miss++;b.forEach(x=>x.disabled=true);nx.hidden=false;m.textContent=(ok?'Right. ':`Better a ${['machine','person'][L[i][1]]}. `)+L[i][2]+(i===L.length-1?` ${L.length-miss} of ${L.length} right.`:'')},'btn quiet')),nx=btn('Next',()=>{if(i<L.length-1)i++;else{i=0;miss=0}show()});
  function show(){q.textContent=`${i+1} of ${L.length}: ${L[i][0]}`;b.forEach(x=>x.disabled=false);nx.hidden=true;nx.textContent=i<L.length-1?'Next':'Start again';m.textContent='Is it a measurement or a decision?'}
  body('d-human').append(q,row(...b),m,row(nx));show();
})();
