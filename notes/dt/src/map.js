/* landing page: a badly designed laundry room. Each fault has two drawings, before (.bad) and after (.good). F: id, place in the notes, label for the keyboard and the list. */
const Q={
 things:'Why do I push a door that has to be pulled?',errors:'Was it my fault, or the machine\'s?',hcd:'Who is it made for?',process:'Where do we begin?',
 observe:'What do people really do?',persona:'Who exactly are we helping?',journey:'When does it hurt most?',
 whys:'What is behind it?',conflict:'Who wants the opposite, and why?',hmw:'Which question opens the door?',
 ideas:'How do we get past the first idea?',triz:'Has somebody solved this before?',concept:'Which idea leads?',
 prototype:'How can we try it by tomorrow?',testing:'What happens if we keep quiet?',iterate:'What do we change first?',
 ux:'Why does it feel right?',interface:'What does the eye see first?',human:'What do tired people do?',data:'Is it really better, or was it chance?',
 project:'What may be late?',agile:'What works after two weeks?',market:'Why do people leave again?',ip:'May others copy it?',business:'Who pays for it?',present:'How do we tell it in ten minutes?',
 limits:'When should we not do this?',revision:'Can you do a whole case?'};
const mood={things:[62,'curious'],errors:[52,'surprised'],hcd:[60,'confident'],process:[70,'full of plans'],
 observe:[50,'nervous'],persona:[42,'thoughtful'],journey:[24,'shaken: it is worse than we thought'],
 whys:[14,'lost'],conflict:[20,'torn'],hmw:[44,'relieved'],
 ideas:[72,'high-spirited'],triz:[78,'delighted'],concept:[66,'decided'],
 prototype:[74,'busy'],testing:[18,'humbled: nobody understood it'],iterate:[40,'stubborn'],
 ux:[52,'careful'],interface:[62,'pleased'],human:[56,'warned'],data:[66,'sober'],
 project:[48,'under pressure'],agile:[58,'in step'],market:[36,'invisible'],ip:[46,'cautious'],business:[60,'grown up'],present:[84,'proud and nervous'],
 limits:[68,'honest'],revision:[92,'ready for the next one']};
const F=[
 ['door','A door with a handle and a note','things:afford'],
 ['switch','Three light switches in a row','things:mapping'],
 ['poster','A poster with pale text','interface:contrast2'],
 ['knob','A dial with the numbers 1 to 9','errors:exec'],
 ['clothes','Strange clothes on a machine','conflict:three3'],
 ['sign','A handwritten warning','human:sign2'],
 ['shelf','A shelf near the ceiling','hcd:daniels'],
 ['display','A machine that says nothing','things:feedback'],
 ['survey','A board with five faces','observe:saydo'],
 ['leak','A bucket under a pipe','whys:chain'],
 ['app','An advertisement for an app','limits:honest'],
 ['asha','A woman with a full basket','journey:acts']];
