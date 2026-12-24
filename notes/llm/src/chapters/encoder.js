(()=>{
  const C=['animal','street','it','was','tired'],A=[[.80,.06,.06,.04,.04],[.04,.03,.05,.82,.06]];let k=0;const m=say(),box=el('div',{});
  const T=['Head 1 connects the pronoun with its noun.','Head 2 connects the pronoun with its verb.','A single head with one budget has to share. It gets a blurred mixture of noun and verb, and neither comes through clearly.'];
  function draw(){const w=k<2?A[k]:C.map((_,j)=>(A[0][j]+A[1][j])/2);box.replaceChildren(heat(['it'],C,[w],{label:'Weights of the word it',left:50,cw:104,ch:52}));m.textContent=T[k]+' The numbers are made up for this picture.'}
  body('d-heads').append(row(choice('Head',[['Head 1',0],['Head 2',1],['Only one head',2]],0,v=>{k=v;draw()})),box,m);draw();
})();
(()=>{
  const F=n=>n>=1e9?(n/1e9).toFixed(2)+' billion':n>=1e6?(n/1e6).toFixed(2)+' million':n.toLocaleString('en-GB'),D=[128,256,512,768,1024,2048,4096],H=[1,2,4,8,16,32];let d=2,h=3,f=4,L=6;const m=say(),W=620,Hh=120,pic=svg(W,Hh,'Weights of attention and feed-forward network in one layer');
  function draw(){const D0=D[d],a=4*D0*D0,ff=f*D0,b=2*D0*ff+ff+D0,t=a+b,x=a/t*(W-40);pic.replaceChildren(S('rect',{x:20,y:46,width:x,height:40,class:'f-b'}),S('rect',{x:20+x,y:46,width:W-40-x,height:40,class:'f-o'}),S('text',{x:20,y:34,class:'cb'},`attention ${Math.round(a/t*100)}%`),S('text',{x:W-20,y:34,class:'co','text-anchor':'end'},`feed-forward ${Math.round(b/t*100)}%`));
    m.textContent=`Attention: ${F(a)}. Feed-forward: ${F(b)}. One layer: ${F(t)}. ${L} layer${L>1?'s':''}: ${F(t*L)}. Each of the ${H[h]} head${h?'s':''} has width ${D0/H[h]}.`}
  body('d-count').append(pic,m,slider('Width',0,6,1,d,v=>String(D[v]),v=>{d=v;draw()}),slider('Heads',0,5,1,h,v=>String(H[v]),v=>{h=v;draw()}),slider('Feed-forward, times the width',1,8,1,f,v=>v+' ×',v=>{f=v;draw()}),slider('Layers',1,48,1,L,String,v=>{L=v;draw()}));draw();
})();
(()=>{
  let p=5;const d=512,m=say(),W=620,H=250,pic=svg(W,H,'Work of a recurrent layer and a self-attention layer by length'),X=v=>62+(v-3)/11*(W-90),Y=v=>H-38-(v-11)/27*(H-60),lg=Math.log2;
  function draw(){const T=2**p,a=T*T*d,r=T*d*d,path=f=>'M'+Array.from({length:12},(_,i)=>`${X(i+3).toFixed(1)} ${Y(lg(f(2**(i+3)))).toFixed(1)}`).join('L');
    pic.replaceChildren(S('path',{d:`M62 14V${H-38}H${W-14}`,class:'axis'}),S('path',{d:path(t=>t*d*d),class:'c-o'}),S('path',{d:path(t=>t*t*d),class:'c-b'}),S('circle',{cx:X(p),cy:Y(lg(r)),r:6,class:'f-o'}),S('circle',{cx:X(p),cy:Y(lg(a)),r:6,class:'f-b'}),S('text',{x:X(3)+6,y:Y(lg(8*d*d))-26,class:'co'},'recurrent'),S('text',{x:X(4.2),y:Y(lg(2**4.2*2**4.2*d))+26,class:'cb'},'attention'),S('text',{x:W/2,y:H-6,class:'lab','text-anchor':'middle'},'words, doubling each step'),S('text',{x:18,y:H/2,class:'lab','text-anchor':'middle',transform:`rotate(-90 18 ${H/2})`},'work'));
    [3,5,7,9,11,13].forEach(v=>pic.append(S('text',{x:X(v),y:H-22,class:'tick','text-anchor':'middle'},String(2**v))));
    const q=a/r;m.textContent=`${T} words. The recurrent layer waits ${T} times in a row, attention does everything in one go. Work: `+(q===1?'exactly the same for both, because length and width are equal.':q<1?`attention needs only 1/${1/q} of the recurrent layer.`:`attention needs ${q} times as much as the recurrent layer.`)}
  body('d-steps').append(pic,m,slider('Words',3,14,1,p,v=>String(2**v),v=>{p=v;draw()}));draw();
})();
(()=>{
  const E={dog:[1,.2],bites:[.3,1],man:[.8,-.5]},O=[['dog','bites','man'],['man','bites','dog'],['bites','dog','man']],P={0:[0,0],1:[.5,.3],2:[-.4,.6]};let o=0,pos=false;const m=say(),t=el('div',{}),v2=v=>`(${neg(v[0],3)}, ${neg(v[1],3)})`;
  const out=ws=>{const X=ws.map((w,i)=>E[w].map((v,k)=>v+(pos?P[i][k]:0)));return X.map(x=>{const a=soft(X.map(y=>x[0]*y[0]+x[1]*y[1]));return[0,1].map(k=>a.reduce((s,w,j)=>s+w*X[j][k],0))})};
  function draw(){const z=out(O[o]),z0=out(O[0]);t.replaceChildren(el('table',{style:'min-width:0;width:100%'},el('thead',{},el('tr',{},...['Place','Word','New vector'].map(x=>el('th',{text:x})))),el('tbody',{},...O[o].map((w,i)=>el('tr',{},...[String(i+1),w,v2(z[i])].map(x=>el('td',{text:x})))))));
    const i=O[o].indexOf('dog'),same=Math.hypot(z[i][0]-z0[0][0],z[i][1]-z0[0][1])<1e-9;m.textContent=o===0?`Remember the vector of "dog": ${v2(z[0])}. Now choose another order.`:same?`"dog" stands elsewhere and still has ${v2(z[i])}, the same as in "dog bites man". The encoder cannot tell who bites whom.`:`Now the place counts. "dog" has ${v2(z[i])}, in "dog bites man" it had ${v2(z0[0])}.`}
  body('d-shuffle').append(row(choice('Order',O.map((w,i)=>[w.join(' '),i]),0,v=>{o=v;draw()})),t,m,row(choice('Positions',[['without positions',false],['add a vector for each place',true]],false,v=>{pos=v;draw()})));draw();
})();
