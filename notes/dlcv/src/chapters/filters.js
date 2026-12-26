/* Slide the window */
(()=>{
  const I=[0,1,2,3,4,5,6].map(y=>[0,1,2,3,4,5,6,7].map(x=>x<4?10+((x*3+y*5)%4):90+((x*5+y*3)%4))),K=[['Mean',[[1,1,1],[1,1,1],[1,1,1]],9],['Edge',[[-1,0,1],[-1,0,1],[-1,0,1]],1],['Same',[[0,0,0],[0,1,0],[0,0,0]],1]];let k=0,cx=2,cy=3,flip=false;const A=el('div',{}),B=el('div',{}),O=el('div',{}),m=say(),done=new Set();
  const ker=()=>flip?K[k][1].map(r=>[...r].reverse()).reverse():K[k][1],val=(x,y)=>{let s=0;ker().forEach((r,j)=>r.forEach((w,i)=>s+=w*I[y+j-1][x+i-1]));return s/K[k][2]};
  function draw(){done.add(cx+','+cy);const inw=(i,j)=>Math.abs(i-cx)<2&&Math.abs(j-cy)<2;
    A.replaceChildren(el('p',{class:'lab',text:'Picture'}),imGrid(I,{hot:inw,on:(i,j)=>{cx=Math.max(1,Math.min(6,i));cy=Math.max(1,Math.min(5,j));draw()}}));
    B.replaceChildren(el('p',{class:'lab',text:K[k][2]===1?'Kernel':'Kernel, times 1/9'}),imGrid(ker(),{min:30}));
    O.replaceChildren(el('p',{class:'lab',text:'Result'}),imGrid(I.slice(1,6).map((r,j)=>r.slice(1,7).map((_,i)=>done.has((i+1)+','+(j+1))?Math.round(val(i+1,j+1)):'·')),{hot:(i,j)=>i+1===cx&&j+1===cy}));
    const v=val(cx,cy);m.textContent=`The nine products add up to ${neg(v,K[k][2]===1?0:1)}. `+(k===0?(cx===3||cx===4?'On the edge the mean lies between the two sides: the step becomes a ramp.':'Away from the edge the mean barely changes the value.'):k===1?(Math.abs(v)>30?(v>0?'A large positive value: bright on the right, dark on the left.':'A large negative value: with the flipped kernel the same edge gets the other sign.'):'Almost zero, because left and right are nearly the same.'):'Only the middle weight counts, so the pixel is copied.')}
  const fl=btn('Flip the kernel',()=>{flip=!flip;fl.setAttribute('aria-pressed',flip);done.clear();draw()},'btn quiet');fl.setAttribute('aria-pressed','false');
  body('d-slide').append(imTabs('Kernel',K.map(x=>x[0]),i=>{k=i;done.clear();draw()}),el('div',{class:'imr'},A,B,O),row(btn('Next pixel',()=>{cx++;if(cx>6){cx=1;cy=cy>=5?1:cy+1}draw()}),btn('Fill all',()=>{for(let y=1;y<6;y++)for(let x=1;x<7;x++)done.add(x+','+y);draw()},'btn quiet'),fl),m);draw();
})();
/* Build your own kernel */
(()=>{
  const g=imScene(144,96).g,V=imView(144,96,'The filtered picture'),G=el('div',{}),m=say(),P={Blur:[[1,1,1],[1,1,1],[1,1,1]],Sharpen:[[0,-1,0],[-1,5,-1],[0,-1,0]],'Left edge':[[-1,0,1],[-2,0,2],[-1,0,1]],Laplacian:[[0,1,0],[1,-4,1],[0,1,0]],Shift:[[0,0,0],[0,0,1],[0,0,0]]};let K=P.Blur.map(r=>[...r]),step=1;
  function draw(){const s=K.flat().reduce((a,b)=>a+b,0),n=s||1,o=imCorr(g,K.map(r=>r.map(v=>v/n)));if(s)V.draw(o);else V.draw(o,{sign:true,scale:1.4});
    G.replaceChildren(imGrid(K,{min:44,on:(i,j)=>{K[j][i]+=step;draw()}}));
    m.textContent=`The weights add up to ${neg(s,0)}. `+(s===0?'Flat areas give zero (white). Orange and blue show changes in the two directions.':`Each result is divided by this sum, so the brightness stays. `+(K.flat().some(v=>v<0)?'Negative weights around a positive middle exaggerate differences: the picture gets sharper.':'Only positive weights: a weighted average, so the picture gets smoother.'))}
  const T=imTabs('Start from',Object.keys(P),i=>{K=Object.values(P)[i].map(r=>[...r]);draw()}),sg=btn('Click adds 1',()=>{step=-step;sg.textContent=step>0?'Click adds 1':'Click takes away 1'},'btn quiet');
  body('d-kern').append(T,el('div',{class:'imr'},V.n,el('div',{},G,sg)),m);V.n.style.flex='1 1 280px';draw();
})();
/* Two short passes or one long one */
(()=>{
  const m=say(),T=el('div',{}),pic=svg(460,110,'Multiplications per pixel for both ways');let k=7;
  function draw(){const a=k*k,b=2*k,M=31*31,w=v=>Math.max(2,v/M*330);pic.replaceChildren(S('text',{x:0,y:30,class:'lab'},'one pass'),S('rect',{x:90,y:14,width:w(a),height:24,class:'f-o'}),S('text',{x:96+w(a),y:31,class:'tick'},String(a)),S('text',{x:0,y:80,class:'lab'},'two passes'),S('rect',{x:90,y:64,width:w(b),height:24,class:'f-b'}),S('text',{x:96+w(b),y:81,class:'tick'},String(b)));
    m.textContent=`Width ${k}: ${a} multiplications per pixel in one pass, ${k} + ${k} = ${b} in two. The separable way is ${(a/b).toFixed(1)} times cheaper. For a full HD picture that is ${(a*2.0736).toFixed(0)} against ${(b*2.0736).toFixed(0)} million.`}
  body('d-sep').append(el('div',{style:'max-width:520px'},pic),slider('Width of the kernel',3,31,2,k,v=>String(v),v=>{k=v;draw()}),m);draw();
})();
/* Salt, pepper and edges */
(()=>{
  const g=imScene(96,64).g,A=imView(96,64,'Noisy picture',300),B=imView(96,64,'Filtered picture',300),m=say();let kind=0,f=0;
  const noisy=()=>{const R=imRnd(4);return kind?imNoise(g,.1,5):imMap(g,v=>{const u=R();return u<.04?0:u<.08?1:v})};
  const med=a=>imNew(a.w,a.h,(x,y)=>{const L=[];for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)L.push(imPix(a,x+i,y+j));return L.sort((p,q)=>p-q)[4]}),bil=a=>imNew(a.w,a.h,(x,y)=>{let s=0,w=0,c=imPix(a,x,y);for(let j=-3;j<4;j++)for(let i=-3;i<4;i++){const v=imPix(a,x+i,y+j),q=Math.exp(-(i*i+j*j)/8-(v-c)**2/(2*.2*.2));s+=q*v;w+=q}return s/w});
  const err=o=>Math.sqrt(o.d.reduce((s,v,i)=>s+(v-g.d[i])**2,0)/g.d.length)*255;
  function draw(){const n=noisy(),o=[a=>imBlur(a,1.2),med,bil][f](n);A.draw(n);B.draw(o);m.textContent=`Typical error of a pixel: ${err(n).toFixed(0)} grey levels before, ${err(o).toFixed(0)} after. `+(kind===0?['The Gaussian spreads each speck over its neighbours and blurs the outlines.','The median throws the specks away and keeps the outlines.','The bilateral filter leaves the specks: they are so different from everything around that nothing is averaged with them.'][f]:['The Gaussian removes most of the noise, and some of the outlines.','The median helps, but with fine noise in every pixel there is no outlier to ignore.','The bilateral filter averages within each area and stops at the outlines.'][f])}
  body('d-nonlin').append(imTabs('Noise',['Salt and pepper','Fine noise'],i=>{kind=i;draw()}),imTabs('Filter',['Gaussian','Median','Bilateral'],i=>{f=i;draw()}),imPair(['With noise',A.n],['After the filter',B.n]),m);draw();
})();
/* Turn the stripes */
(()=>{
  const g=imScene(144,96).g,K=25,F=imView(K,K,'The Gabor filter',150),V=imView(144,96,'Strength of the answer',400),m=say();let th=0,la=8;
  const ker=()=>{const a=th*Math.PI/180,s=la*.5,k=imNew(K,K,(i,j)=>{const x=i-12,y=j-12,u=x*Math.cos(a)+y*Math.sin(a),v=-x*Math.sin(a)+y*Math.cos(a);return Math.exp(-(u*u+.5*v*v)/(2*s*s))*Math.cos(2*Math.PI*u/la)}),w=imNew(K,K,(i,j)=>{const x=i-12,y=j-12,u=x*Math.cos(a)+y*Math.sin(a),v=-x*Math.sin(a)+y*Math.cos(a);return Math.exp(-(u*u+.5*v*v)/(2*s*s))}),q=k.d.reduce((a,b)=>a+b,0)/w.d.reduce((a,b)=>a+b,0);return imNew(K,K,(i,j)=>k.d[j*K+i]-q*w.d[j*K+i])};
  function draw(){const k=ker(),R=imNew(144,96,(x,y)=>{let s=0;for(let j=0;j<K;j++)for(let i=0;i<K;i++){const w=k.d[j*K+i];if(w>.004||w<-.004)s+=w*imPix(g,x+i-12,y+j-12)}return Math.abs(s)});F.draw(imMap(k,v=>.5+v*.5));V.draw(imMap(R,v=>Math.min(1,v/(la*.9))),{heat:true});
    m.textContent=(th%180===0?'Upright stripes and edges answer: the sides of the house, the door, the tree trunk.':th===90?'Level stripes and edges answer: the kerb, the window ledges, the roof of the car.':'Slanted lines answer, for example a side of the roof.')+' Smooth areas stay dark, because the weights add up to 0.'}
  body('d-gabor').append(imPair(['The filter',F.n],['Strength of the answer',V.n]),slider('Direction',0,165,15,th,v=>v+'°',v=>{th=v;draw()}),slider('Width of a stripe pair',4,16,1,la,v=>v+' px',v=>{la=v;draw()}),m);F.n.parentElement.style.flex='0 1 150px';draw();
})();
