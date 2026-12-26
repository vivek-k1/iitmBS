/* What is missing? */
vQuiz('d-lens',[
 ['A fridge that orders milk by itself. It works, it is affordable. Buyers switch the function off after a week.',['Desirability','Feasibility','Viability'],0,'Nobody had the problem.'],
 ['A free app for lost pets. 80,000 people love it. The two founders pay for the server from their savings.',['Desirability','Feasibility','Viability'],2,'Loved and working, but nobody pays.'],
 ['A battery that charges in one minute and lasts a month. Everybody would buy it.',['Desirability','Feasibility','Viability'],1,'So far nobody can build it.'],
 ['Delivery of a single banana in ten minutes for 5 rupees. Customers are delighted, each trip costs 40.',['Desirability','Feasibility','Viability'],2,'With each order the loss grows.'],
 ['An umbrella with a built-in radio. Cheap to make, good profit on each one. Nine have been sold.',['Desirability','Feasibility','Viability'],0,'The calculation was right, only the buyers are missing.'],
 ['A village wants a video consultation with a doctor. The money is there. The network fails every afternoon.',['Desirability','Feasibility','Viability'],1,'At this place it does not work yet. Perhaps a telephone would be enough.']],
 'Do they want it, can it be done, does it pay for itself?','Look at what the story says about the other two. They are fine.');
/* From when does it pay for itself? */
(()=>{
  let F=9000,p=20,v=2;const m=say(),pic=svg(400,200,'Income and costs by number of customers');
  function draw(){const mx=1200,top=30000,X=n=>46+n/mx*340,Y=y=>160-Math.min(y,top)/top*140,line=(a,b,c)=>{const nEnd=b>0?Math.min(mx,(top-a)/b):mx;return S('path',{d:`M${X(0)} ${Y(a)}L${X(nEnd)} ${Y(a+b*nEnd)}`,stroke:c,'stroke-width':2.5})},n=p>v?F/(p-v):Infinity;
    pic.replaceChildren(S('path',{class:'axis',d:'M46 14V160H388'}),line(F,v,'var(--o)'),line(0,p,'var(--b)'),...(n<=mx&&n*p<=top?[S('path',{d:`M${X(n)} ${Y(n*p)}V160`,stroke:'var(--ink)','stroke-dasharray':'4 4'}),S('circle',{cx:X(n),cy:Y(n*p),r:5,fill:'var(--ink)'})]:[]),...[0,400,800,1200].map(k=>S('text',{x:X(k),y:182,'text-anchor':k===1200?'end':'middle',class:'tick'},k)),S('text',{x:52,y:24,class:'tick'},'rupees'));
    m.textContent=p<=v?`Each customer pays ${p} and costs ${v}. ${p===v?'Nothing remains, however many there are.':'The more come, the larger the loss.'}`:`From ${Math.ceil(n).toLocaleString('en')} customers on it pays for itself. ${p-v} ${p-v===1?'rupee remains':'rupees remain'} from each one. That is ${Math.ceil(n/40)} ${Math.ceil(n/40)===1?'hostel':'hostels'} with 40 rooms, if everybody takes part.`}
  body('d-even').append(el('div',{style:'max-width:540px'},pic),el('p',{style:'margin:2px 0 8px;font-size:.95rem',text:'Blue: income. Orange: costs.'}),slider('Fixed costs a month',1000,20000,500,F,x=>x.toLocaleString('en'),x=>{F=x;draw()}),slider('Price per customer',0,60,1,p,x=>String(x),x=>{p=x;draw()}),slider('Costs per customer',0,30,1,v,x=>String(x),x=>{v=x;draw()}),m);draw();
})();
/* 260 ideas, two places */
(()=>{
  const N=260,H=520,RUN=300;let k=60;const m=say(),pic=svg(400,190,'How good the two chosen ideas are, by number of ideas in the second round');
  // time budget H hours: first look 1 h each (noise 1.0), rest of the time shared among the k best; noise falls with the root of the hours
  const sim=k=>{const R=rnd(41),g=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.2832*R());let hit=0;for(let r=0;r<RUN;r++){const I=Array.from({length:N},()=>{const q=g();return{q,a:q+1.2*g()}}).sort((x,y)=>y.a-x.a),S1=I.slice(0,k),h=(H-N)/k;S1.forEach(x=>{const s=1.2/Math.sqrt(h);x.b=(x.a/1.44+(x.q+s*g())/(s*s))/(1/1.44+1/(s*s))});S1.sort((x,y)=>y.b-x.b);const best=[...I].sort((x,y)=>y.q-x.q).slice(0,10);hit+=S1.slice(0,2).filter(x=>best.includes(x)).length}return hit/RUN/2};
  const KS=[2,5,10,20,30,40,60,90,130,180,260],V=KS.map(sim);let i=KS.indexOf(60);
  function draw(){const X=j=>40+j*31.5,Y=v=>150-v*130;pic.replaceChildren(S('path',{class:'axis',d:'M34 14V150H388'}),...V.map((v,j)=>S('rect',{x:X(j)-1,y:Y(v),width:22,height:150-Y(v),class:j===i?'f-o':'f-b','fill-opacity':j===i?1:.55})),...KS.map((q,j)=>j%2===0?S('text',{x:X(j)+10,y:170,'text-anchor':'middle',class:'tick'},q):null).filter(Boolean));
    const q=KS[i],h=(H-N)/q,b=V.indexOf(Math.max(...V));m.textContent=`One hour for each of the 260 plans. ${q} go on to the second round, and ${h>=10?Math.round(h):h.toFixed(1)} hours remain for each. In ${Math.round(V[i]*100)} of 100 cases a chosen plan belongs to the ten best. `+(Math.abs(V[i]-V[b])<.035?'Better is hardly possible with this time.':i<b?'You threw out many good ones after the first quick look.':'You let so many through that little time remained for a thorough look.')}
  body('d-sieve').append(el('div',{style:'max-width:540px'},pic),slider('In the second round',0,KS.length-1,1,i,j=>String(KS[j]),j=>{i=j;draw()}),m);draw();
})();
