/* What a million dollars buys: the published end points, 2001 and 2022, against a doubling law */
(()=>{
  const Y0=2001,Y1=2022,P0=1e8,P1=1e3;              // about $100 million, about $1,000
  const half=(Y1-Y0)/(Math.log(P0/P1)/Math.LN2);    // halving time the end points imply
  let yr=2010,dbl=2;
  const price=(y,h)=>P0*Math.pow(0.5,(y-Y0)/h);
  const money=x=>x>=1e6?'$'+(x/1e6).toFixed(x>=1e7?0:1)+' million':x>=1e3?'$'+Math.round(x/100)*100/1000+' thousand':'$'+Math.round(x);
  const pic=svg(460,230,'Price of one genome against the year, on a logarithmic scale'),m=say(),T=el('div',{});
  const X=y=>44+(y-Y0)*(400/(Y1-Y0)),Yp=p=>22+(Math.log10(P0)-Math.log10(p))*(166/5);
  function draw(){
    const real=price(yr,half),moore=price(yr,dbl);
    pic.replaceChildren();
    for(let e=8;e>=3;e--){const y=Yp(Math.pow(10,e));
      pic.append(S('line',{x1:44,x2:444,y1:y,y2:y,stroke:'var(--rule)','stroke-width':1}));
      pic.append(S('text',{x:38,y:y+4,'text-anchor':'end','font-size':10,fill:'var(--mut)'},e>=6?'$'+Math.pow(10,e-6)+'M':e>=3?'$'+Math.pow(10,e-3)+'k':''))}
    [Y0,2008,2015,Y1].forEach(y=>pic.append(S('text',{x:X(y),y:206,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},String(y))));
    const path=(h,col,w)=>{let d='';for(let y=Y0;y<=Y1;y+=0.25)d+=(d?'L':'M')+X(y).toFixed(1)+' '+Yp(price(y,h)).toFixed(1);
      pic.append(S('path',{d:d,fill:'none',stroke:col,'stroke-width':w}))};
    path(dbl,'var(--mut)',1.6);path(half,'var(--o)',2.4);
    pic.append(S('line',{x1:X(yr),x2:X(yr),y1:16,y2:192,stroke:'var(--b)','stroke-width':1.2,'stroke-dasharray':'4 3'}));
    pic.append(S('circle',{cx:X(yr),cy:Yp(real),r:5,fill:'var(--o)'}),S('circle',{cx:X(yr),cy:Yp(moore),r:4.5,fill:'var(--mut)'}));
    pic.append(S('text',{x:450,y:Yp(P1)+4,'text-anchor':'end','font-size':10.5,fill:'var(--o)'},'sequencing'));
    pic.append(S('text',{x:450,y:Yp(price(Y1,dbl))-8,'text-anchor':'end','font-size':10.5,fill:'var(--mut)'},'doubling law'));
    const per=1e6/real;
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Price of one genome'}),el('dd',{text:money(real)}),
      el('dt',{text:'If it had followed the doubling law'}),el('dd',{text:money(moore)}),
      el('dt',{text:'Genomes for one million dollars'}),el('dd',{text:per<1?per.toFixed(3):per<1000?Math.round(per).toLocaleString('en-GB'):Math.round(per/100)*100+''}),
      el('dt',{text:'Times cheaper than the doubling law'}),el('dd',{text:(moore/real).toFixed(moore/real<10?1:0)})));
    m.textContent=`To fall from ${money(P0)} in ${Y0} to ${money(P1)} in ${Y1}, the price had to halve every ${half.toFixed(2)} years. A doubling law of ${dbl.toFixed(1)} years would have reached only ${money(price(Y1,dbl))}.`}
  body('d-cost').append(pic,slider('Year',Y0,Y1,1,yr,String,v=>{yr=v;draw()}),slider('Years per doubling of the law',1,3,.1,dbl,v=>v.toFixed(1),v=>{dbl=v;draw()}),T,m);draw();
})();

