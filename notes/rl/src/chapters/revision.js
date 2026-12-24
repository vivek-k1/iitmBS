/* formula cards, taken from the cheat sheet of this page */
(()=>{
  const G=[];let g=-1;$$('#cheat .cs>*').forEach(x=>{if(x.classList.contains('csg'))g++;else if(x.classList.contains('csr'))G.push([g,x])});
  const card=el('div',{class:'fc'}),m=say(),A=btn('Show the formula',()=>flip()),B=btn('I knew it',()=>done(true)),C=btn('Not yet',()=>done(false),'btn quiet');let kind=-1,Q,n,ok,first;
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  // copies must not repeat ids, and must show their formula even if the sheet below is covered
  const part=(x,s)=>{const c=$(s,x).cloneNode(true);$$('[id]',c).forEach(z=>z.removeAttribute('id'));return c};
  function show(open){card.replaceChildren();if(!Q.length){card.append(el('p',{class:'fcn',text:'Finished'}));A.hidden=B.hidden=C.hidden=true;m.textContent=`You went through ${n} cards and knew ${ok} of them at once.`;return}
    const x=Q[0][1],h=part(x,'.csn');$$('a',h).forEach(a=>a.replaceWith(...(open?[a.cloneNode(true)]:a.cloneNode(true).childNodes)));h.className='fcn';card.append(h);
    if(open)card.append(part(x,'.csf'),part(x,'.csm'));A.hidden=open;B.hidden=C.hidden=!open;m.textContent=open?'Was it right?':`${Q.length} card${Q.length>1?'s':''} left. Write the formula down, then look.`}
  const flip=()=>{show(true);B.focus({preventScroll:true})};
  function done(y){const c=Q.shift();if(!first.has(c)){first.add(c);if(y)ok++}if(!y)Q.splice(Math.min(3,Q.length),0,c);show(false);if(!A.hidden)A.focus({preventScroll:true})}
  function start(){Q=shuffle(G.filter(x=>kind<0||x[0]===kind));n=Q.length;ok=0;first=new Set();show(false)}start();
  body('d-cards').append(row(choice('Cards',[['All',-1],['Updates',0],['Targets',1],['Weights',2],['Bellman',3],['Blocks',4]],-1,v=>{kind=v;start()})),card,row(A,B,C,btn('Start over',start,'btn quiet')),m);
})();
