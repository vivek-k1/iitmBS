/* which cells are computed: rows are queries */
const spOn=(k,T,c,n,P,rnd)=>(i,j)=>{const w=Math.floor(c/2);if(k==='full')return true;if(k==='local')return Math.abs(i-j)<=w;if(k==='dilated')return Math.abs(i-j)<=2*w&&(i-j)%2===0;if(k==='global')return i===0||j===0||Math.abs(i-j)<=w;if(k==='bird')return i===0||j===0||Math.abs(i-j)<=w||rnd[i]===j;const L=T/n;return P[Math.floor(i/L)]===Math.floor(j/L)};
const spCount=(f,T)=>{let s=0;for(let i=0;i<T;i++)for(let j=0;j<T;j++)if(f(i,j))s++;return s};
const spLocal=(c,T)=>{const w=Math.floor(c/2);return(2*w+1)*T-w*(w+1)};
/* how many layers until the last token has heard of the second */
const spReach=(f,T)=>{let r=new Set([T-1]),l=0;while(!r.has(1)&&l<99){const q=new Set(r);r.forEach(i=>{for(let j=0;j<T;j++)if(f(i,j))q.add(j)});if(q.size===r.size)return Infinity;r=q;l++}return l};
if(typeof document!=='undefined'){
const grid=(T,f,lab,sz=300)=>{const c=sz/T,p=svg(440,sz+30,lab);for(let i=0;i<T;i++)for(let j=0;j<T;j++)p.append(S('rect',{x:100+j*c+.7,y:22+i*c+.7,width:c-1.4,height:c-1.4,class:f(i,j)?'f-b':'g0',style:f(i,j)?'fill-opacity:.6':''}));p.append(S('text',{x:250,y:15,class:'tick','text-anchor':'middle'},'keys'),S('text',{x:92,y:176,class:'tick','text-anchor':'end'},'queries'));return p};
(()=>{
  let e=12,h=12;const m=say(),pic=svg(440,150,'Memory of the attention table');const f=x=>x<1?(1000*x).toFixed(0)+' MB':x<1000?x.toFixed(x<10?1:0)+' GB':(x/1000).toFixed(1)+' TB';
  function draw(){const T=2**e,g=h*T*T*4/1e9,k=Math.min(1,Math.log10(1+g*1000)/7);pic.replaceChildren(S('text',{x:4,y:20,class:'lab'},`Table for ${T} tokens, ${h} heads, one layer`),S('rect',{x:4,y:32,width:Math.max(2,k*420),height:26,class:g>80?'f-o':'f-b',style:'fill-opacity:.6'}),S('text',{x:4,y:86,class:'lab strong'},f(g)),S('text',{x:4,y:116,class:'lab'},`Twice as long: ${f(4*g)}`),S('text',{x:4,y:140,class:'lab'},`Twice the heads: ${f(2*g)}`));m.textContent=g>80?'This no longer fits on a card with 80 GB, and it is only one layer for one text.':g>1?'It fits, but a model has dozens of layers.':'No problem yet.'}
  body('d-cost').append(pic,m,slider('Length',9,17,1,e,v=>String(2**v),v=>{e=v;draw()}),slider('Heads',1,32,1,h,String,v=>{h=v;draw()}));draw();
})();
(()=>{
  const T=16;let k='local',c=5;const rnd=Array.from({length:T},(_,i)=>(i*7+5)%T),m=say(),box=el('div',{}),K=[['full','full'],['local','local'],['dilated','dilated'],['local + global','global'],['+ random','bird']];
  const W={full:'Every word sees every word.',local:'Only neighbours. Distant words are reached through several layers.',dilated:'Every second word, so the window reaches twice as far for the same work. Other heads use other steps, or the skipped words would be lost.',global:'The first token sees all, and all see it. Through it, any two words meet after two steps.',bird:'In addition, one random word for each row.'};
  function draw(){const f=spOn(k,T,c,1,[0],rnd),n=spCount(f,T),L=spReach(f,T);box.replaceChildren(grid(T,f,'Computed cells of the attention table'));m.textContent=`${n} of ${T*T} cells (${(100*n/T/T).toFixed(0)} %). ${W[k]} The last word learns something about the second one after ${L} layer${L===1?'':'s'}.`}
  body('d-pattern').append(row(choice('Pattern',K,k,v=>{k=v;draw()})),box,m,slider('Window c',3,9,2,c,String,v=>{c=v;draw()}));draw();
})();
(()=>{
  const T=16;let n=4,P=[0,1,2,3];const m=say(),box=el('div',{});
  function draw(){const f=spOn('block',T,0,n,P);let F=1;for(let i=2;i<=n;i++)F*=i;box.replaceChildren(grid(T,f,'Blocks of the attention table'));m.textContent=`${n} of ${n*n} blocks, each ${T/n} by ${T/n}. That is ${n}·${T/n}² = ${T*T/n} of ${T*T} cells, one in ${n}. Order of the key blocks: ${P.join(', ')}. There are ${F} orders.`}
  const same=()=>{P=Array.from({length:n},(_,i)=>i)};body('d-block').append(row(choice('Blocks',[['2',2],['4',4],['8',8]],n,v=>{n=v;same();draw()})),box,m,row(btn('Shuffle the blocks',()=>{const q=P.join();do{for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[P[i],P[j]]=[P[j],P[i]]}}while(P.join()===q);draw()}),btn('On the diagonal',()=>{same();draw()},'btn quiet')));draw();
})();
(()=>{
  const W=[['Delhi',20],['Paris',33],['Tokyo',8],['dog',128],['cat',140],['blue',215],['red',228],['run',300],['go',318]];let a=60,b=150;const m=say(),pic=svg(440,300,'Words as directions, cut by two random lines');const bk=t=>{const r=x=>x*Math.PI/180,u=Math.cos(r(t-a)),v=Math.cos(r(t-b)),L=[u,v,-u,-v];return L.indexOf(Math.max(...L))},CL=['f-b','f-o','f-g','f-m'];
  function draw(){const r=x=>x*Math.PI/180;pic.replaceChildren(S('circle',{cx:220,cy:150,r:104,class:'g0'}));[(a+b)/2,(a+b)/2+90].forEach(t=>pic.append(S('path',{d:`M${220-104*Math.cos(r(t))} ${150+104*Math.sin(r(t))}L${220+104*Math.cos(r(t))} ${150-104*Math.sin(r(t))}`,class:'ln','stroke-dasharray':'4 5'})));const G={};W.forEach(([w,t])=>{const k=bk(t);(G[k]=G[k]||[]).push(w);const x=220+104*Math.cos(r(t)),y=150-104*Math.sin(r(t)),q=Math.cos(r(t));pic.append(S('circle',{cx:x,cy:y,r:7,class:CL[k]}),S('text',{x:x+(q>0?13:-13),y:y+5,class:'lab','text-anchor':q>0?'start':'end'},w))});
    const all=W.length**2,n=Object.values(G).reduce((s,g)=>s+g.length**2,0);m.textContent=`Drawers: ${Object.keys(G).map(k=>`${+k+1}: ${G[k].join(', ')}`).join('.  ')}. Only words in the same drawer are compared: ${n} instead of ${all} pairs.`}
  body('d-hash').append(pic,m,row(btn('Other random lines',()=>{a=Math.random()*360;b=Math.random()*360;draw()})));draw();
})();
(()=>{
  let e=12,q=256;const m=say(),pic=svg(440,124,'Work for both orders');
  function draw(){const T=2**e,A=T*T*q*2,B=T*q*q*2,L=[['(Q′ K′ᵀ) V: first the large table',A,'f-o'],['Q′ (K′ᵀ V): first the small one',B,'f-b']],M=Math.max(A,B);pic.replaceChildren();L.forEach(([n,v,c],i)=>{const y=i*60;pic.append(S('text',{x:4,y:y+16,class:'lab'},n),S('rect',{x:4,y:y+24,width:Math.max(2,v/M*330),height:20,class:c,style:'fill-opacity:.6'}),S('text',{x:12+Math.max(2,v/M*330),y:y+40,class:'tick'},(v/1e9).toPrecision(3)*1+' bn'))});m.textContent=A>B?`The second order needs ${(A/B).toPrecision(2)*1} times less, and the result is the same.`:A===B?'Both need the same.':'With so few words, the usual order is even better.'}
  body('d-order').append(pic,m,slider('Length T',6,16,1,e,v=>String(2**v),v=>{e=v;draw()}),slider('Width r = d',64,1024,64,q,String,v=>{q=v;draw()}));draw();
})();
}
if(typeof module!=='undefined')module.exports={spOn,spCount,spLocal,spReach};
