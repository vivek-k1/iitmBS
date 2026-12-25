const mem={
 kill:'[[Weak: the state differs. Strong: the output differs. ~~ Weak: state alag. Strong: output alag.]]',
 score:'[[Killed over those that can be killed. ~~ Jo mare, bata jo mar sakte the.]]'};
module.exports={mem,sheet:[['Syntax',[
 ['Terminal, production','[[inputs with a grammar ~~ grammar wale inputs]]','\\text{PDC}\\Rightarrow\\text{TSC}','[[Count every alternative. ~~ Har option gino.]]','grammar']]],
 ['Mutation',[
 ['Killing','[[does a test see the change? ~~ test ko badlaav dikha?]]','\\text{weak}=RI,\\ \\text{strong}=RIP','kill','kill'],
 ['Mutation score','[[how good are the tests? ~~ tests kitne achhe?]]','\\frac{\\text{killed}}{\\text{all}-\\text{equivalent}}','score','score'],
 ['Operators','[[make mutants ~~ mutants banana]]','\\text{AOR, ROR, COR, ABS, BSR}','[[First letter: what it changes. ~~ Pehla akshar: kya badalta hai.]]','operators']]]],
mistakes:['[[Dividing by all mutants, with the equivalent ones. ~~ Equivalent mutants samet sabse bhaag dena.]]','[[Calling a mutant equivalent because your few tests did not kill it. ~~ Apne thode tests se na mare to mutant ko equivalent keh dena.]]','[[Counting rules instead of alternatives for production coverage. ~~ Production coverage mein options ki jagah rules ginna.]]']};
