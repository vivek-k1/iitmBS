(()=>{
  const sent='the quick brown fox jumps over the lazy dog'.split(' ');
  let c=4,w=2;const pic=el('div'),m=say();
  function draw(){
    const box=el('div',{style:'display:flex;flex-wrap:wrap;gap:6px;margin:12px 0'});
    sent.forEach((t,i)=>{const near=i!==c&&Math.abs(i-c)<=w;box.append(el('span',{style:`padding:6px 10px;border-radius:999px;border:2px solid ${i===c?'var(--a)':'var(--rule)'};background:${near?'var(--b)':'transparent'};color:${near?'#fff':'inherit'};font-weight:${i===c?'700':'400'}`},t))});
    pic.replaceChildren(box);
    const ctx=sent.map((t,i)=>[t,i]).filter(([t,i])=>i!==c&&Math.abs(i-c)<=w);
    m.textContent=L(`Centre word: "${sent[c]}". It makes ${ctx.length} training pairs: ${ctx.map(([t])=>`(${sent[c]}, ${t})`).join(', ')}.`,`Centre shabd: "${sent[c]}". Isse ${ctx.length} training jodiyan banti hain: ${ctx.map(([t])=>`(${sent[c]}, ${t})`).join(', ')}.`)}
  body('d-skip').append(slider('centre word',0,sent.length-1,1,c,v=>sent[v],v=>{c=v;draw()}),slider('window size',1,4,1,w,String,v=>{w=v;draw()}),pic,m);onLang(draw);draw();
})();
(()=>{
  const P={man:[-1,0],woman:[1,0],king:[-1,1.5],queen:[1.1,1.4],boy:[-1,-1],girl:[1,-1.1],india:[3,-3.2],delhi:[3.1,-2.1],japan:[4.4,-3.1],tokyo:[4.5,-2.0]};
  const AN={a:['man','king','woman'],b:['boy','man','girl'],c:['india','delhi','japan']};
  let k='a';const pic=el('div'),m=say();
  function draw(){
    const [a,b,c]=AN[k],t=[P[b][0]-P[a][0]+P[c][0],P[b][1]-P[a][1]+P[c][1]];
    let best=null,bd=1e9;Object.keys(P).forEach(n=>{if([a,b,c].includes(n))return;const d=Math.hypot(P[n][0]-t[0],P[n][1]-t[1]);if(d<bd){bd=d;best=n}});
    const W=320,H=220,sx=x=>40+(x+1.5)*48,sy=y=>195-(y+3.6)*34;
    const p=svg(W,H,L('A flat map of word vectors','Shabd vectors ka sapaat naksha'));p.style.cssText='display:block;width:100%;max-width:400px;margin:12px auto 0';
    p.append(S('defs',{},''));
    const arrow=(f,g,st)=>p.append(S('line',{x1:sx(f[0]),y1:sy(f[1]),x2:sx(g[0]),y2:sy(g[1]),style:st}));
    arrow(P[a],P[b],'stroke:var(--a);stroke-width:3');arrow(P[c],t,'stroke:var(--a);stroke-width:3;stroke-dasharray:5 4');
    Object.keys(P).forEach(n=>{const on=[a,b,c].includes(n),hit=n===best;
      p.append(S('circle',{cx:sx(P[n][0]),cy:sy(P[n][1]),r:hit?7:5,style:`fill:${hit?'var(--a)':(on?'var(--b)':'var(--mut)')};stroke:var(--ink);stroke-width:1.5`}),S('text',{x:sx(P[n][0])+8,y:sy(P[n][1])+4,style:'font:11px Plex Sans,sans-serif;fill:var(--ink)'},n))});
    p.append(S('circle',{cx:sx(t[0]),cy:sy(t[1]),r:4,style:'fill:none;stroke:var(--a);stroke-width:2'}));
    pic.replaceChildren(p);
    m.textContent=L(`${a} is to ${b} as ${c} is to ${best}. The arrow from ${a} to ${b} is moved to ${c}, and the nearest word to where it ends is "${best}".`,`${a} ka ${b} se wahi rishta hai jo ${c} ka ${best} se. ${a} se ${b} ka teer ${c} par rakha gaya, aur jahan wo khatam hua uske sabse paas ka shabd "${best}" hai.`)}
  body('d-ana').append(row(choice(L('Analogy','Analogy'),[['man : king :: woman : ?','a'],['boy : man :: girl : ?','b'],['india : delhi :: japan : ?','c']],k,v=>{k=v;draw()})),pic,m);onLang(draw);draw();
})();
