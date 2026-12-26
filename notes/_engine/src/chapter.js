/* cheat sheet, mind map */
(()=>{
  const cover=(btn,items,words)=>{if(!btn)return;btn.addEventListener('click',()=>{const h=btn.getAttribute('aria-pressed')!=='true';btn.setAttribute('aria-pressed',h);btn.textContent=words[h?1:0];items.forEach(x=>x.classList.toggle('cov',h))});
    items.forEach(x=>x.addEventListener('click',e=>{if(x.classList.contains('cov')){e.preventDefault();e.stopPropagation();x.classList.remove('cov')}},true))};
  cover($('#chide'),$$('.csr'),$('#chide')?[$('#chide').textContent,$('#chide').textContent.replace('Hide','Show')]:[]);cover($('#mhide'),$$('.mb li'),['Hide the leaves','Show the leaves']);
  $$('[data-print]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.print.split(' ').map(x=>'only-'+x);document.body.classList.add(...k);const off=()=>{document.body.classList.remove(...k);removeEventListener('afterprint',off);draw()};addEventListener('afterprint',off);draw();print()}));
  const mm=$('.mm'),sv=$('.mlines');
  function draw(){if(!mm)return;const o=mm.getBoundingClientRect(),h=$('.hub',mm).getBoundingClientRect();sv.setAttribute('viewBox',`0 0 ${o.width} ${o.height}`);sv.replaceChildren();if(getComputedStyle(sv).display==='none')return;
    const curve=(x1,y1,x2,y2,c,w)=>{const m=(x1+x2)/2;sv.append(S('path',{d:`M${x1-o.left} ${y1-o.top}C${m-o.left} ${y1-o.top} ${m-o.left} ${y2-o.top} ${x2-o.left} ${y2-o.top}`,class:c,'stroke-width':w}))};
    $$('.mb',mm).forEach(b=>{const L=!!b.closest('.l'),c='m'+b.className.match(/b(\d)/)[0],t=$('.mt',b).getBoundingClientRect(),ty=t.top+t.height/2;
      curve(L?h.left+4:h.right-4,h.top+h.height/2,L?t.right:t.left,ty,c,3);$$('li',b).forEach(l=>{const r=l.getBoundingClientRect();curve(L?t.left:t.right,ty,L?r.right:r.left,r.top+r.height/2,c,1.6)})})}
  if(mm){draw();new ResizeObserver(draw).observe(mm);if(document.fonts)document.fonts.ready.then(draw)}
})();

/* questions */
(()=>{
  const all=$$('.qz'),qs=$$('#quiz .qz'),end=$('#qend');let v=0,state=new Map();
  const read=t=>{t=t.trim().replace(/−/g,'-').replace(/\s+/g,'');if(/^-?\d+,\d+$/.test(t))t=t.replace(',','.');const f=t.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/);if(f)return f[1]/f[2];const p=t.match(/^(-?\d*\.?\d+)%$/);if(p)return p[1]/100;return/^-?(\d+\.?\d*|\.\d+)$/.test(t)?+t:NaN};
  const show=(f,ok,t)=>{const b=$('.fb',f);if(t&&t.includes('\u241f'))t=t.split('\u241f')[hindi()?1:0];b.className='fb '+(ok?'good':'bad');b.replaceChildren(el('b',{text:ok?'Correct. ':'Not yet. '}),t)};
  const mark=(q,ok,help)=>{const s=state.get(q)||{};if(s.first===undefined)s.first=ok&&!help;if(ok||help==='sol')s.done=true;state.set(q,s);q.classList.toggle('ok',!!ok);if(ok)q.dispatchEvent(new CustomEvent('solved',{bubbles:true}));q.classList.toggle('no',!ok&&help!=='sol');if(s.done&&!q.classList.contains('in'))finish()};
  function finish(){if(qs.some(q=>!(state.get(q)||{}).done))return;const miss=qs.filter(q=>!state.get(q).first),n=qs.length-miss.length;end.replaceChildren(el('p',{text:`You answered ${n} of ${qs.length} correctly at the first try, without help.`}));
    if(miss.length){const p=el('p',{text:'Read these parts again: '});miss.forEach((q,i)=>{if(i)p.append(', ');p.append(el('a',{href:q.dataset.link.includes(':')?ROOT+q.dataset.link.replace(':',EXT+'#'):'#'+q.dataset.link,text:q.dataset.topic.replace(/^[A-Z](?=[a-z ])/,c=>c.toLowerCase())}))});p.append('.');end.append(p)}else end.append(el('p',{text:'Nothing to revise here.'}))}
  all.forEach(q=>{const fs=$$('.var',q);fs.forEach(f=>{
    const hint=$('.hintt',f),sol=$('.sol',f),sb=$('.solb',f);
    $('.hintb',f).addEventListener('click',()=>{hint.hidden=false;const s=state.get(q)||{};if(s.first===undefined)s.first=false;state.set(q,s)});
    sb.addEventListener('click',()=>{sol.hidden=!sol.hidden;sb.textContent=sol.hidden?'Show solution':'Hide solution';if(!sol.hidden&&!(state.get(q)||{}).done)mark(q,false,'sol')});
    f.addEventListener('submit',e=>{e.preventDefault();
      if(q.dataset.type==='num'){const i=$('input',f),x=read(i.value);if(Number.isNaN(x)){i.setAttribute('aria-invalid','true');const b=$('.fb',f);b.className='fb bad';b.textContent='Enter a number, such as 0.25 or 1/4.';i.focus();return}
        const a=+i.dataset.a,t=+i.dataset.tol,ok=Math.abs(x-a)<=t;i.setAttribute('aria-invalid',!ok);let m='';
        if(!ok){const w=JSON.parse(i.dataset.w).find(([y])=>Math.abs(x-y)<=t);m=w?w[1]:Math.abs(x-a)<=.02?'Very close. Check your rounding.':'Check your calculation or open the hint.'}else m='Open the solution to compare your steps.';show(f,ok,m);mark(q,ok);return}
      const o=$$('.opt',f),I=o.map(l=>$('input',l));o.forEach(l=>l.classList.remove('right','wrong'));
      if(!I.some(i=>i.checked)){const b=$('.fb',f);b.className='fb bad';b.textContent=q.dataset.type==='mc'?'Choose an answer first.':'Tick at least one box.';return}
      if(q.dataset.type==='mc'){const k=I.findIndex(i=>i.checked),ok=I[k].dataset.ok==='1';o[k].classList.add(ok?'right':'wrong');show(f,ok,I[k].dataset.m);mark(q,ok)}
      else{const miss=I.filter(i=>i.dataset.ok==='1'&&!i.checked).length,extra=I.filter(i=>i.dataset.ok!=='1'&&i.checked).length,ok=!miss&&!extra;
        show(f,ok,ok?'Open the solution to compare your reasons.':extra&&miss?'One of your ticks does not belong, and one is missing.':extra?'At least one of your ticks does not belong.':'What you ticked is right, but something is missing.');mark(q,ok)}})})});
  const reset=(q,k)=>{state.delete(q);q.classList.remove('ok','no');$$('.var',q).forEach((f,i,a)=>{f.reset();f.hidden=i!==k%a.length;$('.hintt',f).hidden=$('.sol',f).hidden=true;$('.solb',f).textContent='Show solution';const b=$('.fb',f);b.className='fb';b.replaceChildren();$$('.opt',f).forEach(l=>l.classList.remove('right','wrong'));$$('[aria-invalid]',f).forEach(i=>i.removeAttribute('aria-invalid'))})};
  all.forEach(q=>$$('.newb',q).forEach((b,i,a)=>b.addEventListener('click',()=>{reset(q,i+1);a[(i+1)%a.length].focus()})));
  $('#qagain')?.addEventListener('click',()=>{v++;end.replaceChildren();qs.forEach(q=>reset(q,v));$('#check').scrollIntoView()});
})();

