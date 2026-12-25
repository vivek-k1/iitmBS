const mem={
 xor:'[[Put true, put false, xor. ~~ True rakho, false rakho, xor karo.]]',
 acc:'[[General: free. Correlated: p changes. Restricted: only c changes. ~~ General: azaad. Correlated: p badle. Restricted: sirf c badle.]]'};
module.exports={mem,sheet:[['Simple criteria',[
 ['Predicate, clause','[[a quick check ~~ jaldi ki jaanch]]','p:T,F;\\ \\text{each }c:T,F','[[Whole or parts, neither covers the other. ~~ Poora ya hisse, koi doosre ko cover nahi karta.]]','basic'],
 ['Combinatorial','[[few clauses ~~ kam clauses]]','2^n','[[Every clause doubles it. ~~ Har clause dugna karta hai.]]','basic']]],
 ['Active clauses',[
 ['Determination','[[which clause decides ~~ kaun faisla karta hai]]','p_c=p_{c=T}\\oplus p_{c=F}','xor','determine'],
 ['Active clause coverage','[[many clauses, safety ~~ zyada clauses, safety]]','\\text{RACC}\\Rightarrow\\text{CACC}\\Rightarrow\\text{GACC}\\Rightarrow\\text{CC}','acc','acc'],
 ['Inactive clause coverage','[[a clause must not matter ~~ clause ka farak nahi padna chahiye]]','c\\in\\{T,F\\}\\times p\\in\\{T,F\\}','[[Four rows for each clause, some impossible. ~~ Har clause ki chaar rows, kuch namumkin.]]','inactive']]]],
mistakes:['[[Changing the order of the rows. Papers use row 1 = all true. ~~ Rows ka order badal dena. Paper mein row 1 = sab true hoti hai.]]','[[Treating a clause that appears twice as two clauses. ~~ Do baar aane wale ek hi clause ko do clause ginna.]]','[[Forgetting that p must change for CACC. ~~ Bhoolna ki CACC mein p badalna chahiye.]]']};
