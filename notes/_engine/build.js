// Usage: npm install, then node build.js. Writes index.html and one page per ready chapter (src/chapters.js), each self-contained (maths drawn here, fonts embedded).
const fs=require('fs'),path=require('path'),{mathjax}=require('mathjax-full/js/mathjax.js'),{TeX}=require('mathjax-full/js/input/tex.js'),{SVG}=require('mathjax-full/js/output/svg.js'),{liteAdaptor}=require('mathjax-full/js/adaptors/liteAdaptor.js'),{RegisterHTMLHandler}=require('mathjax-full/js/handlers/html.js'),{AllPackages}=require('mathjax-full/js/input/tex/AllPackages.js'),{SerializedMmlVisitor}=require('mathjax-full/js/core/MmlTree/SerializedMmlVisitor.js'),{STATE}=require('mathjax-full/js/core/MathItem.js');
const OUT=path.resolve(process.env.OUT||path.join(__dirname,'..'));fs.mkdirSync(OUT,{recursive:true});
const site=require('./src/site.js');
// what the browser remembers starts with rl- in the scripts; every site gets its own prefix
const src=f=>fs.readFileSync(path.join(__dirname,'src',f),'utf8').replace(/\r\n/g,'\n').replace(/'rl-/g,`'${site.key}-`),b64=f=>fs.readFileSync(f).toString('base64');
const dec=s=>s.replace(/,\\ -/g,',\\ {-}').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
// two languages, only for a site with langs: [[English ~~ Hinglish]] in texts and questions; the page shows one of them
const two=/\[\[((?:(?!\[\[|\]\])[\s\S])*?)\s*~~\s*((?:(?!\[\[|\]\])[\s\S])*?)\]\]/g;
const lang=h=>h.replace(/data-(m|w)=(["'])(.*?)\2/g,(_,k,q,s)=>`data-${k}=${q}${s.replace(two,'$1\u241f$2')}${q}`).replace(two,"<span class='en'>$1</span><span class='hi' lang='hi-Latn'>$2</span>");
const LBTN=site.langs?'<button type="button" id="lang"></button>':'';
const ad=liteAdaptor();RegisterHTMLHandler(ad);
const doc=mathjax.document('',{InputJax:new TeX({packages:AllPackages.filter(p=>p!=='bussproofs'),formatError:(_,e)=>{throw Error(e.message)}}),OutputJax:new SVG({fontCache:'global',mtextInheritFont:false})}),mml=new SerializedMmlVisitor();
const tex=(s,d)=>{const o={display:d,em:18,ex:8.1,containerWidth:1e6};const m=mml.visitTree(doc.convert(dec(s.trim()),{...o,end:STATE.CONVERT})).replace(/\s*\n\s*/g,'').replace(/ data-mjx-[\w-]+="[^"]*"/g,'');
  return ad.outerHTML(doc.convert(dec(s.trim()),o)).replace(/<svg /,'<svg aria-hidden="true" ').replace(/<\/mjx-container>$/,`<span class="mml">${m}</span></mjx-container>`)};
// decimals and negative numbers in running text are set as maths
const nums=h=>h.replace(/<(p|li|dd)>([\s\S]*?)<\/\1>/g,(a,t,x)=>/<(p|li|details)/.test(x)?a:`<${t}>`+x.split(/(\$[^$]+\$|<[^>]+>)/).map((y,i)=>i%2?y:y.replace(/(?<![\w.,(])(−?\d+\.\d+|−\d+)(?![\w%]|\.\d)/g,(_,n)=>`$${n.replace('−','-')}$`)).join('')+`</${t}>`);
const math=h=>h.replace(/\(\$([^$\n]+?)\$\)[.,;:]?/g,s=>`<span class="nb">${s}</span>`).replace(/\$\$([\s\S]+?)\$\$/g,(_,s)=>tex(s,true)).replace(/\$([^$\n]+?)\$([.,;:]?)/g,(_,s,p)=>p?`<span class="nb">${tex(s,false)}${p}</span>`:tex(s,false));
const tidy=h=>h.replace(/<th><\/th>/g,'<td></td>');
const chapters=require('./src/chapters.js');chapters.filter(c=>c.slug).forEach((c,i)=>c.n=i+1);
const ready=chapters.filter(c=>c.ready);
const face=(n,f,w,s)=>`@font-face{font-family:${n};font-weight:${w};font-style:${s};font-display:swap;src:url(data:font/woff2;base64,${b64(path.join(__dirname,'fonts',f))}) format("woff2")}`;
const css=[['Spectral','spectral',400,'normal'],['Spectral','spectral',600,'normal'],['Plex Sans','ibm-plex-sans',400,'normal'],['Plex Sans','ibm-plex-sans',600,'normal'],['Plex Mono','ibm-plex-mono',400,'normal'],['Plex Mono','ibm-plex-mono',600,'normal']].map(([n,f,w,s])=>face(`"${n}"`,`${f}-latin-${w}-${s}.woff2`,w,s)).join('')+src('style.css')+(fs.existsSync(path.join(__dirname,'src','site.css'))?src('site.css'):'')+(site.cheat?`body{--cheat:${site.cheat}}`:'');
// optional: src/site.css holds styles that only this site needs, on every page (above, after style.css)
const mk=['ah:--mut','ahg:--g','aho:--o','ahb:--b','ahr:--r'].map(x=>{const[i,c]=x.split(':');return`<marker id="${i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(${c})"/></marker>`}).join('');
const glyphs=()=>ad.outerHTML(doc.outputJax.pageElements(doc)),clear=()=>doc.outputJax.fontCache.clearCache();
/* links to chapters that are not finished yet become plain text */
// inside a larger site: NOTES_HOME is the way back, NOTES_HOME_NAME its name, NOTES_REPORT a form for mistakes, NOTES_BAR a bar for the top of every page (%R% stands for the way to the first page; it takes the place of the way back and holds the theme button), NOTES_THEME where its theme is saved, NOTES_CLEAN=1 writes sarsa/index.html instead of sarsa.html. All empty for the copy on a computer.
const E=process.env,esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;'),HOST={BACK:E.NOTES_HOME&&!E.NOTES_BAR?`<a class="back" href="${esc(E.NOTES_HOME)}">${esc(E.NOTES_HOME_NAME||'Home')}</a>`:'',REPORT:E.NOTES_REPORT?`<p class="rep"><a href="${esc(E.NOTES_REPORT)}" target="_blank" rel="noreferrer">Report a problem</a></p>`:'',TKEY:JSON.stringify(E.NOTES_THEME||site.key+'-theme'),TDEF:E.NOTES_HOME?`'light'`:`matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'`};
HOST.LANGJS=site.langs?`<script>try{if(localStorage.getItem('iitmbs-notes-lang')==='hi')document.documentElement.dataset.lang='hi'}catch(e){}</script>`:'';
const CLEAN=E.NOTES_CLEAN==='1';HOST.EXT=CLEAN?`'/'`:`'.html'`;
// href="sarsa.html#x" becomes href="../sarsa/#x", or href="sarsa/#x" on the first page
const tidyLinks=(h,root)=>h.replace(/(<a\b[^>]*?\bhref=")([\w-]+)\.html(?=[#"])/g,(a,p,f)=>f==='index'?p+(root||'./'):ready.some(c=>c.slug===f)?p+root+f+'/':a);
const later=new Set(require('./src/chapters.js').filter(c=>c.slug&&!c.ready).map(c=>c.slug));
const page=(file,body,f)=>{const slot=h=>h.includes('{{BACK}}')?h:h.replace('<nav aria-label="Shortcuts">','<nav aria-label="Shortcuts">{{BACK}}').replace('</main>','{{REPORT}}</main>'),bar=h=>E.NOTES_BAR?h.replace('<button type="button" id="theme"></button>','').replace(/<a class="skip"[^>]*>.*?<\/a>\n/,m=>m+E.NOTES_BAR.replace(/%R%/g,CLEAN&&file!=='index.html'?'../':'')+'\n'):h,o=lang((src('head.html')+bar(slot(src(body))).replace('<button type="button" id="theme">',LBTN+'<button type="button" id="theme">')).replace(/\{\{(\w+)\}\}/g,(_,k)=>{if(k==='ROOT')return JSON.stringify(CLEAN&&file!=='index.html'?'../':'');if(k==='BACK'&&CLEAN&&file!=='index.html')return HOST.BACK.replace('href="','href="../');if(k in HOST)return HOST[k];if(!(k in f))throw Error(file+': '+k);return f[k]}).replace(/<a href="([\w-]+)\.html(?:#[^"]*)?">([^<]*)<\/a>/g,(a,u,t)=>later.has(u)?t:a));
  if(!CLEAN){fs.writeFileSync(path.join(OUT,file),o);console.log(file,(o.length/1024).toFixed(0)+' KB');return}
  const n=file.replace('.html',''),top=n==='index',dir=top?OUT:path.join(OUT,n);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),top?tidyLinks(o,'').replace(/'\.html(#?)'/g,"'/$1'"):tidyLinks(o,'../'));console.log(n,(o.length/1024).toFixed(0)+' KB')};

