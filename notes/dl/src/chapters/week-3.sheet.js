const mem={
 output:'[[Number: linear and squared error. Class: softmax and cross-entropy. ~~ Number: linear aur squared error. Class: softmax aur cross-entropy.]]',
 backprop:'[[Forward and store, start at the loss, push the blame back layer by layer. ~~ Forward karo aur store karo, loss se shuru, blame ko layer-layer peeche bhejo.]]'};
module.exports={mem,sheet:[['Network and loss',[
 ['Layer','[[every layer ~~ har layer]]','\\mathbf a_i=\\mathbf b_i+W_i\\mathbf h_{i-1},\\ \\mathbf h_i=g(\\mathbf a_i)','[[Weighted sum, then activation. ~~ Weighted sum, phir activation.]]','network'],
 ['Softmax','[[classes ~~ classes]]','\\hat y_j=\\dfrac{e^{a_j}}{\\sum_k e^{a_k}}','output','output'],
 ['Cross-entropy','[[true class l ~~ sahi class l]]','L=-\\ln\\hat y_\\ell','[[Only the true class counts. ~~ Sirf sahi class ginti hai.]]','output']]],
 ['Backprop',[
 ['Output gradient','[[softmax and cross-entropy ~~ softmax aur cross-entropy]]','\\dfrac{\\partial L}{\\partial a_{L,j}}=\\hat y_j-\\mathbb 1[j=\\ell]','[[Probability, minus 1 for the true class. ~~ Probability, sahi class ke liye minus 1.]]','output-grad'],
 ['Weights','[[layer i ~~ layer i]]','\\dfrac{\\partial L}{\\partial W_i}=\\dfrac{\\partial L}{\\partial\\mathbf a_i}\\mathbf h_{i-1}^T','backprop','hidden-grad'],
 ['Go back','[[to layer i-1 ~~ layer i-1 tak]]','\\dfrac{\\partial L}{\\partial\\mathbf a_{i-1}}=W_i^T\\dfrac{\\partial L}{\\partial\\mathbf a_i}\\odot g\'(\\mathbf a_{i-1})','[[Back through the weights, times the slope. ~~ Weights se peeche, phir dhalaan se guna.]]','hidden-grad'],
 ['Slopes','[[from the stored output h ~~ store hue output h se]]','\\sigma:h(1-h),\\ \\tanh:1-h^2,\\ \\text{ReLU}:0\\text{ or }1','[[Sigmoid at most 0.25. ~~ Sigmoid zyada se zyada 0.25.]]','activations']]]],
mistakes:['[[Forgetting to subtract 1 for the true class in the softmax gradient. ~~ Softmax gradient mein sahi class ke liye 1 ghatana bhool jaana.]]','[[Using the log to base 10 for cross-entropy. ~~ Cross-entropy mein base 10 ka log lena.]]','[[Counting weights but not biases when asked for the number of parameters. ~~ Parameters ki ginti mein weights ginna par biases chhod dena.]]']};
