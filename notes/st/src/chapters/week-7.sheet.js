const mem={
 pc:'[[Assignment changes σ, decision grows PC. ~~ Assignment σ badalta hai, decision PC badhata hai.]]',
 concolic:'[[Run, write, turn the last, solve. ~~ Chalao, likho, aakhri palto, hal karo.]]',
 dart:'[[Interface, driver, direction. ~~ Interface, driver, disha.]]'};
module.exports={mem,sheet:[['Symbolic',[
 ['Symbolic execution','[[one run for many inputs ~~ kai inputs ka ek run]]','PC\\land\\sigma(e)\\ \\text{or}\\ PC\\land\\lnot\\sigma(e)','pc','symbolic'],
 ['Path explosion','[[many decisions ~~ bahut decisions]]','\\le 2^k','[[Each if doubles. ~~ Har if dugna.]]','limits']]],
 ['Concolic',[
 ['Next input','[[after a run ~~ run ke baad]]','C_1\\land\\dots\\land\\lnot C_k','concolic','concolic'],
 ['DART','[[unit tests without a tester ~~ bina tester ke unit test]]','\\text{random}+\\text{directed}','dart','dart']]]],
mistakes:['[[Leaving program variables in the constraint. Only input symbols belong there. ~~ Constraint mein program ke variables chhod dena. Wahan sirf input ke symbols aate hain.]]','[[Turning several conditions at once. ~~ Ek saath kai conditions palat dena.]]','[[Using the old expression after a second assignment. ~~ Doosre assignment ke baad purana expression lagana.]]']};
