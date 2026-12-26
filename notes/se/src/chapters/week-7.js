sorter('d-debug',[['Input manipulation'],['Backwards'],['Black box'],['Dump and diff'],['Profiling'],['Stepping']],[
  ['The bill shows a negative total. You look at which line sets the total, then at what it was made from.','Bill mein total negative hai. Tum dekhte ho total kaunsi line set karti hai, phir wo kisse bana.',1,'From the wrong output back to the cause.','Galat output se peeche, wajah tak.'],
  ['A library you bought returns strange dates. You have no source code, only its manual.','Khareedi hui library ajeeb dates deti hai. Source code nahi, sirf manual hai.',2,'Without code, documentation and examples are all you have.','Code nahi, to documentation aur examples hi hain.'],
  ['Yesterday the export was right, today it is wrong. Both files are there.','Kal export sahi tha, aaj galat. Dono files hain.',3,'Compare a good and a bad output.','Sahi aur galat output ko milao.'],
  ['The search is correct, but needs 20 seconds.','Search sahi hai, par 20 second leti hai.',4,'The question is where the time goes.','Sawaal hai waqt kahan jaata hai.'],
  ['You want to see how a variable changes in each round of a loop.','Dekhna hai loop ke har chakkar mein variable kaise badalta hai.',5,'Stop with a breakpoint and go line by line.','Breakpoint par ruko aur line dar line chalo.'],
  ['The upload fails. You try a smaller file, then one without spaces in its name.','Upload fail hota hai. Tum chhoti file try karte ho, phir bina space ke naam wali.',0,'You change the input and watch.','Input badalte ho aur dekhte ho.']]);
(()=>{
  const base=['def price(age, member, items):','    total = 0'],T=[['for',['    for item in items:','        total = total + item']],['if age',['    if age < 12:','        total = total / 2']],['elif age',['    elif age >= 60:','        total = total - 50'],1],['if member',['    if member:','        total = total - 10']]];
  const on=new Set([0]),top=el('div',{class:'ctl'}),code=el('pre'),m=say();
  function draw(){
    top.replaceChildren(...T.map(([n],i)=>{const b=btn(n,()=>{if(on.has(i)){on.delete(i);if(i===1)on.delete(2)}else{on.add(i);if(i===2)on.add(1)}draw();$$('button',top)[i].focus()},'btn quiet');b.setAttribute('aria-pressed',on.has(i));if(on.has(i))b.style.cssText='background:var(--b);color:var(--bg)';return b}));
    code.replaceChildren(el('code',{text:[...base,...T.flatMap(([n,l],i)=>on.has(i)?l:[]),'    return total'].join('\n')}));
    m.textContent=L(`${on.size} decisions, so V(G) = ${on.size} + 1 = ${on.size+1}.`,`${on.size} decisions, to V(G) = ${on.size} + 1 = ${on.size+1}.`)}
  body('d-cc').append(top,code,m);onLang(draw);draw();
})();
