const roRot=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a)];
const roDot=(q,k,m,n,t)=>{const a=roRot(q,m*t),b=roRot(k,n*t);return a[0]*b[0]+a[1]*b[1]};
const roClip=(x,k)=>Math.max(-k,Math.min(x,k));
const roTh=(i,d,b=1e4)=>b**(-2*(i-1)/d);
if(typeof document!=='undefined'){
(()=>{
  const T=8;let k=7,sg=1;const m=say(),pic=svg(440,316,'Table of the offsets');
  function draw(){const c=41;pic.replaceChildren(S('text',{x:270,y:15,class:'tick','text-anchor':'middle'},'key j'),S('text',{x:92,y:176,class:'tick','text-anchor':'end'},'query i'));for(let i=0;i<T;i++)for(let j=0;j<T;j++){const o=sg*(j-i),v=roClip(o,k),cl=o!==v;pic.append(S('rect',{x:104+j*c+1,y:24+i*(c-5)+1,width:c-2,height:c-7,class:o===0?'g0':(v>0?'f-b':'f-o'),style:o===0?'':`fill-opacity:${(.12+.45*Math.abs(v)/7).toFixed(2)}`}),S('text',{x:104+j*c+c/2,y:24+i*(c-5)+23,class:'tick'+(cl?' strong':''),'text-anchor':'middle'},neg(v,0)))}
    const n=k>=T-1?2*T-1:2*k+1;m.textContent=k>=T-1?`Each diagonal has one value. There are 2·8 − 1 = ${n} different ones, so ${n} vectors.`:`Everything further away than ${k} is treated like ${k}. Now 2·${k} + 1 = ${n} vectors are enough, for any length.`}
  body('d-offsets').append(row(choice('Direction',[['j − i',1],['i − j',-1]],sg,v=>{sg=v;draw()})),pic,m,slider('Clip at k',1,7,1,k,String,v=>{k=v;draw()}));draw();
})();
(()=>{
  const Q=[1,.5],K=[.8,.2];let a=2,b=1,t=.5;const m=say(),pic=svg(440,300,'Query and key as rotated arrows');
  function draw(){const s=108,p=(v,c,h)=>S('path',{d:`M220 150L${220+v[0]*s} ${150-v[1]*s}`,class:c,'marker-end':`url(#${h})`}),q=roRot(Q,a*t),k=roRot(K,b*t),lab=(v,x)=>{const l=Math.hypot(...v),u=[v[0]/l,v[1]/l];return S('text',{x:220+v[0]*s+u[0]*18,y:155-v[1]*s-u[1]*16,class:'lab strong','text-anchor':'middle'},x)};pic.replaceChildren(S('path',{d:'M84 150H356M220 14V286',class:'axis'}),p(q,'c-b','ahb'),p(k,'c-o','aho'),lab(q,'q'),lab(k,'k'));
    const ang=(Math.atan2(Q[1],Q[0])-Math.atan2(K[1],K[0])+(a-b)*t)*180/Math.PI;m.textContent=`Offset ${neg(a-b,0)}, score ${neg(roDot(Q,K,a,b,t),3)}. The angle between the arrows is ${neg(((ang+180)%360+360)%360-180,0)} degrees. `+(t===0?'With the angle 0 nothing is rotated, and the position is lost.':'It depends only on the offset.')}
  const sa=slider('Position of the query',0,12,1,a,String,v=>{a=v;draw()}),sb=slider('Position of the key',0,12,1,b,String,v=>{b=v;draw()});
  body('d-rope').append(pic,m,sa,sb,slider('Angle for each step',0,1.5,.1,t,v=>v.toFixed(1),v=>{t=v;draw()}),row(btn('Both one further',()=>{if(Math.max(a,b)<12){a++;b++;sa.set(a);sb.set(b);draw()}}),btn('Beginning',()=>{a=2;b=1;sa.set(2);sb.set(1);draw()},'btn quiet')));draw();
})();
(()=>{
  let e=4,j=20;const d=16,m=say(),pic=svg(440,214,'Eight pairs that rotate at different speeds'),f=x=>x<1000?x.toFixed(0):x<1e6?(x/1000).toFixed(x<1e4?1:0)+' thousand':(x/1e6).toFixed(1)+' million';
  function draw(){const B=10**e;pic.replaceChildren();for(let i=1;i<=8;i++){const x=56+((i-1)%4)*108,y=46+Math.floor((i-1)/4)*106,t=roTh(i,d,B),a=j*t;pic.append(S('circle',{cx:x,cy:y,r:35,class:'g0'}),S('path',{d:`M${x} ${y}L${x+35*Math.cos(a)} ${y-35*Math.sin(a)}`,class:'c-b'}),S('text',{x,y:y+54,class:'tick','text-anchor':'middle'},'pair '+i))}
    const L=2*Math.PI/roTh(8,d,B);m.textContent=`Position ${j}. Pair 1 has turned ${(j/(2*Math.PI)).toFixed(1)} times. The slowest pair needs ${f(L)} positions for one turn. `+(L<4096?'For texts longer than that, two distant places look alike to it.':'')}
  body('d-pairs').append(pic,m,slider('Position',0,200,1,j,String,v=>{j=v;draw()}),row(choice('Base',[['1000',3],['10000',4],['500000',Math.log10(5e5)]],e,v=>{e=v;draw()})));draw();
})();
(()=>{
  let L=4096,on=false;const T=2048,m=say(),pic=svg(440,136,'Positions in training and in use');
  function draw(){const X=p=>20+p/8192*400,s=on?Math.max(1,L/T):1;pic.replaceChildren(S('rect',{x:X(0),y:30,width:X(T)-X(0),height:30,class:'f-b',style:'fill-opacity:.35'}),S('path',{d:'M20 60H424',class:'axis'}),S('text',{x:X(0),y:20,class:'lab'},'known from training'));for(let i=0;i<=24;i++){const p=i/24*L/s;pic.append(S('circle',{cx:X(p),cy:78,r:4,class:p>T?'f-o':'f-g'}))}[0,2048,4096,8192].forEach(p=>pic.append(S('text',{x:X(p),y:108,class:'tick','text-anchor':p===8192?'end':p?'middle':'start'},String(p))));
    m.textContent=on?`All positions are multiplied by ${T}/${L} = ${(1/s).toFixed(3)}. Position ${L*3/4} becomes ${(L*3/4/s).toFixed(0)}. Everything lies in the known range, only closer together.`:L>T?`The orange positions have never occurred in training. Here the model fails.`:'All positions are known.'}
  body('d-stretch').append(row(choice('Method',[['simply go on',false],['squeeze',true]],on,v=>{on=v;draw()})),pic,m,slider('Length of the text',2048,8192,1024,L,String,v=>{L=v;draw()}));draw();
})();
}
if(typeof module!=='undefined')module.exports={roRot,roDot,roClip,roTh};
