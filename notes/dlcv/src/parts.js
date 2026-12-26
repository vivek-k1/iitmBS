/* Name the parts of a drawing. nameParts(id, {w, h, label, draw:[svg nodes], parts:[[x, y, name, why], …], extra:[wrong names]}) */
const ptBox=(x,y,w,h,t,c='--mut')=>[S('rect',{x:x-w/2,y:y-h/2,width:w,height:h,rx:4,fill:'var(--bg)',stroke:`var(${c})`,'stroke-width':1.8}),...(t?[S('text',{x,y:y+5,'text-anchor':'middle',style:'font:400 14px "Plex Sans","Segoe UI",sans-serif',fill:'var(--ink)'},t)]:[])],
ptDot=(x,y,t)=>[S('circle',{cx:x,cy:y,r:13,fill:'var(--bg)',stroke:'var(--ink)','stroke-width':1.6}),S('text',{x,y:y+6,'text-anchor':'middle',style:'font:400 18px "Plex Sans","Segoe UI",sans-serif',fill:'var(--ink)'},t)],
ptWay=(d,o={})=>S('path',{d,fill:'none',stroke:'var(--mut)','stroke-width':1.6,...(o.end===false?{}:{'marker-end':'url(#ah)'}),...(o.dash?{'stroke-dasharray':'5 4'}:{})}),
ptTxt=(x,y,t,a='middle')=>S('text',{x,y,'text-anchor':a,style:'font:400 14px "Plex Sans","Segoe UI",sans-serif',fill:'var(--mut)'},t),
nameParts=(id,o)=>{
  const pic=svg(o.w,o.h,o.label),m=say(),names=[...o.parts.map(p=>p[2]),...(o.extra||[])].sort(),L=el('ol',{class:'npl'}),sel=[],why=[],tag=[];
  pic.append(...o.draw.flat(9));
  o.parts.forEach(([x,y,n],i)=>{const c=S('circle',{class:'npc',cx:x,cy:y,r:11,fill:'var(--ink)'});pic.append(c,S('text',{x,y:y+5,'text-anchor':'middle',style:'font:600 13px "Plex Sans","Segoe UI",sans-serif',fill:'var(--bg)'},i+1));tag.push(c);
    const s=el('select',{'aria-label':`Part ${i+1}`,on:{change:()=>{why[i].textContent='';c.setAttribute('fill','var(--ink)');m.textContent=''}}},el('option',{value:'',text:'Choose a name'}),...names.map(z=>el('option',{value:z,text:z}))),w=el('span',{class:'npw'});sel.push(s);why.push(w);L.append(el('li',{},s,w))});
  const check=()=>{let k=0,e=0;o.parts.forEach(([,,n,y],i)=>{const v=sel[i].value;if(!v){e++;why[i].textContent='';return}const ok=v===n;k+=ok;why[i].textContent=(ok?'Right. ':'Not this one. ')+(ok?y:'');tag[i].setAttribute('fill',ok?'var(--g)':'var(--r)')});m.textContent=k===o.parts.length?'All parts are right.':`${k} of ${o.parts.length} right.${e?' Some are still open.':''} Follow the arrows: what goes in, and what comes out?`},
  show=()=>{o.parts.forEach(([,,n,y],i)=>{sel[i].value=n;why[i].textContent=y;tag[i].setAttribute('fill','var(--ink)')});m.textContent='These are the names.'},
  again=()=>{sel.forEach((s,i)=>{s.value='';why[i].textContent='';tag[i].setAttribute('fill','var(--ink)')});m.textContent=''};
  body(id).append(el('div',{class:'npf',style:`max-width:${o.w*1.15}px`},pic),L,row(btn('Check',check),btn('Show the names',show,'btn quiet'),btn('Start again',again,'btn quiet')),m)};
