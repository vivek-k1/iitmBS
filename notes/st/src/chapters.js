// The weeks in reading order. A week with `ready` needs chapters/<slug>.html, .js, .quiz.js and .sheet.js. The slug week-N links it to the week wise past questions.
const review=['Review',['cheat','check']];
module.exports=[
{part:'Quiz 1: weeks 1 to 4'},
{slug:'week-1',title:'Week 1: Why and how we test',line:'Fault, error and failure, the levels of testing, and what a test case is.',tex:'\\text{fault}\\to\\text{error}\\to\\text{failure}',ready:{
 desc:'Software testing week 1 in English and Hinglish: fault, error and failure, testing levels, maturity levels, test cases and JUnit.',
 intro:'[[A program can be wrong and still give the right answer. This week gives you the words for that, and shows who tests what, and when. ~~ Program galat hokar bhi sahi jawab de sakta hai. Is week mein iske liye sahi shabd milenge, aur ye ki kaun kya aur kab test karta hai.]]',
 groups:[['Ideas',['why','fault','levels']],['Practice',['maturity','case']],review],
 demos:{'d-fault':'Why did nobody notice?','d-level':'Which level finds it?'},lib:['graph.js']}},
{slug:'week-2',title:'Week 2: Graphs and coverage',line:'Paths, simple and prime paths, and the coverage criteria.',tex:'\\text{PPC}\\Rightarrow\\text{EPC}\\Rightarrow\\text{EC}\\Rightarrow\\text{NC}',ready:{
 desc:'Software testing week 2 in English and Hinglish: graphs, test paths, prime paths and node, edge, edge-pair and prime path coverage, with a graph lab.',
 intro:'[[Code becomes a graph, and "have I tested enough?" becomes a question you can count. Almost every paper asks you to count something from this week. ~~ Code ek graph ban jaata hai, aur "kya maine kaafi test kiya?" ginne wala sawaal ban jaata hai. Lagbhag har paper mein is week se kuch ginna hota hai.]]',
 colours:'[[Blue marks the path you are walking. A thick ring marks an exit node. ~~ Neela rang wo raasta hai jis par tum chal rahe ho. Mota gola exit node hai.]]',
 groups:[['Ideas',['graph','paths']],['Coverage',['criteria','lab','find']],review],
 demos:{'d-lab':'Graph lab'},lib:['graph.js','lab.js']}},
{slug:'week-3',title:'Week 3: Code as a graph, and data flow',line:'Control flow graphs, path conditions, definitions, uses and du-paths.',tex:'\\text{def}(x)\\leadsto\\text{use}(x)',ready:{
 desc:'Software testing week 3 in English and Hinglish: control flow graphs, path conditions, def-use pairs, du-paths and data flow coverage.',
 intro:'[[First you turn code into a graph. Then you follow one value from the line that sets it to the line that needs it. ~~ Pehle code ko graph banao. Phir ek value ka peecha karo: jahan wo set hui, wahan se jahan uski zaroorat hai.]]',
 groups:[['Control flow',['cfg','condition']],['Data flow',['defuse','dupaths','criteria']],review],
 demos:{'d-du':'Follow a variable'},lib:['graph.js','programs.js']}},
{slug:'week-4',title:'Week 4: Integration, state machines and classical coverage',line:'Stubs and drivers, coupling, FSM coverage, cyclomatic complexity and DD-paths.',tex:'V(G)=E-N+2P',ready:{
 desc:'Software testing week 4 in English and Hinglish: integration testing, stubs and drivers, coupling, finite state machines, cyclomatic complexity and DD-paths.',
 intro:'[[Every part works alone. Does the whole thing work? This week joins parts, tests machines that remember their state, and counts paths. ~~ Har hissa akela chalta hai. Kya sab milkar bhi chalenge? Is week mein hisse jodna, state yaad rakhne wali machines ko test karna, aur raaste ginna.]]',
 groups:[['Joining parts',['order','coupling']],['State machines',['fsm']],['Classical coverage',['classic','vg']],review],
 demos:{'d-order':'Build it up or down','d-fsm':'Metro gate','d-vg':'Count the paths'},lib:['graph.js','lab.js']}},
{part:'Quiz 2: weeks 5 to 8'},
{slug:'week-5',title:'Week 5: Logic coverage',line:'Predicates, clauses and active clause coverage.',tex:'p_c=p_{c=T}\\oplus p_{c=F}',ready:{
 desc:'Software testing week 5 in English and Hinglish: predicate, clause and combinatorial coverage, determination, GACC, CACC, RACC and MC/DC, with a logic lab.',
 intro:'[[One if can hold five conditions. Which rows of its truth table are worth a test? Those in which one condition alone decides. ~~ Ek if mein paanch conditions ho sakti hain. Truth table ki kaunsi rows test karne layak hain? Wahi, jahan ek condition akele faisla karti hai.]]',
 groups:[['Ideas',['predicate','basic']],['Active clauses',['determine','acc','lab','inactive']],review],
 demos:{'d-logic':'Logic lab'},lib:['logic.js']}},
{slug:'week-6',title:'Week 6: Logic on code and specifications',line:'Reachability, CNF and DNF, and solvers.',tex:'\\text{SAT},\\ \\text{SMT}',ready:{
 desc:'Software testing week 6 in English and Hinglish: logic coverage on code and specifications, reachability, CNF and DNF, SAT and SMT solvers.',
 intro:'[[In real code you cannot simply set a clause to true. You have to find the input that does it, or let a solver find it. ~~ Asli code mein clause ko seedhe true nahi kar sakte. Wo input dhoondhna padta hai jo aisa kare, ya solver se dhoondhwana padta hai.]]',
 groups:[['Where predicates live',['code','spec']],['Solving them',['forms','sat']],review],
 demos:{'d-sat':'Be the solver'},lib:['logic.js']}},
{slug:'week-7',title:'Week 7: Symbolic and concolic testing',line:'Symbolic execution and DART.',tex:'\\text{PC}\\land\\sigma',ready:{
 desc:'Software testing week 7 in English and Hinglish: symbolic execution, path constraints, execution trees, concolic testing and DART.',
 intro:'[[Why guess inputs, when the program itself can tell you which input it needs? ~~ Input ka andaza kyun lagana, jab program khud bata sakta hai ki use kaunsa input chahiye?]]',
 groups:[['Symbolic execution',['symbolic','tree','limits']],['Real and symbolic',['concolic','dart']],review],
 demos:{'d-concolic':'Find the error in three runs'},lib:['graph.js']}},
{slug:'week-8',title:'Week 8: Functional testing',line:'Boundary values, decision tables and input space partitioning.',tex:'\\text{ISP}',ready:{
 desc:'Software testing week 8 in English and Hinglish: equivalence classes, boundary value analysis, decision tables, input space partitioning and combination criteria.',
 intro:'[[You cannot see the code, and you cannot try every input. This week shows how to choose few inputs that still find the mistakes. ~~ Code dikhta nahi, aur har input try nahi kar sakte. Is week mein dekho ki kam inputs kaise chunein jo phir bhi galtiyan pakad lein.]]',
 groups:[['Choosing values',['functional','classes','bva','tables']],['Input space partitioning',['isp','combine']],review],
 demos:{'d-bva':'Three wrong programs','d-combo':'Test the pizza order'},lib:['combo.js']}},
{part:'End term: weeks 9 to 12'},
{slug:'week-9',title:'Week 9: Mutation testing',line:'Grammars, mutants and mutation score.',tex:'\\text{killed}/\\text{mutants}',ready:{
 desc:'Software testing week 9 in English and Hinglish: regular expressions, grammar coverage, mutation testing, killing mutants, mutation score and operators.',
 intro:'[[Who tests the tests? This week you put small mistakes into a program on purpose and watch whether your tests notice. ~~ Tests ko kaun test karega? Is week mein tum jaan-boojhkar program mein chhoti galtiyan daalte ho aur dekhte ho ki tests pakadte hain ya nahi.]]',
 groups:[['Syntax',['syntax']],['Mutation',['mutation','kill','operators']],review],
 demos:{'d-mutant':'Kill the mutants'},lib:['mutants.js']}},
{slug:'week-10',title:'Week 10: Object-oriented testing',line:'Yo-yo graphs, anomalies and coupling.',tex:'\\text{OO}',ready:{
 desc:'Software testing week 10 in English and Hinglish: overriding, hiding, polymorphism, yo-yo graphs, inheritance anomalies and coupling criteria.',
 intro:'[[In object-oriented code the method you read is often not the method that runs. This week shows where that goes wrong. ~~ Object-oriented code mein jo method tum padhte ho, aksar wahi nahi chalta. Is week mein dekho ye kahan bigadta hai.]]',
 groups:[['Objects',['oo','yoyo','anomalies']],['Coupling',['coupling']],review],
 demos:{'d-yoyo':'Follow the call'},lib:['yoyo.js']}},
{slug:'week-11',title:'Week 11: Web applications',line:'Bypass testing and atomic sections.',tex:'\\text{ATG}',ready:{
 desc:'Software testing week 11 in English and Hinglish: testing web applications, bypass testing, session data, atomic sections, component expressions and the ATG.',
 intro:'[[A web app runs in a browser you do not control, over a protocol that forgets. How do you test that? ~~ Web app aise browser mein chalti hai jo tumhare haath mein nahi, aise protocol par jo bhool jaata hai. Ise test kaise karein?]]',
 groups:[['Inputs',['web','bypass']],['Models',['atomic','atg']],review],
 demos:{'d-bypass':'Does the server check?'},lib:['graph.js']}},
{slug:'week-12',title:'Week 12: Regression, metrics and TDD',line:'Testing again after a change, and testing first.',tex:'\\text{red}\\to\\text{green}',ready:{
 desc:'Software testing week 12 in English and Hinglish: regression testing, test selection, non-functional testing, quality metrics and test-driven development.',
 intro:'[[Software changes every week. This week is about testing it again without testing everything, and about putting quality into numbers. ~~ Software har hafte badalta hai. Is week mein: sab kuch dobara test kiye bina phir se test karna, aur quality ko numbers mein rakhna.]]',
 groups:[['After a change',['regression','nonfunctional']],['Measure and build',['metrics','tdd']],review],
 demos:{'d-regress':'Which tests run again?'},lib:['suite.js']}}];
