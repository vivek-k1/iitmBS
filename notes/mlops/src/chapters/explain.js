const eCdf=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p};
const eV={'':20,I:50,D:10,J:30,ID:25,IJ:65,DJ:20,IDJ:40},eKey=s=>[...'IDJ'].filter(c=>s.includes(c)).join('');
const ePerm=a=>a.length<2?[a]:a.flatMap((x,i)=>ePerm([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
/* exact Shapley values of f for case x against the average z */
function eShap(f,x,z){const n=x.length,P=ePerm([...Array(n).keys()]),o=Array(n).fill(0);for(const p of P){const c=[...z];let a=f(c);for(const i of p){c[i]=x[i];const b=f(c);o[i]+=(b-a)/P.length;a=b}}return o}
/* loan model: income in thousands, debts in thousands, years in the job */
const eLoan=([i,d,j])=>.45+.09*(i-3)+.025*(j-4)-.02*(d-8)*(i<3?1.8:1);
const eBox=x=>1/(1+Math.exp(-3*Math.sin(3*x)));
function eLime(x0,w,n,rnd){const P=Array.from({length:n},()=>{const x=rnd()*3;return[x,eBox(x),Math.exp(-((x-x0)**2)/(2*w*w))]});let s=0,mx=0,my=0;for(const[x,y,k]of P){s+=k;mx+=k*x;my+=k*y}mx/=s;my/=s;let a=0,b=0;for(const[x,y,k]of P){a+=k*(x-mx)*(y-my);b+=k*(x-mx)**2}const m=b>1e-12?a/b:0;return{P,m,c:my-m*mx}}
/* real sign of strength 1.6 and a mark that fits with probability c */
function eShort(c,on){const d=1.6,l=on?Math.log(c/(1-c)):0,g=eCdf((d*d/2+l)/d),h=eCdf((d*d/2-l)/d),sg=d*(.7979*Math.exp(-d*d/8)+d/2*(1-2*eCdf(-d/2)));return{home:c*g+(1-c)*h,away:(g+h)/2,mark:Math.abs(l)/(Math.abs(l)+sg)}}
if(typeof document!=='undefined'){
(()=>{
  const N={I:'High income',D:'Large debts',J:'Long in the job'},C={I:'f-b',D:'f-o',J:'f-g'};let s='',seen=[],parts=[];const m=say(),W=620,pic=svg(W,120,'Chance of a loan after each step'),tb=el('div',{});
  const b=Object.keys(N).map(k=>btn(N[k],()=>{const a=eV[eKey(s)];s+=k;parts.push([k,eV[eKey(s)]-a]);if(s.length===3&&!seen.some(o=>o.s===s))seen.push({s,p:Object.fromEntries(parts)});draw()},'btn quiet'));
  const pt=v=>(v>0?'+':'')+neg(v,Number.isInteger(v)?0:1);
  function draw(){b.forEach((x,i)=>x.disabled=s.includes('IDJ'[i]));const X=v=>20+v*7.6;pic.replaceChildren(S('path',{d:`M20 88H${X(75)}`,class:'axis'}));[0,25,50,75].forEach(v=>pic.append(S('text',{x:X(v),y:108,class:'tick','text-anchor':'middle'},v+'%')));let a=20;pic.append(S('path',{d:`M${X(20)} 6V88`,class:'ln','stroke-dasharray':'4 4'}));parts.forEach(([k,v],i)=>{pic.append(S('rect',{x:X(Math.min(a,a+v)),y:10+i*26,width:Math.max(2,Math.abs(v)*7.6),height:20,class:C[k]}));a+=v});
    m.textContent=!s?'The bank knows nothing yet: 20%.':parts.map(([k,v])=>`${N[k]}: ${pt(v)}`).join('. ')+`. Now ${a}%.`+(s.length===3?' Whatever the order, the end is always 40%.':'');
    tb.replaceChildren();if(seen.length){const mean=k=>seen.reduce((t,o)=>t+o.p[k],0)/seen.length;tb.append(el('table',{style:'min-width:0;width:100%'},el('thead',{},el('tr',{},el('th',{text:'Order'}),...['Income','Debts','Job'].map(t=>el('th',{text:t})))),el('tbody',{},...seen.map(o=>el('tr',{},el('td',{text:[...o.s].map(k=>({I:'income',D:'debts',J:'job'})[k]).join(', ')}),...['I','D','J'].map(k=>el('td',{text:pt(o.p[k])})))),el('tr',{},el('td',{text:seen.length===6?'Average = Shapley value':`Average of ${seen.length}`}),...['I','D','J'].map(k=>el('td',{text:pt(mean(k))}))))))}}
  body('d-order').append(row(...b),pic,m,row(btn('New order',()=>{s='';parts=[];draw()},'btn quiet'),btn('All six orders',()=>{seen=ePerm([...'IDJ']).map(p=>{let q='',o={};for(const k of p){const a=eV[eKey(q)];q+=k;o[k]=eV[eKey(q)]-a}return{s:q,p:o}});s='';parts=[];draw()},'btn quiet')),tb);draw();
})();
(()=>{
  const z=[3,8,4],x=[2,15,8],m=say(),W=620,H=210,pic=svg(W,H,'Parts from the average to the prediction'),f=v=>Math.max(0,Math.min(1,eLoan(v))),N=['Income','Debts','Years in job'];
  function draw(){const p=eShap(f,x,z),X=v=>130+v*460;let a=f(z);pic.replaceChildren(S('path',{d:`M130 ${H-34}H590`,class:'axis'}));[0,.25,.5,.75,1].forEach(v=>pic.append(S('text',{x:X(v),y:H-14,class:'tick','text-anchor':'middle'},Math.round(v*100)+'%')));pic.append(S('text',{x:4,y:26,class:'lab'},'Average'),S('circle',{cx:X(a),cy:22,r:7,class:'f-g'}));p.forEach((v,i)=>{const y=40+i*34;pic.append(S('text',{x:4,y:y+18,class:'lab'},N[i]),S('path',{d:`M${X(a)} ${y-10}V${y+4}`,class:'ln'}),S('rect',{x:X(Math.min(a,a+v)),y:y+3,width:Math.max(2,Math.abs(v)*460),height:20,class:v<0?'f-o':'f-b'}));a+=v});pic.append(S('path',{d:`M${X(a)} 132V${H-34}`,class:'axis','stroke-width':3}));
    const g=p.map(v=>(v>=0?'+':'')+neg(v*100,1)),k=p.reduce((b,v,i)=>Math.abs(v)>Math.abs(p[b])?i:b,0);m.textContent=`${neg(f(z)*100,1)} ${g.map(t=>t[0]==='+'?'+ '+t.slice(1):'− '+t.slice(1)).join(' ')} = ${neg(f(x)*100,1)} per cent. `+(Math.abs(p[k])<.0005?'This is exactly the average customer.':`The largest part comes from: ${N[k].toLowerCase()}.`)}
  body('d-water').append(pic,m,slider('Income, in thousands',1,6,.5,x[0],v=>v.toFixed(1),v=>{x[0]=v;draw()}),slider('Debts, in thousands',0,25,1,x[1],v=>String(v),v=>{x[1]=v;draw()}),slider('Years in the job',0,15,1,x[2],v=>String(v),v=>{x[2]=v;draw()}));draw();
})();
(()=>{
  let x0=1,w=.3,sd=1;const m=say(),W=620,H=240,pic=svg(W,H,'Black box curve, weighted copies and fitted line'),X=v=>14+v*197,Y=v=>H-26-v*(H-56);
  const rnd=()=>{let a=sd*7919;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
  function draw(){const L=eLime(x0,w,25,rnd()),R=Array.from({length:200},()=>eLime(x0,w,25,Math.random).m),mu=R.reduce((a,b)=>a+b,0)/200,dv=Math.sqrt(R.reduce((a,b)=>a+(b-mu)**2,0)/200),tr=(eBox(x0+.001)-eBox(x0-.001))/.002;let d='';for(let x=0;x<=3.0001;x+=.03)d+=`${d?'L':'M'}${X(x).toFixed(1)} ${Y(eBox(x)).toFixed(1)}`;pic.replaceChildren(S('path',{d:`M14 ${H-26}H${W-10}`,class:'axis'}),S('path',{d,class:'c-b'}));L.P.forEach(([x,y,k])=>pic.append(S('circle',{cx:X(x),cy:Y(y),r:2+4*k,class:'f-g',opacity:.35+.6*k})));const h=Math.min(1,Math.max(.35,w*1.6)),a=Math.max(0,x0-h),b=Math.min(3,x0+h),cl=v=>Math.max(-.12,Math.min(1.12,v));let q='';for(let i=0;i<=20;i++){const x=a+(b-a)*i/20,y=L.m*x+L.c;if(y===cl(y))q+=`${q?'L':'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`}pic.append(S('path',{d:q,class:'c-o','stroke-width':3.5}),S('circle',{cx:X(x0),cy:Y(eBox(x0)),r:8,class:'f-o'}));
    m.textContent=`Slope of the orange line: ${neg(L.m)}. Slope of the curve at our point: ${neg(tr)}. In 200 repetitions the line varies by about ±${dv.toFixed(2)}. `+(dv>.25*Math.max(Math.abs(tr),.6)?'Too few copies are near enough, so the result is shaky.':Math.abs(mu-tr)>.25*Math.max(Math.abs(tr),.6)?'The curve bends within the neighbourhood, so the line misses the slope at our place.':'Near enough for this place, with enough copies.')}
  body('d-lime').append(pic,el('p',{class:'lab',text:'Blue: black box. Green: copies, larger if they count more. Orange: explanation.'}),m,slider('Our case',.1,2.9,.05,x0,v=>v.toFixed(2),v=>{x0=v;draw()}),slider('Width of the neighbourhood',.05,1.5,.05,w,v=>v.toFixed(2),v=>{w=v;draw()}),row(btn('New random copies',()=>{sd++;draw()},'btn quiet')));draw();
})();
(()=>{
  let c=.9,on=true;const m=say(),W=620,pic=svg(W,170,'Accuracy at home and elsewhere, share of the ward mark');
  function draw(){const r=eShort(c,on);pic.replaceChildren();[['Our hospital',r.home,'f-b'],['Other hospital',r.away,'f-o'],['Part of the mark',r.mark,'f-g']].forEach(([t,v,k],i)=>{const y=10+i*54,w=v*380;pic.append(S('text',{x:4,y:y+24,class:'lab'},t),S('rect',{x:160,y,width:Math.max(1,w),height:36,class:k}),S('text',{x:168+w,y:y+24,class:'tick'},Math.round(v*100)+'%'))});
    m.textContent=on?(c<.55?'The mark says nothing here, and the program looks only at the lungs.':`At home ${(r.home*100).toFixed(1)}% are right, elsewhere ${(r.away*100).toFixed(1)}%. ${Math.round(r.mark*100)}% of the explanation goes to the mark. `+(r.away<.75?'Without the mark it would be 78.8% everywhere.':'The trap is still small.')):'The mark is covered. Now 78.8% are right in every hospital: less impressive at home, and honest.'}
  body('d-short').append(pic,m,slider('How often the ward fits at home',.5,.95,.05,c,v=>Math.round(v*100)+'%',v=>{c=v;draw()}),row(choice('Mark',[['Mark visible',true],['Mark covered',false]],on,v=>{on=v;draw()})));draw();
})();
}
if(typeof module!=='undefined')module.exports={eShap,eLoan,eLime,eShort,eV,eKey};
