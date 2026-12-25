(()=>{
  const on=new Set(),F=[['words',['Familiar language','Jaani-pehchaani bhasha']],['status',['Show the status','Haalat dikhao']],['recall',['Recognition over recall','Pehchaano, yaad mat karo']],['prevent',['Prevent errors','Galti rokna']],['undo',['Freedom','Azaadi']]];
  const tog=el('div',{class:'ctl'}),scr=el('div',{style:'border:2px solid var(--ink);border-radius:18px;max-width:330px;margin:16px auto;padding:18px 16px;font:15.5px/1.5 "Plex Sans",sans-serif;background:var(--bg)','aria-live':'polite'}),m=say();
  const fld=(l,v,s)=>el('div',{style:'margin:0 0 12px'},el('div',{style:'font-weight:600;font-size:14px',text:l}),el('div',{style:'border:1.5px solid var(--rule);border-radius:7px;padding:9px 11px;margin-top:3px'+(s||''),text:v})),bt=(t,main)=>el('span',{style:`display:inline-block;padding:9px 14px;border-radius:7px;margin:0 8px 0 0;font-weight:600;border:1.5px solid var(--ink);${main?'background:var(--ink);color:var(--bg)':''}`,text:t});
  function draw(){const h=k=>on.has(k);
    tog.replaceChildren(...F.map(([k,n],i)=>{const b=btn(L(...n),()=>{on.has(k)?on.delete(k):on.add(k);draw();$$('button',tog)[i].focus()},'btn quiet');b.setAttribute('aria-pressed',on.has(k));if(on.has(k))b.style.cssText='background:var(--b);color:var(--bg)';return b}));
    scr.replaceChildren(el('div',{style:'font-weight:700;font-size:18px;margin-bottom:12px',text:h('words')?L('Book a train ticket','Train ticket book karo'):'TKT_RESV v2'}),
      fld(h('words')?L('From','Kahan se'):'SRC_STN',h('recall')?L('Chennai Central   ▾ last used','Chennai Central   ▾ pichhli baar'):h('words')?L('type the station code','station code likho'):'MAS?'),
      fld(h('words')?L('Date','Tareekh'):'DT(YYMMDD)',h('prevent')?L('Sat 26 Dec   ▾ past days are locked','Sat 26 Dec   ▾ beete din band'):h('words')?L('type the date','tareekh likho'):'______'),
      ...(h('status')?[el('div',{style:'margin:0 0 12px'},el('div',{style:'height:8px;border-radius:9px;background:var(--rule)'},el('div',{style:'height:8px;width:66%;border-radius:9px;background:var(--g)'})),el('div',{style:'font-size:14px;margin-top:4px',text:L('Step 2 of 3: looking for seats','Kadam 2 / 3: seats dekh rahe hain')}))]:[]),
      el('div',{},bt(h('words')?L('Search trains','Trains dhoondho'):'EXEC',true),...(h('undo')?[bt(L('Back','Wapas'))]:[])));
    m.textContent=on.size===F.length?L('All five repairs are in. Nothing new was added to the train service, only to the screen.','Paanchon sudhaar lag gaye. Train service wahi hai, sirf screen badli.'):L(`${on.size} of ${F.length} repairs.`,`${F.length} mein se ${on.size} sudhaar.`)}
  body('d-fix').append(tog,scr,m);onLang(draw);
})();
sorter('d-heur',[['Consistency'],['Freedom','Azaadi'],['Flexibility'],['Recognition','Pehchaan'],['Show the status','Haalat dikhao'],['Prevent errors','Galti rokna']],[
  ['Every page of a shop has the cart at the top right with the same icon.','Dukaan ke har page par cart upar daayin taraf, same icon ke saath.',0,'Same thing, same place.','Same cheez, same jagah.'],
  ['The delete button asks "Really delete 40 photos?" before it acts.','Delete button pehle poochta hai "Sach mein 40 photos delete karein?".',5,'It stops the mistake before it happens. Undo afterwards would be freedom.','Galti hone se pehle rok deta hai. Baad mein undo hota to azaadi hoti.'],
  ['A mail can be taken back for ten seconds after it was sent.','Bheji hui mail das second tak wapas li ja sakti hai.',1,'The user can leave a wrong step.','User galat kadam se wapas aa sakta hai.'],
  ['The map app offers "Home" and "Office" before you type.','Map app likhne se pehle hi "Home" aur "Office" dikhata hai.',3,'You choose, you need not remember.','Chunna hai, yaad nahi karna.'],
  ['The food app shows: accepted, cooking, on the way.','Food app dikhata hai: accept hua, ban raha hai, raaste mein.',4,'You always know what is going on.','Hamesha pata hai kya ho raha hai.'],
  ['Editors have a menu for "Paste", and also Ctrl+V.','Editor mein "Paste" ka menu bhi hai aur Ctrl+V bhi.',2,'Slow way for beginners, quick way for experts.','Naye ke liye dheema raasta, purane ke liye tez.']]);
