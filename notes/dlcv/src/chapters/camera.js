/* Size against distance */
(()=>{
  const pic=svg(460,190,'Pinhole camera seen from the side'),m=say(),D=el('div',{});let Z=6,f=35;const H=1.75;
  function draw(){const h=f*H/Z,X=z=>150+z*24,hole=150,fx=f*1.7,k=1.7,p=95,person=X(Z),hh=H*24;pic.replaceChildren(S('path',{class:'axis',d:`M10 ${p}H450`}),S('path',{class:'c-o',d:`M${person} ${p}V${p-hh}`,'stroke-width':4}),S('circle',{cx:person,cy:p-hh-4,r:4,class:'f-o'}),
      S('path',{class:'ln',d:`M${person} ${p-hh}L${hole-fx} ${p+hh*fx/(person-hole)}`}),S('path',{class:'c-b',d:`M${hole-fx} ${p-60}V${p+80}`}),S('path',{class:'c-o',d:`M${hole-fx} ${p}V${p+hh*fx/(person-hole)}`,'stroke-width':4}),S('path',{class:'axis',d:`M${hole} ${p-70}V${p-4}M${hole} ${p+4}V${p+80}`}),S('text',{x:hole,y:p-76,class:'tick','text-anchor':'middle'},'hole'),S('text',{x:hole-fx,y:p-66,class:'tick','text-anchor':'middle'},'sensor'),S('text',{x:person,y:p+18,class:'tick','text-anchor':'middle'},Z+' m'));
    D.replaceChildren(imDl([['Height of the person','1.75 m'],['Height on the sensor',h.toFixed(1)+' mm'],['On a 24 mm high sensor',(h/24*100).toFixed(0)+' %']]));
    m.textContent=`${f} mm × 1.75 m / ${Z} m = ${h.toFixed(1)} mm. `+(h>24?'The person no longer fits on the sensor.':'Double the distance or halve the focal length: both halve the picture of the person.')}
  body('d-pin').append(el('div',{style:'max-width:520px'},pic),slider('Distance Z',2,12,.5,Z,v=>v+' m',v=>{Z=v;draw()}),slider('Focal length f',18,70,1,f,v=>v+' mm',v=>{f=v;draw()}),D,m);draw();
})();
/* Depth from two pictures */
(()=>{
  const O=[['tree',4,300,'--g'],['car',10,150,'--o'],['house',30,60,'--b']],W=320,A=svg(W,130,'Left picture'),B=svg(W,130,'Right picture'),m=say(),T=el('div',{});let b=.2,f=800;
  function draw(){const s=.25;[A,B].forEach((p,q)=>{p.replaceChildren(S('rect',{x:0,y:0,width:W,height:130,style:'fill:var(--pane);stroke:var(--rule)'}),S('path',{class:'axis',d:`M0 70H${W}`}));[...O].reverse().forEach(([n,Z,u,c])=>{const d=f*b/Z,x=(q?u-d*s:u)-0,h=f*2/Z*s*.6;p.append(S('rect',{x:x-h/3,y:70-h*.75,width:h/1.5,height:h,style:`fill:var(${c})`,opacity:.9}),S('text',{x:Math.max(18,Math.min(W-18,x)),y:122,class:'tick','text-anchor':'middle'},n))})});
    T.replaceChildren(el('div',{class:'scroll'},el('table',{class:'nums',style:'min-width:0'},el('thead',{},el('tr',{},...['Object','Distance','Disparity','Error for 1 pixel'].map(t=>el('th',{text:t})))),el('tbody',{},...O.map(([n,Z])=>{const d=f*b/Z,e=Z*Z/(f*b);return el('tr',{},el('td',{text:n}),el('td',{text:Z+' m'}),el('td',{text:d.toFixed(1)+' px'}),el('td',{text:e.toFixed(2)+' m',style:e>2?'color:var(--r);font-weight:600':''}))})))));
    m.textContent=`With a baseline of ${Math.round(b*100)} cm, one pixel of error reaches 2 m of depth at about ${Math.sqrt(2*f*b).toFixed(0)} m. `+(b<.1?'A phone-sized baseline is good for near things only.':b>.8?'A wide baseline sees far, but the two pictures differ much more.':'Double the baseline and the errors halve.')}
  body('d-stereo').append(imPair(['Left camera',A],['Right camera',B]),slider('Baseline B',.05,1.2,.05,b,v=>Math.round(v*100)+' cm',v=>{b=v;draw()}),T,m);draw();
})();
