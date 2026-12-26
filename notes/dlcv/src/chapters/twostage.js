/* Anchors on the car */
(()=>{
  const S0=imScene(144,96),V=imView(144,96,'Scene with the anchors at one place',470),m=say(),bx={car:imBox(S0,5),person:imBox(S0,6),house:imBox(S0,3)};let o='car',cx=88,cy=72,s=32;const R=[.5,1,2];
  const io=(a,b)=>{const w=Math.min(a[2],b[2])-Math.max(a[0],b[0]),h=Math.min(a[3],b[3])-Math.max(a[1],b[1]),i=w>0&&h>0?w*h:0,q=z=>(z[2]-z[0])*(z[3]-z[1]);return i/(q(a)+q(b)-i)},A=(q,k)=>{const w=q*Math.sqrt(k),h=q/Math.sqrt(k);return[cx-w/2,cy-h/2,cx+w/2,cy+h/2]};
  function draw(){const T=bx[o],L=[s/2,s,s*2].flatMap(q=>R.map(k=>({q,k,b:A(q,k),v:io(A(q,k),T)}))),best=L.reduce((a,b)=>b.v>a.v?b:a);V.draw(S0.rgb);V.sv.style.overflow='hidden';V.sv.replaceChildren(...L.map(l=>S('rect',{x:l.b[0],y:l.b[1],width:l.b[2]-l.b[0],height:l.b[3]-l.b[1],fill:'none',stroke:l===best?'var(--o)':'#fff','stroke-width':l===best?1.8:.6})),S('rect',{x:T[0],y:T[1],width:T[2]-T[0],height:T[3]-T[1],fill:'none',stroke:'var(--b)','stroke-width':1.6}),S('circle',{cx,cy,r:1.6,fill:'var(--o)'}));
    m.textContent=`Best of the nine anchors: size ${best.q}, width to height ${best.k}, IoU ${best.v.toFixed(2)}. `+(best.v>.7?'Above 0.7: a positive example.':best.v<.3?'Below 0.3: at this place all anchors are background.':'Between 0.3 and 0.7: ignored in training, unless it is the best one for this object.')}
  V.n.style.cursor='crosshair';V.n.addEventListener('click',e=>{const r=V.n.getBoundingClientRect();cx=Math.round((e.clientX-r.left)/r.width*18)*8;cy=Math.round((e.clientY-r.top)/r.height*12)*8;draw()});
  body('d-anchor').append(imTabs('Object',Object.keys(bx),i=>{o=Object.keys(bx)[i];const b=bx[o];cx=Math.round((b[0]+b[2])/16)*8;cy=Math.round((b[1]+b[3])/16)*8;draw()}),V.n,slider('Middle anchor size',12,56,2,s,v=>v+' px',v=>{s=v;draw()}),el('p',{class:'lab',text:'Click the picture to choose another place of the feature map (one every 8 pixels).'}),m);draw();
})();
/* RoI pooling against RoI Align */
(()=>{
  const R0=imRnd(8),F=Array.from({length:8},(_,j)=>Array.from({length:8},(_,i)=>Math.round(10*Math.exp(-((i-3.6)**2+(j-3.4)**2)/6)+R0()*2))),A=el('div',{}),B=el('div',{}),C=el('div',{}),m=say();let x=1.2,w=4.6,last=null,cp=0,ca=0,n=0;
  const at=(X,Y)=>{const i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,g=(a,b)=>F[Math.max(0,Math.min(7,b))][Math.max(0,Math.min(7,a))];return(1-v)*((1-u)*g(i,j)+u*g(i+1,j))+v*((1-u)*g(i,j+1)+u*g(i+1,j+1))};
  function draw(){const x0=Math.floor(x),x1=Math.max(x0+2,Math.floor(x+w)),mid=(a,b)=>a+Math.floor((b-a)/2),X=[x0,mid(x0,x1),x1],pool=[0,1].map(j=>[0,1].map(i=>{let v=0;for(let b=[1,3,6][j];b<[1,3,6][j+1];b++)for(let a=X[i];a<X[i+1];a++)v=Math.max(v,F[b][Math.min(7,a)]);return v})),al=[0,1].map(j=>[0,1].map(i=>{let v=0;for(const p of[.25,.75])for(const q of[.25,.75])v+=at(x+w/2*(i+p)-.5,1.3+4.6/2*(j+q)-.5)/4;return v}));
    A.replaceChildren(el('p',{class:'lab',text:'Feature map. Orange: cells used by RoI pooling'}),imGrid(F,{min:30,hot:(i,j)=>j>=1&&j<6&&i>=x0&&i<x1}));B.replaceChildren(el('p',{class:'lab',text:'RoI pooling, 2 × 2'}),imGrid(pool,{min:52}));C.replaceChildren(el('p',{class:'lab',text:'RoI Align, 2 × 2'}),imGrid(al,{min:52,d:2}));
    if(last){n++;if(last[0]!==pool.flat().join())cp++;if(last[1]!==al.flat().map(v=>v.toFixed(3)).join())ca++}last=[pool.flat().join(),al.flat().map(v=>v.toFixed(3)).join()];
    m.textContent=`The box starts at column ${x.toFixed(1)}; RoI pooling rounds this to ${x0}. With a stride of 16 that is an error of ${((x-x0)*16).toFixed(0)} pixels in the picture. `+(n?`In ${n} moves the pooled values changed ${cp} times, the aligned ones ${ca} times.`:'')}
  body('d-roi').append(el('div',{class:'imr'},A,el('div',{},B,C)),slider('Left edge of the box',0,3,.1,x,v=>v.toFixed(1),v=>{x=v;draw()}),m);draw();
})();