// headings of every ready chapter, for the shared contents
for(const c of ready){const raw=src(`chapters/${c.slug}.html`);c.items=[];let x;const re=/<section id="([^"]+)">\s*<h2>(.*?)<\/h2>|<h3 id="([^"]+)">(.*?)<\/h3>/g;
  while(x=re.exec(raw))x[1]?c.items.push({id:x[1],t:x[2],k:[]}):c.items.at(-1).k.push([x[3],x[4]]);
  c.demos=Object.entries(c.ready.demos);c.demos.forEach(([i])=>{if(!raw.includes(`id="${i}"`))throw Error(i)})}
const tw='<span class="tw" aria-hidden="true"></span>',ex=o=>` aria-expanded="${!!o}"`;
const contents=cur=>{let h='';for(const c of chapters){
  if(c.part){h+=(h?'</ul></div>':'')+`<div class="part open"><div class="row tog"><button type="button" class="pt" aria-expanded="true">${c.part}</button>${tw}</div><ul>`;continue}
  if(!c.ready){h+=`<li class="ch"><span class="soon">${c.title}</span></li>`;continue}
  const own=c===cur,u=own?'':c.slug+'.html';
  h+=`<li class="ch${own?' cur open':''}"><div class="row tog"><a href="${own?'#content':u}"${own?' aria-current="page"':''}${ex(own)}>${c.title}</a>${tw}</div><ul>`
   +c.items.map(s=>own&&s.k.length?`<li class="sec"><div class="row tog"><a href="#${s.id}"${ex()}>${s.t}</a>${tw}</div><ul>${s.k.map(([i,t])=>`<li><a href="#${i}">${t}</a></li>`).join('')}</ul></li>`:`<li class="sec"><div class="row"><a href="${u}#${s.id}">${s.t}</a></div></li>`).join('')
   +(own?`<li class="dem"><div class="row tog"><button type="button" class="dl"${ex()}>Demos</button>${tw}</div><ul>${c.demos.map(([i,t])=>`<li><a href="#${i}">${t}</a></li>`).join('')}</ul></li>`:'')+'</ul></li>'}
  return h+`</ul></div>${chapters.some(c=>c.slug&&!c.ready)?'<p class="key2">Chapters in grey are not ready yet.</p>':''}<p class="key2" id="prog" hidden><span class="tick2"></span>All questions solved <button type="button" id="clear">Clear</button></p>`};
/* names from the cheat sheets help the search: "Little's law" stands under the heading "The law of the queue" */
const alias=c=>{const f=path.join(__dirname,'src','chapters',c.slug+'.sheet.js');if(!fs.existsSync(f)||c.slug==='revision')return[];const heads=c.items.flatMap(s=>[s.t,...s.k.map(k=>k[1])]).map(x=>x.toLowerCase());return require(f).sheet.flatMap(([,r])=>r.map(x=>[x[4],x[0]])).filter(([i,n])=>!i.includes(':')&&!heads.some(h=>h.includes(n.toLowerCase())))};
/* the text under each heading, for the search on the landing page */
const words=c=>{const t={};src(`chapters/${c.slug}.html`).replace(/<!--[\s\S]*?-->/g,'').split(/(?=<(?:section|h3) id=")/).forEach(p=>{const m=p.match(/^<(?:section|h3) id="([^"]+)"/);if(m&&!['map','cheat','check'].includes(m[1]))t[m[1]]=p.replace(/<h[23][^>]*>[\s\S]*?<\/h[23]>/,' ').replace(/\{\{[^}]*\}\}/g,' ').replace(/\$\$?[^$]*\$\$?/g,'…').replace(two,'$1').replace(/<[^>]*>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#36;/g,'$').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()});return t};
const others=(cur,full)=>JSON.stringify(ready.filter(c=>c!==cur).map(c=>{const w=full?words(c):{};return[c.slug,c.title,[...c.items.flatMap(s=>[[s.id,s.t],...s.k]),...c.demos.map(([i,t])=>[i,'Demo: '+t]),...alias(c)].map((x,k,L)=>w[x[0]]&&L.findIndex(y=>y[0]===x[0])===k?[x[0],x[1],w[x[0]]]:[x[0],x[1]])]})).replace(/</g,'\\u003c');
/* optional: src/chapters/<slug>.sources.js with [text, address] shows a list of sources at the end */
const sources=c=>{const f=path.join(__dirname,'src','chapters',c.slug+'.sources.js');if(!fs.existsSync(f))return'';const{note,list}=require(f);return`<footer class="src"><details><summary>Sources</summary>${note?`<p>${note}</p>`:''}<ul>${list.map(([t,u])=>`<li>${u?`<a href="${u}" rel="noopener">${t}</a>`:t}</li>`).join('')}</ul></details></footer>`};

for(const c of ready){
  clear();const m=c.ready,quiz=require('./src/quiz.js')(require(`./src/chapters/${c.slug}.quiz.js`)),raw=src(`chapters/${c.slug}.html`).replace(/<!--[\s\S]*?-->\s*/,'');
  const sf=path.join(__dirname,'src','chapters',c.slug+'.sheet.js'),sh=fs.existsSync(sf)?require(sf):null,usedM=new Set();
  const memo=k=>{if(!sh||!sh.mem[k])throw Error(c.slug+': no memory line '+k);usedM.add(k);return`<p class="mem"><b>Remember</b> ${sh.mem[k]}</p>`};
  const at=i=>{if(i.includes(':')){const[f,h]=i.split(':');if(!src(`chapters/${f}.html`).includes(h?`id="${h}"`:'<section'))throw Error(c.slug+': no place '+i);return f+'.html'+(h?'#'+h:'')}if(!raw.includes(`id="${i}"`))throw Error(c.slug+': no place '+i);return'#'+i};
  const sheet=()=>`<div class="broad"><div class="ctl tools"><button type="button" class="btn" id="chide" aria-pressed="false">Hide formulas</button><button type="button" class="btn quiet" data-print="cheat">Print on one page</button></div><div class="cs"><p class="cst">${c.title}: cheat sheet</p>${sh.sheet.map(([g,r])=>`<h3 class="csg">${g}</h3>${r.map(([n,w,f,m,i])=>`<div class="csr"><div class="csn"><a href="${at(i)}">${n}</a><span>${w}</span></div><div class="csf">$${f}$</div><div class="csm">${sh.mem[m]||m}</div></div>`).join('')}`).join('')}${sh.mistakes.length?`<h3 class="csg">Common mistakes</h3><ul class="csx">${sh.mistakes.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}</div></div>`;
  const map=()=>`<div class="broad"><div class="ctl tools"><button type="button" class="btn" id="mhide" aria-pressed="false">Hide the leaves</button><button type="button" class="btn quiet" data-print="map">Print the map</button></div><div class="mm"><svg class="mlines" aria-hidden="true"></svg><div class="hub">${sh.map[0]}</div>${['l','r'].map(d=>`<div class="ms ${d}">${sh.map[1].map((z,i)=>z[0]===d?`<div class="mb b${i+1}"><a class="mt" href="${at(z[2])}">${z[1]}</a><ul>${z[3].map(([x,i])=>`<li><a href="${at(i)}">${x}</a></li>`).join('')}</ul></div>`:'').join('')}</div>`).join('')}</div></div>`;
  const body=math(tidy(nums(raw.replace('{{MAP}}',()=>map()).replace('{{SHEET}}',()=>sheet()).replace(/\{\{M:(\w+)\}\}/g,(_,k)=>memo(k)).replace('{{QUIZ}}',()=>quiz.end()).replace(/\{\{Q:(\w+)\}\}/g,(_,k)=>quiz.inline(k)))));
  if(quiz.unused().length)throw Error(c.slug+': questions not placed: '+quiz.unused());
  if(sh)Object.keys(sh.mem).forEach(k=>{if(!usedM.has(k))throw Error(c.slug+': memory line not placed '+k)});
  quiz.links.forEach(l=>{if(l.includes(':'))at(l);else if(!raw.includes(`id="${l}"`))throw Error(c.slug+': no section '+l)});
  c.nq=(body.match(/class="qz/g)||[]).length;const items=c.items;
  if(m.groups.flatMap(g=>g[1]).join()!==items.map(s=>s.id).join())throw Error(c.slug+': contents groups do not match the sections');
  const k=ready.indexOf(c),link=(d,t)=>d?`<a class="${t==='Next'?'nx':'pv'}" href="${d.slug}.html"><span>${t}</span><b>${d.title}</b></a>`:'';
  page(c.slug+'.html','chapter.html',{TITLE:c.title.includes(site.name)?c.title:`${c.title}: ${site.name}`,SITE:site.name,DESC:m.desc,CSS:css,MARKERS:mk,GLYPHS:glyphs(),TOC:contents(c),SLUG:c.slug,NAME:c.title,INTRO:m.intro,COLOURS:m.colours?`<p>${m.colours}</p>`:'',BODY:body+sources(c),NEXT:`<nav class="pn" aria-label="Chapters">${link(ready[k-1],'Previous')}${link(ready[k+1],'Next')}</nav>`,JS:`const OTHER=${others(c)};\n`+src('core.js')+(m.lib||[]).map(src).join('')+src(`chapters/${c.slug}.js`)+src('chapter.js')});
}
clear();
let open=false;const plain=()=>chapters.map(c=>{if(c.part){const s=(open?'</ol></div>':'')+`<div class="grp"><h3>${c.part}</h3><ol class="weeks" start="${chapters.slice(chapters.indexOf(c)).find(z=>z.n).n}">`;open=true;return s}
  const z=`<span class="wn">${c.n}</span><span class="wt"><b>${c.title}</b><span>${c.line}</span><span class="pg" data-slug="${c.slug}" data-n="${c.nq}" hidden></span></span><span class="wf">${tex(c.tex,false)}</span>`;return c.ready?`<li><a href="${c.slug}.html">${z}</a></li>`:`<li><div>${z}</div></li>`}).join('\n')+'</ol></div>';
// optional: src/map.js draws its own picture and chapter list, src/landing.css belongs to the landing page only, site.problems are links [text,'slug:id']
const has=f=>fs.existsSync(path.join(__dirname,'src',f)),net=has('map.js')?require('./src/map.js')(chapters):{svg:'',list:plain()};
const prob=(site.problems||[]).map(([t,l])=>{const[f,h]=l.split(':'),c=ready.find(z=>z.slug===f);if(!c||!src(`chapters/${f}.html`).includes(`id="${h}"`))throw Error('landing page: no place '+l);return`<li><a href="${f}.html#${h}"><b>${t}</b><span>${c.title}</span></a></li>`}).join('\n');
page('index.html','landing.html',{TITLE:site.name,SITE:site.name,DESC:site.desc,INTRO:site.intro,FIRST:ready[0].slug+'.html',LINKS:site.links.map(([t,h])=>`<a href="${h}">${t}</a>`).join(''),SOLO:site.play?'':' solo',PLAY:site.play?`<section class="play" aria-labelledby="gt"><h2 id="gt">${site.play.title}</h2><p>${site.play.text}</p><div id="game"></div></section>`:'',PLAYTEXT:site.play?site.play.text:'',MAP:net.svg,PROBLEMS:prob,CSS:css+(has('landing.css')?src('landing.css'):''),GLYPHS:glyphs(),LIST:net.list,TOTAL:String(ready.reduce((t,c)=>t+c.nq,0)),TOPICS:others(null,true),JS:src('core.js')+src('game.js')});
