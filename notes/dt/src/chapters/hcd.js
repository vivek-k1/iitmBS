/* Looking for the average person */
(()=>{
  const N=4000,D=10,R=rnd(11),nz=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(2*Math.PI*R()),G=[],E=[];for(let i=0;i<N;i++){G.push(nz());const e=[];for(let d=0;d<D;d++)e.push(nz());E.push(e)}
  const m=say(),pic=svg(380,190,'People who are average in all dimensions counted so far');let w=30,c=40;
  /* half width of the middle share of a normal distribution, by bisection on the error function series */
  const cdf=x=>{let s=x,t=x;for(let k=1;k<60;k++){t*=-x*x/(2*k);s+=t/(2*k+1)}return .5+s/Math.sqrt(2*Math.PI)},half=q=>{let a=0,b=4;for(let i=0;i<40;i++){const h=(a+b)/2;if(2*cdf(h)-1<q)a=h;else b=h}return a};
  function draw(){const h=half(w/100),r=Math.sqrt(c/100),s=Math.sqrt(1-c/100),L=Array(D).fill(0);for(let i=0;i<N;i++)for(let d=0;d<D;d++){if(Math.abs(r*G[i]+s*E[i][d])>h)break;L[d]++}
    pic.replaceChildren(S('path',{class:'axis',d:'M20 158H372'}),...L.flatMap((v,i)=>{const H=v/N*125/(w/100)*.98,x=24+i*35;return[S('rect',{x,y:158-H,width:26,height:Math.max(H,v?1.5:0),class:i===D-1?'f-o':'f-b'}),S('text',{x:x+13,y:152-H,'text-anchor':'middle',class:'tick'},v),S('text',{x:x+13,y:176,'text-anchor':'middle',class:'tick'},i+1)]}));
    m.textContent=`${L[0]} of ${N} are average in one dimension, ${L[2]} in three, ${L[9]===0?'nobody':L[9]} in all ten. `+(L[9]<=3?'A product for the average person has almost no customers.':L[9]<40?'Still less than one in a hundred.':'Only if the dimensions hang together closely, or if you call nearly everything average, does the average person exist.')}
  body('d-avg').append(el('p',{class:'lab',text:'People left who are average in all of the first 1, 2, … 10 dimensions'}),el('div',{style:'max-width:520px'},pic),slider('What counts as average: the middle',10,80,5,w,v=>v+' %',v=>{w=v;draw()}),slider('How closely the dimensions go together',0,95,5,c,v=>v+' %',v=>{c=v;draw()}),m);draw();
})();
/* How high may the shelf be? */
(()=>{
  const P=[['Children',165,8],['Short adults',188,7],['Tall adults',205,8],['Wheelchair',148,9]],m=say(),pic=svg(360,150,'Share of each group that reaches the shelf');let h=200,step=false;
  const ph=x=>{const t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-p:p};
  function draw(){const s=P.map(([t,mu,sd],i)=>ph((mu+(step&&i<3?25:0)-h)/sd));pic.replaceChildren(...P.flatMap(([t],i)=>[S('text',{x:8,y:26+i*35,class:'tick'},t),S('rect',{x:150,y:12+i*35,width:160,height:20,fill:'none',stroke:'var(--rule)'}),S('rect',{x:150,y:12+i*35,width:160*s[i],height:20,class:s[i]<.9?'f-o':'f-b'}),S('text',{x:318,y:27+i*35,class:'tick'},Math.round(s[i]*100)+' %')]));
    const b=s.filter(v=>v<.9).length;m.textContent=b===0?`At ${h} cm at least nine of ten in every group can reach it.`:b===4?`At ${h} cm every group has people who cannot reach it.`:`At ${h} cm, ${['','one','two','three'][b]} of the four groups ${b>1?'have':'has'} people who cannot reach it.`+(step?' The step helps three of the groups. The fourth is still outside: an aid for some can hide the problem of others.':'')}
  body('d-shelf').append(el('div',{style:'max-width:500px'},pic),slider('Height of the shelf',110,220,5,h,v=>v+' cm',v=>{h=v;draw()}),choice('Extra',[['No step',false],['With a step stool',true]],false,v=>{step=v;draw()}),m);draw();
})();
/* Which kind of research? */
vQuiz('d-res',[
 ['Why do residents wash at midnight?',['Design research','Market research'],0,'A reason, found by talking and watching.'],
 ['How many students in the city live in hostels with shared machines?',['Design research','Market research'],1,'A number about many people.'],
 ['What do people do while they wait for a free machine?',['Design research','Market research'],0,'Watch a few people at the place.'],
 ['Would people pay 30 or 50 for a reserved slot?',['Design research','Market research'],1,'A price question. Best measured with real choices, not with opinions.'],
 ['Which words do residents use for the programmes?',['Design research','Market research'],0,'Listen. Their words belong on the labels.'],
 ['Is the demand higher in the north or in the south of the country?',['Design research','Market research'],1,'A comparison of large groups.']],
 'Does the question ask for a reason or for a number?','Look again: why and how, or how many and how much?');
