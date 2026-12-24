const nwZ=[[.8,.842],[.85,1.036],[.9,1.282],[.95,1.645],[.98,2.054],[.99,2.326]];
const nwSafe=(z,sd,days)=>z*sd*Math.sqrt(days);
/* n shops, deviation sd each, correlation r: deviation of the sum */
const nwPool=(n,sd,r)=>sd*Math.sqrt(Math.max(0,n+n*(n-1)*r));
/* chain: each level forecasts with the mean of the last p orders it sees and fills up to (L+1) forecasts */
const nwChain=(D,{p=5,L=2,share=false}={})=>{const O=[D];for(let k=0;k<4;k++){const I=O[k],F=share?D:I,q=[];const m=t=>{const a=F.slice(Math.max(0,t-p+1),t+1);return a.reduce((x,y)=>x+y,0)/a.length};for(let t=0;t<D.length;t++)q.push(t?Math.max(0,(share?D:I)[t]+(L+1)*(m(t)-m(t-1))):I[0]);O.push(q)}return O};
const nwSd=a=>{const b=a.slice(10),m=b.reduce((x,y)=>x+y,0)/b.length;return Math.sqrt(b.reduce((s,x)=>s+(x-m)**2,0)/b.length)};
if(typeof document!=='undefined'){
const norm=R=>Math.sqrt(-2*Math.log(R()+1e-12))*Math.cos(2*Math.PI*R());
(()=>{let L=4,sd=6,i=3;const d=20,m=say(),pic=svg(440,200,'Stock from order to delivery, twenty possible courses');
  function draw(){const[p,z]=nwZ[i],ss=nwSafe(z,sd,L),s=d*L+ss,Y=v=>150-v/(s*1.12)*136,X=t=>46+t/L*350;pic.replaceChildren(S('path',{d:`M46 ${Y(0)}H430`,class:'axis'}),S('path',{d:`M46 ${Y(s)}H430`,class:'c-g',style:'stroke:var(--g);stroke-width:2.5;stroke-dasharray:5 4'}),S('text',{x:426,y:Y(s)+22,class:'lab','text-anchor':'end'},'order now'),S('text',{x:40,y:Y(s)+5,class:'tick','text-anchor':'end'},String(Math.round(s))),S('text',{x:40,y:Y(0)+5,class:'tick','text-anchor':'end'},'0'));const R=rnd(21);let out=0;for(let k=0;k<20;k++){let q=s,b='M46 '+Y(s);for(let t=1;t<=L;t++){q-=Math.max(0,d+sd*norm(R));b+=`L${X(t).toFixed(1)} ${Y(q).toFixed(1)}`}if(q<0)out++;pic.append(S('path',{d:b,class:q<0?'c-o':'c-b',style:'stroke-width:1.5;stroke-opacity:.7;fill:none'}))}pic.append(S('text',{x:X(L),y:190,class:'tick','text-anchor':'middle'},'delivery'));
    m.textContent=`Reorder at an inventory position of ${Math.round(s)} units: ${d*L} for ${L} day${L>1?'s':''} and ${Math.round(ss)} for safety. In ${out} of 20 cases it runs out before the delivery.`}
  body('d-safe').append(pic,m,slider('Days of delivery',1,9,1,L,String,v=>{L=v;draw()}),slider('Uncertain by',0,12,1,sd,v=>'± '+v,v=>{sd=v;draw()}),slider('Safe in',0,5,1,i,v=>(100*nwZ[v][0]).toFixed(0)+' %',v=>{i=v;draw()}));draw()})();
(()=>{let L=2,sh=false,k=3;const m=say(),pic=svg(440,300,'Orders at five levels of a chain'),N=['customers','shop','wholesaler','depot','factory'];
  function draw(){const R=rnd(k),D=Array.from({length:70},()=>Math.max(0,100+8*norm(R))),O=nwChain(D,{L,share:sh}),s=O.map(nwSd);pic.replaceChildren();O.forEach((o,j)=>{const y=34+j*56;let d='';o.slice(10).forEach((v,t)=>d+=(d?'L':'M')+(118+t*5.2).toFixed(1)+' '+(y-Math.max(-26,Math.min(26,(v-100)/9))).toFixed(1));pic.append(S('path',{d:`M118 ${y}H428`,class:'g0',style:'stroke-opacity:.35'}),S('path',{d,class:j?'c-b':'c-o',style:'fill:none;stroke-width:2'}),S('text',{x:4,y:y+1,class:'lab'},N[j]),S('text',{x:4,y:y+18,class:'tick'},'± '+s[j].toFixed(0)))});m.textContent=`The customers vary by ± ${s[0].toFixed(0)}, the factory sees ± ${s[4].toFixed(0)}. `+(sh?'Everybody uses the sales of the shop.':'Everybody forecasts from the orders he receives.')}
  body('d-whip').append(row(choice('Forecast from',[['orders received',false],['sales of the shop',true]],sh,v=>{sh=v;draw()})),pic,m,slider('Days of delivery',0,3,1,L,String,v=>{L=v;draw()}),row(btn('Other customers',()=>{k++;draw()},'btn quiet')));draw()})();
(()=>{let n=9,r=0;const m=say(),pic=svg(440,130,'Safety stock apart and together');
  function draw(){const a=1.645*10*n,b=1.645*nwPool(n,10,r),x=v=>v/330*400;pic.replaceChildren(S('text',{x:12,y:20,class:'lab'},'each shop for itself'),...Array.from({length:n},(_,i)=>S('rect',{x:12+i*x(16.45),y:28,width:x(16.45)-1.5,height:24,class:'f-b',style:'fill-opacity:.7'})),S('text',{x:12,y:84,class:'lab'},'in one common store'),S('rect',{x:12,y:92,width:x(b),height:24,class:'f-o',style:'fill-opacity:.7'}));m.textContent=`${n} shops keep ${a.toFixed(0)} pieces for safety. Together ${b.toFixed(0)} are enough, that is ${(100*b/a).toFixed(0)} %.`}
  body('d-pool').append(pic,m,slider('Shops',1,20,1,n,String,v=>{n=v;draw()}),slider('Vary together',0,1,.1,r,v=>v.toFixed(1),v=>{r=v;draw()}));draw()})();
const K=['impulse','shelf full or empty','bought together','one for the other'];
vQuiz('d-shelf',[
 ['While waiting at the till, she takes a chocolate bar.',K,0,'It was not planned. The place made the sale.'],
 ['There is only one packet of his biscuits left. Next to it stands a full shelf of another kind, and he takes ten.',K,1,'The difference between empty and full decided.'],
 ['With the tea she also takes milk powder.',K,2,'One needs the other.'],
 ['There is no tea today, so he buys coffee.',K,3,'The other product steps in.'],
 ['With a new telephone he buys a case.',K,2,'The case is of no use without the telephone.'],
 ['A luxury soap is piled up like potatoes, and customers pass by.',K,1,'Here a full shelf even does harm.']],'What influenced the purchase?','Look at what caused it.');
}
if(typeof module!=='undefined')module.exports={nwSafe,nwPool,nwChain,nwSd,nwZ};
