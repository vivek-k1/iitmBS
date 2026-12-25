(()=>{
  let a=300,T=[];const m=say(),tab=el('div',{class:'scroll'}),add=btn('',()=>{if(!T.includes(a))T.push(a);draw()}),clr=btn('',()=>{T=[];draw()},'btn quiet'),sl=slider('amount',0,1000,50,a,String,v=>{a=v;draw()});
  function draw(){const by=SHOP.list.map(([,,f])=>T.filter(t=>f(t)!==SHOP.orig(t))),k=by.filter(x=>x.length).length;
    tab.replaceChildren(el('table',{style:'min-width:0'},el('thead',{},el('tr',{},...['Operator',L('Change','Badlaav'),L('Killed by','Kisne maara')].map(t=>el('th',{text:t})))),el('tbody',{},...SHOP.list.map(([o,c],i)=>el('tr',{},el('td',{text:o}),el('td',{},el('code',{text:c})),el('td',{style:`color:var(${by[i].length?'--g':'--mut'})`,text:by[i].length?by[i].join(', '):'–'}))))));
    add.textContent=L(`Add test ${a} (expected ${SHOP.orig(a)})`,`Test ${a} jodo (hona chahiye ${SHOP.orig(a)})`);add.disabled=T.includes(a);clr.textContent=L('Remove all tests','Saare tests hatao');
    m.textContent=`Tests: ${T.length?T.join(', '):'0'}. Score ${k}/4. `+(k===4?L('Every mutant that can die is dead. abs changes nothing, because no result is negative: it is equivalent and does not count.','Jo mar sakta tha wo mar gaya. abs se kuch nahi badalta, kyunki koi result negative nahi hota: wo equivalent hai aur ginti mein nahi aata.'):T.length&&!by[0].length?L('Which amount tells >= and > apart?','Kaunsa amount >= aur > mein farak dikhayega?'):'')}
  body('d-mutant').append(el('pre',{},el('code',{text:'if amount >= 500:\n    amount = amount - 50\nreturn amount'})),sl,row(add,clr),m,tab);onLang(draw);
})();
