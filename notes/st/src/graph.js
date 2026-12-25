/* Graphs for the testing chapters: the sums (also used by the questions at build time) and one drawing for all demos. */
const G=(()=>{
  // "1-2, 2-3" -> {N:[nodes],E:[[a,b]],next:{a:[b]}}
  const parse=t=>{const E=[],N=[],add=n=>{if(!N.includes(n))N.push(n)};for(const[,a,b]of t.matchAll(/(\w+)\s*(?:->|→|-|>)\s*(\w+)/g)){add(a);add(b);if(!E.some(e=>e[0]===a&&e[1]===b))E.push([a,b])}
    const next=Object.fromEntries(N.map(n=>[n,E.filter(e=>e[0]===n).map(e=>e[1])]));return{N,E,next}};
  const starts=g=>{const s=g.N.filter(n=>!g.E.some(e=>e[1]===n));return s.length?s:g.N.slice(0,1)},ends=g=>g.N.filter(n=>!g.next[n].length);
  const loop=p=>p.length>1&&p[0]===p[p.length-1];
  /* simple: no node twice, only the first may come back as the last */
  const simple=g=>{const out=[],grow=p=>{out.push(p);if(loop(p))return;for(const x of g.next[p[p.length-1]])if(x===p[0]||!p.includes(x))grow([...p,x])};g.N.forEach(n=>grow([n]));return out};
  /* prime: a simple path that cannot be made longer at either end and stay simple */
  const prime=g=>simple(g).filter(p=>loop(p)||!g.next[p[p.length-1]].some(x=>x===p[0]||!p.includes(x))&&!g.E.some(([a,b])=>b===p[0]&&(a===p[p.length-1]||!p.includes(a))));
  const pairs=g=>g.E.flatMap(([a,b])=>g.next[b].map(c=>[a,b,c]));
  const inside=(p,t)=>{for(let i=0;i+p.length<=t.length;i++)if(p.every((x,k)=>x===t[i+k]))return true;return false};
  const vg=g=>g.E.length-g.N.length+2;
  /* from the start or one branch of a decision to the next decision or the end */
  const dd=g=>{const dec=n=>g.next[n].length>1;return[...starts(g).filter(n=>!dec(n)),...g.N.filter(dec)].flatMap(n=>g.next[n].map(x=>{const p=[n,x];while(p.length<=g.N.length+1){const z=p[p.length-1];if(dec(z)||!g.next[z].length)break;p.push(g.next[z][0])}return p}))};
  /* def-clear simple paths from a definition to a use; a use is a node "4" or an edge "2-3" */
  const du=(g,defs,uses)=>{const out=[];for(const d of defs)for(const u of uses){const[a,b]=u.split('-'),P=[];
      const grow=p=>{const z=p[p.length-1];if(p.length>1&&(b?z===b&&p[p.length-2]===a:z===a))P.push(p);if(loop(p)||p.length>1&&defs.includes(z))return;for(const x of g.next[z])if(x===p[0]||!p.includes(x))grow([...p,x])};grow([d]);if(P.length)out.push({d,u,P})}return out};
  return{parse,starts,ends,simple,prime,pairs,inside,vg,dd,du}})();
