(()=>{
  let w='like',out=[];const m=say(),o=el('p',{class:'lab'}),W=560,pic=svg(W,170,'Which word follows, and how often'),K=['i','like','to','tea','the','is'];
  function draw(){const L=lmNext(w);pic.replaceChildren(S('text',{x:8,y:18,class:'lab strong'},`after "${w}"`));L.forEach(([x,p,n],i)=>{const y=34+i*34;pic.append(S('text',{x:112,y:y+19,class:'lab','text-anchor':'end'},x),S('rect',{x:122,y,width:p*350,height:26,class:'f-b'}),S('text',{x:130+p*350,y:y+19,class:'tick'},p.toFixed(2)))});
    o.textContent=out.length?out.join(' '):'';m.textContent=out.length>14?'Pairs of neighbours are fine, but the sentences wander. The model has forgotten everything except the last word.':out.length?'Each word was drawn from the bars of the word before it.':`"${w}" occurs ${lmText.filter(x=>x===w).length} times. The bars show what came next.`}
  body('d-bigram').append(row(choice('Word',K.map(k=>[k,k]),w,v=>{w=v;out=[];draw()})),pic,row(btn('Write 20 words',()=>{out=lmWrite(w,20,1,Math.random);draw()})),o,m);draw();
})();
(()=>{
  const P=[.5,.4,.6,.5],m=say(),W=620,pic=svg(W,150,'Probability of the four true tokens');
  function draw(){const L=-P.reduce((a,p)=>a+Math.log(p),0)/4,x=Math.exp(L),i=P.indexOf(Math.min(...P));pic.replaceChildren(S('path',{d:`M20 122H${W-10}`,class:'axis'}));P.forEach((p,j)=>pic.append(S('rect',{x:55+j*145,y:122-p*96,width:80,height:Math.max(1,p*96),class:j===i&&p<.1?'f-o':'f-b'}),S('text',{x:95+j*145,y:114-p*96,class:'tick','text-anchor':'middle'},p.toFixed(2)),S('text',{x:95+j*145,y:142,class:'lab','text-anchor':'middle'},'token '+(j+1))));
    m.textContent=`Loss ${neg(L,2)}, perplexity ${neg(x,1)}: as unsure as with about ${neg(x,1)} equal choices. `+(P[i]<.05?'One surprise is enough to ruin the average, because the logarithm punishes a confident miss.':'')}
  body('d-ppl').append(pic,m,...P.map((p,j)=>slider('Token '+(j+1),.01,.99,.01,p,v=>v.toFixed(2),v=>{P[j]=v;draw()})));draw();
})();
(()=>{
  const T=[['Mood',['<s>','I liked the film','<e>'],'positive or negative','One text, so no border is needed.'],['Does it follow?',['<s>','All shops are closed','<$>','I can buy bread','<e>'],'yes, no or open','The border <$> separates the two statements.'],['Similar?',['<s>','text A','<$>','text B','<e>'],'similar or not','There is no natural order here. So both orders are computed, A before B and B before A, and the results are added.'],['Choose an answer',['<s>','question','<$>','answer 1','<e>'],'one score','One row for each possible answer. A softmax over the scores of all rows picks one.']];let k=0;const m=say(),box=el('div',{style:'display:flex;flex-wrap:wrap;gap:6px;margin:14px 0'});
  function draw(){const t=T[k];box.replaceChildren(...t[1].map((x,i)=>el('span',{class:'lab',text:x,style:`padding:8px 12px;border:1.5px solid var(${i===t[1].length-1?'--b':'--mut'});border-radius:6px;font:400 15px/1.3 "Plex Mono",monospace;${i===t[1].length-1?'color:var(--b);font-weight:600':''}`})));m.textContent=`${t[3]} The blue last token has seen everything, and its vector decides: ${t[2]}.`}
  body('d-format').append(row(choice('Task',T.map((t,i)=>[t[0],i]),0,v=>{k=v;draw()})),box,m);draw();
})();
