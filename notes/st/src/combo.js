/* Test sets for blocks: b = [3,2,4] blocks for each characteristic, a test = one block number for each. */
const C=(()=>{
  const all=b=>b.reduce((T,n)=>T.flatMap(t=>Array.from({length:n},(_,i)=>[...t,i])),[[]]);
  const each=b=>Array.from({length:Math.max(...b)},(_,i)=>b.map(n=>i%n));
  const base=b=>[b.map(()=>0),...b.flatMap((n,k)=>Array.from({length:n-1},(_,i)=>b.map((_,j)=>j===k?i+1:0)))];
  const prs=t=>t.flatMap((x,i)=>t.slice(i+1).map((y,j)=>`${i}:${x}-${i+1+j}:${y}`));
  /* pair-wise: always take the test that covers most new pairs */
  const pair=b=>{const T=all(b),left=new Set(T.flatMap(prs)),out=[];while(left.size){let best,n=-1;for(const t of T){const k=prs(t).filter(p=>left.has(p)).length;if(k>n){n=k;best=t}}out.push(best);prs(best).forEach(p=>left.delete(p))}return out};
  return{ACoC:all,ECC:each,BCC:base,PWC:pair}})();
if(typeof module!=='undefined')module.exports=C;
