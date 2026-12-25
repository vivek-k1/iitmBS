const mem={
 reach:'[[First get there, then write everything with inputs. ~~ Pehle wahan pahuncho, phir sab kuch inputs mein likho.]]',
 cnf:'[[CNF: and outside. DNF: or outside. ~~ CNF: bahar and. DNF: bahar or.]]',
 sat:'[[Satisfiable gives a test. Unsatisfiable means infeasible. ~~ Satisfiable se test milta hai. Unsatisfiable yaani infeasible.]]'};
module.exports={mem,sheet:[['Code and specifications',[
 ['Reach and control','[[a predicate inside code ~~ code ke andar ka predicate]]','\\text{reach}(P)\\land\\text{values}(P)','reach','code'],
 ['And-chain','[[preconditions ~~ preconditions]]','n+1\\text{ tests}','[[All true, then one false each time. ~~ Sab true, phir ek-ek false.]]','chain']]],
 ['Solvers',[
 ['CNF','[[input for a solver ~~ solver ka input]]','(a\\lor b)\\land(\\lnot a\\lor c)','cnf','forms'],
 ['SAT, SMT','[[find an input ~~ input dhoondhna]]','\\exists\\text{ values}: f=true','sat','sat'],
 ['Validity','[[always true? ~~ hamesha true?]]','f\\text{ valid}\\iff\\lnot f\\text{ unsat}','[[Hunt for a counterexample. ~~ Counterexample dhoondho.]]','sat']]]],
mistakes:['[[Forgetting the conditions on the way to the predicate. ~~ Predicate tak ke raaste ki conditions bhool jaana.]]','[[Giving a value for an internal variable instead of an input. ~~ Input ki jagah andar ke variable ki value de dena.]]','[[Writing ¬(a ∨ b) as ¬a ∨ ¬b. It is ¬a ∧ ¬b. ~~ ¬(a ∨ b) ko ¬a ∨ ¬b likh dena. Sahi hai ¬a ∧ ¬b.]]']};
