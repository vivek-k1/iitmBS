(()=>{
  const img=[...Array(7)].map((_,r)=>[...Array(7)].map((_,c)=>r===3||c===3?1:0));
  const FL={v:[[-1,0,1],[-1,0,1],[-1,0,1]],h:[[-1,-1,-1],[0,0,0],[1,1,1]],blur:[[1,1,1],[1,1,1],[1,1,1]].map(r=>r.map(x=>x/9)),id:[[0,0,0],[0,1,0],[0,0,0]]};
  let k='v',pos=6;const pic=el('div'),m=say();
  const conv=(r,c)=>{let s=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++)s+=img[r+i][c+j]*FL[k][i][j];return s};
  const fm=v=>Math.abs(v-Math.round(v))<1e-9?String(Math.round(v)):v.toFixed(2);
  function draw(){
    const W=330,H=190,C=24,ox=6,oy=10,px=190,pr=Math.floor(pos/5),pc=pos%5;
    const p=svg(W,H,L('Image and feature map','Image aur feature map'));p.style.cssText='display:block;width:100%;max-width:400px;margin:12px auto 0';
    for(let r=0;r<7;r++)for(let c=0;c<7;c++)p.append(S('rect',{x:ox+c*C,y:oy+r*C,width:C-1,height:C-1,style:`fill:${img[r][c]?'var(--b)':'none'};fill-opacity:.8;stroke:var(--rule);stroke-width:1`}));
    p.append(S('rect',{x:ox+pc*C-1,y:oy+pr*C-1,width:3*C+1,height:3*C+1,style:'fill:none;stroke:var(--a);stroke-width:3'}));
    for(let r=0;r<5;r++)for(let c=0;c<5;c++){const v=conv(r,c);
      p.append(S('rect',{x:px+c*C,y:oy+r*C,width:C-1,height:C-1,style:`fill:${v>=0?'var(--b)':'var(--a)'};fill-opacity:${Math.min(1,Math.abs(v)/3)*.8};stroke:var(--rule);stroke-width:1`}));
      p.append(S('text',{x:px+c*C+C/2-.5,y:oy+r*C+C/2+3,'text-anchor':'middle',style:'font:9px Plex Mono,monospace;fill:var(--ink)'},Math.abs(v)<.005?'0':(Math.abs(v-Math.round(v))<1e-9?String(Math.round(v)):v.toFixed(1))))}
    p.append(S('rect',{x:px+pc*C-1,y:oy+pr*C-1,width:C+1,height:C+1,style:'fill:none;stroke:var(--a);stroke-width:3'}));
    pic.replaceChildren(p);
    const v=conv(pr,pc),what={v:['vertical edges','khadi kinaaron'],h:['horizontal edges','aadi kinaaron'],blur:['a blur (the average of the patch)','blur (patch ka average)'],id:['the image itself','image ko jyon ka tyon']}[k];
    m.textContent=L(`The red patch gives ${fm(v)}. This filter responds to ${what[0]}. Large positive or negative numbers mark where it fires.`,`Laal patch ka nateeja ${fm(v)} hai. Ye filter ${what[1]} par jawab deta hai. Bade positive ya negative number batate hain ki wo kahan jalta hai.`)}
  body('d-conv').append(row(choice(L('Filter','Filter'),[['Vertical edge','v'],['Horizontal edge','h'],['Blur','blur'],['Identity','id']],k,v=>{k=v;draw()})),slider('window position',0,24,1,pos,v=>`${Math.floor(v/5)+1},${v%5+1}`,v=>{pos=v;draw()}),pic,m);onLang(draw);draw();
})();
(()=>{
  let s=.5,n=20;const pic=el('div'),m=say();
  const fm=v=>v>=.01&&v<1e4?v.toFixed(2):v.toExponential(1);
  function draw(){
    const P=plot(300,200,L('Gradient reaching the first layer (log scale)','Pehli layer tak pahunchta gradient (log scale)'),1,50,-12,6),cl=y=>Math.max(-12,Math.min(6,y));
    P.p.append(P.path(t=>cl(t*Math.log10(s)),50,'stroke:var(--a);stroke-width:3;fill:none'),P.path(t=>cl(t*Math.log10(1+s)),50,'stroke:var(--b);stroke-width:3;fill:none'));
    P.p.append(S('circle',{cx:P.X(n),cy:P.Y(cl(n*Math.log10(s))),r:5,style:'fill:var(--a);stroke:var(--ink);stroke-width:1.5'}),S('circle',{cx:P.X(n),cy:P.Y(cl(n*Math.log10(1+s))),r:5,style:'fill:var(--b);stroke:var(--ink);stroke-width:1.5'}));
    pic.replaceChildren(P.p);
    const a=Math.pow(s,n),b=Math.pow(1+s,n);
    m.textContent=L(`After ${n} layers: plain ${fm(a)} (red), with skips ${fm(b)} (blue). The skip gives every layer a direct path of slope 1, so the gradient cannot vanish. With a large slope inside the layer it can even grow, which is why residual nets also use normalization.`,
      `${n} layers ke baad: plain ${fm(a)} (laal), skips ke saath ${fm(b)} (neela). Skip har layer ko dhalaan 1 ka seedha raasta deta hai, isliye gradient vanish nahi hota. Layer ke andar dhalaan bada ho to wo badh bhi sakta hai, isliye residual nets normalization bhi use karte hain.`)}
  body('d-res').append(slider('slope of the layer function F',.05,.9,.05,s,v=>v.toFixed(2),v=>{s=v;draw()}),slider('number of layers',2,50,1,n,String,v=>{n=v;draw()}),pic,m);onLang(draw);draw();
})();
