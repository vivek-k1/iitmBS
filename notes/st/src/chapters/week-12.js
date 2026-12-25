(()=>{
  const ch=new Set(['Cart']),top=el('div',{class:'ctl'}),tab=el('div',{class:'scroll'}),m=say();
  function draw(){const c=[...ch],P=SUITE.pick(c),all=SUITE.time(SUITE.tests);
    top.replaceChildren(...SUITE.mods.map((x,i)=>{const b=btn(x,()=>{ch.has(x)?ch.delete(x):ch.add(x);draw();$$('button',top)[i].focus()},'btn quiet');b.setAttribute('aria-pressed',ch.has(x));if(ch.has(x))b.style.cssText='background:var(--b);color:var(--bg)';return b}));
    tab.replaceChildren(el('table',{style:'min-width:0'},el('thead',{},el('tr',{},...['Test',L('Touches','Chhuta hai'),L('Min','Min'),L('Run?','Chalega?')].map(t=>el('th',{text:t})))),el('tbody',{},...SUITE.tests.map(t=>{const on=P.includes(t);return el('tr',on?{style:'background:var(--at)'}:{},el('td',{text:t[0]}),el('td',{text:t[1].join(', ')}),el('td',{text:t[2]}),el('td',{text:on?L('yes','haan'):'–'}))}))));
    m.textContent=!c.length?L('Nothing was changed, so nothing must run.','Kuch badla nahi, to kuch chalana nahi.'):L(`${P.length} of ${SUITE.tests.length} tests touch the change: ${SUITE.time(P)} minutes instead of ${all}.`,`${SUITE.tests.length} mein se ${P.length} tests badlaav ko chhute hain: ${all} ki jagah ${SUITE.time(P)} minute.`)+(P.length===SUITE.tests.length?L(' This is retest all.',' Ye to retest all hai.'):'')}
  body('d-regress').append(top,m,tab);onLang(draw);
})();
