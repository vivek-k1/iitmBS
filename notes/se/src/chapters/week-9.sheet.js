const mem={
 black:'[[One from each class, plus the edges. ~~ Har class se ek, aur kinaare.]]',
 white:'[[Rooms, doors, routes. ~~ Kamre, darwaze, raaste.]]'};
module.exports={mem,sheet:[['Kinds',[
 ['Levels','[[who tests what ~~ kaun kya test kare]]','\\text{unit}\\to\\text{integration}\\to\\text{system}\\to\\text{acceptance}','[[From one function to the customer. ~~ Ek function se customer tak.]]','levels'],
 ['Black box','[[only the requirement ~~ sirf requirement]]','\\text{classes}+\\text{boundaries}','black','black']]],
 ['White box',[
 ['Coverage','[[the code is known ~~ code pata hai]]','\\text{path}\\Rightarrow\\text{branch}\\Rightarrow\\text{statement}','white','white'],
 ['Multiple conditions','[[and, or in a decision ~~ decision mein and, or]]','2^n','[[Every condition doubles. ~~ Har condition dugna.]]','white'],
 ['Stub, driver','[[modules are missing ~~ modules gayab]]','\\text{below}\\mid\\text{above}','[[Stub answers, driver calls. ~~ Stub jawab deta hai, driver call karta hai.]]','integration']]]],
mistakes:['[[Leaving out the invalid classes. ~~ Invalid classes chhod dena.]]','[[Taking full statement coverage for full branch coverage. ~~ Poore statement coverage ko poora branch coverage samajhna.]]','[[Mixing up stubs and drivers. ~~ Stubs aur drivers mila dena.]]']};
