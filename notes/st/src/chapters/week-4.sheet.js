const mem={
 order:'[[Stub answers, driver starts. ~~ Stub jawab deta hai, driver chalata hai.]]',
 coupling:'[[Last def on one side, first use on the other. ~~ Ek taraf last def, doosri taraf first use.]]',
 fsm:'[[State is node, transition is edge, guard comes before. ~~ State node hai, transition edge hai, guard pehle aata hai.]]',
 classic:'[[Statement is node, branch is edge. ~~ Statement yaani node, branch yaani edge.]]',
 vg:'[[Decisions plus one. DD: entry, then every branch. ~~ Decisions plus ek. DD: entry, phir har branch.]]'};
module.exports={mem,sheet:[['Joining',[
 ['Stub, driver','[[a module is missing ~~ module nahi bana]]','\\text{below}\\to\\text{stub},\\ \\text{above}\\to\\text{driver}','order','order'],
 ['Coupling','[[data crosses modules ~~ data module ke paar jaaye]]','\\text{last def}\\leadsto\\text{first use}','coupling','lastdef']]],
 ['Machines and code',[
 ['FSM','[[behaviour depends on the past ~~ behaviour pehle par nirbhar]]','\\text{state},\\ \\text{transition},\\ \\text{pair}','fsm','fsm'],
 ['Classical','[[old names ~~ purane naam]]','\\text{statement}=\\text{NC},\\ \\text{branch}=\\text{EC}','classic','classic']]],
 ['Counting',[
 ['Cyclomatic complexity','[[independent paths ~~ alag raaste]]','V(G)=E-N+2P','vg','vg'],
 ['DD-paths','[[decision to decision ~~ decision se decision]]','\\text{entry}+\\text{all branches of all decisions}','vg','dd']]]],
mistakes:['[[Writing a stub where a driver is needed. Ask whether the missing module calls or is called. ~~ Driver ki jagah stub likhna. Poocho: gayab module call karta hai ya call hota hai?]]','[[Taking P as 0. For one method P is 1. ~~ P ko 0 maan lena. Ek method ke liye P 1 hota hai.]]','[[Believing that condition coverage includes branch coverage. ~~ Ye maanna ki condition coverage mein branch coverage aa jaata hai.]]']};
