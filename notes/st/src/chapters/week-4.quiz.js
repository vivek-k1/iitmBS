const G=require('../graph.js');
// the count of the official key for the paper with 7 DD-paths, and the gate: 8 pairs need 9 events
if(G.dd(G.parse('1-2, 2-3, 2-8, 8-9, 3-4, 4-2, 3-5, 5-6, 6-2, 5-7, 7-9')).length!==7)throw Error('week 4: DD-paths');
{const T=[['C','O'],['C','C'],['O','C'],['O','O']],need=8;let best=0,layer=[['C',-1,0]];const seen=new Set();for(let n=1;!best&&n<14;n++){const nx=[];for(const[s,l,mask]of layer)T.forEach((t,i)=>{if(t[0]!==s)return;let m=mask;if(l>=0)m|=1<<(l*4+i);const k=t[1]+i+':'+m;if(seen.has(k))return;seen.add(k);if(m.toString(2).split('1').length-1===need)best=n;nx.push([t[1],i,m])});layer=nx}if(best!==9)throw Error('week 4: gate needs '+best)}
module.exports=({group,num,mcq,multiq,mc})=>{
mc('stub','[[The payment module is ready. The order module that calls it is not. What do you write? ~~ Payment module taiyaar hai. Use call karne wala order module nahi bana. Tum kya likhoge?]]',[
 ['[[A driver ~~ Driver]]',1,'[[Right. It plays the caller. ~~ Sahi. Wo caller ka role karta hai.]]'],['[[A stub ~~ Stub]]',0,'[[A stub is called, it does not call. ~~ Stub ko call kiya jaata hai, wo call nahi karta.]]'],['[[Both ~~ Dono]]',0,'[[Payment calls nobody here. ~~ Yahan payment kisi ko call nahi karta.]]'],['[[Nothing ~~ Kuch nahi]]',0,'[[Somebody has to start it. ~~ Kisi ko to ise chalana padega.]]']],
 '[[Is the missing module above or below? ~~ Jo module nahi hai, wo upar hai ya neeche?]]','[[The missing part is above, so a driver starts the module. ~~ Gayab module upar hai, isliye driver use chalata hai.]]');
group('[[Count ~~ Gino]]');
num('Cyclomatic complexity','vg',[[6,9,1],[8,11,1],[12,14,2]],(n,e,p)=>({
 q:`<p>[[A graph has ${n} nodes, ${e} edges and ${p} connected ${p>1?'components':'component'}. What is V(G)? ~~ Graph mein ${n} nodes, ${e} edges aur ${p} connected component hai. V(G) kitna hai?]]</p>`,a:e-n+2*p,
 w:[[e-n,'[[Add 2P at the end. ~~ Aakhir mein 2P jodo.]]'],[n-e+2*p,'[[Nodes and edges are swapped. ~~ Nodes aur edges ulte ho gaye.]]'],[e-n+p,'[[It is 2P, not P. ~~ 2P hai, P nahi.]]']],
 h:'V(G) = E − N + 2P',s:`<p>$${e}-${n}+2\\times${p}=${e-n+2*p}$.</p>`}));
num('DD-paths','dd',[['1-2, 2-3, 3-2, 2-4'],['1-2, 2-3, 2-4, 3-5, 4-5'],['1-2, 2-3, 3-4, 3-5, 4-6, 5-6, 6-2, 2-7']],t=>{const g=G.parse(t),d=G.dd(g);return{
 q:`<p>[[Edges: ${t}. How many DD-paths are there, from decision to decision? ~~ Edges: ${t}. Decision se decision tak kitne DD-paths hain?]]</p>`,a:d.length,
 w:[[g.E.length,'[[That is the number of edges. ~~ Ye edges ki ginti hai.]]'],[G.vg(g),'[[That is V(G). ~~ Ye V(G) hai.]]'],[d.length-1,'[[Do not forget the path from the entry. ~~ Entry wala path mat bhoolo.]]']],
 h:'[[One from the entry, and one for each branch of each decision. ~~ Ek entry se, aur har decision ki har branch se ek.]]',s:`<p>${d.map(p=>`[${p.join(',')}]`).join(', ')}: ${d.length}.</p>`}});
group('[[Understand ~~ Samjho]]');
mcq('Integration orders','order','[[Which approach needs no scaffolding? ~~ Kis tareeke mein scaffolding nahi chahiye?]]',[
 ['Big bang',1,'[[Right, all modules are joined at once. ~~ Sahi, saare modules ek saath jud jaate hain.]]'],['Top-down',0,'[[It needs stubs. ~~ Isme stubs lagte hain.]]'],['Bottom-up',0,'[[It needs drivers. ~~ Isme drivers lagte hain.]]'],['Sandwich',0,'[[It needs both. ~~ Isme dono lagte hain.]]']],
 '[[Scaffolding means stubs and drivers. ~~ Scaffolding matlab stubs aur drivers.]]','[[Big bang joins everything at once. It saves code but makes faults hard to locate. ~~ Big bang sab ek saath jodta hai. Code bachta hai, par fault dhoondhna mushkil.]]');
mcq('Kinds of coupling','coupling','[[Two units write to and read from the same file. Which coupling is it? ~~ Do units ek hi file mein likhte aur padhte hain. Kaunsi coupling?]]',[
 ['External device coupling',1,'[[Right, the file is outside the program. ~~ Sahi, file program ke bahar hai.]]'],['Parameter coupling',0,'[[Nothing is passed in a call. ~~ Call mein kuch pass nahi hua.]]'],['Shared data coupling',0,'[[That means a data object inside the program. ~~ Wo program ke andar ka data object hai.]]'],['[[No coupling ~~ Koi coupling nahi]]',0,'[[They depend on each other through the file. ~~ File ke zariye dono ek doosre par nirbhar hain.]]']],
 '[[Is the shared thing inside or outside the program? ~~ Share ki cheez program ke andar hai ya bahar?]]','[[Both access the same external thing, here a file. ~~ Dono ek hi bahar ki cheez chhute hain, yahan file.]]');
multiq('State machines','fsm','[[Which statements are true? ~~ Kaunse sahi hain?]]',[
 ['[[Edge coverage on the graph is transition coverage ~~ Graph ka edge coverage hi transition coverage hai]]',1],['[[A guard must hold before the transition is taken ~~ Transition se pehle guard sach hona chahiye]]',1],['[[State coverage subsumes transition coverage ~~ State coverage transition coverage ko subsume karta hai]]',0],['[[Two transitions in a row are one edge pair ~~ Lagataar do transitions ek edge pair hain]]',1]],
 '[[Translate the words: state is node, transition is edge. ~~ Shabd badlo: state yaani node, transition yaani edge.]]','[[It is the other way round: transition coverage subsumes state coverage. ~~ Ulta hai: transition coverage state coverage ko subsume karta hai.]]');
mcq('Condition and branch coverage','classic','[[For the decision a or b, which two tests give condition coverage but not branch coverage? ~~ Decision a or b ke liye kaunse do tests condition coverage dete hain par branch coverage nahi?]]',[
 ['(T, F), (F, T)',1,'[[Right, the decision is true both times. ~~ Sahi, decision dono baar true hai.]]'],['(T, T), (F, F)',0,'[[Here the decision is true once and false once. ~~ Yahan decision ek baar true, ek baar false hai.]]'],['(T, T), (T, F)',0,'[[a is never false. ~~ a kabhi false nahi hua.]]'],['(F, F), (F, T)',0,'[[a is never true. ~~ a kabhi true nahi hua.]]']],
 '[[Each condition both ways, the decision only one way. ~~ Har condition dono tarah, decision sirf ek tarah.]]','[[a and b are both true once and false once, but a or b is true in both tests. ~~ a aur b dono ek-ek baar true aur false hue, par a or b dono tests mein true raha.]]');
};
