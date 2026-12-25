/* a made-up regulatory network of 30 genes: four master regulators, targets, and some planted feed-forward loops */
const TRN=(()=>{const rnd=mkRnd(41),E=[],has={};const add=(a,b)=>{if(a!==b&&!has[a+'>'+b]){has[a+'>'+b]=1;E.push([a,b])}};
  const M=[0,1,2,3];
  M.forEach((x,i)=>{for(let k=0;k<2;k++)add(x,4+((i*5+k*3)%26))});
  [[0,4,7],[0,10,13],[1,5,9],[1,12,16],[2,6,15],[2,11,19],[3,8,22],[3,14,25],[0,17,20],[2,21,27],[1,23,26],[3,18,28],[4,24,29],[6,9,26]].forEach(([x,y,z])=>{add(x,y);add(x,z);add(y,z)});
  for(let k=0;k<10;k++){const a=4+Math.floor(rnd()*26),b=4+Math.floor(rnd()*26);add(a,b)}
  return E})();
const PAT=[['030T','Feed-forward loop'],['021C','Chain'],['021D','One regulates two'],['021U','Two regulate one'],['030C','Three-node cycle']];

/* Switch two edges */
(()=>{
  const n=8,L='ABCDEFGH'.split('');let E,last=null,seed=4;
  const E0=[[0,1],[0,2],[1,2],[3,4],[3,5],[4,5],[6,7],[0,6],[2,7],[5,7]];
  const P=ndCircle(8,{W:320,H:250,pad:28}),pic=svg(320,250,'Eight genes and their regulatory arrows'),m=say(),T=el('div',{style:'overflow-x:auto'});
  function reset(){E=E0.map(e=>e.slice());last=null;draw()}
  function sw(){const rnd=mkRnd(seed++);for(let t=0;t<200;t++){const i=Math.floor(rnd()*E.length),j=Math.floor(rnd()*E.length);if(i===j)continue;
    const [a,b]=E[i],[c,d]=E[j];if(a===d||c===b||a===c||b===d)continue;if(E.some(e=>e[0]===a&&e[1]===d)||E.some(e=>e[0]===c&&e[1]===b))continue;
    last=[[a,b],[c,d],[a,d],[c,b]];E[i]=[a,d];E[j]=[c,b];return}last=null}
  function draw(){
    const isNew=e=>last&&((e[0]===last[2][0]&&e[1]===last[2][1])||(e[0]===last[3][0]&&e[1]===last[3][1]));
    ndDraw(pic,P,E,{dir:true,mid:'ahsw',r:()=>14,lin:true,label:i=>L[i],estroke:(k,e)=>isNew(e)?'var(--o)':'var(--mut)',ewidth:(k,e)=>isNew(e)?2.6:1.5});
    const out=new Array(n).fill(0),inn=new Array(n).fill(0);E.forEach(e=>{out[e[0]]++;inn[e[1]]++});
    const f=mtFFL(n,E);
    T.replaceChildren(el('table',{class:'nums',style:'min-width:0;width:100%'},
      el('thead',{},el('tr',{},el('th',{text:''}),...L.map(x=>el('th',{text:x})))),
      el('tbody',{},el('tr',{},el('th',{text:'Arrows out'}),...out.map(v=>el('td',{text:String(v)}))),el('tr',{},el('th',{text:'Arrows in'}),...inn.map(v=>el('td',{text:String(v)}))))));
    m.textContent=last?`${L[last[0][0]]}→${L[last[0][1]]} and ${L[last[1][0]]}→${L[last[1][1]]} became ${L[last[2][0]]}→${L[last[2][1]]} and ${L[last[3][0]]}→${L[last[3][1]]}. The table has not changed. Feed-forward loops left: ${f}.`
      :`The starting network has ${f} feed-forward loops: A, B, C and D, E, F. Switch edges and see how long they last.`}
  body('d-swap').append(el('div',{style:'max-width:340px'},pic),T,m,
    row(btn('Switch two edges',()=>{sw();draw()}),btn('Switch twenty times',()=>{for(let i=0;i<20;i++)sw();draw()},'btn quiet'),btn('Start again',reset,'btn quiet')));reset();
})();

