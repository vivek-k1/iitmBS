const mem={
 bva:'[[On the edge, just inside, just outside. ~~ Kinaare par, zara andar, zara bahar.]]',
 isp:'[[Everybody in, nobody twice. ~~ Sab andar, koi do baar nahi.]]',
 combine:'[[All: multiply. Each: largest. Pair: two largest. Base: one plus the rest. ~~ All: guna. Each: sabse bada. Pair: do sabse bade. Base: ek plus baaki.]]'};
module.exports={mem,sheet:[['Values',[
 ['Boundary values','[[ranges ~~ ranges]]','4n+1,\\ 6n+1,\\ 5^n,\\ 7^n','bva','bva'],
 ['Decision table','[[combinations decide ~~ combinations se faisla]]','2^n\\text{ rules}','[[One rule, one test. ~~ Ek rule, ek test.]]','tables']]],
 ['Blocks',[
 ['Partition','[[choose blocks ~~ blocks chunna]]','\\text{complete}\\land\\text{disjoint}','isp','isp'],
 ['All, each, pair','[[combine blocks ~~ blocks jodna]]','\\prod B_i,\\ \\max B_i,\\ \\ge B_1B_2','combine','combine'],
 ['Base choice','[[one usual case ~~ ek aam case]]','1+\\sum(B_i-1)','[[Change one thing at a time. ~~ Ek baar mein ek cheez badlo.]]','combine']]]],
mistakes:['[[Forgetting the base test in base choice. ~~ Base choice mein base test bhool jaana.]]','[[Testing two invalid values in one test. ~~ Ek test mein do invalid values daalna.]]','[[Blocks that overlap at the edge, such as 0 to 10 and 10 to 20. ~~ Kinaare par takraate blocks, jaise 0 se 10 aur 10 se 20.]]']};
