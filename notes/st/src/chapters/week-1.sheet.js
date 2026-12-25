const mem={
 vv:'[[Verification: built right. Validation: right thing built. ~~ Verification: sahi tareeke se bana. Validation: sahi cheez bani.]]',
 rip:'[[Reach the line, spoil the state, show it outside. ~~ Line tak pahuncho, state bigde, bahar dikhe.]]',
 maturity:'[[0 debug, 1 works, 2 fails, 3 risk, 4 mindset. ~~ 0 debug, 1 sahi hai, 2 fail hota hai, 3 risk, 4 soch.]]'};
module.exports={mem,sheet:[['Words',[
 ['Fault, error, failure','[[a program is wrong ~~ program galat ho]]','\\text{code}\\to\\text{state}\\to\\text{output}','[[Crack, damp wall, wet bed. ~~ Daraar, seelan, geela bistar.]]','words'],
 ['RIP','[[a test must reveal a fault ~~ test ko fault pakadna ho]]','\\text{reach}\\land\\text{infect}\\land\\text{propagate}','rip','rip'],
 ['V and V','[[two checks ~~ do jaanch]]','\\text{specification}\\ \\text{or}\\ \\text{user need}','vv','vv']]],
 ['Process',[
 ['Levels','[[from small to large ~~ chhote se bade]]','\\text{unit},\\text{module},\\text{integration},\\text{system},\\text{acceptance}','[[Opposite sides of the V. ~~ V ke aamne-saamne ke hisse.]]','levels'],
 ['Maturity','[[a team is described ~~ team ka varnan ho]]','0\\to4','maturity','maturity'],
 ['Test case','[[four parts ~~ chaar hisse]]','\\text{prefix},\\text{values},\\text{expected},\\text{postfix}','[[Set up, act, compare, clean up. ~~ Taiyaari, kaam, milaan, safai.]]','case']]]],
mistakes:['[[Calling a wrong variable a failure. It is an error until somebody can see it. ~~ Galat variable ko failure kehna. Jab tak bahar na dikhe, wo error hai.]]','[[Treating regression testing as a level. ~~ Regression testing ko ek level samajhna.]]','[[Swapping expected and actual in assertEquals. ~~ assertEquals mein expected aur actual ulta likhna.]]']};
