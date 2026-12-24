const mem={whole:'The longer it holds, the longer you think.',patterns:'Two mistakes, a valley, a root, the slowest, yes or no, today plus the rest.',which:'Once or often, known or not, within or on average.',pairs:'Name the one difference.',solve:'What is asked, which word decides, which unit?',stories:'Problem, what was done, lesson, and then the bridge.'};
const s=(c,i)=>c+':'+i,g=(c,k)=>require('./'+c+'.sheet.js').mem[k];
module.exports={mem,
sheet:[['Factory and places',[
 ['Stations','at least','\\lceil\\sum t_i/C\\rceil',g('balance','stations'),s('balance','nmin')],
 ['Efficiency','N stations','\\frac{\\sum t_i}{N\\,C}',g('balance','quality'),s('balance','eff')],
 ['Stock in the hall','Little','\\text{rate}\\times\\text{time}',g('layout','why'),s('layout','little')],
 ['Line without stores','reliability','p_1p_2\\cdots p_n',g('layout','risk'),s('layout','chain')],
 ['One site','streets','\\text{weighted median of }x,\\ \\text{of }y',g('onesite','cross'),s('onesite','twice')],
 ['Many sites','only open ones','x_{ij}\\le y_j',g('sites','fixed'),s('sites','ucurve')]]],
 ['Suppliers and stock',[
 ['Make or buy','from this quantity','\\frac{\\text{fixed cost}}{\\text{price}-\\text{own cost}}',g('sourcing','make'),s('sourcing','breakeven')],
 ['Lift','news from 1 on','\\frac{T(A\\cup B)}{T(A)\\,T(B)}',g('apriori','rules'),s('apriori','lift')],
 ['Order size','even demand','\\sqrt{2DC_o/C_c}',g('eoq','formula'),s('eoq','eoq')],
 ['Newsvendor','once','F(Q^*)=\\frac{c_u}{c_u+c_o}',g('newsvendor','ratio'),s('newsvendor','critical')],
 ['Planning backwards','known demand','f_t=\\min_a\\{c+f_{t+1}\\}',g('dp','back'),s('dp','principle')],
 ['Order when left','safety with the root','dL+z\\sigma\\sqrt L',g('network','safety'),s('network','rop')]]],
 ['Data',[
 ['Smoothing','level','F+\\alpha(D-F)',g('smoothing','level'),s('smoothing','ses')],
 ['Memory','AR(1)','c+\\phi\\,y_{t-1}+e_t',g('arima','memory'),s('arima','ar')],
 ['Repair','from this risk','\\frac{\\text{visit}}{\\text{breakdown}}',g('maintenance','predict'),s('maintenance','limit')]]],
 ['Moving and selling',[
 ['In the system','store and on the way','\\frac Q2+DL',g('transport','mode'),s('transport','system')],
 ['Rounds','n places','\\frac{(n-1)!}{2}',g('routes','tour'),s('routes','count')],
 ['Joining two rounds','saves','d_{0i}+d_{0j}-d_{ij}',g('routes','fleet'),s('routes','savings')],
 ['Kept back','for late guests','F(y^*)=1-\\frac{p_e}{p_b}',g('revenue','protect'),s('revenue','littlewood')],
 ['Best price','a − bp want one','\\frac{a+bc}{2b}',g('revenue','price'),s('revenue','curve')]]]],
mistakes:['Mixing years and days.','Taking the ratio for a quantity.','Safety with days instead of their root.','Rounding down stations or lorries.','Forgetting what is already on its way.','Improving something that is not tight.'],
map:['The whole course',[
 ['l','Factory','layout:kinds',[['four eras','eras:timeline'],['digital twin','twin:tiers'],['the line','balance:slowest'],['one site','onesite:twice'],['many sites','sites:setcover']]],
 ['l','Suppliers','sourcing:who',[['make or buy','sourcing:breakeven'],['patterns','apriori:lift']]],
 ['l','Stock','eoq:costs',[['order size','eoq:eoq'],['newsvendor','newsvendor:critical'],['backwards','dp:principle'],['every day','mdp:ss'],['network','network:rop']]],
 ['r','Data','smoothing:data',[['smoothing','smoothing:ses'],['ARIMA','arima:ar'],['maintenance','maintenance:limit']]],
 ['r','Moving','transport:network',[['ship or plane','transport:total'],['routes','routes:exchange'],['the fleet','routes:capacity']]],
 ['r','Selling and AI','revenue:perish',[['seats','revenue:littlewood'],['prices','revenue:curve'],['four steps','factory-ai:rungs'],['trials','factory-ai:scale']]]]]};
