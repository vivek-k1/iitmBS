/* Layer calculator */
(()=>{
  const D=el('div',{}),m=say(),P={n:56,k:3,s:1,p:1,d:1,ci:32,co:64};let last=null;const F=x=>x>=1e9?(x/1e9).toFixed(2)+' billion':x>=1e6?(x/1e6).toFixed(1)+' million':x.toLocaleString('en-GB');
  function draw(){const ke=P.k+(P.k-1)*(P.d-1),o=Math.floor((P.n+2*P.p-ke)/P.s)+1;if(o<1){D.replaceChildren();m.textContent='The kernel does not fit into the input.';return}const w=P.k*P.k*P.ci*P.co,q=w*o*o;
    D.replaceChildren(imDl([['Output',`${o} × ${o} × ${P.co}`],['Weights without bias',F(w)],['With bias',F(w+P.co)],['MACs',F(q)],['A fully connected layer instead',F(P.n*P.n*P.ci*o*o*P.co)]]));
    m.textContent=last&&last.w===w&&Math.abs(q/last.q-.5)<.03?'That is it: half the work with the same weights.':last?`Compared with before: weights × ${(w/last.w).toFixed(2)}, work × ${(q/last.q).toFixed(2)}.`:'Change one value and compare. The size of the input changes the work, not the weights.';last={w,q}}
  const sl=(t,k,a,b,s)=>slider(t,a,b,s,P[k],v=>String(v),v=>{P[k]=v;draw()});
  body('d-size').append(sl('Input side n','n',14,224,2),sl('Kernel k','k',1,11,2),sl('Stride s','s',1,4,1),sl('Padding p','p',0,5,1),sl('Dilation d','d',1,4,1),sl('Channels in','ci',1,256,1),sl('Channels out','co',1,256,1),D,m);draw();
})();
/* What one output pixel sees */
(()=>{
  const S0=imScene(144,96),V=imView(144,96,'Receptive field on the street scene',470),T=el('div',{}),m=say(),K=[['conv 3×3',3,1],['conv 3×3, stride 2',3,2],['pool 2×2',2,2],['conv 7×7',7,1]];let L=[0,0];
  function draw(){let r=1,j=1;const R=[['input',1,1]];L.forEach(i=>{const[n,k,s]=K[i];r+=(k-1)*j;j*=s;R.push([n,r,j])});V.draw(S0.rgb);const cx=88,cy=73;V.sv.style.overflow='hidden';V.sv.replaceChildren(...[...R].reverse().map(([n,q],i)=>S('rect',{x:cx-q/2,y:cy-q/2,width:q,height:q,fill:i?'none':'var(--o)','fill-opacity':.22,stroke:'var(--o)','stroke-width':i?.5:1.2})));
    T.replaceChildren(el('div',{class:'scroll'},el('table',{class:'nums',style:'min-width:0'},el('thead',{},el('tr',{},...['Layer','Receptive field','Jump'].map(t=>el('th',{text:t})))),el('tbody',{},...R.map(x=>el('tr',{},el('td',{text:x[0]}),el('td',{text:x[1]+' × '+x[1]}),el('td',{text:String(x[2])})))))));
    m.textContent=`One output pixel after ${L.length} layer${L.length===1?'':'s'} sees ${r} × ${r} pixels. `+(r>=47?`The car is 47 pixels wide, so it fits. You used ${L.length} layers${L.length<=5?', which is hard to beat.':'. Strides early on would save some.'}`:'The car is 47 pixels wide.')}
  body('d-field').append(V.n,row(...K.map((k,i)=>btn('+ '+k[0],()=>{if(L.length<12){L.push(i);draw()}},'btn quiet'))),row(btn('Remove the last',()=>{L.pop();draw()},'btn quiet')),T,m);draw();
})();
/* Pooling and small shifts */
(()=>{
  const A=el('div',{}),B=el('div',{}),m=say();let s=0,avg=false,prev=null;const base=[[0,0,0,0,0,0,0,0],[0,8,2,0,0,0,0,0],[0,1,9,0,0,0,0,0],[0,0,3,7,0,0,0,0],[0,0,0,1,6,0,0,0],[0,0,0,0,2,5,0,0],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0]];
  function draw(){const G=base.map(r=>r.map((_,x)=>x-s>=0?r[x-s]:0)),O=[0,1,2,3].map(j=>[0,1,2,3].map(i=>{const w=[G[2*j][2*i],G[2*j][2*i+1],G[2*j+1][2*i],G[2*j+1][2*i+1]];return avg?w.reduce((a,b)=>a+b,0)/4:Math.max(...w)}));
    A.replaceChildren(el('p',{class:'lab',text:'Feature map'}),imGrid(G,{min:30,hot:(i,j,v)=>v>0,cls:(i,j)=>((i>>1)+(j>>1))%2?'off':''}));B.replaceChildren(el('p',{class:'lab',text:avg?'Average of each 2 × 2':'Maximum of each 2 × 2'}),imGrid(O,{min:44,d:2,hot:(i,j,v)=>v>0}));
    const ch=prev?O.flat().filter((v,i)=>Math.abs(v-prev[i])>1e-9).length:0,inp=16;m.textContent=prev?`After this shift ${ch} of the 16 pooled values changed.`+(ch===0?' The pooled map did not notice.':' A value that crosses the border of its window changes the result, so the protection is only partial.'):'The pattern lies in windows of 2 × 2, shaded in turn. Shift it.';prev=O.flat()}
  body('d-pool').append(imTabs('Kind',['Max','Average'],i=>{avg=!!i;prev=null;draw()}),el('div',{class:'imr'},A,B),slider('Shift to the right',0,2,1,0,v=>v+' px',v=>{s=v;draw()}),m);draw();
})();
