const DT_bin=(n,p,R)=>{const g=Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.2832*R());return Math.max(0,Math.min(n,Math.round(n*p+g*Math.sqrt(n*p*(1-p)))))};
/* A or B? */
(()=>{
  let n=2000,d=1.5,T=[];const p=.10,m=say(),pic=svg(400,190,'Measured differences of the repeated tests'),R=rnd(5);
  const one=()=>{const a=DT_bin(n,p,R)/n,b=DT_bin(n,p+d/100,R)/n,q=(a+b)/2,s=Math.sqrt(2*q*(1-q)/n);return[(b-a)*100,s*100]};
  const X=v=>200+Math.max(-6,Math.min(6,v))/6*170,cls=t=>t[0]>=2*t[1]?1:t[0]<=-2*t[1]?-1:0;
  function draw(){const s=Math.sqrt(2*p*(1-p)/n)*100;pic.replaceChildren(S('rect',{x:X(-2*s),y:14,width:X(2*s)-X(-2*s),height:136,fill:'var(--rule)','fill-opacity':.5}),S('path',{class:'axis',d:'M20 150H380M200 14V154'}),S('path',{d:`M${X(d)} 14V150`,stroke:'var(--ink)','stroke-dasharray':'4 4'}),...T.map((t,i)=>S('circle',{cx:X(t[0]),cy:142-(i*47%120),r:4,class:cls(t)===1?'f-b':cls(t)?'f-o':'','fill':cls(t)?null:'var(--mut)','fill-opacity':.75})),S('text',{x:24,y:172,class:'tick'},'A is better'),S('text',{x:376,y:172,'text-anchor':'end',class:'tick'},'B is better'),S('text',{x:200,y:172,'text-anchor':'middle',class:'tick'},'equal'));
    const w=T.filter(t=>cls(t)===1).length,l=T.filter(t=>cls(t)===-1).length,neg=T.filter(t=>t[0]<0).length;
    m.textContent=!T.length?`True difference ${d} points, ${n.toLocaleString('en')} people in each group. One step of chance is ${s.toFixed(2)} points. The grey area is two steps wide on each side.`:T.length===1?`Measured: ${T[0][0]>=0?'+':''}${T[0][0].toFixed(1)} points. `+(cls(T[0])===1?'Clearly outside chance.':cls(T[0])?'It looks as if A were clearly better. Chance can do this too.':'Inside what chance alone can do.')+' Repeat it.':d===0?`${w+l} of ${T.length} tests found a "winner", although both versions are the same.`:`${w} of ${T.length} tests show clearly that B is better. In ${neg} of them A was even ahead.`}
  const reset=()=>{T=[];draw()};
  body('d-ab').append(el('div',{style:'margin:8px 0'},el('p',{style:'margin:0 0 4px',text:'True difference in percentage points'}),choice('True difference in points',[['0',0],['0.5',.5],['1.5',1.5],['3',3]],d,v=>{d=v;reset()})),el('div',{style:'margin:8px 0'},el('p',{style:'margin:0 0 4px',text:'People in each group'}),choice('People in each group',[['200',200],['2,000',2000],['8,000',8000],['50,000',50000]],n,v=>{n=v;reset()})),row(btn('One test',()=>{if(T.length>=400)T=[];T.push(one());draw()}),btn('100 tests',()=>{T=Array.from({length:100},one);draw()})),el('div',{style:'max-width:520px'},pic),m);draw();
})();
/* Looking every day */
(()=>{
  let days=20,every=1;const N=400,per=200,p=.1,m=say(),pic=svg(400,190,'Course of twelve tests with two equal versions');
  function draw(){const R=rnd(31),L=[];let end=0,ever=0;for(let k=0;k<N;k++){let a=0,b=0,hit=0;const z=[];for(let t=1;t<=days;t++){a+=DT_bin(per,p,R);b+=DT_bin(per,p,R);const n=per*t,q=(a+b)/2/n,s=Math.sqrt(2*q*(1-q)/n),v=(b-a)/n/s;z.push(v);if(!hit&&t%every===0&&Math.abs(v)>=1.96)hit=t}if(Math.abs(z[days-1])>=1.96)end++;if(hit)ever++;if(k<12)L.push([z,hit])}
    const X=t=>34+(t-1)/(days-1)*346,Y=v=>90-Math.max(-4,Math.min(4,v))/4*76;
    pic.replaceChildren(S('rect',{x:34,y:Y(1.96),width:346,height:Y(-1.96)-Y(1.96),fill:'var(--rule)','fill-opacity':.5}),S('path',{class:'axis',d:'M34 14V166H380'}),...L.map(([z,h])=>S('path',{d:'M'+z.map((v,i)=>X(i+1).toFixed(1)+' '+Y(v).toFixed(1)).join('L'),fill:'none',stroke:h?'var(--o)':'var(--mut)','stroke-width':h?1.8:1.2,'stroke-opacity':h?.95:.6})),S('text',{x:380,y:184,'text-anchor':'end',class:'tick'},'day '+days),S('text',{x:34,y:184,class:'tick'},'day 1'));
    m.textContent=`400 tests with two equal versions. Whoever looks only at the end finds a false winner in ${Math.round(end/N*100)} per cent of them. `+(every>=days?'So it should be.':`Whoever looks ${every===1?'every day':`every ${every} days`} and stops at the first clear difference finds one in ${Math.round(ever/N*100)} per cent.`)}
  body('d-peek').append(el('div',{style:'margin:8px 0'},el('p',{style:'margin:0 0 4px',text:'You look'}),choice('You look',[['every day',1],['every 5 days',5],['only at the end',99]],every,v=>{every=v;draw()})),el('div',{style:'margin:8px 0'},el('p',{style:'margin:0 0 4px',text:'The test lasts'}),choice('Length',[['10 days',10],['20 days',20],['40 days',40]],days,v=>{days=v;draw()})),el('div',{style:'max-width:520px'},pic),m);draw();
})();
/* Persuade or trick? */
vQuiz('d-dark',[
 ['"Free delivery from 500 rupees. You still need 80."',['Fair','Dark pattern'],0,'It is true, and it can be seen in time.'],
 ['A clock counts down from ten minutes. After reloading it starts again at ten.',['Fair','Dark pattern'],1,'False urgency. Nothing ends after ten minutes.'],
 ['Before you cancel, the page says what you will lose, and beside it there is a clear "Cancel now".',['Fair','Dark pattern'],0,'An argument and an open door. This is allowed.'],
 ['The button to refuse is light grey on white, the one to accept is large and green.',['Fair','Dark pattern'],1,'The choice exists, but one of the two is hidden.'],
 ['On the last page "service fee 49" is added for the first time.',['Fair','Dark pattern'],1,'Drip pricing. The decision was made with another price.'],
 ['A free month. Three days before it ends a message comes with a link to cancel.',['Fair','Dark pattern'],0,'The provider reminds you, although it costs him customers.'],
 ['To refuse the newsletter you have to press: "No, I like paying too much."',['Fair','Dark pattern'],1,'Confirm shaming. A choice should not insult.']],
 'Would people still do it if they understood everything?','Ask: is it true, does it come in time, and are both ways equally easy to see?');
