// the inputs of the table, and the claim of the demo about its sliders
{const way=(x,y)=>x!==3*y?0:x<=y+8?1:2;if(way(2,1)!==0||way(3,1)!==1||way(15,5)!==2)throw Error('week 7: table');const hit=[];for(let x=0;x<=20;x++)for(let y=0;y<=10;y++)if(way(x,y)===2)hit.push(x+','+y);if(hit.join('|')!=='15,5|18,6')throw Error('week 7: '+hit.join('|'))}
module.exports=({group,num,mcq,multiq,nm})=>{
nm('paths',[[3],[5],[6]],k=>({
 q:`<p>[[A method without loops has ${k} independent if statements, one after another. How many paths can symbolic execution find at most? ~~ Bina loop ke method mein ek ke baad ek ${k} alag if hain. Symbolic execution zyada se zyada kitne paths paayega?]]</p>`,a:2**k,
 w:[[2*k,'[[Each if doubles the number of paths. ~~ Har if paths ko dugna karta hai.]]'],[k+1,'[[That is V(G), the independent paths. ~~ Ye V(G) hai, independent paths.]]'],[k*k,'[[2 to the power k, not k squared. ~~ 2 ki power k, k ka square nahi.]]']],
 h:'[[One if: 2 paths. Two ifs: 4 paths. ~~ Ek if: 2 paths. Do if: 4 paths.]]',s:`<p>$2^{${k}}=${2**k}$.</p>`}));
group('[[Work it out ~~ Nikalo]]');
num('Path constraint','tree',[[2,3,20],[3,1,16],[4,2,30]],(a,b,c)=>{const x=Math.floor((c-b)/a)+1;return{
 q:`<pre><code>read x\ny = ${a} * x\ny = y + ${b}\nif y > ${c}:\n    A()</code></pre><p>[[What is the smallest integer x that reaches A? ~~ A tak pahunchane wala sabse chhota integer x kya hai?]]</p>`,a:x,
 w:[[x-1,'[[Put it in: y must be larger, not equal or smaller. ~~ Rakhkar dekho: y bada hona chahiye, barabar ya kam nahi.]]'],[Math.floor(c/a)+1,'[[The second assignment is missing in your constraint. ~~ Tumhare constraint mein doosra assignment chhoot gaya.]]']],
 h:'[[Write y with X only, then put it into the condition. ~~ y ko sirf X mein likho, phir condition mein rakho.]]',s:`<p>[[σ(y) = ${a}X + ${b}, so the constraint is ${a}X + ${b} > ${c}, which gives X = ${x}. ~~ σ(y) = ${a}X + ${b}, to constraint ${a}X + ${b} > ${c} hai, yaani X = ${x}.]]</p>`}});
group('[[Understand ~~ Samjho]]');
mcq('The next constraint','concolic','[[A concolic run gave the constraint C1 ∧ C2 ∧ C3. Nothing was turned yet. What is solved next? ~~ Concolic run se constraint C1 ∧ C2 ∧ C3 mila. Abhi kuch palta nahi. Agla kya hal hoga?]]',[
 ['C1 ∧ C2 ∧ ¬C3',1,'[[Right, the last one is turned first. ~~ Sahi, aakhri wala pehle palatta hai.]]'],['¬C1 ∧ ¬C2 ∧ ¬C3',0,'[[Only one condition is turned at a time. ~~ Ek baar mein ek hi condition palatti hai.]]'],['¬C1 ∧ C2 ∧ C3',0,'[[After turning C1, the later conditions may not even be reached. ~~ C1 palatne ke baad aage ki conditions shayad aayein hi nahi.]]'],['C1 ∧ C2',0,'[[This would allow the same path again. ~~ Isse wahi path phir aa sakta hai.]]']],
 '[[Think of the tree: go back one step and take the other branch. ~~ Tree socho: ek kadam peeche jao aur doosri branch lo.]]','[[It is a depth-first walk through the tree: the last unturned condition is negated. ~~ Ye tree mein depth-first chalna hai: aakhri bina palti condition not hoti hai.]]');
multiq('Limits','limits','[[Which of these make pure symbolic execution hard? ~~ In mein se kya akele symbolic execution ko mushkil banata hai?]]',[
 ['[[A loop whose length depends on the input ~~ Loop jiski lambai input par nirbhar ho]]',1],['[[A comparison with a hash value ~~ Hash value se tulna]]',1],['[[A call to a library without source code ~~ Bina source wali library ka call]]',1],['[[An assignment such as y = x + 1 ~~ y = x + 1 jaisa assignment]]',0]],
 '[[What can the solver not write as a simple formula? ~~ Solver kise aasaan formula mein nahi likh sakta?]]','[[Assignments only change the symbolic state. The other three give endless paths or constraints nobody can solve. ~~ Assignment sirf symbolic state badalta hai. Baaki teen se anant paths ya hal na hone wale constraints bante hain.]]');
};
