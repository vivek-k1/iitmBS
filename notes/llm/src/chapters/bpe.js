const bqC=[['sing',3],['king',5],['sending',4],['ending',6],['bending',2]],bqRules=(()=>{let S=bpInit(bqC);const M=[];for(let i=0;i<7;i++){const b=bpBest(S)[0];M.push(b);S=bpMerge(S,b)}return M})();
(()=>{
  let S,M;const m=say(),L=el('div',{}),P=el('div',{}),tab=(h,r)=>el('table',{style:'min-width:0;width:100%'},el('thead',{},el('tr',{},...h.map(x=>el('th',{text:x})))),el('tbody',{},...r.map(w=>el('tr',{},...w.map(x=>el('td',{text:x}))))));
  function draw(last){L.replaceChildren(tab(['Times','Tokens of the word'],S.map(x=>[String(x.n),x.t.join(' · ')])));const q=[...bpPairs(S)].sort((a,b)=>b[1]-a[1]).slice(0,4);P.replaceChildren(q.length?tab(['Most frequent pairs','Count'],q.map(([k,n])=>[k,String(n)])):el('p',{text:'No pairs are left.'}));
    m.textContent=(last?`Merge ${M}: "${last[0]}" becomes "${last[0].replace(' ','')}", ${last[1]} times. `:'Nothing merged yet. ')+`Vocabulary ${9+M}, text ${bpSize(S)} tokens.`;nx.disabled=!q.length}
  const start=()=>{S=bpInit(bqC);M=0;draw()},nx=btn('Merge the most frequent pair',()=>{const b=bpBest(S);S=bpMerge(S,b[0]);M++;draw(b)});body('d-merge').append(L,P,m,row(nx,btn('Start again',start,'btn quiet')));start();
})();
(()=>{
  let w='sinking';const m=say(),box=el('p',{class:'lab',style:'font:400 18px/1.8 "Plex Mono",monospace;min-height:2em'}),inp=el('input',{id:'bq-word',type:'text',value:w,maxlength:'16',autocomplete:'off',spellcheck:'false'});
  function draw(){const s=w.toLowerCase().replace(/[^a-z]/g,'');if(!s){box.textContent='';m.textContent='Type a word.';return}const t=bpApply(s,bqRules),u=[...new Set(s)].filter(c=>!'bdegikns'.includes(c));box.textContent=t.map(x=>u.includes(x)?'?':x).join(' · ');m.textContent=`${t.length} piece${t.length>1?'s':''} for ${s.length} letters. `+(u.length?`"${u.join(', ')}" never occurred in the training text and is unknown.`:t.length>s.length*.8?'None or hardly any of the rules fit. The word stays in letters.':'The sign _ marks the end of the word.')}
  inp.addEventListener('input',()=>{w=inp.value;draw()});body('d-apply').append(el('p',{class:'ans'},el('label',{for:'bq-word',text:'Your word'}),inp),box,m,row(...['ending','sinking','begin','bedding'].map(x=>btn(x,()=>{w=inp.value=x;draw()},'btn quiet'))));draw();
})();
(()=>{
  const R={Hindi:[4.78,1.57,1.31],Tamil:[7.63,1.98,1.47],Odia:[12.48,5.01,1.43],Santali:[12.76,13.72,1.81]},T=['GPT-4','GPT-4o','Sarvam-30B'];let l='Hindi',n=1000;const m=say(),W=620,pic=svg(W,170,'Tokens of the same text in English and another language');
  function draw(){const r=R[l],mx=14;pic.replaceChildren();[['English',1],...T.map((t,i)=>[t,r[i]])].forEach(([t,v],i)=>{const y=8+i*40;pic.append(S('text',{x:118,y:y+20,class:'lab','text-anchor':'end'},t),S('rect',{x:128,y,width:v/mx*400,height:28,class:i?'f-b':'f-m'}),S('text',{x:136+v/mx*400,y:y+20,class:'tick'},Math.round(n*v).toLocaleString('en-GB')))});
    m.textContent=`${n.toLocaleString('en-GB')} tokens in English become about ${Math.round(n*r[0]).toLocaleString('en-GB')} in ${l} with the vocabulary of GPT-4. Of a memory of 8000 tokens, the English text takes ${Math.round(n/80)} per cent, the other ${n*r[0]>8000?'does not fit any more':Math.round(n*r[0]/80)+' per cent'}.`}
  body('d-tax').append(row(choice('Language',Object.keys(R).map(k=>[k,k]),l,v=>{l=v;draw()})),pic,m,slider('English tokens',200,4000,100,n,String,v=>{n=v;draw()}));draw();
})();
