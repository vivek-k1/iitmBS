(()=>{
  let th=1;const box=el('div'),m=say();
  const sl=slider('threshold',0,4,1,th,String,v=>{th=v;draw()});
  const name={0:['always fires','hamesha fire'],1:['OR','OR'],2:['at least two of three (majority)','teen mein se kam se kam do (majority)'],3:['AND','AND'],4:['never fires','kabhi fire nahi']};
  function draw(){
    const rows=[];
    for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){const s=a+b+c,y=s>=th?1:0;
      rows.push(el('tr',{style:y?'font-weight:700':''},el('td',{text:`${a} ${b} ${c}`}),el('td',{text:s}),el('td',{text:y})))}
    const t=el('table',{style:'min-width:0'},el('thead',{},el('tr',{},el('th',{text:'x1 x2 x3'}),el('th',{text:L('sum','jod')}),el('th',{text:'y'}))),el('tbody',{},...rows));
    box.replaceChildren(el('div',{class:'scroll'},t));
    m.textContent=L(`Threshold ${th}: the neuron computes "${name[th][0]}".`,`Threshold ${th}: neuron "${name[th][1]}" nikalta hai.`)}
  body('d-mp').append(sl,box,m);onLang(draw);
})();
(()=>{
  const G={AND:[0,0,0,1],OR:[0,1,1,1],NAND:[1,1,1,0],XOR:[0,1,1,0]},P=[[0,0],[0,1],[1,0],[1,1]];
  let g='AND',w,i,steps,quiet,last;const pic=el('div'),m=say(),info=el('p',{class:'say'});
  const X=v=>26+(v+.6)/2.2*190,Y=v=>216-(v+.6)/2.2*190;
  const val=(k)=>w[0]+w[1]*P[k][0]+w[2]*P[k][1];
  const right=k=>(val(k)>=0?1:0)===G[g][k];
  function reset(){w=[0,0,0];i=0;steps=0;quiet=0;last=null;draw()}
  function one(){
    const k=i%4;i++;const [a,b]=P[k],y=val(k)>=0?1:0,t=G[g][k];
    if(y===t){quiet++;last={k,ok:1};return}
    quiet=0;steps++;const d=t?1:-1;w[0]+=d;w[1]+=d*a;w[2]+=d*b;last={k,ok:0,add:d>0,y,t}}
  const done=()=>quiet>=4;
  function line(){
    if(!w[1]&&!w[2])return null;
    const pts=Math.abs(w[2])>=Math.abs(w[1])?[-.6,1.6].map(x=>[x,(-w[0]-w[1]*x)/w[2]]):[-.6,1.6].map(y=>[(-w[0]-w[2]*y)/w[1],y]);
    return `M${X(pts[0][0])} ${Y(pts[0][1])}L${X(pts[1][0])} ${Y(pts[1][1])}`}
  function draw(){
    const p=svg(240,240,L('The four inputs and the line of the perceptron','Chaaron inputs aur perceptron ki rekha'));p.style.cssText='display:block;width:100%;max-width:300px;margin:12px auto 0';
    p.append(S('rect',{x:X(-.6),y:Y(1.6),width:190,height:190,rx:4,style:'fill:none;stroke:var(--rule)'}));
    const d=line();if(d)p.append(S('path',{d,style:'stroke:var(--a);stroke-width:2.5;fill:none'}));
    P.forEach(([a,b],k)=>{const one=G[g][k],bad=!right(k);
      p.append(S('circle',{cx:X(a),cy:Y(b),r:10,style:`fill:${one?'var(--b)':'var(--bg)'};stroke:${bad?'var(--r)':'var(--ink)'};stroke-width:${bad?4:2}`}),
        S('text',{x:X(a),y:Y(b)+22,'text-anchor':'middle',style:'font:12px "Plex Sans",sans-serif;fill:var(--mut)'},`(${a},${b})`))});
    pic.replaceChildren(p);
    info.textContent=`w0 = ${neg(w[0],0)}   w1 = ${neg(w[1],0)}   w2 = ${neg(w[2],0)}   ·   ${L('corrections','sudhaar')}: ${steps}`;
    let t='';
    if(!last)t=L('All weights are 0. Press Step.','Saare weights 0 hain. Step dabao.');
    else{const [a,b]=P[last.k];
      if(last.ok)t=L(`Point (${a},${b}) is already right. Nothing changes.`,`Point (${a},${b}) pehle se sahi hai. Kuch nahi badla.`);
      else t=L(`Point (${a},${b}) should give ${last.t} but gave ${last.y}. So ${last.add?'add':'subtract'} the vector (1, ${a}, ${b}).`,`Point (${a},${b}) ka jawab ${last.t} hona tha par ${last.y} aaya. Isliye vector (1, ${a}, ${b}) ${last.add?'jodo':'ghatao'}.`)}
    if(done())t+=' '+L(`Four points in a row are right, PLA stops after ${steps} corrections.`,`Lagataar chaaron points sahi, PLA ${steps} sudhaar ke baad ruk gaya.`);
    else if(steps>=40)t+=' '+L(`${steps} corrections and still a wrong point: no straight line separates this function, so PLA never stops.`,`${steps} sudhaar ke baad bhi galat point: is function ko koi seedhi rekha alag nahi karti, isliye PLA kabhi nahi rukta.`);
    m.textContent=t}
  const pick=choice(L('Gate','Gate'),Object.keys(G).map(k=>[k,k]),g,v=>{g=v;reset()});
  body('d-pla').append(row(pick,btn('Step',()=>{if(!done()&&steps<40){one();draw()}}),btn('Run',()=>{for(let n=0;n<80&&!done()&&steps<40;n++)one();draw()}),btn('Reset',reset)),pic,info,m);
  reset();onLang(draw);
})();
