/* Closer and closer */
(()=>{
  const V=imView(48,32,'Part of the street scene'),m=say(),G=el('div',{}),C=[.92,.8];let z=1;
  function draw(){const w=48,h=32,vw=1.5/z,vh=1/z,x0=Math.max(0,Math.min(1.5-vw,C[0]-vw/2)),y0=Math.max(0,Math.min(1-vh,C[1]-vh/2)),n=[1,1.5,2.4,4,6][z===1?0:1]&&z,W=Math.max(6,Math.round(144/n)),H=Math.max(4,Math.round(96/n)),full=imScene(144,96),cx=Math.round(x0*96),cy=Math.round(y0*96);
    const part=imNew(W,H,(x,y)=>imPix(full.g,cx+x,cy+y));V.draw(part);
    if(W<=9){G.replaceChildren(imGrid(Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>Math.round(part.d[y*W+x]*255))),{min:36}))}else G.replaceChildren();
    m.textContent=`You see ${W} × ${H} = ${W*H} pixels. `+(W>60?'A street with a house, a tree, a car and a person.':W>20?'Still a car, because your eye joins the blocks.':W>9?'Only blocks are left. The car is no longer visible.':'This is all the computer ever gets: one number for each pixel.')}
  body('d-zoom').append(V.n,slider('Zoom',1,18,1,1,v=>v+' ×',v=>{z=v;draw()}),G,m);draw();
})();
/* One rule for every pixel */
(()=>{
  const src=imMap(imScene(144,96).g,v=>.05+.28*v*v+.06*v),V=imView(144,96,'The dark picture after the rule'),H=svg(300,110,'Histogram of the picture'),m=say();let k=0,g=.45;
  function draw(){let mn=1,mx=0;src.d.forEach(v=>{mn=Math.min(mn,v);mx=Math.max(mx,v)});const cdf=new Float32Array(256);src.d.forEach(v=>cdf[Math.round(v*255)]++);for(let i=1;i<256;i++)cdf[i]+=cdf[i-1];
    const f=[v=>v,v=>(v-mn)/(mx-mn),v=>Math.pow(v,g),v=>cdf[Math.round(v*255)]/src.d.length][k],o=imMap(src,f);V.draw(o);
    const b=new Array(50).fill(0);o.d.forEach(v=>b[Math.min(49,Math.floor(v*50))]++);const M=Math.max(...b);H.replaceChildren(S('path',{class:'axis',d:'M10 90H290'}),...b.map((c,i)=>S('rect',{x:10+i*5.6,y:90-c/M*78,width:4.8,height:c/M*78,class:'f-b'})),S('text',{x:10,y:106,class:'tick'},'0'),S('text',{x:290,y:106,class:'tick','text-anchor':'end'},'255'));
    const used=b.filter(c=>c>src.d.length*.001).length*2;gs.hidden=k!==2;
    m.textContent=[`The picture uses about ${used} per cent of the range. Everything is there, but squeezed into the dark end.`,`The darkest pixel is now 0 and the brightest 255. The shape of the histogram is the same, only wider.`,`Gamma ${g.toFixed(2)}: the shadows gain most. ${g<1?'The dark end is pulled apart.':g>1?'Above 1 the picture gets darker still.':'With 1 nothing changes.'}`,`Equalised: crowded values are pulled apart, so flat areas such as the sky and the road gain contrast too, wanted or not.`][k]}
  const gs=slider('Gamma',.2,2,.05,g,v=>v.toFixed(2),v=>{g=v;draw()});
  body('d-point').append(imTabs('Rule',['As taken','Stretch','Gamma','Equalise'],i=>{k=i;draw()}),el('div',{class:'imr'},V.n,H),gs,m);V.n.style.flex='1 1 240px';H.style.cssText='flex:1 1 220px;max-width:340px';draw();
})();
/* Move the corners by a matrix */
(()=>{
  const S0=imScene(144,96),V=imView(144,96,'The transformed scene'),m=say(),G=el('div',{}),P={r:0,s:1,h:0,p:0};
  function draw(){const c=Math.cos(P.r*Math.PI/180)*P.s,s=Math.sin(P.r*Math.PI/180)*P.s,a=c,b=c*P.h-s,d=s,e=s*P.h+c,q=P.p/144,M=[[a,b,72-a*72-b*48],[d,e,48-d*72-e*48],[q,0,1-q*72]];
    // go backwards with the inverse
    const[[A,B,C],[D,E,F],[G0,H0,I0]]=M,det=A*(E*I0-F*H0)-B*(D*I0-F*G0)+C*(D*H0-E*G0),N=[[E*I0-F*H0,C*H0-B*I0,B*F-C*E],[F*G0-D*I0,A*I0-C*G0,C*D-A*F],[D*H0-E*G0,B*G0-A*H0,A*E-B*D]].map(r=>r.map(v=>v/det));
    const out=S0.rgb.map(ch=>imNew(144,96,(x,y)=>{const w=N[2][0]*x+N[2][1]*y+N[2][2],X=(N[0][0]*x+N[0][1]*y+N[0][2])/w,Y=(N[1][0]*x+N[1][1]*y+N[1][2])/w;return w>0&&X>=0&&Y>=0&&X<143.5&&Y<95.5?ch.d[Math.round(Y)*144+Math.round(X)]:.93}));V.draw(out);
    G.replaceChildren(imGrid(M.map((r,j)=>r.map(v=>Math.abs(v)<5e-4?0:+v.toFixed(j===2?3:2))),{min:58,d:3}));
    m.textContent=P.p?'With a value in the last row the map is projective: lines stay straight, but parallel lines now meet. Eight numbers are free.':P.h?'Shear: opposite sides are still parallel, right angles are gone. This is affine, with six free numbers.':P.s!==1?'Rotation, shift and one scale: angles stay. This is a similarity, with four free numbers.':P.r?'A rotation keeps all lengths and angles. With the shift it has three free numbers.':'The identity matrix: every pixel stays where it is.'}
  body('d-warp').append(el('div',{class:'imr'},V.n,G),slider('Rotate',-45,45,1,0,v=>v+'°',v=>{P.r=v;draw()}),slider('Scale',.4,1.6,.05,1,v=>v.toFixed(2),v=>{P.s=v;draw()}),slider('Shear',-1,1,.05,0,v=>v.toFixed(2),v=>{P.h=v;draw()}),slider('Perspective',-.8,.8,.05,0,v=>v.toFixed(2),v=>{P.p=v;draw()}),m);V.n.style.flex='1 1 300px';draw();
})();
