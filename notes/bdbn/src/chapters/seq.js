/* Read the ladder: a Sanger gel, shortest fragment at the bottom */
(()=>{
  const SEQ='TGCAGTCATGC';                      // the new strand, written 5' to 3'
  const COL={A:'var(--s3)',C:'var(--s1)',G:'var(--s2)',T:'var(--s5)'};
  let shown=0,mode='colour';
  const pic=svg(300,330,'A sequencing gel with one band for each length'),m=say(),out=el('p',{class:'lab',style:'font:600 19px/1.5 "Plex Mono",ui-monospace,monospace;letter-spacing:.18em;min-height:1.6em'});
  function draw(){
    pic.replaceChildren();
    const n=SEQ.length,lane={A:0,C:1,G:2,T:3},w=58,x0=28,h=300/n;
    ['A','C','G','T'].forEach((L,i)=>{
      pic.append(S('text',{x:x0+i*w+w/2,y:16,'text-anchor':'middle','font-size':12.5,fill:mode==='colour'?COL[L]:'var(--mut)','font-weight':'600'},L));
      pic.append(S('line',{x1:x0+i*w,x2:x0+i*w,y1:22,y2:322,stroke:'var(--rule)','stroke-width':1}))});
    pic.append(S('line',{x1:x0+4*w,x2:x0+4*w,y1:22,y2:322,stroke:'var(--rule)','stroke-width':1}));
    for(let k=0;k<n;k++){
      const L=SEQ[k],y=312-k*h,i=lane[L],on=k<shown;
      pic.append(S('rect',{x:x0+i*w+7,y:y-7,width:w-14,height:11,rx:2,
        fill:on?(mode==='colour'?COL[L]:'var(--ink)'):'var(--rule)','fill-opacity':on?1:.5}));
      if(on)pic.append(S('text',{x:x0+4*w+10,y:y+4,'font-size':11,fill:'var(--mut)'},String(k+1)))}
    pic.append(S('text',{x:4,y:318,'font-size':10.5,fill:'var(--mut)'},'short'));
    pic.append(S('text',{x:4,y:30,'font-size':10.5,fill:'var(--mut)'},'long'));
    out.textContent=SEQ.slice(0,shown)||'nothing read yet';
    m.textContent=shown===0?'Each band is a copy that stopped at one letter. The shortest chain is at the bottom.'
      :shown<SEQ.length?`Read so far: ${SEQ.slice(0,shown)}. The next band up is in lane ${SEQ[shown]}.`
      :`The new strand is ${SEQ}, read from the bottom up. The template it was copied from is the reverse complement, ${[...SEQ].reverse().map(c=>({A:'T',T:'A',C:'G',G:'C'})[c]).join('')}.`}
  body('d-gel').append(el('div',{style:'max-width:320px'},pic),out,m,
    row(btn('Read the next band',()=>{if(shown<SEQ.length)shown++;draw()}),
        btn('Read all',()=>{shown=SEQ.length;draw()},'btn quiet'),
        btn('Clear',()=>{shown=0;draw()},'btn quiet'),
        btn('Black and white gel',function(){mode=mode==='colour'?'grey':'colour';this.textContent=mode==='colour'?'Black and white gel':'Coloured machine';draw()},'btn quiet')));
  draw();
})();

