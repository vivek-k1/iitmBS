/* The chapters as an attention matrix with a causal mask. LINKS: later chapter, earlier chapter, strength 1 to 3, what it takes from there */
const LINKS=[
['encoder','attention',3,'Several attentions side by side make multi-head attention.'],
['decoder','attention',2,'The mask is added to the same scores, just before the softmax.'],
['decoder','encoder',3,'Cross-attention asks the output of the encoder.'],
['stack','encoder',2,'Attention alone does not notice the order. Here the positions are added.'],
['stack','decoder',2,'With residuals and norms, the parts become a network that can be trained.'],
['gpt','decoder',3,'GPT is the decoder without cross-attention.'],
['gpt','stack',1,'Twelve blocks of what you have built there.'],
['decoding','gpt',3,'The model gives probabilities. This chapter chooses from them.'],
['decoding','decoder',1,'One word at a time, and mistakes that pile up.'],
['bert','encoder',3,'BERT is the encoder, trained with hidden words.'],
['bert','gpt',2,'Both learn from raw text, one by looking back, one by looking both ways.'],
['bpe','gpt',1,'Until now, a token was simply a word. Here you see where tokens come from.'],
['wordpiece','bpe',3,'The same start, but another rule for the next merge.'],
['wordpiece','bert',1,'WordPiece is the vocabulary of BERT.'],
['bart-gpt2','bert',2,'BART repairs damaged text, with more kinds of damage.'],
['bart-gpt2','gpt',3,'GPT-2 is GPT with ten times the weights and better text.'],
['bart-gpt2','decoder',1,'BART uses both halves of the Transformer.'],
['t5','bart-gpt2',3,'Filling gaps again, but only the missing parts are written.'],
['t5','decoder',2,'The prefix mask opens a corner of the causal one.'],
['scaling','gpt',3,'What falls with size is the loss from there.'],
['scaling','t5',1,'T5 asked what to do with ten times the budget. Here is a formula.'],
['choices','stack',3,'Each part of the block gets a newer version.'],
['choices','scaling',2,'At this size, small improvements are worth millions.'],
['webdata','scaling',2,'The laws ask for trillions of tokens. This is where they come from.'],
['webdata','t5',1,'C4 was built for T5.'],
['datasets','webdata',3,'After cleaning come copies and the mixture.'],
['sparse','attention',3,'Leave out most cells of the table.'],
['sparse','encoder',2,'It attacks the cost that grows with the square of the length.'],
['flash','attention',3,'The same result, computed in another order.'],
['flash','sparse',1,'Tiles and blocks can be combined.'],
['kv','decoding',2,'Writing word by word repeats work. The cache avoids it.'],
['kv','encoder',2,'Heads can share their keys and values.'],
['kv','flash',1,'Again, fetching costs more than computing.'],
['rope','stack',3,'The same waves, but as a turn instead of a sum.'],
['rope','t5',1,'T5 puts the distance into the score as a number.'],
['alibi','rope',3,'Another way to put the distance into the score.'],
['alibi','decoder',1,'The causal mask alone already gives the position away.'],
['assistant','gpt',3,'The same loss, now on good answers.'],
['assistant','t5',1,'Adapters are the older relatives of LoRA.'],
['assistant','decoding',1,'Ask several times and take the majority.'],
['today','choices',3,'Many experts instead of one feed-forward layer.'],
['today','kv',3,'Latent attention makes the cache smaller once more.'],
['today','sparse',2,'Linear attention returns as a layer that takes notes.'],
['today','alibi',1,'Some new models need no positions at all.'],
['revision','attention',1,'Everything begins with score, softmax and mix.'],
['revision','gpt',1,'Loss and perplexity.'],['revision','scaling',1,'Weights, text and budget.'],['revision','kv',1,'Memory for each token.'],['revision','today',1,'What the new names save.']];
module.exports=all=>{
 const ch=all.filter(c=>c.slug),part={};let g=-1;const parts=[];all.forEach(c=>{if(c.part){g++;parts.push([c.part,[]])}else{part[c.slug]=g;parts[g][1].push(c)}});
 const C=33,GAP=9,L=286,T=3,ix=Object.fromEntries(ch.map((c,i)=>[c.slug,i])),pos=i=>i*C+part[ch[i].slug]*GAP,W=L+pos(ch.length-1)+C+4,H=T+pos(ch.length-1)+C+4;
 LINKS.forEach(([a,b])=>{if(!(a in ix)||!(b in ix)||ix[b]>=ix[a])throw Error('landing page: link '+a+' '+b)});
 let s=`<svg id="net" viewBox="0 0 ${W} ${H}" role="group" aria-label="The chapters as an attention matrix. Each row is a chapter, filled cells are earlier chapters it builds on. The same links stand in the list below.">`;
 ch.forEach((c,i)=>{const y=T+pos(i);s+=`<g class="rw" data-r="${c.slug}"><rect class="hl" x="0" y="${y}" width="${L+pos(i)+C}" height="${C}" rx="4"/><a href="${c.slug}.html" class="nm"><rect x="0" y="${y}" width="${L-10}" height="${C}"/><text x="${L-14}" y="${y+C/2+5}" text-anchor="end">${c.title.replace('Large language models','LLMs')}</text></a>`;
  for(let j=0;j<i;j++){const k=LINKS.find(l=>l[0]===c.slug&&l[1]===ch[j].slug),x=L+pos(j);s+=k?`<rect class="lk w${k[2]}" x="${x+1.5}" y="${y+1.5}" width="${C-3}" height="${C-3}" rx="3" data-a="${c.slug}" data-b="${k[1]}" data-ta="${c.title}" data-tb="${ch[j].title}" data-t="${k[3]}"><title>${c.title} and ${ch[j].title}</title></rect>`:`<rect class="no" x="${x+1.5}" y="${y+1.5}" width="${C-3}" height="${C-3}" rx="3"/>`}
  const x=L+pos(i);s+=`<a href="${c.slug}.html" tabindex="-1" aria-hidden="true"><rect class="me" data-m="${c.slug}" x="${x+1.5}" y="${y+1.5}" width="${C-3}" height="${C-3}" rx="3"/><text class="cn" x="${x+C/2}" y="${y+C/2+4.5}" text-anchor="middle">${i+1}</text></a></g>`});
 s+='</svg>';
 const list=parts.map(([p,l])=>`<div class="pt2"><h3>${p}</h3><ol start="${ix[l[0].slug]+1}">${l.map(c=>{const on=LINKS.filter(k=>k[0]===c.slug&&c.slug!=='revision').map(k=>ix[k[1]]+1).sort((a,b)=>a-b);return`<li><a href="${c.slug}.html"><b>${c.title}</b><span>${c.line}</span>${on.length?`<span class="on">Builds on ${on.length>1?on.slice(0,-1).join(', ')+' and '+on.at(-1):on[0]}</span>`:''}<span class="pg" data-slug="${c.slug}" data-n="${c.nq}" hidden></span></a></li>`}).join('')}</ol></div>`).join('\n');
 return{svg:s,list}};
