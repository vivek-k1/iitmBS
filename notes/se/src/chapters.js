// The weeks in reading order. A week with `ready` needs chapters/<slug>.html, .js, .quiz.js and .sheet.js. The slug week-N links it to the week wise past questions.
const review=['Review',['cheat','check']];
module.exports=[
{part:'Quiz 1: weeks 1 to 4'},
{slug:'week-1',title:'Week 1: How software gets built',line:'The phases, waterfall, prototype, spiral and agile.',tex:'\\text{plan}\\to\\text{build}\\to\\text{learn}',ready:{
 desc:'Software engineering week 1 in English and Hinglish: phases of the development process, waterfall, prototype, spiral and agile models.',
 intro:'[[Writing code is the small part. This week is about the order of the work, and about when you find out that you built the wrong thing. ~~ Code likhna chhota hissa hai. Ye week kaam ke order ke baare mein hai, aur is baare mein ki galat cheez banayi ye kab pata chalta hai.]]',
 groups:[['The process',['phases']],['Models',['plan','agile','choose']],review],
 demos:{'d-late':'When does the customer notice?','d-model':'Which model fits?'},lib:['sorter.js']}},
{slug:'week-2',title:'Week 2: Requirements',line:'Users, gathering techniques, functional and non-functional requirements, user stories.',tex:'\\text{who},\\ \\text{what},\\ \\text{why}',ready:{
 desc:'Software engineering week 2 in English and Hinglish: types of users, gathering requirements, functional and non-functional requirements, SRS, user stories and BDD.',
 intro:'[[The most expensive bug is the one in the wish itself. This week you learn whom to ask, how to ask, and how to write the answer down. ~~ Sabse mehenga bug khwahish mein hi hota hai. Is week mein: kisse poochna hai, kaise poochna hai, aur jawab kaise likhna hai.]]',
 groups:[['Finding out',['users','gather']],['Writing down',['kinds','srs','stories']],review],
 demos:{'d-req':'Functional or not?','d-smart':'What is missing in this story?'},lib:['sorter.js']}},
{slug:'week-3',title:'Week 3: User interfaces',line:'Usability goals, prototypes, heuristics and heuristic evaluation.',tex:'\\text{see},\\ \\text{act},\\ \\text{understand}',ready:{
 desc:'Software engineering week 3 in English and Hinglish: usability goals, prototyping, design heuristics and heuristic evaluation.',
 intro:'[[If users press the wrong button, the button is wrong, not the user. This week gives names to what makes a screen easy. ~~ User galat button dabaye to galti button ki hai, user ki nahi. Is week mein un cheezon ke naam hain jo screen ko aasaan banati hain.]]',
 groups:[['Goals and drafts',['goals','prototypes']],['Judging a design',['heuristics','evaluation']],review],
 demos:{'d-fix':'Repair this ticket screen','d-heur':'Which heuristic is it?'},lib:['sorter.js']}},
{slug:'week-4',title:'Week 4: Managing a project',line:'Estimation with COCOMO, critical path, risk and Scrum.',tex:'E=a\\,(KLOC)^b',ready:{
 desc:'Software engineering week 4 in English and Hinglish: COCOMO, Delphi, work breakdown, Gantt charts, critical path, risk exposure and Scrum, with calculators.',
 intro:'[[How long will it take, what must not be late, and what could go wrong? Nearly every paper asks you to calculate something from this week. ~~ Kitna waqt lagega, kya late nahi hona chahiye, aur kya bigad sakta hai? Lagbhag har paper mein is week se kuch calculate karna hota hai.]]',
 groups:[['Planning',['estimate','schedule','risk']],['Agile projects',['scrum']],review],
 demos:{'d-cocomo':'Person-months','d-cpm':'Which task may not be late?'},lib:['plan.js']}},
{part:'Quiz 2: weeks 5 to 8'},
{slug:'week-5',title:'Week 5: Software design',line:'Coupling, cohesion, object-oriented design and UML.',tex:'\\text{UML}',ready:{
 desc:'Software engineering week 5 in English and Hinglish: coupling and cohesion, object-oriented design and UML class and sequence diagrams, with practice.',
 intro:'[[Good design means parts that know little about each other and do one job each. Papers ask you to name the kind of coupling or cohesion, and to read a UML line. ~~ Achhe design mein hisse ek doosre ke baare mein kam jaante hain aur har ek ek hi kaam karta hai. Paper mein coupling ya cohesion ka naam batana hota hai, aur UML ki line padhni hoti hai.]]',
 groups:[['Modules',['parts','coupling']],['Objects and UML',['oo','uml']],review],
 demos:{'d-coup':'Which coupling is it?','d-uml':'Read the line'},lib:['sorter.js']}},
{slug:'week-6',title:'Week 6: Version control and code review',line:'Git, issues and reviews.',tex:'\\text{git}',ready:{
 desc:'Software engineering week 6 in English and Hinglish: Git add, commit and push, branches and merge conflicts, issues and code review, with a demo.',
 intro:'[[Where is my change right now, and who can see it? This week is about working on one code base with other people. ~~ Mera badlaav abhi kahan hai, aur use kaun dekh sakta hai? Ye week doosron ke saath ek hi code par kaam karne ke baare mein hai.]]',
 groups:[['Git',['git','branches']],['Working together',['issues','review']],review],
 demos:{'d-git':'Where is my change?'}}},
{slug:'week-7',title:'Week 7: Writing good code',line:'Debugging, metrics and clean code.',tex:'\\text{clean}',ready:{
 desc:'Software engineering week 7 in English and Hinglish: debugging strategies and tools, cyclomatic complexity, clean code and code smells, with demos.',
 intro:'[[Something is wrong: how do you find it, how do you measure how tangled the code is, and how do you keep it readable? ~~ Kuch galat hai: kaise dhoondhoge, code kitna uljha hai ye kaise naapoge, aur use padhne layak kaise rakhoge?]]',
 groups:[['Debugging',['debugging']],['Code quality',['metrics','clean']],review],
 demos:{'d-debug':'Which way do you take?','d-cc':'Count the paths of a function'},lib:['sorter.js']}},
{slug:'week-8',title:'Week 8: Architecture and patterns',line:'Architecture styles, SOLID and design patterns.',tex:'\\text{SOLID}',ready:{
 desc:'Software engineering week 8 in English and Hinglish: architecture styles, the SOLID principles and design patterns such as factory, builder, adapter, facade, observer and strategy.',
 intro:'[[How are the big parts arranged, how do you judge a class, and which standard answer fits a repeating problem? ~~ Bade hisse kaise sajaye jaate hain, class ko kaise jaanchte hain, aur baar-baar aane wali mushkil ka kaunsa standard jawab hai?]]',
 groups:[['Architecture',['architecture']],['Principles',['solid']],['Patterns',['patterns']],review],
 demos:{'d-solid':'Which letter is broken?','d-pattern':'Name the pattern','d-factory':'A new way to pay'},lib:['sorter.js']}},
{part:'End term: weeks 9 to 12'},
{slug:'week-9',title:'Week 9: Software testing',line:'Levels, black box, white box and TDD.',tex:'\\text{test}',ready:{
 desc:'Software engineering week 9 in English and Hinglish: levels of testing, equivalence classes, boundary values, statement, branch and path coverage, stubs and drivers.',
 intro:'[[Which tests, written how, and how do you know they are enough? Papers ask for equivalence classes, coverage and the right integration approach. ~~ Kaunse tests, kaise likhe, aur kaise pata chale ki kaafi hain? Paper mein equivalence classes, coverage aur sahi integration approach poochte hain.]]',
 groups:[['Kinds of tests',['levels','black']],['Code coverage',['white']],['Putting it together',['integration']],review],
 demos:{'d-cover':'One test, all lines'},lib:['cover.js']}},
{slug:'week-10',title:'Week 10: Deployment and monitoring',line:'Deployment strategies, hosting, continuous integration and monitoring.',tex:'\\text{CI}',ready:{
 desc:'Software engineering week 10 in English and Hinglish: environments, blue/green and canary releases, bare metal, IaaS, PaaS and SaaS, continuous integration and monitoring.',
 intro:'[[How does a new version reach the users safely, where does it run, and how do you notice that it hurts? ~~ Naya version users tak surakshit kaise pahunchta hai, kahan chalta hai, aur kaise pata chalta hai ki dikkat ho rahi hai?]]',
 groups:[['Releasing',['environments','strategies']],['Running it',['hosting','ci','monitoring']],review],
 demos:{'d-deploy':'The new version has a bug'}}},
{slug:'week-11',title:'Week 11: Teams and engineers',line:'Team roles, communication and decisions.',tex:'\\text{team}',ready:{
 desc:'Software engineering week 11 in English and Hinglish: the roles in a software company, macro and micro decisions, conceptual integrity and tools for sharing knowledge.',
 intro:'[[Who does what, which decisions deserve long talks, and how does a team keep what it knows? ~~ Kaun kya karta hai, kin faislon par lambi baat banti hai, aur team jo jaanti hai use kaise sambhalti hai?]]',
 groups:[['People',['roles']],['Choices',['decisions','sharing']],review],
 demos:{'d-role':'Whose job is it?'},lib:['sorter.js']}}];
