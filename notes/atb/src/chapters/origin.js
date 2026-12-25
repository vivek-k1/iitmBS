// marks the places of the given words in a text
const orMark=(text,hits,len)=>{const on=new Array(text.length).fill(false);hits.forEach(i=>{for(let j=i;j<i+len;j++)on[j]=true});const p=el('p',{style:'font:400 13.5px/1.75 "Plex Mono",monospace;overflow-wrap:anywhere;color:var(--mut);margin:12px 0 0'});let i=0;while(i<text.length){let j=i;while(j<text.length&&on[j]===on[i])j++;p.append(on[i]?el('b',{style:'color:var(--b);background:var(--bt);font-weight:600',text:text.slice(i,j)}):text.slice(i,j));i=j}return p};
(()=>{
  let k=3;const m=say(),L=el('div',{}),T=el('div',{});
  function draw(){const{n,w}=dnTop(orV,k),e=(orV.length-k+1)/4**k,hits=[];dnKmers(orV,k).forEach((x,i)=>{if(w.includes(x))hits.push(i)});L.replaceChildren(el('p',{style:'font:600 18px/1.5 "Plex Mono",monospace;margin:8px 0 0;overflow-wrap:anywhere',text:w.slice(0,8).join('  ')+(w.length>8?` and ${w.length-8} more`:'')}));T.replaceChildren(orMark(orV,hits,k));
    m.textContent=`Best count: ${n}. By chance, a given word of length ${k} would be expected ${e>=.095?e.toFixed(1):e.toFixed(e<.001?5:3)} times.${n===1?' Every word is different now, so the search says nothing.':''}`}
  body('d-words').append(slider('Length of the word',1,14,1,k,String,v=>{k=v;draw()}),L,m,T);draw();
})();
(()=>{
  const W=640,H=250,n=6000;let g,o,lo,hi,min,guess=null;const m=say(),pic=svg(W,H,'Skew diagram of a made-up genome'),X=i=>52+i/n*(W-66),Y=v=>18+(hi-v)/(hi-lo)*(H-62);
  function neu(){g=orGenome(n,Math.random);o=dnSkew(g.s);lo=Math.min(...o);hi=Math.max(...o);min=o.indexOf(lo);guess=null;draw()}
  function draw(){pic.replaceChildren();let d='';for(let i=0;i<=n;i+=10)d+=(i?'L':'M')+X(i).toFixed(1)+' '+Y(o[i]).toFixed(1);
    pic.append(S('path',{d:`M52 ${H-38}H${W-14}`,class:'axis'}),S('path',{d,class:'c-b'}));[0,2000,4000,6000].forEach(t=>pic.append(S('text',{x:X(t),y:H-16,class:'tick','text-anchor':t===n?'end':'middle'},String(t))));[lo,hi].forEach(v=>pic.append(S('text',{x:46,y:Y(v)+5,class:'tick','text-anchor':'end'},String(v).replace('-','−'))));
    if(guess!==null){pic.append(S('path',{d:`M${X(guess)} 14V${H-38}`,class:'c-o'}),S('path',{d:`M${X(g.ori)} 14V${H-38}`,class:'c-truth'}));const c=x=>{const a=Math.abs(x-g.ori);return Math.min(a,n-a)};m.textContent=`Your place: ${guess}. Lowest point: ${min}. True origin: ${g.ori} (dashed). You are ${c(guess)} letters away, the lowest point ${c(min)}.${g.ori<300||g.ori>n-300?' The ring was cut close to the origin, so the valley lies at the edge.':''}`}
    else m.textContent='Click the place in the curve where you suspect the origin.'}
  pic.style.cursor='crosshair';pic.addEventListener('click',e=>{const r=pic.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W;guess=Math.max(0,Math.min(n,Math.round((x-52)/(W-66)*n)));draw()});
  body('d-skew').append(pic,m,row(btn('Show me the lowest point',()=>{guess=min;draw()}),btn('New genome',neu,'btn quiet')));neu();
})();
(()=>{
  let w='ATGATCAAG',d=0,both=true;const m=say(),T=el('div',{}),inp=el('input',{id:'or-w',type:'text',value:w,maxlength:'12',autocomplete:'off',spellcheck:'false'});
  function draw(){const p=w.toUpperCase().replace(/U/g,'T');if(!/^[ACGT]{3,12}$/.test(p)){T.replaceChildren();m.textContent='Enter 3 to 12 letters, only A, C, G and T.';return}
    const k=p.length,q=dnRC(p),A=[],B=[];dnKmers(orV,k).forEach((x,i)=>{if(dnHam(x,p)<=d)A.push(i);else if(both&&dnHam(x,q)<=d)B.push(i)});let N=0,c=1;for(let i=0;i<=d;i++){N+=c*3**i;c=c*(k-i)/(i+1)}const e=(orV.length-k+1)*N/4**k*(both&&p!==q?2:1);
    T.replaceChildren(orMark(orV,[...A,...B],k));m.textContent=`${A.length} hit${A.length===1?'':'s'}${both?` for ${p} and ${B.length} more for ${q}`:''}. The word has ${N.toLocaleString('en-GB')} neighbour${N===1?' (only itself)':'s, itself included'}. By chance you would expect ${e<.1?e.toFixed(3):e.toFixed(1)}.`}
  inp.addEventListener('input',()=>{w=inp.value.trim();draw()});
  body('d-near').append(el('p',{class:'ans'},el('label',{for:'or-w',text:'Word'}),inp),slider('Mismatches allowed',0,3,1,d,String,v=>{d=v;draw()}),row(choice('Strands',[['One strand',false],['Both strands',true]],both,v=>{both=v;draw()}),btn('E. coli box TTATCCACA',()=>{w=inp.value='TTATCCACA';draw()},'btn quiet')),m,T);draw();
})();
