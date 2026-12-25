'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a)){if(n==='on')for(const[x,f]of Object.entries(v))e.addEventListener(x,f);else if(n==='text')e.textContent=v;else e.setAttribute(n,v)}e.append(...k);return e};
const NS='http://www.w3.org/2000/svg';
const S=(t,a={},txt)=>{const e=document.createElementNS(NS,t);for(const n in a)e.setAttribute(n,a[n]);if(txt!==undefined)e.textContent=txt;return e};
const svg=(w,h,label)=>S('svg',{viewBox:`0 0 ${w} ${h}`,role:'img','aria-label':label});
const neg=(x,d=2)=>{const s=x.toFixed(d);return(/^-0\.?0*$/.test(s)?s.slice(1):s).replace('-','−')};
const btn=(text,f,cls='btn')=>el('button',{type:'button',class:cls,text,on:{click:f}});
let sid=0;
function slider(label,min,max,step,val,fmt,f){const id='s'+(++sid),o=el('output',{for:id,text:fmt(val)});
  const i=el('input',{type:'range',id,min,max,step,value:val,on:{input:()=>{o.textContent=fmt(+i.value);i.setAttribute('aria-valuetext',fmt(+i.value));f(+i.value)}}});
  const w=el('div',{class:'sl'},el('label',{for:id,text:label}),i,o);w.set=v=>{i.value=v;o.textContent=fmt(v)};return w}
const row=(...k)=>el('div',{class:'ctl'},...k);
const say=()=>el('p',{class:'say','aria-live':'polite'});
/* two languages: L gives the text of the language on screen, onLang runs f now and after every switch */
const hindi=()=>document.documentElement.dataset.lang==='hi',L=(en,hi)=>hindi()?hi:en,onLang=f=>{f();addEventListener('notes-lang',f)};
(()=>{const b=$('#lang');if(!b)return;const d=document.documentElement,lab=()=>{b.textContent=hindi()?'English':'Hinglish';b.title=b.ariaLabel=hindi()?'Read in English':'Hinglish mein padho'};
  b.addEventListener('click',()=>{const top=[...document.querySelectorAll('main h2,main h3,main h1')].findLast(h=>h.getBoundingClientRect().top<innerHeight*.4),y=top?top.getBoundingClientRect().top:0;if(hindi())delete d.dataset.lang;else d.dataset.lang='hi';try{localStorage.setItem('iitmbs-notes-lang',hindi()?'hi':'en')}catch(e){}lab();dispatchEvent(new Event('notes-lang'));if(top)scrollBy(0,top.getBoundingClientRect().top-y)});lab()})();
let spare=null;
function gauss(){if(spare!==null){const g=spare;spare=null;return g}let u,v,s;do{u=2*Math.random()-1;v=2*Math.random()-1;s=u*u+v*v}while(s>=1||s===0);const m=Math.sqrt(-2*Math.log(s)/s);spare=v*m;return u*m}
function pick(a){let b=-Infinity,n=0,r=0;for(let i=0;i<a.length;i++){if(a[i]>b){b=a[i];n=1;r=i}else if(a[i]===b&&Math.random()*++n<1)r=i}return r}
const body=id=>$('#'+id+' .body');
const seen=(node,f)=>{const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){clearTimeout(o.t);o.t=setTimeout(()=>{o.disconnect();f()},350)}else clearTimeout(o.t)});o.observe(node)};

