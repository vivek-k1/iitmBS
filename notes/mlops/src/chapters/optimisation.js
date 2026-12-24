/* where to spend three improvements */
(()=>{
  const S0=[['load features',240],['prepare the input',90],['model',400],['write the answer',30]];let v,n;const m=say(),W=620,pic=svg(W,84,'Time of the four steps'),C=['f-b','f-m','f-o','f-g'],bs=el('div',{class:'ctl'});
  const best=(()=>{let b=1e9;const go=(a,k)=>{if(!k){b=Math.min(b,a.reduce((x,y)=>x+y));return}a.forEach((_,i)=>go(a.map((x,j)=>j===i?x/2:x),k-1))};go(S0.map(s=>s[1]),3);return b})();
  const sum=()=>v.reduce((a,b)=>a+b,0);
  const B=S0.map(([t],i)=>{const b=btn('',()=>{const o=v[i];v[i]/=2;n++;draw();m.textContent=n<3?`That saves ${Math.round(o/2)} milliseconds. ${3-n} ${n===2?'repair is':'repairs are'} left.`:`The total is ${Math.round(sum())} milliseconds. `+(sum()<best+.5?'That is the best result. After two repairs of the model or the features, look again which part is the largest.':`With a better choice, ${Math.round(best)} is possible. Take the largest part each time, as it is now.`)},'btn quiet');bs.append(b);return b});
  function draw(){pic.replaceChildren();let x=8;const k=604/760;v.forEach((d,i)=>{pic.append(S('rect',{x,y:26,width:Math.max(2,d*k-2),height:40,rx:4,class:C[i]}));if(d*k>38)pic.append(S('text',{x:x+d*k/2,y:51,class:'lab strong','text-anchor':'middle',style:'fill:var(--bg)'},Math.round(d)));x+=d*k});pic.append(S('text',{x:8,y:16,class:'lab strong'},`total ${Math.round(sum())} ms`));B.forEach((b,i)=>{b.textContent=`${S0[i][0]}: ${Math.round(v[i])}`;b.disabled=n>=3})}
  const init=()=>{v=S0.map(s=>s[1]);n=0;draw();m.textContent='Which part first?'};
  body('d-parts').append(pic,bs,m,row(btn('Start again',init,'btn quiet')));init();
})();

/* measured: bits per weight and pruning */
(()=>{
  const Q=[[32,.9833],[8,.9833],[6,.9833],[4,.9819],[3,.9819],[2,.2434]],P=[[0,.9833],[50,.9791],[70,.968],[80,.9638],[90,.8414],[95,.3477]],N=301066,w=[.91,-.62,.34,-.08,.17,-.41,.05,-.95,.28,.71,-.2,.02];let mode='q',i=0;const m=say(),W=620,pic=svg(W,190,'Twelve weights before and after'),wrap=el('div',{});
  function draw(){const X=k=>34+k*49,Y=v=>92-v*76;pic.replaceChildren(S('path',{d:`M10 92H${W-10}`,class:'axis'}));let R,a,txt;
    if(mode==='q'){const[b,acc]=Q[i];a=acc;const s=.95/(2**(b-1)-1);R=w.map(v=>b===32?v:Math.round(v/s)*s);if(b<=4){for(let k=-(2**(b-1)-1);k<=2**(b-1)-1;k++)pic.append(S('path',{d:`M10 ${Y(k*s)}H${W-10}`,class:'ln','stroke-dasharray':'3 5',fill:'none'}))}
      txt=`${b} bits: ${b===32?'about 4 billion':2**b-1} different values, ${Math.round(N*b/8/1000)} kilobytes, accuracy ${(acc*100).toFixed(1)}%. `+(b===32?'This is the original.':b>4?'The rounding cannot be seen, and nothing is lost.':b>2?'Now the steps are coarse, but this network still works almost as well.':'Only three values are left. The network is destroyed.')}
    else{const[p,acc]=P[i];a=acc;const th=[...w].map(Math.abs).sort((x,y)=>x-y),cut=p?th[Math.round(p/100*12)-1]:-1;R=w.map(v=>Math.abs(v)<=cut?0:v);txt=`${p}% of the weights removed: accuracy ${(acc*100).toFixed(1)}%. `+(p===0?'This is the original.':p===50?'Half of the weights hardly contributed anything.':p<90?'The loss becomes visible.':'Too much. Without more training this network is not usable.')}
    w.forEach((v,k)=>pic.append(S('rect',{x:X(k)-9,y:Math.min(Y(v),92),width:18,height:Math.abs(v)*76,class:'f-m',opacity:.45}),S('circle',{cx:X(k),cy:Y(R[k]),r:6,class:mode==='p'&&R[k]===0&&v!==0?'f-o':'f-b'})));pic.append(S('text',{x:10,y:186,class:'lab'},'grey: original, points: after the change'));m.textContent=txt}
  function opts(){wrap.replaceChildren(row(choice(mode==='q'?'Bits':'Removed',(mode==='q'?Q:P).map(([x],k)=>[mode==='q'?x+(k?'':' bits'):x+'%',k]),i,v=>{i=v;draw()})))}
  body('d-bits').append(row(choice('Method',[['Fewer bits','q'],['Remove weights','p']],mode,v=>{mode=v;i=0;opts();draw()})),pic,wrap,m);opts();draw();
})();

