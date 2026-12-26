/* the page Interview: a round of questions, the list of all questions, first sentences and small projects */
(()=>{const box=$('#iv');if(!box)return;
  const KEY='rl-interview';let mark={};try{mark=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(mark))}catch(e){}};
  const Q=$$('.ivq',box).map(d=>({d,id:d.id,q:$('.ivt',d),a:$('.iva',d),s:d.closest('section')})),topics=[...new Set(Q.map(x=>x.s))].map(s=>({id:s.id,t:$('h2',s).textContent}));
  /* four views */
  const tabs=$$('.ivtabs button',box),views=$$('.ivv',box);
  const show=(v,focus)=>{tabs.forEach(b=>{const on=b.dataset.v===v;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus()});views.forEach(x=>x.hidden=x.dataset.v!==v);dispatchEvent(new Event('scroll'))};
  tabs.forEach((b,i)=>{b.addEventListener('click',()=>show(b.dataset.v));b.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;e.preventDefault();show(tabs[(i+k+tabs.length)%tabs.length].dataset.v,true)})});
  /* marks in the list */
  const paint=()=>Q.forEach(x=>{const m=mark[x.id],s=$('.ivm',x.d);x.d.dataset.m=m||'';s.textContent=m==='yes'?'Ready':m==='no'?'Practise again':''});
  const only=$('#ivonly'),none=$('#ivnone');only.addEventListener('change',()=>filter());
  const filter=()=>{const v=only.value;let n=0;Q.forEach(x=>{const m=mark[x.id]||'',ok=!v||(v==='new'?!m:m===v);x.d.hidden=!ok;n+=ok});$$('.ivv[data-v=all] section',box).forEach(s=>s.hidden=!$('.ivq:not([hidden])',s));none.hidden=!!n};
  $$('.ivq .ivb',box).forEach(b=>b.addEventListener('click',()=>{const d=b.closest('.ivq');mark[d.id]=b.dataset.m;save();paint()}));
  /* a round of five */
  const N=5,stage=$('#ivstage'),sel=$('#ivtopic');topics.forEach(t=>sel.append(el('option',{value:t.id,text:t.t})));
  let R=[],at=0,out=[],timer=0,last=[];
  const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const start=focus=>{const P=Q.filter(x=>!sel.value||x.s.id===sel.value),w=x=>(last.includes(x)?3:0)+(mark[x.id]==='yes'?2:mark[x.id]==='no'?0:1);R=mix(P).sort((a,b)=>w(a)-w(b)).slice(0,N);R=mix(R);last=R;at=0;out=[];ask(focus)};
  const dots=()=>el('ol',{class:'ivdots','aria-label':`Question ${Math.min(at+1,R.length)} of ${R.length}`},...R.map((x,i)=>el('li',{class:out[i]?out[i]:i===at?'now':''})));
  const copy=(n,c)=>{const e=el('div',{class:c});e.append(...[...n.cloneNode(true).childNodes]);$$('[id]',e).forEach(z=>z.id.startsWith('MJX')||z.removeAttribute('id'));return e};
  const name=x=>$('h2',x.s).textContent;
  function ask(focus){clearInterval(timer);const x=R[at],h=copy(x.q,'ivbig'),ans=el('div',{class:'ivans',tabindex:-1,hidden:''}),foot=row(),clock=el('div',{class:'ivclock',hidden:''},el('i'),el('span'));
    h.setAttribute('role','heading');h.setAttribute('aria-level','3');h.tabIndex=-1;
    const tick=btn('Start the clock',()=>{tick.remove();clock.hidden=false;const t0=Date.now(),T=60;const go=()=>{const s=Math.floor((Date.now()-t0)/1000);$('i',clock).style.width=Math.min(100,s/T*100)+'%';clock.classList.toggle('late',s>T);$('span',clock).textContent=s<=T?`${s} s`:`${s} s: come to the point`};go();timer=setInterval(go,250)},'btn quiet');
    const judge=(m)=>{mark[x.id]=m;save();paint();out[at]=m;at++;at<R.length?ask(true):end()};
    const open=btn('Show a strong answer',()=>{clearInterval(timer);tick.remove();ans.hidden=false;foot.replaceChildren(btn('I had the main points',()=>judge('yes')),btn('Practise again',()=>judge('no'),'btn quiet'));ans.focus({preventScroll:true});const r=stage.getBoundingClientRect();if(r.bottom>innerHeight)stage.scrollIntoView({block:r.height>innerHeight-90?'start':'end'})});
    ans.append(el('h4',{text:'A strong answer'}),...copy(x.a,'').childNodes,el('p',{class:'ivfrom'},el('a',{href:$('.ivh a',x.s).getAttribute('href'),text:'Read the chapter'})));
    foot.append(open,tick);stage.replaceChildren(el('div',{class:'ivtop'},el('span',{text:name(x)}),dots()),h,clock,ans,foot);if(focus)h.focus({preventScroll:true})}
  function end(){const no=R.filter((x,i)=>out[i]==='no'),h=el('div',{class:'ivbig',role:'heading','aria-level':3,tabindex:-1,text:no.length?'Look at these again':'You had the main points every time'});
    stage.replaceChildren(el('div',{class:'ivtop'},el('span',{text:'End of the round'}),dots()),h,no.length?el('ul',{class:'ivagain'},...no.map(x=>el('li',{},el('a',{href:'#'+x.id,on:{click:e=>{e.preventDefault();jump(x.id)}}},copy(x.q,'')),el('small',{text:name(x)})))):el('p',{text:'Try a round on another topic, or practise your first sentences.'}),row(btn('Next round',()=>start(true)),...(no.length?[btn('The same questions again',()=>{R=mix(no);at=0;out=[];ask(true)},'btn quiet')]:[])));h.focus({preventScroll:true})}
  sel.addEventListener('change',()=>start());
  /* a link to a topic or a question opens the list there */
  function jump(id){const n=document.getElementById(id);if(!n||!box.contains(n))return;const v=n.closest('.ivv');if(!v)return;if(v.dataset.v==='all'&&only.value){only.value='';filter()}show(v.dataset.v);if(n.matches('details'))n.open=true;n.scrollIntoView()}
  addEventListener('hashchange',()=>jump(location.hash.slice(1)));$('#toc').addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash.length>1&&a.hash===location.hash)jump(a.hash.slice(1))});
  addEventListener('beforeprint',()=>views.forEach(v=>{v.dataset.h=v.hidden?1:'';v.hidden=v.dataset.v==='mock'}));addEventListener('afterprint',()=>views.forEach(v=>v.hidden=!!v.dataset.h));
  paint();start();show('mock');if(location.hash.length>1)jump(decodeURIComponent(location.hash.slice(1)));
})();
