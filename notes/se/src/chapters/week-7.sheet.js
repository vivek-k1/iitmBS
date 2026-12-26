const mem={
 debug:'[[Repeat it, make it small, change one thing. ~~ Dobara laao, chhota karo, ek cheez badlo.]]',
 clean:'[[Good names, one job, no copies. ~~ Achhe naam, ek kaam, copy nahi.]]'};
module.exports={mem,sheet:[['Debugging',[
 ['Strategies','[[a failure is known ~~ failure pata hai]]','\\text{input, back, forward, black box}','debug','debugging'],
 ['Tools','[[look closer ~~ paas se dekho]]','\\text{log, diff, step, profile}','[[Values, files, lines, time. ~~ Values, files, lines, waqt.]]','debugging']]],
 ['Quality',[
 ['Cyclomatic complexity','[[is it too complicated? ~~ kya ye uljha hua hai?]]','\\text{decisions}+1','[[Loops count too. ~~ Loops bhi ginte hain.]]','metrics'],
 ['Clean code','[[always ~~ hamesha]]','\\text{name, one job, DRY}','clean','clean']]]],
mistakes:['[[Counting else as a decision. Only the condition counts. ~~ else ko decision ginna. Sirf condition ginti hai.]]','[[Calling a smell a bug. The program may still be right. ~~ Smell ko bug kehna. Program phir bhi sahi ho sakta hai.]]','[[Changing three things at once while debugging. ~~ Debugging mein ek saath teen cheezein badalna.]]']};
