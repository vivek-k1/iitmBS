(()=>{
  let k=12;const pic=el('div'),m=say();
  const sl=slider('iteration (months)',1,12,1,k,String,v=>{k=v;draw()});
  function draw(){const W=420,x=t=>14+t/12*392,p=svg(W,96,L('Twelve months, the reviews with the customer, and the lost work','Baarah mahine, customer ke saath reviews, aur barbaad kaam'));p.style.cssText='display:block;width:100%;max-width:520px;margin:14px auto 0';
    p.append(S('rect',{x:x(0),y:34,width:392,height:26,rx:4,style:'fill:var(--bg);stroke:var(--rule);stroke-width:1.5'}),S('rect',{x:x(0),y:34,width:x(k)-x(0),height:26,rx:4,style:'fill:color-mix(in srgb,var(--r) 35%,var(--bg));stroke:var(--r);stroke-width:1.5'}));
    for(let t=k;t<=12;t+=k)p.append(S('path',{d:`M${x(t)} 28V66`,style:`stroke:var(${t===k?'--b':'--mut'});stroke-width:${t===k?4:2}`}));
    for(let t=0;t<=12;t+=3)p.append(S('text',{x:x(t),y:86,'text-anchor':t?t===12?'end':'middle':'start',style:'font:13px "Plex Sans",sans-serif;fill:var(--mut)'},t));
    p.append(S('text',{x:Math.min(x(k),330),y:20,'text-anchor':k<3?'start':'middle',style:'font:600 13px "Plex Sans",sans-serif;fill:var(--b)'},L('first review','pehla review')));pic.replaceChildren(p);
    m.textContent=(k===12?L('One long run, as in waterfall. ','Ek lambi daud, jaise waterfall. '):'')+L(`The customer sees the product after month ${k}. Up to ${k} of 12 months of work rest on the mistake.`,`Customer product ko mahine ${k} ke baad dekhta hai. 12 mein se ${k} mahine tak ka kaam us galti par tika hai.`)}
  body('d-late').append(sl,pic,m);onLang(draw);
})();
sorter('d-model',[['Waterfall'],['Prototype'],['Spiral'],['Agile']],[
  ['A customer cannot say what the screens should look like, and asks to see something quickly before the contract.','Customer bata nahi pa raha ki screens kaisi hon, aur contract se pehle jaldi kuch dekhna chahta hai.',1,'A throw-away version finds out the wish.','Phenk dene wala version khwahish pata karta hai.'],
  ['Software for a pacemaker: the rules demand a full specification, and nothing may change afterwards.','Pacemaker ka software: rules poori specification maangte hain, aur baad mein kuch nahi badal sakta.',0,'Fixed requirements and regulation speak for plan first.','Tay requirements aur sarkaari rules, isliye pehle plan.'],
  ['A start-up releases every two weeks and changes its mind with the reactions of the users.','Start-up har do hafte mein release karta hai aur users ke hisaab se raasta badalta hai.',3,'Short iterations and change are the heart of agile.','Chhote iterations aur badlaav, yahi agile hai.'],
  ['A very large defence system with new technology. Each round starts with a study of the risks.','Bahut bada defence system, nayi technology. Har round risk ki jaanch se shuru hota hai.',2,'Risk in every loop is the mark of the spiral.','Har chakkar mein risk, ye spiral ki pehchaan hai.'],
  ['The old payroll program is rebuilt one to one. Every rule is written down and known.','Purana payroll program waisa ka waisa phir banana hai. Har rule likha aur pata hai.',0,'Nothing is unclear, so a straight run is cheap.','Kuch bhi dhundhla nahi, isliye seedhi daud sasti hai.']]);
