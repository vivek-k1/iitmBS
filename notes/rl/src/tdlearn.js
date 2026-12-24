/* one-step control on the shared grid. kind: 's' SARSA, 'q' Q-learning, 'e' Expected SARSA */
const TDL=(()=>{const g=.9,cells=[...Array(GRID.N).keys()].filter(s=>!GRID.end(s)),A4=[0,1,2,3];
  const top=a=>{const M=Math.max(...a),t=A4.filter(i=>a[i]===M);return t[Math.floor(Math.random()*t.length)]};
  const probs=(a,e)=>{const M=Math.max(...a),k=a.filter(x=>x===M).length;return a.map(x=>e/4+(x===M?(1-e)/k:0))};
  function make(kind){const Q=Array.from({length:GRID.N},()=>[0,0,0,0]),seen=new Set();
    const pick=(s,e)=>Math.random()<e?Math.floor(Math.random()*4):top(Q[s]);
    const next=(n,b,e)=>kind==='s'?Q[n][b]:kind==='q'?Math.max(...Q[n]):probs(Q[n],e).reduce((t,p,i)=>t+p*Q[n][i],0);
    function episode(e,al,slip=0,keep){let s=GRID.start,a=pick(s,e),R=0;const P=[s];for(let i=0;i<3000;i++){const[n,r,d]=GRID.step(s,a,slip);seen.add(s);R+=r;if(keep)P.push(n);const b=d?0:pick(n,e);Q[s][a]+=al*(r+(d?0:g*next(n,b,e))-Q[s][a]);if(d)return{R,fall:r<0,P};s=n;a=kind==='q'?pick(n,e):b}return{R,fall:false,P}}
    // greedy path from the start; null if it never arrives
    function path(){const P=[GRID.start];let x=GRID.start;while(!GRID.end(x)){const n=GRID.outcomes(x,Q[x].indexOf(Math.max(...Q[x])),0)[0][1];if(P.includes(n))return[P,false];P.push(n);x=n}return[P,x===GRID.goal]}
    const view=()=>{const text={},arrows={};cells.forEach(s=>{if(!seen.has(s))return;const M=Math.max(...Q[s]);text[s]=neg(M,1);arrows[s]=A4.filter(a=>Q[s][a]===M)});return{text,arrows}};
    return{Q,seen,pick,episode,path,view}}
  const where=([P,ok])=>{if(!ok)return'Its greedy path does not reach the goal yet.';const r=Math.min(...P.slice(0,-1).map(s=>Math.floor(s/GRID.C)));return`Greedy path: ${r===2?'right along the edge':r===1?'one row away from the edge':'along the top'}, ${P.length-1} moves.`};
  return{g,cells,make,probs,where}})();
/* running averages of episode results, drawn as lines */
function rewardChart(ch,W,H,lines,n,lo=-14,hi=6){const X=i=>44+i/Math.max(n,1)*(W-170),Y=v=>H-30-(Math.min(hi,Math.max(v,lo))-lo)/(hi-lo)*(H-44);ch.replaceChildren(S('path',{d:`M44 10V${H-30}H${W-126}`,class:'axis'}));[-10,-5,0,5].filter(t=>t>=lo&&t<=hi).forEach(t=>ch.append(S('text',{x:38,y:Y(t)+4,class:'tick','text-anchor':'end'},neg(t,0))));ch.append(S('text',{x:(44+W-126)/2,y:H-8,class:'tick','text-anchor':'middle'},n?n.toLocaleString('en')+' episodes':'episodes'));
  const E=[];lines.forEach(([L,c,t])=>{if(L.length<2)return;const w=Math.max(10,Math.floor(L.length/12)),pts=[];let sum=0;const st=Math.max(1,Math.floor(L.length/160));for(let i=0;i<L.length;i++){sum+=L[i];if(i>=w)sum-=L[i-w];if(i>=Math.min(w,L.length-1)&&(i%st===0||i===L.length-1))pts.push([X(i+1),Y(sum/Math.min(w,i+1))])}if(pts.length){ch.append(S('path',{d:'M'+pts.map(p=>p.map(z=>z.toFixed(1)).join(' ')).join('L'),class:c[0]}));E.push([pts[pts.length-1][1],c[1],t])}});
  E.sort((a,b)=>a[0]-b[0]);for(let i=1;i<E.length;i++)E[i][0]=Math.max(E[i][0],E[i-1][0]+17);E.forEach(([y,c,t])=>ch.append(S('text',{x:W-120,y:y+4,class:'lab '+c},t)))}

