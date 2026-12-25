(()=>{
  let x=2,y=1,runs=new Set();const tree=G.parse('A-B, A-C, C-D, C-E'),pic=el('div'),m=say(),pc=el('p',{style:'font:16px/1.5 "Plex Mono",monospace'}),holder=el('div'),flip=btn('',()=>{const k=way();if(k===0){x=3*y>20?3:3*y;y=x/3}else{x=15;y=5}draw(true)}),again=btn('',()=>{x=2;y=1;runs=new Set();draw(true)},'btn quiet');
  const way=()=>x!==3*y?0:x<=y+8?1:2;
  const nm={A:'x = 3y ?',B:L('end','end'),C:'x > y+8 ?',D:'end',E:'error'};
  function sliders(){holder.replaceChildren(slider('x',0,20,1,x,String,v=>{x=v;draw()}),slider('y',0,10,1,y,String,v=>{y=v;draw()}))}
  function draw(s){if(s)sliders();const k=way();runs.add(k);const on=[['A','B','A-B'],['A','C','D','A-C','C-D'],['A','C','E','A-C','C-E']][k],p=svg(420,190,L('Execution tree with the path of this input','Execution tree, is input ka path')),at={A:[210,28],B:[90,92],C:[290,92],D:[200,160],E:[360,160]};p.style.cssText='display:block;width:100%;max-width:440px;margin:12px auto 0';
    for(const[a,b]of tree.E){const lit=on.includes(a+'-'+b),[x1,y1]=at[a],[x2,y2]=at[b];p.append(S('path',{d:`M${x1} ${y1+17}L${x2} ${y2-19}`,style:`fill:none;stroke:var(${lit?'--b':'--mut'});stroke-width:${lit?3.4:1.6}`,'marker-end':`url(#${lit?'ahb':'ah'})`}),S('text',{x:(x1+x2)/2+(b==='B'||b==='D'?-24:24),y:(y1+y2)/2+4,'text-anchor':'middle',style:'font:13px "Plex Sans",sans-serif;fill:var(--mut)'},b==='B'||b==='D'?'false':'true'))}
    for(const n in at){const[a,b]=at[n],lit=on.includes(n),bad=n==='E';p.append(S('rect',{x:a-46,y:b-17,width:92,height:34,rx:8,style:`fill:var(${lit?'--at':'--bg'});stroke:var(${bad?'--r':lit?'--b':'--rule'});stroke-width:2`}),S('text',{x:a,y:b+5,'text-anchor':'middle',style:`font:600 14px "Plex Sans",sans-serif;fill:var(${bad?'--r':'--ink'})`},nm[n]))}
    pic.replaceChildren(p);pc.textContent='PC: '+['X ≠ 3Y','X = 3Y ∧ X ≤ Y + 8','X = 3Y ∧ X > Y + 8'][k];
    flip.textContent=L('Negate the last condition and solve','Aakhri condition ko not karo aur hal karo');flip.disabled=k===2;again.textContent=L('Start again','Phir se');
    const seen=L(`Paths seen: ${runs.size} of 3. `,`Dekhe hue paths: 3 mein se ${runs.size}. `);
    m.textContent=seen+(k===2?L('The error is reached. Of the 231 inputs on these sliders only two do that: x = 15, y = 5 and x = 18, y = 6.','Error mil gaya. In sliders ke 231 inputs mein se sirf do yahan tak aate hain: x = 15, y = 5 aur x = 18, y = 6.'):k===1?L('The first condition holds. Next, turn X ≤ Y + 8.','Pehli condition sahi hui. Ab X ≤ Y + 8 ko palto.'):L('The first condition is false. Next, turn X ≠ 3Y.','Pehli condition false hai. Ab X ≠ 3Y ko palto.'))}
  body('d-concolic').append(holder,pic,pc,m,row(flip,again));onLang(()=>draw(true));
})();
