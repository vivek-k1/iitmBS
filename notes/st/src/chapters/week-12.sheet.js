const mem={
 regress:'[[Select now, minimise for good, prioritise the order. ~~ Select abhi ke liye, minimise hamesha ke liye, prioritise order ke liye.]]',
 metrics:'[[Good part over the whole. ~~ Achha hissa bata poora.]]',
 tdd:'[[Red, green, clean. ~~ Red, green, clean.]]'};
module.exports={mem,sheet:[['After a change',[
 ['Selection','[[one change ~~ ek badlaav]]','\\text{tests that touch the change}','regress','choose'],
 ['Load, stress','[[many users ~~ bahut users]]','\\le\\text{expected},\\ >\\text{expected}','[[Load: as planned. Stress: until it breaks. ~~ Load: jitna socha. Stress: tootne tak.]]','nonfunctional']]],
 ['Numbers',[
 ['Defect density','[[compare modules ~~ modules ki tulna]]','\\frac{\\text{defects}}{\\text{KLOC}}','[[Per thousand lines. ~~ Har hazaar lines par.]]','metrics'],
 ['DRE','[[how good was testing? ~~ testing kitni achhi thi?]]','\\frac{\\text{before}}{\\text{before}+\\text{after}}','metrics','metrics'],
 ['Availability','[[how often is it up? ~~ kitna chalta rehta hai?]]','\\frac{MTTF}{MTTF+MTTR}','[[Up time over all time. ~~ Chalne ka waqt bata poora waqt.]]','metrics']]],
 ['Test first',[['TDD','[[new code ~~ naya code]]','\\text{red}\\to\\text{green}\\to\\text{refactor}','tdd','tdd']]]],
mistakes:['[[Dividing by lines instead of thousand lines. ~~ Hazaar lines ki jagah lines se bhaag dena.]]','[[Mixing up MTBF and MTTF. MTBF also holds the repair time. ~~ MTBF aur MTTF ko ek samajhna. MTBF mein theek karne ka waqt bhi hai.]]','[[Calling every failed regression test a bug in the code. ~~ Har fail regression test ko code ka bug keh dena.]]']};
