/* batch, real time or stream */
(()=>{
  const O=['Batch','Real time','Stream'],L=[['Every Monday, each customer gets an e-mail with suggestions.',0,'Nobody waits for the answer. Compute it on Sunday night.'],['A customer pays by card, and the shop needs to know now whether the payment is fraud.',1,'Someone waits for this single answer.'],['Vibration sensors on 200 wind turbines send values all the time. An alarm should come within seconds.',2,'Events flow without a pause, and nobody asks a question.'],['An app translates a menu that somebody has just photographed.',1,'The user looks at the screen and waits.'],['A bank calculates a risk value for every contract at the end of the month.',0,'Many rows at a fixed time.'],['A network operator looks for attacks in the data traffic while it passes.',2,'Each event is judged as it happens.']];
  let i=0,miss=0,t=0;const m=say(),q=el('p',{}),nx=btn('Next',()=>{if(i<L.length-1)i++;else{i=0;miss=0}show()}),b=O.map((x,k)=>btn(x,()=>{if(k!==L[i][1]){if(!t++)miss++;m.textContent=k===0?'Then the answer would come too late.':L[i][1]===0?'That would work, but it is more expensive than necessary. Does anybody wait?':k===1?'Nobody sends a question here. The data arrives by itself.':'There is one person with one question, not a constant flow.';return}b.forEach(z=>z.disabled=true);nx.hidden=false;m.textContent='Right. '+L[i][2]+(i===L.length-1?` ${L.length-miss} of ${L.length} at the first try.`:'')},'btn quiet'));
  function show(){t=0;q.textContent=`${i+1} of ${L.length}: ${L[i][0]}`;b.forEach(z=>z.disabled=false);nx.hidden=true;nx.textContent=i<L.length-1?'Next':'Start again';m.textContent='Which way fits?'}
  body('d-mode').append(q,row(...b),m,row(nx));show();
})();

/* build a request and see the answer of the service */
(()=>{
  let me='POST',ad='/predict',len=0;const V=[['1.4','{"petal_length": 1.4,\n "petal_width": 0.2}'],['missing','{"petal_width": 0.2}'],['"long"','{"petal_length": "long",\n "petal_width": 0.2}'],['-3','{"petal_length": -3,\n "petal_width": 0.2}'],['"1.4"','{"petal_length": "1.4",\n "petal_width": 0.2}'],['0.55','{"petal_length": 0.55,\n "petal_width": 0.08}']];
  const m=say(),rq=el('code'),rs=el('code'),box=el('pre',{style:'margin-top:14px'},rs);
  function shown(){rq.textContent=`${me} ${ad}`+(me==='POST'?`\n${V[len][1]}`:'');rs.textContent='…';m.textContent='Which code will come back?'}
  function send(){let c,b,t;if(ad==='/predictions'){c=404;b='{"detail": "Not Found"}';t='There is no such address. The method and the data do not matter then.'}else if(me==='GET'){c=405;b='{"detail": "Method Not Allowed"}';t='The address exists, but it accepts only POST.'}
    else if(len===1){c=422;b='{"detail": [{"type": "missing",\n  "loc": ["body", "petal_length"],\n  "msg": "Field required", …}]}';t='The answer names the field that is missing. Your function was never called.'}
    else if(len===2){c=422;b='{"detail": [{"type": "float_parsing",\n  "loc": ["body", "petal_length"], …}]}';t='The text cannot be turned into a number.'}
    else if(len===3){c=422;b='{"detail": [{"type": "greater_than",\n  "loc": ["body", "petal_length"],\n  "msg": "Input should be greater than 0", …}]}';t='The limit in the class catches it. Without this limit the model would calmly answer.'}
    else{c=200;b='{"species": "setosa", "model_version": "7"}';t=len===4?'Surprising but true: a text that looks like a number is converted and accepted.':len===5?'These are inches. The service cannot know that, so it gives an answer. Only monitoring of the inputs would show it.':'A valid request, and the version comes with the answer.'}
    rs.textContent=c+'\n'+b;m.textContent=t}
  body('d-request').append(row(choice('Method',[['POST','POST'],['GET','GET']],me,v=>{me=v;shown()}),choice('Address',[['/predict','/predict'],['/predictions','/predictions']],ad,v=>{ad=v;shown()})),el('p',{class:'lab',text:'Petal length'}),row(choice('Petal length',[['1.4',0],['missing',1],['"long"',2]],len,v=>{len=v;clear(1);shown()}),choice('More values',[['-3',3],['"1.4"',4],['0.55 inches',5]],null,v=>{len=v;clear(0);shown()})),el('pre',{style:'margin-top:14px'},rq),row(btn('Send',send)),box,m);
  const segs=$$('.seg',$('#d-request'));function clear(k){$$('button',segs[k===1?3:2]).forEach(b=>b.setAttribute('aria-pressed','false'))}shown();
})();