/* theme: a small menu with the four themes; other open tabs follow */
(()=>{const d=document.documentElement,th=$('#theme'),T=[['paper','Paper','M12 7v13M12 7C10 5.5 7 5 3 5v13c4 0 7 .5 9 2 2-1.5 5-2 9-2V5c-4 0-7 .5-9 2z'],['light','Light','M12 4V2M12 22v-2M4 12H2M22 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z'],['dark','Dark','M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z'],['pink','Pink','M9.5 12a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M9 6.500a3 3 0 1 1 6 0 3 3 0 1 1-6 0M14 10.500a3 3 0 1 1 6 0 3 3 0 1 1-6 0M12.300 16.500a3 3 0 1 1 6 0 3 3 0 1 1-6 0M5.700 16.500a3 3 0 1 1 6 0 3 3 0 1 1-6 0M4 10.500a3 3 0 1 1 6 0 3 3 0 1 1-6 0']],cur=()=>d.dataset.theme,
  ic=p=>{const s=S('svg',{viewBox:'0 0 24 24',width:20,height:20,'aria-hidden':'true',fill:'none',stroke:'currentColor','stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round'});s.append(S('path',{d:p}));return s},
  lab=()=>{th.replaceChildren(ic(T.find(t=>t[0]===cur())[2]));const m=$('meta[name=theme-color]');if(m)m.content=getComputedStyle(d).getPropertyValue('--pane').trim()};
  let box=null;const shut=f=>{if(!box)return;box.remove();box=null;th.setAttribute('aria-expanded','false');if(f)th.focus()};
  th.title='Colour theme';th.setAttribute('aria-label','Colour theme');th.setAttribute('aria-haspopup','menu');th.setAttribute('aria-expanded','false');
  th.addEventListener('click',()=>{if(box){shut();return}const r=th.getBoundingClientRect();box=el('div',{id:'themes',role:'menu','aria-label':'Colour theme'},...T.map(([k,n,p])=>el('button',{type:'button',role:'menuitemradio','aria-checked':k===cur(),on:{click:()=>{d.dataset.theme=k;try{localStorage.setItem(THEME,k)}catch(e){}lab();shut(true)}}},ic(p),n)));box.style.top=r.bottom+6+'px';box.style.left=Math.max(8,Math.min(r.right-158,innerWidth-166))+'px';document.body.append(box);th.setAttribute('aria-expanded','true');$('[aria-checked=true]',box).focus()});
  addEventListener('mousedown',e=>{if(box&&!box.contains(e.target)&&!th.contains(e.target))shut()});addEventListener('scroll',()=>shut(),{passive:true});
  addEventListener('keydown',e=>{if(!box)return;if(e.key==='Escape'){e.stopPropagation();shut(true)}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const b=$$('button',box),i=b.indexOf(document.activeElement);b[(i+(e.key==='ArrowDown'?1:3))%4].focus()}},true);
  const sync=k=>{if(T.some(t=>t[0]===k)&&k!==cur()){d.dataset.theme=k;lab()}};addEventListener('storage',e=>{if(e.key===THEME)sync(e.newValue)});addEventListener('pageshow',()=>{try{sync(localStorage.getItem(THEME))}catch(e){}});lab()})();
/* the bar of the course page: Back opens the page before this one, as in src/lib/go-back.ts */
(()=>{const d=$('.cbar .back');if(!d)return;d.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const n=window.navigation;if(n&&n.currentEntry){const p=n.entries().filter(z=>z.index<n.currentEntry.index&&z.url&&new URL(z.url).pathname!==location.pathname).pop();if(p){e.preventDefault();n.traverseTo(p.key)}}else if(history.length>1&&document.referrer.startsWith(location.origin)){e.preventDefault();history.back()}});const s=$('.cbar select');s.addEventListener('change',()=>{location.href=s.value});addEventListener('pageshow',()=>{s.selectedIndex=[...s.options].findIndex(o=>o.defaultSelected)})})();
/* a row of buttons of which one is pressed: choice('Method',[['Name',value],…],current,f) */
const choice=(label,opts,cur,f)=>{const s=el('div',{class:'seg',role:'group','aria-label':label});opts.forEach(([t,v])=>{const b=btn(t,()=>{$$('button',s).forEach(z=>z.setAttribute('aria-pressed',z===b));f(v)},'');b.setAttribute('aria-pressed',v===cur);s.append(b)});return s};
