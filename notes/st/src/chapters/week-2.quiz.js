const G=require('../graph.js'),W=G.parse('1-2, 2-3, 3-2, 2-4');
// the worked example of the page
if(G.prime(W).map(p=>p.join('')).sort().join()!=='123,124,232,323,324'||G.simple(W).length!==13||G.prime(W).some(p=>!G.inside(p,['1','2','4'])&&!G.inside(p,[...'1232324'])))throw Error('week 2: the worked example is wrong');
const show=p=>p.map(x=>`[${x.join(',')}]`).join(', ');
module.exports=({group,num,mcq,multiq,mc,nm})=>{
mc('simple','[[Edges: 1-2, 2-3, 3-1, 3-4. Which path is simple? ~~ Edges: 1-2, 2-3, 3-1, 3-4. Kaunsa path simple hai?]]',[
 ['[1,2,3,1]',1,'[[Right. Only the first node comes back, and it is the last. ~~ Sahi. Sirf pehla node wapas aaya, aur wahi aakhri hai.]]'],
 ['[1,2,3,1,2]',0,'[[1 and 2 both appear twice. ~~ 1 aur 2 dono do baar aaye.]]'],
 ['[2,3,1,2,3]',0,'[[2 comes back in the middle. ~~ 2 beech mein wapas aa gaya.]]'],
 ['[1,3,4]',0,'[[There is no edge from 1 to 3. ~~ 1 se 3 tak edge nahi hai.]]']],
 '[[Which node may repeat, and where? ~~ Kaunsa node dohra sakta hai, aur kahan?]]','[[In a simple path only the first and the last node may be equal. ~~ Simple path mein sirf pehla aur aakhri node same ho sakta hai.]]');
const graphs=[['1-2, 2-3, 3-2, 2-4, 4-5'],['1-2, 1-3, 2-4, 3-4, 4-5, 4-6'],['1-2, 2-3, 2-4, 3-5, 4-5, 5-2, 5-6']];
nm('epc',graphs,t=>{const g=G.parse(t),a=G.pairs(g).length,mid=g.N.map(n=>[n,g.E.filter(e=>e[1]===n).length,g.next[n].length]).filter(x=>x[1]*x[2]);return{
 q:`<p>[[Edges: ${t}. How many edge pairs does edge-pair coverage require? ~~ Edges: ${t}. Edge-pair coverage ko kitne edge pairs chahiye?]]</p>`,a,
 w:[[g.E.length,'[[That is the number of edges. ~~ Ye edges ki ginti hai.]]'],[G.prime(g).length,'[[That is the number of prime paths. ~~ Ye prime paths ki ginti hai.]]']],
 h:'[[For each node multiply the edges that come in by the edges that go out. ~~ Har node ke liye andar aane wale edges ko bahar jaane walon se guna karo.]]',
 s:`<p>${mid.map(([n,i,o])=>`${n}: ${i} × ${o}`).join(', ')}. [[Together ${a}. ~~ Kul ${a}.]]</p>`}});
group('[[Count ~~ Gino]]');
num('Prime paths','find',[['1-2, 2-3, 3-4, 2-4'],['1-2, 1-3, 2-4, 3-4, 4-5'],['1-2, 2-3, 3-2, 2-4, 4-5']],t=>{const g=G.parse(t),p=G.prime(g);return{
 q:`<p>[[Edges: ${t}. How many prime paths does this graph have? ~~ Edges: ${t}. Is graph mein kitne prime paths hain?]]</p>`,a:p.length,
 w:[[G.simple(g).length,'[[Those are all simple paths. Drop the ones inside a longer one. ~~ Ye saare simple paths hain. Jo bade path ke andar hain, unhe hatao.]]'],[G.pairs(g).length,'[[Those are the edge pairs. ~~ Ye edge pairs hain.]]']],
 h:'[[Grow simple paths until they stop, then cross out the parts of longer ones. ~~ Simple paths ko badhao jab tak ruk na jaayein, phir bade paths ke hisse kaato.]]',s:`<p>${show(p)}: ${p.length}.</p>`}});
num('Simple paths','paths',[['1-2, 2-3'],['1-2, 1-3, 2-3'],['1-2, 2-1, 2-3']],t=>{const g=G.parse(t),p=G.simple(g);return{
 q:`<p>[[Edges: ${t}. How many simple paths are there? Count paths of length 0 too. ~~ Edges: ${t}. Kitne simple paths hain? Length 0 wale bhi gino.]]</p>`,a:p.length,
 w:[[p.length-g.N.length,'[[You left out the paths of length 0, one for each node. ~~ Length 0 wale chhoot gaye, har node ka ek.]]'],[G.prime(g).length,'[[Those are only the prime paths. ~~ Ye sirf prime paths hain.]]']],
 h:'[[Sort them by length: 0, 1, 2 and so on. ~~ Length ke hisaab se likho: 0, 1, 2 aur aage.]]',s:`<p>${show(p)}: ${p.length}.</p>`}});
group('[[Understand ~~ Samjho]]');
multiq('Subsumption','subsume','[[Which statements are true? ~~ Kaunse sahi hain?]]',[
 ['[[A test set with edge coverage also has node coverage, if every node touches an edge ~~ Edge coverage wala test set node coverage bhi deta hai, agar har node kisi edge se juda ho]]',1],
 ['[[Node coverage always gives edge coverage ~~ Node coverage se hamesha edge coverage mil jaata hai]]',0],
 ['[[Complete path coverage is impossible when the graph has a loop ~~ Loop ho to complete path coverage namumkin hai]]',1],
 ['[[A test set with a stronger criterion finds every fault a weaker one finds ~~ Mazboot criterion wala set wo saare fault pakadta hai jo kamzor wala pakadta hai]]',0]],
 '[[Think of an if without else. ~~ Bina else wale if ke baare mein socho.]]','[[In an if without else, one test visits all nodes but misses the edge that jumps over the body. Subsumption compares requirements, not faults found. ~~ Bina else wale if mein ek test saare nodes chhu leta hai, par body ke upar se jaane wala edge chhoot jaata hai. Subsumption requirements ki tulna hai, pakde gaye faults ki nahi.]]');
mcq('Sidetrips and detours','tour','[[The path is [1,2,4]. The test path is [1,2,3,2,4]. How is it toured? ~~ Path [1,2,4] hai. Test path [1,2,3,2,4] hai. Ye kaisa tour hai?]]',[
 ['[[With a sidetrip ~~ Sidetrip ke saath]]',1,'[[Right. It leaves at 2 and returns to 2. ~~ Sahi. 2 par nikla, 2 par hi lauta.]]'],
 ['[[Directly ~~ Seedha]]',0,'[[There is a 3 in between. ~~ Beech mein 3 aa gaya.]]'],
 ['[[Only with a detour ~~ Sirf detour ke saath]]',0,'[[The edge 2-4 is still used, so it is more than a detour. ~~ Edge 2-4 phir bhi chala, to ye detour se behtar hai.]]'],
 ['[[Not at all ~~ Bilkul nahi]]',0,'[[Edges 1-2 and 2-4 appear in the right order. ~~ Edges 1-2 aur 2-4 sahi order mein hain.]]']],
 '[[Where does it leave, and where does it come back? ~~ Kahan se nikla, kahan wapas aaya?]]','[[Same node out and in: sidetrip. Back at a later node: detour. ~~ Usi node par wapas: sidetrip. Agle node par wapas: detour.]]');
};
