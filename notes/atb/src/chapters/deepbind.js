const dbK=8,dbW='TTGACCTA',dbL=24;
const dbMake=(n,L,R)=>{const d=[],S=[];for(let i=0;i<n;i++){const pos=i%2===0;let s=[...Array(L)].map(()=>mfL[Math.floor(R()*4)]).join('');if(pos){const p=Math.floor(R()*(L-8)),w=[...dbW];w[Math.floor(R()*8)]=mfL[Math.floor(R()*4)];s=s.slice(0,p)+w.join('')+s.slice(p+8)}S.push([s,pos?1:0]);d.push([nwOne(s,dbK-1),pos?1:0])}return{d,S}};
const dbLogo=(M,pic,W,H)=>{const P=M.map(c=>{const m=Math.max(...c),e=c.map(x=>Math.exp((x-m)*3)),t=e.reduce((a,b)=>a+b,0);return e.map(x=>x/t)});lgLogo(pic,P,W,H)};
(()=>{
  const seq='CATTGACCTAGCATGACGTA',M=[[-.9,-.7,-.5,1.2],[-.8,-.6,-.7,1.1],[-.9,-.7,1.3,-.8],[1.1,-.9,-.5,-.6],[-.8,1.2,-.7,-.9],[-.9,1.1,-.6,-.5]];let b=.5,pad=1;
  const m=say(),pic=svg(560,180,'Values along the sequence'),lg=svg(330,130,'The filter as a logo');
  function draw(){const X=nwOne(seq,pad?M.length-1:0),v=nwConv(X,M),r=v.map(x=>nwRect(x,b)),mx=Math.max(...r),at=r.indexOf(mx),W=560,x0=26,
     letters=(pad?'\u00b7'.repeat(M.length-1):'')+seq+(pad?'\u00b7'.repeat(M.length-1):''),lw=(W-46)/letters.length,
     top=Math.max(...v,b+.1),Y=u=>114-u/top*84,cx=j=>x0+(j+M.length/2)*lw;
    pic.replaceChildren(S('path',{class:'axis',d:`M${x0-4} 114H${W-16}`}));
    v.forEach((u,j)=>{const on=r[j]>0,y=Math.min(Y(u),114);pic.append(S('rect',{x:cx(j)-lw/2,y,width:Math.max(lw-1.5,1),height:Math.max(114-y,1),style:`fill:var(${j===at&&mx>0?'--o':'--b'});opacity:${on?(j===at?1:.6):.18}`}))});
    pic.append(S('path',{d:`M${x0-4} ${Y(b)}H${W-16}`,style:'stroke:var(--mut);stroke-width:1.5;stroke-dasharray:5 4'}),S('text',{x:W-14,y:Y(b)+4,class:'tick'},'b'),S('text',{x:x0,y:14,class:'tick',style:'font-size:13px'},'value of the filter at each place'));
    [...letters].forEach((c,j)=>pic.append(S('text',{x:x0+(j+.5)*lw,y:134,'text-anchor':'middle',class:'tick',style:`font-size:12px;${mx>0&&j>=at&&j<at+M.length?'fill:var(--o);font-weight:700':''}`},c)));
    pic.append(S('text',{x:x0,y:162,class:'tick',style:'font-size:13px'},pad?'ends padded with 0.25':'ends not padded'));
    dbLogo(M,lg,330,130);
    m.textContent=mx>0?`The largest value after the threshold is ${mx.toFixed(2)}, at place ${at+1}, where the sequence reads ${letters.slice(at,at+M.length)}. Only this one number goes on.`:'Nothing is above the threshold, so the filter passes on 0.'}
  pic.style.maxWidth='560px';
  body('d-conv').append(slider('Threshold b',0,3,.1,b,x=>x.toFixed(1),x=>{b=x;draw()}),choice('Ends',[['padded',1],['not padded',0]],1,x=>{pad=x;draw()}),el('div',{class:'scroll'},pic),lg,m);draw();
})();
(()=>{
  let hist=[],net=null,busy=false;const m=say(),pl=svg(500,150,'Error while training'),lg=svg(340,130,'The filter as a logo');
  function draw(txt){if(!hist.length)pl.replaceChildren();else{const mx=Math.max(...hist),mn=Math.min(...hist),X=i=>36+i*(450/Math.max(1,hist.length-1)),Y=v=>126-((v-mn)/Math.max(1e-9,mx-mn))*98;
    pl.replaceChildren(S('path',{class:'axis',d:'M30 130H490'}),S('text',{x:30,y:16,class:'tick',style:'font-size:13px'},'error on the training data'),S('path',{class:'c-b',d:hist.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('')}));}
    if(net)dbLogo(net.M,lg,340,130);else lg.replaceChildren();m.textContent=txt}
  const run=async()=>{if(busy)return;busy=true;draw('Training on 120 sequences, in half of which TTGACCTA is hidden with one letter changed. Everything starts at random.');
    await new Promise(r=>setTimeout(r,30));net=nwInit(dbK,Math.random);hist=[];const tr=dbMake(120,dbL,Math.random);
    for(let s=0;s<900;s++){net=nwStep(net,tr.d,.5);if(s%30===0)hist.push(nwLoss(net,tr.d))}
    const te=dbMake(120,dbL,Math.random),a=nwAcc(net,te.d);busy=false;
    draw(`Trained. On 120 sequences it has never seen it is right ${Math.round(a*100)} per cent of the time. The filter is drawn below: compare it with TTGACCTA.`)};
  body('d-train').append(pl,lg,m,row(btn('Train',run)));draw('Press to train.');
})();
(()=>{
  let busy=false;const m=say(),box=el('div',{}),leg=el('p',{class:'lab'});
  const run=async()=>{if(busy)return;busy=true;m.textContent='Training…';await new Promise(r=>setTimeout(r,30));
    let net=nwInit(dbK,Math.random);const tr=dbMake(120,dbL,Math.random);for(let s=0;s<900;s++)net=nwStep(net,tr.d,.5);
    const te=dbMake(2,dbL,Math.random),seq=te.S[0][0],f=s=>nwFor(net,nwOne(s,dbK-1)).p,p0=f(seq),Mp=nwMap(f,seq),
     mx=Math.max(1e-9,...Mp.map(r=>Math.max(...r.map(Math.abs)))),cell=Math.min(24,500/seq.length),pic=svg(seq.length*cell+34,4*cell+34,'Mutation map');
    [...mfL].forEach((L2,i)=>{pic.append(S('text',{x:8,y:i*cell+cell*.72,class:'tick',style:'font-size:12px'},L2));
      [...seq].forEach((c,j)=>{const v=Mp[j][i];pic.append(S('rect',{x:26+j*cell,y:i*cell,width:cell-1,height:cell-1,style:`fill:var(${v<0?'--o':'--b'});opacity:${c===L2?.08:Math.min(1,Math.abs(v)/mx)}`}))})});
    [...seq].forEach((c,j)=>pic.append(S('text',{x:26+j*cell+cell/2,y:4*cell+16,'text-anchor':'middle',class:'tick',style:'font-size:12px'},c)));
    pic.style.maxWidth=(seq.length*cell+34)+'px';box.replaceChildren(el('div',{class:'scroll'},pic));
    leg.textContent='Orange: the score falls if this letter were put here. Blue: it rises. Pale: it hardly matters. The row of the letter that is already there is left blank.';
    busy=false;m.textContent=`A trained model and one sequence, whose score is ${p0.toFixed(3)}. Each square says how that score moves if the letter below were replaced.`};
  body('d-map').append(box,leg,m,row(btn('Train and draw',run)));m.textContent='Press to train a model and look inside it.';
})();
