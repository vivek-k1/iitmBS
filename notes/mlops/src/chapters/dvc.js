/* MD5, as DVC uses it */
const md5=str=>{const b=[...new TextEncoder().encode(str)],n=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let i=0;i<8;i++)b.push(i<4?(n>>>(8*i))&255:0);
  const s=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21],K=Array.from({length:64},(_,i)=>Math.floor(Math.abs(Math.sin(i+1))*2**32)>>>0);let a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;
  for(let o=0;o<b.length;o+=64){const M=Array.from({length:16},(_,i)=>b[o+4*i]|b[o+4*i+1]<<8|b[o+4*i+2]<<16|b[o+4*i+3]<<24);let A=a0,B=b0,C=c0,D=d0;
    for(let i=0;i<64;i++){let F,g;if(i<16){F=B&C|~B&D;g=i}else if(i<32){F=D&B|~D&C;g=(5*i+1)%16}else if(i<48){F=B^C^D;g=(3*i+5)%16}else{F=C^(B|~D);g=7*i%16}
      F=(F+A+K[i]+M[g])|0;A=D;D=C;C=B;const r=s[(i>>4)*4+i%4];B=(B+(F<<r|F>>>(32-r)))|0}
    a0=(a0+A)|0;b0=(b0+B)|0;c0=(c0+C)|0;d0=(d0+D)|0}
  return[a0,b0,c0,d0].map(x=>[0,8,16,24].map(k=>((x>>>k)&255).toString(16).padStart(2,'0')).join('')).join('')};

/* the hash of an editable file */
(()=>{
  const T='length,width,species\n5.1,3.5,setosa\n6.2,2.9,versicolor',h0=md5(T);const m=say(),out=el('p',{style:'font-family:"Plex Mono",monospace;font-size:15px;overflow-wrap:anywhere;margin:14px 0 4px'}),path=el('p',{class:'hint'});
  const ta=el('textarea',{id:'hashin',rows:4,spellcheck:'false',style:'width:100%;max-width:30em;font:400 15px/1.5 "Plex Mono",monospace;padding:10px 12px;border:1.5px solid var(--mut);border-radius:var(--rad);background:var(--bg);color:var(--ink)',on:{input:draw}});ta.value=T;
  function draw(){const h=md5(ta.value);out.replaceChildren(...[...h].map((c,i)=>el('span',{text:c,style:c===h0[i]?'':'color:var(--o);font-weight:600'})));path.textContent=`Stored as files/md5/${h.slice(0,2)}/${h.slice(2)}`;path.style.overflowWrap='anywhere';
    const d=[...h].filter((c,i)=>c!==h0[i]).length;m.textContent=h===h0?'This is the original content, so this is the original hash.':`${d} of 32 characters differ from the original hash. DVC treats this as a new version and stores the whole file again.`}
  body('d-hash').append(el('p',{class:'lab'},el('label',{for:'hashin',text:'Content of the file'})),ta,out,path,m,row(btn('Change one digit',()=>{ta.value=T.replace('5.1','5.2');draw()}),btn('Original',()=>{ta.value=T;draw()},'btn quiet')));draw();
})();

/* data and pointer on their way */
(()=>{
  const rows=v=>`version ${v}, ${100+50*v} rows`;let s;const m=say(),tb=el('tbody');
  const init=()=>{s={data:1,ptr:0,commit:0,cache:new Set,remote:new Set,hub:0}};
  const list=x=>x.size?[...x].sort().map(v=>'version '+v).join(', '):'empty';
  function draw(){const R=[['Your folder: data',rows(s.data),s.ptr===s.data],['Your folder: pointer',s.ptr?'version '+s.ptr:'none',s.ptr===s.data],['Local Git history',s.commit?'pointer to version '+s.commit:'no pointer',s.commit===s.data],['DVC cache on your disk',list(s.cache),s.cache.has(s.data)],['GitHub',s.hub?'pointer to version '+s.hub:'no pointer',s.hub===s.data],['DVC remote (bucket)',list(s.remote),s.remote.has(s.data)]];
    tb.replaceChildren(...R.map(([a,b,ok],i)=>el('tr',{},el('td',{text:a}),el('td',{text:b,style:ok?'color:var(--b);font-weight:600':i?'color:var(--o);font-weight:600':''}))))}
  const act={
   change(){s.data++;return`The file now has ${100+50*s.data} rows. Nothing else knows about it yet.`},
   add(){if(s.ptr===s.data)return'Nothing changed since the last dvc add.';s.ptr=s.data;s.cache.add(s.data);return`Version ${s.data} is in the cache, and the pointer names it.`},
   commit(){if(!s.ptr)return'There is no pointer to commit yet. Run dvc add first, so that Git gets the pointer and not the data.';if(s.commit===s.ptr)return s.ptr!==s.data?'Nothing to commit. The data changed, but the pointer did not. Run dvc add first.':'Nothing to commit.';s.commit=s.ptr;return`Your local history now points to version ${s.commit}.`},
   push(){const n=[...s.cache].filter(v=>v===s.ptr&&!s.remote.has(v));n.forEach(v=>s.remote.add(v));return n.length?`Version ${n[0]} is uploaded to the bucket.`:'Everything the pointer names is already in the bucket.'},
   gpush(){if(!s.commit)return'There is no commit to push.';if(s.hub===s.commit)return'Everything is up to date.';s.hub=s.commit;return`GitHub now has the pointer to version ${s.hub}. `+(s.remote.has(s.hub)?'':'The data itself is not in the bucket.')},
   clone(){return!s.hub?'Your colleague finds no pointer on GitHub, so there is no data to pull.':!s.remote.has(s.hub)?`Your colleague gets the pointer to version ${s.hub}, but the bucket does not have it: "Checkout failed". Somebody forgot dvc push.`:s.hub!==s.data?`Your colleague gets version ${s.hub} with ${100+50*s.hub} rows. You have version ${s.data}. Nobody sees an error.`:`Your colleague gets version ${s.hub} with ${100+50*s.hub} rows, the same as you.`}};
  const B=(t,k,c)=>btn(t,()=>{m.textContent=act[k]();draw()},c);
  body('d-places').append(el('div',{},el('table',{style:'min-width:0;width:100%'},el('thead',{},el('tr',{},el('th',{text:'Place'}),el('th',{text:'Holds'}))),tb)),m,row(B('Change the data','change','btn quiet'),B('dvc add','add'),B('git commit','commit'),B('dvc push','push'),B('git push','gpush')),row(B('Fresh clone and dvc pull','clone','btn quiet'),btn('Start again',()=>{init();draw();m.textContent='A new data file with 150 rows. Blue means up to date with it.'},'btn quiet')));
  init();draw();m.textContent='A new data file with 150 rows. Blue means up to date with it.';
})();