/* contents */
(()=>{
  const nav=$('#toc'),tree=$('#tree'),links=$$('.cur .sec a',tree),map=new Map(links.map(a=>[a.hash.slice(1),a])),heads=links.map(a=>document.getElementById(a.hash.slice(1))),secs=$$('.cur .sec',tree);
  const open=(s,o)=>{s.classList.toggle('open',o);$('.row a,.row button',s).setAttribute('aria-expanded',o)};
  /* closed parts stay closed on the other pages, except the one you are reading */
  const parts=$$('.part',tree),KP='rl-parts',keep=()=>{try{localStorage.setItem(KP,JSON.stringify(parts.flatMap((p,i)=>p.classList.contains('open')?[]:[i])))}catch(e){}};
  try{JSON.parse(localStorage.getItem(KP)||'[]').forEach(i=>{if(parts[i]&&!$('.cur',parts[i]))open(parts[i],false)})}catch(e){}
  /* the whole row opens and closes its list; opening a section of this chapter also goes to it */
  $$('.tog',tree).forEach(r=>r.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();const s=r.parentElement;
    /* on a phone a tap on the name goes there and closes the contents, the arrow opens the list */
    if(innerWidth<1080&&s.classList.contains('sec')){const to=!e.target.closest('.tw');open(s,to||!s.classList.contains('open'));if(to){close();location.hash='';location.hash=$('a',r).hash}return}
    const o=!s.classList.contains('open');open(s,o);if(s.classList.contains('part'))keep();if(o&&s.classList.contains('sec'))location.hash=$('a',r).hash}));
  /* while reading, only the highlight changes: nothing opens, closes or scrolls by itself */
  let tick=false,cur=null;
  const spy=()=>{tick=false;const past=scrollY>150;$('.where').hidden=!past;document.body.classList.toggle('past',past);$('.rp').style.transform=`scaleX(${Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))})`;const H=heads.filter(h=>h.offsetParent);let c=H[0];for(const h of H)if(h.getBoundingClientRect().top<140)c=h;if(!c){if(cur){cur.removeAttribute('aria-current');cur=null;secs.forEach(s=>s.classList.remove('here'))}return}const a=map.get(c.id);if(a===cur)return;cur=a;links.forEach(x=>x.removeAttribute('aria-current'));a.setAttribute('aria-current','true');const sh=$('.row a',a.closest('.sec'));$('.where span').textContent=sh.firstChild.textContent;try{localStorage.setItem('rl-last',JSON.stringify([document.body.dataset.chapter,$('h1').textContent,c.id,a.textContent]))}catch(e){}const ns=a.closest('.sec');secs.forEach(s=>s.classList.toggle('here',s===ns))};
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(spy)}},{passive:true});
  /* going to another chapter keeps the clicked line where it was */
  const mark=a=>{try{sessionStorage.setItem('rl-side',JSON.stringify([a.getAttribute('href'),a.getBoundingClientRect().top]))}catch(e){}};
  $$('a',tree).forEach(a=>{if(a.getAttribute('href')[0]!=='#')a.addEventListener('click',()=>mark(a))});
  const first=()=>{const h=location.hash.slice(1),a=map.get(h);if(a){const s=a.closest('.sec');if($('.tw',s))open(s,true)}else if(!h&&secs[0]&&$('.tw',secs[0]))open(secs[0],true);
    let m=null;try{m=JSON.parse(sessionStorage.getItem('rl-side'));sessionStorage.removeItem('rl-side')}catch(e){}
    const file=ROOT+document.body.dataset.chapter+EXT,own=$('.cur>.row a',tree);
    if(m&&m[0].split('#')[0]===file){const t=map.get(m[0].split('#')[1])||own;if(t)nav.scrollTop+=t.getBoundingClientRect().top-m[1]}
    else if(own){const r=own.getBoundingClientRect(),n=nav.getBoundingClientRect();if(innerWidth>=1080&&r.bottom>n.bottom-120)nav.scrollTop+=r.top-n.top-90}};
  spy();first();
  const tb=$('#menu'),mainEl=$('main'),lab=o=>{tb.setAttribute('aria-expanded',o);$('span',tb).textContent=o?'Close':'Contents';mainEl.inert=o},close=()=>{document.body.classList.remove('nav');lab(false)};addEventListener('resize',()=>{if(innerWidth>=1080&&document.body.classList.contains('nav'))close()});
  tb.addEventListener('click',()=>{const o=document.body.classList.toggle('nav');lab(o);if(o){const c=$('.cur .here',tree)||$('.cur',tree);if(c)nav.scrollTop+=c.getBoundingClientRect().top-160}});nav.addEventListener('click',e=>{if(e.target.closest('a')&&!e.target.closest('.tog'))close()});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('nav')){close();tb.focus()}});
  /* search: every heading with the text that belongs to it */
  const box=$('#find'),hits=$('#hits'),idx=heads.map(h=>{const parts=[];let n=h.tagName==='SECTION'?h.firstElementChild:h.nextElementSibling;const name=h.tagName==='SECTION'?$('h2',h).textContent:h.textContent;
    for(;n&&n.tagName!=='H3';n=n.nextElementSibling)if(!n.matches('.qz,#quiz')){const c=n.cloneNode(true);$$('mjx-container',c).forEach(x=>x.replaceWith('…'));$$('svg,button,input,.sl',c).forEach(x=>x.remove());$$('td,th,li,p,h4,dt,dd,.frow>span',c).forEach(x=>x.append(' '));parts.push(c.textContent)}return{id:h.id,name:name.replace(/\s+/g,' '),text:parts.join(' ').replace(/\s+/g,' ')}});
  box.addEventListener('input',()=>{const q=box.value.trim().toLowerCase();hits.hidden=!q;tree.hidden=!!q;if(!q)return;
    const oth=OTHER.flatMap(([f,c,l])=>[...(c.toLowerCase().includes(q)?[[ROOT+f+EXT,c,'']]:[]),...l.filter(z=>z[1].toLowerCase().includes(q)).map(z=>[ROOT+f+EXT+'#'+z[0],z[1],c])]);const inName=idx.filter(x=>x.name.toLowerCase().includes(q)),inText=idx.filter(x=>!inName.includes(x)&&x.text.toLowerCase().includes(q));
    const item=(x,snip)=>{const a=el('a',{href:'#'+x.id},el('b',{text:x.name}));if(snip){const i=x.text.toLowerCase().indexOf(q),s=Math.max(0,x.text.lastIndexOf(' ',Math.max(0,i-28))+1);a.append(el('span',{},(s?'…':'')+x.text.slice(s,i),el('mark',{text:x.text.slice(i,i+q.length)}),x.text.slice(i+q.length,i+q.length+42)+'…'))}return a};
    const own=[...inName.map(x=>item(x)),...inText.map(x=>item(x,true))];hits.replaceChildren(...(own.length?[el('p',{class:'grp',text:'This chapter'}),...own]:[]),...(oth.length?[el('p',{class:'grp',text:'Other chapters'}),...oth.map(([h,t,c])=>{const a=el('a',{href:h},el('b',{text:t}));if(c)a.append(el('span',{text:c}));return a})]:[]));if(!hits.childNodes.length)hits.append(el('p',{text:'Nothing found. Try a shorter word.'}))});
  box.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.value){e.stopPropagation();box.value='';box.dispatchEvent(new Event('input'))}else if(e.key==='Enter'){const a=$('a',hits);if(a&&!hits.hidden)a.click()}});
  addEventListener('keydown',e=>{if(e.key==='/'&&!e.target.matches('input')){e.preventDefault();if(innerWidth<1080&&!document.body.classList.contains('nav'))tb.click();box.focus()}});
  /* ticks for solved sections, kept in this browser */
  const K='rl-solved-'+document.body.dataset.chapter,qs=$$('.qz'),name=q=>$('input',q).id||$('input',q).name;let done=new Set();try{done=new Set(JSON.parse(localStorage.getItem(K)||'[]'))}catch(e){}
  const bar=el('p',{class:'pg qp',role:'status'});$('#quiz')?.before(bar);
  const paint=()=>{let any=false;secs.forEach(s=>{const S0=document.getElementById($('a',s).hash.slice(1)),q=$$('.qz',S0),ok=q.length>0&&q.every(x=>done.has(name(x)));any=any||ok;s.classList.toggle('solved',ok);let t=$('.row .sr',s);if(ok&&!t)$('.row a',s).append(el('span',{class:'sr',text:', all questions solved'}));else if(!ok&&t)t.remove()});$('#prog').hidden=!any;const z=$$('#quiz .qz'),k=z.filter(x=>done.has(name(x))).length;bar.hidden=!k;bar.replaceChildren(el('i',{'aria-hidden':'true',style:`--p:${k/z.length}`}),`${k} of ${z.length} questions solved`)};
  document.addEventListener('solved',e=>{done.add(name(e.target));try{localStorage.setItem(K,JSON.stringify([...done]))}catch(x){}paint()});
  $('#clear').addEventListener('click',()=>{done.clear();try{localStorage.removeItem(K)}catch(e){}paint()});paint();
})();

