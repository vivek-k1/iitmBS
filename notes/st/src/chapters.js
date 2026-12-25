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
{slug:'week-5',title:'Week 5: Logic coverage',line:'Predicates, clauses and active clause coverage.',tex:'p_c=p_{c=T}\\oplus p_{c=F}'},
{slug:'week-6',title:'Week 6: Logic on code and specifications',line:'Reachability, CNF and DNF, and solvers.',tex:'\\text{SAT},\\ \\text{SMT}'},
{slug:'week-7',title:'Week 7: Symbolic and concolic testing',line:'Symbolic execution and DART.',tex:'\\text{PC}\\land\\sigma'},
{slug:'week-8',title:'Week 8: Functional testing',line:'Boundary values, decision tables and input space partitioning.',tex:'\\text{ISP}'},
{part:'End term: weeks 9 to 12'},
{slug:'week-9',title:'Week 9: Mutation testing',line:'Grammars, mutants and mutation score.',tex:'\\text{killed}/\\text{mutants}'},
{slug:'week-10',title:'Week 10: Object-oriented testing',line:'Yo-yo graphs, anomalies and coupling.',tex:'\\text{OO}'},
{slug:'week-11',title:'Week 11: Web applications',line:'Bypass testing and atomic sections.',tex:'\\text{ATG}'},
{slug:'week-12',title:'Week 12: Regression, metrics and TDD',line:'Testing again after a change, and testing first.',tex:'\\text{red}\\to\\text{green}'}];
