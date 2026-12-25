/* Scaled dot-product attention */
(()=>{
  const K=[[1,0.2],[0.3,1],[-0.8,0.5],[-0.4,-1]],V=['A','B','C','D'];let ang=10,len=2;const pic=svg(300,300,'Query and keys'),bars=svg(300,120,'Attention weights'),m=say();
  function draw(){const q=[len*Math.cos(ang*Math.PI/180),len*Math.sin(ang*Math.PI/180)],s=K.map(k=>(q[0]*k[0]+q[1]*k[1])/Math.sqrt(2)),a=gnSoft(s);
    pic.replaceChildren();const X=x=>150+x*55,Y=y=>150-y*55;pic.append(S('circle',{cx:150,cy:150,r:110,fill:'none',stroke:'var(--rule)'}));
    K.forEach((k,i)=>pic.append(S('line',{x1:150,y1:150,x2:X(k[0]),y2:Y(k[1]),stroke:'var(--b)','stroke-width':1+a[i]*6}),S('text',{x:X(k[0]*1.18),y:Y(k[1]*1.18)+4,'text-anchor':'middle','font-size':13,fill:'var(--b)','font-weight':600},'key '+V[i])));
    pic.append(S('line',{x1:150,y1:150,x2:X(q[0]),y2:Y(q[1]),stroke:'var(--o)','stroke-width':3}),S('text',{x:X(q[0])+8,y:Y(q[1])-6,'font-size':12,fill:'var(--o)','font-weight':600},'query'));
    bars.replaceChildren();a.forEach((w,i)=>bars.append(S('rect',{x:20+i*70,y:100-w*90,width:50,height:w*90,fill:'var(--b)'}),S('text',{x:45+i*70,y:95-w*90,'text-anchor':'middle','font-size':11,fill:'var(--ink)'},w.toFixed(2)),S('text',{x:45+i*70,y:116,'text-anchor':'middle','font-size':11,fill:'var(--mut)'},V[i])));
    m.textContent=`Weights are a softmax of query · key / √2. A longer query makes the softmax sharper: at length ${len.toFixed(1)} the top key takes ${(100*Math.max(...a)).toFixed(0)}% of the weight.`}
  body('d-qkv').append(el('div',{style:'display:flex;flex-wrap:wrap;gap:12px'},el('div',{style:'width:300px;max-width:100%'},pic),el('div',{style:'width:300px;max-width:100%'},bars)),slider('Direction of the query',0,360,5,ang,v=>v+'°',v=>{ang=v;draw()}),slider('Length of the query',0,6,0.1,len,v=>v.toFixed(1),v=>{len=v;draw()}),m);draw();
})();

/* Too many layers */
(()=>{
  const A=emAdj(34,KARATE),P=gnProp(A),Pos=ndLayout(34,KARATE,{W:360,H:300,iter:700,len:42});let k=3;const pic=svg(360,300,'Karate club after repeated averaging'),T=el('div',{}),m=say();
  function draw(){let x=Array(34).fill(0);x[0]=1;x[33]=-1;for(let t=0;t<k;t++)x=P.map(r=>r.reduce((s,v,j)=>s+v*x[j],0));const mx=Math.max(...x.map(Math.abs))||1,acc=x.filter((v,i)=>(v<0?1:0)===KARATE_CLUB[i]).length,rg=Math.max(...x)-Math.min(...x);
    ndDraw(pic,Pos,KARATE,{r:i=>i===0||i===33?9:6.5,fill:i=>x[i]<0?'var(--o)':'var(--b)'});[...pic.querySelectorAll('circle')].forEach((c,i)=>c.setAttribute('opacity',(0.25+0.75*Math.abs(x[i])/mx).toFixed(2)));
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Layers'}),el('dd',{text:String(k)}),el('dt',{text:'Members on their real side'}),el('dd',{text:acc+' of 34'}),el('dt',{text:'Range of values'}),el('dd',{text:rg.toExponential(2)})));
    m.textContent=`Start with +1 at the instructor, −1 at the officer, 0 elsewhere, and apply the GCN averaging ${k} times. Colour is the sign, shading the size. ${k<3?'After few layers the signal has not reached everyone.':k<=16?'A few layers spread the two signals into their factions.':'After many layers every value tends to the same shape and shrinks towards zero: the split is averaged away.'}`}
  body('d-smooth').append(el('div',{style:'max-width:380px'},pic),slider('Layers',0,64,1,k,v=>String(v),v=>{k=v;draw()}),T,m);draw();
})();

/* Colour refinement */
(()=>{
  const PAIRS=[['Two triangles and a hexagon',[[0,1],[1,2],[2,0],[3,4],[4,5],[5,3]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]]],['A path and a star',[[0,1],[1,2],[2,3],[3,4],[4,5]],[[0,1],[0,2],[0,3],[0,4],[0,5]]],['Two paths of five',[[0,1],[1,2],[2,3],[3,4]],[[0,1],[1,2],[2,3],[3,4]]]];let q=0,r=0;
  const p1=svg(220,180,'First graph'),p2=svg(220,180,'Second graph'),T=el('div',{}),m=say(),PAL=['var(--b)','var(--o)','var(--r)','#555','var(--mut)','var(--s3)'];
  function draw(){tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===q?'true':'false'));const[_,E1,E2]=PAIRS[q],n1=Math.max(...E1.flat())+1,n2=Math.max(...E2.flat())+1;
    const U=E1.concat(E2.map(e=>[e[0]+n1,e[1]+n1])),nb=emNb(emAdj(n1+n2,U)),H=gnWL(nb,3),c=H[r],keys=[...new Set(c)].sort();
    [[p1,E1,0,n1],[p2,E2,n1,n2]].forEach(([pic,E,o,n])=>ndDraw(pic,ndLayout(n,E,{W:220,H:180,iter:600,len:55}),E,{r:()=>14,lin:true,lsize:12,label:i=>c[o+i],fill:i=>PAL[keys.indexOf(c[o+i])%PAL.length]}));
    const hist=(o,n)=>keys.map(k=>c.slice(o,o+n).filter(x=>x===k).length).join(', '),same=hist(0,n1)===hist(n1,n2),final=H[3],fs=(o,n)=>[...new Set(final)].sort().map(k=>final.slice(o,o+n).filter(x=>x===k).length).join(',');
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Colour counts, first graph'}),el('dd',{text:hist(0,n1)}),el('dt',{text:'Colour counts, second graph'}),el('dd',{text:hist(n1,n2)})));
    const differ=fs(0,n1)!==fs(n1,n2);m.textContent=differ?`The colour counts ${same?'agree in this round, but':''} differ${same?' in a later one':''}: the test tells the two graphs apart, and so can a message passing network.`:(q===2?'The same graph twice: the counts always agree, as they must.':'The counts stay equal in every round: every node has two neighbours of the same colour, so nothing ever splits. The test, and any message passing network, sees these two different graphs as the same.')}
  const tabs=PAIRS.map((p,i)=>btn(p[0],()=>{q=i;r=0;draw()},''));const bar=el('div',{class:'seg',role:'group','aria-label':'Pair'});tabs.forEach(b=>bar.append(b));
  body('d-wl').append(bar,el('div',{style:'display:flex;flex-wrap:wrap;gap:8px'},el('div',{style:'width:220px;max-width:48%'},p1),el('div',{style:'width:220px;max-width:48%'},p2)),slider('Round',0,3,1,r,v=>String(v),v=>{r=v;draw()}),T,m);draw();
})();
