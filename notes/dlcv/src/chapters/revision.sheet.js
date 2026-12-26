const m=s=>require('./'+s+'.sheet.js').mem;
module.exports={mem:{
 ideas:'Slide, compare, scale, let through, choose, repair.',
 when:'First the cost of an error, then the method.',
 trap:'Two words that sound alike are rarely the same.',
 path2:'Follow the sizes, and the rest follows.'},
sheet:[['Pictures',[
 ['Correlation','kernel k, not flipped','\\sum_{u,v}I(x{+}u,y{+}v)\\,k(u,v)',m('filters').corr,'filters:corr'],
 ['Gradient','strength and direction','\\sqrt{g_x^2+g_y^2},\\ \\arctan\\tfrac{g_y}{g_x}',m('edges').grad,'edges:grad'],
 ['Harris','corner if large','\\det M-k(\\text{tr}M)^2',m('corners').harris,'corners:harris'],
 ['RANSAC','draws for certainty p','\\tfrac{\\ln(1-p)}{\\ln(1-w^k)}',m('matching').ransac,'matching:ransac']]],
 ['Networks',[
 ['Output size','kernel F','\\lfloor(n+2P-F)/S\\rfloor+1',m('cnn').layer,'cnn:outlen'],
 ['Weights','with bias','(F^2C_{in}+1)C_{out}',m('cnn').count,'cnn:params2'],
 ['Shortcut','ResNet','\\mathbf y=\\mathbf x+F(\\mathbf x)',m('arch').res,'arch:skip'],
 ['Attention','scaled','\\text{softmax}(QK^\\top/\\sqrt{d_k})V',m('attention').selfatt,'attention:qkv'],
 ['Patches','side P','HW/P^2',m('vit').patch,'vit:tiles']]],
 ['Finding',[
 ['IoU','overlap','|A\\cap B|/|A\\cup B|',m('boxes').iou,'boxes:iou'],
 ['Focal loss','hard examples count','-\\alpha(1-p_t)^\\gamma\\ln p_t',m('onestage').focal,'onestage:fl'],
 ['Dice','segmentation','2|A\\cap B|/(|A|+|B|)',m('segment').loss2,'segment:diceloss']]],
 ['Generating',[
 ['GAN','at the end D = ½','D^\\star=\\tfrac{p}{p+p_g}',m('gan').game,'gan:optimal'],
 ['VAE','lower bound','\\mathbb E[\\ln p(\\mathbf x|\\mathbf z)]-\\text{KL}',m('vae').elbo,'vae:elbodef'],
 ['Diffusion','jump to step t','\\sqrt{\\bar\\alpha_t}\\mathbf x_0+\\sqrt{1-\\bar\\alpha_t}\\epsilon',m('diffusion').fwd,'diffusion:jump']]],
 ['Comparing',[
 ['Triplet loss','margin m','\\max(0,d_{ap}-d_{an}+m)',m('metric').losses,'metric:trip'],
 ['InfoNCE','find the partner','-\\ln\\text{softmax}(s_{ij}/\\tau)',m('selfsup').simclr,'selfsup:nce'],
 ['FGSM','attack in one step','\\mathbf x+\\varepsilon\\,\\text{sign}\\nabla_{\\mathbf x}\\mathcal L',m('robust').adv,'robust:fgsm']]]],
mistakes:['Mixing up precision and recall.','Forgetting the bias, or the class token.','Splitting pictures of one source over training and test.','Trusting a single number instead of looking at errors.','Choosing the method before the measure.'],
map:['Computer vision',[
 ['l','Pictures and features','image:array',[['filters','filters:corr'],['edges','edges:canny'],['SIFT','sift:desc'],['matching','matching:ransac']]],
 ['l','Networks','neural:back',[['convolution','cnn:layer'],['ResNet','arch:res'],['transfer','transfer:tune']]],
 ['l','Finding','boxes:iou',[['two stages','twostage:faster'],['one stage','onestage:yolo'],['masks','segment:unet']]],
 ['r','Attention','attention:selfatt',[['ViT','vit:patch'],['DETR, SAM','detr:detrs'],['video','video:conv3']]],
 ['r','Generating','flows:family2',[['GAN','gan:game'],['VAE','vae:elbo'],['diffusion','diffusion:rev']]],
 ['r','Less data, real world','selfsup:simclr',[['CLIP','clip:clips'],['few examples','fewshot:proto2'],['robustness','robust:shift2']]]]]};
