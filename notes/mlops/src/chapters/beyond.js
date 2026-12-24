/* eight devices, each with its best place c, strength a and number of examples n */
const bPrng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function bDev(diff){const r=bPrng(11);return Array.from({length:8},(_,i)=>{const w=i*Math.PI/4+.3,d=diff?.24+.1*r():.03;return{c:[.62+d*Math.cos(w)*1.15,.42+d*Math.sin(w)],a:i<4?1:.12,n:20+Math.round(60*r())}})}
const bBest=D=>[0,1].map(j=>D.reduce((s,d)=>s+d.n*d.a*d.c[j],0)/D.reduce((s,d)=>s+d.n*d.a,0));
function bRound(w,D,E,pick){const G=pick||D,n=G.reduce((s,d)=>s+d.n,0);return[0,1].map(j=>G.reduce((s,d)=>s+d.n*(d.c[j]+(1-.3*d.a)**E*(w[j]-d.c[j])),0)/n)}
const bLap=(b,r)=>{const u=r()-.5;return-b*Math.sign(u)*Math.log(1-2*Math.abs(u)+1e-15)};
const bShare=(d,p,rare)=>(1-rare)*(1-(1-p)**d)+rare*(1-(1-.02)**d);
if(typeof document!=='undefined'){
(()=>{
  let diff=true,E=1,all=true,D=bDev(true),P=[[.06,.9]];const m=say(),W=620,H=330,pic=svg(W,H,'Path of the common model towards the best place'),X=v=>14+v*592,Y=v=>H-14-v*(H-28);
  function draw(){const b=bBest(D),w=P[P.length-1],gap=Math.hypot(w[0]-b[0],w[1]-b[1]);pic.replaceChildren(S('rect',{x:2,y:2,width:W-4,height:H-4,class:'ln',fill:'none'}));D.forEach(d=>pic.append(S('circle',{cx:X(d.c[0]),cy:Y(d.c[1]),r:4+d.n/14,class:'f-o',opacity:d.a<1?.5:1})));pic.append(S('circle',{cx:X(b[0]),cy:Y(b[1]),r:14,class:'c-truth',fill:'none','stroke-width':3,style:'stroke:var(--g)'}),S('path',{d:'M'+P.map(p=>X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('L'),class:'c-b'}));P.forEach((p,i)=>pic.append(S('circle',{cx:X(p[0]),cy:Y(p[1]),r:i===P.length-1?7:3,class:'f-b'})));
    const k=P.length-1;m.textContent=`${k} ${k===1?'round':'rounds'} so far. Distance to the best place: ${gap.toFixed(2)}. `+(k===0?'Start with one round.':gap<.035?'The common model has arrived, and no phone has shown its data.':k>=15&&all?(E>=10&&diff?'It has stopped beside the goal. With many steps, each phone runs to its own best place.':'It is still on its way. Few steps mean many rounds.'):k>=15?'With only three phones in each round, the path trembles.':'More rounds.')}
  const go=n=>()=>{for(let i=0;i<n;i++){const G=all?null:[...D].sort(()=>Math.random()-.5).slice(0,3);P.push(bRound(P[P.length-1],D,E,G))}if(P.length>200)P=P.slice(-200);draw()},re=()=>{D=bDev(diff);P=[[.06,.9]];draw()};
  body('d-fed').append(pic,m,row(btn('One round',go(1)),btn('Ten rounds',go(10),'btn quiet'),btn('Start again',re,'btn quiet')),el('p',{class:'lab',text:'Training steps on each phone per round'}),row(choice('Steps',[['1',1],['3',3],['10',10],['50',50]],E,v=>{E=v;re()})),el('p',{class:'lab',text:'Data on the phones, and who takes part'}),row(choice('Data',[['Different',true],['Alike',false]],diff,v=>{diff=v;re()}),choice('Phones',[['All 8',true],['3 at random',false]],all,v=>{all=v;re()})));draw();
})();
(()=>{
  let V,M,open=false;const m=say(),tb=el('div',{}),neu=()=>{V=[0,0,0].map(()=>1+Math.floor(Math.random()*20));M=[0,0,0].map(()=>Math.floor(Math.random()*199)-99);draw()},sg=v=>v<0?'− '+(-v):'+ '+v;
  function draw(){const[a,b,c]=M,K=[[a,b],[-a,c],[-b,-c]],s=V.map((v,i)=>v+K[i][0]+K[i][1]);tb.replaceChildren(el('table',{style:'min-width:0;width:100%'},el('thead',{},el('tr',{},...['Phone','Own number','Masks','The server sees'].map(t=>el('th',{text:t})))),el('tbody',{},...V.map((v,i)=>el('tr',{},el('td',{text:'ABC'[i]}),el('td',{text:open?String(v):'hidden'}),el('td',{text:open?sg(K[i][0])+' '+sg(K[i][1]):'hidden'}),el('td',{text:neg(s[i],0)}))),el('tr',{},el('td',{text:'Sum'}),el('td',{text:open?String(V[0]+V[1]+V[2]):''}),el('td',{text:open?'0':''}),el('td',{text:String(s[0]+s[1]+s[2])})))));
    m.textContent=open?'Each mask appears once with plus and once with minus. So the sum is right, and no single number was sent openly.':`The server knows the sum ${s[0]+s[1]+s[2]} and nothing about the single phones. Which number does phone A have?`}
  body('d-mask').append(tb,m,row(btn('Show what is hidden',()=>{open=!open;draw()}),btn('New numbers',neu,'btn quiet')),el('p',{class:'lab',text:'If one phone drops out, its masks no longer cancel. Real methods have a repair for this.'}));neu();
})();
(()=>{
  let e=.5;const m=say(),W=620,H=210,pic=svg(W,H,'Published numbers without and with the neighbour'),lo=25,hi=56,X=v=>20+(v-lo)/(hi-lo)*580;
  function draw(){const top=e/2,Y=v=>H-40-v/top*(H-70),line=c=>{let d='';for(let x=lo;x<=hi+.001;x+=.1)d+=`${d?'L':'M'}${X(x).toFixed(1)} ${Y(e/2*Math.exp(-e*Math.abs(x-c))).toFixed(1)}`;return d};pic.replaceChildren(S('path',{d:`M20 ${H-40}H600`,class:'axis'}));[30,40,50].forEach(v=>pic.append(S('text',{x:X(v),y:H-22,class:'tick','text-anchor':'middle'},v)));pic.append(S('path',{d:line(40),class:'c-b'}),S('path',{d:line(41),class:'c-o'}),S('text',{x:W/2,y:H-4,class:'lab','text-anchor':'middle'},'published number'));
    const q=1-.5*Math.exp(-e/2),sd=Math.SQRT2/e;m.textContent=`The number is off by about ±${sd<1?sd.toFixed(1):sd.toFixed(sd<10?1:0)}. Somebody who sees it guesses right about the neighbour in ${(q*100).toFixed(0)} of 100 cases. `+(e<=.3?'This is hardly better than tossing a coin, but the number is rough.':e>=2?'The number is exact, but the neighbour is badly protected.':'A compromise: some protection, some accuracy.')}
  body('d-dp').append(pic,el('p',{class:'lab',text:'Blue: the neighbour is healthy, 40 ill. Orange: he is ill, 41.'}),m,slider('Budget ε',.1,3,.1,e,v=>v.toFixed(1),v=>{e=v;draw()}));draw();
})();
(()=>{
  let p=.3,rare=.1,d=7;const m=say(),W=620,H=210,pic=svg(W,H,'Share of devices with the new model'),X=t=>54+t/60*550,Y=v=>H-40-v*(H-58);
  function draw(){let q='';for(let t=0;t<=60;t++)q+=`${q?'L':'M'}${X(t).toFixed(1)} ${Y(bShare(t,p,rare)).toFixed(1)}`;const v=bShare(d,p,rare);let t99=0;while(bShare(t99,p,rare)<.99&&t99<999)t99++;pic.replaceChildren(S('path',{d:`M54 12V${H-40}H${W-10}`,class:'axis'}));[0,.5,1].forEach(z=>pic.append(S('text',{x:48,y:Y(z)+4,class:'tick','text-anchor':'end'},Math.round(z*100)+'%')));[0,20,40,60].forEach(t=>pic.append(S('text',{x:X(t),y:H-22,class:'tick','text-anchor':t===60?'end':'middle'},t)));pic.append(S('path',{d:q,class:'c-b'}),S('circle',{cx:X(d),cy:Y(v),r:7,class:'f-o'}),S('text',{x:W/2,y:H-4,class:'lab','text-anchor':'middle'},'days after the release'));
    m.textContent=`After ${d} ${d===1?'day':'days'}, ${(v*100).toFixed(1)}% have the new model. Of a million devices, ${(Math.round((1-v)*1e4)/10).toFixed(1)} thousand still use the old one. Until 99% have it, ${t99} days go by.`}
  body('d-fleet').append(pic,m,slider('Day',1,60,1,d,v=>String(v),v=>{d=v;draw()}),slider('Online each day',.1,.9,.1,p,v=>Math.round(v*100)+'%',v=>{p=v;draw()}),slider('Hardly ever switched on',0,.3,.05,rare,v=>Math.round(v*100)+'%',v=>{rare=v;draw()}));draw();
})();
}
if(typeof module!=='undefined')module.exports={bDev,bBest,bRound,bLap,bShare};
