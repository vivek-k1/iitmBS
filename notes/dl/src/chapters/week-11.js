(()=>{
  let C=8;const pic=el('div'),m=say(),T=20;
  function draw(){
    const P=plot(300,200,L('Translation quality vs sentence length','Anuvaad ki gunavatta vaakya lambaai ke saath'),1,T,0,1.05);
    P.p.append(P.path(n=>Math.exp(-n/C),90,'stroke:var(--a);stroke-width:3;fill:none'));
    P.p.append(P.path(()=>0.93,90,'stroke:var(--b);stroke-width:3;stroke-dasharray:5 4;fill:none'));
    pic.replaceChildren(P.p);
    const q20=Math.exp(-T/C);
    m.textContent=L(`Solid (fixed context, size C = ${C}): quality for a ${T}-word sentence falls to ${(q20*100).toFixed(0)}%. Dashed (with attention): the decoder looks at every source word directly, so quality stays near 93% whatever the length.`,
      `Solid (fixed context, size C = ${C}): ${T}-shabd ke vaakya ke liye gunavatta ${(q20*100).toFixed(0)}% tak gir jaati hai. Dashed (attention ke saath): decoder seedhe har source word dekhta hai, isliye lambaai kuch bhi ho gunavatta 93% ke aas-paas rehti hai.`)}
  body('d-bottleneck').append(slider('context size C',3,20,1,C,String,v=>{C=v;draw()}),pic,m);onLang(draw);draw();
})();
(()=>{
  const H=[0.9,0.3,0.6,0.8,0.4];
  const A={1:[.70,.15,.08,.05,.02],2:[.05,.10,.65,.15,.05],3:[.03,.07,.10,.15,.65]};
  let t=1;const pic=el('div'),m=say();
  function draw(){
    const alpha=A[t],ctx=alpha.reduce((s,a,j)=>s+a*H[j],0),top=alpha.indexOf(Math.max(...alpha));
    const box=el('div',{style:'display:flex;align-items:flex-end;gap:10px;height:120px;margin:12px 0 4px'});
    alpha.forEach((a,j)=>{
      const h=Math.max(4,Math.round(a*110));
      const col=el('div',{style:'display:flex;flex-direction:column;align-items:center;gap:4px'});
      col.append(el('span',{style:'font-size:11px;color:var(--mut)'},`${(a*100).toFixed(0)}%`));
      col.append(el('div',{style:`width:30px;height:${h}px;border-radius:6px 6px 2px 2px;background:${j===top?'var(--a)':'var(--b)'}`}));
      col.append(el('span',{style:'font-size:11px;color:var(--ink)'},`j=${j+1}`));
      box.append(col)});
    pic.replaceChildren(box);
    m.textContent=L(`Decoder step t = ${t} puts most weight on source word j = ${top+1}. Context vector c_t = Σ α·h = ${ctx.toFixed(3)}.`,
      `Decoder step t = ${t} sabse zyada weight source word j = ${top+1} par deta hai. Context vector c_t = Σ α·h = ${ctx.toFixed(3)}.`)}
  body('d-attn').append(row(choice(L('Decoder step','Decoder step'),[['t = 1',1],['t = 2',2],['t = 3',3]],t,v=>{t=v;draw()})),pic,m);onLang(draw);draw();
})();
