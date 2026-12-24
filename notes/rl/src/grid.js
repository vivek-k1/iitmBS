/* the shared grid: start bottom left, goal bottom right, a cliff between them */
const GRID=(()=>{
  const R=4,C=6,N=R*C,start=18,goal=23,cliff=[19,20,21,22],D=[[-1,0],[0,1],[1,0],[0,-1]],names=['up','right','down','left'],end=s=>s===goal||cliff.includes(s);
  const go=(s,a)=>{const r=Math.floor(s/C)+D[a][0],c=s%C+D[a][1],n=r<0||r>=R||c<0||c>=C?s:r*C+c;return[n,n===goal?10:cliff.includes(n)?-20:-1,end(n)]};
  // a slip sends the move to one side: half left, half right of the chosen direction
  const outcomes=(s,a,slip)=>slip?[[1-slip,...go(s,a)],[slip/2,...go(s,(a+1)%4)],[slip/2,...go(s,(a+3)%4)]]:[[1,...go(s,a)]];
  const step=(s,a,slip)=>{const u=Math.random();return go(s,u<1-slip?a:u<1-slip/2?(a+1)%4:(a+3)%4)};
  const policies={edge:s=>{const r=Math.floor(s/C);return s%C===5?2:r===3?0:r===2?1:2},top:s=>s%C===5?2:s<C?1:0};
  const probs=(p,s)=>p==='random'?[.25,.25,.25,.25]:[0,1,2,3].map(a=>+(a===policies[p](s)));
  const exact=(p,g,slip)=>{const V=Array(N).fill(0);for(let k=0;k<3000;k++){let d=0;for(let s=0;s<N;s++){if(end(s))continue;let v=0;probs(p,s).forEach((q,a)=>{if(q)outcomes(s,a,slip).forEach(([w,n,r])=>v+=q*w*(r+g*V[n]))});d=Math.max(d,Math.abs(v-V[s]));V[s]=v}if(d<1e-10)break}return V};
  const best=(g,slip)=>{const V=Array(N).fill(0);for(let k=0;k<5000;k++){let d=0;for(let s=0;s<N;s++){if(end(s))continue;const v=Math.max(...[0,1,2,3].map(a=>outcomes(s,a,slip).reduce((t,[w,n,r])=>t+w*(r+g*V[n]),0)));d=Math.max(d,Math.abs(v-V[s]));V[s]=v}if(d<1e-11)break}return V};
  const act=(p,s)=>p==='random'?Math.floor(Math.random()*4):policies[p](s);
  const Z=76,xy=s=>[4+(s%C)*Z,4+Math.floor(s/C)*Z];
  function draw(pic,o={}){pic.replaceChildren();for(let s=0;s<N;s++){const[x,y]=xy(s),k=s===goal?'gg':cliff.includes(s)?'gc':'g0';pic.append(S('rect',{x,y,width:Z,height:Z,class:k,'data-s':s}));
      if(s===goal)pic.append(S('text',{x:x+Z/2,y:y+Z-7,class:'lab strong','text-anchor':'middle'},'goal'));if(s===start)pic.append(S('text',{x:x+6,y:y+Z-7,class:'tick'},'start'));
      if(o.text&&o.text[s]!==undefined)pic.append(S('text',{x:x+4,y:y+16,class:'tick'},o.text[s]))}
    {const[x,y]=xy(20);pic.append(S('text',{x:x+Z/2,y:y+Z/2+5,class:'lab strong','text-anchor':'middle'},'cliff'))}
    if(o.path&&o.path.length>1)pic.append(S('path',{d:'M'+o.path.map(s=>{const[x,y]=xy(s);return(x+Z/2)+' '+(y+Z/2)}).join('L'),class:'gp'}));
    if(o.arrows)for(const s in o.arrows){const[x,y]=xy(+s),cx=x+Z/2,cy=y+Z/2;o.arrows[s].forEach(a=>{const[dy,dx]=D[a];pic.append(S('path',{d:`M${cx+dx*4} ${cy+dy*4}L${cx+dx*20} ${cy+dy*20}`,class:'ln-b np','marker-end':'url(#ahb)'}))})}
    if(o.sel!==undefined){const[x,y]=xy(o.sel);pic.append(S('rect',{x:x+1,y:y+1,width:Z-2,height:Z-2,class:'gs'}))}
    if(o.at!==undefined){const[x,y]=xy(o.at);pic.append(S('circle',{cx:x+Z/2,cy:y+Z/2+2,r:13,class:'f-b'}))}}
  return{R,C,N,start,goal,cliff,end,step,outcomes,exact,best,act,names,draw,pic:label=>svg(C*Z+8,R*Z+8,label)}})();

