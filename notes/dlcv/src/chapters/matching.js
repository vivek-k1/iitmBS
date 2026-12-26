/* Fit a line through a mess */
(()=>{
  const pic=svg(460,250,'Points and fitted lines'),m=say();let P,out=40,k,best,cur,seed=3,R;const W=440,H=230;
  function make(){R=imRnd(seed);k=0;best=null;cur=null;const n=60,o=Math.round(n*out/100);P=Array.from({length:n},(_,i)=>{if(i<o)return[20+R()*W*.95,15+R()*H*.9*(i%3?.45:1)];const x=20+R()*W*.95;return[x,205-x*.36+imNorm(R)*4]});draw()}
  const inl=([a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return P.filter(p=>Math.abs((p[0]-a[0])*dy-(p[1]-a[1])*dx)/l<9)};
  const lin=(a,b,c)=>{const dx=b[0]-a[0];if(Math.abs(dx)<1e-6)return S('path',{class:c,d:`M${a[0]} 0V${H+10}`});const s=(b[1]-a[1])/dx;return S('path',{class:c,d:`M10 ${a[1]+s*(10-a[0])}L450 ${a[1]+s*(450-a[0])}`})};
  const step=()=>{let i=Math.floor(R()*P.length),j;do j=Math.floor(R()*P.length);while(j===i);cur=[P[i],P[j]];k++;const n=inl(cur).length;if(!best||n>best.n)best={n,l:cur}};
  function draw(){const n=P.length,mx=P.reduce((s,p)=>s+p[0],0)/n,my=P.reduce((s,p)=>s+p[1],0)/n,sl=P.reduce((s,p)=>s+(p[0]-mx)*(p[1]-my),0)/P.reduce((s,p)=>s+(p[0]-mx)**2,0),I=best?new Set(inl(best.l)):new Set();
    pic.replaceChildren(lin([0,my-sl*mx],[1,my-sl*mx+sl],'c-truth'),...(cur&&cur!==best.l?[lin(...cur,'axis')]:[]),...(best?[lin(...best.l,'c-b')]:[]),...P.map(p=>S('circle',{cx:p[0],cy:p[1],r:4,class:I.has(p)?'f-b':'f-o'})));
    const w=1-out/100;m.textContent=(best?`${k} sample${k>1?'s':''} drawn. The best line has ${best.n} of ${n} points within the tolerance. `:'The dashed line is least squares over all points. ')+`A sample of two is clean with probability ${w.toFixed(1)}² = ${(w*w).toFixed(2)}, so ${Math.ceil(Math.log(.01)/Math.log(1-w*w))} samples give a clean one with 99 per cent certainty.`}
  body('d-ransac').append(el('div',{style:'max-width:520px'},pic),slider('Share of wrong points',10,80,10,out,v=>v+' %',v=>{out=v;make()}),row(btn('One sample',()=>{step();draw()}),btn('20 samples',()=>{for(let i=0;i<20;i++)step();draw()},'btn quiet'),btn('New points',()=>{seed++;make()},'btn quiet')),m);make();
})();
/* Points vote for lines */
(()=>{
  const V=imView(60,60,'Edge points',240),A=imView(60,60,'Votes for angle and distance',240),m=say(),N=60,T=60,Rm=42;let set=0,sel=null,pts,acc;
  const mk=()=>{const p=[];const R=imRnd(5+set);if(set===0)for(let i=8;i<52;i++){if(i%3)p.push([i,Math.round(50-.7*i)]);if(i%4)p.push([i,Math.round(12+.5*i)])}else if(set===1)for(let i=6;i<54;i+=2)p.push([14,i],[44,i],[i,30]);else{for(let i=8;i<52;i+=2)p.push([i,Math.round(50-.7*i)]);for(let i=0;i<60;i++)p.push([Math.floor(R()*60),Math.floor(R()*60)])}return p};
  function draw(){acc=imNew(T,N);pts.forEach(([x,y])=>{for(let t=0;t<T;t++){const a=t*Math.PI/T,r=(x-30)*Math.cos(a)+(y-30)*Math.sin(a),j=Math.round((r+Rm)/(2*Rm)*(N-1));if(j>=0&&j<N)acc.d[j*T+t]++}});const mx=Math.max(...acc.d);if(!sel){const i=acc.d.indexOf(mx);sel=[i%T,i/T|0]}
    V.draw(imNew(60,60,(x,y)=>pts.some(p=>p[0]===x&&p[1]===y)?.1:.96));A.draw(acc,{heat:true,scale:1/mx});const a=sel[0]*Math.PI/T,r=sel[1]/(N-1)*2*Rm-Rm,c=Math.cos(a),s=Math.sin(a);
    V.sv.style.overflow='hidden';V.sv.replaceChildren(S('path',{d:`M${30.5+r*c-90*s} ${30.5+r*s+90*c}L${30.5+r*c+90*s} ${30.5+r*s-90*c}`,stroke:'var(--o)','stroke-width':.8}));A.sv.replaceChildren(S('circle',{cx:sel[0]+.5,cy:sel[1]+.5,r:2,fill:'none',stroke:'#fff','stroke-width':.8}));
    m.textContent=`The chosen cell stands for the angle ${sel[0]*3}° and the distance ${neg(r,0)} from the middle. It has ${acc.d[sel[1]*T+sel[0]]} votes, the strongest cell has ${mx}.`}
  A.n.style.cursor='crosshair';A.n.addEventListener('click',e=>{const b=A.n.getBoundingClientRect();sel=[Math.min(59,Math.max(0,Math.floor((e.clientX-b.left)/b.width*60))),Math.min(59,Math.max(0,Math.floor((e.clientY-b.top)/b.height*60)))];draw()});
  pts=mk();body('d-hough').append(imTabs('Points',['Two lines','Three lines','A line in noise'],i=>{set=i;sel=null;pts=mk();draw()}),imPair(['Edge points and the chosen line',V.n],['Votes: angle to the right, distance downwards',A.n]),row(btn('Go to the strongest cell',()=>{sel=null;draw()},'btn quiet')),m);draw();
})();
/* A picture as a word count */
(()=>{
  const S0=imScene(144,96),c=24,W=6,H=4,V=imView(144,96,'The picture in 24 patches',360),pic=svg(330,150,'Histogram of visual words'),m=say(),nm=['sky','wall','roof','leaves','road','metal'];let ord=[...Array(24).keys()],grid=0;
  const word=i=>{const x0=(i%W)*c,y0=(i/W|0)*c,n=new Array(7).fill(0);for(let y=0;y<c;y++)for(let x=0;x<c;x++)n[S0.lab[(y0+y)*144+x0+x]]++;const k=n.indexOf(Math.max(...n));return[0,4,4,1,3,5,5][k]===4&&k===1?4:[0,3,4,1,3,5,5][k]};const wd=ord.map(word);wd[1]=2;
  function draw(){V.draw(S0.rgb.map(ch=>imNew(144,96,(x,y)=>{const p=ord[(y/c|0)*W+(x/c|0)],X=(p%W)*c+x%c,Y=(p/W|0)*c+y%c;return x%c===0||y%c===0?1:ch.d[Y*144+X]})));
    const cnt=(f)=>{const h=new Array(6).fill(0);ord.forEach((p,i)=>{if(f(i))h[wd[p]]++});return h},all=cnt(()=>true),top=cnt(i=>i<12),bot=cnt(i=>i>=12),M=Math.max(...all);
    pic.replaceChildren(S('path',{class:'axis',d:'M10 110H320'}),...nm.flatMap((t,i)=>[...(grid?[S('rect',{x:14+i*52,y:110-top[i]/M*95,width:18,height:top[i]/M*95,class:'f-b'}),S('rect',{x:34+i*52,y:110-bot[i]/M*95,width:18,height:bot[i]/M*95,class:'f-o'})]:[S('rect',{x:16+i*52,y:110-all[i]/M*95,width:34,height:all[i]/M*95,class:'f-b'})]),S('text',{x:33+i*52,y:i%2?143:128,class:'tick','text-anchor':'middle'},t)]));
    const same=ord.every((p,i)=>p===i);m.textContent=grid?(same?'Two histograms, blue for the upper and orange for the lower half: sky above, road below.':'With two halves the change shows: sky and road now appear in both.'):(same?'24 patches, each assigned to one of six visual words, become six counts.':'Everything is in the wrong place, and the histogram is exactly the same. A bag has no order.')}
  body('d-bow').append(imTabs('Histogram',['Whole picture','Upper and lower half'],i=>{grid=i;draw()}),el('div',{class:'imr'},V.n,el('div',{style:'flex:1 1 260px;max-width:380px'},pic)),row(btn('Shuffle the patches',()=>{for(let i=23;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}draw()}),btn('Put them back',()=>{ord=[...Array(24).keys()];draw()},'btn quiet')),m);V.n.style.flex='1 1 260px';draw();
})();