if(typeof module!=='undefined')module.exports=G;
/* the drawing: layers from top to bottom; on: names of nodes and edges to light up; tap(n) when a node is pressed */
function drawGraph(g,{on=[],now,tap,label}={}){
  const reach=(a,b)=>{const s=new Set([a]),w=[a];while(w.length)for(const x of g.next[w.pop()])if(!s.has(x)){s.add(x);w.push(x)}return s.has(b)};
  const lv={},q=G.starts(g).map(n=>[n,0]);q.forEach(([n])=>lv[n]=0);while(q.length){const[n,d]=q.shift();for(const x of g.next[n])if(!(x in lv)){lv[x]=d+1;q.push([x,d+1])}}
  g.N.forEach(n=>{if(!(n in lv))lv[n]=0});
  // joins and exits sit below all the nodes that lead to them
  for(let k=0;k<g.N.length;k++)for(const[a,b]of g.E)if(lv[b]>0&&lv[b]<=lv[a]&&!reach(b,a))lv[b]=lv[a]+1;
  const rows=[];g.N.forEach(n=>(rows[lv[n]]=rows[lv[n]]||[]).push(n));const R=rows.filter(Boolean),W=420,H=R.length*66+14,at={};R.forEach((r,i)=>r.forEach((n,k)=>at[n]=[W/2+(k-(r.length-1)/2)*Math.min(120,360/r.length),36+i*66,i]));
  const s=svg(W,H,label||'Graph');s.style.cssText='display:block;width:100%;max-width:420px;margin:12px auto 0';let side=1;
  for(const[a,b]of g.E){const[x1,y1,r1]=at[a],[x2,y2,r2]=at[b],lit=on.includes(a+'-'+b),st=`fill:none;stroke:var(${lit?'--b':'--mut'});stroke-width:${lit?3.4:1.6}`,mk=`url(#${lit?'ahb':'ah'})`;
    if(a===b){s.append(S('path',{d:`M${x1+16} ${y1-10}C${x1+52} ${y1-30} ${x1+52} ${y1+30} ${x1+18} ${y1+9}`,style:st,'marker-end':mk}));continue}
    const far=r2-r1!==1,cx=far?(x1+x2)/2+(side=-side)*(54+Math.abs(r2-r1)*17):(x1+x2)/2,cy=(y1+y2)/2,go=(x,y,tx,ty)=>{const l=Math.hypot(tx-x,ty-y)||1;return[x+(tx-x)/l*19,y+(ty-y)/l*19]},p=go(x1,y1,cx,cy),z=go(x2,y2,cx,cy);
    s.append(S('path',{d:`M${p}Q${cx} ${cy} ${z}`,style:st,'marker-end':mk}))}
  for(const n of g.N){const[x,y]=at[n],lit=on.includes(n),c=S('g',tap?{role:'button',tabindex:0,'aria-label':'Node '+n,style:'cursor:pointer'}:{});c.append(S('circle',{cx:x,cy:y,r:17,style:`fill:var(${n===now?'--b':lit?'--at':'--bg'});stroke:var(${lit||n===now?'--b':'--ink'});stroke-width:${G.ends(g).includes(n)?4:2}`}),S('text',{x,y:y+5.5,'text-anchor':'middle',style:`font:600 15px "Plex Sans",sans-serif;fill:var(${n===now?'--bg':'--ink'})`},n));
    if(tap){c.addEventListener('click',()=>tap(n));c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap(n)}})}s.append(c)}
  return s}
const pth=p=>'['+p.join(', ')+']';
/* one statement after another, sorted into a few boxes, with the reason: [English, Hinglish, box, why, kyun] */
function sorter(id,boxes,items){let i=0,right=0;const box=body(id);
  const draw=()=>{const it=items[i],m=say();
    if(!it){box.replaceChildren(el('p',{text:L(`You sorted ${right} of ${items.length} at the first try.`,`${items.length} mein se ${right} pehli baar mein sahi.`)}),row(btn(L('Once more','Phir se'),()=>{i=right=0;draw()})));return}
    let first=true;const nx=btn(L('Next','Aage'),()=>{i++;draw()});nx.hidden=true;
    const r=el('div',{class:'ctl',role:'group','aria-label':L('Answers','Jawab')},...boxes.map(([en,hi],k)=>btn(L(en,hi||en),()=>{const ok=k===it[2];if(first&&ok)right++;first=false;m.textContent=ok?L('Right. '+it[3],'Sahi. '+it[4]):L('Not this one. Think again.','Ye nahi. Ek baar phir socho.');if(ok){$$('button',r).forEach(b=>b.disabled=true);nx.hidden=false;nx.focus()}},'btn quiet')));
    box.replaceChildren(el('p',{class:'lab',text:`${i+1} / ${items.length}`}),el('p',{text:L(it[0],it[1])}),r,m,row(nx))};
  onLang(draw)}
