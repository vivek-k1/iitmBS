const dsW=t=>t.toLowerCase().replace(/[^a-z0-9 ]/g,'').split(/\s+/).filter(Boolean);
const dsSh=(t,n)=>{const w=dsW(t),s=new Set();for(let i=0;i+n<=w.length;i++)s.add(w.slice(i,i+n).join(' '));return s};
const dsJ=(A,B)=>{let i=0;A.forEach(x=>{if(B.has(x))i++});return{i,u:A.size+B.size-i,J:i/(A.size+B.size-i||1)}};
const dsH=(s,seed)=>{let h=2166136261^Math.imul(seed,2654435761);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;h=Math.imul(h,3266489917);h^=h>>>16;return h>>>0};
const dsSig=(S,k,off=0)=>Array.from({length:k},(_,i)=>{let m=Infinity;S.forEach(x=>{m=Math.min(m,dsH(x,i+1+off))});return m});
const dsBand=(s,r,b)=>1-(1-s**r)**b;
const dsT={'Lighthouse':['The old lighthouse stands on a small island about two kilometres from the harbour and its lamp can be seen from every ship in the bay','The old lighthouse stands on a small island. It is about two kilometres from the harbour and its lamp can be seen from every ship in the bay'],'Same content, own words':['The bridge was closed for repairs after the heavy storm in March','Because of damage from the storm in March the old bridge had to be shut'],'One word exchanged':['Call us today and get your new kitchen for a very fair price in Delhi','Call us today and get your new kitchen for a very fair price in Mumbai']};
if(typeof document!=='undefined'){
(()=>{
  let k='Lighthouse',n=2;const m=say(),box=el('div',{style:'margin:12px 0'});
  function draw(){const [a,b]=dsT[k],A=dsSh(a,n),B=dsSh(b,n),R=dsJ(A,B);box.replaceChildren(...[[a,A,B],[b,B,A]].map(([t,X,Y])=>el('div',{style:'margin:10px 0'},el('p',{text:t,style:'margin:0 0 6px'}),el('p',{style:'font:400 13.5px/1.9 "Plex Mono",monospace;margin:0'},...[...X].flatMap(s=>[el('span',{text:s,style:Y.has(s)?'color:var(--b);font-weight:600':'color:var(--r);text-decoration:line-through'}),' · '])))));
    m.textContent=`${A.size} and ${B.size} pieces, ${R.i} of them in both (blue). Together there are ${A.size} + ${B.size} − ${R.i} = ${R.u} different ones. J = ${R.i}/${R.u} = ${R.J.toFixed(2)}. `+(R.J>=.8?'Above 0.8: a near copy.':R.J>.3?'Similar, but below the usual limit of 0.8.':'For this measure, the two have almost nothing to do with each other.')}
  body('d-jaccard').append(row(choice('Texts',Object.keys(dsT).map(x=>[x,x]),k,v=>{k=v;draw()})),box,m,slider('Words for each piece',1,5,1,n,String,v=>{n=v;draw()}));draw();
})();
(()=>{
  let k=16,off=0;const [a,b]=dsT['Lighthouse'],A=dsSh(a,2),B=dsSh(b,2),J=dsJ(A,B).J,m=say(),box=el('div',{});
  function draw(){const x=dsSig(A,k,off),y=dsSig(B,k,off),eq=x.map((v,i)=>v===y[i]),c=eq.filter(Boolean).length,per=16,rows=Math.ceil(k/per),p=svg(440,rows*30+8,'Which of the smallest numbers agree');eq.forEach((e,i)=>p.append(S('rect',{x:4+(i%per)*27,y:4+Math.floor(i/per)*30,width:23,height:25,class:e?'f-b':'g0',style:e?'fill-opacity:.65':''})));box.replaceChildren(p);m.textContent=`${c} of ${k} smallest numbers agree (blue). Estimate ${c}/${k} = ${(c/k).toFixed(2)}, true value ${J.toFixed(2)}. Instead of ${A.size} pieces of text, only ${k} numbers are stored.`}
  body('d-minhash').append(box,m,slider('Hash functions',8,256,8,k,String,v=>{k=v;draw()}),row(btn('Other hash functions',()=>{off+=1000;draw()})));draw();
})();
(()=>{
  let r=8,b=14;const m=say(),H=230,pic=svg(440,H,'Probability of being compared by similarity');
  function draw(){const X=s=>58+s*368,Y=v=>14+(1-v)*(H-66),q=(1/b)**(1/r);pic.replaceChildren(S('path',{d:`M58 10V${H-52}H432`,class:'axis'}),S('path',{d:`M${X(.8)} 14V${H-52}`,class:'c-truth'}),S('path',{d:'M'+Array.from({length:101},(_,i)=>`${X(i/100).toFixed(1)} ${Y(dsBand(i/100,r,b)).toFixed(1)}`).join('L'),class:'c-b'}));[0,.5,1].forEach(v=>pic.append(S('text',{x:50,y:Y(v)+4,class:'tick','text-anchor':'end'},String(v)),S('text',{x:X(v),y:H-34,class:'tick','text-anchor':v===1?'end':'middle'},String(v))));pic.append(S('text',{x:245,y:H-10,class:'lab','text-anchor':'middle'},'similarity J'));
    m.textContent=`${b*r} hash functions. Pairs with J = 0.8 (dashed) are found with ${(100*dsBand(.8,r,b)).toFixed(1)} %, pairs with J = 0.5 are compared for nothing in ${(100*dsBand(.5,r,b)).toFixed(1)} % of cases. The curve rises at about ${q.toFixed(2)}.`}
  body('d-bands').append(pic,m,slider('Numbers in each band r',1,20,1,r,String,v=>{r=v;draw()}),slider('Bands b',1,50,1,b,String,v=>{b=v;draw()}));draw();
})();
(()=>{
  const N=['Web','Code','Books','Wikipedia'],have=[15000,3000,120,6];let sh=[60,20,12,8],e=2;const tot=[300,1000,3000,15000];const m=say(),pic=svg(440,216,'How often each source is read');
  function draw(){const s=sh.reduce((a,b)=>a+b,0)||1,T=tot[e],R=sh.map((v,i)=>[v/s*T,v/s*T/have[i]]);pic.replaceChildren();R.forEach(([t,x],i)=>{const y=i*54;pic.append(S('text',{x:4,y:y+16,class:'lab'},`${N[i]}: ${t.toFixed(0)} bn from ${have[i]} bn`),S('rect',{x:4,y:y+23,width:Math.max(2,Math.min(1,x/64)*330),height:18,class:x>4?'f-o':'f-b',style:'fill-opacity:.55'}),S('text',{x:12+Math.max(2,Math.min(1,x/64)*330),y:y+38,class:'tick'},x<.1?'<0.1 ×':x.toFixed(1)+' ×'))});const w=R.map((x,i)=>[x[1],N[i]]).sort((a,b)=>b[0]-a[0])[0];m.textContent=w[0]>4?`${w[1]} is read ${w[0].toFixed(0)} times. That is a lot, and the model may begin to memorise it.`:'No source is read more than four times.'}
  body('d-mixture').append(pic,m,row(choice('Billion tokens in all',tot.map((t,i)=>[String(t)+' bn',i]),e,v=>{e=v;draw()})),...N.map((n,i)=>slider('Share '+n,0,100,1,sh[i],String,v=>{sh[i]=v;draw()})));draw();
})();
}
if(typeof module!=='undefined')module.exports={dsSh,dsJ,dsSig,dsBand,dsT};
