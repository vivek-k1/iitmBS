/* Do they see each other's votes? */
(()=>{
  const m=say(),pic=svg(400,170,'How often the best idea wins');let n=15,w=60;const Q=[1,.75,.6,.45,.3];
  function run(open,seed){const R=rnd(seed),nz=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(2*Math.PI*R()),V=[0,0,0,0,0];for(let i=0;i<n;i++){let b=-1,bv=-1e9;for(let k=0;k<5;k++){const v=Q[k]+nz()*.75+(open?w/100*V[k]:0);if(v>bv){bv=v;b=k}}V[b]++}const mx=Math.max(...V),T=V.map((v,k)=>v===mx?k:-1).filter(k=>k>=0);return T[Math.floor(R()*T.length)]===0}
  function draw(){const K=1500;let a=0,b=0;for(let s=1;s<=K;s++){a+=run(false,s*7927);b+=run(true,s*7927)}a=Math.round(a/K*100);b=Math.round(b/K*100);
    pic.replaceChildren(...[['all at once',a,'f-b'],['one by one',b,'f-o']].flatMap(([t,v,c],i)=>[S('text',{x:4,y:46+i*58,class:'tick'},t),S('rect',{x:118,y:24+i*58,width:200,height:34,fill:'none',stroke:'var(--rule)'}),S('rect',{x:118,y:24+i*58,width:v*2,height:34,class:c}),S('text',{x:328,y:46+i*58,class:'tick'},v+' %')]),S('path',{d:'M158 14V130',stroke:'var(--mut)','stroke-dasharray':'3 4'}),S('text',{x:158,y:148,'text-anchor':'middle',class:'tick'},'pure chance'));
    m.textContent=`With ${n} people voting at the same time the best idea wins in ${a} per cent of the cases. If they vote one after the other and see the dots: ${b} per cent. `+(a-b>=8?'The first votes pull the others along.':w===0?'Without any influence there is no difference.':'Here the influence costs little.')}
  body('d-vote').append(el('div',{style:'max-width:520px'},pic),slider('People',3,25,2,n,v=>String(v),v=>{n=v;draw()}),slider('How strongly visible dots attract',0,100,20,w,v=>v+' %',v=>{w=v;draw()}),m,el('p',{class:'lab',text:'A model: everybody has a rough impression of five ideas and may be mistaken. 1,500 votes for each bar.'}));draw();
})();
/* Compare with today */
(()=>{
  const K=['Fewer trips in vain','Strange clothes left alone','Works without a phone','Costs','Freedom to wash at any time'],C={Message:[1,0,-1,-1,0],Lamp:[1,0,0,-1,0],Basket:[0,1,0,0,0],'Fixed days':[1,0,0,0,-1]},W=[3,2,1,1,2];
  const m=say(),tb=el('div',{class:'scroll'}),mix=()=>C.Lamp.map((v,i)=>i===3?Math.min(v,C.Basket[i]):Math.max(v,C.Basket[i]));let on=false;
  const sg=v=>v>0?'+':v<0?'−':'0',f=v=>v>0?'+'+v:v<0?'−'+-v:'0';
  function draw(){const L=Object.entries(C).concat(on?[['Lamp + basket',mix()]]:[]),s=L.map(([t,v])=>v.reduce((a,x,i)=>a+x*W[i],0)),mx=Math.max(...s),win=L.filter((x,i)=>s[i]===mx).map(x=>x[0]);
    const h=el('tr',{},el('th',{text:'Compared with today'}),...L.map(x=>el('th',{text:x[0]}))),t=el('table',{class:'nums'},el('thead',{},h),el('tbody',{},...K.map((k,i)=>el('tr',{},el('td',{text:k}),...L.map(x=>el('td',{text:sg(x[1][i])})))),el('tr',{},el('td',{},el('b',{text:'Sum with your weights'})),...s.map(v=>el('td',{},el('b',{text:f(v)}))))));tb.replaceChildren(t);
    const so=[...s].sort((a,b)=>b-a);m.textContent=win.length>1?`${win.join(' and ')} are level. The table cannot decide this. Try both on a small scale.`:`${win[0]} leads by ${so[0]-so[1]}. `+(on&&win[0]==='Lamp + basket'?'The combination takes the plus of both. It did not exist before the comparison.':so[0]-so[1]<=1?'A small lead. Change one weight, and it may be gone.':'Where does it have no plus? Could another idea help there?')}
  const S1=K.map((k,i)=>slider('Weight: '+k.toLowerCase(),0,3,1,W[i],v=>String(v),v=>{W[i]=v;draw()}));body('d-pugh').append(tb,...S1,choice('Combination',[['Single ideas',false],['Add lamp + basket',true]],false,v=>{on=v;draw()}),m);draw();
})();
/* One sentence */
vQuiz('d-pitch',[
 ['A team with an idea for farmers.',['Our platform uses sensors, a cloud and artificial intelligence to optimise irrigation.','For farmers who water at noon because the electricity comes then: a tank that fills at noon and waters at night.','We want to revolutionise agriculture.'],1,'Whom, which trouble, what it does. You can see it.'],
 ['A team with an idea for parents.',['For parents who hear of the school trip on the evening before: every message of the school on one page on the fridge.','An app with calendar, chat, photos, payments and weather.','Communication is important to us.'],0,'One leading idea. The app with five functions has none.'],
 ['A team with an idea for a museum.',['An interactive visitor experience with added value.','Audio guide 2.0.','For visitors who are tired after an hour: three pictures, three stories, forty minutes, and then coffee.'],2,'You know who it is for, and what is left out.']],
 'Which sentence shows a person and a difference?','Would you still know tomorrow who it is for?');
