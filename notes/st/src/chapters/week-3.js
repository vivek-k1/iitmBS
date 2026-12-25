(()=>{
  let k=0,v='s',sel=null;const top=el('div'),code=el('pre'),pic=el('div'),list=el('div'),m=say();
  function draw(){const P=PROGRAMS[k],g=G.parse(P.edges),[defs,uses]=P.vars[v],D=G.du(g,defs,uses),n=D.reduce((t,x)=>t+x.P.length,0),dead=defs.filter(d=>!D.some(x=>x.d===d));
    top.replaceChildren(row(choice(L('Program','Program'),PROGRAMS.map((p,i)=>[L(...p.name),i]),k,i=>{k=i;v=Object.keys(PROGRAMS[i].vars)[0];sel=null;draw()}),choice('Variable',Object.keys(P.vars).map(x=>[x,x]),v,x=>{v=x;sel=null;draw()})));
    code.replaceChildren(el('code',{text:P.code.join('\n')}));
    pic.replaceChildren(drawGraph(g,{on:sel?[...sel,...sel.slice(1).map((x,i)=>sel[i]+'-'+x)]:[],label:L('Control flow graph of the program','Program ka control flow graph')}));
    list.replaceChildren(el('p',{text:`def(${v}): ${defs.join(', ')}   use(${v}): ${uses.join(', ')}`}),el('div',{class:'scroll'},el('table',{},el('thead',{},el('tr',{},...['def','use','du-paths'].map(t=>el('th',{text:t})))),el('tbody',{},...D.map(x=>el('tr',{},el('td',{text:x.d}),el('td',{text:x.u.replace('-',' → ')}),el('td',{},...x.P.map(p=>{const b=btn(pth(p),()=>{sel=sel&&pth(sel)===pth(p)?null:p;draw()},'btn quiet');b.style.cssText='min-height:36px;padding:6px 10px;margin:2px;font:14px "Plex Mono",monospace';b.setAttribute('aria-pressed',!!sel&&pth(sel)===pth(p));return b}))))))));
    m.textContent=L(`${D.length} du-pairs and ${n} du-paths for ${v}.`,`${v} ke liye ${D.length} du-pairs aur ${n} du-paths.`)+(dead.length?' '+L(`The def at node ${dead.join(', ')} reaches no use, because it is always overwritten first.`,`Node ${dead.join(', ')} ka def kisi use tak nahi pahunchta, kyunki pehle hi overwrite ho jaata hai.`):'')}
  body('d-du').append(top,code,pic,m,list);onLang(draw);
})();
