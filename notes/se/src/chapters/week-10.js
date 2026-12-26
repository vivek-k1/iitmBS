(()=>{
  const S0={direct:['Replace in place','Wahi par badlo',1000,'30 min (a new release)','30 minute (naya release)','Everybody gets the bug, and going back means releasing again.','Sabko bug milta hai, aur wapas jaane ke liye dobara release karna padta hai.'],
    bg:['Blue/green','Blue/green',1000,'1 min (switch back)','1 minute (switch wapas)','Everybody gets the bug at the switch, but the old version is still running next door.','Switch par sabko bug milta hai, par purana version bagal mein chal raha hai.'],
    can:['Canary, 5 percent','Canary, 5 percent',50,'1 min (stop the rollout)','1 minute (rollout rok do)','Only the first 50 users meet the bug, and the rest never see the new version.','Sirf pehle 50 users ko bug milta hai, baaki naya version dekhte hi nahi.']};
  let k='direct',shipped=false;const out=el('div'),m=say();
  function draw(){const[n,,hit,,,,]=S0[k];
    top.replaceChildren(choice('Strategy',Object.entries(S0).map(([x,v])=>[L(v[0],v[1]),x]),k,v=>{k=v;shipped=false;draw()}),btn(L('Ship the bad version','Kharab version bhejo'),()=>{shipped=true;draw();$$('button',top).pop().focus()}));
    const rows=[];if(shipped){const v=S0[k];rows.push(el('div',{style:'display:flex;align-items:center;gap:10px;margin:8px 0;font:15px "Plex Sans",sans-serif'},el('span',{style:'flex:0 0 96px',text:L('Users hit','Asar wale users')}),el('span',{style:'flex:1;height:16px;border-radius:9px;background:var(--rule);overflow:hidden'},el('span',{style:`display:block;height:100%;width:${v[2]/10}%;background:var(--o)`})),el('span',{style:'flex:0 0 64px;text-align:right',text:v[2]+' / 1000'})));
      rows.push(el('p',{style:'margin:6px 0',text:L('Back to the old version: '+v[3],'Purane version par wapas: '+v[4])}));m.textContent=L(v[5],v[6])}else m.textContent=L('Nothing shipped yet.','Abhi kuch bheja nahi.');
    out.replaceChildren(...rows)}
  const top=el('div',{class:'ctl'});body('d-deploy').append(top,out,m);onLang(draw);draw();
})();
