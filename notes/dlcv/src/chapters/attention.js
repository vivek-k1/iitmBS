/* A caption that looks around */
(()=>{
  const S0=imScene(144,96),w=12,h=8,C=[['a',null],['red',5],['car',5],['stands',2],['beside',null],['a',null],['person',6],['near',null],['a',null],['house',3]],A=imView(144,96,'Scene with the attention of the current word',470),T=el('p',{style:'font-size:20px;margin:8px 0'}),m=say();let i=1,hard=false,pk=[0,0];
  const share=k=>imNew(w,h,(x,y)=>{let n=0;for(let b=0;b<12;b++)for(let a=0;a<12;a++)n+=S0.lab[(y*12+b)*144+x*12+a]===k;return n/144});
  const att=()=>{const k=C[i][1],s=k===null?imNew(w,h,()=>1):imMap(share(k),v=>Math.exp(v*(k===2?2:6))),t=s.d.reduce((a,b)=>a+b,0);return imMap(s,v=>v/t)};
  function draw(){const a=att(),mx=Math.max(...a.d);if(hard){let r=Math.random(),q=0;while(q<a.d.length-1&&(r-=a.d[q])>0)q++;pk=[q%w,q/w|0]}A.draw(S0.rgb.map((c,q)=>imNew(144,96,(x,y)=>{const X=x/12|0,Y=y/12|0,v=hard?(X===pk[0]&&Y===pk[1]?1:0):a.d[Y*w+X]/mx,g=C[i][1]===null&&!hard?.5:v;return c.d[y*144+x]*(.22+.78*g)+(q===0?.16*g:0)})));
    T.replaceChildren(...C.flatMap(([t],j)=>{const b=btn(t,()=>{i=j;draw()},'');b.style.cssText=`font:inherit;border:0;background:none;padding:2px 4px;cursor:pointer;color:var(${j===i?'--o':j<i?'--ink':'--mut'});${j===i?'font-weight:700;text-decoration:underline':''}`;return[b,' ']}));const top=[...a.d].sort((p,q)=>q-p).slice(0,10).reduce((p,q)=>p+q,0);
    m.textContent=`Word "${C[i][0]}". `+(hard?`Hard attention drew the place in column ${pk[0]+1}, row ${pk[1]+1}, with a probability of ${a.d[pk[1]*w+pk[0]].toFixed(3)}. Press the word again for another draw.`:C[i][1]===null?'The weights are spread evenly: this word needs no picture, only grammar.':`The best 10 of 96 places hold ${(top*100).toFixed(0)} per cent of the weight.`)}
  body('d-cap').append(imTabs('Kind',['Soft attention','Hard attention'],k=>{hard=!!k;draw()}),A.n,T,row(btn('Next word',()=>{i=(i+1)%C.length;draw()})),el('p',{class:'lab',text:'The weights are made for this picture by hand, not by a trained model.'}),m);draw();
})();
/* Attention by hand */
(()=>{
  const N=['sky','car','person'],K=[[1,.2],[-.3,1],[-.9,-.4]],Vv=[[1,0,0],[0,1,0],[0,0,1]],pic=svg(240,230,'Query and keys as arrows'),D=el('div',{}),m=say();let a=30,l=1.5,sc=true;
  function draw(){const q=[l*Math.cos(a*Math.PI/180),l*Math.sin(a*Math.PI/180)],s=K.map(k=>k[0]*q[0]+k[1]*q[1]),z=s.map(v=>sc?v/Math.SQRT2:v),e=z.map(Math.exp),t=e.reduce((x,y)=>x+y,0),p=e.map(v=>v/t),ar=(v,c,n,w)=>[S('path',{d:`M120 115L${(120+v[0]*62).toFixed(1)} ${(115-v[1]*62).toFixed(1)}`,style:`stroke:var(${c});stroke-width:${w}`,'marker-end':c==='--o'?'url(#aho)':'url(#ahb)'}),S('text',{x:120+v[0]*62+(v[0]>=0?6:-6),y:115-v[1]*62-4,class:c==='--o'?'co':'cb','text-anchor':v[0]>=0?'start':'end',style:'font-size:13px'},n)];
    pic.replaceChildren(S('path',{class:'axis',d:'M10 115H230M120 8V222'}),...K.flatMap((k,i)=>ar(k,'--b',N[i],2)),...ar(q,'--o','query',2.6));
    D.replaceChildren(el('div',{class:'scroll'},el('table',{class:'nums',style:'min-width:0'},el('thead',{},el('tr',{},...['Token','q · k',sc?'÷ √2':'not divided','Weight'].map(x=>el('th',{text:x})))),el('tbody',{},...N.map((n,i)=>el('tr',{},el('td',{text:n}),el('td',{text:neg(s[i])}),el('td',{text:neg(z[i])}),el('td',{text:p[i].toFixed(3),style:p[i]===Math.max(...p)?'color:var(--o);font-weight:600':''})))))));
    const b=p.indexOf(Math.max(...p));m.textContent=`The output is ${p.map((v,i)=>(v*100).toFixed(0)+' % '+N[i]).join(' + ')}. `+(p[b]>.9?`Almost only "${N[b]}".`:p[b]<.45?'A mixture of everything.':`Mostly "${N[b]}".`)+(l>3?' Long queries make the choice sharp.':'')}
  body('d-att').append(el('div',{class:'imr'},el('div',{style:'flex:0 1 250px'},pic),el('div',{style:'flex:1 1 260px'},D)),slider('Direction of the query',0,355,5,a,v=>v+'°',v=>{a=v;draw()}),slider('Length of the query',0,6,.25,l,v=>v.toFixed(2),v=>{l=v;draw()}),row((()=>{const b=btn('Without dividing',()=>{sc=!sc;b.setAttribute('aria-pressed',!sc);draw()},'btn quiet');b.setAttribute('aria-pressed','false');return b})()),m);draw();
})();
/* Without positions, order is lost */
(()=>{
  const X={dog:[1,.2,0],bites:[.1,1,.3],man:[.2,.1,1]},A=el('div',{}),m=say();let o=['dog','bites','man'],pos=false,prev=null;
  const pe=p=>[Math.sin(p),Math.cos(p),Math.sin(p/21.5)],run=()=>{const x=o.map((w,i)=>X[w].map((v,k)=>v+(pos?pe(i)[k]:0)));return x.map(q=>{const s=x.map(k=>q.reduce((t,v,i)=>t+v*k[i],0)/Math.sqrt(3)),e=s.map(Math.exp),t=e.reduce((a,b)=>a+b,0);return x[0].map((_,c)=>x.reduce((r,v,j)=>r+e[j]/t*v[c],0))})};
  function draw(){const y=run(),now=Object.fromEntries(o.map((w,i)=>[w,y[i]]));A.replaceChildren(el('div',{class:'scroll'},el('table',{class:'nums',style:'min-width:0'},el('thead',{},el('tr',{},...['Place','Token','Output of self-attention'].map(t=>el('th',{text:t})))),el('tbody',{},...o.map((w,i)=>el('tr',{},el('td',{text:String(i+1)}),el('td',{text:w}),el('td',{text:'('+y[i].map(v=>neg(v)).join(', ')+')'})))))));
    const same=prev&&Object.keys(X).every(w=>now[w].every((v,i)=>Math.abs(v-prev[w][i])<1e-9));m.textContent=prev?(same?'Every token has exactly the same output as before, only in another row. For this layer "dog bites man" and "man bites dog" are the same.':'The outputs have changed: with positions the order matters.'):`"${o.join(' ')}". Now swap dog and man.`;prev=now}
  body('d-pos').append(imTabs('Positions',['Without positions','With positions'],i=>{pos=!!i;prev=null;draw()}),A,row(btn('Swap dog and man',()=>{o=[o[2],o[1],o[0]];draw()})),m);draw();
})();
/* Read the drawing of a transformer: encoder on the left, decoder on the right */
(()=>{const bx=(x,y)=>[ptBox(x,y,150,34,''),ptBox(x,y-29,150,16,'')],sk=(x,y)=>ptWay(`M${x} ${y+34}H${x-96}V${y-29}H${x-77}`),up=(x,a,b)=>ptWay(`M${x} ${a}V${b}`);
nameParts('d-tf',{w:600,h:500,label:'Drawing of a transformer with nine numbered parts, encoder on the left and decoder on the right',draw:[
  ptTxt(160,492,'input'),ptTxt(440,492,'words so far'),up(160,478,454),up(440,478,454),ptBox(160,436,150,32,''),ptBox(440,436,150,32,''),
  up(160,420,391),up(440,420,391),ptDot(160,376,'+'),ptDot(440,376,'+'),ptWay('M250 376H176'),ptWay('M350 376H424'),ptBox(300,376,100,32,'~'),
  up(160,363,332),up(440,363,332),bx(160,314),bx(440,314),sk(160,314),ptWay('M440 348H536V285H517'),
  up(160,277,232),bx(160,214),sk(160,214),up(440,277,232),bx(440,214),ptWay('M440 250H536V185H517'),
  ptWay('M160 177V140H300V222H363'),ptWay('M300 206H363'),up(440,177,134),bx(440,116),ptWay('M440 150H536V87H517'),up(440,79,56),ptBox(440,38,150,32,''),ptWay('M517 38H585'),ptTxt(588,24,'word','end'),
  ptTxt(160,120,'encoder'),ptTxt(300,130,'')],
  parts:[[95,436,'Token embedding','It turns each token into a vector.'],[300,410,'Positional encoding','It is added before the first block, on both sides.'],[95,314,'Self-attention','All tokens of the input look at each other.'],[95,214,'Feed-forward network','It works on each token alone.'],[160,285,'Add and normalise','The arrow that goes round the box ends here.'],[375,314,'Masked self-attention','A word may look only at earlier words.'],[375,214,'Cross-attention','Queries from the decoder, keys and values from the encoder.'],[375,38,'Linear layer and softmax','It gives a probability for each word.']],extra:['Pooling','Convolution','Recurrent cell']})})();
