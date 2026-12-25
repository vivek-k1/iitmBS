const P=require('../plan.js');
{const R=P.cpm({A:[3,[]],B:[5,['A']],C:[2,['A']],D:[4,['B','C']],E:[6,['C']],F:[2,['D','E']]});if(R.end!==14||R.critical.join('')!=='ABDF'||R.slack.C!==1||R.slack.E!==1)throw Error('week 4: critical path '+JSON.stringify(R))}
const r1=v=>+v.toFixed(1),r2=v=>+v.toFixed(2);
module.exports=({group,num,mcq,multiq,nm})=>{
nm('exposure',[[1.8,.6],[2.4,.3],[4.5,.9]],(e,p)=>({
 q:`<p>[[The risk exposure of a delay is ${e} and its probability is ${p}. How large is the loss? ~~ Deri ka risk exposure ${e} hai aur probability ${p}. Loss kitna hai?]]</p>`,a:r2(e/p),
 w:[[r2(e*p),'[[Exposure is already the product. Divide. ~~ Exposure khud guna karke bana hai. Bhaag do.]]'],[r2(p/e),'[[The other way round. ~~ Ulta karo.]]']],
 h:'[[Exposure = probability × loss. ~~ Exposure = probability × loss.]]',s:`<p>${e} / ${p} = ${r2(e/p)}.</p>`}));
group('[[Calculate ~~ Calculate karo]]');
num('COCOMO','cocomo',[[10,'organic',1],[50,'semi-detached',1],[20,'embedded',1.5]],(k,t,f)=>{const E=P.effort(k,t,f),a=r1(E),[c,b]=P.COCOMO[t],hint={organic:'[[a small, experienced team and clear requirements ~~ chhoti, anubhavi team aur saaf requirements]]','semi-detached':'[[a medium team of old hands and beginners ~~ medium team, purane aur naye log]]',embedded:'[[software tied closely to a new machine ~~ nayi machine se kaska juda software]]'}[t];return{
 q:`<p>[[A project: ~~ Ek project:]] ${hint}. [[Size ${k} KLOC, EAF ${f}. a and b: organic 2.4, 1.05; semi-detached 3.0, 1.12; embedded 3.6, 1.20. How many person-months? One decimal. ~~ Size ${k} KLOC, EAF ${f}. a aur b: organic 2.4, 1.05; semi-detached 3.0, 1.12; embedded 3.6, 1.20. Kitne person-months? Ek decimal.]]</p>`,a,
 w:Object.keys(P.COCOMO).filter(x=>x!==t).map(x=>[r1(P.effort(k,x,f)),'[[These are the constants of another kind of project. ~~ Ye doosre prakaar ke project ke constants hain.]]']).concat(f!==1?[[r1(P.effort(k,t)),'[[The adjustment factor is missing. ~~ Adjustment factor chhoot gaya.]]']]:[]),
 h:'[[First name the kind of project, then put in the numbers. ~~ Pehle project ka prakaar batao, phir numbers rakho.]]',s:`<p>${t}: $${c}\\times ${k}^{${b}}\\times ${f}=${a}$.</p>`}});
num('Critical path','cpm',[[2,4,3,5],[3,6,2,4],[4,3,5,2]],(a,b,c,d)=>{const T={A:[a,[]],B:[b,['A']],C:[c,['A']],D:[d,['B','C']]},R=P.cpm(T);return{
 q:`<div class="scroll"><table><thead><tr><th>Task</th><th>[[Days ~~ Din]]</th><th>[[Needs ~~ Pehle chahiye]]</th></tr></thead><tbody>${Object.entries(T).map(([n,[x,p]])=>`<tr><td>${n}</td><td>${x}</td><td>${p.join(', ')||'–'}</td></tr>`).join('')}</tbody></table></div><p>[[In how many days can the project be finished at the earliest? ~~ Project jaldi se jaldi kitne din mein khatam ho sakta hai?]]</p>`,a:R.end,
 w:[[a+b+c+d,'[[B and C can run at the same time. ~~ B aur C saath chal sakte hain.]]'],[a+Math.min(b,c)+d,'[[D has to wait for the longer of the two. ~~ D ko dono mein se lambe wale ka intezaar karna hai.]]']],
 h:'[[Which chain is the longest? ~~ Sabse lambi chain kaunsi hai?]]',s:`<p>${R.critical.join(' → ')}: ${R.end}.</p>`}});
num('Velocity','velocity',[[18,22,20,90],[24,30,27,135],[15,21,18,100]],(x,y,z,b)=>{const v=(x+y+z)/3;return{
 q:`<p>[[Three sprints brought ${x}, ${y} and ${z} points. The backlog holds ${b} points. How many more sprints are needed? ~~ Teen sprints mein ${x}, ${y} aur ${z} points hue. Backlog mein ${b} points hain. Aur kitne sprints chahiye?]]</p>`,a:Math.ceil(b/v),
 w:[[Math.floor(b/v)===Math.ceil(b/v)?-1:Math.floor(b/v),'[[Some points would be left. Round up. ~~ Kuch points bach jaayenge. Upar round karo.]]'],[v,'[[That is the velocity. ~~ Ye velocity hai.]]']],
 h:'[[Average first, then divide the backlog by it. ~~ Pehle average, phir backlog ko usse bhaag do.]]',s:`<p>(${x} + ${y} + ${z}) / 3 = ${v}; ${b} / ${v} → ${Math.ceil(b/v)}.</p>`}});
group('[[Understand ~~ Samjho]]');
multiq('Scrum','scrum','[[Which statements are true? ~~ Kaunse sahi hain?]]',[
 ['[[The product owner orders the backlog ~~ Product owner backlog ka order tay karta hai]]',1],['[[The scrum master gives out the tasks ~~ Scrum master tasks baant-ta hai]]',0],['[[The retrospective is about the way of working ~~ Retrospective kaam ke tareeke ke baare mein hai]]',1],['[[A story that is 90 percent done counts 90 percent of its points ~~ 90 percent poori story apne 90 percent points ginti hai]]',0]],
 '[[Who decides what, and what is "done"? ~~ Kaun kya tay karta hai, aur "done" kya hai?]]','[[The team takes its tasks itself, and only finished stories count. ~~ Team apne tasks khud leti hai, aur sirf poori stories ginti hain.]]');
};
