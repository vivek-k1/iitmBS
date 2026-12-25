/* Walk the city */
(()=>{
  const N=4;let seed=3;const pic=svg(360,360,'A city grid with sights on each street'),m=say(),T=el('div',{});
  function city(sd){const r=dnRnd(sd*104729),R=[],D=[];for(let i=0;i<=N;i++){R.push([]);D.push([]);for(let j=0;j<=N;j++){R[i].push(Math.floor(r()*5));D[i].push(Math.floor(r()*5))}}return{R,D}}
  function solve(c){const s=[],p=[];for(let i=0;i<=N;i++){s.push([]);p.push([]);for(let j=0;j<=N;j++){if(!i&&!j){s[i].push(0);p[i].push('');continue}const a=i?s[i-1][j]+c.D[i-1][j]:-1e9,b=j?s[i][j-1]+c.R[i][j-1]:-1e9;s[i].push(Math.max(a,b));p[i].push(a>=b?'U':'L')}}
    const path=[[N,N]];let i=N,j=N;while(i||j){if(p[i][j]==='U')i--;else j--;path.push([i,j])}return{s,path:path.reverse()}}
  function greedy(c){let i=0,j=0,t=0;const path=[[0,0]];while(i<N||j<N){const d=i<N?c.D[i][j]:-1,r=j<N?c.R[i][j]:-1;if(d>r){t+=d;i++}else{t+=r;j++}path.push([i,j])}return{t,path}}
  const lose=(()=>{let n=0;for(let k=1;k<=1000;k++){const c=city(k);if(greedy(c).t<solve(c).s[N][N])n++}return n})();
  function draw(){const c=city(seed),S0=solve(c),G0=greedy(c),X=j=>30+j*75,Y=i=>30+i*75;pic.replaceChildren();
    const onB=(a,b)=>S0.path.some((p,k)=>k&&S0.path[k-1][0]===a[0]&&S0.path[k-1][1]===a[1]&&p[0]===b[0]&&p[1]===b[1]),onG=(a,b)=>G0.path.some((p,k)=>k&&G0.path[k-1][0]===a[0]&&G0.path[k-1][1]===a[1]&&p[0]===b[0]&&p[1]===b[1]);
    const ed=(a,b,w)=>{const best=onB(a,b),gr=onG(a,b);pic.append(S('line',{x1:X(a[1]),y1:Y(a[0]),x2:X(b[1]),y2:Y(b[0]),stroke:best?'var(--o)':gr?'var(--b)':'var(--rule)','stroke-width':best&&gr?6:best||gr?4:2,'stroke-dasharray':gr&&!best?'6 4':''}));
      pic.append(S('text',{x:(X(a[1])+X(b[1]))/2+(a[0]===b[0]?0:9),y:(Y(a[0])+Y(b[0]))/2+(a[0]===b[0]?-6:4),'text-anchor':'middle','font-size':12,fill:'var(--ink)'},String(w)))};
    for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){if(j<N)ed([i,j],[i,j+1],c.R[i][j]);if(i<N)ed([i,j],[i+1,j],c.D[i][j])}
    for(let i=0;i<=N;i++)for(let j=0;j<=N;j++)pic.append(S('circle',{cx:X(j),cy:Y(i),r:11,fill:'var(--bg)',stroke:'var(--mut)'}),S('text',{x:X(j),y:Y(i)+4,'text-anchor':'middle','font-size':10,fill:'var(--ink)'},String(S0.s[i][j])));
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Best route'}),el('dd',{text:String(S0.s[N][N])}),el('dt',{text:'Greedy walk'}),el('dd',{text:String(G0.t)})));
    m.textContent=`Numbers in the circles are the best score to each junction. Orange: the best route. Blue dashes: the greedy walk where it differs. ${G0.t<S0.s[N][N]?'Here greed loses '+(S0.s[N][N]-G0.t)+' sights.':'Here greed happens to find a best route.'} Over 1,000 such cities, greed fell short in ${lose}.`}
  body('d-tour').append(el('div',{style:'max-width:380px'},pic),T,row(btn('New city',()=>{seed++;draw()},'btn quiet')),m);draw();
})();

