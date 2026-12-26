/* Which rule is broken? */
vQuiz('d-rule',[
 ['On one page it says "Save", on the next "Apply", and both do the same.',['Be consistent','Prevent errors','Let people go back'],0,'Two words for one thing. People look for the difference.'],
 ['You press "Order". Nothing happens. You press again.',['Leave them in control','Give informative feedback','Do not burden the memory'],1,'And now you have ordered twice.'],
 ['The page asks for the customer number that was shown on the page before.',['Do not burden the memory','Be consistent','Make it usable for all'],0,'The system knows it already.'],
 ['After the last question the form simply shows the home page again.',['Prevent errors','Bring things to a close','Be consistent'],1,'Was it sent or not? The end is missing.'],
 ['A film with sound starts by itself.',['Give informative feedback','Leave them in control','Let people go back'],1,'The system acts, and the person has to defend herself.'],
 ['"Deleted." And there is no way back.',['Let people go back','Bring things to a close','Do not burden the memory'],0,'A bin would have been enough.'],
 ['A date may be typed in any form. If it is wrong, the form is emptied.',['Be consistent','Leave them in control','Prevent errors'],2,'A calendar would have made the mistake impossible.'],
 ['The only way to open the menu is a gesture with three fingers.',['Make it usable for all','Bring things to a close','Give informative feedback'],0,'Who does not know it, or cannot do it, stays outside.']],
 'What would have helped here?','This rule matters too, but another one fits this moment better.');
