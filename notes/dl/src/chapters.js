// The weeks in reading order. A week with `ready` needs chapters/<slug>.html, .js, .quiz.js and .sheet.js. The slug week-N links it to the week wise past questions.
const review=['Review',['cheat','check']];
module.exports=[
{part:'Weeks 1 to 4'},
{slug:'week-1',title:'Week 1: From neuron to perceptron',line:'The MP neuron, the perceptron, its learning rule, XOR and networks of perceptrons.',tex:'y=1\\ \\text{if}\\ \\mathbf{w}\\cdot\\mathbf{x}\\ge 0',ready:{
 desc:'Deep learning week 1 in English and Hinglish: McCulloch-Pitts neuron, perceptron, error surface, perceptron learning algorithm, XOR and linear separability, networks of perceptrons, with demos.',
 intro:'[[A neuron that adds up its inputs and fires above a limit. This week builds that idea, teaches it to learn, and finds what it cannot do. ~~ Ek neuron jo inputs jodta hai aur limit ke upar fire karta hai. Ye week wo idea banata hai, use seekhna sikhata hai, aur dikhata hai ki wo kya nahi kar sakta.]]',
 groups:[['One neuron',['neuron','perceptron']],['Learning',['pla']],['Limits',['xor','network']],['Exam numbers',['numericals']],review],
 demos:{'d-mp':'Set the threshold','d-pla':'Train a perceptron'}}},
{slug:'week-2',title:'Week 2: Sigmoid neurons and gradient descent',line:'Smooth neurons, the loss, gradient descent and universal approximation.',tex:'w\\leftarrow w-\\eta\\,\\nabla L',ready:{
 desc:'Deep learning week 2 in English and Hinglish: why the perceptron is harsh, the sigmoid neuron, the learning setup and squared error, gradient descent for one neuron, and universal approximation with towers.',
 intro:'[[A neuron that answers smoothly can be trained by following a slope. This week builds the sigmoid neuron, the loss, and the walk downhill called gradient descent. ~~ Jo neuron smooth jawab deta hai use dhalaan par chalkar train kar sakte hain. Ye week sigmoid neuron, loss aur neeche utarne wala gradient descent banata hai.]]',
 groups:[['The neuron',['harsh','sigmoid']],['Learning',['setup','descent']],['Power',['power']],['Exam numbers',['numericals']],review],
 demos:{'d-sig':'Step or sigmoid','d-gd':'Train one sigmoid neuron','d-tower':'Build the curve from towers'},lib:['plot.js']}},
{slug:'week-3',title:'Week 3: Feedforward networks and backpropagation',line:'Layers, loss, and the chain rule that gives every gradient.',ready:{
 desc:'Deep learning week 3 in English and Hinglish: feedforward networks, softmax and cross-entropy, backpropagation with the chain rule for output, hidden units, weights and biases, and derivatives of activation functions.',
 intro:'[[How does a network with millions of weights find out which ones to blame? This week builds the forward pass, the loss, and backpropagation, which is the chain rule used with care. ~~ Lakhon weights wale network ko kaise pata chalta hai ki kiska blame hai? Ye week forward pass, loss aur backpropagation banata hai, jo savdhani se lagaya hua chain rule hai.]]',
 groups:[['Network and loss',['network','output']],['Backpropagation',['backprop','activations']],['Exam numbers',['numericals']],review],
 demos:{'d-soft':'Softmax and loss','d-chain':'Backprop on a chain'},lib:['plot.js']},tex:'\\frac{\\partial L}{\\partial w}'},
{slug:'week-4',title:'Week 4: Variants of gradient descent',line:'Momentum, Nesterov, stochastic and mini-batch descent.',ready:{
 desc:'Deep learning week 4 in English and Hinglish: contours, momentum, Nesterov accelerated gradient, stochastic and mini-batch gradient descent, and tips for the learning rate, with demos.',
 intro:'[[Plain gradient descent zigzags and creeps. This week gives the walk a speed, a look ahead, and cheaper steps from small batches. ~~ Seedha gradient descent zigzag karta hai aur rengta hai. Ye week chaal ko raftaar deta hai, aage dekhna sikhata hai, aur chhote batches se sasta kadam deta hai.]]',
 groups:[['Recap',['recap']],['Velocity methods',['momentum','nag']],['Batches and rates',['batches','tips']],['Exam numbers',['numericals']],review],
 demos:{'d-opt':'Three walks down a valley','d-batch':'How noisy is a mini-batch?'}},tex:'v_t=\\gamma v_{t-1}+\\eta\\nabla L'},
{part:'Weeks 5 to 8'},
{slug:'week-5',title:'Week 5: Adaptive learning rates',line:'AdaGrad, RMSProp, Adam and learning-rate schedules.',ready:{desc:'Deep learning week 5 in English and Hinglish: AdaGrad, RMSProp, AdaDelta, Adam with bias correction, and learning-rate schedules, with demos.',intro:'[[One learning rate for every weight is a poor fit. This week each weight scales its own step using the gradients it has seen. ~~ Sab weights ke liye ek hi learning rate theek nahi baithti. Is hafte har weight apna kadam us gradient se scale karta hai jo usne dekhe hain.]]',groups:[['Why adapt',['warm']],['AdaGrad and RMSProp',['adagrad','rmsprop']],['Adam',['adam']],['Choosing',['choose']],['Exam numbers',['numericals']],review],demos:{'d-ada':'Dense and sparse features','d-bias':'Why Adam corrects the start'},lib:['plot.js']},tex:'\\text{Adam}'},
{slug:'week-6',title:'Week 6: Regularization',line:'Overfitting, bias and variance, L2, dropout and early stopping.',ready:{desc:'Deep learning week 6 in English and Hinglish: bias and variance, L2 and L1 regularization, augmentation, noise, label smoothing, early stopping, ensembles and dropout, with demos.',intro:'[[A network that memorises is useless on new data. This week is about every trick that stops it from memorising. ~~ Jo network ratta maarta hai wo naye data par bekaar hai. Ye week un sab tareekon ka hai jo use ratta maarne se rokte hain.]]',groups:[['Overfitting',['warm']],['L2 and L1',['l2']],['Data and targets',['data']],['Stopping and averaging',['early']],['Dropout',['dropout']],['Exam numbers',['numericals']],review],demos:{'d-fit':'Fit a curve, then tame it','d-drop':'One thin network from many'},lib:['plot.js']},tex:'L+\\tfrac{\\lambda}{2}\\|w\\|^2'},
{slug:'week-7',title:'Week 7: Pre-training and activation functions',line:'Why non-linearity, sigmoid, tanh, ReLU and its relatives.',tex:'\\max(0,x)'},
{slug:'week-8',title:'Week 8: CNNs',line:'Convolution, pooling, LeNet to ResNet, and what a CNN looks at.',tex:'\\text{conv}'},
{part:'Weeks 9 to 12'},
{slug:'week-9',title:'Week 9: Words as vectors',line:'One-hot, co-occurrence, SVD, word2vec and GloVe.',tex:'\\text{word2vec}'},
{slug:'week-10',title:'Week 10: Remembering sequences',line:'RNN, BPTT, vanishing gradients, LSTM and GRU.',tex:'h_t=f(h_{t-1},x_t)'},
{slug:'week-11',title:'Week 11: Encoder-decoder and attention',line:'Encoder-decoder, the bottleneck and attention.',tex:'\\alpha_{t,j}'},
{slug:'week-12',title:'Week 12: Transformers',line:'Self-attention, query-key-value, multi-head attention and positions.',tex:'\\text{softmax}\\!\\left(\\tfrac{QK^T}{\\sqrt{d}}\\right)V'}
];