/* formulas shrink a little to fit narrow screens; what is still too wide can be scrolled, also with the keyboard */
(()=>{
  const B=$$('main mjx-container[display=true],main .scroll,main .fig,main .csf,main .opt>span:not(.mml),main .frow>div'),W=new Map(),isM=b=>b.matches('mjx-container');
  const edge=b=>b.classList.toggle('more-r',b.scrollWidth-b.clientWidth-b.scrollLeft>3);
  const fit=L=>{L=L.filter(b=>b.clientWidth&&W.get(b)!==b.clientWidth);if(!L.length)return;const M=L.map(b=>isM(b)?b:b.matches('.csf')?$('mjx-container',b):null);M.forEach(m=>{if(m)m.style.fontSize=''});
    const R=L.map((b,i)=>M[i]?Math.min(1,(b.clientWidth-1)/$('svg',M[i]).getBoundingClientRect().width):1);L.forEach((b,i)=>{W.set(b,b.clientWidth);if(R[i]<1)M[i].style.fontSize=(R[i]>=.64?R[i]*.995:.86)*100+'%'});
    L.forEach(b=>{const o=b.scrollWidth-b.clientWidth>3;if(o&&!b.matches('.opt>span')){b.tabIndex=0;if(!isM(b)){b.setAttribute('role','group');b.setAttribute('aria-label',b.matches('.scroll')?'Table, can be scrolled sideways':'Can be scrolled sideways')}}else if(b.tabIndex===0){b.removeAttribute('tabindex');b.removeAttribute('role');b.removeAttribute('aria-label')}edge(b)})};
  // long formulas inside a line of text, on very narrow screens
  const I=$$('main p mjx-container,main li mjx-container').filter(m=>!m.matches('[display=true],.opt *,.csf *,.scroll *'));let iw=0;
  const line=()=>{if(innerWidth===iw||innerWidth>460&&!iw)return;iw=innerWidth;I.forEach(m=>m.style.fontSize='');const R=I.map(m=>{const p=m.closest('p,li'),w=m.getBoundingClientRect().width;return w?(p.getBoundingClientRect().right-p.getBoundingClientRect().left-(m.closest('li')===p?2:0))/w:1});I.forEach((m,i)=>{if(R[i]<1)m.style.fontSize=Math.max(.7,R[i]*.99)*100+'%'})};line();addEventListener('resize',line);
  /* formulas inside a closed solution have no width: measure again when something opens */
  const again=()=>requestAnimationFrame(()=>{if(innerWidth>460)return;iw=0;line()});document.addEventListener('toggle',again,true);$('main').addEventListener('click',e=>{if(e.target.closest('.solb,.hintb,.newb,form button'))again()});
  const ro=new ResizeObserver(e=>fit(e.map(x=>x.target)));B.forEach(b=>{ro.observe(b);b.addEventListener('scroll',()=>edge(b),{passive:true})});
})();