/* From coverage to petabytes */
(()=>{
  const G=3.055e9;let C=30,n=1,b=2,zip=4;
  const m=say(),T=el('div',{});
  const size=x=>x>=1e15?(x/1e15).toFixed(2)+' petabytes':x>=1e12?(x/1e12).toFixed(x>=1e13?0:1)+' terabytes':x>=1e9?(x/1e9).toFixed(x>=1e10?0:1)+' gigabytes':(x/1e6).toFixed(0)+' megabytes';
  function draw(){
    const one=C*G*b,all=one*n,packed=G*2/8;
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'The finished genome, two bits a letter'}),el('dd',{text:size(packed)}),
      el('dt',{text:'Raw reads for one person'}),el('dd',{text:size(one)}),
      el('dt',{text:'After compression'}),el('dd',{text:size(one/zip)}),
      el('dt',{text:'The whole cohort, compressed'}),el('dd',{text:size(all/zip)}),
      el('dt',{text:'Times larger than the finished genome'}),el('dd',{text:Math.round(one/packed)+''})));
    const fits=Math.floor(1e15/(C*G*b/zip));
    m.textContent=`At a coverage of ${C}, one petabyte holds about ${fits.toLocaleString('en-GB')} people. The finished text of all of them together would still be only ${size(packed*n)}.`}
  body('d-size').append(slider('Coverage',1,100,1,C,String,v=>{C=v;draw()}),slider('People',1,500000,1,n,v=>v>=1000?(v/1000).toFixed(v>=1e5?0:1)+'k':String(v),v=>{n=v;draw()}),
    slider('Bytes stored for each letter read',1,4,.5,b,v=>v.toFixed(1),v=>{b=v;draw()}),
    slider('Compression',1,8,1,zip,v=>v+' times',v=>{zip=v;draw()}),T,m,
    row(btn('One clinical genome',()=>set(30,1)),btn('A cohort of 500,000',()=>set(30,500000),'btn quiet'),btn('A deep cancer genome',()=>set(100,1),'btn quiet')));
  function set(c,k){C=c;n=k;const L=$$('#d-size .sl');L[0].set(c);L[1].set(k);draw()}draw();
})();

/* Significant by accident: every gene here is pure noise */
(()=>{
  let m0=20000,al=0.05,seed=7;
  const rnd=()=>{seed^=seed<<13;seed>>>=0;seed^=seed>>17;seed^=seed<<5;seed>>>=0;return seed/4294967296};
  const pic=svg(460,160,'How the p values of genes with no effect are spread out'),m=say(),T=el('div',{});
  const B=20;
  function draw(){
    /* every gene is pure noise, so its p value is a draw between 0 and 1 */
    const bin=new Array(B).fill(0);let hit=0,hb=0;const bon=al/m0;
    for(let i=0;i<m0;i++){const p=rnd();bin[Math.min(B-1,Math.floor(p*B))]++;if(p<al)hit++;if(p<bon)hb++}
    const top=Math.max(...bin),bw=416/B;
    pic.replaceChildren();
    pic.append(S('line',{x1:22,x2:442,y1:126,y2:126,stroke:'var(--rule)','stroke-width':1.2}));
    bin.forEach((c,i)=>{const h=Math.max(1,110*c/top),lo=i/B;
      pic.append(S('rect',{x:24+i*bw,y:126-h,width:bw-2,height:h,fill:lo<al?'var(--r)':'var(--b)'}))});
    pic.append(S('line',{x1:24+al*416,x2:24+al*416,y1:8,y2:126,stroke:'var(--o)','stroke-width':1.6,'stroke-dasharray':'5 4'}));
    pic.append(S('text',{x:Math.min(430,30+al*416),y:20,'font-size':10.5,fill:'var(--o)'},'threshold '+al));
    [[0,'0'],[0.5,'0.5'],[1,'1']].forEach(([v,t])=>pic.append(S('text',{x:24+v*416,y:142,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},t)));
    pic.append(S('text',{x:233,y:156,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},'p value'));
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Genes tested'}),el('dd',{text:m0.toLocaleString('en-GB')}),
      el('dt',{text:'Expected false alarms'}),el('dd',{text:Math.round(al*m0).toLocaleString('en-GB')}),
      el('dt',{text:'This run gave'}),el('dd',{text:hit.toLocaleString('en-GB')}),
      el('dt',{text:'Corrected threshold'}),el('dd',{text:bon<1e-4?bon.toExponential(1):bon.toFixed(6)}),
      el('dt',{text:'Survive the correction'}),el('dd',{text:String(hb)})));
    m.textContent=`Not one gene here has any effect, so the p values are spread evenly. At a threshold of ${al} that still leaves ${hit.toLocaleString('en-GB')} of ${m0.toLocaleString('en-GB')} looking significant. Dividing the threshold by the number of tests leaves ${hb===0?'none':hb===1?'one':hb}.`}
  body('d-dim').append(pic,slider('Genes tested',1000,1000000,1000,m0,v=>v>=1e6?(v/1e6).toFixed(2)+'M':(v/1000).toFixed(0)+'k',v=>{m0=v;draw()}),
    slider('Threshold',0.001,0.1,.001,al,v=>v.toFixed(3),v=>{al=v;draw()}),T,m,
    row(btn('New noise',()=>{seed=(seed*7+13)>>>0||7;draw()}),btn('A million places',()=>{m0=1000000;$$('#d-dim .sl')[0].set(1000000);draw()},'btn quiet')));
  draw();
})();
