const G=require('../graph.js'),[SUM,ABS]=require('../programs.js');
const du=(p,v)=>G.du(G.parse(p.edges),...p.vars[v]),paths=d=>d.reduce((t,x)=>t+x.P.length,0),pre=p=>`<pre><code>${p.code.join('\n').replace(/</g,'&lt;')}</code></pre>`;
const list=d=>d.map(x=>`(${x.d}, ${x.u.replace('-','→')})`).join(', ');
module.exports=({group,num,mcq,multiq,mc,nm})=>{
mc('condition','[[Code: read x; x = x × 3; if x > 12 then A else B. Which input takes branch A? ~~ Code: read x; x = x × 3; if x > 12 then A else B. Kaunsa input branch A mein jaayega?]]',[
 ['x = 5',1,'[[Right, 15 > 12. ~~ Sahi, 15 > 12.]]'],['x = 4',0,'[[12 > 12 is false. ~~ 12 > 12 false hai.]]'],['x = 3',0,'[[9 is too small. ~~ 9 chhota hai.]]'],['x = 0',0,'[[0 stays 0. ~~ 0 to 0 hi rahega.]]']],
 '[[Write the decision with the input: 3x > 12. ~~ Decision ko input se likho: 3x > 12.]]','[[3x > 12 means x > 4, so 5 works. ~~ 3x > 12 yaani x > 4, isliye 5.]]');
nm('pairs',[['s'],['n'],['i']],v=>{const d=du(SUM,v);return{
 q:pre(SUM)+`<p>[[How many du-pairs does the variable ${v} have? Count each edge of a decision as one use. ~~ Variable ${v} ke kitne du-pairs hain? Decision ke har edge ko ek use gino.]]</p>`,a:d.length,
 w:[[SUM.vars[v][0].length+SUM.vars[v][1].length,'[[Pairs are not defs plus uses. ~~ Pairs matlab def plus use nahi.]]'],[d.length+1,'[[One pair too many. Is the def overwritten on the way? ~~ Ek zyada. Kya raaste mein def badal gaya?]]'],[d.length-1,'[[One pair is missing. Follow the loop once round. ~~ Ek chhoot gaya. Loop ka ek chakkar lagao.]]']],
 h:'[[List the defs, list the uses, then check each pair for a def-clear path. ~~ Defs likho, uses likho, phir har jodi ke liye def-clear path dekho.]]',s:`<p>${list(d)}: ${d.length}.</p>`}});
group('[[Count ~~ Gino]]');
num('Du-paths','dupaths',[[SUM,'s'],[SUM,'i'],[ABS,'x']],(p,v)=>{const d=du(p,v),n=paths(d);return{
 q:pre(p)+`<p>[[How many du-paths does ${v} have in total? ~~ ${v} ke kul kitne du-paths hain?]]</p>`,a:n,
 w:[[d.length,'[[That is the number of pairs. Some pairs have several paths. ~~ Ye pairs ki ginti hai. Kuch pairs ke kai path hote hain.]]']],
 h:'[[For each pair list all simple, def-clear paths. ~~ Har pair ke saare simple, def-clear paths likho.]]',s:`<p>${d.map(x=>x.P.map(y=>`[${y.join(',')}]`).join(', ')).join('; ')}: ${n}.</p>`}});
group('[[Understand ~~ Samjho]]');
mcq('Shapes of a CFG','shapes','[[Which edges belong to an if without else? ~~ Bina else wale if ke edges kaunse hain?]]',[
 ['1-2, 1-3, 2-3',1,'[[Right. 1-3 skips the body. ~~ Sahi. 1-3 body ko chhod deta hai.]]'],['1-2, 1-3, 2-4, 3-4',0,'[[That is if-else. ~~ Ye if-else hai.]]'],['1-2, 2-1, 1-3',0,'[[An edge back makes a loop. ~~ Peeche jaane wala edge loop banata hai.]]'],['1-2, 2-3',0,'[[There is no decision here. ~~ Yahan koi decision nahi.]]']],
 '[[What happens when the condition is false? ~~ Condition false ho to kya hoga?]]','[[When the condition is false, control jumps over the body. ~~ Condition false ho to control body ke upar se nikal jaata hai.]]');
multiq('Definitions and uses','defuse','[[Which statements about i = i + 1 are true? ~~ i = i + 1 ke baare mein kya sahi hai?]]',[
 ['[[It uses i ~~ Ye i ka use karta hai]]',1],['[[It defines i ~~ Ye i ko define karta hai]]',1],['[[The use comes before the def ~~ Use, def se pehle aata hai]]',1],['[[It is a p-use ~~ Ye p-use hai]]',0]],
 '[[The right side is computed first. ~~ Daayin taraf pehle calculate hoti hai.]]','[[The right side reads i, a c-use. Then the left side stores a new value, a def. ~~ Daayin taraf i padhti hai, c-use. Phir baayin taraf nayi value rakhti hai, def.]]');
mcq('Order of the criteria','criteria','[[Read → as "subsumes". Which order is right? ~~ → ko "subsume karta hai" padho. Kaunsa order sahi hai?]]',[
 ['All-du-paths → All-uses → All-defs',1,'[[Right. ~~ Sahi.]]'],['All-defs → All-uses → All-du-paths',0,'[[All-defs is the weakest. ~~ All-defs sabse kamzor hai.]]'],['All-uses → All-du-paths → All-defs',0,'[[One path per use is less than every path. ~~ Har use ka ek path, saare paths se kam hai.]]'],['All-du-paths → All-defs → All-uses',0,'[[One use is less than all uses. ~~ Ek use, saare uses se kam hai.]]']],
 '[[One use, all uses, all paths. ~~ Ek use, saare uses, saare paths.]]','[[Each step asks for more: one use, every use, every path to every use. ~~ Har kadam zyada maangta hai: ek use, har use, har use tak har path.]]');
};
