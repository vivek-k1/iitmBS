const S=require('../suite.js');
if(S.time(S.tests)!==28||S.pick(['Cart']).map(t=>t[0]).join()!=='T4,T5')throw Error('week 12: suite');
module.exports=({group,num,mcq,multiq,mc})=>{
mc('select','[[Only the module Mail was changed. Which test must run, by the table above? ~~ Sirf Mail module badla. Upar ki table ke hisaab se kaunsa test chalna chahiye?]]',[
 ['T6',1,'[[Right, only T6 touches Mail. ~~ Sahi, sirf T6 Mail ko chhuta hai.]]'],['T5',0,'[[T5 touches Pay, but not Mail. ~~ T5 Pay ko chhuta hai, Mail ko nahi.]]'],['[[T5 and T6 ~~ T5 aur T6]]',0,'[[T5 does not reach the change. ~~ T5 badlaav tak nahi pahunchta.]]'],['[[All six ~~ Saare chhe]]',0,'[[That would be retest all. ~~ Ye retest all hoga.]]']],
 '[[Look for Mail in the second column. ~~ Doosre column mein Mail dhoondho.]]','[[T6 is the only test that runs through Mail. ~~ Mail se guzarne wala akela test T6 hai.]]');
group('[[Count ~~ Gino]]');
num('Defect removal efficiency','metrics',[[180,20],[76,4],[135,15]],(a,b)=>{const r=v=>+v.toFixed(2),x=r(a/(a+b));return{
 q:`<p>[[A team found ${a} defects before the release. Users found ${b} more. What is the DRE? Two decimals. ~~ Team ne release se pehle ${a} defects paaye. Users ne ${b} aur paaye. DRE kitna hai? Do decimal tak.]]</p>`,a:x,
 w:[[r(b/(a+b)),'[[That is the share that escaped. ~~ Ye wo hissa hai jo bach nikla.]]'],[r(b/a),'[[Divide by all defects. ~~ Saare defects se bhaag do.]]']],
 h:'[[Found before, over all found. ~~ Pehle mile, bata kul mile.]]',s:`<p>${a} / (${a} + ${b}) = ${x}.</p>`}});
num('Availability','metrics',[[95,5],[196,4],[45,5]],(f,p)=>{const r=v=>+v.toFixed(2),x=r(f/(f+p));return{
 q:`<p>[[MTTF is ${f} hours and MTTR is ${p} hours. What is the availability? Two decimals. ~~ MTTF ${f} ghante, MTTR ${p} ghante. Availability kitni hai? Do decimal tak.]]</p>`,a:x,
 w:[[r(p/(f+p)),'[[That is the share of time it is down. ~~ Ye band rehne ka hissa hai.]]'],[r((f-p)/f),'[[Divide the running time by the whole time. ~~ Chalne ke waqt ko poore waqt se bhaag do.]]']],
 h:'[[Running time over running plus repair time. ~~ Chalne ka waqt, bata chalne plus theek karne ka waqt.]]',s:`<p>${f} / ${f+p} = ${x}.</p>`}});
group('[[Understand ~~ Samjho]]');
mcq('Load or stress','nonfunctional','[[An exam portal expects 10 000 students. The team tries 30 000 to see how it breaks. Which test is it? ~~ Exam portal par 10 000 students aane hain. Team 30 000 daalkar dekhti hai ki kaise tootta hai. Kaunsa test?]]',[
 ['Stress',1,'[[Right, beyond the limit on purpose. ~~ Sahi, jaan-boojhkar limit ke paar.]]'],['Load',0,'[[Load testing stays with the expected number. ~~ Load testing ummeed wali ginti par rehti hai.]]'],['Volume',0,'[[That is about huge data, not many users. ~~ Wo zyada data ke baare mein hai, zyada users nahi.]]'],['Recovery',0,'[[That asks how it comes back afterwards. ~~ Wo poochta hai baad mein wapas kaise aata hai.]]']],
 '[[Expected number, or more than that? ~~ Ummeed wali ginti, ya usse zyada?]]','[[Load: up to the expected number. Stress: beyond it. ~~ Load: ummeed wali ginti tak. Stress: uske paar.]]');
multiq('Test-driven development','tdd','[[Which statements are true? ~~ Kaunse sahi hain?]]',[
 ['[[In TDD the test is written before the code ~~ TDD mein test code se pehle likha jaata hai]]',1],['[[The first run of a new test should fail ~~ Naye test ka pehla run fail hona chahiye]]',1],['[[Refactoring adds new behaviour ~~ Refactoring naya behaviour jodti hai]]',0],['[[TDD makes system tests needless ~~ TDD ke baad system tests ki zaroorat nahi]]',0]],
 '[[Red, green, refactor. ~~ Red, green, refactor.]]','[[Refactoring changes the structure, never the behaviour. Unit tests alone do not show that the parts fit together. ~~ Refactoring dhaancha badalti hai, behaviour kabhi nahi. Sirf unit tests se ye nahi dikhta ki hisse aapas mein judte hain.]]');
};
