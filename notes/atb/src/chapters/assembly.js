const asT='TACGATACTACGG';
(()=>{
  let t=asT,k=3;const m=say(),pic=svg(600,420,'De Bruijn graph'),inp=el('input',{id:'as-t',type:'text',value:t,maxlength:'18',size:'20',style:'width:min(100%,290px)',autocomplete:'off',spellcheck:'false'});
  function draw(){const s=t.toUpperCase();if(!/^[ACGT]+$/.test(s)||s.length<k+1){pic.replaceChildren();m.textContent=`Enter at least ${k+1} letters, only A, C, G and T.`;return}
    const K=dnKmers(s,k),G=dnGraph(K);grFlip(pic,G,{order:grOrder(s,k),names:K.length<17});const rep=G.V.filter(v=>Math.max(grOut(G,v),grIn(G,v))>1);m.textContent=`${K.length} edges, ${G.V.length} nodes. ${rep.length?`Visited more than once: ${rep.join(', ')}.`:'No node repeats, so the graph is a simple chain.'}`}
  inp.addEventListener('input',()=>{t=inp.value.trim();draw()});
  body('d-build').append(el('p',{class:'ans'},el('label',{for:'as-t',text:'Genome'}),inp),slider('Length k',2,5,1,k,String,v=>{k=v;draw()}),pic,m,row(...[['Our genome',asT],['No repeat','ATGCCGTA'],['One letter','AAAAAAA']].map(([n,v])=>btn(n,()=>{t=inp.value=v;draw()},'btn quiet'))));draw();
})();
(()=>{
  const K=[...dnKmers(asT,3)].sort(),G=dnGraph(K),pic=svg(600,420,'De Bruijn graph, click the edges');let used,path,here;const m=say(),out=el('p',{style:'font:600 18px/1.5 "Plex Mono",monospace;margin:8px 0 0;min-height:1.5em;overflow-wrap:anywhere'});
  const spell=()=>path.length?G.E[path[0]][0]+path.map(i=>G.E[i][1].slice(-1)).join(''):'';
  function draw(t){grFlip(pic,G,{order:['TA','AC','CG','GG','GA','AT','CT'],used,here,pick});out.textContent=spell()||' ';const left=K.length-path.length,ex=here?G.E.some((e,i)=>e[0]===here&&!used.has(i)):true;
    m.textContent=t||(!path.length?'Count the arrows at each node. Which node has one more exit than entrances?':!left?`Done, all ${K.length} edges are used. ${spell()===asT?'This is our genome. There is a second solution: at the first AC, take the other way.':'A correct walk, but another text than our genome! Both have the same pieces.'}`:ex?`You are at ${here}. ${left} edge${left===1?' is':'s are'} left.`:`Stuck at ${here}, and ${left} edge${left===1?' is':'s are'} left. Go back, or begin at a better node.`)}
  function pick(i){if(used.has(i))return;const[u,v]=G.E[i];if(here&&u!==here){draw(`This edge begins at ${u}, but you are at ${here}.`);return}used.add(i);path.push(i);here=v;draw()}
  function neu(){used=new Set();path=[];here=null;draw()}
  body('d-walk').append(pic,out,m,row(btn('One step back',()=>{if(!path.length)return;const i=path.pop();used.delete(i);here=path.length?G.E[i][0]:null;draw()}),btn('Start again',neu,'btn quiet')));neu();
})();
(()=>{
  const T={'Our genome':asT,'One long repeat':'GATTACACGATTACATT','Many short ones':'ACGACTACGACCACG'};let n='Our genome',k=3;const m=say(),pic=svg(600,400,'De Bruijn graph for longer words'),L=el('p',{style:'font:400 15px/1.7 "Plex Mono",monospace;margin:8px 0 0;overflow-wrap:anywhere'});
  function draw(){const K=dnKmers(T[n],k),G=dnGraph(K),A=dnSpell(K).sort((a,b)=>(b===T[n])-(a===T[n]));grFlip(pic,G,{h:400,order:grOrder(T[n],k),names:false,mark:new Set(G.V.filter(v=>grOut(G,v)>1))});L.replaceChildren(...A.slice(0,4).flatMap((x,i)=>i?[el('br'),x]:[x]),...(A.length>4?[el('br'),`and ${A.length-4} more`]:[]));m.textContent=`${K.length} edges, ${G.V.length} nodes. ${A.length===1?'Exactly one text is possible.':`${A.length} different texts have these pieces.`} Nodes with a choice have an orange ring.`}
  body('d-k').append(row(choice('Genome',Object.keys(T).map(x=>[x,x]),n,v=>{n=v;draw()})),slider('Length k',3,8,1,k,String,v=>{k=v;draw()}),pic,m,L);draw();
})();
