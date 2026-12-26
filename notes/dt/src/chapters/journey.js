const DT_J=[['Collects the clothes','before',0,'The basket has been full since Thursday.'],['Goes down, everything is full','before',-1,'Two floors in vain.'],['Goes down again','before',-1,'She cannot know from her room. Full again.'],['Takes out wet clothes of a stranger','before',-2,'She looks at the door and hopes that nobody comes.'],['Chooses a programme','during',-1,'The knob shows 1 to 9.'],['Waits in her room','during',1,'She drinks tea and phones her sister.'],['Comes too early, nine minutes left','after',-1,'She stands in front of the machine.'],['Hangs up the clothes','after',0,'There is just enough room.'],['Sees her clean work clothes','after',2,'Monday is saved.']];
/* Asha's Sunday */
(()=>{
  const J=DT_J,F={'-2':'very sad','-1':'sad',0:'neutral',1:'happy',2:'very happy'},m=say(),pic=svg(400,200,'Feelings of Asha along nine steps'),q=el('p',{}),bs=row(),nx=btn('Next step',()=>{i++;show()});let i=0,hit=0;
  const X=k=>26+k*43.5,Y=v=>92-v*30;
  function draw(n){pic.replaceChildren(S('path',{class:'axis',d:'M10 92H392','stroke-dasharray':'3 4'}),...[['before',0,3],['during',4,5],['after',6,8]].flatMap(([t,a,b])=>[S('rect',{x:X(a)-18,y:172,width:X(b)-X(a)+36,height:3,class:t==='during'?'f-o':'f-b'}),S('text',{x:(X(a)+X(b))/2,y:193,'text-anchor':'middle',class:'tick'},t)]),S('path',{d:n>1?'M'+J.slice(0,n).map((s,k)=>`${X(k)} ${Y(s[2])}`).join('L'):'M0 0',fill:'none',stroke:'var(--ink)','stroke-width':2}),...J.slice(0,n).flatMap((s,k)=>{const x=X(k),y=Y(s[2]),v=Math.sign(s[2]);return[S('circle',{cx:x,cy:y,r:11,fill:'var(--bg)',stroke:v<0?'var(--r)':v>0?'var(--g)':'var(--mut)','stroke-width':2.5}),S('circle',{cx:x-3.8,cy:y-2.5,r:1.4,fill:'var(--ink)'}),S('circle',{cx:x+3.8,cy:y-2.5,r:1.4,fill:'var(--ink)'}),S('path',{d:`M${x-4.5} ${y+4}q4.5 ${v*4} 9 0`,fill:'none',stroke:'var(--ink)','stroke-width':1.5})]}))}
  function show(){nx.hidden=true;if(i===J.length){q.textContent='The whole Sunday.';bs.replaceChildren(btn('Again',()=>{i=0;hit=0;show()},'btn quiet'));m.textContent=`You guessed ${hit} of 9. The low point is before the washing begins. The maker of the machine never sees it.`;draw(9);return}
    draw(i);q.textContent=`Step ${i+1}: ${J[i][0]}`;m.textContent='How does she feel?';bs.replaceChildren(...[['Sad',-1],['Neutral',0],['Happy',1]].map(([t,v])=>btn(t,()=>{$$('button',bs).forEach(z=>z.disabled=true);const ok=Math.sign(J[i][2])===v;hit+=ok;m.textContent=(ok?'Yes, ':'No, ')+F[J[i][2]]+'. '+J[i][3];nx.hidden=false;nx.textContent=i===J.length-1?'See the whole Sunday':'Next step';draw(i+1)},'btn quiet')))}
  body('d-map').append(el('div',{style:'max-width:560px'},pic),q,bs,m,row(nx));show();
})();
/* Repair two steps */
(()=>{
  const J=DT_J.map((s,i)=>i===8?['Forgets a sock, somebody has thrown it on the floor','after',-1,'']:s),m=say(),box=el('div',{class:'dt-c'}),on=new Set(),I=[],pic=svg(400,96,'Average and remembered feeling');
  const calc=s=>{const v=J.map((x,i)=>s.has(i)?1:x[2]),mean=v.reduce((a,b)=>a+b)/9,peak=v.reduce((a,b)=>Math.abs(b)>Math.abs(a)||(Math.abs(b)===Math.abs(a)&&b<a)?b:a);return[mean,(peak+v[8])/2]};
  let bm=-9,br=-9;for(let a=0;a<9;a++)for(let b=a+1;b<9;b++){const[x,y]=calc(new Set([a,b]));bm=Math.max(bm,x);br=Math.max(br,y)}
  const f=v=>(v<0?'−':'')+Math.abs(v).toFixed(1);
  function draw(){const c=calc(on),X=v=>220+v*70;pic.replaceChildren(S('path',{class:'axis',d:'M220 8V88'}),...[['average',c[0]],['memory',c[1]]].flatMap(([t,v],i)=>[S('text',{x:6,y:32+i*38,class:'tick'},t),S('rect',{x:Math.min(220,X(v)),y:16+i*38,width:Math.max(1.5,Math.abs(v)*70),height:22,class:v<0?'f-o':'f-b'}),S('text',{x:392,y:32+i*38,'text-anchor':'end',class:'tick'},f(v))]));
    I.forEach((c,i)=>c.disabled=on.size===2&&!on.has(i));const best=Math.abs(c[1]-br)<1e-9;
    m.textContent=on.size<2?`This time the day ends badly: a sock is on the floor. Choose ${2-on.size} step${on.size?'':'s'} to repair.`:best?'The worst moment and the last one. The memory rises from clearly bad to neutral, although most of the day is as before.':`The average improves to ${f(c[0])}, the memory only to ${f(c[1])}. The best choice reaches ${f(br)}. Think of the strongest and the last moment.`}
  J.forEach((x,i)=>{const c=el('input',{type:'checkbox',on:{change:e=>{e.target.checked?on.add(i):on.delete(i);draw()}}});I.push(c);box.append(el('label',{},c,x[0]))});
  body('d-fix').append(el('div',{style:'max-width:520px'},pic),box,m,el('p',{class:'lab',text:'Memory here: the mean of the strongest and the last feeling, on a scale from −2 to 2. A rough model.'}));draw();
})();
/* Eight minutes */
(()=>{
  const m=say(),pic=svg(400,120,'Walking and standing, real and felt time');let w=1,k=1.5;
  function draw(){const s=8-w,f=w+s*k,U=22;pic.replaceChildren(...[['real',w,s],['felt',w,s*k]].flatMap(([t,a,b],i)=>[S('text',{x:4,y:33+i*48,class:'tick'},t),S('rect',{x:50,y:16+i*48,width:Math.max(a*U*.62,.01),height:26,class:'f-b'}),S('rect',{x:50+a*U*.62,y:16+i*48,width:Math.max(b*U*.62,.01),height:26,class:'f-o'}),S('text',{x:396,y:33+i*48,'text-anchor':'end',class:'tick'},(a+b).toFixed(1)+' min')]));
    m.textContent=`${w} minute${w===1?'':'s'} of walking (blue) and ${s} of standing (orange). It feels like ${f.toFixed(1)} minutes. `+(s===0?'The suitcase is already there when you arrive.':w>=5?'The suitcase came no sooner, but there is hardly any time left for being annoyed.':'Most of the time you stand and look at an empty belt.')}
  body('d-wait').append(el('div',{style:'max-width:520px'},pic),slider('Minutes of walking',0,8,1,w,v=>String(v),v=>{w=v;draw()}),slider('Standing feels longer by the factor',1,2.5,.1,k,v=>v.toFixed(1),v=>{k=v;draw()}),m,el('p',{class:'lab',text:'The factor is an assumption that you can change, not a constant of nature.'}));draw();
})();
