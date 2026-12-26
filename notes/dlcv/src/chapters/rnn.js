/* How far back does the gradient reach? */
(()=>{
  const pic=svg(460,180,'Share of the gradient over the distance'),m=say();let f=.8,g=.97;
  function draw(){const X=i=>40+i*8,Y=v=>150-Math.min(1.25,v)*110,p=q=>{const L=[];for(let i=0;i<=50;i++)L.push(X(i)+' '+Y(q**i).toFixed(1));return'M'+L.join('L')};pic.replaceChildren(S('path',{class:'axis',d:'M40 8V150H445'}),S('path',{class:'c-o',fill:'none',d:p(f)}),S('path',{class:'c-b',fill:'none',d:p(g)}),S('text',{x:445,y:170,class:'tick','text-anchor':'end'},'50 steps back'),S('text',{x:34,y:45,class:'tick','text-anchor':'end'},'1'),S('text',{x:430,y:22,class:'co','text-anchor':'end'},'plain RNN'),S('text',{x:430,y:42,class:'cb','text-anchor':'end'},'LSTM lane'));
    const n=f<1?Math.ceil(Math.log(.01)/Math.log(f)):null;m.textContent=(n?`With a factor of ${f.toFixed(2)} per step less than 1 per cent of the gradient is left after ${n} steps. `:f===1?'With exactly 1 the gradient stays. ':`With ${f.toFixed(2)} it grows to ${imPow(f**50,1)} times its size after 50 steps: it explodes. `)+`Through the lane of an LSTM with a forget gate of ${g.toFixed(2)}, ${(g**50*100).toFixed(0)} per cent is left after 50 steps.`}
  body('d-van').append(el('div',{style:'max-width:540px'},pic),slider('Factor per step in the RNN',.5,1.2,.05,f,v=>v.toFixed(2),v=>{f=+v.toFixed(2);draw()}),slider('Forget gate of the LSTM',.8,1,.01,g,v=>v.toFixed(2),v=>{g=v;draw()}),m);draw();
})();
/* Open and close the gates */
(()=>{
  const x=[.9,-.6,.5,-.8,.3,.7,-.4,.2],n=8,F=new Array(n).fill(1),I=new Array(n).fill(0),O=new Array(n).fill(1),G=el('div',{}),m=say();
  function draw(){let c=0;const R=x.map((v,t)=>{const k=Math.tanh(1.5*v);c=F[t]*c+I[t]*k;return[k,c,O[t]*Math.tanh(c)]}),tg=(A,t,nm)=>{const b=btn(A[t]?'open':'shut',()=>{A[t]=A[t]?0:1;draw()},'');b.style.cssText=`padding:5px 6px;font:600 12.5px/1 "Plex Sans",sans-serif;border:1px solid var(${A[t]?'--g':'--rule'});background:var(${A[t]?'--gt':'--bg'});color:var(${A[t]?'--g':'--mut'});cursor:pointer`;b.setAttribute('aria-label',`${nm} gate at step ${t+1}: ${A[t]?'open':'shut'}`);return b},row_=(h,f)=>el('tr',{},el('th',{text:h,style:'white-space:nowrap'}),...x.map((_,t)=>{const q=f(t);return el('td',{style:'text-align:center;padding:5px 4px'},typeof q==='string'?q:q)}));
    G.replaceChildren(el('div',{class:'scroll'},el('table',{class:'nums',style:'min-width:560px'},el('tbody',{},row_('Step',t=>String(t+1)),row_('Candidate',t=>neg(R[t][0],2)),row_('Forget gate',t=>tg(F,t,'Forget')),row_('Input gate',t=>tg(I,t,'Input')),row_('Cell state',t=>neg(R[t][1],2)),row_('Output gate',t=>tg(O,t,'Output')),row_('Shown state h',t=>neg(R[t][2],2))))));
    const v0=R[0][1],kept=I[0]&&R.slice(0,7).every(r=>Math.abs(r[1]-v0)<1e-6);m.textContent=kept?'Stored in step 1 and kept: write once, then shut the input gate and keep the forget gate open. "Open" for the forget gate means: do not forget.':I.some(Boolean)?'Something has been written. Is the value of step 1 still there in step 7?':'Nothing is written yet: the cell state stays 0. Open the input gate in step 1.'}
  body('d-gate').append(G,m);draw();
})();
/* Choosing the next word */
(()=>{
  const W=['street','road','lawn','house','cloud','spoon'],z=[3.1,2.4,1.6,1,-.2,-1.4],pic=svg(460,190,'Probabilities of the next word'),m=say(),out=el('p',{class:'lab'});let T=1,k=6,drawn=[];
  const P=()=>{const e=z.map((v,i)=>i<k?Math.exp(v/T):0),s=e.reduce((a,b)=>a+b,0);return e.map(v=>v/s)};
  function draw(){const p=P();pic.replaceChildren(...W.flatMap((w,i)=>[S('text',{x:62,y:26+i*28,class:'lab','text-anchor':'end'},w),S('rect',{x:72,y:12+i*28,width:Math.max(1,p[i]*330),height:19,class:i<k?'f-b':'f-m'}),S('text',{x:80+p[i]*330,y:27+i*28,class:'tick'},p[i].toFixed(3))]));const H=-p.reduce((s,v)=>s+(v>0?v*Math.log2(v):0),0);out.textContent=drawn.length?'Drawn: '+drawn.join(', '):'';
    m.textContent=`"The car stands on the …" `+(k===1?'With k = 1 the best word is always taken. This is greedy search.':`${k===6?'Every word can be drawn.':'The words left out have a probability of 0, the others were scaled to a sum of 1.'} Uncertainty: ${H.toFixed(2)} bits.`+(T<.5?' A low temperature makes the choice almost certain.':T>1.8?' A high temperature gives odd words a chance.':''))}
  body('d-samp').append(el('div',{style:'max-width:540px'},pic),slider('Top k',1,6,1,k,v=>String(v),v=>{k=v;drawn=[];draw()}),slider('Temperature',.2,3,.1,T,v=>v.toFixed(1),v=>{T=v;drawn=[];draw()}),row(btn('Draw 10 words',()=>{drawn=Array.from({length:10},()=>{let r=Math.random(),i=0;for(const v of P()){if((r-=v)<0)break;i++}return W[Math.min(i,5)]});draw()},'btn quiet')),out,m);draw();
})();
/* Read the drawing of a GRU */
nameParts('d-gru',{w:600,h:320,label:'Drawing of a GRU cell with six numbered parts',draw:[
  ptWay('M20 40H305'),ptWay('M331 40H457'),ptWay('M483 40H575'),ptTxt(24,26,'old state','start'),ptTxt(576,26,'new state','end'),
  ptWay('M40 40V268H98V242'),ptWay('M98 268H258V242'),ptWay('M20 298H122V242'),ptWay('M122 298H282V242'),ptWay('M282 298H470V242'),ptTxt(24,314,'input','start'),
  ptWay('M110 198V150H157'),ptWay('M170 40V137'),ptWay('M183 150H380V220H436'),
  ptWay('M270 198V112H457'),ptWay('M318 112V100',{end:false}),ptWay('M318 72V53'),ptWay('M470 198V125'),ptWay('M470 99V53'),
  ptBox(318,86,44,26,'1 −'),ptBox(110,220,62,42,'σ'),ptBox(270,220,62,42,'σ'),ptBox(470,220,62,42,'tanh'),ptDot(170,150,'×'),ptDot(318,40,'×'),ptDot(470,112,'×'),ptDot(470,40,'+')],
  parts:[[72,192,'Reset gate','Its output is multiplied with the old state before the tanh.'],[232,192,'Update gate','Its output goes two ways, as it is and as 1 minus itself.'],[514,192,'Candidate state','The only tanh in the cell.'],[196,128,'Old state after the reset gate','What the candidate may see of the past.'],[348,20,'Part of the old state that is kept','Old state times one minus the update gate.'],[440,20,'Mix of old state and candidate','The sum is the new state.']],extra:['Forget gate','Output gate','Cell state']});
