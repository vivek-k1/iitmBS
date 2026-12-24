/* one file on its way through the four places */
(()=>{
  let s;const m=say(),pic=svg(620,130,'Version of the file in the working tree, staging area, local repository and remote'),nm=['Working tree','Staging area','Local repository','Remote'],cmd=['add','commit','push'];
  const init=()=>{s=[1,1,1,1];s.top=1;s.last=1};
  function draw(){pic.replaceChildren();s.slice(0,4).forEach((v,i)=>{const x=8+i*154,old=v!==s[0];pic.append(S('text',{x:x+66,y:22,class:'lab','text-anchor':'middle'},nm[i]),S('rect',{x,y:34,width:132,height:56,rx:8,class:old?'f-m':'f-b'}),S('text',{x:x+66,y:68,'text-anchor':'middle',class:'lab strong',style:'fill:var(--bg)'},'version '+v));
      if(i<3)pic.append(S('path',{d:`M${x+134} 62H${x+151}`,class:'axis','marker-end':'url(#ah)'}),S('text',{x:x+143,y:112,class:'tick','text-anchor':'middle'},cmd[i]))})}
  const act={
   edit(){s[0]=++s.top;return`You edited the file. Only the working tree has version ${s[0]}.`},
   add(){if(s[1]===s[0])return'Nothing new to stage.';s[1]=s[0];return`Version ${s[1]} is staged. If you edit again now, the new edit is not staged.`},
   commit(){if(s[1]===s[2])return s[0]!==s[1]?'Nothing is staged, so there is nothing to commit. Run git add first.':'Nothing to commit.';s[2]=s[1];return`The commit holds version ${s[2]}, the staged one.`+(s[0]!==s[2]?` Your later edit, version ${s[0]}, is not in it.`:'')+' Colleagues do not see it yet.'},
   push(){if(s[3]===s[2])return'Everything up to date.';if(s[3]>s[2])return'Rejected: the remote has a commit that you do not have. Run git pull first.';s[3]=s[2];return`The remote now has version ${s[3]}. Colleagues get it with git pull.`},
   lost(){const v=s[3];s=[v,v,v,v];s.top=v;return`You clone again from the remote and have version ${v}. Everything that was not pushed is gone.`}};
  const B=(t,k,c)=>btn(t,()=>{m.textContent=act[k]();draw()},c);
  body('d-areas').append(pic,m,row(B('Edit the file','edit','btn quiet'),B('git add','add'),B('git commit','commit'),B('git push','push')),row(B('Laptop is lost','lost','btn quiet'),btn('Start again',()=>{init();draw();m.textContent='All four places have version 1. Edit the file.'},'btn quiet')));init();draw();m.textContent='All four places have version 1. Edit the file.';
})();

/* history after each way of joining */
(()=>{
  let k='before';const m=say(),pic=svg(620,170,'Commits on main and on the feature branch');
  const T={before:'Main has the new commit C. Your branch has A and B, which started from commit 2.',merge:'A new commit M has two parents. A and B are still the same commits, and you can see that they were made in parallel.',squash:'One new commit S holds the changes of A and B together. The single steps are not in main any more.',rebase:'A′ and B′ are copies on top of C with new hashes. The history is a straight line, and main only has to move forward.'};
  function draw(){pic.replaceChildren();const c=(x,y,t,o)=>[S('circle',{cx:x,cy:y,r:19,class:o?'f-o':'f-b'}),S('text',{x,y:y+5,'text-anchor':'middle',class:'lab strong',style:'fill:var(--bg)'},t)],l=(x1,y1,x2,y2)=>S('path',{d:`M${x1} ${y1}L${x2} ${y2}`,class:'axis','stroke-width':2}),g=o=>o&&(o.setAttribute('opacity',.35),o);
    const M=k==='before'?430:k==='merge'?520:k==='squash'?520:560;pic.append(l(90,50,k==='rebase'?510:k==='before'?330:480,50),S('text',{x:10,y:55,class:'lab'},'main'));
    const br=[l(190,50,260,120),l(260,120,370,120)];if(k==='merge')br.push(l(370,120,480,50));if(k==='squash'||k==='rebase')br.forEach(g);pic.append(...br);
    pic.append(...c(90,50,'1'),...c(190,50,'2'),...c(330,50,'C'));const f=[...c(260,120,'A',1),...c(370,120,'B',1)];if(k==='squash'||k==='rebase')f.forEach(g);pic.append(...f,S('text',{x:10,y:125,class:'lab'},'your branch'));
    if(k==='merge')pic.append(...c(480,50,'M'));if(k==='squash')pic.append(...c(480,50,'S',1));if(k==='rebase')pic.append(...c(420,50,'A′',1),...c(510,50,'B′',1));m.textContent=T[k]}
  body('d-merge').append(pic,m,row(choice('Method',[['Before','before'],['Merge commit','merge'],['Squash','squash'],['Rebase','rebase']],k,v=>{k=v;draw()})));draw();
})();

