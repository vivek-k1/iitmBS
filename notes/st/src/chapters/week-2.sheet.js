const mem={
 prime:'[[Prime: simple, and as long as it can be. ~~ Prime: simple ho, aur jitna lamba ho sakta hai utna ho.]]',
 subsume:'[[CPC over PPC over EPC over EC over NC. ~~ CPC, phir PPC, EPC, EC, NC.]]'};
module.exports={mem,sheet:[['Paths',[
 ['Length','[[always ~~ hamesha]]','\\text{number of edges}','[[Count arrows, not circles. ~~ Teer gino, gole nahi.]]','paths'],
 ['Simple path','[[no node twice ~~ koi node do baar nahi]]','\\text{first}=\\text{last allowed}','[[Only a round trip may close. ~~ Sirf poora chakkar band ho sakta hai.]]','paths'],
 ['Prime path','[[maximal ~~ sabse lamba]]','\\text{not inside a longer simple path}','prime','find']]],
 ['Counting',[
 ['Edge pairs','[[per node ~~ har node par]]','\\sum_n \\text{in}(n)\\times\\text{out}(n)','[[Ways in times ways out. ~~ Andar ke raaste guna bahar ke raaste.]]','criteria'],
 ['Subsumption','[[compare criteria ~~ criteria ki tulna]]','\\text{CPC}\\Rightarrow\\text{PPC}\\Rightarrow\\text{EPC}\\Rightarrow\\text{EC}\\Rightarrow\\text{NC}','subsume','subsume'],
 ['Sidetrip, detour','[[a loop is in the way ~~ beech mein loop]]','\\text{same node back},\\ \\text{later node back}','[[Same door: sidetrip. Next door: detour. ~~ Wahi darwaza: sidetrip. Agla darwaza: detour.]]','tour']]]],
mistakes:['[[Forgetting paths such as [2,3,2] and [3,2,3], one for each start in the loop. ~~ [2,3,2] aur [3,2,3] bhool jaana. Loop mein har node se ek chakkar banta hai.]]','[[Leaving out length 0 when simple paths are counted. ~~ Simple paths ginte waqt length 0 chhod dena.]]','[[Mixing up the number of requirements with the number of test paths. ~~ Requirements ki ginti aur test paths ki ginti ko ek samajhna.]]']};