/* How deep is deep enough: Lander and Waterman */
(()=>{
  let G=3.055e9,L=150,C=10;
  const m=say(),T=el('div',{}),pic=svg(460,150,'The share of the genome left unread against coverage');
  const fmt=x=>x>=1e9?(x/1e9).toFixed(2)+' billion':x>=1e6?(x/1e6).toFixed(1)+' million':x>=1e3?Math.round(x).toLocaleString('en-GB'):x.toFixed(1);
  function draw(){
    const N=C*G/L,unc=Math.exp(-C),gaps=N*unc;
    pic.replaceChildren();
    const X=c=>36+c*(408/30),Y=u=>124-u*104;
    pic.append(S('line',{x1:32,x2:444,y1:124,y2:124,stroke:'var(--rule)','stroke-width':1.2}),
      S('line',{x1:36,x2:36,y1:12,y2:124,stroke:'var(--rule)','stroke-width':1.2}));
    let d='';for(let c=0;c<=30;c+=0.25)d+=(d?'L':'M')+X(c).toFixed(1)+' '+Y(Math.exp(-c)).toFixed(1);
    pic.append(S('path',{d:d,fill:'none',stroke:'var(--o)','stroke-width':2.2}));
    pic.append(S('circle',{cx:X(Math.min(C,30)),cy:Y(unc),r:5,fill:'var(--b)'}));
    [0,10,20,30].forEach(c=>pic.append(S('text',{x:X(c),y:140,'text-anchor':'middle','font-size':10,fill:'var(--mut)'},String(c))));
    [[1,'100%'],[0.5,'50%'],[0,'0%']].forEach(([u,t])=>pic.append(S('text',{x:32,y:Y(u)+4,'text-anchor':'end','font-size':10,fill:'var(--mut)'},t)));
    pic.append(S('text',{x:240,y:150,'text-anchor':'middle','font-size':10.5,fill:'var(--mut)'},'coverage'));
    T.replaceChildren(el('dl',{class:'nums'},
      el('dt',{text:'Reads needed'}),el('dd',{text:fmt(N)}),
      el('dt',{text:'Letters read in total'}),el('dd',{text:fmt(N*L)}),
      el('dt',{text:'Share of the genome unread'}),el('dd',{text:unc<1e-4?unc.toExponential(1):(100*unc).toFixed(2)+'%'}),
      el('dt',{text:'Letters never read'}),el('dd',{text:fmt(G*unc)}),
      el('dt',{text:'Expected gaps'}),el('dd',{text:fmt(gaps)})));
    const need=Math.ceil(-Math.log(0.01)*100)/100;
    m.textContent=`At a coverage of ${C}, ${unc<0.0001?'almost none':(100*unc).toFixed(2)+' per cent'} of the genome goes unread, in about ${fmt(gaps)} separate gaps. To leave under one per cent unread you need a coverage of ${need.toFixed(2)}, because that is where $e^{-C}$ falls below 0.01.`.replace('$e^{-C}$','the curve');}
  body('d-cover').append(pic,slider('Coverage',0.5,40,.5,C,v=>v.toFixed(1),v=>{C=v;draw()}),
    slider('Read length',50,20000,50,L,v=>v>=1000?(v/1000).toFixed(1)+'k':String(v),v=>{L=v;draw()}),T,m,
    row(btn('A clinical genome',()=>set(30,150)),btn('Barely covered',()=>set(1,150),'btn quiet'),btn('Deep tumour sequencing',()=>set(40,150),'btn quiet')));
  function set(c,l){C=c;L=l;const S2=$$('#d-cover .sl');S2[0].set(c);S2[1].set(l);draw()}draw();
})();

/* Reads against a repeat */
(()=>{
  let rep=600,len=300;
  const pic=svg(460,190,'Two copies of a repeat and reads of a given length'),m=say();
  function draw(){
    pic.replaceChildren();
    const W=420,x0=22,scale=W/3000;                  // a 3,000 letter stretch
    const r1=700,r2=1900;                            // where the two copies start
    pic.append(S('line',{x1:x0,x2:x0+W,y1:52,y2:52,stroke:'var(--rule)','stroke-width':10,'stroke-linecap':'butt'}));
    [r1,r2].forEach(s=>pic.append(S('rect',{x:x0+s*scale,y:45,width:Math.max(2,rep*scale),height:14,fill:'var(--o)'})));
    pic.append(S('text',{x:x0,y:32,'font-size':11,fill:'var(--mut)'},'one stretch of genome, with the same sequence twice'));
    const rows=[[r1-len*0.75,0],[r1+rep*0.3,1],[r1-len*0.2,2],[r2+rep*0.4,3],[r2-len*0.8,4]];
    let span=0;
    rows.forEach(([s,i])=>{
      const inside=(s>r1&&s+len<r1+rep)||(s>r2&&s+len<r2+rep);
      const crosses=(s<r1&&s+len>r1+rep)||(s<r2&&s+len>r2+rep);
      if(crosses)span++;
      pic.append(S('rect',{x:x0+s*scale,y:76+i*20,width:len*scale,height:11,rx:2,
        fill:crosses?'var(--b)':inside?'var(--r)':'var(--mut)','fill-opacity':crosses?1:.75}))});
    pic.append(S('text',{x:x0,y:182,'font-size':11,fill:'var(--mut)'},'blue: reaches out of the repeat at both ends     red: lost inside it'));
    m.textContent=len>rep?`A read of ${len} letters is longer than the ${rep}-letter repeat, so a read that starts just before one copy reaches past its end and ties it to a unique place. ${span} of the five reads do that here.`
      :`A read of ${len} letters is shorter than the ${rep}-letter repeat. A read that falls inside a copy is identical to one from the other copy, and nothing in the data says which it came from. ${span===0?'None of the five reads':span+' of the five reads'} span it.`}
  body('d-rep').append(pic,slider('Length of the repeat',100,1200,50,rep,v=>v+' letters',v=>{rep=v;draw()}),
    slider('Read length',100,2000,50,len,v=>v+' letters',v=>{len=v;draw()}),m,
    row(btn('Short reads',()=>set(600,150)),btn('Long reads',()=>set(600,1500),'btn quiet')));
  function set(a,b){rep=a;len=b;const S2=$$('#d-rep .sl');S2[0].set(a);S2[1].set(b);draw()}draw();
})();
