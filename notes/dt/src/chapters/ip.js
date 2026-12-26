/* Which right fits? */
(()=>{const A=['Patent','Design','Trademark','Copyright','Secret','None'];
vQuiz('d-which',[
 ['A new way of recognising from the vibration that the drum is out of balance.',A,0,'A technical solution. If it is new and not obvious, a patent fits.'],
 ['The shape of the clip, like a sleeping snail.',A,1,'It is about the look, and not about the function.'],
 ['The name "Lullo".',A,2,'Name and sign show who it comes from.'],
 ['The text of the manual and the program code.',A,3,'Protected against copying from the first line on.'],
 ['A list of the vibrations of 400 types of machine, measured in two years.',A,4,'Nobody can read it from the product. Keep it confidential.'],
 ['The idea that an app could report when the washing is finished.',A,5,'The bare idea is free for everybody.'],
 ['The short melody that the clip plays at the end, as a composition.',A,3,'Music is a work. If it becomes known as a sign of your brand, a trademark may be added.'],
 ['The recipe for the glue that holds even on a wet machine and that nobody can analyse.',A,4,'A patent would be possible too. But then the recipe would be public, and free after 20 years.']],
 'Is it technology, look, name, work, or knowledge?','Ask what exactly is new here: how it works, how it looks, what it is called, how it is written, or what you know?')})();
/* Is it still new? */
vQuiz('d-new',[
 ['She has shown it to two engineers who had signed an NDA.',['Still new','No longer new','Narrow exception'],0,'It has remained confidential. This is what the agreement is for.'],
 ['She has put a film online in which one can see how it works.',['Still new','No longer new','Narrow exception'],1,'Since then the whole world has been able to know it.'],
 ['She has sold ten pieces to neighbours. Anybody can take them apart.',['Still new','No longer new','Narrow exception'],1,'Sale is disclosure too, even if it was only ten.'],
 ['She made a provisional application yesterday, and is speaking at a competition today.',['Still new','No longer new','Narrow exception'],0,'The date has been secured. Now she has 12 months for the complete one.'],
 ['She showed it four months ago at an exhibition that the government had officially named for this purpose.',['Still new','No longer new','Narrow exception'],2,'Within twelve months, and with proof, it can still be possible.'],
 ['She wrote about it in her blog. It had eleven readers.',['Still new','No longer new','Narrow exception'],1,'It does not matter how many read it, but that everybody could.'],
 ['She finds the same solution in a Japanese article from 1988.',['Still new','No longer new','Narrow exception'],1,'New means new in the whole world, in every language.']],
 'Could a stranger have known it before the day of the application?','Ask: could somebody who has not promised to be silent have learned how it works?');
/* Patent or secret? */
(()=>{
  let f=6,v=12;const m=say(),pic=svg(400,150,'Years of protection by a patent and by secrecy');
  function draw(){const P=Math.min(18,v),G=Math.min(f,v),mx=40,X=y=>96+y/mx*280;
    pic.replaceChildren(...[0,10,20,30,40].flatMap(y=>[S('path',{d:`M${X(y)} 10V112`,stroke:'var(--rule)'}),S('text',{x:X(y),y:132,'text-anchor':'middle',class:'tick'},y)]),S('path',{d:`M${X(v)} 8V112`,stroke:'var(--ink)','stroke-dasharray':'4 4'}),S('text',{x:88,y:42,'text-anchor':'end',style:'font:400 14px "Plex Sans",sans-serif;fill:var(--ink)'},'patent'),S('rect',{x:X(0),y:24,width:Math.max(2,P*7),height:26,class:'f-b'}),S('text',{x:88,y:90,'text-anchor':'end',style:'font:400 14px "Plex Sans",sans-serif;fill:var(--ink)'},'secret'),S('rect',{x:X(0),y:72,width:Math.max(2,G*7),height:26,class:'f-o'}));
    m.textContent=`With a patent you are alone for about ${P} years, with a secret for about ${G}. `+(f<=1?'Anybody who opens the product sees it. A secret is no protection here.':P>G+1?'The others would find it out before it loses its value. This speaks for a patent.':G>P+1?'It stays valuable for longer than a patent lasts. This speaks for the secret, if you can really keep it.':v<=4?'By the time a patent has been granted, hardly anybody will want it any more. Being quick is the better protection.':'Both last about equally long. Then costs and effort decide.')}
  body('d-secret').append(el('div',{style:'max-width:540px'},pic),slider('Years until others find it out',0,40,1,f,x=>String(x),x=>{f=x;draw()}),slider('Years in which it is valuable',1,40,1,v,x=>String(x),x=>{v=x;draw()}),m,el('p',{style:'font-size:.9rem;color:var(--mut)',text:'Simplified: two of the 20 years pass before the product is on the market.'}));draw();
})();
