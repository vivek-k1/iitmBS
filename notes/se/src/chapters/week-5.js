sorter('d-coup',[['Data'],['Stamp'],['Control'],['Common'],['Content']],[
  ['printBill(order, true): true means "with tax", and the function does something else for false.','printBill(order, true): true matlab "tax ke saath", aur false par function kuch aur karta hai.',2,'The caller steers the inside with a flag.','Caller flag se andar ka kaam chalata hai.'],
  ['area(length, width) gets two numbers and returns one.','area(length, width) ko do numbers milte hain, ek lautata hai.',0,'Only the values it needs.','Sirf zaroori values.'],
  ['Two modules read and write the global variable currentUser.','Do modules global variable currentUser ko padhte aur likhte hain.',3,'Shared global data. A change here can surprise the other.','Shared global data. Yahan badla to doosra hairaan.'],
  ['sendSms(student) needs only the phone number, but gets the whole student.','sendSms(student) ko sirf phone number chahiye, par poora student milta hai.',1,'A whole object where one field would do.','Ek field kaafi thi, poora object bheja.'],
  ['The report module changes a private field of the Account object directly.','Report module Account object ki private field seedhe badal deta hai.',4,'It reaches inside the other module.','Doosre module ke andar haath daal diya.']]);
/* the four lines between classes */
(()=>{
  const R={inh:['Inheritance',['Scooter','Vehicle'],['is a','ek prakaar ka'],['The hollow triangle points to the parent.','Khaali triangle parent ki taraf hota hai.']],com:['Composition',['House','Room'],['owns','ke andar apna hissa hota hai:'],['Filled diamond at the whole. Without the house, no room.','Bhara diamond poori cheez par. Ghar nahi to kamra nahi.']],agg:['Aggregation',['Team','Player'],['has','ke paas hota hai:'],['Hollow diamond at the whole. The player lives on without the team.','Khaali diamond poori cheez par. Team ke bina bhi player rehta hai.']],ass:['Association',['Student','Course'],['uses','se juda hota hai:'],['A plain line. They know each other, nobody owns anybody.','Seedhi line. Ek doosre ko jaante hain, koi kisi ka malik nahi.']]};
  let k='inh';const pic=el('div'),m=say();
  function draw(){const[t,[a,b],v,w]=R[k],p=svg(420,110,t);p.style.cssText='display:block;width:100%;max-width:460px;margin:14px auto 0';
    const bx=(x,n)=>p.append(S('rect',{x,y:30,width:120,height:50,style:'fill:var(--bg);stroke:var(--ink);stroke-width:2'}),S('text',{x:x+60,y:60,'text-anchor':'middle',style:'font:600 16px "Plex Sans",sans-serif;fill:var(--ink)'},n));
    p.append(S('path',{d:'M130 55H290',style:'stroke:var(--ink);stroke-width:2'}));bx(10,a);bx(290,b);
    if(k==='inh')p.append(S('path',{d:'M290 55L272 45V65Z',style:'fill:var(--bg);stroke:var(--ink);stroke-width:2'}));
    if(k==='com'||k==='agg')p.append(S('path',{d:'M130 55L144 46L158 55L144 64Z',style:`fill:var(${k==='com'?'--ink':'--bg'});stroke:var(--ink);stroke-width:2`}));
    pic.replaceChildren(p);m.textContent=(k==='inh'?L(`A ${a.toLowerCase()} is a ${b.toLowerCase()}. `,`${a} ek ${b} hai. `):L(`${a} ${v[0]} ${b}. `,`${a} ${v[1]} ${b}. `))+L(...w)}
  body('d-uml').append(row(choice('Relation',Object.entries(R).map(([x,r])=>[r[0],x]),k,v=>{k=v;draw()})),pic,m);onLang(draw);draw();
})();
