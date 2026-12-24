/* list of chapters, and the picture of the landing page: a factory cut open. Three storeys, one conveyor, every chapter is a machine. */
const W=1180,H=196,ROOF=54,LIFT=70;
/* icons: x from -44 to 44, y from -62 (top) to 0 (underside of the machine) */
const r=(x,y,w,h,c='a',rx=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${c}"/>`,c=(x,y,R,k='a')=>`<circle cx="${x}" cy="${y}" r="${R}" class="${k}"/>`,p=(d,k='l')=>`<path d="${d}" class="${k}"/>`;
const screen=(x,w,t='')=>r(x,-52,w,38,'w')+t+p(`M${x+w/2} -14V-6M${x+w/2-9} -6h18`);
const I={
eras:r(-38,-34,58,26,'a',12)+r(-30,-58,10,26)+c(28,-16,15,'w')+p('M28 -16L37 -24M8 -20L34 -11')+c(28,-16,2.5,'k')+c(-18,-60,4,'s')+c(-8,-63,5,'s'),
twin:screen(-44,36,c(-26,-33,7,'o'))+screen(8,36,c(26,-33,7,'d'))+p('M-6 -36h12M2 -40l4 4-4 4M6 -28h-12M-2 -32l-4 4 4 4'),
layout:r(-42,-56,84,50,'w')+r(-36,-50,20,14,'a')+r(-8,-50,16,14,'o')+r(18,-50,18,14,'a')+r(-36,-26,28,14,'o')+r(8,-26,28,14,'a')+p('M-26 -36v5h26v-5M0 -31h27v5','t'),
balance:[-36,-14,8,30].map((x,i)=>r(x,-40,14,34,i%2?'o':'a')).join('')+p('M-42 -46H50','g')+p('M-29 -23h0M-7 -23h0'),
onesite:p('M-42 -50l28 6 28 -6 28 6v36l-28 -6 -28 6 -28 -6z','w')+p('M-14 -44v36M14 -50v36','t')+p('M4 -20C-8 -34 -6 -48 4 -48S16 -34 4 -20z','o')+c(4,-39,4,'wn'),
sites:p('M-30 -18L0 -44L30 -18M-30 -18H30')+[[-30,-18],[0,-44],[30,-18]].map(([x,y],i)=>p(`M${x-12} ${y+8}v-13l12 -9 12 9v13z`,i===1?'o':'a')).join(''),
sourcing:p('M-40 -8V-30h20l8 12v10z','a')+p('M-10 -54V-8h30')+r(0,-34,24,22,'o')+c(-32,-7,6,'w')+c(-16,-7,6,'w')+p('M12 -34v22','t'),
apriori:[0,1,2].flatMap(i=>[0,1,2,3].map(j=>r(-34+j*18,-54+i*16,14,12,(j===1||j===2)&&i!==1?'o':i===1&&j===0?'a':'w'))).join(''),
eoq:p('M-42 -56V-6H42','l')+p('M-34 -52C-28 -12 -4 -22 36 -44','b')+c(-8,-25,5,'ko'),
newsvendor:r(-34,-40,68,34,'w')+p('M-40 -40l6 -16h68l6 16z','a')+p('M-20 -56l-3 16M0 -56v16M20 -56l3 16','t')+r(-24,-30,20,16,'o')+p('M4 -28h22M4 -21h22M4 -14h14','t'),
dp:[0,1,2,3].map(i=>r(-40+i*20,-16-i*12,20,16+i*12-6,i===3?'o':'a')).join('')+p('M34 -60H-8M-1 -66l-7 6 7 6'),
mdp:p('M-28 -44l28 -14 28 14v28l-28 14 -28 -14z','a')+p('M-28 -44l28 14 28 -14M0 -30v28')+c(0,-44,3.5,'k')+c(-18,-28,3,'k')+c(-10,-14,3,'k')+c(14,-22,3,'k'),
network:p('M0 -42V-30M-30 -20V-30H30V-20M0 -30V-20')+r(-13,-60,26,18,'o')+[-30,0,30].map(x=>r(x-11,-20,22,15,'a')).join(''),
smoothing:r(-42,-54,84,44,'w')+p('M-38 -22l9 -14 8 12 9 -18 9 16 9 -20 9 12 9 -14 12 8','t')+p('M-38 -24C-18 -28 6 -32 36 -38','bo'),
arima:p('M-42 -54h70v44h-70z','w')+p('M-38 -34l10 -10 9 22 10 -20 9 14 8 -8','b')+p('M8 -36L20 -30L44 -33','do')+p('M8 -50v36','t'),
maintenance:c(-8,-32,21,'a')+c(-8,-32,8,'w')+p('M-8 -59v7M-8 -12v7M-35 -32h7M12 -32h7M-27 -51l5 5M11 -13l-5 -5M-27 -13l5 -5M11 -51l-5 5','v')+p('M14 -8L38 -36','vo')+p('M32 -46a9 9 0 1 0 12 12','vo'),
transport:p('M-44 -22H44L34 -6H-32z','a')+[[-28,'o'],[-10,'w'],[8,'o']].map(([x,k])=>r(x,-38,17,16,k)).join('')+r(-19,-54,17,16,'w')+r(28,-40,10,18,'a')+p('M-44 -1q7 -5 14 0t14 0t14 0t14 0t14 0t14 0','t'),
routes:p('M-34 -14L-22 -48L6 -54L34 -36L18 -10Z','bo')+[[-34,-14],[-22,-48],[6,-54],[34,-36],[18,-10]].map(([x,y],i)=>i?c(x,y,5.5,'a'):r(x-6,y-6,12,12,'o')).join(''),
revenue:[-40,-12,16].map((x,i)=>r(x,-52,20,24,i===2?'o':'a',6)+r(x-2,-28,24,11,i===2?'o':'a',4)+p(`M${x+2} -17v11M${x+18} -17v11`)).join(''),
'factory-ai':r(-20,-60,40,22,'a',4)+c(0,-49,7,'o')+p('M-8 -38L-26 -4H26L8 -38z','light')+c(0,-49,2.5,'k'),
revision:r(-26,-58,52,54,'w',4)+r(-10,-62,20,9,'a',3)+[0,1,2].map(i=>p(`M-18 ${-42+i*13}l4 4 7 -8`,'g')+p(`M0 ${-41+i*13}h18`,'t')).join('')};
/* what the toy robot meets at each machine */
const Q={
eras:'A toy robot is to be made. First: what has changed in 250 years of factories?',
twin:'It exists only in the computer so far. What can one test there?',
layout:'It gets its body. How must the machines stand so that it does not travel for miles?',
balance:'Now head and wheels. Who does which task, so that nobody waits?',
onesite:'Where should the store for the finished robots be?',
sites:'Children live everywhere. How many stores does it take?',
sourcing:'The arms are bought. Or should we make them ourselves?',
apriori:'Which traits do the good suppliers share?',
eoq:'It needs screws every day. How many should be ordered at once?',
newsvendor:'A Christmas edition! How many, if nobody wants one in January?',
dp:'Demand is different each month. When do we produce ahead?',
mdp:'Nobody knows how many will be sold today. Do we order tonight?',
network:'Where should the reserve lie: here, or in every shop?',
smoothing:'It gets eyes, and the machine gets sensors. What do the numbers say about tomorrow?',
arima:'Does last week still tell us something? And how do we test this honestly?',
maintenance:'The press sounds strange. Repair now, or wait?',
transport:'Into the box. By ship or by plane?',
routes:'Thirty shops, one van. In which order?',
revenue:'The last ones on the shelf. Whom do we sell them to, and for how much?',
'factory-ai':'A camera looks at it once more. What may the machine decide alone?',
revision:'Finished. Could you make the next one without looking?'};
const wrap=t=>{const w=t.split(' ');if(t.length<16||w.length<2)return[t];let b=[1e9];for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),z=w.slice(i).join(' '),m=Math.max(a.length,z.length);if(m<b[0])b=[m,a,z]}return b.slice(1)};
module.exports=all=>{const parts=[];all.forEach(c=>c.part?parts.push([c.part,[]]):parts.at(-1)[1].push(c));let n=0;
 const list=parts.map(([p,l])=>{const s=n+1;return`<div class="pt2"><h3>${p}</h3><ol start="${s}">${l.map(c=>{n++;const z=`<b>${c.title}</b><span>${c.line}</span>`;return`<li><a href="${c.slug}.html">${z}<span class="pg" data-slug="${c.slug}" data-n="${c.nq}" hidden></span></a></li>`}).join('')}</ol></div>`}).join('\n');
 const floors=[parts.slice(0,2),parts.slice(2,3),parts.slice(3)],hgt=ROOF+3*H+8;let k=0,o='';
 const top=i=>ROOF+i*H,belt=i=>top(i)+134;
 /* roof with skylights, walls, storeys */
 o+=p(`M0 ${ROOF}V${ROOF-8}H560L560 ${ROOF-44}L700 ${ROOF-8}V${ROOF-44}L840 ${ROOF-8}V${ROOF-44}L980 ${ROOF-8}V${ROOF-44}L1120 ${ROOF-8}H${W}V${ROOF}z`,'roof')+[560,700,840,980].map(x=>p(`M${x+5} ${ROOF-37}v28`,'glass')).join('');
 o+=`<rect x="0" y="${ROOF}" width="${W}" height="${3*H}" class="wall"/>`;
 /* lift shafts between the storeys, and the gate */
 [[W-LIFT/2,0],[LIFT/2,1]].forEach(([x,i])=>{o+=`<rect x="${x-25}" y="${belt(i)-52}" width="50" height="${H+52}" class="shaft"/><path d="M${x-14} ${belt(i)}V${belt(i+1)}M${x+14} ${belt(i)}V${belt(i+1)}" class="rail"/><path d="M${x-7} ${belt(i)+68}l7 8 7 -8M${x-7} ${belt(i)+82}l7 8 7 -8" class="rail"/>`});
 floors.forEach((f,i)=>{const N=f.reduce((s,q)=>s+q[1].length,0),y=top(i),b=belt(i),back=i===1,xs=[...Array(N)].map((_,j)=>{const v=132+j*(W-264)/(N-1);return back?W-v:v}),half=(W-264)/(N-1)/2;
  const x0=i===2?LIFT/2:LIFT/2,x1=i===2?W:W-LIFT/2;
  const band=`<g class="belt"><rect x="${x0-14}" y="${b}" width="${x1-x0+(i===2?14:28)}" height="11" rx="5.5"/>`+[...Array(Math.floor((x1-x0)/26)+1)].map((_,j)=>`<circle cx="${x0-4+j*26}" cy="${b+5.5}" r="2.6"/>`).join('')+'</g>';
  let j=0;f.forEach(([name,l],g)=>{const a=j,e=j+l.length-1;const left=Math.min(xs[a],xs[e])-half;
   if(g)o+=`<path d="M${xs[a]-half} ${y+6}V${y+66}" class="div"/>`;
   o+=`<text x="${i===1?LIFT+22:g?left+14:LIFT+22-22*(i!==1)}" y="${y+21}" class="hall">${name}</text>`;
   l.forEach(c=>{const x=xs[j++],m=y+96;k++;const t=wrap(c.title);
    o+=`<a href="${c.slug}.html" class="st" data-s="${c.slug}" data-x="${x.toFixed(1)}" data-y="${b}" data-n="${c.nq}" data-q="${Q[c.slug]}" aria-label="${k}. ${c.title}"><rect x="${(x-half+4).toFixed(1)}" y="${y+28}" width="${(2*half-8).toFixed(1)}" height="${H-38}" class="hit" rx="6"/><path d="M${(x-52).toFixed(1)} ${b}V${m}H${(x+52).toFixed(1)}V${b}M${(x+52).toFixed(1)} ${m}v-12" class="leg"/><g class="i4" transform="translate(${x.toFixed(1)} ${m})"><use href="#ic-${c.slug}"/></g><circle cx="${(x+52).toFixed(1)}" cy="${m-16}" r="5.5" class="lamp"/><text x="${x.toFixed(1)}" y="${b+28}" class="nm">${t.map((s,q)=>`<tspan x="${x.toFixed(1)}" dy="${q?17:0}">${q?'':`<tspan class="no">${k}</tspan> `}${s}</tspan>`).join('')}</text></a>`})});
  o+=band;if(i<2)o+=`<rect x="0" y="${top(i+1)-6}" width="${W}" height="6" class="slab"/>`});
 o+=`<rect x="${W-8}" y="${belt(2)-60}" width="9" height="60" class="gate"/><rect x="0" y="${ROOF+3*H}" width="${W}" height="8" class="slab"/>`;
 /* the toy robot; the parts appear one after the other */
 const bot=`<g id="bot" data-at="0" aria-hidden="true"><path class="q q1" d="M-9 -38H9V-28H15V-8H-15V-28H-9z"/><g class="q q3">${r(-14,-28,28,20,'bo1',3)}</g><g class="q q4">${c(-8,-5,5,'bk')+c(8,-5,5,'bk')+r(-9,-40,18,11,'bo1',3)}</g><g class="q q7">${p('M-14 -23h-6v9M14 -23h6v9','arm')}</g><g class="q q9">${c(-8,-22,1.6,'bw')+c(8,-22,1.6,'bw')+c(-8,-13,1.6,'bw')+c(8,-13,1.6,'bw')}</g><g class="q q14">${c(-4,-34.5,2.2,'bw')+c(4,-34.5,2.2,'bw')}</g><g class="q q15">${p('M0 -40v-4','arm')+c(0,-45,2.2,'bk')}</g><g class="q q16"><path d="M-3 -20h6v-3h0v9h-6z" class="patch"/></g><g class="q q17"><path d="M-19 -17H19V0H-19z" class="box"/><path d="M-19 -17l-5 5M19 -17l5 5" class="boxl"/></g><g class="q q18">${r(-13,-13,15,9,'bw',1)}</g><g class="q q19">${c(11,-8.5,4,'patch')}</g></g>`;
 return{svg:`<div class="fac"><svg id="plant" viewBox="0 0 ${W} ${hgt}" data-w="${W}" data-h="${hgt}" role="group" aria-label="A factory with one machine for each chapter">${o}${bot}</svg><div class="street" id="street"><div class="ctl"><button type="button" class="btn" id="run">Start the belt</button><button type="button" class="btn quiet" id="prev" aria-label="Previous machine">Back</button><button type="button" class="btn quiet" id="nxt" aria-label="Next machine">Next</button></div><div id="cap" aria-live="polite"></div></div></div><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(I).map(([k,v])=>`<g class="i4" id="ic-${k}">${v}</g>`).join('')}</defs></svg>`,list}};
