/* ten villages: x, y in km, people in hundreds; a station can stand in each of them */
const stV=[[4,22,9],[11,26,4],[8,14,6],[18,19,12],[15,8,5],[25,26,7],[27,14,10],[24,5,3],[35,20,8],[34,8,6]];
const stD=stV.map(a=>stV.map(b=>Math.hypot(a[0]-b[0],a[1]-b[1])));
const stSets=k=>{const o=[];const go=(s,i)=>{if(s.length===k){o.push(s);return}for(let j=i;j<stV.length;j++)go([...s,j],j+1)};go([],0);return o};
const stPeople=stV.reduce((a,v)=>a+v[2],0);
const stCov=(S,R)=>stV.map((v,i)=>S.some(j=>stD[i][j]<=R));
const stSum=(S,R)=>stCov(S,R).reduce((a,c,i)=>a+(c?stV[i][2]:0),0);
const stNear=(S,i)=>S.length?S.reduce((b,j)=>stD[i][j]<stD[i][b]?j:b):-1;
const stWay=S=>stV.reduce((a,v,i)=>a+v[2]*stD[i][stNear(S,i)],0);
const stFew=R=>{for(let k=1;;k++){const z=stSets(k).find(S=>stCov(S,R).every(Boolean));if(z)return z}};
const stTop=(k,f)=>stSets(k).reduce((b,S)=>f(S)>f(b)?S:b);
const stGreedy=(k,R)=>{const S=[];while(S.length<k){let b=-1;for(let j=0;j<stV.length;j++)if(!S.includes(j)&&(b<0||stSum([...S,j],R)>stSum([...S,b],R)))b=j;S.push(b)}return S};
if(typeof document!=='undefined'){
const X=v=>12+v*10.8,Y=v=>300-v*10.4;
const map=(pic,S,{R,lines}={},f)=>{const C=R?stCov(S,R):stV.map(()=>1);pic.replaceChildren();if(R)S.forEach(j=>pic.append(S0('ellipse',{cx:X(stV[j][0]),cy:Y(stV[j][1]),rx:R*10.8,ry:R*10.4,class:'f-o',style:'fill-opacity:.1'})));
 if(lines)stV.forEach((v,i)=>{const j=stNear(S,i);if(j>=0&&j!==i)pic.append(S0('path',{d:`M${X(v[0])} ${Y(v[1])}L${X(stV[j][0])} ${Y(stV[j][1])}`,class:'c-b',style:'stroke-width:2;stroke-opacity:.55'}))});
 stV.forEach((v,i)=>{const on=S.includes(i),g=S0('g',f?{tabindex:0,role:'button','aria-pressed':on,'aria-label':'Village '+'ABCDEFGHIJ'[i],style:'cursor:pointer'}:{});g.append(S0('circle',{cx:X(v[0]),cy:Y(v[1]),r:22,style:'fill:transparent'}),S0('circle',{cx:X(v[0]),cy:Y(v[1]),r:6+v[2]*.75,class:'f-b',style:C[i]?'':'fill:var(--mut);fill-opacity:.45'}));if(on)g.append(S0('circle',{cx:X(v[0]),cy:Y(v[1]),r:11+v[2]*.75,style:'fill:none;stroke:var(--o);stroke-width:4'}));g.append(S0('text',{x:X(v[0])+(on?18:13)+v[2]*.75,y:Y(v[1])+5,class:'lab'},'ABCDEFGHIJ'[i]+' '+v[2]));if(f){g.addEventListener('click',()=>f(i));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f(i)}})}pic.append(g)})};
const S0=S;
(()=>{let R=12,A=[3];const m=say(),pic=svg(440,310,'Ten villages; choose places for stations');const tg=i=>{A=A.includes(i)?A.filter(j=>j!==i):[...A,i];draw()};
  function draw(){map(pic,A,{R},tg);const n=stCov(A,R).filter(Boolean).length,b=stFew(R).length;m.textContent=`${A.length} station${A.length===1?'':'s'}: ${n} of 10 villages reached. `+(n===10?(A.length===b?'All of them, and fewer stations are not possible.':`All of them, but ${b} would do.`):'Grey villages are too far away.')}
  body('d-cover').append(pic,m,slider('Reach',6,30,1,R,v=>v+' km',v=>{R=v;draw()}),row(btn('Show a best answer',()=>{A=[...stFew(R)];draw()}),btn('Remove all',()=>{A=[];draw()},'btn quiet')));draw()})();
(()=>{let k=2,g='c';const R=10,m=say(),pic=svg(440,310,'The best stations for two different goals');
  function draw(){const S=g==='c'?stTop(k,s=>stSum(s,R)*1e4-stWay(s)):stTop(k,s=>-stWay(s));map(pic,S,g==='c'?{R}:{lines:1});const far=Math.max(...stV.map((v,i)=>stD[i][stNear(S,i)]));m.textContent=`${(100*stSum(S,R)/stPeople).toFixed(0)} % of the people live within ${R} km. The average way is ${(stWay(S)/stPeople).toFixed(1)} km, the longest ${far.toFixed(0)} km.`}
  body('d-goal').append(row(choice('Goal',[['most people within 10 km','c'],['shortest average way','p']],g,v=>{g=v;draw()})),pic,m,slider('Stations',1,5,1,k,String,v=>{k=v;draw()}));draw()})();
(()=>{let f=100;const m=say(),pic=svg(440,230,'Total cost against the number of sites'),W=[1,2,3,4,5,6,7,8,9,10].map(k=>stWay(stTop(k,s=>-stWay(s))));
  function draw(){const T=W.map((w,i)=>w+f*(i+1)),b=T.indexOf(Math.min(...T)),M=Math.max(...T),x=i=>62+i*39,h=v=>v/M*175;pic.replaceChildren();T.forEach((t,i)=>pic.append(S('rect',{x:x(i)-14,y:200-h(W[i]),width:28,height:h(W[i]),class:'f-b',style:`fill-opacity:${i===b?.9:.4}`}),S('rect',{x:x(i)-14,y:200-h(t),width:28,height:h(t)-h(W[i]),class:'f-o',style:`fill-opacity:${i===b?.9:.4}`}),S('text',{x:x(i),y:220,class:'tick','text-anchor':'middle'},String(i+1))));m.textContent=`Best: ${b+1} site${b?'s':''}. Transport ${W[b].toFixed(0)} and sites ${f*(b+1)}, together ${T[b].toFixed(0)}.`}
  body('d-fixed').append(pic,m,slider('Cost of one site',0,400,10,f,String,v=>{f=v;draw()}));draw()})();
}
if(typeof module!=='undefined')module.exports={stV,stD,stSets,stCov,stSum,stWay,stFew,stTop,stGreedy,stPeople};
