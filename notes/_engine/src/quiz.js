// Builds the questions of a chapter. Answers are computed here, never typed by hand.
// num: number to enter; mc: one choice; multi: tick all that apply. Every calculation has several sets of numbers.
const r=(x,d=3)=>{const s=(+x).toFixed(d);return s.includes('.')?s.replace(/0+$/,'').replace(/\.$/,''):s};
const f3=x=>(+x).toFixed(3);
const tbl=(h,rows)=>`<div class="scroll"><table class="nums"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(w=>`<tr>${w.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

module.exports=function(define){
const Q=[],I={},used=new Set();
const group=t=>Q.push({group:t});
const num=(topic,link,sets,make)=>Q.push({type:'num',topic,link,vars:sets.map(s=>make(...s))});
const add=(key,x)=>(I[key]=I[key]||[]).push(x);
const mc=(key,q,o,h,s)=>add(key,{type:'mc',vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multi=(key,q,o,h,s)=>add(key,{type:'multi',vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});
const nm=(key,sets,make)=>add(key,{type:'num',vars:sets.map(v=>make(...v))});
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});
// par: negative numbers in brackets
const par=x=>x<0?`(${r(x)})`:r(x);
define({Q,group,num,mcq,multiq,add,mc,multi,nm,r,f3,tbl,par});
// spread the right answers over the positions
const spread=(L,at)=>{let i=0;L.forEach(x=>{if(x.type==='mc'&&x.vars.length===1){const v=x.vars[0],k=v.o.findIndex(o=>o[1]),[y]=v.o.splice(k,1);v.o.splice(at[i++%at.length],0,y)}})};
spread(Q,[2,1,3,0,2,3,1]);spread(Object.values(I).flat(),[2,0,3,1,2,3,0,1,3,0,2,1]);
// checks: a listed wrong answer must differ from the right one, and choices must have a right answer
[...Q,...Object.values(I).flat()].forEach(x=>x.vars&&x.vars.forEach(v=>{const fb=x.type==='num'?v.w.map(z=>z[1]):v.o.map(o=>o[2]||'');fb.forEach(z=>{if(/[$<]/.test(z))throw Error('feedback must be plain text: '+z)});if(x.type==='num'){v.tol=v.tol||.0051;v.w=v.w.filter(([w])=>Number.isFinite(w)&&Math.abs(w-v.a)>2*v.tol)}else{const n=v.o.filter(o=>o[1]).length;if(x.type==='mc'?n!==1:!n)throw Error('no single right answer: '+v.q)}}));
const btn=v=>`<div class="ctl"><button type="submit" class="btn">Check</button><button type="button" class="btn quiet hintb">Hint</button><button type="button" class="btn quiet solb">Show solution</button>${v?'<button type="button" class="btn quiet newb">New numbers</button>':''}</div>`;
const one=(x,pre,label,own)=>`<div class="qz${own?' in':''}" data-type="${x.type}"${own?'':` data-topic="${x.topic}" data-link="${x.link}"`}><div class="qn">${label}</div><div class="qb">`+x.vars.map((v,i)=>{const id=`${pre}-${i}`;let inp;
   if(x.type==='num')inp=`<p class="ans"><label for="${id}">Your answer</label><input id="${id}" type="text" inputmode="text" autocomplete="off" size="9" data-a="${v.a}" data-tol="${v.tol}" data-w='${JSON.stringify(v.w).replace(/'/g,'&#39;')}'></p>`;
   else inp=`<fieldset><legend class="sr">${x.type==='mc'?'Choose one':'Tick all that apply'}</legend>`+v.o.map((o,j)=>`<label class="opt"><input type="${x.type==='mc'?'radio':'checkbox'}" name="${id}" value="${j}" data-ok="${o[1]}"${o[2]?` data-m="${o[2].replace(/"/g,'&quot;')}"`:''}><span>${o[0]}</span></label>`).join('')+'</fieldset>';
   return`<form class="var"${i?' hidden':''} novalidate>${v.q}${inp}${btn(own&&x.vars.length>1)}<p class="hintt" hidden>${v.h}</p><div class="fb" role="status"></div><div class="sol" hidden>${v.s}</div></form>`}).join('')+'</div></div>';
return{links:Q.filter(x=>x.link).map(x=>x.link),
 // questions about parts that left the chapter: take them out of the self-check and put them on the other page
 take(out){let n=0;const L=Q.filter(x=>x.link&&out(x.link)),rest=Q.filter(x=>!L.includes(x)).filter((x,i,a)=>!x.group||a[i+1]&&!a[i+1].group);Q.length=0;Q.push(...rest);return L.map(x=>one(x,'t'+(++n),'Question',true)).join('')},
 end(){let n=0;return Q.map(x=>x.group?`<h3 class="qg">${x.group}</h3>`:one(x,'q'+(++n),n,false)).join('')},
 inline(key){if(!I[key])throw Error('no question '+key);used.add(key);return I[key].map((x,i)=>one(x,`i-${key}${i}`,'Question',true)).join('')},
 unused:()=>Object.keys(I).filter(k=>!used.has(k))};
};