/* back to an old version */
(()=>{
  let g=2,d=2;const m=say(),tb=el('tbody');
  function draw(t){tb.replaceChildren(...[['Code','version '+g],['Pointer','version '+g],['Data',`version ${d}, ${100+50*d} rows`]].map(([a,b],i)=>el('tr',{},el('td',{text:a}),el('td',{text:b,style:i===2&&d!==g?'color:var(--o);font-weight:600':'color:var(--b);font-weight:600'}))));m.textContent=t}
  const why=()=>d===g?`Code, pointer and data are all version ${g}.`:`Code and pointer are version ${g}, but the data still has the ${100+50*d} rows of version ${d}. A model trained now belongs to no version.`;
  body('d-back').append(el('div',{},el('table',{style:'min-width:0;width:100%'},el('thead',{},el('tr',{},el('th',{text:'In your folder'}),el('th',{text:'State'}))),tb)),m,row(btn('git checkout v1',()=>{g=1;draw(why())}),btn('git checkout v2',()=>{g=2;draw(why())}),btn('dvc checkout',()=>{const c=d!==g;d=g;draw(c?`DVC read the pointer and put version ${g} in place. `+why():'The data already fits the pointer.')}),btn('dvc status',()=>draw(d===g?'Data and pipelines are up to date.':'modified: data/iris.csv. The data does not fit the pointer.'),'btn quiet')));
  draw('You are on version 2. Go back to version 1.');
})();

/* which steps does dvc repro run? */
(()=>{
  const st=['prepare','train','evaluate'],C=[['New rows in the raw data',[1,1,1],'The raw data feeds prepare, its output changes, and so does everything after it.'],['A comment in prepare.py',[1,0,0],'The script changed, so prepare runs. Its output is the same as before, so the later steps are skipped.'],['max_depth from 3 to 5',[0,1,1],'Only train reads this setting. The new model then goes to evaluate.'],['A new metric in evaluate.py',[0,0,1],'Data and model are untouched.'],['Nothing',[0,0,0],'All hashes match those in dvc.lock.']];
  let c=0,on=[0,0,0],shown=false;const m=say(),pic=svg(620,96,'Three steps of a pipeline'),box=el('div',{class:'ctl'});
  const cb=st.map((t,i)=>{const id='rp'+i,k=el('input',{type:'checkbox',id,style:'width:20px;height:20px',on:{change:()=>{on[i]=+k.checked}}});box.append(el('label',{for:id,style:'display:inline-flex;gap:8px;align-items:center;min-height:42px;padding-right:12px;font-size:15px'},k,t));return k});
  function draw(){pic.replaceChildren(...st.flatMap((t,i)=>{const x=20+i*210,r=shown&&C[c][1][i];const a=[S('rect',{x,y:22,width:160,height:46,rx:8,class:shown?(r?'f-o':'f-m'):'f-b',opacity:shown&&!r?.45:.9}),S('text',{x:x+80,y:50,'text-anchor':'middle',class:'lab strong',style:'fill:var(--bg)'},t+(shown?(r?': runs':': skipped'):''))];if(i<2)a.push(S('path',{d:`M${x+164} 45H${x+204}`,class:'axis','marker-end':'url(#ah)'}));return a}))}
  const reset=()=>{shown=false;on=[0,0,0];cb.forEach(k=>k.checked=false);draw();m.textContent='Which steps will run? Tick them and press Check.'};
  body('d-repro').append(row(choice('What changed',C.map(([t],i)=>[t,i]),c,v=>{c=v;reset()})),pic,box,m,row(btn('Check',()=>{shown=true;draw();const ok=on.every((v,i)=>v===C[c][1][i]);m.textContent=(ok?'Right. ':'Not quite. ')+C[c][2]})));reset();
})();
