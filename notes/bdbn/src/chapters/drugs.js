const DG_KEYS=['aspirin','paracetamol','ibuprofen'],DG_POS={};DG_KEYS.forEach(k=>{const m=MOLS[k];DG_POS[k]=ndLayout(m.el.length,m.B.map(b=>[b[0],b[1]]),{W:380,H:240,iter:900,len:38})});
const DG_COL={C:'#555',O:'var(--r)',N:'var(--b)'};
function dgDraw(pic,k,opt){const m=MOLS[k],P=DG_POS[k];pic.replaceChildren();
  m.B.forEach(b=>{const a=P[b[0]],c=P[b[1]],hot=opt.hot&&opt.hot[b[0]]&&opt.hot[b[1]];pic.append(S('line',{x1:a[0],y1:a[1],x2:c[0],y2:c[1],stroke:hot?'var(--o)':'var(--mut)','stroke-width':b[2]===2?5:b[2]===1.5?3.2:1.8,'stroke-dasharray':b[2]===1.5?'5 2':''}));if(b[2]===2)pic.append(S('line',{x1:a[0],y1:a[1],x2:c[0],y2:c[1],stroke:'var(--bg)','stroke-width':1.4}))});
  m.el.forEach((e,i)=>{const g=S('g',{class:opt.click?'knob':'',tabindex:opt.click?'0':'-1',role:opt.click?'button':'img','aria-label':e+' atom '+(i+1)});g.append(S('circle',{cx:P[i][0],cy:P[i][1],r:12,fill:opt.hot&&opt.hot[i]?'var(--o)':opt.sel===i?'var(--o)':DG_COL[e],stroke:'var(--bg)','stroke-width':2}),S('text',{x:P[i][0],y:P[i][1]+4,'text-anchor':'middle','font-size':11,fill:'#fff','font-weight':600},e));
    if(opt.click){g.addEventListener('click',()=>opt.click(i));g.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();opt.click(i)}})}pic.append(g)})}
const dgSeg=(L,f)=>{const bs=L.map((t,i)=>btn(t,()=>f(i),''));const b=el('div',{class:'seg',role:'group'});bs.forEach(x=>b.append(x));return[b,bs]};

/* A molecule as a graph */
(()=>{
  let q=0,sel=4,k=1;const pic=svg(380,240,'Heavy-atom graph of the molecule'),T=el('div',{}),m=say();
  function draw(){t.forEach((b,i)=>b.setAttribute('aria-pressed',i===q?'true':'false'));const mol=MOLS[DG_KEYS[q]],H=moH(mol),N=moNb(mol);sel=Math.min(sel,mol.el.length-1);const hot=moWithin(mol,sel,k);
    dgDraw(pic,DG_KEYS[q],{hot,sel,click:i=>{sel=i;draw()}});const bo=mol.B.filter(b=>b[0]===sel||b[1]===sel).map(b=>b[2]===1.5?'aromatic':b[2]===2?'double':'single');
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Atom'}),el('dd',{text:mol.el[sel]+' '+(sel+1)}),el('dt',{text:'Bonds'}),el('dd',{text:N[sel].length+': '+bo.join(', ')}),el('dt',{text:'Hydrogens'}),el('dd',{text:String(H[sel])}),el('dt',{text:'Aromatic'}),el('dd',{text:mol.ar[sel]?'yes':'no'}),el('dt',{text:'Atoms seen after '+k+' layer'+(k>1?'s':'')}),el('dd',{text:hot.filter(x=>x).length+' of '+mol.el.length})));
    const nC=mol.el.filter(e=>e==='C').length,nO=mol.el.filter(e=>e==='O').length,nN=mol.el.filter(e=>e==='N').length,nH=H.reduce((a,b)=>a+b,0);
    m.textContent=`${mol.name}: ${mol.el.length} heavy atoms; with the ${nH} hydrogens implied by each atom's valence this is C${nC}H${nH}${nN?'N'+(nN>1?nN:''):''}O${nO>1?nO:''}. Dashed thick lines are aromatic bonds. Orange atoms are those within ${k} bond${k>1?'s':''} of the chosen atom: what its vector depends on after ${k} round${k>1?'s':''} of message passing.`}
  const [bar,t]=dgSeg(DG_KEYS.map(x=>MOLS[x].name),i=>{q=i;sel=4;draw()});
  body('d-mol').append(bar,el('div',{style:'max-width:400px'},pic),slider('Message-passing layers',0,6,1,k,v=>String(v),v=>{k=v;draw()}),T,m);draw();
})();

/* Neighbourhoods and similarity */
(()=>{
  let R=1;const T=el('div',{}),m=say();
  function draw(){const s={};DG_KEYS.forEach(k=>s[k]=moSet(MOLS[k],R));const pr=[['aspirin','paracetamol'],['aspirin','ibuprofen'],['paracetamol','ibuprofen']];
    T.replaceChildren(el('dl',{class:'nums'},...DG_KEYS.flatMap(k=>[el('dt',{text:'Distinct neighbourhoods, '+MOLS[k].name}),el('dd',{text:String(s[k].length)})]),...pr.flatMap(([a,b])=>[el('dt',{text:MOLS[a].name+' and '+MOLS[b].name}),el('dd',{text:moTanimoto(s[a],s[b]).toFixed(3)})])));
    m.textContent=`Each atom's neighbourhood up to radius ${R} gets a label; a molecule becomes the set of its labels, and the similarity of two molecules is the share of labels they have in common (Tanimoto). ${R===0?'At radius 0 only atom types are compared, so everything looks alike.':'Larger neighbourhoods are more specific, so fewer are shared and every similarity falls; aspirin and paracetamol, which share an acetyl group on a benzene ring, stay the closest pair.'}`}
  body('d-fp').append(slider('Radius',0,3,1,R,v=>String(v),v=>{R=v;draw()}),T,m);draw();
})();

/* Echoes in message passing */
(()=>{
  let q=0,k=2,sel=0;const pic=svg(380,240,'Molecule with walk counts'),T=el('div',{}),m=say();
  function draw(){t.forEach((b,i)=>b.setAttribute('aria-pressed',i===q?'true':'false'));const mol=MOLS[DG_KEYS[q]];sel=Math.min(sel,mol.el.length-1);const w=moWalks(mol,k);
    dgDraw(pic,DG_KEYS[q],{sel,click:i=>{sel=i;draw()}});
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Walks of '+k+' steps ending at atom '+(sel+1)}),el('dd',{text:String(w.all[sel])}),el('dt',{text:'Of those, never turning back'}),el('dd',{text:String(w.nb[sel])}),el('dt',{text:'Share that bounce back'}),el('dd',{text:w.all[sel]?(100*(1-w.nb[sel]/w.all[sel])).toFixed(0)+'%':'–'})));
    m.textContent=`Atom-based message passing mixes in every walk of ${k} steps, including those that go A, B, A. Directed bond messages keep only walks that never turn back. ${k>=2?'Most of the extra walks are echoes of the atom\u2019s own message.':''}`}
  const [bar,t]=dgSeg(DG_KEYS.map(x=>MOLS[x].name),i=>{q=i;draw()});
  body('d-walk').append(bar,el('div',{style:'max-width:400px'},pic),slider('Rounds',1,5,1,k,v=>String(v),v=>{k=v;draw()}),T,m);draw();
})();
