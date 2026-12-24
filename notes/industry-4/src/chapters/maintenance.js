/* life with Weibull shape k and mean 100 days; planned change costs 1, breakdown r */
const maGam=z=>{const g=[676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];z-=1;let x=.99999999999980993;g.forEach((v,i)=>x+=v/(z+i+1));const t=z+7.5;return Math.sqrt(2*Math.PI)*t**(z+.5)*Math.exp(-t)*x};
const maR=(t,k)=>Math.exp(-((t/(100/maGam(1+1/k)))**k));
const maRate=(T,k,r)=>{let A=0;const n=400;for(let i=0;i<n;i++)A+=(maR(i*T/n,k)+maR((i+1)*T/n,k))/2*T/n;const R=maR(T,k);return(R+r*(1-R))/A};
const maNever=r=>r/100;
/* risks of single machine days: many small, few large */
const maRisk=(()=>{const o=[];for(let i=0;i<1000;i++){const u=(i+.5)/1000;o.push(.85*u**9)}return o})();
const maTotal=(t,r)=>{let c=0,v=0,b=0;for(const p of maRisk){if(p>=t){c++;v++}else{c+=r*p;b+=p}}return{c,v,b}};
/* five machines, risk of each part; part .6, visit .4, breakdown 5 */
const maM=[['A',[.35,.05]],['B',[.18]],['C',[.15,.16,.14]],['D',[.6]],['E',[.11,.1]]];
const maGain=P=>Math.max(0,P.reduce((s,p)=>s+Math.max(0,5*p-.6),0)-.4);
if(typeof document!=='undefined'){
(()=>{let k=1,T=80;const r=5,m=say(),pic=svg(440,210,'Cost for each day against the age at which a part is changed');
  function draw(){const X=t=>44+t/250*386,Y=c=>176-Math.min(c,.12)/.12*160;let d='',b=[1/0,0];for(let t=8;t<=250;t+=3){const c=maRate(t,k,r);if(c<b[0])b=[c,t];d+=(d?'L':'M')+X(t).toFixed(1)+' '+Y(c).toFixed(1)}const c=maRate(T,k,r),nv=maNever(r);pic.replaceChildren(S('path',{d:'M44 10V176H434',class:'axis'}),S('path',{d:`M44 ${Y(nv)}H430`,class:'ln',style:'stroke-dasharray:4 5'}),S('text',{x:428,y:Y(nv)+20,class:'lab','text-anchor':'end'},'only after breakdowns'),S('path',{d,class:'c-b',style:'fill:none'}),S('circle',{cx:X(T),cy:Y(c),r:7,class:'f-o'}),...[0,100,200].map(t=>S('text',{x:X(t),y:196,class:'tick','text-anchor':'middle'},t+' days')));m.textContent=`Changing after ${T} days costs ${(100*c).toFixed(1)} in 100 days, waiting for breakdowns ${(100*nv).toFixed(1)}. `+(b[0]>=nv-1e-4?'No age is worth it here.':`Best after about ${b[1]} days.`)}
  body('d-age').append(row(choice('Failures',[['by chance',1],['some wear',2],['strong wear',4]],k,v=>{k=v;draw()})),pic,m,slider('Change after',10,250,5,T,v=>v+' d',v=>{T=v;draw()}));draw()})();
(()=>{let t=.5,r=5;const m=say(),pic=svg(440,200,'Cost against the limit for a visit');
  function draw(){const X=v=>44+v*386,L=[],mx=maTotal(0,r).c;for(let v=0;v<=1.001;v+=.02)L.push([v,maTotal(v,r).c]);const top=Math.max(...L.map(x=>x[1]),1),Y=c=>168-c/top*150,z=maTotal(t,r),b=maTotal(1/r,r).c;pic.replaceChildren(S('path',{d:'M44 10V168H434',class:'axis'}),S('path',{d:L.map(([v,c],i)=>(i?'L':'M')+X(v).toFixed(1)+' '+Y(c).toFixed(1)).join(''),class:'c-b',style:'fill:none'}),S('path',{d:`M${X(1/r)} 168V20`,class:'c-g',style:'stroke:var(--g);stroke-width:2;stroke-dasharray:4 5'}),S('circle',{cx:X(t),cy:Y(z.c),r:7,class:'f-o'}),...[0,.5,1].map(v=>S('text',{x:X(v),y:188,class:'tick','text-anchor':v===1?'end':'middle'},v*100+' %')));m.textContent=`Visits from ${(100*t).toFixed(0)} % risk on: ${z.v} visits, about ${z.b.toFixed(0)} breakdowns, cost ${z.c.toFixed(0)}. `+(Math.abs(t-1/r)<.011?'This is the best limit.':`With ${(100/r).toFixed(0)} % it would be ${b.toFixed(0)}.`)}
  body('d-limit').append(pic,m,slider('Visit from',0,1,.01,t,v=>(100*v).toFixed(0)+' %',v=>{t=v;draw()}),slider('Breakdown costs',2,20,1,r,v=>v+' ×',v=>{r=v;draw()}));draw()})();
(()=>{let A=[3],K=3;const m=say(),box=el('div',{});const val=a=>a.reduce((s,i)=>s+maGain(maM[i][1]),0),best=()=>[0,1,2,3,4].sort((a,b)=>maGain(maM[b][1])-maGain(maM[a][1])).slice(0,K);
  function draw(){box.replaceChildren(...maM.map(([n,P],i)=>{const on=A.includes(i),b=btn(`Machine ${n}:  ${P.map(p=>(100*p).toFixed(0)+' %').join(',  ')}`,()=>{if(on)A=A.filter(j=>j!==i);else if(A.length<K)A=[...A,i];draw()},on?'btn':'btn quiet');b.setAttribute('aria-pressed',on);b.style.cssText='display:block;width:100%;text-align:left;margin:6px 0';return b}));const v=val(A),b=val(best());m.textContent=`${A.length} of ${K} visits. Expected saving ${v.toFixed(2)}. `+(b-v<.001?'More is not possible today.':A.length<K?'There is room for another visit.':`Another choice saves ${b.toFixed(2)}.`)}
  body('d-tour').append(box,m,slider('Visits a day',1,5,1,K,String,v=>{K=v;A=A.slice(0,K);draw()}),row(btn('Best choice',()=>{A=best().filter(i=>maGain(maM[i][1])>0);draw()},'btn quiet')));draw()})();
const K=['after a breakdown','by the calendar','by condition','by forecast'];
vQuiz('d-kind',[
 ['A bulb is replaced when it is dark.',K,0,'For cheap things without consequences this is right.'],
 ['The car goes to the garage every 15 000 km.',K,1,'Kilometres are a kind of calendar.'],
 ['Before a long trip you look at tyres and oil.',K,2,'You look at the present state.'],
 ['A program says: this bearing will probably fail within 48 hours.',K,3,'It says something about the future.'],
 ['The brake pads are changed when they are thinner than 3 mm.',K,2,'A measurement against a limit.'],
 ['The filter is changed on the first of each month.',K,1,'Whether it is dirty or not.']],'Which kind of maintenance is it?','What triggers the work?');
}
if(typeof module!=='undefined')module.exports={maR,maRate,maNever,maTotal,maGain,maM,maRisk};
