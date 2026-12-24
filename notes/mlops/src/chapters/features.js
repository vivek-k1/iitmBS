/* the same feature computed by two programs */
(()=>{
  const N=1000,D=10,LIM=300;let miss=.3,same=false,cus=[];const m=say(),tb=el('tbody'),W=620,pic=svg(W,70,'Share of customers with a different decision');
  function neu(){cus=Array.from({length:N},()=>{const mu=250+120*Math.random();return Array.from({length:D},()=>Math.random()<miss?null:Math.max(20,Math.round(mu+60*gauss())))});draw()}
  const f1=c=>{const v=c.filter(x=>x!==null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:0},f2=c=>same?f1(c):c.reduce((a,b)=>a+(b||0),0)/D;
  function draw(){tb.replaceChildren(...cus.slice(0,3).map((c,i)=>{const a=f1(c),b=f2(c),d=a>=LIM!==b>=LIM;return el('tr',{},...['ABC'[i],c.map(x=>x===null?'–':x).join(' '),a.toFixed(0),b.toFixed(0)].map((t,k)=>el('td',{text:t,style:k===3&&d?'color:var(--o);font-weight:600':k===1?'font-size:13px':''})))}));
    const n=cus.filter(c=>f1(c)>=LIM!==f2(c)>=LIM).length;pic.replaceChildren(S('rect',{x:10,y:14,width:600,height:28,rx:4,class:'f-b'}),S('rect',{x:10,y:14,width:600*n/N,height:28,rx:4,class:'f-o'}),S('text',{x:10,y:64,class:'tick'},'orange: different decision'),S('text',{x:610,y:64,class:'tick','text-anchor':'end'},'blue: same decision'));
    m.textContent=n?`Of ${N} customers, ${n} get a different decision in production than in the test. Neither program reports an error.`:same?'Both programs use the same definition, so every customer gets the same decision.':'No difference here, because there are no empty days.'}
  body('d-skew').append(el('div',{},el('table',{style:'min-width:0;width:100%'},el('thead',{},el('tr',{},...['Customer','Last 10 days','Training','Serving'].map(t=>el('th',{text:t})))),tb)),pic,m,slider('Days without an order',0,.6,.1,miss,v=>Math.round(v*100)+'%',v=>{miss=v;neu()}),row(choice('Serving code',[['Counts empty days as 0',false],['Same definition as training',true]],same,v=>{same=v;draw()})),row(btn('New customers',neu)));neu();
})();

/* point-in-time join on a time line */
(()=>{
  const F=[[2,1],[5,4],[8,7],[11,3],[14,9],[20,12]],END=24;let t=12.5,ttl=6,mode='pit';const m=say(),W=620,pic=svg(W,132,'Feature rows on a time line, the event and the row that is joined'),X=h=>24+h*(W-48)/END,hm=h=>`${String(Math.floor(h)).padStart(2,'0')}:${h%1?'30':'00'}`;
  function draw(){let k=-1;if(mode==='pit')F.forEach(([h],i)=>{if(h<=t&&t-h<=ttl)k=i});else k=F.length-1;const fut=k>=0&&F[k][0]>t;
    pic.replaceChildren();if(mode==='pit')pic.append(S('rect',{x:X(Math.max(0,t-ttl)),y:52,width:X(t)-X(Math.max(0,t-ttl)),height:52,class:'f-b',opacity:.14}));
    pic.append(S('path',{d:`M${X(0)} 104H${X(END)}`,class:'axis'}));for(let h=0;h<=24;h+=4)pic.append(S('text',{x:X(h),y:124,class:'tick','text-anchor':'middle'},hm(h)));
    F.forEach(([h,v],i)=>pic.append(S('circle',{cx:X(h),cy:78,r:i===k?17:14,class:i===k?(fut?'f-o':'f-b'):'f-m'}),S('text',{x:X(h),y:83,'text-anchor':'middle',class:'lab strong',style:'fill:var(--bg)'},v)));
    pic.append(S('path',{d:`M${X(t)} 28V112`,class:'c-o'}),S('text',{x:Math.min(Math.max(X(t),70),W-70),y:20,class:'lab','text-anchor':'middle'},`event at ${hm(t)}`));
    m.textContent=mode==='last'?(fut?`The newest row is from ${hm(F[k][0])}, after the event. The model would learn from ${F[k][1]} orders, which nobody could know at ${hm(t)}.`:`The newest row is from ${hm(F[k][0])}. The event is later, so here it does no harm.`):k<0?`No row lies in the ${ttl} hours before the event, so the feature is empty. That is honest: the store had nothing recent enough.`:`Joined: the row from ${hm(F[k][0])} with ${F[k][1]} orders. It is the newest one at or before the event and not older than ${ttl} hours.`}
  body('d-pit').append(pic,m,row(choice('Join',[['Point in time','pit'],['Newest value','last']],mode,v=>{mode=v;draw()})),slider('Time of the event',.5,23.5,.5,t,hm,v=>{t=v;draw()}),slider('Time to live (TTL)',1,12,1,ttl,v=>v+' h',v=>{ttl=v;draw()}));draw();
})();

/* a model trained with values from the future */
const leak=(()=>{
  const sig=z=>1/(1+Math.exp(-z)),poi=l=>{let k=0,p=Math.exp(-l),s=p,u=Math.random();while(u>s&&k<60){k++;p*=l/k;s+=p}return k};
  // each customer: income score x, late payments known at the decision (then), late payments in today's table (now), default y
  const make=n=>Array.from({length:n},()=>{const x=gauss(),then=poi(.6*Math.exp(-.4*x)),y=Math.random()<sig(-1.6-1.1*x+.35*then)?1:0;return{x,then,now:then+(y?2+poi(2):poi(.15)),y}});
  function fit(D,key){let w=[0,0,0];for(let it=0;it<25;it++){const g=[0,0,0],H=[[1e-3,0,0],[0,1e-3,0],[0,0,1e-3]];for(const d of D){const v=[1,d.x,d[key]],p=sig(w[0]+w[1]*v[1]+w[2]*v[2]),q=p*(1-p);for(let i=0;i<3;i++){g[i]+=(d.y-p)*v[i];for(let j=0;j<3;j++)H[i][j]+=q*v[i]*v[j]}}
      const A=H.map((r,i)=>[...r,g[i]]);for(let i=0;i<3;i++){const p=A[i][i];for(let j=i;j<4;j++)A[i][j]/=p;for(let k=0;k<3;k++)if(k!==i){const f=A[k][i];for(let j=i;j<4;j++)A[k][j]-=f*A[i][j]}}w=w.map((x,i)=>x+A[i][3])}return w}
  function auc(D,w,key){const s=D.map(d=>[w[1]*d.x+w[2]*d[key],d.y]).sort((a,b)=>a[0]-b[0]);let i=0,R=0,P=0;while(i<s.length){let j=i;while(j<s.length&&s[j][0]===s[i][0])j++;for(let k=i;k<j;k++)if(s[k][1]){R+=(i+j+1)/2;P++}i=j}return(R-P*(P+1)/2)/(P*(s.length-P))}
  return(n=4000)=>{const A=make(n),B=make(n),C=make(n),wl=fit(A,'now'),wp=fit(A,'then');return{leakTest:auc(B,wl,'now'),leakLive:auc(C,wl,'then'),pitTest:auc(B,wp,'then'),pitLive:auc(C,wp,'then')}}})();
if(typeof document!=='undefined')(()=>{
  const m=say(),W=620,pic=svg(W,190,'ROC AUC by feature join and evaluation setting');
  function run(){const r=leak(),rows=[['Newest value: test',r.leakTest,'f-o'],['Newest value: simulated production',r.leakLive,'f-o'],['Point in time: test',r.pitTest,'f-b'],['Point in time: simulated production',r.pitLive,'f-b']];pic.replaceChildren();
    rows.forEach(([t,v,c],i)=>{const y=12+i*42+(i>1?8:0);pic.append(S('text',{x:10,y:y+20,class:'lab'},t),S('rect',{x:262,y,width:290*(v-.5)/.5,height:30,rx:4,class:c,opacity:i%2?.65:1}),S('text',{x:272+290*(v-.5)/.5,y:y+20,class:'lab strong'},v.toFixed(2)))});
    m.textContent=`ROC AUC with the newest values: ${r.leakTest.toFixed(2)} in the test and ${r.leakLive.toFixed(2)} in simulated production. With point-in-time features: ${r.pitTest.toFixed(2)} in the test and ${r.pitLive.toFixed(2)} in simulated production.`}
  body('d-leak').append(pic,m,row(btn('New customers',run)));seen(pic,run);m.textContent='Each simulated draw uses 4,000 customers for training, 4,000 for testing and 4,000 for simulated production.';
})();

/* roles in a feature view */
if(typeof document!=='undefined')(()=>{
  const R=['Entity','Timestamp','Feature','Data source','Aggregate it first'];
  const I=[['The table of customers',0,'Customers are the things you predict for. Their key joins everything.'],['One single purchase of 40 euros',4,'A raw event is not a feature. Sum or count events over a time window.'],['Spend of a customer in the last 30 days',2,'One number per customer and time: that is a feature.'],['The table of products',0,'Products are things that features describe, so they are an entity.'],['The column that says when a value became valid',1,'Without it, no join at the right moment is possible.'],['The BigQuery table that holds the finished aggregates',3,'The feature view reads from it.'],['Purchases per sales channel in the last 7 days',2,'An aggregate of events, linked to the entity channel.'],['The table of sales channels',0,'A dimension becomes an entity.']];
  let i=0,miss=0,t=0;const m=say(),q=el('p',{}),o=el('div',{class:'ctl'}),nx=btn('Next',()=>{if(i<I.length-1)i++;else{i=0;miss=0}show()});
  function show(){t=0;q.textContent=`${i+1} of ${I.length}: ${I[i][0]}`;$$('button',o).forEach(b=>b.disabled=false);nx.hidden=true;nx.textContent=i<I.length-1?'Next':'Start again';m.textContent='Which role does it have?'}
  R.forEach((r,k)=>o.append(btn(r,()=>{if(k!==I[i][1]){if(!t++)miss++;m.textContent=k===4?'It is already in its final form. Try again.':k===2&&I[i][1]===4?'Not yet. Would the model know what to do with one purchase out of many?':'Not that. Ask whether it is a thing, a number about a thing, or a time.';return}$$('button',o).forEach(b=>b.disabled=true);nx.hidden=false;m.textContent='Right. '+I[i][2]+(i===I.length-1?` ${I.length-miss} of ${I.length} at the first try.`:'')},'btn quiet')));
  body('d-star').append(q,o,m,row(nx));show();
})();
