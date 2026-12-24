const faCam=(p,hit,f,n=10000)=>{const bad=n*p,good=n-bad;return{bad,found:bad*hit,missed:bad*(1-hit),fake:good*f,right:bad*hit/(bad*hit+good*f)}};
/* safety stock with uncertain demand (100 a day, deviation 20) and uncertain delivery (L days, deviation sl) */
const faSafe=(L,sl,z=1.645)=>({ss:z*Math.sqrt(L*400+1e4*sl*sl),dem:z*Math.sqrt(L*400)});
/* profit of a tyre maker for 100,000 km; a tyre costs 300 to make and lasts L thousand km */
const faTyre=L=>({sell:100*100/L,rent:320-300*100/L});
/* one line saves s a year; fixed cost F for the system, k for each new line */
const faRoll=(n,s,F,k)=>n*s-F-n*k;
if(typeof document!=='undefined'){
const K=['What is happening?','Why?','What will happen?','What shall we do?'];
vQuiz('d-ladder',[
 ['A screen shows: machine 4 is standing still.',K,0,'Seeing is the first step.'],
 ['The records show: it stops whenever the oil gets hotter than 70 degrees.',K,1,'Now one knows a cause, or at least a clue.'],
 ['A model says: the bearing will probably fail by Friday.',K,2,'A forecast. Nothing has been done yet.'],
 ['The system orders the bearing and books the repair for Thursday night.',K,3,'The forecast has become an action.'],
 ['The monthly report shows 3 % rejects.',K,0,'It is about the past, but it only describes.'],
 ['The route planner sends lorry 7 around the traffic jam.',K,3,'It decides, and somebody drives.']],'Which question does it answer?','Is something described, explained, foreseen or decided?');
(()=>{let p=.002,h=.98,f=.02;const m=say(),pic=svg(440,130,'What lies in the box of rejected parts');
  function draw(){const z=faCam(p,h,f),t=z.found+z.fake,w=390*z.found/t;pic.replaceChildren(S('text',{x:25,y:20,class:'lab'},'The box of rejected parts'),S('rect',{x:25,y:34,width:390,height:44,class:'f-m'}),S('rect',{x:25,y:34,width:Math.max(w,1),height:44,class:'f-o'}),S('rect',{x:25,y:96,width:13,height:13,class:'f-o'}),S('text',{x:44,y:108,class:'lab'},'really broken'),S('rect',{x:200,y:96,width:13,height:13,class:'f-m'}),S('text',{x:219,y:108,class:'lab'},'good'));m.textContent=`Of 10,000 parts ${z.bad.toFixed(0)} are broken. The camera finds ${z.found.toFixed(0)} of them and also rejects ${z.fake.toFixed(0)} good ones. Of its alarms ${(100*z.right).toFixed(0)} % are right.`}
  body('d-camera').append(pic,m,slider('Broken parts',.001,.1,.001,p,v=>(100*v).toFixed(1)+' %',v=>{p=v;draw()}),slider('Finds',.5,1,.01,h,v=>(100*v).toFixed(0)+' %',v=>{h=v;draw()}),slider('False alarms',.001,.05,.001,f,v=>(100*v).toFixed(1)+' %',v=>{f=v;draw()}));draw()})();
(()=>{let L=9,s=0;const m=say(),pic=svg(440,120,'Safety stock with and without uncertain delivery');
  function draw(){const z=faSafe(L,s),X=v=>v/1000*390;pic.replaceChildren(S('text',{x:25,y:20,class:'lab'},'if the supplier is always on time'),S('rect',{x:25,y:28,width:X(z.dem),height:22,class:'f-b'}),S('text',{x:25,y:78,class:'lab'},'as he really delivers'),S('rect',{x:25,y:86,width:X(z.ss),height:22,class:'f-o'}));m.textContent=`Safety stock for 95 %: ${z.ss.toFixed(0)} pieces.`+(s?` With an exact supplier ${z.dem.toFixed(0)} would do. The uncertainty of his deliveries costs ${(z.ss-z.dem).toFixed(0)} pieces.`:' So far he is always on time.')}
  body('d-late').append(pic,m,slider('Takes',1,30,1,L,v=>v+' d',v=>{L=v;draw()}),slider('Give or take',0,5,.5,s,v=>v+' d',v=>{s=v;draw()}));draw()})();
(()=>{let L=120;const m=say(),pic=svg(440,205,'Profit of the tyre maker against the life of a tyre');
  function draw(){const X=v=>55+(v-80)*2.35,Y=v=>115-v*.42,c=(k,o)=>{let d='';for(let v=80;v<=240;v+=4)d+=(d?'L':'M')+X(v).toFixed(1)+' '+Y(faTyre(v)[k]).toFixed(1);return S('path',{d,...o})},z=faTyre(L);pic.replaceChildren(S('path',{d:'M55 10V170',class:'axis'}),S('path',{d:`M55 ${Y(0)}H434`,class:'axis'}),c('sell',{class:'c-b',style:'fill:none'}),c('rent',{class:'c-g',style:'stroke:var(--g);stroke-width:2.5;fill:none'}),S('circle',{cx:X(L),cy:Y(z.sell),r:6,class:'f-b'}),S('circle',{cx:X(L),cy:Y(z.rent),r:6,class:'f-g'}),S('text',{x:46,y:Y(0)+5,class:'tick','text-anchor':'end'},'0'),S('text',{x:432,y:Y(faTyre(240).rent)-12,class:'lab','text-anchor':'end'},'paid for kilometres'),S('text',{x:432,y:Y(faTyre(240).sell)-14,class:'lab','text-anchor':'end'},'paid for tyres'),...[80,160,240].map(v=>S('text',{x:X(v),y:192,class:'tick','text-anchor':v===240?'end':'middle'},v+',000')));m.textContent=`A tyre lasts ${L},000 km. For each 100,000 km the maker earns ${z.sell.toFixed(0)} by selling tyres and ${neg(z.rent,0)} by selling kilometres.`}
  body('d-service').append(pic,m,slider('Lasts',80,240,5,L,v=>v+'k',v=>{L=v;draw()}));draw()})();
(()=>{let n=1,s=60,k=50;const F=100,m=say(),pic=svg(440,205,'Result of the first year against the number of lines');
  function draw(){const X=v=>55+v*18,V=[...Array(21).keys()].map(v=>faRoll(v,s,F,k)),hi=Math.max(200,...V),lo=Math.min(-200,...V),Y=v=>12+(hi-v)/(hi-lo)*160,z=faRoll(n,s,F,k);pic.replaceChildren(S('path',{d:'M55 10V174',class:'axis'}),S('path',{d:`M55 ${Y(0)}H434`,class:'axis'}),S('path',{d:`M${X(0)} ${Y(V[0])}L${X(20)} ${Y(V[20])}`,class:'c-b'}),S('circle',{cx:X(n),cy:Y(z),r:7,class:'f-o'}),S('text',{x:46,y:Y(0)+5,class:'tick','text-anchor':'end'},'0'),...[1,10,20].map(v=>S('text',{x:X(v),y:194,class:'tick','text-anchor':'middle'},v)));m.textContent=`${n} ${n===1?'line':'lines'}: result of the first year ${neg(z,0)}. `+(s>k?`Worth it from ${Math.floor(F/(s-k))+1} lines on.`:'It is never worth it, however many lines join.')}
  body('d-scale').append(pic,m,slider('Lines',1,20,1,n,String,v=>{n=v;draw()}),slider('Saves a line',10,100,5,s,String,v=>{s=v;draw()}),slider('Costs a line',5,90,5,k,String,v=>{k=v;draw()}));draw()})();
}
if(typeof module!=='undefined')module.exports={faCam,faSafe,faTyre,faRoll};
