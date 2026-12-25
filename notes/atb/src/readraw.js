// a permutation drawn as a row of arrows, with the breakpoints marked
const rdRow=(P,opt={})=>{const n=P.length,W=Math.max(360,34*(n+2)+40),H=opt.H||78,pic=svg(W,H,'The permutation as a row of arrows'),
 w=Math.min(34,(W-60)/(n+2)),x0=24,E=[0,...P,n+1],y=opt.y||26,h=22;
 E.forEach((v,i)=>{const x=x0+i*w,end=i===0||i===E.length-1,sel=opt.mark&&i-1>=opt.mark[0]&&i-1<=opt.mark[1],
  c=end?'--mut':sel?'--o':'--b',d=v>0?`M${x} ${y}h${w-11}l9 ${h/2}l-9 ${h/2}h${-(w-11)}z`:`M${x+w-2} ${y}h${-(w-11)}l-9 ${h/2}l9 ${h/2}h${w-11}z`;
  pic.append(S('path',{d,style:`fill:var(${c});opacity:${end?.25:sel?1:.8}`}),
   S('text',{x:x+w/2-1,y:y+h/2+5,'text-anchor':'middle',style:`font:700 13px "Plex Sans",sans-serif;fill:${end?'var(--mut)':'#fff'}`},end?String(v):String(Math.abs(v))));
  if(i<E.length-1){const br=E[i+1]-E[i]!==1;if(br)pic.append(S('path',{d:`M${x+w-1} ${y-7}v${h+14}`,style:'stroke:var(--o);stroke-width:2.5'}))}});
 if(opt.labels!==false)P.forEach((v,i)=>pic.append(S('text',{x:x0+(i+1)*w+w/2-1,y:y+h+16,'text-anchor':'middle',class:'tick',style:'font-size:11px'},(v>0?'+':'')+v)));
 pic.style.maxWidth=W+'px';return el('div',{class:'scroll'},pic)};
