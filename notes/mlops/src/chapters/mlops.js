/* a model ages while its data moves */
(()=>{
  const erf=x=>{const t=1/(1+.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x<0?-y:y},Phi=x=>.5*(1+erf(x/Math.SQRT2));
  const acc=s=>.5*(Phi(1-s)+Phi(1+s)),A0=acc(0);
  let pol='never',rate=.1;const W=620,H=230,pic=svg(W,H,'Accuracy of a model over 24 months'),m=say();
  const X=t=>50+t*(W-80)/24,Y=a=>20+(1-a)/.5*(H-60);
  function run(){const pts=[];let last=0,n=0;for(let t=0;t<=24;t++){let s=rate*(t-last);if(pol==='six'&&t>0&&t%6===0||pol==='low'&&acc(s)<.8){last=t;n++;s=0}pts.push([t,acc(s)])}return{pts,n}}
  function draw(){const{pts,n}=run(),mean=pts.slice(1).reduce((x,p)=>x+p[1],0)/24;pic.replaceChildren(S('path',{d:`M50 ${Y(.5)}H${W-30}M50 20V${Y(.5)}`,class:'axis'}));
    [.5,.6,.7,.8,.9,1].forEach(a=>pic.append(S('text',{x:42,y:Y(a)+4,class:'tick','text-anchor':'end'},Math.round(a*100)+'%')));
    [0,6,12,18,24].forEach(t=>pic.append(S('text',{x:X(t),y:H-22,class:'tick','text-anchor':'middle'},t)));pic.append(S('text',{x:(W+20)/2,y:H-4,class:'lab','text-anchor':'middle'},'months in production'));
    pic.append(S('line',{x1:X(0),x2:X(24),y1:Y(A0),y2:Y(A0),class:'c-truth'}),S('text',{x:X(24),y:Y(A0)-6,class:'lab','text-anchor':'end'},'accuracy at launch'));
    pic.append(S('path',{d:'M'+pts.map(([t,a])=>X(t)+' '+Y(a)).join('L'),class:'c-b'}));
    m.textContent=`Average accuracy over the 24 months: ${(mean*100).toFixed(1)}%, against ${(A0*100).toFixed(1)}% at launch. Retrained ${n} time${n===1?'':'s'}.`}
  body('d-decay').append(pic,m,row(choice('Retraining',[['Never','never'],['Every 6 months','six'],['When below 80%','low']],pol,v=>{pol=v;draw()})),slider('Drift per month (sd)',.05,.2,.01,rate,v=>v.toFixed(2),v=>{rate=v;draw()}));draw();
})();

/* sort the tools into the six areas */
(()=>{
  const areas=['Data management','Versioning and delivery','Development and experimentation','Deployment and serving','Monitoring and optimisation','Security and governance'];
  const tools=[['DVC',[0]],['Pachyderm',[0]],['Feast',[0]],['Spark',[0]],['Ray',[0,2,3]],['Git',[1]],['MLflow',[1,2,4]],['Horovod',[2]],['TF Serving',[3]],['Triton',[3]],['Docker',[3]],['Kubernetes',[3]],['Evidently',[4]],['SHAP',[5]],['LIME',[5]]];
  let cur=null,done=new Set();const m=say(),tb=el('div',{class:'ctl'}),ab=el('div',{class:'ctl'});
  const tbtn=tools.map(([n],i)=>{const b=btn(n,()=>{if(done.has(i))return;cur=i;tbtn.forEach((x,j)=>x.setAttribute('aria-pressed',j===i));m.textContent=`Now pick the area for ${n}.`},'btn quiet');b.setAttribute('aria-pressed','false');tb.append(b);return b});
  areas.forEach((a,k)=>ab.append(btn(a,()=>{if(cur===null){m.textContent='Pick a tool first.';return}const[n,ok]=tools[cur];
    if(ok.includes(k)){done.add(cur);tbtn[cur].disabled=true;tbtn[cur].textContent=n+' ✓';tbtn[cur].setAttribute('aria-pressed','false');const other=ok.filter(z=>z!==k).map(z=>areas[z]);
      m.textContent=`Right: ${n} belongs to ${a}.${other.length?' It also fits '+other.join(' and ')+'.':''} ${done.size} of ${tools.length} sorted.`;cur=null;if(done.size===tools.length)m.textContent+=' All tools sorted.'}
    else m.textContent=`Not ${a}. ${n} is used for ${ok.map(z=>areas[z]).join(' and ')}. Try again.`})));
  body('d-land').append(el('p',{class:'lab',text:'Tools'}),tb,el('p',{class:'lab',text:'Areas'}),ab,m,row(btn('Start again',()=>{done.clear();cur=null;tbtn.forEach((b,i)=>{b.disabled=false;b.textContent=tools[i][0];b.setAttribute('aria-pressed','false')});m.textContent='Pick a tool, then its area.'},'btn quiet')));
  m.textContent='Pick a tool, then its area.';
})();

/* how often a truly better challenger wins a short comparison */
(()=>{
  const PA=.80,PB=.82,PER=1000,RUNS=600;let share=.2,days=1,tok=0;const m=say(),pic=svg(560,120,'Share of runs in which the challenger wins'),out=el('div');
  function bin(n,p){let k=0;for(let i=0;i<n;i++)if(Math.random()<p)k++;return k}
  function go(){const t=++tok,nb=Math.round(share*PER*days),na=PER*days-nb;let win=0,i=0;m.textContent='Running 600 comparisons…';
    const step=()=>{if(t!==tok)return;for(let j=0;j<60&&i<RUNS;j++,i++){if(bin(nb,PB)/nb>bin(na,PA)/na)win++}
      if(i<RUNS){setTimeout(step,0);return}const f=win/RUNS;draw(f);m.textContent=`The challenger saw ${nb} requests and the champion ${na}. In ${win} of ${RUNS} runs (${(f*100).toFixed(0)}%) the better model won. In the rest, chance picked the worse one.`};step()}
  function draw(f){pic.replaceChildren(S('rect',{x:20,y:40,width:520,height:34,rx:4,class:'f-m'}),S('rect',{x:20,y:40,width:520*f,height:34,rx:4,class:'f-o'}),
    S('text',{x:20,y:28,class:'lab'},'challenger wins'),S('text',{x:540,y:28,class:'lab','text-anchor':'end'},'champion wins'),S('text',{x:20,y:100,class:'tick'},'0%'),S('text',{x:540,y:100,class:'tick','text-anchor':'end'},'100%'))}
  draw(0);m.textContent='Choose a share and a duration, then press Run.';
  body('d-champ').append(pic,m,slider('Share for the challenger',.05,.5,.05,share,v=>Math.round(v*100)+'%',v=>share=v),slider('Days',1,14,1,days,v=>v+(v===1?' day':' days'),v=>days=v),row(btn('Run 600 comparisons',go)));
})();

/* five incidents: name the cause, then the first action */
(()=>{
  const cause=[['A new release','rel'],['Broken input data','data'],['Users behave differently','in'],['The outcome changed','out'],['Too much traffic','load']];
  const act=[['Roll back to the previous version','rel'],['Serve a fallback and alert the data owner','data'],['Move the threshold, then retrain','in'],['Train a challenger on recent outcomes','out'],['Add replicas','load']];
  const names=['Requests per minute','Slowest 5% take over','Inputs against training','Empty input fields','Last model release','Outcome'];
  const L=[
   ['Online payments, first evening of a festival sale. The fraud model blocks three times as many payments as usual.',['1.4 times normal','90 ms, normal','amounts far higher','0.1%, normal','6 weeks ago','confirmed fraud unchanged'],'in',{rel:'The last release was six weeks ago.',data:'Almost no fields are empty. The values are real, only different.',out:'Confirmed fraud is unchanged, so what counts as fraud is the same. The inputs moved.',load:'The service answers as fast as always.'},'People spend differently during a sale, and the model has rarely seen it.'],
   ['Food delivery. Since 14:10 the promised delivery times are far too short.',['normal','85 ms, normal','kitchen load differs','38%, was 0.2%','3 weeks ago','orders arrive late'],'data',{rel:'The model is three weeks old and was fine this morning.',in:'Look at the empty fields. Customers did not do that.',out:'Kitchens did not all change at 14:10.',load:'Traffic and speed are normal.'},'A field from another team went empty at once. That is a broken pipeline.'],
   ['Loan approvals. Since 11:00 only 12% of applicants are approved, before it was 40%.',['normal','110 ms, normal','no difference','0.1%, normal','today, 10:58','too early to know'],'rel',{data:'The inputs look complete and normal.',in:'The applicants look the same as before.',out:'Loan outcomes take months to show. This jump took minutes.',load:'Traffic is normal.'},'The inputs are the same and the model is new, so the release is the suspect.'],
   ['Video recommendations during a cricket final. Users report a spinning wheel.',['5 times normal','1800 ms, was 120 ms','no difference','0.1%, normal','2 weeks ago','clicks fall when pages load slowly'],'load',{rel:'Nothing was released for two weeks.',data:'The fields are complete.',in:'The inputs look the same, there are only more of them.',out:'Taste did not change. Pages load slowly.'},'Five times the traffic and slow answers: the model is fine, but there is too little of it.'],
   ['Credit cards. Over six months, more accepted customers fail to pay, although applications look as usual.',['normal','100 ms, normal','no difference','0.1%, normal','8 months ago','missed payments up by half'],'out',{rel:'The release was eight months ago, and the change is slow.',data:'The fields are complete.',in:'Applicants look the same as in training. What happens to them later has changed.',load:'Traffic is normal.'},'The same kind of applicant now behaves differently, for example after interest rates rose. The link between input and outcome changed.']];
  let i=0,stage=0,clean=0,miss=false;const m=say(),story=el('p',{}),tb=el('tbody'),tab=el('div',{},el('table',{style:'min-width:0;width:100%'},el('thead',{},el('tr',{},el('th',{text:'Signal'}),el('th',{text:'Now'}))),tb)),q=el('p',{class:'lab'}),opts=el('div',{class:'ctl'}),nx=btn('Next incident',()=>{if(i<L.length-1){i++}else{i=0;clean=0}show()});
  function show(){stage=0;miss=false;const[t,s]=L[i];story.textContent=`Incident ${i+1} of ${L.length}. ${t}`;tb.replaceChildren(...names.map((n,k)=>el('tr',{},el('td',{text:n}),el('td',{text:s[k]}))));nx.hidden=true;nx.textContent=i<L.length-1?'Next incident':'Start again';ask();m.textContent='Which signal is not normal?'}
  function ask(){const O=stage?act:cause;q.textContent=stage?'What do you do first?':'What is the cause?';opts.replaceChildren(...O.map(([t,k])=>btn(t,()=>answer(k),'btn quiet')))}
  function answer(k){if(stage>1)return;const[,,ok,no,why]=L[i];
    if(k!==ok){miss=true;m.textContent=stage?'That does not repair this cause. '+(k==='rel'?'An older model would meet the same problem.':k==='load'?'More copies would give the same answers.':k==='data'?'The data is not broken.':k==='in'?'The scores are not simply shifted here.':'Training takes too long, or would learn from the wrong data.'):'Not that. '+no[k];return}
    if(!stage){stage=1;ask();m.textContent='Right. '+why;return}
    stage=2;if(!miss)clean++;$$('button',opts).forEach(b=>b.disabled=true);nx.hidden=false;
    m.textContent={rel:'Right. Go back first, then find out why the new version differs.',data:'Right. Protect users now, and let the owner repair the field. Do not retrain on this data.',in:'Right. The threshold helps within minutes. A retrained model then has to beat the champion.',out:'Right. Only recent outcomes contain the new pattern. The new model starts as a challenger.',load:'Right. Autoscaling would have done this for you.'}[ok]+(i===L.length-1?` You solved ${clean} of ${L.length} incidents without a wrong step.`:'')}
  body('d-oncall').append(story,tab,q,opts,m,row(nx));show();
})();
