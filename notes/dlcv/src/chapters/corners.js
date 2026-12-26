/* Move the little window */
(()=>{
  const g=imScene(144,96).g,V=imView(144,96,'Scene with a small window',400),M=imView(11,11,'Change of the view for every shift',170),m=say(),P=[['Sky',105,25],['Edge of the roof line',42,55],['Corner of the house',8,34]];let x=105,y=25;
  function draw(){V.draw(g);V.sv.replaceChildren(S('rect',{x:x-4,y:y-4,width:9,height:9,fill:'none',stroke:'var(--o)','stroke-width':1.3}));let mx=0;const E=imNew(11,11,(a,b)=>{let s=0;for(let j=-4;j<5;j++)for(let i=-4;i<5;i++)s+=(imPix(g,x+i+a-5,y+j+b-5)-imPix(g,x+i,y+j))**2;return s});E.d.forEach(v=>mx=Math.max(mx,v));M.draw(imMap(E,v=>Math.min(1,v/12)),{heat:true});
    let a=0,b=0,c=0;const G=imGrad(g);for(let j=-4;j<5;j++)for(let i=-4;i<5;i++){const u=imPix(G.gx,x+i,y+j)/8,v=imPix(G.gy,x+i,y+j)/8;a+=u*u;b+=u*v;c+=v*v}const t=(a+c)/2,q=Math.sqrt(((a-c)/2)**2+b*b),l1=t+q,l2=Math.max(0,t-q);
    m.textContent=`Eigenvalues ${l1.toFixed(2)} and ${l2.toFixed(2)}. `+(l1<.05?'Flat: every shift looks the same.':l2<l1*.12?'An edge: there is a dark valley in the map, a direction in which nothing changes.':'A corner: every shift changes the view, only the middle of the map is dark.')}
  V.n.style.cursor='crosshair';V.n.addEventListener('click',e=>{const r=V.n.getBoundingClientRect();x=Math.max(5,Math.min(138,Math.round((e.clientX-r.left)/r.width*144)));y=Math.max(5,Math.min(90,Math.round((e.clientY-r.top)/r.height*96)));draw()});
  body('d-win').append(row(...P.map(([n,a,b])=>btn(n.replace(' of the roof line',''),()=>{x=a;y=b;draw()},'btn quiet'))),imPair(['Click anywhere in the picture',V.n],['Change for shifts of up to 5 pixels',M.n]),m);M.n.parentElement.style.flex='0 1 170px';draw();
})();
/* Harris on the street */
(()=>{
  const g=imScene(144,96).g,V=imView(144,96,'Scene with the corners found',470),m=say();let th=2,k=.05,rot=false,big=false;
  function draw(){const a=big?imScene(144,96,{zoom:2,x0:.62,y0:.42}).g:rot?imNew(96,144,(x,y)=>imPix(g,y,95-x)):g,b=imBlur(a,.7),G=imGrad(b),A=imBlur(imNew(a.w,a.h,(x,y)=>(G.gx.d[y*a.w+x]/8)**2),1.4),B=imBlur(imNew(a.w,a.h,(x,y)=>G.gx.d[y*a.w+x]*G.gy.d[y*a.w+x]/64),1.4),C=imBlur(imNew(a.w,a.h,(x,y)=>(G.gy.d[y*a.w+x]/8)**2),1.4),R=imNew(a.w,a.h,(x,y)=>{const i=y*a.w+x;return A.d[i]*C.d[i]-B.d[i]**2-k*(A.d[i]+C.d[i])**2}),mx=Math.max(...R.d),L=[];
    for(let y=3;y<a.h-3;y++)for(let x=3;x<a.w-3;x++){const v=R.d[y*a.w+x];if(v<mx*th/100)continue;let ok=true;for(let j=-2;j<3&&ok;j++)for(let i=-2;i<3;i++)if((i||j)&&imPix(R,x+i,y+j)>=v){ok=false;break}if(ok)L.push([x,y])}
    V.draw(a);V.n.style.maxWidth=a.w<a.h?'250px':'470px';V.sv.setAttribute('viewBox',`0 0 ${a.w} ${a.h}`);V.sv.replaceChildren(...L.map(([x,y])=>S('circle',{cx:x+.5,cy:y+.5,r:2.4,fill:'none',stroke:'var(--o)','stroke-width':1})));
    m.textContent=`${L.length} corners above ${th} per cent of the strongest response. `+(big?'Zoomed in: the wheels now give fewer or other points than before, because their curve no longer fits the small window.':rot?'After a quarter turn the same places are found again.':th>30?'Only corners with high contrast are left.':'Windows, door, car and roof give corners. Straight edges give none.')}
  body('d-harris').append(imTabs('Picture',['As it is','Turned','Zoomed in'],i=>{rot=i===1;big=i===2;draw()}),V.n,slider('Threshold, per cent of the maximum',1,60,1,th,v=>v+' %',v=>{th=v;draw()}),slider('k',.02,.2,.01,k,v=>v.toFixed(2),v=>{k=v;draw()}),m);draw();
})();
/* The best size for a blob */
(()=>{
  const N=81,V=imView(N,N,'A bright disc and the scale of the filter',220),pic=svg(330,200,'Response against sigma'),m=say();let R=9,s=2;
  const f=(r,q)=>{const t=r*r/(2*q*q);return 2*t*Math.exp(-t)};
  function draw(){V.draw(imNew(N,N,(x,y)=>Math.hypot(x-40,y-40)<R?.95:.2));V.sv.replaceChildren(S('circle',{cx:40.5,cy:40.5,r:s*Math.SQRT2,fill:'none',stroke:'var(--o)','stroke-width':1.2}));const X=q=>36+q*13.6,Y=v=>165-v*190,P=[];for(let q=.8;q<=20;q+=.2)P.push(X(q).toFixed(1)+' '+Y(f(R,q)).toFixed(1));
    pic.replaceChildren(S('path',{class:'axis',d:'M36 10V165H316'}),S('path',{class:'c-b',fill:'none',d:'M'+P.join('L')}),S('circle',{cx:X(s),cy:Y(f(R,s)),r:6,class:'f-o'}),S('text',{x:310,y:186,class:'tick','text-anchor':'end'},'σ = 20'),S('text',{x:36,y:186,class:'tick'},'0'),S('text',{x:44,y:16,class:'tick'},'response'));
    const b=R/Math.SQRT2;m.textContent=`Radius ${R}, σ = ${s.toFixed(1)}: response ${f(R,s).toFixed(2)}, ${(f(R,s)/f(R,b)*100).toFixed(0)} per cent of the best possible. `+(Math.abs(s-b)<.35?`This is the peak: σ = ${R}/√2 = ${b.toFixed(1)}. The orange circle, drawn at √2 σ, now fits the disc.`:s<b?'The filter is too small for this disc.':'The filter is too large for this disc.')}
  body('d-blob').append(el('div',{class:'imr'},V.n,el('div',{style:'flex:1 1 260px;max-width:380px'},pic)),slider('Radius of the disc',4,24,1,R,v=>v+' px',v=>{R=v;draw()}),slider('Filter σ',1,20,.1,s,v=>v.toFixed(1),v=>{s=v;draw()}),m);V.n.style.flex='0 1 220px';draw();
})();
/* Straight or bent? */
(()=>{
  const W=330,H=230,pic=svg(W,H,'A chain of edge pixels with its two main directions'),m=say(),info=el('dl',{class:'nums'});let bend=.3,turn=20;
  function draw(){const P=[];for(let i=-7;i<=7;i++){const u=i,v=bend*(i*i/7-2.7),c=Math.cos(turn*Math.PI/180),s=Math.sin(turn*Math.PI/180),x=Math.round(u*c-v*s),y=Math.round(u*s+v*c);if(!P.some(q=>q[0]===x&&q[1]===y))P.push([x,y])}
    const n=P.length,mx=P.reduce((a,q)=>a+q[0],0)/n,my=P.reduce((a,q)=>a+q[1],0)/n;let a=0,b=0,c=0;P.forEach(([x,y])=>{a+=(x-mx)**2;b+=(x-mx)*(y-my);c+=(y-my)**2});
    const h=(a+c)/2,q=Math.hypot((a-c)/2,b),l1=h+q,l2=Math.max(0,h-q),t=.5*Math.atan2(2*b,a-c),X=x=>165+x*13,Y=y=>115-y*13,ax=(l,ang,col)=>{const k=Math.sqrt(l/n)*1.6;return S('line',{x1:X(mx-k*Math.cos(ang)),y1:Y(my-k*Math.sin(ang)),x2:X(mx+k*Math.cos(ang)),y2:Y(my+k*Math.sin(ang)),stroke:col,'stroke-width':4,'stroke-linecap':'round'})};
    pic.replaceChildren(...P.map(([x,y])=>S('rect',{x:X(x)-6,y:Y(y)-6,width:12,height:12,fill:'var(--ink)',opacity:.75})),ax(l1,t,'var(--b)'),ax(l2,t+Math.PI/2,'var(--o)'));
    const R=[['λ₁, along (blue)',l1.toFixed(1)],['λ₂, across (orange)',l2.toFixed(1)],['λ₂ / λ₁',(l2/l1).toFixed(3)],['(λ₁ − λ₂) / (λ₁ + λ₂)',((l1-l2)/(l1+l2)).toFixed(3)]];info.replaceChildren(...R.flatMap(([k,v])=>[el('dt',{text:k}),el('dd',{text:v})]));
    m.textContent=l2/l1<.01?'As straight as pixels allow. A slanted line keeps a small rest, because pixels stand on a grid.':l2/l1<.02?'Almost straight.':l2/l1<.08?'Slightly bent.':'Clearly bent: much of the chain lies beside its main direction.'}
  body('d-straight').append(el('div',{class:'imr'},el('div',{style:'flex:1 1 260px;max-width:380px'},pic),el('div',{style:'flex:1 1 200px;max-width:280px'},info)),slider('Bend',0,1,.05,bend,v=>v.toFixed(2),v=>{bend=v;draw()}),slider('Turn',0,90,5,turn,v=>v+'°',v=>{turn=v;draw()}),m);draw();
})();
