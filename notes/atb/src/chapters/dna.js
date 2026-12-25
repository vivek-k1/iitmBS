(()=>{
  const lets=['two letters','three letters','four letters'];let a=2,m=600;const s=say(),T=el('div',{});
  function draw(){let k=1;while(a**k<m)k++;const rows=[];for(let i=Math.max(1,k-3);i<=k;i++)rows.push(el('tr',{},el('td',{text:String(i)}),el('td',{text:(a**i).toLocaleString('en-GB')}),el('td',{text:a**i>=m?'enough':'too few'})));
    T.replaceChildren(el('table',{style:'min-width:0;width:100%'},el('thead',{},el('tr',{},...['Length','Different words',`Enough for ${m}?`].map(t=>el('th',{text:t})))),el('tbody',{},...rows)));
    s.textContent=`${a} letters and ${m} meanings need words of length ${k}. ${a**k-m} word${a**k-m===1?' is':'s are'} left over.`}
  body('d-length').append(slider('Letters',2,8,1,a,String,v=>{a=v;draw()}),slider('Meanings',2,700,1,m,String,v=>{m=v;draw()}),T,s,row(btn('Life on Earth: 4 and 21',()=>set(4,21),'btn quiet'),btn('Two letters, 600',()=>set(2,600),'btn quiet')));
  function set(x,y){a=x;m=y;const L=$$('#d-length .sl');[[x,L[0]],[y,L[1]]].forEach(([v,n])=>n.set(v));draw()}draw();
})();
(()=>{
  const O='ATGGTGCATCTGACTCCTGAGGAGAAG',P0=dnTranslate(O);let s=O;const m=say(),box=el('div',{style:'display:flex;flex-wrap:wrap;gap:10px 12px;margin:4px 0 2px'});
  const st='font:600 17px/1 "Plex Mono",monospace;min-width:27px;min-height:36px;padding:0;border:1.5px solid var(--rule);background:var(--bg);cursor:pointer;';
  function draw(t){const p=dnTranslate(s),stop=p.indexOf('*');box.replaceChildren();
    for(let i=0;i<s.length;i+=3){const c=s.slice(i,i+3),j=i/3,after=stop>=0&&j>stop,aa=c.length<3?'':after?'':dnName[p[j]],ch=!after&&aa&&p[j]!==P0[j];
      box.append(el('div',{style:'text-align:center'},el('div',{style:'display:flex'},...[...c].map((x,q)=>el('button',{type:'button',style:st+`color:var(${x!==O[i+q]?'--r':'--b'})`,'aria-label':`Letter ${i+q+1}: ${x}. Change it`,text:x,on:{click:()=>{const n='ACGT'['ACGT'.indexOf(x)+1&3];s=s.slice(0,i+q)+n+s.slice(i+q+1);draw();$$('button',box)[i+q].focus()}}}))),el('div',{class:'lab',style:`font:600 14px/1.7 "Plex Sans",sans-serif;color:var(${ch?'--r':'--o'})`,text:aa||'–'})))}
    const d=s.length===O.length?dnHam(s,O):-1,e=P0.length,same=p.join('')===P0.join('');
    m.textContent=t||(d===0?'The original. Each click takes the next letter in the order A, C, G, T.':d<0?`The number of letters has changed by ${s.length-O.length>0?'+':'−'}${Math.abs(s.length-O.length)}. ${(s.length-O.length)%3?'All words behind the place are read differently.':'The frame is the same again behind the place.'}${stop>=0?' A stop ends the protein early.':''}`:same?'Silent: other letters, the same protein.':stop>=0?`Nonsense: a stop after ${stop} amino acid${stop===1?'':'s'}. The rest is never built.`:`Missense: ${p.filter((x,i)=>x!==P0[i]).length} of ${e} amino acids differ.`)}
  body('d-letter').append(box,m,row(btn('Sickle cell change',()=>{s=O.slice(0,19)+'T'+O.slice(20);draw('One letter: GAG becomes GTG, and Glu becomes Val. This is the cause of sickle cell disease.')}),btn('Lose letter 5',()=>{s=O.slice(0,4)+O.slice(5);draw()},'btn quiet'),btn('Lose letters 4 to 6',()=>{s=O.slice(0,3)+O.slice(6);draw()},'btn quiet'),btn('Original',()=>{s=O;draw()},'btn quiet')));draw();
})();
(()=>{
  const N='ABCDEF',P={A:[70,60],B:[70,190],C:[210,60],D:[210,190],E:[350,125],F:[350,215]},E=[['A','C'],['A','D'],['B','D'],['C','E'],['D','E'],['D','F']],start=['A','B'];let off=new Set();const m=say(),pic=svg(420,250,'Network of six genes'),T=el('div',{});
  const act=()=>{const a=new Set(start.filter(x=>!off.has(x)));for(let i=0;i<6;i++)for(const[x,y]of E)if(a.has(x)&&!off.has(y))a.add(y);return a};
  function draw(){const a=act();pic.replaceChildren();for(const[x,y]of E){const[p,q]=[P[x],P[y]],l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l];pic.append(S('path',{d:`M${p[0]+u[0]*25} ${p[1]+u[1]*25}L${q[0]-u[0]*27} ${q[1]-u[1]*27}`,class:a.has(x)?'ln-b':'ln','marker-end':a.has(x)?'url(#ahb)':'url(#ah)'}))}
    for(const n of N){const g=S('g',{});g.append(S('circle',{cx:P[n][0],cy:P[n][1],r:23,class:a.has(n)?'f-b':'',style:a.has(n)?'':'fill:var(--pane);stroke:var(--mut);stroke-width:1.5'}),S('text',{x:P[n][0],y:P[n][1]+6,'text-anchor':'middle',class:'lab',style:`fill:var(${a.has(n)?'--bg':'--mut'});font-weight:600`},n));pic.append(g)}
    T.replaceChildren(el('table',{class:'nums',style:'min-width:0;width:100%'},el('thead',{},el('tr',{},el('td',{text:'acts on'}),...[...N].map(x=>el('th',{text:x})))),el('tbody',{},...[...N].map(x=>el('tr',{},el('th',{text:x}),...[...N].map(y=>el('td',{text:E.some(e=>e[0]===x&&e[1]===y)?'1':'0'})))))));
    const dark=[...N].filter(x=>!a.has(x)&&!off.has(x));m.textContent=off.size?`Switched off: ${[...off].sort().join(', ')}. ${dark.length?'Dark as a result: '+dark.join(', ')+'.':'No other gene goes dark, because each still has another active gene that switches it on.'}`:'All genes are active. A and B are the starting genes.'}
  const bs=[...N].map(n=>{const b=btn(n,()=>{off.has(n)?off.delete(n):off.add(n);b.setAttribute('aria-pressed',off.has(n));draw()},'');b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Switch off gene '+n);return b});
  body('d-net').append(el('p',{class:'lab',text:'Switch off'}),el('div',{class:'seg',role:'group','aria-label':'Switch off'},...bs),el('div',{style:'max-width:460px'},pic),m,T);draw();
})();
