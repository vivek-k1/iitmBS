const mem={
 coup:'[[Between modules: little. Inside a module: one job. ~~ Modules ke beech: kam. Module ke andar: ek kaam.]]',
 uml:'[[Triangle: is a. Filled diamond: owns. Hollow diamond: has. ~~ Triangle: is a. Bhara diamond: apna hissa. Khaali diamond: paas hai.]]'};
module.exports={mem,sheet:[['Modules',[
 ['Coupling','[[between two modules ~~ do modules ke beech]]','\\text{content}<\\text{common}<\\text{control}<\\text{stamp}<\\text{data}','coup','coupling'],
 ['Cohesion','[[inside one module ~~ ek module ke andar]]','\\text{coincidental}<\\dots<\\text{functional}','[[Why are they together? ~~ Saath kyun hain?]]','coupling']]],
 ['Objects',[
 ['Four ideas','[[class design ~~ class design]]','\\text{A, E, I, P}','[[Abstraction, encapsulation, inheritance, polymorphism. ~~ Abstraction, encapsulation, inheritance, polymorphism.]]','oo'],
 ['UML lines','[[read a class diagram ~~ class diagram padhna]]','\\triangle,\\ \\blacklozenge,\\ \\lozenge','uml','uml']]]],
mistakes:['[[Putting the diamond at the part. It sits at the whole. ~~ Diamond ko hisse par rakhna. Wo poori cheez par hota hai.]]','[[Mixing up the two words: coupling is between, cohesion is inside. ~~ Dono shabd mila dena: coupling beech mein, cohesion andar.]]','[[Using inheritance for "has a". A car has an engine, it is not an engine. ~~ "Has a" ke liye inheritance lagana. Car ke paas engine hai, car engine nahi.]]']};
