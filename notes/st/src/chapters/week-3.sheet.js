const mem={
 cfg:'[[A decision has two ways out. A loop has a way back. ~~ Decision se do raaste nikalte hain. Loop mein ek raasta wapas aata hai.]]',
 du:'[[Def to use, nobody repacks, no node twice. ~~ Def se use tak, beech mein koi dobara pack na kare, koi node do baar nahi.]]',
 order:'[[One use, all uses, all roads. ~~ Ek use, saare uses, saare raaste.]]'};
module.exports={mem,sheet:[['Control flow',[
 ['CFG','[[code to graph ~~ code se graph]]','\\text{block}\\to\\text{node},\\ \\text{jump}\\to\\text{edge}','cfg','shapes'],
 ['Path condition','[[find an input ~~ input nikalna]]','\\text{decisions in terms of inputs}','[[Always use the newest value. ~~ Hamesha nayi value lagao.]]','condition']]],
 ['Data flow',[
 ['c-use, p-use','[[a value is read ~~ value padhi jaaye]]','\\text{node},\\ \\text{edges of the decision}','[[c for computation, p for predicate. ~~ c computation, p predicate.]]','defuse'],
 ['Du-path','[[a value travels ~~ value safar kare]]','\\text{def-clear}\\land\\text{simple}','du','dupaths'],
 ['Subsumption','[[compare criteria ~~ criteria ki tulna]]','\\text{PPC}\\Rightarrow\\text{ADUPC}\\Rightarrow\\text{AUC}\\Rightarrow\\text{ADC}','order','criteria']]]],
mistakes:['[[Counting a def that is always overwritten before any use. ~~ Aisa def ginna jo use se pehle hi overwrite ho jaata hai.]]','[[Giving a p-use to one edge only. It belongs to every edge of the decision. ~~ p-use sirf ek edge ko dena. Wo decision ke har edge par hota hai.]]','[[Putting i++ of a for loop into the body node. ~~ for loop ke i++ ko body wale node mein daal dena.]]']};
