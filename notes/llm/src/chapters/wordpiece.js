const wpL={w:-4.1,i:-2.9,t:-2.6,h:-3.2,o:-2.8,u:-3.7,wi:-5.6,it:-4.9,th:-4.4,ho:-5.5,ou:-5.2,ut:-5.4,with:-7.1,out:-6.6,thou:-9.2};
const wpVit=w=>{const B=[0],P=[''],T=[];for(let j=1;j<=w.length;j++){let b=-1e9,p='';const c=[];for(let i=0;i<j;i++){const s=w.slice(i,j);if(s in wpL&&B[i]>-1e8){const v=B[i]+wpL[s];c.push([w.slice(0,i),s,v]);if(v>b){b=v;p=s}}}B.push(b);P.push(p);T.push(c)}const o=[];let j=w.length;while(j>0){o.unshift(P[j]);j-=P[j].length}return{B,P,T,o}};
const wpCut=(w,V)=>{const o=[];let i=0;while(i<w.length){let j=w.length;while(j>i&&!V.includes((i?'##':'')+w.slice(i,j)))j--;if(j===i)return[...o,null];o.push((i?'##':'')+w.slice(i,j));i=j}return o};
if(typeof document!=='undefined'){
const tab=(h,r)=>el('table',{style:'min-width:0;width:100%'},el('thead',{},el('tr',{},...h.map(x=>el('th',{text:x})))),el('tbody',{},...r.map(w=>el('tr',{},...w.map(x=>el('td',{text:x}))))));
(()=>{
  const D={'sing, king, sending …':[['sing',3],['king',5],['sending',4],['ending',6],['bending',2]],'sun, sunny, fun …':[['sun',3],['sunny',4],['fun',5],['funny',2],['fan',2]]};let k=Object.keys(D)[0],by='n';const m=say(),box=el('div',{}),t=el('p',{class:'lab'});
  function draw(){const S=bpInit(D[k]),R=bpScores(S),u=bpUni(S),L=[...R].sort((a,b)=>b[by]-a[by]).slice(0,5),A=[...R].sort((a,b)=>b.n-a.n)[0],B=[...R].sort((a,b)=>b.s-a.s)[0];t.textContent=D[k].map(([w,n])=>`${w} ${n}×`).join(', ');box.replaceChildren(tab(['Pair','Together','First','Second','Score'],L.map(x=>{const [a,b]=x.k.split(' ');return[x.k,String(x.n),String(u.get(a)),String(u.get(b)),x.s.toFixed(4)]})));
    m.textContent=`BPE merges "${A.k}", because it occurs ${A.n} times. WordPiece merges "${B.k}" with the score ${B.s.toFixed(4)}, although it occurs only ${B.n} times.`}
  body('d-score').append(row(choice('Text',Object.keys(D).map(x=>[x,x]),k,v=>{k=v;draw()})),t,box,m,row(choice('Order',[['by frequency','n'],['by score','s']],by,v=>{by=v;draw()})));draw();
})();
(()=>{
  const V=['play','player','un','able','work','##er','##s','##ing','##able','##work','##do','##i','##p','##ly'],W=['players','playing','unable','workable','plays','unplugs'];let w=W[0];const m=say(),box=el('div',{style:'display:flex;flex-wrap:wrap;gap:6px;margin:14px 0'});
  const WHY={players:'"player" is longer than "play", so it comes first.',playing:'"play" is the longest beginning, and ##ing fits the rest.',unable:'The beginning is "un", and the rest fits as ##able.',workable:'"work" and ##able fit exactly.',plays:'After "play" only ##s is left.',unplugs:'After "un" and ##p, no piece fits the "l". So the whole word becomes [UNK], and the pieces found so far are lost.'};
  function draw(){const o=wpCut(w,V);box.replaceChildren(...o.map(x=>el('span',{text:x===null?'?':x,style:`padding:8px 12px;border:1.5px solid var(${x===null?'--r':'--b'});border-radius:6px;font:400 16px/1.3 "Plex Mono",monospace`})));m.textContent=WHY[w]}
  body('d-longest').append(el('p',{class:'lab',text:'Vocabulary: '+V.join(', ')}),row(choice('Word',W.map(x=>[x,x]),w,v=>{w=v;draw()})),box,m);draw();
})();
(()=>{
  const w='without',R=wpVit(w);let j=0;const m=say(),A=el('div',{}),C=el('div',{});
  function draw(){A.replaceChildren(!j?'':tab(['Up to','Best sum','Last piece'],R.T.slice(0,j).map((_,i)=>[w.slice(0,i+1),neg(R.B[i+1],2),R.P[i+1]])));const c=j?R.T[j-1]:null;C.replaceChildren(c?el('p',{class:'lab',text:`Ways to "${w.slice(0,j)}": `+c.map(([a,b,v])=>`${a?a+' + ':''}${b}: ${neg(v,2)}`).join(';  ')}):el('p',{class:'lab',text:'Pieces: '+Object.entries(wpL).map(([k,v])=>`${k} ${neg(v,2)}`).join(',  ')}));
    nx.disabled=j===w.length;m.textContent=!j?'Nothing computed yet. The larger the number, the more probable, so closer to 0 is better.':j<w.length?`The best way to "${w.slice(0,j)}" ends with "${R.P[j]}". All other ways can be forgotten.`:`Read backwards: ${[...R.o].reverse().join(', then ')}. The best cut is ${R.o.join(', ')} with ${neg(R.B[w.length],2)}.`}
  const nx=btn('Next letter',()=>{j++;draw()});body('d-viterbi').append(A,C,m,row(nx,btn('Start again',()=>{j=0;draw()},'btn quiet')));draw();
})();
}
if(typeof module!=='undefined')module.exports={wpVit,wpCut};
