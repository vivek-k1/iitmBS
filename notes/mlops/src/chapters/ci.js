/* chance that a model passes the limit of 90 per cent */
(()=>{
  let p=.88,n=200;const m=say(),W=620,H=240,pic=svg(W,H,'Chance to pass the limit against the true accuracy'),X=v=>56+(v-.8)/.2*(W-86),Y=v=>18+(1-v)*(H-66);
  const pass=(p,n)=>{if(p>=1)return 1;const k0=Math.ceil(.9*n-1e-9);let l=0,s=0;for(let k=0;k<=n;k++){if(k)l+=Math.log((n-k+1)/k);if(k>=k0)s+=Math.exp(l+k*Math.log(p)+(n-k)*Math.log(1-p))}return Math.min(1,s)};
  const pc=v=>v<.005?'less than 1%':v>.995?'more than 99%':Math.round(v*100)+'%';
  function draw(){pic.replaceChildren(S('path',{d:`M56 18V${Y(0)}H${W-30}`,class:'axis'}));[0,.5,1].forEach(v=>pic.append(S('text',{x:48,y:Y(v)+4,class:'tick','text-anchor':'end'},v*100+'%')));[.8,.85,.9,.95,1].forEach(v=>pic.append(S('text',{x:X(v),y:H-28,class:'tick','text-anchor':'middle'},Math.round(v*100)+'%')));
    pic.append(S('text',{x:W/2,y:H-6,class:'lab','text-anchor':'middle'},'true accuracy'),S('path',{d:`M${X(.9)} 18V${Y(0)}`,class:'c-truth'}),S('path',{d:'M'+Array.from({length:81},(_,i)=>{const v=.8+i*.0025;return X(v).toFixed(1)+' '+Y(pass(v,n)).toFixed(1)}).join('L'),class:'c-b'}),S('circle',{cx:X(p),cy:Y(pass(p,n)),r:7,class:p<.9?'f-o':'f-b'}));
    const q=pass(p,n);m.textContent=p<.9?`This model is too weak, and yet it passes with a chance of ${pc(q)}.`:`This model is good enough. It is stopped with a chance of ${pc(1-q)}.`}
  body('d-gate').append(pic,m,slider('True accuracy',.82,.98,.01,p,v=>Math.round(v*100)+'%',v=>{p=v;draw()}),row(choice('Test examples',[['50 examples',50],['200',200],['1000',1000],['5000',5000]],n,v=>{n=v;draw()})));draw();
})();

/* which action starts the workflow */
(()=>{
  const L=[['You push a commit to the branch new-features. There is no pull request yet.',0,'A push counts only on main here.'],['You open a pull request from new-features into main.',1,'The event pull_request fires, and its target is main.'],['The request is still open, and you push another commit to new-features.',1,'An open request is checked again after every new commit.'],['Somebody opens a pull request into the branch develop.',0,'The filter allows only requests into main.'],['The request is merged. It changed src/train.py.',1,'A merge puts a new commit on main, and that is a push. The changed file lies in src.'],['A push to main changes only README.md.',0,'The filter for paths lets only changes in src pass.'],['It is 2 o’clock at night (UTC), and nobody works.',1,'The schedule starts it, on the main branch.'],['You press the button "Run workflow" on the web page.',0,'The button exists only with workflow_dispatch, and that line is missing.']];
  let i=0,miss=0,tried=false;const m=say(),q=el('p',{}),yes=btn('It runs',()=>ans(1),'btn quiet'),no=btn('It does not run',()=>ans(0),'btn quiet'),nx=btn('Next',()=>{if(i<L.length-1)i++;else{i=0;miss=0}show()});
  function show(){tried=false;q.textContent=`${i+1} of ${L.length}: ${L[i][0]}`;yes.disabled=no.disabled=false;nx.hidden=true;nx.textContent=i<L.length-1?'Next':'Start again';m.textContent='Which line of the file would fire?'}
  function ans(a){const ok=a===L[i][1];if(!ok)miss++;yes.disabled=no.disabled=true;nx.hidden=false;m.textContent=(ok?'Right. ':L[i][1]?'It does run. ':'It does not run. ')+L[i][2]+(i===L.length-1?` ${L.length-miss} of ${L.length} right.`:'')}
  body('d-trigger').append(el('pre',{},el('code',{text:'on:\n  push:\n    branches: [main]\n    paths: ["src/**"]\n  pull_request:\n    branches: [main]\n  schedule:\n    - cron: "0 2 * * *"'})),q,row(yes,no),m,row(nx));show();
})();