const mach=(x,a)=>`<rect x="${x}" y="330" width="130" height="152" rx="6" class="p"/><path d="M${x} 362H${x+130}" class="l"/><circle cx="${x+65}" cy="422" r="40" class="w l"/><circle cx="${x+65}" cy="422" r="30" class="g"/>${a||''}`;
const T=(x,y,t,c='t',a='middle')=>`<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${t}</text>`;
const D={
door:[`<rect x="40" y="250" width="112" height="232" class="p"/><path d="M134 340v56" class="hv"/><g transform="rotate(-4 92 300)"><rect x="60" y="280" width="66" height="34" class="n"/>${T(93,303,'PUSH!!','h')}</g>`,
 `<rect x="40" y="250" width="112" height="232" class="p"/><rect x="122" y="330" width="20" height="74" rx="2" class="ok"/>`,[36,246,120,240]],
switch:[`<rect x="176" y="330" width="78" height="32" class="w l"/>${[190,215,240].map(x=>`<rect x="${x-6}" y="337" width="12" height="18" rx="2" class="p l"/>`).join('')}`,
 `<rect x="172" y="312" width="86" height="60" class="w l"/><path d="M180 362h70M180 362v-42h70v42" class="l"/>${[[192,350],[215,350],[238,350]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" class="ok"/>`).join('')}`,[166,306,98,72]],
poster:[`<rect x="186" y="204" width="74" height="92" class="w l"/>${[222,234,246,258,270,282].map((y,i)=>`<path d="M196 ${y}h${[54,48,52,40,54,30][i]}" class="pale"/>`).join('')}`,
 `<rect x="186" y="204" width="74" height="92" class="w l"/>${T(223,230,'Wash','b2')}${T(223,250,'47 min','b2')}${T(223,280,'20 Rs','b2')}`,[180,198,86,104]],
knob:[mach(300,`<circle cx="333" cy="346" r="11" class="w l"/><path d="M333 346v-9" class="l"/>${T(362,351,'1…9','s')}<rect x="392" y="339" width="26" height="14" rx="2" class="w l"/>`),
 mach(300,`${T(322,351,'40°','s')}<rect x="342" y="338" width="38" height="17" rx="2" class="w l"/>${T(361,351,'quick','s')}<rect x="386" y="338" width="38" height="17" rx="2" class="ok"/>${T(405,351,'start','so')}`),[296,326,138,160]],
clothes:[mach(456,`${T(521,351,'','s')}`)+`<path d="M470 330c-4-18 12-26 26-22 6-16 30-18 38-5 16-4 34 6 30 27z" class="cl"/><path d="M492 312c8 6 16 6 22 0M536 306c4 8 12 10 20 8" class="l"/>`,
 mach(456)+`<path d="M462 298h42l-5 32h-32z" class="ok2"/><path d="M466 298c2-10 14-12 18-6 6-6 14-2 16 6" class="cl"/>${T(484,321,'14','s')}`,[456,284,130,90]],
sign:[`<g transform="rotate(3 521 246)"><rect x="462" y="216" width="118" height="56" class="n"/>${T(521,240,'DO NOT','h')}${T(521,260,'OVERFILL!!!','h')}</g>`,
 `<path d="M495 412h52" class="mx"/>${T(521,430,'max','s')}`,[456,210,130,66]],
shelf:[`<path d="M612 212h112" class="hv"/><path d="M622 212l0 12M714 212l0 12" class="l"/><rect x="626" y="180" width="24" height="32" class="cl"/><rect x="658" y="186" width="20" height="26" class="p l"/><rect x="688" y="178" width="22" height="34" class="p l"/>`,
 `<path d="M612 304h112" class="hv"/><path d="M622 304l0 12M714 304l0 12" class="l"/><rect x="626" y="272" width="24" height="32" class="cl"/><rect x="658" y="278" width="20" height="26" class="p l"/><rect x="688" y="270" width="22" height="34" class="p l"/>`,[606,172,124,60]],
display:[mach(612,`<rect x="632" y="338" width="60" height="17" rx="2" class="dk"/>`),
 mach(612,`<rect x="632" y="338" width="60" height="17" rx="2" class="ok"/>${T(662,351,'12 min','so')}`),[608,326,138,160]],
survey:[`<rect x="762" y="208" width="112" height="70" class="w l"/>${T(818,228,'How was it?','s')}${[0,1,2,3,4].map(i=>`<circle cx="${780+i*19}" cy="250" r="8" class="p l"/><path d="M${776+i*19} ${253+(i-2)*1}q4 ${(2-i)*-2.4} 8 0" class="l"/>`).join('')}`,
 `<rect x="762" y="208" width="112" height="70" class="w l"/>${T(818,228,'Last time you','s')}${T(818,243,'were here:','s')}<path d="M774 256h86M774 266h60" class="ink2"/>`,[758,204,120,78]],
leak:[`<path d="M902 176V482" class="pipe"/><path d="M888 318h28" class="l"/><path d="M890 330c-6 10-8 14-3 18s10-2 3-18zM884 372c-6 10-8 14-3 18s10-2 3-18z" class="wa"/><path d="M862 442h44l-6 40h-32z" class="p l"/><path d="M865 456h38" class="wl"/><ellipse cx="880" cy="486" rx="42" ry="5" class="wa"/>`,
 `<path d="M902 176V482" class="pipe"/><rect x="888" y="306" width="28" height="26" rx="3" class="ok"/>`,[856,300,64,192]],
app:[`<rect x="768" y="312" width="78" height="100" class="n"/>${T(807,330,'Our app!','h2')}<g class="ink3">${[0,1,2,3,4,5].map(r=>[0,1,2,3,4,5].map(c=>(r*7+c*5+r*c)%3?`<rect x="${786+c*7}" y="${340+r*7}" width="7" height="7"/>`:'').join('')).join('')}</g>${T(807,402,'in 14 steps','s')}`,
 `<circle cx="807" cy="350" r="22" class="ok"/>${T(807,355,'free','so')}<path d="M807 372v24" class="l"/>${T(807,410,'lamp upstairs','s')}`,[762,306,90,112]],
asha:[`<g class="as" transform="translate(22 0)"><circle cx="1046" cy="216" r="17" class="sk"/><path d="M1030 214c-2-20 32-24 34-2 6 10 4 26-2 30-4-14-8-22-14-26-6 2-12 0-18-2z" class="hr"/><path d="M1030 236c-8 26-10 50-8 74h48c2-26-2-50-10-74z" class="dr"/><path d="M1036 310l-6 37M1058 310l-4 37" class="lg"/><path d="M1034 250l-24 22M1056 250l-28 28" class="lg"/><path d="M984 268h50l-6 34h-38z" class="p l"/><path d="M988 268c2-14 14-16 20-8 6-10 18-6 20 8" class="cl"/></g>`,
 `<g class="as" transform="translate(22 0)"><circle cx="1046" cy="216" r="17" class="sk"/><path d="M1030 214c-2-20 32-24 34-2 6 10 4 26-2 30-4-14-8-22-14-26-6 2-12 0-18-2z" class="hr"/><path d="M1030 236c-8 26-10 50-8 74h48c2-26-2-50-10-74z" class="dr"/><path d="M1036 310l-6 37M1058 310l-4 37" class="lg"/><path d="M1034 250l-18 14M1056 250l-32 12" class="lg"/><rect x="1006" y="244" width="14" height="24" rx="3" class="ok"/></g><rect x="924" y="196" width="72" height="30" rx="6" class="w l"/>${T(960,216,'Finished','s')}`,[1000,192,98,160]]};
const ORDER=['door','switch','poster','knob','clothes','sign','shelf','display','survey','app','leak','asha'];
module.exports=chapters=>{let list='',open=false,g=-1;const M=[];
 for(const c of chapters){if(c.part){list+=(open?'</ul></div>':'')+`<div class="gr"><h3>${c.part}</h3><ul>`;open=true;M.push([c.part,[]]);g++;continue}
  if(!Q[c.slug]||!mood[c.slug])throw Error('map.js: nothing for '+c.slug);M[g][1].push([c.slug,c.title,Q[c.slug],...mood[c.slug]]);
  const t=`<b>${c.title}</b><span>${Q[c.slug]}</span>`+(c.ready?`<span class="pg" data-slug="${c.slug}" data-n="${c.nq}" hidden></span>`:'');
  list+='<li>'+(c.ready?`<a data-s="${c.slug}" href="${c.slug}.html">${t}</a>`:`<div>${t}</div>`)+'</li>'}
 list+=open?'</ul></div>':'';
 const e=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;'),by=Object.fromEntries(F.map(f=>[f[0],f]));
 F.forEach(([i,,l])=>{const s=l.split(':')[0];if(!chapters.some(c=>c.slug===s))throw Error('map.js: '+l)});
 const steps=Array.from({length:9},(_,i)=>`V${482-(i+1)*34}H${950+(i+1)*32}`).join('');
 const svg=`<svg viewBox="0 0 1240 520" class="room" role="group" aria-label="A laundry room with twelve faults. Choose one to see it repaired."><rect x="0" y="482" width="1240" height="38" class="fl"/><path d="M0 482H1240" class="base"/><path d="M950 482${steps}V482z" class="st"/>`+
  ORDER.map(k=>{const[b,o,[x,y,w,h]]=D[k];return`<g class="flt" id="f-${k}" data-k="${k}" data-l="${by[k][2]}" tabindex="0" role="button" aria-pressed="false" aria-label="${by[k][1]}"><g class="bad">${b}</g><g class="good">${o}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" class="hit"/></g>`}).join('')+`</svg>`;
 return{svg,list:`<div class="jm" id="jm" data-m="${e(JSON.stringify(M))}"><div id="jpic"></div><p id="jcap" aria-live="polite"></p></div><div class="cols">${list}</div>`}};
