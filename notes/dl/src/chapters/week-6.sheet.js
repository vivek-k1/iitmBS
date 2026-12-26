const mem={
 l2:'[[L2 shrinks every weight a little before each step. L1 pushes small weights to exactly 0. ~~ L2 har step se pehle har weight ko thoda sikodta hai. L1 chhote weights ko theek 0 par dhakelta hai.]]',
 early:'[[Stop when the validation error is lowest. Average models whose mistakes differ. ~~ Jab validation error sabse kam ho tab ruko. Aise models ka average lo jinki galtiyan alag hon.]]',
 dropout:'[[Drop each hidden unit with probability 1 minus p while training. At test time use all units with weights times p. ~~ Training mein har hidden unit ko 1 minus p probability se drop karo. Test par saare units lo, weights guna p.]]'};
module.exports={mem,sheet:[['Penalties',[
 ['L2','[[weight decay ~~ weight decay]]','\\tilde L=L+\\tfrac{\\alpha}{2}\\lVert w\\rVert^2,\\ w\\leftarrow(1-\\eta\\alpha)w-\\eta g','l2','l2'],
 ['L1','[[sparse weights ~~ sparse weights]]','\\tilde L=L+\\alpha\\lVert w\\rVert_1,\\ w\\leftarrow w-\\eta g-\\eta\\alpha\\,\\mathrm{sign}(w)','l2','l2']]],
 ['Other tools',[
 ['Early stopping','[[free and simple ~~ muft aur saral]]','\\text{stop at }\\min E_{val}','early','early'],
 ['Ensemble','[[independent errors ~~ independent errors]]','\\mathrm{Var}=v/k','early','early'],
 ['Dropout','[[keep probability p ~~ keep probability p]]','w_{test}=p\\,w','dropout','dropout'],
 ['Label smoothing','[[true class 1 minus eps ~~ sahi class 1 minus eps]]','\\tfrac{\\varepsilon}{k-1}\\text{ for the others}','[[Less over-sure targets. ~~ Kam zaroorat se pakke targets.]]','data']]]],
mistakes:['[[Forgetting that the test network has no dropout, and that its weights are scaled. ~~ Ye bhoolna ki test network mein dropout nahi hota aur uske weights scale hote hain.]]','[[Choosing alpha by the training error. Choose it by the validation error. ~~ alpha ko training error se chunna. Use validation error se chuno.]]','[[Using augmentation that changes the label, like flipping a 6. ~~ Aisi augmentation lena jo label badal de, jaise 6 ko flip karna.]]']};
