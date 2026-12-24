const scK=(N,D)=>((8.8e13/N)**.8+5.4e13/D)**.095;
const scF={fixed:(N,D)=>482.01/N**.3478+2085.43/D**.3658+1.8172,published:(N,D)=>406.4/N**.34+410.7/D**.28+1.69};
/* lowest loss for a fixed amount of computing */
const scBest=(C,f)=>{let b=[1e9,0];for(let e=8;e<13;e+=.002){const N=10**e,l=f(N,C/6/N);if(l<b[0])b=[l,N]}return{N:b[1],D:C/6/b[1],L:b[0]}};
/* tokens a model of size N needs to reach the loss L (corrected formula) */
const scNeed=(N,L)=>{const r=L-1.8172-482.01/N**.3478;return r>0?(2085.43/r)**(1/.3658):Infinity};
const scLife=(L,use)=>{let b=[Infinity,0];for(let e=8;e<11.5;e+=.002){const N=10**e,t=6*N*scNeed(N,L)+2*N*use;if(t<b[0])b=[t,N]}return{N:b[1],T:b[0],D:scNeed(b[1],L)}};
if(typeof document!=='undefined'){
const big=x=>x>=1e12?`${(x/1e12).toPrecision(3)*1} trillion`:x>=1e9?`${(x/1e9).toPrecision(3)*1} billion`:`${(x/1e6).toPrecision(3)*1} million`;
const sh=x=>big(x).replace(' million',' m').replace(' billion',' bn').replace(' trillion',' tn');
(()=>{
  let n=8,d=8;const m=say(),pic=svg(440,176,'The two terms of the law and the loss');
  function draw(){const N=10**n,D=10**d,a=(8.8e13/N)**.8,b=5.4e13/D,L=scK(N,D),W=330;pic.replaceChildren();[['Model term',a,'f-b'],['Text term',b,'f-o']].forEach(([t,v,c],i)=>{const y=8+i*52,w=v/(a+b)*W;pic.append(S('text',{x:4,y:y+14,class:'lab'},t),S('rect',{x:4,y:y+21,width:Math.max(2,w),height:18,class:c,style:'fill-opacity:.55'}),S('text',{x:12+w,y:y+36,class:'tick'},(100*v/(a+b)).toFixed(0)+' %'))});
    pic.append(S('text',{x:4,y:146,class:'lab strong'},`Loss ${L.toFixed(3)}`),S('text',{x:4,y:168,class:'lab'},`10 × weights: ${scK(10*N,D).toFixed(3)}`),S('text',{x:225,y:168,class:'lab'},`10 × text: ${scK(N,10*D).toFixed(3)}`));
    m.textContent=b>4*a?'The text is the brake. A larger model hardly helps.':a>4*b?'The model is the brake. More text hardly helps.':'Both terms count. It is worth letting both grow.'}
  body('d-law').append(pic,m,slider('Weights',7,12,.25,n,v=>sh(10**v),v=>{n=v;draw()}),slider('Tokens of text',7,13,.25,d,v=>sh(10**v),v=>{d=v;draw()}));draw();
})();
(()=>{
  const C=5.88e23,H=260;let k='fixed',e=Math.log10(2.8e11);const m=say(),pic=svg(440,H,'Loss for each size of the model with the same computing time');
  function draw(){const f=scF[k],B=scBest(C,f),N=10**e,D=C/6/N,L=f(N,D),X=u=>58+(u-9.5)/2.5*368,lo=B.L-.02,hi=lo+.26,Y=v=>14+(hi-Math.min(hi,v))/(hi-lo)*(H-68),P=[];for(let u=9.5;u<=12.001;u+=.05){const v=f(10**u,C/6/10**u);if(v<=hi)P.push(`${X(u).toFixed(1)} ${Y(v).toFixed(1)}`)}
    pic.replaceChildren(S('path',{d:`M58 10V${H-54}H432`,class:'axis'}),S('path',{d:'M'+P.join('L'),class:'c-b'}));[10,11,12].forEach(u=>pic.append(S('text',{x:X(u),y:H-36,class:'tick','text-anchor':u===12?'end':'middle'},{10:'10 bn',11:'100 bn',12:'1000 bn'}[u])));[lo+.05,lo+.15,lo+.25].forEach(v=>pic.append(S('text',{x:50,y:Y(v)+4,class:'tick','text-anchor':'end'},v.toFixed(2))));
    pic.append(S('text',{x:245,y:H-12,class:'lab','text-anchor':'middle'},'weights'),S('circle',{cx:X(Math.log10(B.N)),cy:Y(B.L),r:5,class:'f-g'}),S('circle',{cx:X(e),cy:Y(L),r:7,class:'f-o'}));
    m.textContent=`${big(N)} weights and ${big(D)} tokens, so ${(D/N).toPrecision(2)*1} for each weight. Loss ${L.toFixed(3)}. The lowest point (small dot) is at ${big(B.N)} weights with ${(B.D/B.N).toFixed(0)} tokens for each.`}
  const s=slider('Weights',9.5,12,.01,e,v=>sh(10**v),v=>{e=v;draw()}),go=N=>{e=Math.log10(N);s.set(e);draw()};
  body('d-split').append(row(choice('Formula',[['corrected formula','fixed'],['published formula','published']],k,v=>{k=v;draw()})),pic,m,s,row(btn('Like Gopher',()=>go(2.8e11),'btn quiet'),btn('Like Chinchilla',()=>go(7e10),'btn quiet')));draw();
})();
(()=>{
  const N0=1.3e10,L0=scF.fixed(N0,20*N0),H=250;let u=11,has=false;const m=say(),pic=svg(440,H,'Computing for training and use for equally good models of different size');
  function draw(){const use=has?10**u:0,B=scLife(L0,use),A=scLife(L0,0),X=e=>58+(e-9.7)/1.1*368,f=e=>{const N=10**e;return[6*N*scNeed(N,L0),2*N*use]},top=Math.max(3*B.T,2*(6*A.N*A.D)),Y=v=>14+(1-Math.min(1,v/top))*(H-68),line=g=>{const P=[];for(let e=9.7;e<=10.8;e+=.01){const v=g(f(e));if(v<top)P.push(`${X(e).toFixed(1)} ${Y(v).toFixed(1)}`)}return P.length>1?'M'+P.join('L'):'M0 0'};
    pic.replaceChildren(S('path',{d:`M58 10V${H-54}H432`,class:'axis'}),S('path',{d:line(a=>a[0]),class:'ln','stroke-dasharray':'4 4'}),S('path',{d:line(a=>a[1]),class:'c-o'}),S('path',{d:line(a=>a[0]+a[1]),class:'c-b'}),S('circle',{cx:X(Math.log10(B.N)),cy:Y(B.T),r:6,class:'f-g'}),S('text',{x:14,y:110,class:'lab',transform:'rotate(-90 14 110)','text-anchor':'middle'},'computing'));[5,10,20,50].forEach(n=>{const e=Math.log10(n*1e9);if(e>=9.69)pic.append(S('text',{x:X(e),y:H-36,class:'tick','text-anchor':'middle'},n+' bn'))});pic.append(S('text',{x:245,y:H-12,class:'lab','text-anchor':'middle'},'weights'));
    const old=6*A.N*A.D+2*A.N*use;m.textContent=`Dashed: training. Orange: use. Blue: both. The cheapest model has ${big(B.N)} weights and reads ${(B.D/B.N).toPrecision(2)*1} tokens for each weight.`+(has?` It saves ${(100*(1-B.T/old)).toFixed(0)} % compared with the model that is cheapest to train.`:' Without any use, only training counts.')}
  body('d-life').append(pic,m,slider('Tokens in use',10,13.5,.25,10,v=>v<=10?'none':sh(10**v),v=>{has=v>10;u=v;draw()}));draw();
})();
}
if(typeof module!=='undefined')module.exports={scK,scF,scBest,scNeed,scLife};
