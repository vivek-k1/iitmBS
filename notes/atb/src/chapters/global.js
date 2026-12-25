(()=>{
  const v='GATTCACA',w='GCATGCA';let o={m:1,x:1,g:1};const m=say(),A=el('div',{}),pic=svg(100,100,'Table of scores with the best path');
  function draw(){const T=alTable(v,w,o),t=alTrace(v,w,T),L=alAll(v,w,T),c=(f)=>[...t.a].filter((x,i)=>f(x,t.b[i])).length,mt=c((p,q)=>p===q),g=c((p,q)=>p==='-'||q==='-'),x=t.a.length-mt-g;alGrid(pic,v,w,T.s,{path:t.path,P:T.P,only:true});A.replaceChildren(alShow(t.a,t.b));
    m.textContent=`${mt} matches, ${x} mismatch${x===1?'':'es'}, ${g} gap${g===1?'':'s'}: score ${neg(T.best,Number.isInteger(T.best)?0:1)}. ${L.length===1?'This is the only best alignment.':`There are ${L.length} equally good ones.`} ${o.x>2*o.g?'Two gaps are cheaper than a mismatch now.':o.x===2*o.g?'Two gaps cost as much as a mismatch.':''}`}
  body('d-score').append(slider('Price of a mismatch',0,4,.5,o.x,String,z=>{o={...o,x:z};draw()}),slider('Price of a gap',0,4,.5,o.g,String,z=>{o={...o,g:z};draw()}),A,m,el('div',{class:'scroll'},pic));draw();
})();
(()=>{
  const v='TAC',w='TGAC',o={m:1,x:1,g:2},T=alTable(v,w,o);let k,err;const m=say(),pic=svg(100,100,'Table to fill in'),B=row(),order=[];for(let i=1;i<=v.length;i++)for(let j=1;j<=w.length;j++)order.push([i,j]);
  function draw(t){const s=T.s.map((r,i)=>r.map((x,j)=>!i||!j||order.findIndex(q=>q[0]===i&&q[1]===j)<k?x:null)),done=k===order.length;alGrid(pic,v,w,s,done?{path:alTrace(v,w,T).path,P:T.P,only:true}:{hot:order[k]});
    if(done){B.replaceChildren(btn('Start again',start,'btn quiet'));m.textContent=`Done, ${err} mistake${err===1?'':'s'}. The score is ${T.best}. The blue path gives the alignment ${alTrace(v,w,T).a} over ${alTrace(v,w,T).b}.`;return}
    const[i,j]=order[k],eq=v[i-1]===w[j-1],C=[['from above',T.s[i-1][j]-o.g,`${neg(T.s[i-1][j],0)} − 2`],['from the left',T.s[i][j-1]-o.g,`${neg(T.s[i][j-1],0)} − 2`],['diagonal',T.s[i-1][j-1]+(eq?1:-1),`${neg(T.s[i-1][j-1],0)} ${eq?'+':'−'} 1`]],b=Math.max(...C.map(x=>x[1]));
    B.replaceChildren(...C.map(([n,x,f])=>btn(`${n}: ${f}`,()=>{if(x===b){k++;draw(`Right, ${neg(x,0)}.${C.filter(y=>y[1]===b).length>1?' Two ways are equally good here.':''}`)}else{err++;m.textContent=`${f} is ${neg(x,0)}. Another way gives more.`}},'btn quiet')));
    m.textContent=(t?t+' ':'')+`Next cell: ${v[i-1]} and ${w[j-1]}, ${eq?'a match':'a mismatch'}. Which way gives the largest value?`}
  const start=()=>{k=0;err=0;draw()};body('d-fill').append(el('p',{class:'lab',text:'Match +1, mismatch −1, gap −2. The border is already filled.'}),el('div',{class:'scroll'},pic),m,B);start();
})();
(()=>{
  const v='ATCATCTTTGG',w='ATCATTGG',T=alTable(v,w,{m:1,x:1,g:1}),L=alAll(v,w,T).sort((a,b)=>(a[1].match(/-+/g).length)-(b[1].match(/-+/g).length)||b[1].indexOf('-')-a[1].indexOf('-'));let k=0;const m=say(),A=el('div',{});
  function draw(){const[a,b]=L[k],g=b.match(/-+/g).length,lost=[...a].filter((c,i)=>b[i]==='-').join('');A.replaceChildren(alShow(a,b));m.textContent=`Best alignment ${k+1} of ${L.length}, score ${T.best}. ${g===1?`One gap in one piece. Missing letters: ${lost}.`:`The gap is torn into ${g} pieces.`} ${g===1?'With this simple price per letter, torn gaps are just as good. The next chapter changes that.':''}`}
  body('d-ties').append(A,m,row(btn('Next best alignment',()=>{k=(k+1)%L.length;draw()})));draw();
})();
