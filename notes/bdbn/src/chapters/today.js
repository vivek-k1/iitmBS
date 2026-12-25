/* From a club to a proteome */
(()=>{
  const D=[['Karate club, members',34,'var(--b)'],['Disease network, diseases',516,'var(--b)'],['Yeast interactome, proteins',6526,'var(--b)'],['STRING, proteins',59309604,'var(--o)'],['CELLxGENE, unique cells',93e6,'var(--o)'],['AlphaFold DB, structures',214e6,'var(--o)'],['Human genome, bases',3.1e9,'var(--o)']];
  const pic=svg(460,250,'Sizes of data sets on a log scale'),m=say();
  function draw(){pic.replaceChildren();const X=v=>170+Math.log10(v)*28;for(let t=0;t<=10;t+=2)pic.append(S('line',{x1:X(10**t),y1:10,x2:X(10**t),y2:232,stroke:'var(--rule)'}),S('text',{x:X(10**t),y:246,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},'10'+'⁰¹²³⁴⁵⁶⁷⁸⁹'[t%10].replace(/^/,t===10?'¹':'')));
    D.forEach(([n,v,c],i)=>{const y=18+i*31;pic.append(S('rect',{x:X(1),y:y,width:X(v)-X(1),height:18,fill:c}),S('text',{x:164,y:y+13,'text-anchor':'end','font-size':11,fill:'var(--ink)'},n))});
    m.textContent='Blue: networks used in earlier chapters. Orange: resources in current use. The scale is logarithmic: each grid line is a hundred times the last. From the karate club to the AlphaFold database is nearly seven powers of ten.'}
  body('d-scale').append(el('div',{style:'max-width:480px'},pic),m);draw();
})();

/* An easy test and a hard one */
(()=>{
  let seed=1,H={edge:[],node:[]};const T=el('div',{}),m=say();
  function run(){H.edge.push(emSplit(seed,'edge'));H.node.push(emSplit(seed,'node'));seed++}
  function draw(){const mean=(L,k)=>L.reduce((s,x)=>s+x[k],0)/L.length,last=k=>H[k][H[k].length-1];
    T.replaceChildren(el('table',{class:'nums',style:'min-width:0'},el('thead',{},el('tr',{},el('th',{text:'Split'}),el('th',{text:'DeepWalk, latest'}),el('th',{text:'DeepWalk, mean'}),el('th',{text:'Common neighbours, mean'}))),
      el('tbody',{},...[['Random edges hidden','edge'],['New nodes held out','node']].map(([n,k])=>el('tr',{},el('th',{text:n}),el('td',{text:last(k).dw.toFixed(3)}),el('td',{text:mean(H[k],'dw').toFixed(3)}),el('td',{text:mean(H[k],'cn').toFixed(3)}))))));
    m.textContent=`${H.edge.length} planted network${H.edge.length>1?'s':''} of 80 nodes. With random edges hidden, every node keeps most of its links and both methods find the hidden ones well above chance. With all links of eight nodes held out, those nodes have no training edges at all, and both fall to about 0.5: chance.`}
  run();body('d-leak').append(row(btn('Run another network',()=>{run();draw()})),el('div',{style:'overflow-x:auto'},T),m);draw();
})();
