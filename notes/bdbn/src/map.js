/* landing page: one network picture that changes meaning, and all chapters as a map of what builds on what, beside a list with the question each answers */
const Q={
 big:'Where does all this data come from?',
 omics:'What can be measured inside a cell?',
 seq:'How are the letters read off?',
 gwas:'Which letter changes a trait?',
 expr:'Which genes are switched on right now?',
 graphs:'How do you store a network, and measure it?',
 central:'Which node is the important one?',
 models:'Is this network just random?',
 lethal:'Which genes can a cell not lose?',
 communities:'Which nodes belong together?',
 motifs:'Which small pattern keeps repeating?',
 disease:'How are two diseases related?',
 spread:'How far will an infection get?',
 metabolic:'What can this cell make?',
 microbes:'What can two species make together?',
 grn:'Who switches on whom?',
 assembly:'How do the fragments fit together?',
 debruijn:'What if the pieces were edges instead?',
 grid:'How many ways are there across a grid?',
 align:'How similar are two sequences?',
 embed:'Can a node become a vector?',
 factor:'What do the eigenvectors know?',
 walks:'What does a random walk learn?',
 edges:'Which link is missing?',
 neural:'How does a network learn anything?',
 filters:'Can a network learn on a network?',
 pooling:'How do you label a whole graph?',
 drugs:'Will this molecule work as a drug?',
 today:'What can be done today?',
 attention:'What came after message passing?',
 data:'Where do these networks actually come from?',
 revision:'Do you still know it all?'};

// what each chapter builds on directly; checked at build time, and drawn as the chapter map
const NEEDS={big:[],omics:['big'],seq:['big'],gwas:['seq'],expr:['omics','seq'],
 graphs:[],central:['graphs'],models:['graphs'],lethal:['central','models'],communities:['graphs'],motifs:['models'],disease:['communities','gwas'],spread:['models'],
 metabolic:['graphs'],microbes:['metabolic'],grn:['expr','motifs'],
 assembly:['seq','graphs'],debruijn:['assembly'],grid:['graphs'],align:['grid'],
 embed:['graphs'],factor:['embed'],walks:['embed'],edges:['walks'],neural:['embed'],filters:['factor','neural'],pooling:['filters'],drugs:['pooling'],
 today:['edges','neural'],attention:['filters'],data:['lethal'],revision:[]};

module.exports=chapters=>{let list='',open=false,g=-1;const M=[],seen={};
 for(const c of chapters){
  if(c.part){list+=(open?'</ul>':'')+`<h3 class="gh">${c.part}</h3><ul class="rows">`;open=true;M.push([c.part,[]]);g++;continue}
  const need=NEEDS[c.slug];if(!need)throw Error('map.js: no NEEDS for '+c.slug);need.forEach(n=>{if(!seen[n])throw Error('map.js: '+c.slug+' needs '+n+', which does not come before it')});seen[c.slug]=1;
  M[g][1].push([c.slug,c.title,need]);
  const t=`<b>${c.title}</b><span class="qq">${Q[c.slug]||''}</span>`+(c.ready?`<span class="pg" data-slug="${c.slug}" data-n="${c.nq}" hidden></span>`:'');
  list+=`<li>`+(c.ready?`<a class="rw" data-s="${c.slug}" href="${c.slug}.html">${t}</a>`:`<div class="rw soon2">${t}<span class="vh"> Not ready yet.</span></div>`)+`</li>`}
 list+=open?'</ul>':'';
 list=`<div class="atlas"><div class="atm" id="atm" data-m="${JSON.stringify(M).replace(/&/g,'&amp;').replace(/"/g,'&quot;')}"><div id="atpic"></div><div class="atcap" id="atcap" aria-live="polite"></div></div><div class="atl">${list}</div></div>`;
 return{list,svg:`<div class="nbx" id="hub">
<p class="case"><b>One picture, four meanings</b> The same twenty dots and the same lines. Only what they stand for changes, and with it every question worth asking.</p>
<div class="kinds" id="kinds" role="group" aria-label="What the dots stand for"></div>
<div class="hubpic"><div id="hubsvg" role="img" aria-label="A network of twenty nodes"></div><div class="hubside" id="hubside"></div></div>
<p class="todo" id="hubsay" aria-live="polite"></p></div>`}};
