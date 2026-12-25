module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{
const fin=R=>{let z=.5;for(let i=0;i<500;i++)z=1-Math.exp(-R*z);return z};

nm('finq',[[2],[1.5],[3],[2.5]],R=>({
 q:`<p>A disease spreads in a well-mixed population with $R_0=${R}$. What share of the population is infected by the end of the outbreak? Give three decimal places.</p>`,
 a:+fin(R).toFixed(3),tol:.003,
 w:[[+(1-1/R).toFixed(3),'That is the herd immunity threshold, not the final size.'],[1,'An epidemic burns out before everyone is infected.'],[+(1-Math.exp(-R)).toFixed(3),'That puts z = 1 on the right. Iterate the equation until it settles.']],
 h:'Solve z = 1 − e^(−R0 z) by putting each answer back into the right side.',
 s:`<p>Iterating $z=1-e^{-${R}z}$ from $z=0.5$ settles at ${r(fin(R),3)}.</p>`}));

nm('tcq',[[4,20],[4,45.6],[6,42],[3,30]],(k1,k2)=>({
 q:`<p>A contact network has $\\langle k\\rangle=${k1}$ and $\\langle k^2\\rangle=${k2}$. Above what transmission chance per contact can a large outbreak occur? Give three decimal places.</p>`,
 a:+(k1/(k2-k1)).toFixed(3),tol:.002,
 w:[[+(1/k1).toFixed(3),'That ignores the spread of the degrees.'],[+(k1/k2).toFixed(3),'Subtract the mean in the denominator.'],[+((k2-k1)/k1).toFixed(3),'That is upside down.']],
 h:'Mean degree over the second moment minus the mean.',
 s:`<p>$${k1}/(${k2}-${k1})=${r(k1/(k2-k1),3)}$.</p>`}));

mc('gpq','In the projection G_P of a people–location graph, when are two people joined?',
[['When they were at the same location at the same time',1,'Right. That is when transmission can happen.'],
 ['When they visited the same location at any time',0,'Being there at different hours is no contact.'],
 ['When they live in the same district',0,'Demographic labels are on the nodes, not edges.'],
 ['When one visited a place the other later visited',0,'That is closer to the location projection.']],
'What has to be true for an infection to pass between two people?',
'People meet only if they share a place during overlapping times. Locations are joined in G_L when the same person visited both.');

group('Compute');
num('Herd immunity','sir',[[2],[3],[5],[1.6]],R=>({
 q:`<p>What share of a well-mixed population must be immune in advance to stop a disease with $R_0=${R}$? Give three decimal places.</p>`,
 a:+(1-1/R).toFixed(3),tol:.002,
 w:[[+(1/R).toFixed(3),'That is the share that may remain susceptible.'],[+fin(R).toFixed(3),'That is the final size without any vaccination.'],[+(1-1/(R*R)).toFixed(3),'One power of R0 only.']],
 h:'Make the effective reproduction number less than one.',
 s:`<p>$1-1/${R}=${r(1-1/R,3)}$.</p>`}));

num('R0 from rates','sir',[[0.5,0.2],[0.3,0.1],[0.8,0.5]],(b,g)=>({
 q:`<p>Infection rate $\\beta=${b}$ per day, recovery rate $\\gamma=${g}$ per day. What is $R_0$? Give two decimal places.</p>`,
 a:+(b/g).toFixed(3),tol:.006,
 w:[[+(g/b).toFixed(3),'That is upside down.'],[+(b*g).toFixed(3),'Divide, do not multiply.'],[+(b-g).toFixed(3),'That is the initial growth rate, not R0.']],
 h:'Infections per day times days infectious.',
 s:`<p>$${b}/${g}=${r(b/g,2)}$.</p>`}));

group('Understand');
mcq('Why hubs matter','hetero','Why is the epidemic threshold lower on a scale-free network than on a random one with the same average degree?',
[['People reached through a contact tend to have many contacts, and hubs raise the second moment of the degrees',1,'Right. The threshold depends on ⟨k²⟩.'],
 ['Scale-free networks have more edges',0,'Same average degree, same number of edges.'],
 ['Infections last longer on scale-free networks',0,'The disease is the same; the network differs.'],
 ['Random networks have no shortest paths',0,'They do.']],
'What appears in the denominator of the threshold?',
'The threshold is ⟨k⟩/(⟨k²⟩ − ⟨k⟩). Hubs make ⟨k²⟩ large, so a smaller transmission chance is enough for spread.');

mcq('Acquaintance immunisation','target','Vaccinating a random friend of each randomly chosen person works well because',
[['A friend is more likely than a random person to have many contacts',1,'Right. You are reached through an edge.'],
 ['Friends always live together',0,'Location is not the reason.'],
 ['It vaccinates more people',0,'The number vaccinated is the same.'],
 ['Random people never spread disease',0,'Everyone can spread it; hubs spread it more.']],
'How likely is a node to be reached by following an edge?',
'Following an edge lands on a node in proportion to its degree, so a random friend is biased towards hubs, without anyone knowing the network.');

multiq('Answering with projections','table','Which questions are answered with the location projection rather than the people projection?',
[['Which locations to close',1],['Where to place outbreak sensors',1],['Which locations to close at a given hour',1],['Whom to vaccinate first',0],['Whom to trace after a case',0]],
'Is the answer a place or a person?',
'Places come from the location projection, by centrality. Vaccination and tracing are about people, so they use the people projection.');

mcq('Static projections','proj','Why can a static projection overstate how far an infection can travel?',
[['It joins people whose meetings happened before one of them was infected',1,'Right. Time order is lost.'],
 ['It removes edges',0,'It keeps every meeting.'],
 ['It ignores locations entirely',0,'It is built from locations.'],
 ['It double counts people',0,'Each person is one node.']],
'Can you infect someone you met before you caught the disease?',
'Collapsing the day into one graph keeps every meeting but loses their order, so paths that are impossible in time look possible.');
};
