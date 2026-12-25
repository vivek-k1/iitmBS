(()=>{
  const ok=a=>a>=5&&a<=12,V=[['5 < age <= 12',a=>a>5&&a<=12],['5 <= age <= 13',a=>a>=5&&a<=13],['5 <= age < 12',a=>a>=5&&a<12]];let T=new Set();const ages=el('div',{class:'ctl'}),out=el('div',{class:'ctl'}),m=say(),clr=btn('',()=>{T=new Set();draw()},'btn quiet');
  function draw(){ages.replaceChildren(...Array.from({length:17},(_,a)=>{const b=btn(String(a),()=>{T.has(a)?T.delete(a):T.add(a);draw();$$('button',ages)[a].focus()},'btn quiet');b.style.cssText='min-width:44px;padding:6px'+(T.has(a)?';background:var(--b);color:var(--bg)':'');b.setAttribute('aria-pressed',T.has(a));return b}));
    const hit=V.map(([,f])=>[...T].filter(a=>f(a)!==ok(a)).sort((x,y)=>x-y));
    out.replaceChildren(...V.map(([t],i)=>el('span',{style:`padding:7px 12px;border-radius:6px;font:15px "Plex Mono",monospace;border:1.5px solid var(${hit[i].length?'--g':'--rule'});color:var(${hit[i].length?'--g':'--mut'})`,text:t+(hit[i].length?L(`  caught at ${hit[i]}`,`  ${hit[i]} par pakda`):L('  not caught','  nahi pakda'))})));
    const n=hit.filter(h=>h.length).length;clr.textContent=L('Clear','Saaf karo');m.textContent=!T.size?L('No age chosen yet.','Abhi koi age nahi chuni.'):n===3?L(`All three caught with ${T.size} ages. Three are enough: 5, 12 and 13, all at the edges.`,`${T.size} ages mein teeno pakde gaye. Teen kaafi hain: 5, 12 aur 13, sab kinaare par.`):L(`${T.size} ages, ${n} of 3 caught.`,`${T.size} ages, 3 mein se ${n} pakde.`)}
  body('d-bva').append(ages,out,m,row(clr));onLang(draw);
})();
(()=>{
  const N=[[['size','size'],['small','medium','large','family','giant']],[['base','base'],['thin','thick','cheese','wheat','stuffed']],[['pay','payment'],['UPI','card','cash','wallet','coupon']]],b=[3,2,4];let k='BCC';const m=say(),tab=el('div',{class:'scroll',style:'max-height:300px;overflow:auto'});
  function draw(){const T=C[k](b),big=[...b].sort((x,y)=>y-x);
    tab.replaceChildren(el('table',{style:'min-width:0'},el('thead',{},el('tr',{},...['#',...N.map(x=>L(...x[0]))].map(t=>el('th',{text:t})))),el('tbody',{},...T.map((t,i)=>el('tr',{},el('td',{text:i+1}),...t.map((x,j)=>el('td',k==='BCC'&&i&&x?{style:'background:var(--at)'}:{},N[j][1][x])))))));
    const how={ACoC:b.join(' × ')+' = '+T.length,ECC:L(`the largest is ${big[0]}`,`sabse bada ${big[0]}`),BCC:'1 + '+b.map(x=>x-1).join(' + ')+' = '+T.length,PWC:L(`at least ${big[0]} × ${big[1]} = ${big[0]*big[1]}, this simple search found ${T.length}`,`kam se kam ${big[0]} × ${big[1]} = ${big[0]*big[1]}, is aasaan khoj ko ${T.length} mile`)}[k];
    m.textContent=L(`${T.length} tests: ${how}.`,`${T.length} tests: ${how}.`)}
  body('d-combo').append(row(choice('Criterion',[['Base choice','BCC'],['Each choice','ECC'],['Pair-wise','PWC'],['All','ACoC']],k,v=>{k=v;draw()})),...N.map((x,i)=>slider(x[0][0],2,5,1,b[i],String,v=>{b[i]=v;draw()})),m,tab);onLang(draw);
})();
