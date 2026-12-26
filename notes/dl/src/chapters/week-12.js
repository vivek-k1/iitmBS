(()=>{
  let d=16;const a=.5,b=.6,pic=el('div'),m=say();
  function draw(){
    const raw=a*b*d,scaled=raw/Math.sqrt(d);
    const P=plot(300,200,L('Score vs dimension d','Score aur dimension d'),2,64,0,20);
    P.p.append(P.path(x=>Math.min(20,a*b*x),90,'stroke:var(--a);stroke-width:3;fill:none'));
    P.p.append(P.path(x=>Math.min(20,a*b*Math.sqrt(x)),90,'stroke:var(--b);stroke-width:3;stroke-dasharray:5 4;fill:none'));
    pic.replaceChildren(P.p);
    m.textContent=L(`With d = ${d}: raw dot product (solid) = ${a}×${b}×${d} = ${raw.toFixed(1)}. Scaled by √d (dashed) = ${raw.toFixed(1)} / ${Math.sqrt(d).toFixed(2)} = ${scaled.toFixed(2)}. The raw score grows straight-line with d; the scaled one grows only as √d, so softmax stays well behaved at any dimension.`,
      `d = ${d} ke saath: raw dot product (solid) = ${a}×${b}×${d} = ${raw.toFixed(1)}. √d se scaled (dashed) = ${raw.toFixed(1)} / ${Math.sqrt(d).toFixed(2)} = ${scaled.toFixed(2)}. Raw score d ke saath seedhi lakeer mein badhta hai; scaled sirf √d jitna badhta hai, isliye softmax kisi bhi dimension par theek rehta hai.`)}
  body('d-scale').append(slider('dimension d',2,64,2,d,String,v=>{d=v;draw()}),pic,m);onLang(draw);draw();
})();
(()=>{
  const HEADS={1:[.10,.15,.60,.15],2:[.30,.20,.25,.25],3:[.05,.60,.10,.25]};
  const NOTE={1:['mostly to its near neighbour (local pattern)','mostly uske najdeeki padosi ko (local pattern)'],
    2:['fairly evenly across the sentence (broad context)','vaakya mein lagbhag barabar (broad context)'],
    3:['back to a distant earlier position (long-range link)','ek door, pehle wali position ko (lambi doori ka link)']};
  let h=1;const pic=el('div'),m=say();
  function draw(){
    const alpha=HEADS[h],top=alpha.indexOf(Math.max(...alpha));
    const box=el('div',{style:'display:flex;align-items:flex-end;gap:10px;height:120px;margin:12px 0 4px'});
    alpha.forEach((p,j)=>{
      const ht=Math.max(4,Math.round(p*110));
      const col=el('div',{style:'display:flex;flex-direction:column;align-items:center;gap:4px'});
      col.append(el('span',{style:'font-size:11px;color:var(--mut)'},`${(p*100).toFixed(0)}%`));
      col.append(el('div',{style:`width:30px;height:${ht}px;border-radius:6px 6px 2px 2px;background:${j===top?'var(--a)':'var(--b)'}`}));
      col.append(el('span',{style:'font-size:11px;color:var(--ink)'},j+1===3?'pos 3*':`pos ${j+1}`));
      box.append(col)});
    pic.replaceChildren(box);
    m.textContent=L(`From position 3 (marked *), head ${h} looks ${NOTE[h][0]}.`,`Position 3 (marked *) se, head ${h} ${NOTE[h][1]} dekhta hai.`)}
  body('d-multihead').append(row(choice(L('Head','Head'),[['Head 1',1],['Head 2',2],['Head 3',3]],h,v=>{h=v;draw()})),pic,m);onLang(draw);draw();
})();
