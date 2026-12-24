const asSig=x=>1/(1+Math.exp(-x));
/* best answers under "reward minus beta times KL": reference times e^(reward/beta) */
const asPolicy=(ref,r,b)=>{const m=Math.max(...r),w=ref.map((p,i)=>p*Math.exp((r[i]-m)/b)),s=w.reduce((x,y)=>x+y,0);return w.map(x=>x/s)};
const asMean=(p,v)=>p.reduce((s,x,i)=>s+x*v[i],0);
const asAdv = rewards => {
  if (rewards.every(reward => reward === rewards[0])) {
    return rewards.map(() => 0);
  }
  const mean = rewards.reduce((sum, reward) => sum + reward, 0) / rewards.length;
  const deviation = Math.sqrt(
    rewards.reduce((sum, reward) => sum + (reward - mean) ** 2, 0) / rewards.length
  );
  return rewards.map(reward => (reward - mean) / deviation);
};
/* right majority of n (odd) answers, each right with probability p, all wrong ones equal */
const asVote=(p,n)=>{let t=0;for(let k=(n+1)/2;k<=n;k++){let c=1;for(let i=1;i<=k;i++)c*=(n-k+i)/i;t+=c*p**k*(1-p)**(n-k)}return t};
const asDpo=(b,cw,cl)=>-Math.log(asSig(b*(cw-cl)));
const AS_ANS=[['correct and clear',.30,1,1],['correct but curt',.25,.5,.8],['friendly but vague',.20,.7,.3],['no answer',.23,-.8,-.3],['flattering and wrong',.02,1.7,-1]];
if(typeof document!=='undefined'){
(()=>{
  const K=[['<user>',0,2.1],['What',0,1.9],['is',0,.6],['2+3?',0,2.4],['<assistant>',0,.1],['2+3',1,.9],['is',1,.3],['5',1,.6],['<end>',1,.2]];let on=true;const m=say(),pic=svg(440,150,'Tokens of a conversation and their loss');
  function draw(){const W=[62,48,28,48,108,42,28,24,52];let x=0,y=0;pic.replaceChildren();K.forEach(([t,a,l],i)=>{if(i===4){x=0;y=74}const use=a||!on;pic.append(S('rect',{x:x+1,y:y+2,width:W[i]+8,height:32,rx:5,class:a?'f-o':'f-b',style:`fill-opacity:${use?.5:.1}`}),S('text',{x:x+5+W[i]/2,y:y+23,class:'tick','text-anchor':'middle'},t),S('text',{x:x+5+W[i]/2,y:y+54,class:'tick','text-anchor':'middle',style:use?'':'opacity:.35'},use?l.toFixed(1):'none'));x+=W[i]+14});
    const u=K.filter(k=>k[1]||!on);m.textContent=`Loss averaged over ${u.length} tokens: ${(u.reduce((s,k)=>s+k[2],0)/u.length).toFixed(2)}. `+(on?'The model reads the question, but it is trained only to answer.':'Now it is also trained to write questions as a user would.')}
  body('d-mask').append(row(choice('Learn from',[['answer only',true],['all tokens',false]],on,v=>{on=v;draw()})),pic,m);draw();
})();
(()=>{
  let d=4096,k=16;const m=say(),pic=svg(440,176,'A large matrix and two thin ones');
  function draw(){const w=Math.max(2,k/256*60),big=130,X=250;pic.replaceChildren(S('rect',{x:20,y:20,width:big,height:big,class:'f-b',style:'fill-opacity:.45'}),S('text',{x:85,y:90,class:'lab','text-anchor':'middle'},'W'),S('text',{x:200,y:92,class:'lab','text-anchor':'middle',style:'font-size:24px'},'+'),S('rect',{x:X,y:20,width:w,height:big,class:'f-o',style:'fill-opacity:.75'}),S('text',{x:X+w/2,y:168,class:'lab','text-anchor':'middle'},'B'),S('rect',{x:X+w+14,y:20,width:big-26,height:w,class:'f-g',style:'fill-opacity:.75'}),S('text',{x:X+w+66,y:20+w+20,class:'lab','text-anchor':'middle'},'A'),S('text',{x:85,y:168,class:'tick','text-anchor':'middle'},'frozen'));
    const f=d*d,l=2*d*k;m.textContent=`All of W: ${(f/1e6).toFixed(1)} million numbers. B and A together: ${(l/1e3).toFixed(0)} thousand, that is ${(100*l/f).toFixed(2)} %.`}
  body('d-lora').append(pic,m,slider('Rank r',0,8,1,4,v=>String(2**v),v=>{k=2**v;draw()}),slider('Width d',10,13,1,12,v=>String(2**v),v=>{d=2**v;draw()}));draw();
})();
(()=>{
  let t=1;const B=[1e6,2,1,.6,.4,.3,.2,.12],m=say(),pic=svg(440,212,'Share of five kinds of answers'),N=AS_ANS.map(a=>a[0]),ref=AS_ANS.map(a=>a[1]),rw=AS_ANS.map(a=>a[2]),tr=AS_ANS.map(a=>a[3]);
  function draw(){const p=asPolicy(ref,rw,B[t]);pic.replaceChildren();N.forEach((n,i)=>{const y=4+i*41;pic.append(S('text',{x:2,y:y+13,class:'tick'},`${n} (judge ${neg(rw[i],1)}, true ${neg(tr[i],1)})`),S('rect',{x:2,y:y+19,width:Math.max(1,p[i]*370),height:14,class:i===4?'f-o':'f-b',style:'fill-opacity:.65'}),S('text',{x:10+p[i]*370,y:y+31,class:'tick'},`${(100*p[i]).toFixed(0)} %`))});
    const a=asMean(p,rw),b=asMean(p,tr);m.textContent=`The judge gives ${neg(a,2)} on average, the true quality is ${neg(b,2)}. `+(t===0?'This is the starting model.':t<3?'Both have risen.':t<5?'The judge gives more and more, but the true quality is already falling.':'The model has found the weak point of the judge.')}
  body('d-judge').append(pic,m,slider('Pressure',0,7,1,t,v=>['none','1','2','3','4','5','6','7'][v],v=>{t=v;draw()}));draw();
})();
(()=>{
  let p=.6,n=5;const m=say(),pic=svg(440,176,'Chance that the majority is right');
  function draw(){const N=[1,3,5,9,17,33,65],X=i=>50+i*60,Y=v=>140-v*120;pic.replaceChildren(S('path',{d:'M34 14V140H430',class:'axis'}),S('path',{d:`M34 ${Y(.5)}H430`,class:'ln',style:'stroke-dasharray:4 5;opacity:.6'}),S('text',{x:28,y:Y(1)+5,class:'tick','text-anchor':'end'},'1'),S('text',{x:28,y:Y(.5)+5,class:'tick','text-anchor':'end'},'.5'),S('path',{d:'M'+N.map((k,i)=>`${X(i)} ${Y(asVote(p,k)).toFixed(1)}`).join('L'),class:'c-b'}));N.forEach((k,i)=>pic.append(S('circle',{cx:X(i),cy:Y(asVote(p,k)),r:k===n?7:4,class:k===n?'f-o':'f-b'}),S('text',{x:X(i),y:162,class:'tick','text-anchor':'middle'},String(k))));
    m.textContent=`One answer is right with ${(100*p).toFixed(0)} %. The majority of ${n} is right with ${(100*asVote(p,n)).toFixed(0)} %, at ${n} times the price.`}
  body('d-vote').append(pic,m,slider('One answer',.3,.9,.05,p,v=>(100*v).toFixed(0)+' %',v=>{p=v;draw()}),slider('Answers',0,6,1,2,v=>String([1,3,5,9,17,33,65][v]),v=>{n=[1,3,5,9,17,33,65][v];draw()}));draw();
})();
}
if(typeof module!=='undefined')module.exports={asSig,asPolicy,asMean,asAdv,asVote,asDpo,AS_ANS};
