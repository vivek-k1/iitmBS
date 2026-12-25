const B=require('../logic.js'),P=B.parse('a&(b|c)');
// the worked example: conditions for each clause, and the pairs
{const eq=(c,t)=>{const Q=B.parse(t);if(P.rows.some(r=>B.act(P,r,c)!==Q.f(r.e)))throw Error('week 5: '+c)};eq('a','b|c');eq('b','a&!c');eq('c','a&!b');if(B.pairs(P,'a','RACC').join('|')!=='1,5|2,6|3,7'||B.least(P,'RACC')!==4)throw Error('week 5: pairs')}
const nice=t=>t.replace(/&/g,' ∧ ').replace(/\|/g,' ∨ ').replace(/!/g,'¬');
const table=Q=>`<div class="scroll"><table><thead><tr><th>Row</th>${Q.v.map(v=>`<th>${v}</th>`).join('')}<th>p</th></tr></thead><tbody>${Q.rows.map(r=>`<tr><td>${r.n}</td>${Q.v.map(v=>`<td>${r.e[v]?'T':'F'}</td>`).join('')}<td>${r.p?'T':'F'}</td></tr>`).join('')}</tbody></table></div>`;
module.exports=({group,num,mcq,multiq,mc,nm})=>{
mc('pc','[[p = a ∨ (b ∧ c). When does a determine p? ~~ p = a ∨ (b ∧ c). a kab p ko determine karta hai?]]',[
 ['¬b ∨ ¬c',1,'[[Right. b ∧ c must be false. ~~ Sahi. b ∧ c false hona chahiye.]]'],
 ['b ∧ c',0,'[[Then p is true whatever a is. ~~ Tab a kuch bhi ho, p true hi rahega.]]'],
 ['b ∨ c',0,'[[That is the answer for a ∧ (b ∨ c). ~~ Ye a ∧ (b ∨ c) ka jawab hai.]]'],
 ['[[always ~~ hamesha]]',0,'[[Try b and c both true. ~~ b aur c dono true rakhkar dekho.]]']],
 '[[Put a = true, put a = false, join with xor. ~~ a = true rakho, a = false rakho, xor se jodo.]]','[[true ⊕ (b ∧ c) = ¬(b ∧ c) = ¬b ∨ ¬c. ~~ true ⊕ (b ∧ c) = ¬(b ∧ c) = ¬b ∨ ¬c.]]');
group('[[Count ~~ Gino]]');
num('Pairs for RACC','acc',[['a&(b|c)','a'],['(a|b)&c','c'],['a|(b&c)','a']],(t,c)=>{const Q=B.parse(t),r=B.pairs(Q,c,'RACC'),k=B.pairs(Q,c,'CACC');return{
 q:`<p>p = ${nice(t)}.</p>${table(Q)}<p>[[How many different pairs of rows satisfy RACC for the major clause ${c}? ~~ Major clause ${c} ke liye kitni alag jodiyan RACC poora karti hain?]]</p>`,a:r.length,
 w:[[k.length,'[[Those are the pairs for CACC. For RACC the minor clauses must be equal. ~~ Ye CACC ki jodiyan hain. RACC mein minor clauses same hone chahiye.]]'],[r.length*2,'[[A pair counts once, in whatever order. ~~ Jodi ek hi baar ginte hain, order koi bhi ho.]]']],
 h:`[[Look for two rows that differ only in ${c} and in p. ~~ Aisi do rows dhoondho jo sirf ${c} aur p mein alag hon.]]`,s:`<p>${r.map(x=>`(${x.join(', ')})`).join(', ')}: ${r.length}.</p>`}});
num('Combinatorial coverage','basic',[[3],[4],[5]],n=>({
 q:`<p>[[A predicate has ${n} different clauses. How many tests does combinatorial coverage need? ~~ Predicate mein ${n} alag clauses hain. Combinatorial coverage ko kitne tests chahiye?]]</p>`,a:2**n,
 w:[[n*n,'[[2 to the power n, not n squared. ~~ 2 ki power n, n ka square nahi.]]'],[2*n,'[[Each clause doubles the number of rows. ~~ Har clause rows ko dugna karta hai.]]'],[n+1,'[[That is the usual count for active clauses. ~~ Ye active clauses ki aam ginti hai.]]']],
 h:'[[How many rows has the truth table? ~~ Truth table mein kitni rows hain?]]',s:`<p>$2^{${n}}=${2**n}$.</p>`}));
group('[[Understand ~~ Samjho]]');
mcq('GACC, CACC or RACC','acc','[[Two tests for the major clause a: (T, T, F) and (F, F, T). In both a determines p, and p is true, then false. What do they satisfy for a? ~~ Major clause a ke do tests: (T, T, F) aur (F, F, T). Dono mein a, p ko determine karta hai, aur p pehle true, phir false hai. a ke liye kya poora hua?]]',[
 ['[[CACC, but not RACC ~~ CACC, par RACC nahi]]',1,'[[Right. b and c changed too. ~~ Sahi. b aur c bhi badal gaye.]]'],
 ['RACC',0,'[[For RACC, b and c must stay the same. ~~ RACC ke liye b aur c same rehne chahiye.]]'],
 ['[[Only GACC ~~ Sirf GACC]]',0,'[[p changes, so it is more than GACC. ~~ p badla hai, to ye GACC se zyada hai.]]'],
 ['[[Nothing ~~ Kuch nahi]]',0,'[[a is true once and false once, and decides both times. ~~ a ek baar true, ek baar false hai, aur dono baar faisla usi ka hai.]]']],
 '[[Check first p, then the minor clauses. ~~ Pehle p dekho, phir minor clauses.]]','[[p differs, so CACC holds. The minor clauses differ, so RACC does not. ~~ p alag hai, to CACC poora. Minor clauses alag hain, to RACC nahi.]]');
multiq('Subsumption','acc','[[Which statements are true? ~~ Kaunse sahi hain?]]',[
 ['[[CACC includes predicate coverage ~~ CACC mein predicate coverage aa jaata hai]]',1],['[[GACC includes predicate coverage ~~ GACC mein predicate coverage aa jaata hai]]',0],['[[Clause coverage includes predicate coverage ~~ Clause coverage mein predicate coverage aa jaata hai]]',0],['[[Combinatorial coverage includes clause coverage ~~ Combinatorial coverage mein clause coverage aa jaata hai]]',1]],
 '[[Test GACC with p = a ⊕ b and the rows (T, T) and (F, F). ~~ GACC ko p = a ⊕ b par rows (T, T) aur (F, F) se jaancho.]]','[[For a ⊕ b both clauses always decide. (T, T) and (F, F) satisfy GACC, but p is false both times. ~~ a ⊕ b mein dono clauses hamesha faisla karte hain. (T, T) aur (F, F) se GACC ho gaya, par p dono baar false raha.]]');
};
