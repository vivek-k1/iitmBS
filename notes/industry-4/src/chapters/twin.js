/* two machines in a row, exponential times with mean 1, b places between them: share of the full speed */
const twLine=b=>(b+2)/(b+3);
const twSim=(b,n,seed)=>{const R=rnd2(seed);const D1=[],D2=[];let f2=0;let f1=0;for(let i=0;i<n;i++){const s=i?D1[i-1]:0,fin=s-Math.log(1-R());const free=i-b-1>=0?D2[i-b-1]:0;D1.push(Math.max(fin,free));D2.push(Math.max(D1[i],i?D2[i-1]:0)-Math.log(1-R()))}return n/D2[n-1]};
const rnd2=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
/* what has to be ordered: [name, needed for one product, in stock] */
const twNet=(n,q,stock)=>Math.max(0,n*q-stock);
/* a pump whose filter clogs: wear grows every hour, damage counts hours above the limit */
const twSync=(kind,look)=>{const real=[],seen=[],R=rnd2(3);let w=0,s=0,bad=0;for(let t=0;t<=48;t++){w+=.045+(t>20?.03:0)+.02*R();if(kind==='twin')s=w;else if(kind==='shadow')s=w;else if(t%24===0)s=w;const act=kind==='twin'?s>=1:t%look===0&&s>=1;if(act){w=0;s=0}if(w>1)bad++;real.push(w);seen.push(s)}return{real,seen,bad}};
if(typeof document!=='undefined'){
const W=['Digitization','Digitalization','Transformation','Automation'];
vQuiz('d-words',[
 ['A paper drawing is redrawn as a CAD file.',W,0,'Paper becomes data. Nothing else changes.'],
 ['A car wash on a belt sprays and dries every car in the same way.',W,3,'A fixed sequence, without data about the car.'],
 ['Leave requests travel through a workflow with approvals instead of a folder.',W,1,'A process now runs differently.'],
 ['A maker of compressors sells compressed air by the cubic metre instead of machines.',W,2,'The business itself has changed.'],
 ['Invoices are scanned.',W,0,'Only the form changes.'],
 ['A daily sales report is made automatically from data that is already digital.',W,1,'Nothing is converted. A process is improved.'],
 ['A robot paints unlit halls full of identical doors.',W,3,'Without people, but always the same.'],
 ['A sensor reports a fault, and the repair order is written by itself.',W,1,'Data triggers the next step of a process.']],'Which word fits?','Ask: is a document changed, a process, the whole business, or does a machine just repeat itself?');
(()=>{let c=2,tag=false;const B=['A','A','B','A','C','B','A','A','C','B','A','B'],m=say(),pic=svg(440,150,'Twelve cars and their colours');
  function draw(){const O=[...B];for(let i=0;i<c;i++)O.splice((i*5+2)%12,0,O.splice((i*7+4)%12,1)[0]);const P=tag?O:B,K={A:'f-b',B:'f-o',C:'f-g'};let bad=0;pic.replaceChildren(S('text',{x:4,y:22,class:'tick'},'order now on the belt'),S('text',{x:4,y:92,class:'tick'},'painted'));O.forEach((o,i)=>{const x=6+i*36,no=P[i]!==o;bad+=no;pic.append(S('rect',{x,y:32,width:30,height:26,rx:4,class:K[o],style:'fill-opacity:.65'}),S('text',{x:x+15,y:51,class:'lab','text-anchor':'middle'},o),S('rect',{x,y:102,width:30,height:26,rx:4,class:K[P[i]],style:`fill-opacity:${no?.25:.65}`}),S('text',{x:x+15,y:121,class:'lab','text-anchor':'middle',style:no?'fill:var(--r)':''},no?'✗':P[i]))});
    m.textContent=tag?'Every car carries a tag. The robot reads it and paints what is needed. No mistake, however often the order changes.':`The robot follows the list from the morning. ${bad} of 12 cars get the wrong colour.`}
  body('d-paint').append(row(choice('Robot',[['fixed list',false],['reads a tag',true]],tag,v=>{tag=v;draw()})),pic,m,slider('Changes',0,6,1,c,String,v=>{c=v;draw()}));draw()})();
(()=>{let n=10;const L=[['frame',1,10],['wheel',2,60],['tyre',2,30],['bolt',12,200]],m=say(),tb=el('table',{style:'min-width:0;width:100%'});
  function draw(){tb.replaceChildren(el('thead',{},el('tr',{},...['Part','Needed','In stock','Order'].map(t=>el('th',{text:t})))),el('tbody',{},...L.map(([a,q,s])=>el('tr',{},el('td',{text:a}),el('td',{text:String(n*q)}),el('td',{text:String(s)}),el('td',{},el('b',{text:String(twNet(n,q,s))}))))));const k=L.filter(([a,q,s])=>twNet(n,q,s)>0).length;m.textContent=k?`For ${n} bicycles, ${k} of 4 parts have to be ordered.`:`For ${n} bicycles, everything is there.`}
  body('d-mrp').append(slider('Bicycles',5,100,5,n,String,v=>{n=v;draw()}),el('div',{},tb),m);draw()})();
(()=>{let b=1;const m=say(),pic=svg(440,200,'Speed of the line for different buffers');
  function draw(){const X=i=>50+i*36,Y=v=>160-(v-.5)*280;pic.replaceChildren(S('path',{d:'M36 14V160H430',class:'axis'}));[.5,.75,1].forEach(v=>pic.append(S('text',{x:32,y:Y(v)+5,class:'tick','text-anchor':'end'},(100*v)+'')));for(let i=0;i<=10;i++)pic.append(S('circle',{cx:X(i),cy:Y(twLine(i)),r:i===b?8:4.5,class:i===b?'f-o':'f-b'}),S('text',{x:X(i),y:180,class:'tick','text-anchor':'middle'},String(i)));m.textContent=`${b} place${b===1?'':'s'} between the machines: the line reaches ${(100*twLine(b)).toFixed(0)} % of the speed of a single machine.`}
  const sim=say();body('d-buffer').append(pic,m,slider('Places',0,10,1,b,String,v=>{b=v;sim.textContent='';draw()}),row(btn('Simulate 20 000 parts',()=>{sim.textContent=`The simulation gives ${(100*twSim(b,20000,Math.floor(Math.random()*1e6))).toFixed(1)} %.`})),sim);draw()})();
(()=>{let k='model',l=12;const m=say(),pic=svg(440,190,'Real wear and what the computer believes'),T={model:'Model: somebody measures once a day and types it in.',shadow:'Shadow: the data arrive by themselves, but a person has to look and act.',twin:'Twin: the data arrive by themselves, and it cleans the filter by itself.'};
  function draw(){const r=twSync(k,l),X=t=>34+t*8.2,Y=v=>160-v*72;pic.replaceChildren(S('path',{d:'M34 8V160H432',class:'axis'}),S('path',{d:`M34 ${Y(1)}H432`,class:'ln',style:'stroke-dasharray:4 5'}),S('text',{x:430,y:Y(1)-6,class:'tick','text-anchor':'end'},'limit'),S('path',{d:'M'+r.real.map((v,t)=>`${X(t)} ${Y(v).toFixed(1)}`).join('L'),class:'c-b'}),S('path',{d:'M'+r.seen.map((v,t)=>`${X(t)} ${Y(v).toFixed(1)}`).join('L'),class:'c-truth',style:'stroke:var(--o)'}),S('text',{x:233,y:182,class:'tick','text-anchor':'middle'},'48 hours'));m.textContent=`${T[k]} The pump ran ${r.bad} hour${r.bad===1?'':'s'} beyond the limit.`}
  const s=slider('Look every',4,24,4,l,v=>v+' h',v=>{l=v;draw()});body('d-sync').append(row(choice('Kind',[['model','model'],['shadow','shadow'],['twin','twin']],k,v=>{k=v;s.style.visibility=v==='twin'?'hidden':'';draw()})),pic,m,s);draw()})();
}
if(typeof module!=='undefined')module.exports={twLine,twSim,twNet,twSync};
