const dcT={'':{A:.5,B:.4,C:.1},A:{A:.4,B:.32,C:.28},B:{A:.05,B:.05,C:.9},C:{A:.1,B:.2,C:.7}};
const dcBeam=(k,n)=>{let B=[['',1]],H=[];for(let i=0;i<n;i++){const c=B.flatMap(([s,p])=>Object.entries(dcT[s.slice(-1)]).map(([t,q])=>[s+t,p*q])).sort((a,b)=>b[1]-a[1]);B=c.slice(0,k);H.push([c,B.length])}return H};
const dcCut=(P,tau,k,p)=>{const u=P.map(x=>x**(1/tau)),s=u.reduce((a,b)=>a+b,0),q=u.map(x=>x/s);let c=0,n=0;for(const x of q){if(n>=k||c>=p-1e-9)break;c+=x;n++}return{q,n,z:q.slice(0,n).map(x=>x/c)}};
if(typeof document!=='undefined'){
(()=>{
  let k=1,n=1;const m=say(),box=el('div',{});const best=dcBeam(27,3)[2][0][0];
  function draw(){const H=dcBeam(k,n),W=620,h=Math.max(...H.map(x=>x[0].length))*27+40,p=svg(W,h,'Candidates of each step, the kept ones in blue');
    H.forEach(([c,q],i)=>{const x=20+i*200;p.append(S('text',{x:x+80,y:20,class:'lab strong','text-anchor':'middle'},'step '+(i+1)));c.forEach(([s,v],j)=>p.append(S('rect',{x,y:32+j*27,width:160,height:24,class:j<q?'f-b':'g0',style:j<q?'fill-opacity:.25':''}),S('text',{x:x+12,y:49+j*27,class:'lab'+(j<q?' strong':'')},s.split('').join(' ')),S('text',{x:x+150,y:49+j*27,class:'tick','text-anchor':'end'},v.toFixed(3))))});
    box.replaceChildren(p);const L=H[n-1][0][0];m.textContent=n<3?`Width ${k}: ${H[n-1][0].length} candidates, the best ${H[n-1][1]} stay${k===1?'s':''} (blue).`:`Result: ${L[0].split('').join(' ')} with ${L[1].toFixed(3)}. `+(L[0]===best[0]?'This is the best of all 27 texts.':`The best of all 27 texts would be ${best[0].split('').join(' ')} with ${best[1].toFixed(3)}. It was lost at the first step.`)}
  body('d-beam').append(row(choice('Width',[['width 1',1],['width 2',2],['width 3',3]],1,v=>{k=v;draw()})),box,m,row(btn('Next step',()=>{n=n>2?1:n+1;draw()})));draw();
})();
(()=>{
  const G=[['always the most frequent',0],['temperature 0.5',.5],['original shares',1]];let t=0;const m=say(),o=el('p',{class:'lab',style:'font:400 16px/1.7 "Plex Mono",monospace;min-height:7em'});
  function draw(){const w=lmWrite('she',40,t,Math.random),N=new Set();let r=0,c=0;for(let i=0;i+4<=w.length;i++){const g=w.slice(i,i+4).join(' ');c++;if(N.has(g))r++;N.add(g)}o.textContent=w.join(' ');m.textContent=`${Math.round(r/c*100)} per cent of the groups of four words had already occurred. `+(t===0?'The model is caught in a loop, and it will never leave it.':'One text is chance. Write a few more.')}
  body('d-write').append(row(choice('Rule',G,0,v=>{t=v;draw()})),o,m,row(btn('Write again',draw,'btn quiet')));draw();
})();
(()=>{
  const A={'many fit':[['thought',.16],['knew',.15],['had',.14],['saw',.13],['said',.12],['did',.1],['went',.08],['got',.06],['ran',.04],['on',.02]],'one fits':[['hot',.72],['warm',.14],['fresh',.05],['good',.03],['there',.02],['on',.014],['his',.01],['going',.008],['cat',.005],['seven',.003]]};let n='many fit',t=1,k=10,p=1;const m=say(),W=620,H=250,pic=svg(W,H,'Probabilities after temperature and cut');
  function draw(){const L=A[n],R=dcCut(L.map(x=>x[1]),t,k,p),bad=n==='one fits'?5:9,z=150/Math.max(...R.z,...R.q);pic.replaceChildren(S('path',{d:`M14 190H${W-8}`,class:'axis'}));L.forEach(([w],i)=>{const v=i<R.n?R.z[i]:R.q[i],x=20+i*59;pic.append(S('rect',{x,y:190-v*z,width:46,height:Math.max(1,v*z),class:i<R.n?'f-b':'f-m',style:i<R.n?'':'opacity:.4'}),S('text',{x:x+23,y:184-v*z,class:'tick','text-anchor':'middle'},i<R.n?v.toFixed(2):'–'),S('text',{x:x+23,y:i%2?232:210,class:'lab','text-anchor':'middle'},w))});
    m.textContent=`${R.n} of 10 words stay in the draw. `+(R.n>bad?'Among them are words that make no sense here.':n==='many fit'&&R.n<7?'Several words that would fit are out.':R.n===1?'Nothing is left to chance: this is greedy search.':'The selection fits the situation.')}
  body('d-knobs').append(row(choice('Situation',[['She said, I never …','many fit'],['The pizza is still …','one fits']],n,v=>{n=v;draw()})),pic,m,slider('Temperature',.2,2,.1,1,v=>v.toFixed(1),v=>{t=v;draw()}),slider('Top-k',1,10,1,10,String,v=>{k=v;draw()}),slider('Top-p',.1,1,.05,1,v=>v.toFixed(2),v=>{p=v;draw()}));draw();
})();
}
if(typeof module!=='undefined')module.exports={dcBeam,dcCut};
