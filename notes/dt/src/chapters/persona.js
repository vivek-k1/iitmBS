/* Says, thinks, does or feels? */
vQuiz('d-quad',[
 ['"I will just ask quickly," the man tells the clerk.',['Says','Thinks','Does','Feels'],0,'His own words.'],
 ['He holds the form upside down and turns it round again.',['Says','Thinks','Does','Feels'],2,'A camera would show it.'],
 ['He is embarrassed.',['Says','Thinks','Does','Feels'],3,'One word for the mood. It is your reading, so mark it.'],
 ['Everybody behind me is waiting because of me.',['Says','Thinks','Does','Feels'],1,'It goes through his head, but he does not say it.'],
 ['He signs without having read the second page.',['Says','Thinks','Does','Feels'],2,'Visible, and important: it contradicts the next note.'],
 ['"Yes, yes, everything is clear."',['Says','Thinks','Does','Feels'],0,'He says that it is clear, but he has not read it. This gap is the find.']],
 'Would you hear it, see it, or read it into the scene?','Is it spoken, visible, a thought or a mood?');
/* Which details earn their place? */
(()=>{
  const L=[['Has never used a card, pays with coins',1,'needs a slot for coins, and change'],['Loves cricket',0,'changes nothing on the machine'],['Often holds a child by the hand',1,'everything must work with one hand'],['Is 34 years old',0,'34 alone says nothing about what she does'],['Reads Tamil, but hardly any English',1,'needs a choice of languages, and pictures'],['Has a cat called Mano',0,'charming, but nothing follows from it'],['Reaches the stop one minute before the bus',1,'needs few steps, and the usual ticket first'],['Has a friendly smile',0,'a stock photo says no more']];
  const m=say(),box=el('div',{class:'dt-c'}),list=el('ul',{class:'dt-q'}),on=L.map(()=>false);
  const draw=()=>{const c=L.filter((x,i)=>on[i]);list.replaceChildren(...c.map(x=>el('li',{class:x[1]?'ok':'no'},x[0],el('small',{text:x[2]}))));const g=c.filter(x=>x[1]).length,b=c.length-g;m.textContent=!c.length?'Ask at each line: if this were different, would we build a different machine?':g===4&&!b?'Exactly the four lines that decide something. Coins, one hand, language, few steps: the machine almost draws itself.':`${g} of 4 useful lines`+(b?`, and ${b} that ${b>1?'change':'changes'} nothing.`:'.')};
  L.forEach((x,i)=>{const c=el('input',{type:'checkbox',on:{change:e=>{on[i]=e.target.checked;draw()}}});box.append(el('label',{},c,x[0]))});body('d-detail').append(box,list,m);draw();
})();
/* Choose your cast */
(()=>{
  const N=['know from the room if a machine is free','avoid touching other people\'s clothes','understand the panel without a manual','get in without stairs','read the display without telling red from green','report a fault','find the owner of forgotten clothes','sleep at night'];
  const P=[['Asha, early shift on Monday',[0,1]],['Rohan, first week in the hostel',[1,2]],['Farida, uses a wheelchair',[0,3]],['Mr Das, caretaker',[5,6]],['Jonas, cannot tell red from green, new to the language',[2,4]],['Priya, washes with her room-mate',[0,1]],['Mrs Iyer, lives above the machines',[7]],['Kabir, final year, knows every trick',[0,5]]];
  const m=say(),box=el('div',{class:'dt-c'}),list=el('ul',{class:'dt-q'}),on=new Set(),I=[];
  const cov=s=>new Set(s.flatMap(i=>P[i][1])).size;let best=0;for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)for(let c=b+1;c<8;c++)best=Math.max(best,cov([a,b,c]));
  const draw=()=>{const s=[...on],h=new Set(s.flatMap(i=>P[i][1]));list.replaceChildren(...N.map((t,i)=>el('li',{class:h.has(i)?'ok':'no'},'Needs to '+t)));I.forEach((c,i)=>c.disabled=on.size===3&&!on.has(i));
    m.textContent=on.size<3?`${h.size} of ${N.length} needs are in the room. You can choose ${3-on.size} more.`:h.size===best?`${h.size} of ${N.length}, and no other three bring more. They are very different from each other. The needs that are missing go on a list, so that nobody forgets them.`:`${h.size} of ${N.length}. Another choice reaches ${best}. Look for people whose needs do not overlap.`};
  P.forEach((x,i)=>{const c=el('input',{type:'checkbox',on:{change:e=>{e.target.checked?on.add(i):on.delete(i);draw()}}});I.push(c);box.append(el('label',{},c,x[0]))});body('d-cast').append(box,list,m);draw();
})();
