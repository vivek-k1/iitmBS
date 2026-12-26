/* Cover and watch */
(()=>{
  const S0=imScene(144,96),bx=imBox(S0,5),V=imView(144,96,'Scene with a movable grey square',400),H=imView(24,16,'Score for every position of the square',230),m=say();let bad=false,x=40,y=30,q=20;
  // two hand-made classifiers: one counts red car pixels, the other reads the road marks in the lower left
  const score=(cx,cy)=>{let a=0,n=0;for(let j=0;j<96;j+=2)for(let i=0;i<144;i+=2){const hid=Math.abs(i-cx)<q/2&&Math.abs(j-cy)<q/2,k=S0.lab[j*144+i],w=bad?(j>80&&i<62?1:0):(k===5?1:0);n+=w;if(w&&!hid)a++}return 1/(1+Math.exp(-(a/n-.72)*16))};
  function draw(full){const o=S0.rgb.map(ch=>imNew(144,96,(i,j)=>Math.abs(i-x)<q/2&&Math.abs(j-y)<q/2?.5:ch.d[j*144+i]));V.draw(o);if(full){H.draw(imNew(24,16,(i,j)=>1-score(i*6+3,j*6+3)),{heat:true})}const s=score(x,y);
    m.textContent=`Score for "car" with this square: ${(s*100).toFixed(0)} per cent (${(score(-99,-99)*100).toFixed(0)} without it). `+(bad?'The bright area of the map lies on the road marks in the corner. This classifier never looks at the car.':'The bright area of the map lies on the car.')}
  V.n.style.cursor='crosshair';V.n.addEventListener('click',e=>{const r=V.n.getBoundingClientRect();x=(e.clientX-r.left)/r.width*144;y=(e.clientY-r.top)/r.height*96;draw()});
  body('d-occ').append(imTabs('Classifier',['Classifier A','Classifier B'],i=>{bad=!!i;draw(true)}),imPair(['Click to move the square',V.n],['Drop of the score at every position',H.n]),slider('Size of the square',8,48,4,q,v=>v+' px',v=>{q=v;draw(true)}),m);H.n.parentElement.style.flex='0 1 230px';draw(true);
})();
/* Build a Grad-CAM */
(()=>{
  const S0=imScene(144,96),w=18,h=12,part=k=>imNew(w,h,(x,y)=>{let n=0;for(let j=0;j<8;j++)for(let i=0;i<8;i++)if(k.includes(S0.lab[(y*8+j)*144+x*8+i]))n++;return n/64}),N=['round and red','leaves','walls and roof','upright shape','blue sky'],A=[part([5]),part([4]),part([3]),part([6]),part([0])],W={car:[.9,-.2,-.1,.1,-.3],tree:[-.2,.95,.15,.05,.1],person:[.1,0,-.05,.9,-.1],house:[-.15,-.1,.9,.1,.05]},V=imView(w,h,'Heatmap',400),P=imView(144,96,'Scene',400),T=el('div',{}),m=say();let c='car',relu=true;
  function draw(){const s=imNew(w,h,(x,y)=>{const v=A.reduce((q,a,k)=>q+a.d[y*w+x]*W[c][k],0);return relu?Math.max(0,v):v}),mx=imMax(s);P.draw(S0.rgb.map((ch,q)=>imNew(144,96,(x,y)=>{const X=x/8-.5,Y=y/8-.5,i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,z=((1-v)*((1-u)*imPix(s,i,j)+u*imPix(s,i+1,j))+v*((1-u)*imPix(s,i,j+1)+u*imPix(s,i+1,j+1)))/mx,g=S0.g.d[y*144+x]*.6+.2,t=Math.min(1,Math.abs(z));return g*(1-t*.75)+t*.75*(z>0?[1,.45,.05][q]:[.1,.35,.85][q])})));
    T.replaceChildren(el('div',{class:'scroll'},el('table',{class:'nums',style:'min-width:0'},el('thead',{},el('tr',{},el('th',{text:'Feature map'}),el('th',{text:'Average gradient α'}))),el('tbody',{},...N.map((n,k)=>el('tr',{},el('td',{text:n}),el('td',{text:neg(W[c][k]),style:W[c][k]<0?'color:var(--r)':''})))))));
    m.textContent=`Class "${c}". `+(relu?'The ReLU has removed everything that speaks against it, and the map shows the region that speaks for it.':'Blue areas speak against the class. The final map leaves them out.')+' The network sees only 18 × 12 places here, so the outline is blurred.'}
  const cl=Object.keys(W);body('d-cam').append(imTabs('Class',cl,i=>{c=cl[i];draw()}),P.n,row((()=>{const b=btn('Without the ReLU',()=>{relu=!relu;b.setAttribute('aria-pressed',!relu);draw()},'btn quiet');b.setAttribute('aria-pressed','false');return b})()),T,m);draw();
})();
