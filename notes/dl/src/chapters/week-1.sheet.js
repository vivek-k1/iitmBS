const mem={
 mp:'[[Add the 0/1 inputs, fire at the threshold. AND is threshold n, OR is threshold 1. ~~ 0/1 inputs jodo, threshold par fire. AND matlab threshold n, OR matlab threshold 1.]]',
 pla:'[[Wrong on a 1: add x. Wrong on a 0: subtract x. Stops only if a line exists. ~~ 1 par galat: x jodo. 0 par galat: x ghatao. Tabhi rukta hai jab rekha maujood ho.]]',
 xor:'[[Two right corners are opposite, no straight cut fits. ~~ Do sahi kone saamne hain, koi seedhi kaat nahi baithti.]]',
 network:'[[One hidden unit per input pattern, so 2 to the n. ~~ Har input pattern ke liye ek hidden unit, yaani 2 ki ghaat n.]]'};
module.exports={mem,sheet:[['Neurons',[
 ['MP neuron','[[binary inputs, threshold set by hand ~~ binary inputs, threshold haath se]]','\\sum x_i\\ge\\theta','mp','neuron'],
 ['Perceptron','[[real inputs, weights are learned ~~ real inputs, weights seekhe jaate hain]]','\\mathbf{w}\\cdot\\mathbf{x}\\ge0','[[The threshold hides in w0 = minus theta. ~~ Threshold w0 = minus theta mein chhupa hai.]]','perceptron'],
 ['Error surface','[[count of mistakes ~~ galtiyon ki ginti]]','\\text{staircase}','[[Flat steps, no slope. ~~ Sapaat seedhiyan, dhalaan nahi.]]','error']]],
 ['Learning and limits',[
 ['PLA','[[linearly separable data ~~ linearly separable data]]','\\mathbf{w}\\leftarrow\\mathbf{w}\\pm\\mathbf{x}','pla','pla'],
 ['XOR','[[not separable ~~ separable nahi]]','w_0\\lt0,\\ w_0+w_1\\ge0,\\ w_0+w_2\\ge0,\\ w_0+w_1+w_2\\lt0','xor','xor'],
 ['Network','[[any boolean function ~~ koi bhi boolean function]]','2^n\\ \\text{hidden units}','network','network']]]],
mistakes:['[[Forgetting the constant input 1 when checking the sign of w dot x. ~~ w dot x ka sign dekhte waqt constant input 1 bhool jaana.]]','[[Subtracting x for a mistake on a point of label 1. Add for 1, subtract for 0. ~~ Label 1 ke point par galti ho to x ghatana. 1 par jodo, 0 par ghatao.]]','[[Saying a perceptron network needs 2 to the n hidden units. It is enough, not always needed. ~~ Ye kehna ki perceptron network ko 2 ki ghaat n hidden units chahiye hi. Kaafi hai, hamesha zaroori nahi.]]']};