/* least squares line through points [x,y] */
const DT_fit=P=>{const n=P.length,mx=P.reduce((a,p)=>a+p[0],0)/n,my=P.reduce((a,p)=>a+p[1],0)/n,sx=P.reduce((a,p)=>a+(p[0]-mx)**2,0),b=sx?P.reduce((a,p)=>a+(p[0]-mx)*(p[1]-my),0)/sx:0;return[my-b*mx,b]};
const DT_plot=(pic,P,xm,xl,done)=>{const ym=Math.max(900,...P.map(p=>p[1]))*1.05,X=v=>44+v/xm*336,Y=v=>140-v/ym*122;const k=[S('path',{class:'axis',d:'M44 12V140H388'}),S('text',{x:388,y:162,'text-anchor':'end',class:'tick'},xl),S('text',{x:52,y:22,class:'tick'},Math.round(ym/100)/10+' s'),...P.map(([x,y])=>S('circle',{cx:X(x),cy:Y(y),r:4,class:'f-b','fill-opacity':.65}))];if(done&&P.length>3){const[a,b]=DT_fit(P),x0=Math.min(...P.map(p=>p[0]));k.push(S('path',{d:`M${X(x0)} ${Y(a+b*x0)}L${X(xm)} ${Y(a+b*xm)}`,stroke:'var(--o)','stroke-width':2.5}))}pic.replaceChildren(...k)};
/* Fitts: measure your own hand */
(()=>{
  const N=16,m=say(),fld=svg(400,210,'Field with a target to tap'),pic=svg(400,170,'Your times and the difficulty of the targets'),go=btn('Start',start);let i=-1,P=[],pos=[200,105],t0=0,R=rnd(7),tar=null;
  fld.style.touchAction='manipulation';
  const show=()=>{fld.replaceChildren(S('rect',{x:1,y:1,width:398,height:208,fill:'var(--pane)',stroke:'var(--rule)'}));if(tar){const c=S('circle',{cx:tar[0],cy:tar[1],r:tar[2],class:'f-o',style:'cursor:pointer'});c.addEventListener('pointerdown',e=>{e.preventDefault();hit()});fld.append(c)}else fld.append(S('text',{x:200,y:110,'text-anchor':'middle',class:'tick'},'press Start'))};
  function next(){const r=[8,13,20,32][Math.floor(R()*4)];let x,y,k=0;do{x=r+6+R()*(388-2*r);y=r+6+R()*(198-2*r);k++}while(Math.hypot(x-pos[0],y-pos[1])<r+18&&k<60);tar=[x,y,r];t0=performance.now();show()}
  function hit(){const t=performance.now()-t0,D=Math.hypot(tar[0]-pos[0],tar[1]-pos[1]),ID=Math.log2(D/(2*tar[2])+1);pos=[tar[0],tar[1]];if(i>0&&t<4000)P.push([ID,t]);i++;if(i>N){tar=null;show();go.textContent='Again';const[a,b]=DT_fit(P);DT_plot(pic,P,5,'difficulty in bits',true);m.textContent=b>20?`Your hand: ${Math.round(a)} milliseconds plus ${Math.round(b)} for every bit of difficulty. A target that is twice as far away or half as wide costs you up to ${Math.round(b)} milliseconds more.`:'This time the points hardly show a line. With so few taps chance is strong. Try again, evenly and quickly.';return}DT_plot(pic,P,5,'difficulty in bits',false);m.textContent=`${Math.max(0,N+1-i)} to go.`;next()}
  function start(){i=0;P=[];R=rnd(Math.floor(performance.now()));DT_plot(pic,P,5,'difficulty in bits',false);go.textContent='Start again';m.textContent='Tap the first circle to begin.';next()}
  body('d-fitts').append(row(go),el('div',{style:'max-width:560px'},fld),m,el('div',{style:'max-width:520px'},pic));show();DT_plot(pic,[],5,'difficulty in bits',false);m.textContent='Large and near, small and far: which ones take longer?';
})();
/* Hick: measure your own choice */
(()=>{
  const SET=[2,4,8],EACH=6,m=say(),fld=el('div',{style:'display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0;min-height:112px'}),pic=svg(400,170,'Your reaction time and the number of fields'),go=btn('Start',start);let q=[],P=[],t0=0,on=-1,tm=0;
  const style=l=>`min-height:52px;border:1px solid var(--mut);border-radius:4px;cursor:pointer;background:${l?'var(--o)':'var(--pane)'}`;
  function lay(n,l){fld.replaceChildren(...Array.from({length:n},(_,k)=>el('button',{type:'button','aria-label':`Field ${k+1}`,style:style(k===l),on:{pointerdown:e=>{e.preventDefault();press(k)},keydown:e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();press(k)}}}})))}
  function step(){if(!q.length){fld.replaceChildren();go.textContent='Again';const G=SET.map(n=>{const v=P.filter(p=>p[2]===n).map(p=>p[1]).sort((a,b)=>a-b);return[Math.log2(n+1),v[Math.floor(v.length/2)]||0]});DT_plot(pic,P.map(p=>[p[0],p[1]]),3.6,'log2(fields + 1)',true);m.textContent=`Middle time: ${SET.map((n,i)=>`${Math.round(G[i][1])} ms with ${n} fields`).join(', ')}. `+(G[2][1]>G[0][1]+15?'More possibilities, slower reaction, although the light says exactly where to go.':'Hardly a difference for you. When the light stands exactly at the target, the hand answers almost without a decision.');return}
    const n=q[0];on=-1;lay(n,-1);m.textContent=`${n} fields. Wait for the light. ${q.length} to go.`;tm=setTimeout(()=>{on=Math.floor(Math.random()*n);lay(n,on);t0=performance.now()},700+Math.random()*900)}
  function press(k){if(on<0){m.textContent='Too early. Wait for the light.';return}if(k!==on)return;const t=performance.now()-t0,n=q.shift();if(t<2500)P.push([Math.log2(n+1),t,n]);on=-1;step()}
  function start(){clearTimeout(tm);P=[];q=SET.flatMap(n=>Array(EACH).fill(n));for(let i=q.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[q[i],q[j]]=[q[j],q[i]]}DT_plot(pic,[],3.6,'log2(fields + 1)',false);go.textContent='Start again';step()}
  body('d-hick').append(row(go),fld,m,el('div',{style:'max-width:520px'},pic));DT_plot(pic,[],3.6,'log2(fields + 1)',false);m.textContent='18 lights, with two, four or eight fields.';
})();