/* order of checks and mean time until the answer */
(()=>{
  const C=[['Training',40,.1],['Data tests',2,.1],['Unit tests',3,.2],['Code style',.5,.15]],W=620;let o=[];const m=say(),pic=svg(W,150,'Checks in the chosen order'),bs=el('div',{class:'ctl'});
  const mean=a=>{let t=0,q=1;a.forEach(i=>{t+=q*C[i][1];q*=1-C[i][2]});return t},perm=a=>a.length<2?[a]:a.flatMap((x,i)=>perm([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p])),all=perm([0,1,2,3]).map(mean),best=Math.min(...all),worst=Math.max(...all);
  const B=C.map(([t,d,p],i)=>{const b=btn(`${t}: ${d} min, fails ${Math.round(p*100)}%`,()=>{o.push(i);draw()},'btn quiet');bs.append(b);return b});
  function draw(){B.forEach((b,i)=>b.disabled=o.includes(i));pic.replaceChildren();let q=1;o.forEach((i,k)=>{const y=8+k*35;pic.append(S('text',{x:10,y:y+20,class:'lab'},`${k+1}. ${C[i][0]}`),S('rect',{x:130,y,width:Math.max(3,C[i][1]*q*8.4),height:28,rx:4,class:i?'f-b':'f-o'}),S('text',{x:138+Math.max(3,C[i][1]*q*8.4),y:y+20,class:'lab'},(C[i][1]*q).toFixed(1)));q*=1-C[i][2]});
    for(let k=o.length;k<4;k++)pic.append(S('text',{x:10,y:28+k*35,class:'tick'},`${k+1}.`));
    if(o.length<4){m.textContent=o.length?'And next? A bar shows how many minutes this check costs on average, because it often does not run at all.':'Which check should run first?';return}
    const t=mean(o);m.textContent=`On average the answer takes ${t.toFixed(1)} minutes. `+(t<best+1e-9?`That is the best order. The worst one takes ${worst.toFixed(1)}. Quick checks that fail often belong to the front.`:`The best order takes ${best.toFixed(1)}. `+(o[3]!==0?'Move the training to the end.':'Compare the time of a check with its chance to fail.'))}
  body('d-fast').append(bs,pic,m,row(btn('Start again',()=>{o=[];draw()},'btn quiet')));draw();
})();

/* find the fault */
(()=>{
  const L=[
   ['on: [pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - run: pip install -r requirements.txt\n      - run: pytest',['The code is never brought to the machine','Tests may not run on pull requests','pytest needs a graphics card'],0,'The runner starts empty. Without actions/checkout there is no requirements.txt and no test.'],
   ['steps:\n  - uses: actions/checkout@v4\n  - uses: iterative/setup-cml@v2\n  - run: python evaluate.py\n  - run: cat metrics.txt >> report.md',['The report has the wrong file name','Nobody ever sees the report','evaluate.py has to run before the checkout'],1,'The file is written, and then the machine is thrown away. A step with cml comment create and a token is missing.'],
   ['on: push\njobs:\n  train:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: pip install -r requirements.txt\n      - run: python finetune_bert.py  # 1 million documents',['Ubuntu cannot run Python','on: push works only on main','Every push on every branch starts a training that this machine cannot finish'],2,'No graphics card, a few cores and a limit of 6 hours, and all that for each push. Test the code on a small sample, and train elsewhere.'],
   ['jobs:\n  test:\n    runs-on: ubuntu-latest\n    steps: [...]   # runs pytest\n  deploy:\n    runs-on: ubuntu-latest\n    steps: [...]   # publishes the model',['The new model goes live even when the tests fail','Two jobs are not allowed','Both jobs need the same name'],0,'Jobs run side by side. The job deploy needs the line needs: test.'],
   ['on: [pull_request]\njobs:\n  test:\n    runs-on: self-hosted   # server in our office\n    steps:\n      - uses: actions/checkout@v4\n      - run: pytest\n# the repository is public',['The tests run too often','Strangers can run their own code on your server','self-hosted runners cannot use checkout'],1,'Anybody can open a pull request with a changed test file. Use hosted machines for public repositories.']];
  let i=0,miss=0,t=0;const m=say(),lab=el('p',{class:'lab'}),code=el('code'),o=el('div',{class:'ctl'}),nx=btn('Next',()=>{if(i<L.length-1)i++;else{i=0;miss=0}show()});
  function show(){t=0;lab.textContent=`Workflow ${i+1} of ${L.length}`;code.textContent=L[i][0];nx.hidden=true;nx.textContent=i<L.length-1?'Next':'Start again';m.textContent='What goes wrong here?';
    o.replaceChildren(...L[i][1].map((x,k)=>btn(x,()=>{if(k!==L[i][2]){if(!t++)miss++;m.textContent='No, that is not a problem here. Follow the steps one by one.';return}$$('button',o).forEach(b=>b.disabled=true);nx.hidden=false;m.textContent='Right. '+L[i][3]+(i===L.length-1?` ${L.length-miss} of ${L.length} at the first try.`:'')},'btn quiet')))}
  body('d-review').append(lab,el('pre',{},code),o,m,row(nx));show();
})();
