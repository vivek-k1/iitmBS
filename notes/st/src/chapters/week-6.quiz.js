const B=require('../logic.js');
// the demo: formulas 1 and 3 have a solution, formula 2 has none
const sat=t=>B.parse(t).rows.filter(r=>r.p).length;
if(!sat('(a|b)&(!a|c)&(!b|!c)')||sat('(a|b)&(!a|b)&(a|!b)&(!a|!b)')||!sat('(a|b|c)&(!a|!b)&(!b|!c)&(!a|!c)&(!a|b)'))throw Error('week 6: formulas');
const nice=t=>t.replace(/&/g,' ∧ ').replace(/\|/g,' ∨ ').replace(/!/g,'¬');
module.exports=({group,num,mcq,multiq,mc})=>{
mc('inputs','[[In the code above, which input makes P2 false only because of the marks? ~~ Upar ke code mein kaunse input par P2 sirf marks ki wajah se false hota hai?]]',[
 ['marks = 75, days = 6',1,'[[Right. P2 is reached, the fine is 30, and 75 is not below 60. ~~ Sahi. P2 tak pahunche, fine 30 hai, aur 75, 60 se kam nahi.]]'],
 ['marks = 30, days = 6',0,'[[P2 is never reached. ~~ P2 tak pahunche hi nahi.]]'],
 ['marks = 50, days = 3',0,'[[Here the fine is the reason. ~~ Yahan wajah fine hai.]]'],
 ['marks = 50, days = 6',0,'[[Here P2 is true. ~~ Yahan P2 true hai.]]']],
 '[[Three things must hold: P2 reached, fine above 20, marks not below 60. ~~ Teen baatein: P2 tak pahuncho, fine 20 se zyada, marks 60 se kam nahi.]]','[[marks must be 60 or more, and days more than 4. ~~ marks 60 ya zyada, aur days 4 se zyada.]]');
group('[[Count ~~ Gino]]');
num('Tests for an and-chain','chain',[[4],[6],[9]],n=>({
 q:`<p>[[A precondition is an and of ${n} independent clauses. How many tests are enough for active clause coverage? ~~ Precondition ${n} alag clauses ka and hai. Active clause coverage ke liye kitne tests kaafi hain?]]</p>`,a:n+1,
 w:[[n,'[[You also need the test in which all are true. ~~ Wo test bhi chahiye jisme sab true hon.]]'],[2*n,'[[The all-true test is shared by all clauses. ~~ Sab-true wala test saare clauses ke kaam aata hai.]]'],[2**n,'[[That is combinatorial coverage. ~~ Ye combinatorial coverage hai.]]']],
 h:'[[All true, then one false at a time. ~~ Sab true, phir ek-ek karke false.]]',s:`<p>1 + ${n} = ${n+1}.</p>`}));
num('Satisfying assignments','sat',[['(a|b)&(!a|c)'],['(a|b|c)&(!a|!b)'],['(a|!b)&(b|c)']],t=>{const P=B.parse(t),n=sat(t);return{
 q:`<p>[[How many of the 8 assignments of a, b and c satisfy ${nice(t)}? ~~ a, b, c ki 8 tarah ki values mein se kitni ${nice(t)} ko true karti hain?]]</p>`,a:n,
 w:[[8-n,'[[Those are the assignments that make it false. ~~ Ye wo hain jo ise false karti hain.]]']],
 h:'[[Both brackets must be true at the same time. ~~ Dono brackets ek saath true hone chahiye.]]',s:`<p>${P.rows.filter(r=>r.p).map(r=>P.v.map(v=>r.e[v]?'T':'F').join('')).join(', ')}: ${n}.</p>`}});
group('[[Understand ~~ Samjho]]');
mcq('Normal forms','forms','[[Which formula is in CNF? ~~ Kaunsa formula CNF mein hai?]]',[
 ['(a ∨ ¬b) ∧ (b ∨ c)',1,'[[Right, an and of ors. ~~ Sahi, or ka and.]]'],['(a ∧ b) ∨ c',0,'[[That is DNF. ~~ Ye DNF hai.]]'],['¬(a ∨ b) ∧ c',0,'[[The not must stand in front of single letters. ~~ not sirf akele akshar ke aage aa sakta hai.]]'],['a → b',0,'[[Replace the arrow first. ~~ Pehle teer hatao.]]']],
 '[[Brackets with or inside, and between them. ~~ Bracket ke andar or, brackets ke beech and.]]','[[CNF is a conjunction of disjunctions of literals. ~~ CNF literals ke or ka and hota hai.]]');
mcq('Validity','sat','[[You want to prove that a formula f is always true. What do you give the SAT solver? ~~ Saabit karna hai ki formula f hamesha true hai. SAT solver ko kya doge?]]',[
 ['[[¬f, and hope for unsatisfiable ~~ ¬f, aur unsatisfiable aana chahiye]]',1,'[[Right. No counterexample exists. ~~ Sahi. Koi counterexample nahi hai.]]'],['[[f, and hope for satisfiable ~~ f, aur satisfiable aana chahiye]]',0,'[[That shows only that f is true at least once. ~~ Isse sirf itna pata chalta hai ki f ek baar true hai.]]'],['[[f, and hope for unsatisfiable ~~ f, aur unsatisfiable aana chahiye]]',0,'[[Then f would never be true. ~~ Tab f kabhi true hi nahi hota.]]'],['[[¬f, and hope for satisfiable ~~ ¬f, aur satisfiable aana chahiye]]',0,'[[That would be a counterexample. ~~ Ye to counterexample hoga.]]']],
 '[[Look for a counterexample. ~~ Counterexample dhoondho.]]','[[f is valid exactly when ¬f is unsatisfiable. ~~ f tabhi valid hai jab ¬f unsatisfiable ho.]]');
};
