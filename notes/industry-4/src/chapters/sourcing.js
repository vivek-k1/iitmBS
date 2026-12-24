/* market: q = 100 - p, making one piece costs 20; w price to the shop, k share of the takings the shop keeps */
const soDeal=(w,k=1)=>{const p=Math.min(100,(100+w/k)/2),q=100-p;return{p,q,shop:(k*p-w)*q,maker:(w-20+(1-k)*p)*q}};
const soN=v=>(v<-.5?'−':'')+Math.abs(v).toFixed(0);
const soBreak=(F,v,p)=>F/(p-v);
const soV=[['Asha',[9,5,6]],['Brandt',[5,9,7]],['Chen',[7,7,9]]];
const soScore=(g,w)=>{const s=w.reduce((a,b)=>a+b,0);return s?g.reduce((a,x,i)=>a+x*w[i],0)/s:0};
if(typeof document!=='undefined'){
const K=['neither','outsourcing','offshoring','both'];
vQuiz('d-where',[
 ['A carmaker in Pune buys its tyres from a tyre company in Chennai.',K,1,'Another company, same country.'],
 ['A chip company from the USA opens its own analysis team in Hyderabad.',K,2,'Its own staff, another country. This is called a captive unit.'],
 ['A phone brand from California lets a company in China assemble its phones.',K,3,'Another company in another country.'],
 ['A bakery buys a second oven and bakes its own rolls again.',K,0,'It does the work itself, at home.'],
 ['A German bank lets its own subsidiary in Poland do the bookkeeping.',K,2,'The subsidiary belongs to the bank.'],
 ['A power company in Australia gives its IT to a software house in Pune.',K,3,'Who: another company. Where: another country. Both questions have the answer "not here".'],
 ['A university lets a company in the same city run its exam website.',K,1,'Another company, same country.']],'Which word fits?','Ask two questions: who does it, and where?');
(()=>{let q=3000,p=50;const F=60000,v=30,m=say(),pic=svg(440,230,'Cost of making and of buying against the quantity');
  function draw(){const X=x=>52+x/8000*374,M=8000*66,Y=c=>196-c/M*180,b=soBreak(F,v,p);pic.replaceChildren(S('path',{d:'M52 12V196H430',class:'axis'}),S('text',{x:241,y:222,class:'lab','text-anchor':'middle'},'pieces a year'),S('path',{d:`M${X(0)} ${Y(F)}L${X(8000)} ${Y(F+v*8000)}`,class:'c-b'}),S('path',{d:`M${X(0)} ${Y(0)}L${X(8000)} ${Y(p*8000)}`,class:'c-o'}),S('text',{x:X(7900),y:Y(F+v*7900)+(p*7900>F+v*7900?26:-14),class:'lab','text-anchor':'end',style:'fill:var(--b)'},'make'),S('text',{x:X(7900),y:Y(p*7900)+(p*7900>F+v*7900?-14:30),class:'lab','text-anchor':'end',style:'fill:var(--o)'},'buy'),S('path',{d:`M${X(q)} 12V196`,class:'ln',style:'stroke-dasharray:4 5'}));if(b<8000)pic.append(S('circle',{cx:X(b),cy:Y(p*b),r:6,class:'f-g'}));const a=F+v*q,c=p*q;m.textContent=`${q} pieces: making costs ${a}, buying ${c}. ${a<c?'Make.':a>c?'Buy.':'Equal.'} The lines cross at ${Math.round(b)} pieces.`}
  body('d-make').append(pic,m,slider('Pieces a year',0,8000,250,q,String,x=>{q=x;draw()}),slider('Price to buy',35,65,1,p,String,x=>{p=x;draw()}));draw()})();
(()=>{const w=[5,3,2];const m=say(),pic=svg(440,130,'Scores of three suppliers');
  function draw(){const s=soV.map(([,g])=>soScore(g,w)),b=Math.max(...s);pic.replaceChildren(...soV.flatMap(([n,g],i)=>[S('text',{x:10,y:28+i*40,class:'lab'},n),S('rect',{x:80,y:12+i*40,width:s[i]*30,height:22,class:s[i]===b&&b?'f-o':'f-b',style:'fill-opacity:.65'}),S('text',{x:88+s[i]*30,y:29+i*40,class:'lab'},s[i].toFixed(1))]));const W=soV.filter((_,i)=>s[i]===b).map(x=>x[0]);m.textContent=b?`${W.join(' and ')} ${W.length>1?'lead':'leads'} with ${b.toFixed(1)} of 10.`:'Give at least one criterion a weight.'}
  body('d-score').append(pic,m,...['Low price','Quality','On time'].map((t,i)=>slider(t,0,10,1,w[i],String,v=>{w[i]=v;draw()})));draw()})();
(()=>{let k=1,w=60;const m=say(),pic=svg(440,130,'Profit of maker and shop'),box=el('div',{});
  function draw(){const d=soDeal(w,k),B=1600,x=v=>v/B*400;pic.replaceChildren(S('text',{x:12,y:22,class:'lab'},'maker and shop, each for itself'),S('rect',{x:12,y:30,width:Math.max(0,x(d.maker)),height:24,class:'f-b',style:'fill-opacity:.75'}),S('rect',{x:12+Math.max(0,x(d.maker)),y:30,width:Math.max(0,x(d.shop)),height:24,class:'f-o',style:'fill-opacity:.75'}),S('text',{x:12,y:86,class:'lab'},'if both were one company'),S('rect',{x:12,y:94,width:400,height:24,class:'f-g',style:'fill-opacity:.6'}));m.textContent=`The shop sells ${d.q.toFixed(0)} pieces at ${d.p.toFixed(0)}. Maker (blue) ${soN(d.maker)}, shop (orange) ${soN(d.shop)}, together ${(d.maker+d.shop).toFixed(0)} of 1600.`}
  const sl=()=>{box.replaceChildren(k===1?slider('Price to the shop',20,100,2,w,String,v=>{w=v;draw()}):slider('Shop keeps',.3,.9,.05,k,v=>(100*v).toFixed(0)+' %',v=>{k=v;w=20*v;draw()}))};
  body('d-double').append(row(choice('Contract',[['simple price',1],['share the takings',2]],1,v=>{if(v===1){k=1;w=60}else{k=.6;w=12}sl();draw()})),pic,m,box);sl();draw()})();
}
if(typeof module!=='undefined')module.exports={soDeal,soBreak,soScore,soV};
