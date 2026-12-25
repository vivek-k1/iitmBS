const S=require('../mutants.js');
// the demo: one amount kills all but the equivalent mutant only at 500; abs never dies
{const die=(i,a)=>S.list[i][2](a)!==S.orig(a);for(let a=0;a<=1000;a+=50){if(die(4,a))throw Error('week 9: abs');if(die(0,a)!==(a===500))throw Error('week 9: >')}}
module.exports=({group,num,mcq,multiq,nm})=>{
nm('score',[[50,38,2],[40,27,4],[90,60,10]],(n,k,e)=>{const r=v=>+v.toFixed(2),a=r(k/(n-e));return{
 q:`<p>[[A tool made ${n} mutants. The tests killed ${k}, and ${e} are equivalent. What is the mutation score? Two decimals. ~~ Tool ne ${n} mutants banaye. Tests ne ${k} maare, aur ${e} equivalent hain. Mutation score kitna hai? Do decimal tak.]]</p>`,a,
 w:[[r(k/n),'[[Leave out the equivalent mutants. ~~ Equivalent mutants ko hata do.]]'],[r((k+e)/n),'[[Equivalent mutants are not killed. ~~ Equivalent mutants mare nahi hain.]]']],
 h:'[[First take the equivalent ones off the total. ~~ Pehle total mein se equivalent ghatao.]]',s:`<p>${k} / (${n} − ${e}) = ${a}.</p>`}});
group('[[Work it out ~~ Nikalo]]');
num('Grammars','grammar',[[2,4,3],[3,5,2],[2,6,4]],(x,y,z)=>({
 q:`<pre><code>S ::= A B\nA ::= ${Array.from({length:x},(_,i)=>`"a${i+1}"`).join(' | ')}\nB ::= ${Array.from({length:y},(_,i)=>`"b${i+1}"`).join(' | ')} | C\nC ::= ${Array.from({length:z},(_,i)=>`"c${i+1}"`).join(' | ')}</code></pre><p>[[How many requirements does production coverage give? ~~ Production coverage se kitni requirements banti hain?]]</p>`,a:1+x+y+1+z,
 w:[[x+y+z,'[[That is the number of terminals. ~~ Ye terminals ki ginti hai.]]'],[4,'[[Every alternative after | is a production of its own. ~~ | ke baad har option apna production hai.]]'],[x*(y+z),'[[That is the number of strings, derivation coverage. ~~ Ye strings ki ginti hai, derivation coverage.]]']],
 h:'[[Count the alternatives on the right side of all rules. ~~ Saare rules ki daayin taraf ke options gino.]]',s:`<p>1 + ${x} + ${y+1} + ${z} = ${2+x+y+z}.</p>`}));
mcq('Regular expressions','syntax','[[Which string does a(b|c)*d not accept? ~~ a(b|c)*d kaunsi string nahi maanta?]]',[
 ['abda',1,'[[Right, nothing may follow the d. ~~ Sahi, d ke baad kuch nahi aa sakta.]]'],['ad',0,'[[The star allows zero times. ~~ Star mein zero baar bhi chalta hai.]]'],['abcbd',0,'[[b and c may mix. ~~ b aur c mil sakte hain.]]'],['accd',0,'[[c may repeat. ~~ c dohra sakta hai.]]']],
 '[[It starts with a, ends with d, and has only b and c between. ~~ a se shuru, d par khatam, beech mein sirf b aur c.]]','[[abda has an a after the d. ~~ abda mein d ke baad a hai.]]');
group('[[Understand ~~ Samjho]]');
mcq('Weak and strong','kill','[[The original has x = a + b, the mutant x = a - b. After that both print x * 0. For a = 2 and b = 3, how is the mutant killed? ~~ Original mein x = a + b, mutant mein x = a - b. Uske baad dono x * 0 print karte hain. a = 2, b = 3 par mutant kaise marta hai?]]',[
 ['[[Weakly, not strongly ~~ Weakly, strongly nahi]]',1,'[[Right. x differs, the output does not. ~~ Sahi. x alag hai, output nahi.]]'],['Strongly',0,'[[Both print 0. ~~ Dono 0 print karte hain.]]'],['[[Not at all ~~ Bilkul nahi]]',0,'[[x is 5 in one and −1 in the other. ~~ Ek mein x 5 hai, doosre mein −1.]]'],['[[It is stillborn ~~ Wo stillborn hai]]',0,'[[It compiles without trouble. ~~ Wo aaram se compile hota hai.]]']],
 '[[Compare the state right after the line, then the output. ~~ Pehle line ke turant baad ki state milao, phir output.]]','[[The state is infected, but the multiplication by 0 stops the propagation. ~~ State galat hui, par 0 se guna ne propagation rok di.]]');
multiq('Mutants','kill','[[Which statements are true? ~~ Kaunse sahi hain?]]',[
 ['[[An equivalent mutant cannot be killed by any test ~~ Equivalent mutant ko koi test nahi maar sakta]]',1],['[[A stillborn mutant does not compile ~~ Stillborn mutant compile nahi hota]]',1],['[[One mutant contains several changes ~~ Ek mutant mein kai badlaav hote hain]]',0],['[[A higher score means a stronger test set for these mutants ~~ Zyada score matlab in mutants ke liye mazboot test set]]',1]],
 '[[How many changes does the operator make at a time? ~~ Operator ek baar mein kitne badlaav karta hai?]]','[[Each mutant holds exactly one change. ~~ Har mutant mein theek ek badlaav hota hai.]]');
};