/* grouping requests on a graphics card */
const batchSim=(rate,B,wait,n=4000)=>{const A=[];let t=0;for(let i=0;i<n;i++){t+=-Math.log(1-Math.random())/rate*1000;A.push(t)}let free=0,i=0,c=0,busy=0;const L=[];while(i<n){const full=i+B-1<n?A[i+B-1]:Infinity,st=Math.max(free,A[i],Math.min(A[i]+wait,full));let j=i;while(j<n&&j<i+B&&A[j]<=st)j++;const d=12+(j-i);busy+=d;for(let k=i;k<j;k++)L.push(st+d-A[k]);free=st+d;i=j;c++}L.sort((a,b)=>a-b);return{p50:L[n>>1],p99:L[Math.floor(.99*n)],size:n/c,cap:B/(12+B)*1000}};
if(typeof document!=='undefined')(()=>{
  let rate=300,B=1,w=0;const m=say(),W=620,pic=svg(W,136,'Capacity and waiting time');
  function draw(){const r=batchSim(rate,B,w),bad=rate>r.cap*.99,X=v=>Math.min(430,v);pic.replaceChildren();[['arriving',rate,'f-m',rate+' a second'],['possible',r.cap,bad?'f-o':'f-b',Math.round(r.cap)+' a second']].forEach(([t,v,c,l],i)=>pic.append(S('text',{x:4,y:25+i*32,class:'lab'},t),S('rect',{x:100,y:8+i*32,width:X(v/800*430),height:24,rx:4,class:c}),S('text',{x:108+X(v/800*430),y:25+i*32,class:'lab strong'},l)));
    if(!bad)[['median',r.p50],['99 of 100',r.p99]].forEach(([t,v],i)=>pic.append(S('text',{x:4,y:89+i*32,class:'lab'},t),S('rect',{x:100,y:72+i*32,width:Math.max(3,X(v/150*430)),height:24,rx:4,class:'f-g'}),S('text',{x:108+Math.max(3,X(v/150*430)),y:89+i*32,class:'lab strong'},Math.round(v)+' ms')));
    m.textContent=bad?'More requests arrive than the card can manage. The queue grows without end. Allow larger groups.':`On average ${r.size.toFixed(1)} requests travel together. Half of them get their answer within ${Math.round(r.p50)} milliseconds, 99 of 100 within ${Math.round(r.p99)}. `+(w>=20&&r.p50>45?'Much of this is waiting for the group. Try a shorter wait.':r.p99<60?'Quick and with enough reserve.':'')}
  body('d-batch').append(pic,m,slider('Requests a second',20,700,20,rate,v=>String(v),v=>{rate=v;draw()}),el('p',{class:'lab',text:'Largest group'}),row(choice('Largest group',[['1',1],['4',4],['8',8],['16',16],['32',32]],B,v=>{B=v;draw()})),slider('Longest wait in ms',0,50,5,w,v=>String(v),v=>{w=v;draw()}));draw();
})();

/* fields of a log line */
if(typeof document!=='undefined')(()=>{
  const F=[['event',1,'Without the kind of event you cannot search.'],['trace number',1,'It connects this line with all others of the same request.'],['name and address',0,'Personal data. Many people can read the log.'],['model version',1,'Otherwise nobody knows which model decided.'],['login token of the customer',0,'Whoever reads the log could act as this customer.'],['time in milliseconds',1,'This finds slow requests.'],['the complete application as a PDF',0,'Private and large. It belongs into a protected audit database.'],['score and decision',1,'You need it to find strange predictions later.'],['number of missing fields',1,'A sign of bad inputs, without personal data.']];
  const on=new Set(),m=say(),bs=el('div',{class:'ctl'});F.forEach(([t,ok,w],i)=>{const b=btn(t,()=>{on.has(i)?on.delete(i):on.add(i);b.setAttribute('aria-pressed',on.has(i));b.className=on.has(i)?'btn':'btn quiet';const wrong=[...on].filter(k=>!F[k][1]).length,miss=F.filter((f,k)=>f[1]&&!on.has(k)).length;m.textContent=(on.has(i)?(ok?'Good. ':'Better not. ')+w:(ok?'You may miss this later. ':'Right, out with it. ')+w)+(!wrong&&!miss?' This line is complete and harmless.':'')},'btn quiet');b.setAttribute('aria-pressed','false');bs.append(b)});
  body('d-log').append(bs,m);m.textContent='Click the fields that you would write.';
})();
