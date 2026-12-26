/* Keep only some of the waves */
(()=>{
  const N=64,g=imScene(N,N,{zoom:1.15,x0:.45,y0:.13}).g,[R,I]=ft2(g.d,new Float64Array(N*N),N),A=imView(N,N,'What is left of the picture',280),B=imView(N,N,'The spectrum, slow waves in the middle',280),m=say();let mode=0,q=30;
  const rad=(x,y)=>{const a=x>=N/2?x-N:x,b=y>=N/2?y-N:y;return Math.hypot(a,b)/(N/2)};let E=0;for(let i=1;i<N*N;i++)E+=R[i]**2+I[i]**2;
  function draw(){const c=q/100,keep=(x,y)=>{const r=rad(x,y);return mode===0?r<=c:mode===1?r>c||(x+y===0):r<=c+.12&&r>c||(x+y===0)},a=new Float64Array(N*N),b=new Float64Array(N*N);let n=0,e=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(keep(x,y)){a[i]=R[i];b[i]=I[i];n++;if(i)e+=R[i]**2+I[i]**2}}
    const o=ft2(a,b,N,true)[0];A.draw({w:N,h:N,d:o});const L=imNew(N,N,(x,y)=>{const X=(x+N/2)%N,Y=(y+N/2)%N,i=Y*N+X;return keep(X,Y)?Math.log(1+Math.hypot(R[i],I[i]))/8:.06});B.draw(L);
    m.textContent=`${(n/N/N*100).toFixed(0)} per cent of the waves are kept. They carry ${(e/E*100).toFixed(0)} per cent of the variation in brightness. `+(mode===0?(q<12?'Only large areas are left.':q<45?'Shapes are clear, texture is gone.':'Hardly any difference to the original.'):mode===1?'Without the slow waves only outlines and texture are left on an even grey.':'A band in the middle: structures of about one size.')}
  body('d-spec').append(imTabs('Which waves',['Slow (low pass)','Fast (high pass)','A band'],i=>{mode=i;draw()}),imPair(['Picture',A.n],['Spectrum (logarithmic)',B.n]),slider('Radius, per cent',2,100,1,q,v=>v+' %',v=>{q=v;draw()}),m);draw();
})();
/* A false pattern */
(()=>{
  const N=240,g=imNew(N,N,(x,y)=>.5+.5*Math.cos((x*x+y*y)*Math.PI/(2*N)*.92)),A=imView(N,N,'Rings that get finer towards the outside',250),B=imView(80,80,'The smaller picture',250),m=say();let k=3,bl=false;
  function draw(){A.draw(g);const o=imSub(bl?imBlur(g,k*.5):g,k);B.draw(o);m.textContent=k===1?'Every pixel is kept: one family of rings around the corner at the top left.':bl?`Blurred first, then every ${k===2?'second':k===3?'third':'fourth'} pixel: the fine rings turn into even grey. That is honest, the small grid cannot hold them.`:`Every ${k===2?'second':k===3?'third':'fourth'} pixel, without a blur: new sets of rings appear that are not in the original. These are aliases.`}
  body('d-alias').append(imPair(['Original, 240 × 240',A.n],['After sampling, shown larger',B.n]),slider('Keep one pixel out of',1,4,1,k,v=>String(v),v=>{k=v;draw()}),row((()=>{const b=btn('Blur first',()=>{bl=!bl;b.setAttribute('aria-pressed',bl);draw()});b.setAttribute('aria-pressed','false');return b})()),m);draw();
})();
/* Build a pyramid */
(()=>{
  const P=[imScene(128,96).g];for(let i=0;i<4;i++)P.push(imSub(imBlur(P[i],1),2));const up=(a,w,h)=>imNew(w,h,(x,y)=>{const X=(x+.5)*a.w/w-.5,Y=(y+.5)*a.h/h-.5,i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j;return(1-v)*((1-u)*imPix(a,i,j)+u*imPix(a,i+1,j))+v*((1-u)*imPix(a,i,j+1)+u*imPix(a,i+1,j+1))});
  const A=imView(128,96,'Gaussian level',300),B=imView(128,96,'Laplacian level',300),m=say();let k=0;
  function draw(){const a=P[k],u=k<4?up(P[k+1],a.w,a.h):null;A.draw(a);if(u)B.draw(imNew(a.w,a.h,(x,y)=>a.d[y*a.w+x]-u.d[y*a.w+x]),{sign:true,scale:4});else B.draw(a);const t=P.slice(0,k+1).reduce((s,p)=>s+p.w*p.h,0)/(128*96);
    m.textContent=`Level ${k}: ${a.w} × ${a.h} pixels. All levels so far take ${t.toFixed(3)} times the memory of the original. `+['The difference holds the finest detail.','The windows are getting hard to see.','The person is now a few pixels wide.','The person is gone, the house is a bright patch.','Only large areas are left. The smallest picture is stored as it is.'][k]}
  body('d-pyr').append(imPair(['Gaussian pyramid',A.n],['Laplacian pyramid (what the next step loses)',B.n]),slider('Level',0,4,1,0,v=>String(v),v=>{k=v;draw()}),m);draw();
})();
