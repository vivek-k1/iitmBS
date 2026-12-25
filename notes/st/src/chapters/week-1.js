/* reach, infect, propagate */
(()=>{
  let d=0;const code=el('pre',{}),st=el('div',{class:'ctl','aria-hidden':'true'}),m=say();
  const sl=slider('days late',0,60,1,d,v=>String(v),v=>{d=v;draw()});
  const step=(t,on)=>el('span',{style:`padding:7px 12px;border-radius:6px;font:600 14px "Plex Sans",sans-serif;border:1.5px solid var(${on?'--r':'--rule'});color:var(${on?'--r':'--mut'})`,text:(on?'● ':'○ ')+t});
  function draw(){const reach=d>0,bad=reach?100+d*d:100,ok=100+d*10,inf=reach&&bad!==ok,out=Math.min(500,bad),want=Math.min(500,ok),fail=out!==want;
    code.replaceChildren(el('code',{text:`fine = 100\nif days > 0:\n    fine = fine + days * days   # fault: should be days * 10\nreturn min(500, fine)`}));
    st.replaceChildren(step(L('reached','pahuncha'),reach),step(L('infected','state galat'),inf),step(L('propagated: failure','output galat: failure'),fail));
    const nums=L(`Output ${out}, expected ${want}. `,`Output ${out}, hona chahiye tha ${want}. `);
    m.textContent=nums+(!reach?L('The faulty line never runs.','Galat line chali hi nahi.'):!inf?L('The line runs, but days × days happens to equal days × 10. The state is right.','Line chali, par days × days ittefaq se days × 10 ke barabar hai. State sahi hai.'):!fail?L(`Inside, the fine is ${bad} instead of ${ok}. The limit of 500 hides it, so nobody notices.`,`Andar fine ${ok} ki jagah ${bad} hai. 500 ki limit ise chhupa deti hai, kisi ko pata nahi chalta.`):L('The wrong value reaches the output. This input reveals the fault.','Galat value output tak pahunch gayi. Ye input fault pakad leta hai.'))}
  body('d-fault').append(code,sl,st,m);onLang(draw);
})();
sorter('d-level',[['Unit'],['Integration'],['System'],['Acceptance']],[
  ['The method that computes a child fare rounds in the wrong direction.','Bachche ka kiraya nikalne wala method galat taraf round karta hai.',0,'One method alone shows it.','Ek method akela hi ise dikha deta hai.'],
  ['The search module sends the date as day-month, the seat module reads it as month-day.','Search module date ko din-mahina bhejta hai, seat module use mahina-din padhta hai.',1,'Each module is fine alone. The mistake sits between them.','Har module akela sahi hai. Galti dono ke beech hai.'],
  ['At 10 am, with a lakh of users, the whole app needs 40 seconds to answer.','Subah 10 baje, ek lakh users par, poora app 40 second mein jawab deta hai.',2,'Only the complete system under load shows this.','Ye sirf poora system, load ke saath, dikhata hai.'],
  ['The app does exactly what was written, but passengers need waiting-list tickets and nobody wrote that down.','App wahi karta hai jo likha tha, par yaatriyon ko waiting-list ticket chahiye tha aur ye kisi ne likha hi nahi.',3,'The specification itself misses the need. Validation finds it.','Specification mein hi zaroorat chhoot gayi. Ise validation pakadti hai.'],
  ['The refund method divides by zero when no ticket was booked.','Koi ticket book na ho to refund method zero se divide karta hai.',0,'A unit test with zero tickets finds it.','Zero ticket wala unit test ise pakad leta hai.']]);