/* Walk an alignment */
(()=>{
  const v='GAC',w='GTAC',o={m:1,x:1,g:1};let path=[[0,0]];const pic=svg(360,300,'Alignment grid'),m=say(),out=el('div',{});let show=false;
  const X=j=>40+j*72,Y=i=>40+i*72,T=alTable(v,w,o),best=alTrace(v,w,T).path;
  function aln(P){let a='',b='';for(let k=1;k<P.length;k++){const[i0,j0]=P[k-1],[i1,j1]=P[k];if(i1>i0&&j1>j0){a+=v[i0];b+=w[j0]}else if(i1>i0){a+=v[i0];b+='-'}else{a+='-';b+=w[j0]}}return[a,b]}
  function draw(){pic.replaceChildren();const n=v.length,M=w.length;
    [...w].forEach((c,j)=>pic.append(S('text',{x:(X(j)+X(j+1))/2,y:22,'text-anchor':'middle','font-size':15,'font-weight':600,fill:'var(--ink)'},c)));
    [...v].forEach((c,i)=>pic.append(S('text',{x:16,y:(Y(i)+Y(i+1))/2+5,'text-anchor':'middle','font-size':15,'font-weight':600,fill:'var(--ink)'},c)));
    const L=(a,b,st,wd,da)=>pic.append(S('line',{x1:X(a[1]),y1:Y(a[0]),x2:X(b[1]),y2:Y(b[0]),stroke:st,'stroke-width':wd,'stroke-dasharray':da||''}));
    for(let i=0;i<=n;i++)for(let j=0;j<=M;j++){if(j<M)L([i,j],[i,j+1],'var(--rule)',1.2);if(i<n)L([i,j],[i+1,j],'var(--rule)',1.2);if(i<n&&j<M)L([i,j],[i+1,j+1],v[i]===w[j]?'var(--b)':'var(--rule)',v[i]===w[j]?2:1.2)}
    if(show)best.forEach((p,k)=>{if(k)L(best[k-1],p,'var(--ink)',3,'5 4')});
    path.forEach((p,k)=>{if(k)L(path[k-1],p,'var(--o)',4.5)});
    for(let i=0;i<=n;i++)for(let j=0;j<=M;j++)pic.append(S('circle',{cx:X(j),cy:Y(i),r:5,fill:'var(--mut)'}));
    const [a,b]=aln(path),done=path[path.length-1][0]===n&&path[path.length-1][1]===M,sc=alRate(a,b,o);
    out.replaceChildren(alShow(a||' ',b||' '));
    m.textContent=(done?`Your alignment scores ${sc}. The best possible is ${T.best}${sc===T.best?': you found a best one.':'.'}`:`Score so far ${sc}. Diagonal: two letters lined up; east: a letter of ${w} against a gap; south: a letter of ${v} against a gap.`)+` This grid has ${(n+1)*(M+1)} nodes and ${n*(M+1)+M*(n+1)+n*M} edges. Scoring: match +1, mismatch −1, gap −1.`}
  const go=(di,dj)=>{const[i,j]=path[path.length-1];if(i+di<=v.length&&j+dj<=w.length){path.push([i+di,j+dj]);draw()}};
  body('d-walk').append(el('div',{style:'max-width:380px'},pic),row(btn('Diagonal ↘',()=>go(1,1)),btn('East →',()=>go(0,1)),btn('South ↓',()=>go(1,0))),
    row(btn('Undo',()=>{if(path.length>1)path.pop();draw()},'btn quiet'),btn('Show the best path',function(){show=!show;this.setAttribute('aria-pressed',show?'true':'false');draw()},'btn quiet')),out,m);draw();
})();

/* Paths against cells */
(()=>{
  let n=20;const pic=svg(460,230,'Number of alignments against number of cells, on a log scale'),m=say();
  const del=N=>{let a=Array(N+1).fill(1n);for(let i=1;i<=N;i++){const b=[1n];for(let j=1;j<=N;j++)b.push(b[j-1]+a[j]+a[j-1]);a=b}return a[N]},bin=N=>{let c=1n;for(let i=1n;i<=BigInt(N);i++)c=c*(BigInt(N)+i)/i;return c};
  const lg=b=>{const s=b.toString();return s.length-1+Math.log10(+('0.'+s.slice(0,12))*10)};
  const D=[],B=[],C=[];for(let k=1;k<=100;k++){D.push(lg(del(k)));B.push(lg(bin(k)));C.push(Math.log10((k+1)*(k+1)))}
  function draw(){pic.replaceChildren();const X=k=>40+k*4.1,Y=v=>200-v*2.3;
    for(let t=0;t<=80;t+=20)pic.append(S('line',{x1:40,y1:Y(t),x2:450,y2:Y(t),stroke:'var(--rule)'}),S('text',{x:34,y:Y(t)+4,'text-anchor':'end','font-size':10,fill:'var(--mut)'},'10'+String(t).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')));
    [[D,'var(--r)','grid paths'],[B,'var(--o)','C(2n, n)'],[C,'var(--b)','cells to fill']].forEach(([A,c,lab],q)=>{pic.append(S('path',{d:A.map((v,k)=>(k?'L':'M')+X(k+1)+' '+Y(v)).join(' '),fill:'none',stroke:c,'stroke-width':2.2}),S('text',{x:330,y:150+q*15,'font-size':11.5,style:'fill:'+c+';font-weight:600'},lab))});
    pic.append(S('line',{x1:X(n),y1:Y(0),x2:X(n),y2:Y(80),stroke:'var(--mut)','stroke-dasharray':'3 3'}));
    m.textContent=`Two sequences of ${n} letters: about ${(10**(D[n-1]%1)).toFixed(1)} × 10^${Math.floor(D[n-1])} paths through the grid, and ${(10**(B[n-1]%1)).toFixed(1)} × 10^${Math.floor(B[n-1])} by the textbook count, against ${((n+1)*(n+1)).toLocaleString('en-GB')} cells to fill.`}
  body('d-count').append(el('div',{style:'max-width:480px'},pic),slider('Length of each sequence',1,100,1,n,v=>String(v),v=>{n=v;draw()}),m);draw();
})();