/* A census against fifty random networks */
(()=>{
  const n=30;let R=50,res=null;
  const pic=svg(440,220,'z scores of five three-node patterns'),m=say(),T=el('div',{style:'overflow-x:auto'});
  function run(){
    const real=mtCensus(n,TRN),rnd=mkRnd(7),rand=[];
    for(let k=0;k<R;k++)rand.push(mtCensus(n,mtSwap(n,TRN,TRN.length*10,rnd)));
    res=PAT.map(([c,nm])=>{const z=mtZ(real[c],rand.map(x=>x[c]));return[nm,real[c],z.mu,z.sd,z.z]});draw()}
  function draw(){
    pic.replaceChildren();
    if(!res){pic.append(S('text',{x:220,y:110,'text-anchor':'middle','font-size':13,fill:'var(--mut)'},'Press Run the census'));m.textContent='The network has 30 genes and '+TRN.length+' arrows.';T.replaceChildren();return}
    const zs=res.map(r=>isFinite(r[4])?r[4]:0),mx=Math.max(3,...zs.map(Math.abs))*1.35,X=v=>220+v/mx*190;
    pic.append(S('line',{x1:220,x2:220,y1:10,y2:200,stroke:'var(--rule)'}));
    [-2,2].forEach(v=>pic.append(S('line',{x1:X(v),x2:X(v),y1:10,y2:200,stroke:'var(--rule)','stroke-dasharray':'3 3'})));
    res.forEach(([nm],i)=>{const z=zs[i],y=24+i*36;
      pic.append(S('rect',{x:Math.min(220,X(z)),y:y-10,width:Math.abs(X(z)-220),height:20,fill:z>2?'var(--o)':z<-2?'var(--r)':'var(--b)'}));
      pic.append(S('text',{x:z>=0?214:226,y:y+4,'text-anchor':z>=0?'end':'start','font-size':11.5,fill:'var(--ink)'},nm));
      pic.append(S('text',{x:z>=0?X(z)+5:X(z)-5,y:y+4,'text-anchor':z>=0?'start':'end','font-size':11,fill:'var(--mut)'},'Z = '+z.toFixed(1)))});
    T.replaceChildren(el('table',{class:'nums',style:'min-width:0;width:100%'},
      el('thead',{},el('tr',{},...['Pattern','Real','Random, mean','Spread','Z'].map(t=>el('th',{text:t})))),
      el('tbody',{},...res.map(r=>el('tr',{},el('td',{text:r[0]}),el('td',{text:String(r[1])}),el('td',{text:r[2].toFixed(1)}),el('td',{text:r[3].toFixed(1)}),el('td',{text:isFinite(r[4])?r[4].toFixed(1):'—'}))))));
    const top=res.reduce((a,b)=>b[4]>a[4]?b:a);
    m.textContent=`${top[0]}: ${top[1]} in the real network against ${top[2].toFixed(1)} ± ${top[3].toFixed(1)} in ${R} random ones with the same degrees, Z = ${top[4].toFixed(1)}. ${top[0]==='Feed-forward loop'?'The planted loops stand out, as they do in E. coli.':''}`}
  body('d-census').append(pic,slider('Random networks',10,200,10,R,String,v=>{R=v}),row(btn('Run the census',run)),m,T);draw();
})();

/* A short pulse and a long one: coherent feed-forward loop with an AND gate */
(()=>{
  let pulse=2,direct=false;
  const pic=svg(440,230,'X, Y and Z over time'),m=say();
  function sim(){const dt=0.02,Tend=10,K=0.5,a=1,out=[];let y=0,z=0;
    for(let t=0;t<=Tend;t+=dt){const x=t>=1&&t<1+pulse?1:0;
      y+=dt*(x-a*y);
      const on=direct?x:(x&&y>K?1:0);z+=dt*(on-a*z);out.push([t,x,y,z])}return out}
  function draw(){
    const d=sim(),X=t=>36+t*40,Y=(v,row)=>[60,130,206][row]-v*46;
    pic.replaceChildren();
    ['X','Y','Z'].forEach((nm,row)=>{if(direct&&row===1)return;
      pic.append(S('line',{x1:34,x2:436,y1:[60,130,206][row],y2:[60,130,206][row],stroke:'var(--rule)'}));
      pic.append(S('text',{x:14,y:[60,130,206][row]-18,'font-size':13,'font-weight':'600',fill:'var(--ink)'},nm));
      pic.append(S('path',{d:d.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[row+1],row).toFixed(1)).join(''),fill:'none',stroke:row===2?'var(--o)':'var(--b)','stroke-width':2}))});
    if(!direct)pic.append(S('line',{x1:34,x2:436,y1:Y(0.5,1),y2:Y(0.5,1),stroke:'var(--mut)','stroke-dasharray':'4 3'}));
    const zmax=Math.max(...d.map(p=>p[3]));
    m.textContent=direct?`X acts on Z directly: a pulse of ${pulse.toFixed(1)} time units raises Z to ${zmax.toFixed(2)}. Every burst gets through, however short.`
      :zmax<0.01?`A pulse of ${pulse.toFixed(1)} ends before Y reaches the dashed threshold, so Z never switches on. The loop has ignored it.`
      :`A pulse of ${pulse.toFixed(1)} lasts long enough for Y to cross the threshold. Z switches on after a delay and reaches ${zmax.toFixed(2)}.`}
  const tg=btn('Compare with direct regulation',function(){direct=!direct;this.textContent=direct?'Back to the feed-forward loop':'Compare with direct regulation';draw()},'btn quiet');
  body('d-ffl').append(pic,slider('Length of the pulse of X',0.2,6,.1,pulse,v=>v.toFixed(1),v=>{pulse=v;draw()}),m,row(tg));draw();
})();
