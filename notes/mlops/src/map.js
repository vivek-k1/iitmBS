/* landing page: the chapters as stations of a network. Used by build.js */
const LINE={Foundations:'gr',Data:'da','Build and ship':'bu','Operate and trust':'op',LLMOps:'ll','Wider view':'wi'};
const T=110,B=510,L=170,R=1010,r=60,V=640;
/* slug: x, y, side of the label, lines of the label */
const ST={mlops:[52,T,'t','What|MLOps is'],
data:[230,T,'t','Data sources|and storage'],dvc:[374,T,'t','Versions|with DVC'],features:[518,T,'t','Feature stores|and Feast'],
git:[662,T,'t','Git and|Git-flow'],ci:[806,T,'t','Continuous|integration'],lifecycle:[950,T,'t','Life cycle|and MLflow'],
tuning:[R,240,'r','Hyperparameter|tuning'],serving:[R,370,'r','FastAPI|and Docker'],
k8s:[950,B,'b','Kubernetes|and CI/CD'],monitoring:[770,B,'b','Monitoring and|observability'],optimisation:[590,B,'b','Faster inference|and logging'],security:[410,B,'b','ML security'],drift:[230,B,'b','Drift'],
fairness:[L,380,'l','Fairness and|regulation'],explain:[L,240,'l','Explaining|models'],
'llm-build':[770,V,'b','Building and|testing LLMs'],'llm-prod':[590,V,'b','LLMs in|production'],beyond:[410,V,'b','Federated,|edge, private'],revision:[230,V,'b','Revision']};
const P={gr:`M52 ${T}H230`,da:`M230 ${T}H590`,bu:`M590 ${T}H${R-r}Q${R} ${T} ${R} ${T+r}V${B-r}Q${R} ${B} ${R-r} ${B}H860`,op:`M860 ${B}H${L+r}Q${L} ${B} ${L} ${B-r}V${T+r}Q${L} ${T} ${L+r} ${T}`,ll:`M${R} ${B-r-20}V${V-r}Q${R} ${V} ${R-r} ${V}H500`,wi:`M500 ${V}H230`};
const loop=`M230 ${T}H${R-r}Q${R} ${T} ${R} ${T+r}V${B-r}Q${R} ${B} ${R-r} ${B}H${L+r}Q${L} ${B} ${L} ${B-r}V${T+r}Q${L} ${T} ${L+r} ${T}`;
module.exports=chapters=>{let part='';const of={};chapters.forEach(c=>{if(c.part)part=c.part;else{of[c.slug]=LINE[part]||'gr';if(!ST[c.slug])throw Error('map: no station for '+c.slug)}});
 const st=chapters.filter(c=>c.slug).map(c=>{const[x,y,s,t]=ST[c.slug],W=t.split('|'),n=W.length,a={t:'middle',b:'middle',r:'start',l:'end'}[s],tx=s==='r'?x+26:s==='l'?x-26:x,y0=s==='t'?y-26-(n-1)*19:s==='b'?y+37:y+5-(n-1)*9.5;
  return`<a class="stn ${of[c.slug]}" href="${c.slug}.html" data-slug="${c.slug}" data-n="${c.nq}" aria-label="${c.title}"><rect x="${s==='r'?x-20:s==='l'?x-150:x-68}" y="${s==='t'?y-66:s==='b'?y-20:y-34}" width="${s==='r'||s==='l'?170:136}" height="${s==='t'||s==='b'?86:68}" rx="8"/><circle cx="${x}" cy="${y}" r="11"/><text text-anchor="${a}">${W.map((w,i)=>`<tspan x="${tx}" y="${y0+i*19}">${w}</tspan>`).join('')}</text></a>`}).join('\n');
 const svg=`<svg id="net" viewBox="0 40 1180 660" role="group" aria-label="Map of all chapters">${['gr','ll','wi','op','bu','da'].map(k=>`<path class="way ${k}" d="${P[k]}"/>`).join('')}<path id="loop" d="${loop}" fill="none"/>${st}<circle id="token" r="17" hidden/></svg>`;
 const parts=[];chapters.forEach(c=>c.part?parts.push([c.part,[]]):parts[parts.length-1][1].push(c));
 const li=c=>`<li><a href="${c.slug}.html"><b>${c.title}</b><span>${c.line}</span><span class="pg" data-slug="${c.slug}" data-n="${c.nq}" hidden></span></a></li>`;
 const line=([t,cs])=>`<div class="line ${LINE[t]||'gr'}"><h3>${t}</h3><ol start="${cs[0].n}">${cs.map(li).join('\n')}</ol></div>`;
 const by=t=>parts.filter(p=>t.includes(p[0])).map(line).join('');
 const list=`<div class="col">${by(['Foundations','Data'])}</div><div class="col">${by(['Build and ship'])}</div><div class="col">${by(['Operate and trust'])}</div><div class="col">${by(['LLMOps','Wider view'])}</div>`;
 return{svg,list}};
