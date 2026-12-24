const laD=['Saw','Drill','Paint','Pack','Store'],laF=[[0,1,30],[1,2,20],[2,3,25],[0,4,35],[3,4,15],[0,2,10]];
const laCost=o=>laF.reduce((s,[a,b,f])=>s+f*Math.abs(o.indexOf(a)-o.indexOf(b)),0);
const laBest=()=>{let b=1e9,k=[];const go=(p,r)=>{if(!r.length){const c=laCost(p);if(c<b){b=c;k=[p]}else if(c===b)k.push(p);return}r.forEach((x,i)=>go([...p,x],r.filter((_,j)=>j!==i)))};go([],[0,1,2,3,4]);return[b,k]};
if(typeof document!=='undefined'){
(()=>{let v=80,k=20;const N=['Process','Group','Fixed position','Product'],E=['Machines of one kind stand together. Each order finds its own way.','Cells for families of similar products.','The product stays, everything else comes to it.','Everything in the order of the work.'],P=[[0,0],[1,0],[0,1],[1,1]],m=say(),pic=svg(440,300,'Volume and variety with four layouts');
  function draw(){const q=(v>50?1:0),r=(k>50?0:1),i=P.findIndex(p=>p[0]===q&&p[1]===r);pic.replaceChildren();P.forEach(([a,b],j)=>pic.append(S('rect',{x:44+a*194,y:10+b*122,width:188,height:116,rx:6,class:j===i?'f-o':'f-b',style:`fill-opacity:${j===i?.35:.12}`}),S('text',{x:138+a*194,y:40+b*122,class:'lab','text-anchor':'middle'},N[j])));pic.append(S('circle',{cx:44+v/100*382,cy:248-k/100*238,r:8,class:'f-o'}),S('text',{x:235,y:276,class:'lab','text-anchor':'middle'},'volume'),S('text',{x:26,y:130,class:'lab','text-anchor':'middle',transform:'rotate(-90 26 130)'},'variety'));m.textContent=N[i]+' layout. '+E[i]}
  body('d-quad').append(pic,m,slider('Volume',5,95,5,v,x=>x<35?'low':x>65?'high':'medium',x=>{v=x;draw()}),slider('Variety',5,95,5,k,x=>x<35?'low':x>65?'high':'medium',x=>{k=x;draw()}));draw()})();
(()=>{let n=6,a=.97;const m=say(),pic=svg(440,120,'Machines in a row');
  function draw(){const w=400/n;pic.replaceChildren();for(let i=0;i<n;i++){pic.append(S('rect',{x:20+i*w+2,y:30,width:w-6,height:44,rx:4,class:'f-b',style:'fill-opacity:.55'}));if(i<n-1)pic.append(S('path',{d:`M${20+(i+1)*w-4} 52h6`,class:'ln'}))}pic.append(S('rect',{x:20,y:92,width:400,height:12,class:'gc',style:'fill-opacity:.35'}),S('rect',{x:20,y:92,width:400*a**n,height:12,class:'f-g'}));m.textContent=`Each machine runs ${(100*a).toFixed(0)} % of the time. All ${n} run together only ${(100*a**n).toFixed(0)} % of the time.`}
  body('d-stop').append(pic,m,slider('Machines',1,20,1,n,String,v=>{n=v;draw()}),slider('Each runs',.9,.99,.01,a,v=>(100*v).toFixed(0)+' %',v=>{a=v;draw()}));draw()})();
(()=>{let o=[1,3,0,2,4],s=-1;const m=say(),bs=row(),pic=svg(440,170,'Departments in a row and the trips between them'),B=laBest();
  function draw(){pic.replaceChildren();laF.forEach(([a,b,f])=>{const x=46+o.indexOf(a)*87,y=46+o.indexOf(b)*87,h=Math.abs(x-y)*.42;pic.append(S('path',{d:`M${x} 160Q${(x+y)/2} ${160-h*1.9} ${y} 160`,class:'c-b',style:`stroke-width:${f/5};stroke-opacity:.45`}))});
    bs.replaceChildren(...o.map((d,i)=>{const b=btn(laD[d],()=>{if(s<0)s=i;else{[o[s],o[i]]=[o[i],o[s]];s=-1}draw()},s===i?'btn':'btn quiet');b.style.flex='1 1 0';b.style.padding='10px 2px';b.style.minWidth='0';return b}));bs.style.flexWrap='nowrap';bs.style.gap='4px';
    const c=laCost(o);m.textContent=s>=0?`Now choose the place to swap ${laD[o[s]]} with.`:`Trips times distance: ${c}. `+(c===B[0]?'It cannot be done better.':`The best order needs ${B[0]}.`)}
  body('d-place').append(pic,bs,m);draw()})();
const K=['Product','Process','Group','Fixed'];
vQuiz('d-case',[
 ['A shipyard builds one ferry a year.',K,3,'Nobody pushes a ferry from hall to hall.'],
 ['One machine burns out, and the whole plant stands still.',K,0,'A line is only as reliable as all of its machines together.'],
 ['A hospital with departments for eyes, children and cancer.',K,1,'Sorted by skill. Each patient has a way of his own.'],
 ['Fifteen telephones that share most of their parts.',K,2,'Much volume and much variety, but in one family.'],
 ['A bottling plant for one kind of water.',K,0,'Huge volume, no variety.'],
 ['A workshop makes three gears today and one shaft tomorrow.',K,1,'Little volume, much variety.'],
 ['A sandwich counter where each person adds one thing.',K,0,'The order of the work is the order of the counter.'],
 ['Here a foreman can be a specialist for one kind of machine.',K,1,'Only here do equal machines stand together.']],'Which layout is it?','Think of how much, how different, and whether the product can move.');
}
if(typeof module!=='undefined')module.exports={laCost,laBest};