/* measured waiting times */
(()=>{
  const D={a:[[.33,.63,.93,1.23,1.54,1.84,2.14,2.44],2.44,'All requests stand in one line. Even the health check waits for 2.4 seconds, although it has nothing to do.'],w:[[.31,.31,.31,.32,.32,.32,.32,.32],.05,'Each request waits in its own thread. All are done after 0.3 seconds, and the health check answers at once.'],c:[[2.08,2.15,2.24,2.25,2.41,2.41,2.42,2.42],.43,'The threads share one processor core, so together they need as long as before, and now nobody is finished early. But the health check gets through. For more speed you need more processes.']};
  let f='a',w='c';const m=say(),W=620,pic=svg(W,250,'Time until each request is answered'),X=t=>96+t*195;
  function draw(){const[L,h,t]=D[f==='a'?'a':w];pic.replaceChildren();L.forEach((v,i)=>pic.append(S('text',{x:84,y:22+i*23,class:'tick','text-anchor':'end'},(i+1)),S('rect',{x:X(0),y:9+i*23,width:X(v)-X(0),height:17,rx:3,class:'f-b'}),S('text',{x:X(v)+6,y:22+i*23,class:'tick'},v.toFixed(1))));pic.append(S('text',{x:84,y:212,class:'tick','text-anchor':'end'},'health'),S('rect',{x:X(0),y:199,width:Math.max(4,X(h)-X(0)),height:17,rx:3,class:'f-o'}),S('text',{x:X(h)+6,y:212,class:'tick'},h<.1?'under 0.1':h.toFixed(1)),S('text',{x:W/2,y:242,class:'lab','text-anchor':'middle'},'seconds until the answer'));m.textContent=t}
  body('d-async').append(row(choice('Function',[['async def','a'],['def','d']],f,v=>{f=v;draw()}),choice('The 0.3 seconds are',[['computing','c'],['blocking wait','w']],w,v=>{w=v;draw()})),pic,m);draw();
})();

/* which layers are built again */
(()=>{
  const A=[['FROM python:3.12-slim','base',15],['COPY requirements.txt .','req',1],['RUN pip install -r …','pip',90],['COPY model/ model/','model',6],['COPY main.py .','code',1]],B=[['FROM python:3.12-slim','base',15],['COPY . .','all',7],['RUN pip install -r …','pip',90]];
  let o=0,c='code';const m=say(),pic=svg(620,220,'Layers of the image'),hit={code:['code','all'],model:['model','all'],req:['req','all'],base:['base'],none:[]};
  function draw(){const L=o?B:A,k=L.findIndex(l=>hit[c].includes(l[1]));let s=0;pic.replaceChildren();L.forEach(([t,,d],i)=>{const n=k>=0&&i>=k;if(n)s+=d;pic.append(S('rect',{x:8,y:6+i*42,width:604,height:36,rx:6,class:n?'f-o':'f-b'}),S('text',{x:22,y:29+i*42,class:'lab strong',style:'fill:var(--bg)'},t),S('text',{x:598,y:29+i*42,class:'lab strong','text-anchor':'end',style:'fill:var(--bg)'},n?`built again, ${d} s`:'from the cache'))});
    m.textContent=k<0?'Nothing has changed, so every layer comes from the cache.':`The first changed layer is number ${k+1}. It and everything below are built again: ${s} ${s===1?'second':'seconds'}. `+(c==='code'?(o?'All packages are installed again, although only one line of code changed.':'The packages stay in the cache.'):c==='req'?'Here the packages really have to be installed again.':c==='base'?'A new base changes everything. It is still worth doing regularly, because of security repairs.':(o?'The model has nothing to do with the packages, but they are installed again.':'Only the model and the code after it are copied.'))}
  body('d-layers').append(row(choice('Order',[['Packages first',0],['Copy everything first',1]],o,v=>{o=v;draw()})),pic,m,row(choice('What changed?',[['main.py','code'],['Model','model'],['requirements','req'],['Base','base']],c,v=>{c=v;draw()})));draw();
})();
