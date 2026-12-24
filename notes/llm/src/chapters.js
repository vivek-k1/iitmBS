// The chapters in reading order, with group headings. A chapter with `ready` needs chapters/<slug>.html, .js, .quiz.js and .sheet.js.
// line and tex: shown on the landing page. groups: must list all section ids in order. demos: id of the box -> name in the contents. lib: shared scripts from src/.
const review=['Review',['map','cheat','check']],cases=['Real cases',['cases','interview']];
module.exports=[
{part:'The Transformer'},
{slug:'attention',title:'Attention',line:'Each token combines information from other tokens.',tex:'\\text{softmax}\\!\\left(\\tfrac{QK^\\top}{\\sqrt{d_k}}\\right)V',ready:{
 desc:'Attention from first principles: soft lookup, queries, keys and values, scaling and the softmax, with demos and interview questions.',
 intro:'In a Transformer, attention lets each token gather information from the other tokens. This chapter builds that idea step by step on numbers small enough to check by hand.',
 colours:'Blue stands for attention weights: the darker, the larger.',lib:['attn.js'],
 groups:[['The idea',['bottleneck','lookup','self']],['The mechanism',['qkv','scale','matrix']],cases,review],
 demos:{'d-align':'Who looks at whom?','d-bank':'One word, two meanings','d-qkv':'Attention step by step','d-scale':'With and without scaling'}}},
{slug:'encoder',title:'Multi-head attention and the encoder',line:'Several views at once, then each word thinks for itself.',tex:'[\\text{head}_1\\,\\|\\cdots\\|\\,\\text{head}_h]\\,W_O',ready:{
 desc:'Multi-head attention, the feed-forward network, the encoder stack, parameter counting and permutation equivariance.',
 intro:'One attention finds one kind of relation. This chapter runs several of them side by side, adds a small network for each word, and stacks both into the encoder. Then you count every weight in it.',
 colours:'Blue stands for attention, orange for the feed-forward network.',lib:['attn.js'],
 groups:[['The parts',['heads','ffn','stack']],['What it means',['count','fast','noorder']],cases,review],
 demos:{'d-heads':'Two heads, two relations','d-count':'Count the weights','d-steps':'Steps and work','d-shuffle':'Shuffle the words'}}},
{slug:'decoder',title:'The decoder and its mask',line:'Write one word at a time without seeing the future.',tex:'\\text{softmax}\\!\\left(\\tfrac{QK^\\top}{\\sqrt{d_k}}+M\\right)V',ready:{
 desc:'Autoregressive generation, teacher forcing, the causal mask, cross-attention and the output layer of the Transformer decoder.',
 intro:'The encoder reads. The decoder writes, one word after the other. This chapter shows how it learns to do that quickly, why it must not see the future, and how it consults the text it is translating.',
 colours:'Blue stands for attention weights, red for places that must not be seen.',lib:['attn.js'],
 groups:[['Writing',['next','teacher']],['Looking',['mask','cross','output']],cases,review],
 demos:{'d-force':'One wrong word','d-mask':'Before or after the softmax','d-which':'Which attention is it?'}}},
{slug:'stack',title:'Order, residuals and normalisation',line:'Tell the model where words stand, and keep a deep stack trainable.',tex:'x+F(\\text{LN}(x))',ready:{
 desc:'Sinusoidal positional encoding, residual connections, batch and layer normalisation, pre-norm and post-norm, and the complete Transformer.',
 intro:'Two problems are still open. Attention does not know the order of the words, and a stack of many layers is hard to train. After this chapter the Transformer is complete.',
 colours:'Blue stands for sine, orange for cosine.',
 groups:[['Order',['position','sines','offset']],['Depth',['residual','norm','place']],['The whole',['whole']],cases,review],
 demos:{'d-clocks':'Clocks of different speed','d-dist':'How far apart?','d-depth':'A gradient on its way down','d-norm':'Along which direction?'}}},
{part:'Language models'},
{slug:'gpt',title:'Language models and GPT',line:'Predict the next word, and learn the language on the way.',tex:'P(x)=\\prod_t P(x_t\\mid x_{<t})',ready:{
 desc:'Causal language modelling, perplexity, the architecture and parameters of GPT-1, pre-training and fine-tuning, with demos and interview questions.',
 intro:'So far the Transformer translated, and people had to collect pairs of sentences for it. This chapter lets it learn from ordinary text by guessing the next word. That is the idea behind GPT.',
 lib:['lm.js'],
 groups:[['The idea',['raw','lm','ppl']],['The model',['gpt1','train']],cases,review],
 demos:{'d-bigram':'A model that only counts','d-ppl':'One bad guess','d-format':'One model, four tasks'}}},
{slug:'decoding',title:'Decoding',line:'From probabilities to a text.',tex:'\\text{softmax}(z/\\tau)',ready:{
 desc:'Greedy search, beam search, temperature, top-k and top-p sampling, repetition and reproducibility, with demos and interview questions.',
 intro:'A language model gives probabilities, not sentences. Which word is really written is decided by a simple rule outside the model. This chapter compares the rules and shows when each of them goes wrong.',
 lib:['lm.js'],
 groups:[['Search',['choose','greedy']],['Chance',['loops','knobs','which']],cases,review],
 demos:{'d-beam':'A beam at work','d-write':'Walking in a circle','d-knobs':'Turn the knobs'}}},
{slug:'bert',title:'BERT',line:'Fill the gap with a look in both directions.',tex:'P(x_{\\text{mask}}\\mid \\text{all others})',ready:{
 desc:'Masked language modelling, next sentence prediction, the size of BERT, fine-tuning, extractive question answering and the comparison with GPT.',
 intro:'GPT looks back, because it writes. If you only want to understand a finished text, you may look in both directions. This chapter shows how BERT learns to do that, and why small models of this kind still run everywhere.',
 lib:['attn.js'],
 groups:[['Training',['both','mlm','pairs','size']],['Use',['use','versus']],cases,review],
 demos:{'d-sides':'Left, or left and right?','d-eighty':'Damage a text','d-span':'Start and end'}}},
{slug:'bpe',title:'Tokens and byte pair encoding',line:'Merge what often stands together.',tex:'\\max\\ \\text{count}(ab)',ready:{
 desc:'Why language models read subwords, byte pair encoding by hand, byte-level BPE and what tokenization costs in Indian languages.',
 intro:'A model does not read words. It reads numbers that stand for pieces of text. This chapter builds these pieces by hand and shows why the same sentence can cost several times more in Hindi than in English.',
 lib:['bpe.js'],
 groups:[['The idea',['pieces','merge']],['Use',['apply','bytes']],cases,review],
 demos:{'d-merge':'Merge by merge','d-apply':'Cut your own word','d-tax':'What does a chat cost?'}}},
{slug:'wordpiece',title:'WordPiece, Unigram and SentencePiece',line:'Other ways to choose the pieces.',tex:'\\tfrac{f(ab)}{f(a)\\,f(b)}',ready:{
 desc:'WordPiece scores and longest match, the unigram model with Viterbi, SentencePiece and a comparison of tokenizers.',
 intro:'Byte pair encoding merges what is frequent. There are other good questions to ask: which parts belong together, and which way of cutting a word is the most probable? This chapter answers both and compares the methods.',
 lib:['bpe.js'],
 groups:[['WordPiece',['score','match']],['Unigram',['uni','prune']],['Overview',['sp','compare']],cases,review],
 demos:{'d-score':'Two methods, two choices','d-longest':'The longest piece wins','d-viterbi':'Step by step through "without"'}}},
{part:'Pre-training at scale'},
{slug:'bart-gpt2',title:'BART and GPT-2',line:'Repair damaged text, or simply ask for the task.',tex:'P(\\text{out}\\mid\\text{in},\\text{task})',ready:{
 desc:'BART as a denoising autoencoder, five kinds of noise, the loss over the whole output, GPT-2, zero-shot tasks and WebText, with demos and interview questions.',
 intro:'BERT reads and GPT writes. This chapter first joins both halves in a model that repairs damaged text. Then it shows the step that led to the chat programs of today: instead of training for a task, you simply describe it.',
 groups:[['BART',['denoise','noise','whole']],['GPT-2',['ask','webtext','shown']],cases,review],
 demos:{'d-noise':'Damage a text','d-whole':'Which places count?','d-asked':'Three tasks without training'}}},
{slug:'t5',title:'T5: one framework, many experiments',line:'Text in, text out, and one change at a time.',tex:'\\text{text}\\to\\text{text}',ready:{
 desc:'The text-to-text framework of T5, span corruption, prefix masks, what the large comparison found, adapters and multi-task mixing, with demos and interview questions.',
 intro:'With T5, Google built a model for which every task looks the same: text in, text out. That made something possible that is rare in this field: changing one thing at a time and seeing what really matters.',
 groups:[['The model',['t2t','span','budget','arch']],['The experiments',['found','tune','mix']],cases,review],
 demos:{'d-span':'Hide what you like','d-prefix':'Three masks in one','d-found':'Guess before you look','d-mix':'Limit and temperature'}}},
{slug:'scaling',title:'Scaling laws',line:'What more weights, data and computing time bring.',tex:'L\\propto N^{-0.076}',ready:{
 desc:'Power laws for language models, the Kaplan and Chinchilla results, training compute, the best split of a budget and the cost over the whole life of a model.',
 intro:'Large models are too expensive for trial and error. Fortunately their loss follows simple curves. This chapter shows how to plan with them, and how a famous formula was wrong for two years without many people noticing.',
 groups:[['The laws',['power','both']],['Planning',['compute','split','beyond']],cases,review],
 demos:{'d-law':'Two brakes','d-split':'One budget, one curve','d-life':'The whole life of a model'}}},
{slug:'choices',title:'Design choices',line:'The knobs in which models differ.',tex:'\\text{SwiGLU},\\ \\text{RMSNorm},\\ \\text{RoPE}',ready:{
 desc:'Model families, optimisers and their memory, SwiGLU, mixture of experts, RMSNorm and the place of the norm, with demos and interview questions.',
 intro:'All large models of today share one skeleton. They differ in a few knobs. This chapter shows what each of them does, what it costs, and how you find out whether turning it helped.',
 groups:[['Overview',['families','knobs']],['The knobs',['optim','ffn','moe','norms']],cases,review],
 demos:{'d-models':'Five models, one skeleton','d-memory':'What fits into the memory?','d-curve':'Three bends','d-moe':'Which expert is asked?','d-rms':'Shift or stretch'}}},
{slug:'webdata',title:'Cleaning the web',line:'From raw pages to text worth learning.',tex:'\\text{WARC}\\to\\text{text}',ready:{
 desc:'Common Crawl, language and quality filters, perplexity as a judge, the rules of C4, RefinedWeb and FineWeb, and the side effects of filters.',
 intro:'Large models learn from the web, and the web is full of menus, spam and copies. This chapter shows how usable text is made from it, how the filters are tested, and whose voices they remove by mistake.',
 groups:[['The raw material',['crawl','need']],['Filters',['judge','rules','order']],cases,review],
 demos:{'d-funnel':'What is left at the end?','d-judge':'A tiny judge','d-rules':'Six rules, four pages','d-order':'Put them in order'}}},
{slug:'datasets',title:'Datasets and duplicates',line:'What models read, and how often.',tex:'J(A,B)=\\tfrac{|A\\cap B|}{|A\\cup B|}',ready:{
desc:'Exact and near duplicates, the Jaccard index, MinHash and LSH, memorisation and test leakage, the best-known pre-training datasets and how they are mixed.',
 intro:'The same texts stand on the web again and again. This chapter shows how copies are found among billions of pages with a surprisingly simple trick, what they do to a model, and where the text of the well-known collections comes from.',
 groups:[['Copies',['copies','minhash','bands','harm']],['Collections',['known']],cases,review],
 demos:{'d-jaccard':'Which pieces are shared?','d-minhash':'Estimate from smallest numbers','d-bands':'Set the threshold','d-mixture':'How often is it read?'}}},
{part:'Long and fast'},
{slug:'sparse',title:'Sparse and approximate attention',line:'Look at fewer words, or look less exactly.',tex:'O(T^2)\\to O(T)',ready:{
desc:'The quadratic cost of attention, sliding windows, global and random links, block attention, locality-sensitive hashing, Linformer and Performer, with exact counts.',
 intro:'In attention, everyone looks at everyone. For a tweet this costs nothing, for a book it costs a fortune. This chapter counts exactly how much, and shows five ways to look at less without losing the thread.',
 groups:[['The problem',['cost']],['Look at less',['local','block','hash']],['Compute differently',['lowrank','overview']],cases,review],
 demos:{'d-cost':'How large is the table?','d-pattern':'Five patterns','d-block':'Move the blocks','d-hash':'Two random lines','d-order':'The brackets decide'}}},
{slug:'flash',title:'FlashAttention',line:'The same result with less traffic.',tex:'\\Theta(N^2d^2M^{-1})',ready:{
desc:'Why attention is limited by memory traffic, kernel fusion, the online softmax, tiling, block sizes, recomputation and the traffic formula of FlashAttention, with worked examples.',
 intro:'The methods of the last chapter leave something out. This one leaves out nothing, computes even a little more and is still several times faster. The trick lies in the order, and in a softmax that can be computed in portions.',
 groups:[['The problem',['traffic','levels']],['The solution',['online','tiles','redo','exact']],cases,review],
 demos:{'d-fuse':'One trip or many','d-online':'Softmax step by step','d-tiles':'Tile by tile','d-traffic':'When does it help?'}}},
{slug:'kv',title:'KV cache, MQA and GQA',line:'Remember instead of computing again.',tex:'2\\,n_{\\text{layers}}\\,n_{\\text{heads}}\\,d_{\\text{head}}',ready:{
desc:'Why keys and values are cached, the size of the KV cache, prefill and decode, multi-query and grouped-query attention, PagedAttention and prompt caching, with worked calculations.',
 intro:'When a model writes, it needs the same intermediate results again and again. Whoever stores them saves almost all the work, but soon runs out of memory. This chapter shows how to calculate that and what can be done about it.',
 groups:[['The store',['again','size','phases']],['Make it smaller',['share','paged']],cases,review],
 demos:{'d-again':'With and without a store','d-size':'Will it fit?','d-groups':'From 8 sets to 1','d-pages':'Rows or pages'}}},
{slug:'rope',title:'Relative positions and RoPE',line:'Turn the vectors, and only the distance counts.',tex:'R_m^\\top R_n=R_{n-m}',ready:{
desc:'Limits of absolute positions, relative offsets and clipping, Shaw and T5, rotary position embedding with worked examples, frequencies, and position interpolation for longer texts.',
 intro:'Language lives on distances: which word stands how far from which. This chapter shows how the distance gets into the score, and why almost all models today turn their vectors like the hands of a clock.',
 colours:'Blue stands for the query, orange for the key.',
 groups:[['Distances',['limits','offsets','bias']],['Turning',['rotate','pairs','longer']],cases,review],
 demos:{'d-offsets':'Table of the offsets','d-rope':'Two hands','d-pairs':'Eight hands','d-stretch':'Into the known range'}}},
{slug:'alibi',title:'ALiBi and longer texts',line:'What happens beyond the training length.',tex:'e_{ij}-m\\,|i-j|',ready:{
desc:'Why models fail beyond the training length, attention with linear biases, slopes for each head, decoders without positions, a comparison of all position methods, and how well long contexts are used.',
 intro:'Training with long texts is expensive. This chapter shows how a simple penalty for distance lets a model read further than it was trained, why some models need no positions at all, and why a long context is not always used.',
 colours:'Orange stands for the word that asks, or for the head you have chosen.',
 groups:[['Beyond training',['limit','penalty','heads']],['Choosing',['nope','compare']],cases,review],
 demos:{'d-far':'Beyond 512','d-penalty':'Tax on distance','d-slopes':'How far eight heads look'}}},
{part:'Beyond the course'},
{slug:'assistant',title:'From base model to assistant',line:'Fine-tuning, LoRA, human feedback and reasoning.',tex:'W+BA',ready:{
desc:'How a base model becomes an assistant: supervised fine-tuning, LoRA, reward models, RLHF, DPO, reinforcement learning with checkable rewards, voting, and what goes wrong with a judge.',
 intro:'This chapter goes beyond the course. A model that has read the whole web continues texts, but it does not help anybody yet. Here you see how it learns to answer, how to do that with few weights, and why a good judge is the hardest part.',
 colours:'Orange stands for what is trained or chosen, blue for what stays as it is.',
 groups:[['Fine-tuning',['base','lora']],['Rewards',['prefer','reason']],cases,review],
 demos:{'d-mask':'What counts?','d-lora':'Large and thin','d-judge':'Working for points','d-vote':'Majority'}}},
{slug:'today',title:'Inside today\'s models',line:'Experts, latent attention and mixed layers.',tex:'\\sum_i g_i\\,E_i(x)',ready:{
desc:'Current language models from the inside: mixture of experts and load balancing, latent attention, linear attention and hybrid models, speculative decoding, and how to read a model description.',
 intro:'This chapter goes beyond the course and shows the state of December 2026. The frame of the Transformer has stayed. What is new is mostly there to save something: computing, memory or time. If you know what is being saved, you can understand every new name quickly.',
 colours:'Orange marks what is chosen or overloaded.',
 groups:[['Saving',['experts','latent','mixed','guess']],['Overview',['read']],cases,review],
 demos:{'d-balance':'Fair work','d-cache':'Memory for one conversation','d-state':'A sheet of fixed size','d-guess':'How far does the guess carry?'}}},
{part:'Revision'},
{slug:'revision',title:'Revision',line:'The whole course on a few pages.',tex:'\\text{attend}\\to\\text{train}\\to\\text{serve}',ready:{
desc:'Revision of large language models: the way of a word, six recurring ideas, counting weights, masks and memory, what to take when, easily confused words, design, cases, one cheat sheet and mixed questions.',
 intro:'Everything in one place: the way from a sentence to an answer, the few ideas behind the many names, formulas to count with, tables for choosing, and mixed questions. Each row leads back to its chapter. Try to remember first, and then look.',
 colours:'Blue cells are allowed, orange marks the word itself.',
 groups:[['The whole',['thread','patterns','counting']],['Choosing',['which','pairs']],['Using it',['design','stories']],['Review',['map','cheat','check']]],
 demos:{'d-order':'Put the way in order','d-model':'Your own model','d-double':'Times one, two or four?','d-masks':'Who sees whom?','d-pairs':'Which of the two?'}}},
];
