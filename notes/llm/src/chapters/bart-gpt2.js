const bgP=[.41,.43,.29,.48,.29,.23,.30],bgH=[0,1,1,0,0,1,0];
const bgLoss=(P,all)=>{const u=P.map((p,i)=>[p,i]).filter(([,i])=>all||bgH[i]);return u.reduce((a,[p])=>a-Math.log(p),0)/u.length};
/* damage a list of sentences; each sentence is a list of words */
function bgSpoil(k,S,rnd){const W=S.flat(),n=W.length,pickN=c=>{const s=new Set();while(s.size<c)s.add(Math.floor(rnd()*n));return s};
 if(k==='mask'){const s=pickN(4);return W.map((w,i)=>s.has(i)?'[M]':w)}
 if(k==='delete'){const s=pickN(4);return W.filter((_,i)=>!s.has(i))}
 if(k==='span'){const o=[],a=2+Math.floor(rnd()*3),l=2+Math.floor(rnd()*2),b=a+l+2+Math.floor(rnd()*3),c=b+3+Math.floor(rnd()*3);for(let i=0;i<n;i++){if(i===a){o.push('[M]');i+=l-1;continue}if(i===b)o.push('[M]');if(i===c){o.push('[M]');continue}o.push(W[i])}return o}
 if(k==='shuffle'){const q=[[1,2,0],[2,0,1],[2,1,0],[1,0,2],[0,2,1]][Math.floor(rnd()*5)];return q.map(i=>S[i]).flat()}
 const r=3+Math.floor(rnd()*(n-5));return[...W.slice(r),...W.slice(0,r)]}
if(typeof document!=='undefined'){
(()=>{
  const S=['The puppies woke up early .','They found the open garden gate .','Now nobody knows where they are .'].map(s=>s.split(' ')),K=[['Hide tokens','mask'],['Delete tokens','delete'],['Hide spans','span'],['Shuffle sentences','shuffle'],['Rotate','rotate']];
  const T={mask:'Each [M] is exactly one missing token. The place is known, only the word is not.',delete:'Four tokens are gone without a trace. First you have to notice where something is missing.',span:'One [M] can stand for several tokens, one, or none at all. The length has to be guessed too.',shuffle:'All words are there, but the order of the sentences is wrong. The full stops help.',rotate:'All words are there in their order, only the beginning is somewhere in the middle.'};
  let k='span',open=false,D;const m=say(),box=el('p',{style:'font:400 17px/1.7 "Plex Mono",monospace;margin:12px 0'}),o=el('p',{class:'lab'}),sh=btn('Show the original',()=>{open=!open;show()},'btn quiet');
  function show(){box.replaceChildren(...D.flatMap(w=>[w==='[M]'?el('b',{text:w,style:'color:var(--r)'}):w,' ']));o.textContent=open?S.flat().join(' '):'';sh.textContent=open?'Hide the original':'Show the original';m.textContent=T[k]}
  function mk(){D=bgSpoil(k,S,Math.random);open=false;show()}
  body('d-noise').append(row(choice('Damage',K,k,v=>{k=v;mk()})),box,o,m,row(btn('Damage it again',mk),sh));mk();
})();
(()=>{
  const W=['astronomy','is','a','character','building','experience','[end]'],P=[...bgP];let all=true;const m=say(),pic=svg(440,268,'Loss at each of the seven places');
  function draw(){pic.replaceChildren();W.forEach((w,i)=>{const y=14+i*35,l=-Math.log(P[i]),on=all||bgH[i];pic.append(S('text',{x:112,y:y+18,class:'lab'+(bgH[i]?' strong':''),'text-anchor':'end'},w),S('rect',{x:120,y,width:Math.max(2,l*78),height:25,class:on?'f-b':'f-m',style:`fill-opacity:${on?.55:.2}`}),S('text',{x:128+l*78,y:y+18,class:'tick'},l.toFixed(2)))});
    m.textContent=`${all?'BART: all seven places count.':'Like BERT: only the three hidden places count, shown in bold.'} The loss is ${bgLoss(P,all).toFixed(3)}.`+(P[3]!==bgP[3]?(all?' A better "character" lowers it.':' A better "character" changes nothing here.'):'')}
  body('d-whole').append(row(choice('What counts',[['every place',true],['only the hidden places',false]],all,v=>{all=v;draw()})),pic,m,slider('Probability of "character"',.05,.99,.01,P[3],v=>v.toFixed(2),v=>{P[3]=v;draw()}));draw();
})();
(()=>{
  const D={'Summary':[['GPT-2 with "TL;DR:"',21.4,1],['GPT-2 without it',15.03,1],['Three random sentences',20.98],['The first three sentences',31.55],['Best trained system',32.75]],'French to English':[['GPT-2',11.5,1],['Best system without pairs',33.5]],'Knowledge questions':[['GPT-2, all questions',4.1,1],['Smallest size, all questions',1],['GPT-2, its surest 1 %',63.1,1]]},T={'Summary':'Average ROUGE score. The mark helps a lot, but the result is hardly better than three random sentences. Simply taking the first three is much better.','French to English':'BLEU score. Weak, yet astonishing: in 40 GB of text there were only about 10 MB of French.','Knowledge questions':'Per cent correct. It knows little. But where it is very sure, it is usually right.'};let k='Summary';const m=say(),box=el('div',{});
  function draw(){const L=D[k],top=Math.max(...L.map(x=>x[1])),p=svg(440,L.length*52+6,k);L.forEach(([n,v,g],i)=>{const y=i*52;p.append(S('text',{x:4,y:y+16,class:'lab'},n),S('rect',{x:4,y:y+23,width:v/top*370,height:18,class:g?'f-b':'f-m',style:'fill-opacity:.55'}),S('text',{x:12+v/top*370,y:y+38,class:'tick'},String(v)))});box.replaceChildren(p);m.textContent=T[k]}
  body('d-asked').append(row(choice('Task',Object.keys(D).map(x=>[x,x]),k,v=>{k=v;draw()})),box,m);draw();
})();
}
if(typeof module!=='undefined')module.exports={bgSpoil,bgLoss,bgP};
