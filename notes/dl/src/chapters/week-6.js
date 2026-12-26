(()=>{
  const LAM=[0,1e-6,1e-5,1e-4,1e-3,1e-2,1e-1,1];
  let deg=9,li=0;const pic=el('div'),m=say();
  const N=12,xs=[...Array(N)].map((_,i)=>i/(N-1)),nz=[.25,-.3,.2,.35,-.15,-.3,.3,.1,-.35,.25,-.2,.3];
  const ys=xs.map((x,i)=>Math.sin(2*Math.PI*x)+nz[i]),tr=x=>Math.sin(2*Math.PI*x);
  const feat=(x,d)=>Array.from({length:d+1},(_,j)=>Math.pow(2*x-1,j));
  function fit(d,l){const n=d+1,A=Array.from({length:n},()=>Array(n+1).fill(0));
    xs.forEach((x,i)=>{const ph=feat(x,d);for(let a=0;a<n;a++){for(let b=0;b<n;b++)A[a][b]+=ph[a]*ph[b];A[a][n]+=ph[a]*ys[i]}});
    for(let a=1;a<n;a++)A[a][a]+=l;A[0][0]+=1e-9;
    for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];
      for(let r=0;r<n;r++){if(r===c)continue;const k=A[r][c]/A[c][c];for(let b=c;b<=n;b++)A[r][b]-=k*A[c][b]}}
    return A.map((r,i)=>r[n]/r[i])}
  function draw(){
    const lam=LAM[li],w=fit(deg,lam),g=x=>feat(x,deg).reduce((s,f,j)=>s+f*w[j],0),cl=y=>Math.max(-1.7,Math.min(1.7,y));
    const P=plot(300,200,L('Polynomial fit to noisy points','Shor wale points par polynomial fit'),0,1,-1.7,1.7);
    P.p.append(P.path(tr,60,'stroke:var(--mut);stroke-width:2;fill:none;stroke-dasharray:5 4'),P.path(x=>cl(g(x)),120,'stroke:var(--a);stroke-width:3;fill:none'));
    xs.forEach((x,i)=>P.p.append(S('circle',{cx:P.X(x),cy:P.Y(ys[i]),r:5,style:'fill:var(--b);stroke:var(--ink);stroke-width:1.5'})));
    pic.replaceChildren(P.p);
    const e1=xs.reduce((s,x,i)=>s+(g(x)-ys[i])**2,0)/N;let e2=0;for(let i=0;i<50;i++){const x=i/49;e2+=(g(x)-tr(x))**2}e2/=50;
    m.textContent=L(`Error on the 12 points: ${e1.toFixed(3)}. Error against the true curve (dashed): ${e2>99?'huge':e2.toFixed(3)}. ${deg>=7&&lam===0?'No penalty and a high degree: the line bends to hit every noisy point. Low training error, bad true error.':(lam>=.1?'The penalty is now so strong that the curve flattens out. That is underfitting.':'Compare the two errors as you move the sliders.')}`,
      `12 points par error: ${e1.toFixed(3)}. Asli curve (dashed) se error: ${e2>99?'bahut bada':e2.toFixed(3)}. ${deg>=7&&lam===0?'Koi jurmaana nahi aur degree zyada: rekha har shor wale point ko chhoone ke liye mud jaati hai. Training error kam, asli error bura.':(lam>=.1?'Jurmaana ab itna tez hai ki curve sapaat ho jaati hai. Ye underfitting hai.':'Sliders hilakar dono errors ki tulna karo.')}`)}
  body('d-fit').append(slider('degree',1,11,1,deg,String,v=>{deg=v;draw()}),slider('penalty α',0,7,1,li,i=>String(LAM[i]),v=>{li=v;draw()}),pic,m);onLang(draw);
})();
(()=>{
  let keep=.5,seed=7;const pic=el('div'),m=say(),layers=[5,7,7,3];
  const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  let on=[];
  function roll(){on=layers.map((n,l)=>Array.from({length:n},()=>l===0||l===layers.length-1?true:rnd()<keep))}
  function draw(){
    const W=300,H=210,p=svg(W,H,L('A small network with dropped units','Chhota network, kuch units dropped'));p.style.cssText='display:block;width:100%;max-width:360px;margin:12px auto 0';
    const pos=layers.map((n,l)=>Array.from({length:n},(_,i)=>[30+l*80,H/(n+1)*(i+1)]));
    for(let l=0;l<layers.length-1;l++)pos[l].forEach((a,i)=>pos[l+1].forEach((b,j)=>{if(on[l][i]&&on[l+1][j])p.append(S('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],style:'stroke:var(--rule);stroke-width:1'}))}));
    pos.forEach((col,l)=>col.forEach((c,i)=>p.append(S('circle',{cx:c[0],cy:c[1],r:9,style:on[l][i]?'fill:var(--b);stroke:var(--ink);stroke-width:2':'fill:none;stroke:var(--mut);stroke-width:1.5;stroke-dasharray:3 3'}))));
    pic.replaceChildren(p);
    const kept=on[1].concat(on[2]).filter(Boolean).length;
    m.textContent=L(`${kept} of 14 hidden units are kept in this step. With 14 hidden units there are 2^14 = 16384 thin networks, and each step trains one of them. At test time the full network is used with its weights multiplied by ${keep.toFixed(2)}.`,
      `Is step mein 14 mein se ${kept} hidden units rakhe gaye hain. 14 hidden units ke saath 2^14 = 16384 patle networks hain, aur har step ek ko train karta hai. Test par poora network use hota hai, weights ko ${keep.toFixed(2)} se guna karke.`)}
  roll();
  body('d-drop').append(slider('keep probability p',.1,1,.05,keep,v=>v.toFixed(2),v=>{keep=v;roll();draw()}),row(btn('Draw again',()=>{roll();draw()})),pic,m);onLang(draw);draw();
})();
