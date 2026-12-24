/* short quiz with buttons: vQuiz('d-x',[[question,[options],right,reason],…],first line,line after a wrong click) */
const vQuiz=(id,L,start,wrong)=>{let i=0,miss=0,t=0;const m=say(),q=el('p',{}),bs=row(),nx=btn('Next',()=>{if(i<L.length-1)i++;else{i=0;miss=0}show()});
  function show(){t=0;const[a,o,k,why]=L[i];q.textContent=`${i+1} of ${L.length}: ${a}`;nx.hidden=true;nx.textContent=i<L.length-1?'Next':'Start again';m.textContent=start;bs.replaceChildren(...o.map((x,j)=>btn(x,()=>{if(j!==k){if(!t++)miss++;m.textContent=wrong;return}$$('button',bs).forEach(z=>z.disabled=true);nx.hidden=false;m.textContent='Right. '+why+(i===L.length-1?` ${L.length-miss} of ${L.length} at the first try.`:'')},'btn quiet')))}
  body(id).append(q,bs,m,row(nx));show()};
/* seeded random numbers, the same for every reader */
const rnd=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
