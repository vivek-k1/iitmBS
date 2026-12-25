(()=>{
  const N=['s1','s2','s3','s4'];let M=['TTGACC','TAGACT','TTGAGC','TTCACC'],sel=[0,2];const m=say(),box=el('div',{}),tab=el('div',{}),pic=svg(400,170,'Logo of the profile');
  function draw(){const C=mfCount(M),P=mfProf(M),k=M[0].length;
    const kk=M[0].length,rows=M.flatMap((w,i)=>{const cells=[...w].map((c,j)=>{const z=btn(c,()=>{M=M.map((x,q)=>q!==i?x:x.slice(0,j)+mfL[(mfL.indexOf(c)+1)%4]+x.slice(j+1));sel=[i,j];draw();$$('#d-prof .lt')[i*kk+j].focus()},'lt');z.style.cssText='font:inherit;border:0;padding:0 2px;cursor:pointer;background:'+(i===sel[0]&&j===sel[1]?'var(--ot)':'none')+';color:var('+(c===mfCons(M)[j]?'--ink':'--o')+')';z.setAttribute('aria-label','Letter '+(j+1)+' of '+N[i]+': '+c+'. Change it');return z});return[el('span',{style:'font-weight:400;color:var(--mut)',text:N[i]+'  '}),...cells,el('span',{text:'\n'})]});
    box.replaceChildren(el('div',{class:'scroll'},el('p',{style:'font:700 19px/1.6 "Plex Mono",monospace;margin:0;white-space:pre'},...rows,el('span',{style:'color:var(--b);font-weight:700',text:'    '+mfCons(M)}),el('span',{style:'font-weight:400;color:var(--mut)',text:'  consensus'}))));
    tab.replaceChildren(el('p',{class:'lab',style:'margin:14px 0 2px',text:'Counts, and profile below'}),lgTab(C,{hot:[sel[1],mfL.indexOf(M[sel[0]][sel[1]])]}),lgTab(P,{hot:[sel[1],mfL.indexOf(M[sel[0]][sel[1]])]}));lgLogo(pic,P,400,170);
    const j=sel[1],col=P[j];m.textContent=`Score ${mfScore(M)}: ${mfCount(M).map(c=>M.length-Math.max(...c)).join(' + ')}. Column ${j+1} has the entropy ${mfH(col).toFixed(2)}, so its height in the logo is ${(2-mfH(col)).toFixed(2)}. Tap a letter to change it.`}
  body('d-prof').append(box,tab,pic,m,row(btn('Start again',()=>{M=['TTGACC','TAGACT','TTGAGC','TTCACC'];draw()},'btn quiet')));draw();
})();
(()=>{
  let a=10,c=0,g=0,t=0;const SL=[['A',x=>a=x],['C',x=>c=x],['G',x=>g=x],['T',x=>t=x]],m=say(),pic=svg(300,200,'A single column as a logo'),W=[];
  function draw(){const n=a+c+g+t||1,P=[[a/n,c/n,g/n,t/n]];lgLogo(pic,P,300,200,{labels:false});const h=mfH(P[0]);m.textContent=`Shares ${P[0].map(x=>x.toFixed(2)).join(', ')}. Entropy ${h.toFixed(3)}, height ${(2-h).toFixed(3)} bits.${h<.01?' One letter only: the column is certain.':h>1.99?' All four equally often: nothing is known about this place.':''}`}
  body('d-logo').append(...SL.map(([L,f])=>slider(L,0,10,1,L==='A'?10:0,String,x=>{f(x);draw()})),el('div',{style:'max-width:320px'},pic),m);draw();
})();
(()=>{
  const seq='AAGTCGCCTTAAAT',P=[[0,1/8,5/8,1/4],[1/8,3/4,1/8,0],[1/4,5/8,0,1/8],[1/8,0,1/8,3/4],[1/4,0,0,3/4],[3/4,1/4,0,0]];let i=5;const m=say(),box=el('div',{}),bar=svg(520,120,'Probability at each place');
  function draw(){const W=mfWin(seq,6),p=W.map(w=>mfP(w,P)),t=p.reduce((x,y)=>x+y,0),mx=Math.max(...p);
    box.replaceChildren(el('p',{style:'font:700 19px/1.5 "Plex Mono",monospace;margin:0 0 6px;white-space:pre'},...[...seq].map((c,j)=>el('span',{style:j>=i&&j<i+6?'color:var(--o)':'color:var(--mut)',text:c}))),lgTab(P,{hot:[0,-1]}),el('p',{class:'lab',style:'margin:8px 0 0',text:`${W[i]}: ${[...W[i]].map((c,j)=>{const v=P[j][mfL.indexOf(c)];return v===0?'0':v===1?'1':`${Math.round(v*8)}/8`}).join(' · ')} = ${p[i].toFixed(4)}`}));
    const X=j=>34+j*54;bar.replaceChildren(S('path',{class:'axis',d:`M30 94H${X(W.length)}`}));W.forEach((_,j)=>{const h=mx?p[j]/mx*74:0;bar.append(S('rect',{x:X(j)+6,y:94-h,width:38,height:Math.max(h,1.5),style:`fill:var(${j===i?'--o':'--b'});opacity:${j===i?1:.5}`}),S('text',{x:X(j)+25,y:112,'text-anchor':'middle',class:'tick'},String(j+1)))});
    m.textContent=p[i]===0?`Place ${i+1}: one letter has the share 0, so the whole product is 0.`:`Place ${i+1}: ${p[i].toFixed(4)}. Of the sum over all places, that is ${(100*p[i]/t).toFixed(1)} per cent.${p[i]===mx?' This is the best place.':''}`}
  body('d-scan').append(slider('Place',1,seq.length-5,1,i+1,String,x=>{i=x-1;draw()}),box,bar,m);draw();
})();
(()=>{
  let k=8,n=600,t=10;const m=say(),T=el('div',{}),sup=x=>String(x).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]),f=x=>x<1e6?Math.round(x).toLocaleString('en-GB'):x.toExponential(1).replace(/e\+?(\d+)/,(_,e)=>' · 10'+sup(+e)),dur=s=>s<1?'less than a second':s<120?Math.round(s)+' seconds':s<7200?Math.round(s/60)+' minutes':s<172800?Math.round(s/3600)+' hours':s<6.3e7?Math.round(s/86400)+' days':f(s/3.156e7)+' years';
  function draw(){const A=Math.pow(n-k+1,t),B=Math.pow(4,k)*n*t*k;T.replaceChildren(el('div',{class:'scroll'},el('table',{class:'nums',style:'min-width:0'},el('thead',{},el('tr',{},...['Way','Steps','Time'].map(x=>el('th',{text:x})))),el('tbody',{},el('tr',{},el('td',{text:'All sets of places'}),el('td',{text:f(A)}),el('td',{text:dur(A/1e9)})),el('tr',{},el('td',{text:'All words'}),el('td',{text:f(B)}),el('td',{text:dur(B/1e9)}))))));
    m.textContent=`${t} sequences of ${n} letters, motif of ${k} letters. The second way is ${A>B?f(A/B)+' times faster':'slower, by a factor of '+f(B/A)}. A thousand million steps per second.`}
  body('d-median').append(slider('Length of the motif',4,16,1,k,String,x=>{k=x;draw()}),slider('Length of a sequence',100,1000,100,n,String,x=>{n=x;draw()}),slider('Sequences',4,20,1,t,String,x=>{t=x;draw()}),T,m);draw();
})();