/* chance of touching the same function */
(()=>{
  const N=200;let days=10,rate=2;const m=say(),W=620,H=230,pic=svg(W,H,'Chance of a conflict against the age of the branch');
  const P=(a,b)=>{if(a+b>N)return 1;let q=1;for(let i=0;i<b;i++)q*=(N-a-i)/(N-i);return 1-q},one=d=>P(rate*d,rate*d),daily=d=>1-Math.pow(1-P(rate,rate),d),X=d=>50+d*(W-80)/20,Y=p=>18+(1-p)*(H-62);
  function draw(){pic.replaceChildren(S('path',{d:`M50 18V${Y(0)}H${W-30}`,class:'axis'}));[0,.5,1].forEach(p=>pic.append(S('text',{x:42,y:Y(p)+4,class:'tick','text-anchor':'end'},p*100+'%')));[1,5,10,15,20].forEach(d=>pic.append(S('text',{x:X(d),y:H-24,class:'tick','text-anchor':'middle'},d)));pic.append(S('text',{x:330,y:H-5,class:'lab','text-anchor':'middle'},'working days'));
    [[one,'c-o'],[daily,'c-b']].forEach(([f,c])=>{pic.append(S('path',{d:'M'+Array.from({length:21},(_,d)=>X(d)+' '+Y(f(d))).join('L'),class:c}),S('circle',{cx:X(days),cy:Y(f(days)),r:6,class:c==='c-o'?'f-o':'f-b'}))});
    m.textContent=`After ${days} ${days===1?'day':'days'}: one big merge at the end meets a conflict with a chance of ${Math.round(one(days)*100)}% (orange). With a merge every day, the chance of even one conflict in all that time is ${Math.round(daily(days)*100)}% (blue).`}
  body('d-conflict').append(pic,m,slider('Days until the merge',1,20,1,days,v=>String(v),v=>{days=v;draw()}),slider('Functions changed per person and day',1,5,1,rate,v=>String(v),v=>{rate=v;draw()}));draw();
})();

/* which branch in Git-flow */
(()=>{
  const F=['main','develop','a release branch'],T=['develop only','main only','main and develop','the release branch and develop'];
  const L=[['You want to try new embeddings in the recommendation model.',1,0,'New work starts from develop and returns there. Production does not notice.'],['The live fraud model crashes on empty addresses. Customers are affected now.',0,2,'Start from main, because develop contains unfinished work. Bring the repair back into both, or the bug returns.'],['Develop has everything for version 2. You want to test it for a week and then publish it.',1,2,'This is a release branch. After the tests it goes into main with a tag, and its last repairs go back into develop.'],['During this week of tests you find a small bug in the release branch.',2,3,'Repair it where you test. Develop needs the repair too.'],['A typing error in a plot that exists only in develop.',1,0,'It never reached production, so it is ordinary work.']];
  let i=0,st=0,miss=0,bad=false;const m=say(),q=el('p',{}),lab=el('p',{class:'lab'}),o=el('div',{class:'ctl'}),nx=btn('Next',()=>{if(i<L.length-1)i++;else{i=0;miss=0}show()});
  function opts(){lab.textContent=st?'Where does it go afterwards?':'Where does the branch start?';o.replaceChildren(...(st?T:F).map((t,k)=>btn(t,()=>ans(k),'btn quiet')))}
  function show(){st=0;bad=false;q.textContent=`${i+1} of ${L.length}: ${L[i][0]}`;nx.hidden=true;nx.textContent=i<L.length-1?'Next':'Start again';opts();m.textContent='Is it about production or about the next version?'}
  function ans(k){if(k!==L[i][1+st]){if(!bad){bad=true;miss++}m.textContent=st?'Not quite. Which long-lived branches would still have the problem?':k===0?'Not from main. Production is not concerned.':k===1?(L[i][1]?'Not from develop.':'Not from develop. You would publish unfinished work together with the repair.'):'Not from there. That branch is only for preparing a release.';return}
    if(!st){st=1;opts();m.textContent='Right. And then?';return}$$('button',o).forEach(b=>b.disabled=true);nx.hidden=false;m.textContent='Right. '+L[i][3]+(i===L.length-1?` ${L.length-miss} of ${L.length} without a mistake.`:'')}
  body('d-flow').append(q,lab,o,m,row(nx));show();
})();
