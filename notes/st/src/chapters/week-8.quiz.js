const C=require('../combo.js');
if(['ACoC','ECC','PWC','BCC'].map(k=>C[k]([3,2,4]).length).join()!=='24,4,12,7')throw Error('week 8: pizza '+['ACoC','ECC','PWC','BCC'].map(k=>C[k]([3,2,4]).length));
const L3=[[3,3,4],[2,4,5],[3,2,2]];
module.exports=({group,num,mcq,multiq,nm})=>{
nm('bcc',L3,(a,b,c)=>{const n=C.BCC([a,b,c]).length;return{
 q:`<p>[[Three characteristics have ${a}, ${b} and ${c} blocks. How many tests does base choice coverage need? ~~ Teen characteristics mein ${a}, ${b} aur ${c} blocks hain. Base choice coverage ko kitne tests chahiye?]]</p>`,a:n,
 w:[[a+b+c,'[[The base test already holds one block of each. ~~ Base test mein har ek ka ek block pehle se hai.]]'],[n-1,'[[Add the base test itself. ~~ Base test khud bhi jodo.]]'],[a*b*c,'[[That is all combinations. ~~ Ye all combinations hai.]]']],
 h:'[[One base test, then each other block once. ~~ Ek base test, phir har doosra block ek baar.]]',s:`<p>1 + ${a-1} + ${b-1} + ${c-1} = ${n}.</p>`}});
group('[[Count ~~ Gino]]');
num('Pair-wise','combine',[[4,3,2],[5,2,4],[3,3,2]],(a,b,c)=>{const s=[a,b,c].sort((x,y)=>y-x),n=s[0]*s[1];return{
 q:`<p>[[The characteristics have ${a}, ${b} and ${c} blocks. At least how many tests does pair-wise coverage need? ~~ Characteristics mein ${a}, ${b} aur ${c} blocks hain. Pair-wise coverage ko kam se kam kitne tests chahiye?]]</p>`,a:n,
 w:[[a*b*c,'[[That is all combinations. ~~ Ye all combinations hai.]]'],[s[0],'[[That is each choice. ~~ Ye each choice hai.]]'],[a*b+b*c+a*c,'[[That is the number of pairs. One test covers several pairs. ~~ Ye jodiyon ki ginti hai. Ek test kai jodiyan cover karta hai.]]']],
 h:'[[Which two characteristics have the most pairs? ~~ Kaunsi do characteristics ki sabse zyada jodiyan hain?]]',s:`<p>${s[0]} × ${s[1]} = ${n}.</p>`}});
num('Boundary value tests','bva',[[2,'Normal'],[3,'Normal'],[3,'Robust']],(n,k)=>{const a=(k==='Normal'?4:6)*n+1;return{
 q:`<p>[[A program has ${n} input variables, each with a range. How many tests does ${k.toLowerCase()} boundary value analysis give? ~~ Program mein ${n} input variables hain, har ek ki range hai. ${k} boundary value analysis se kitne tests milte hain?]]</p>`,a,
 w:[[a-1,'[[Add the test in which all are nominal. ~~ Wo test jodo jisme sab nominal hain.]]'],[(k==='Normal'?5:7)*n,'[[The all-nominal test is shared, count it once. ~~ Sab-nominal wala test ek hi baar gino.]]'],[5**n,'[[That is the worst case. ~~ Ye worst case hai.]]']],
 h:'[[Each variable adds its edge values. The nominal test comes once. ~~ Har variable apni kinaare wali values jodta hai. Nominal test ek baar.]]',s:`<p>${k==='Normal'?4:6} × ${n} + 1 = ${a}.</p>`}});
group('[[Understand ~~ Samjho]]');
mcq('A good partition','isp','[[A characteristic for a number x has the blocks x &lt; 0, x = 0 and x ≥ 0. What is wrong? ~~ Number x ki characteristic ke blocks hain x &lt; 0, x = 0 aur x ≥ 0. Kya galat hai?]]',[
 ['[[It is not disjoint ~~ Disjoint nahi hai]]',1,'[[Right, 0 lies in two blocks. ~~ Sahi, 0 do blocks mein hai.]]'],['[[It is not complete ~~ Complete nahi hai]]',0,'[[Every number lies in some block. ~~ Har number kisi na kisi block mein hai.]]'],['[[It needs four blocks ~~ Chaar blocks chahiye]]',0,'[[The number of blocks is free. ~~ Blocks ki ginti par koi rok nahi.]]'],['[[Nothing ~~ Kuch nahi]]',0,'[[Where does 0 belong? ~~ 0 kahan jaayega?]]']],
 '[[Try the value 0. ~~ Value 0 rakhkar dekho.]]','[[0 lies in x = 0 and in x ≥ 0. ~~ 0, x = 0 mein bhi hai aur x ≥ 0 mein bhi.]]');
multiq('Which includes which','combine','[[Which statements are true? ~~ Kaunse sahi hain?]]',[
 ['[[Pair-wise includes each choice ~~ Pair-wise mein each choice aa jaata hai]]',1],['[[Base choice includes pair-wise ~~ Base choice mein pair-wise aa jaata hai]]',0],['[[All combinations includes base choice ~~ All combinations mein base choice aa jaata hai]]',1],['[[Each choice needs as many tests as the largest characteristic has blocks ~~ Each choice ko utne tests chahiye jitne sabse badi characteristic ke blocks hain]]',1]],
 '[[Base choice changes only one block at a time. ~~ Base choice ek baar mein ek hi block badalta hai.]]','[[In base choice two blocks that are not base blocks never meet, so some pairs are missing. ~~ Base choice mein do non-base blocks kabhi saath nahi aate, isliye kuch jodiyan chhoot jaati hain.]]');
};
