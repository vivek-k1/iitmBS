(()=>{
  const K=[{n:'short reads',len:200,acc:'99.9'},{n:'accurate long reads',len:20000,acc:'99.9'},{n:'ultra-long reads',len:100000,acc:'over 99'}];
  let cov=30,rep=5000;const G=3.1e9,m=say(),bars=svg(520,150,'Reads needed at this coverage'),tab=el('div',{});
  const draw=()=>{const N=K.map(k=>G*cov/k.len),mx=Math.max(...N.map(Math.log10)),X=40,c='padding:5px 10px;text-align:center';
    bars.replaceChildren(S('text',{x:26,y:16,class:'tick',style:'font-size:13px'},`reads needed for ${cov}-fold coverage of a human genome, on a scale of powers of ten`));
    K.forEach((k,i)=>{const w=Math.log10(N[i])/mx*(520-250),y=34+i*36;
      bars.append(S('rect',{x:X+100,y,width:Math.max(w,2),height:20,style:`fill:var(${k.len>=rep?'--b':'--o'});opacity:.85`}),
       S('text',{x:X+96,y:y+15,'text-anchor':'end',class:'tick',style:'font-size:12px'},k.n),
       S('text',{x:X+108+w,y:y+15,class:'tick',style:'font-size:12px'},N[i]>=1e6?(N[i]/1e6).toFixed(N[i]>1e7?0:1)+' million':Math.round(N[i]/1000)+' thousand'))});
    tab.replaceChildren(el('div',{class:'scroll'},el('table',{class:'nums',style:'min-width:0;width:auto;margin:6px 0'},
      el('thead',{},el('tr',{},...['','length','accuracy','spans the repeat'].map(t=>el('th',{style:c,text:t})))),
      el('tbody',{},...K.map(k=>el('tr',{},el('th',{style:c,text:k.n}),el('td',{style:c,text:k.len>=1000?k.len/1000+' kb':k.len+' bp'}),
        el('td',{style:c,text:k.acc+' per cent'}),el('td',{style:c+';font-weight:700;color:var('+(k.len>=rep?'--b':'--o')+')',text:k.len>=rep?'yes':'no'})))))));
    m.textContent=`A repeat of ${rep>=1000?rep/1000+' thousand':rep} letters can be crossed in one piece only by a read longer than it. ${K.filter(k=>k.len>=rep).length} of the three kinds manage it here.`};
  body('d-reads').append(slider('Coverage',10,60,5,cov,x=>x+'\u00d7',x=>{cov=x;draw()}),slider('Length of the repeat',500,60000,500,rep,x=>x>=1000?x/1000+' kb':x+' bp',x=>{rep=x;draw()}),bars,tab,m);bars.style.maxWidth='520px';draw();
})();
(()=>{
  let graph=0;const m=say(),pic=svg(560,190,'A read against a line and against a graph');
  const ref='ACGTTGCAAG',ins='GGATCC',tail='TTCAGGCATA',read='CAAG'+ins+'TTCA';
  const draw=()=>{const y=58,cw=17,x0=30;pic.replaceChildren(S('text',{x:x0,y:24,class:'tick',style:'font-size:13px'},graph?'the reference as a graph: the extra piece is a path of its own':'the reference as one line: the extra piece is nowhere'));
    const put=(s,x,y2,col,op)=>{[...s].forEach((c,i)=>{pic.append(S('rect',{x:x+i*cw,y:y2,width:cw-1.5,height:22,style:`fill:var(${col});opacity:${op}`}),
      S('text',{x:x+i*cw+cw/2-.8,y:y2+16,'text-anchor':'middle',style:'font:700 12px "Plex Mono",monospace;fill:#fff'},c))})};
    put(ref,x0,y,'--b',.75);
    if(graph){put(ins,x0+ref.length*cw+6,y-30,'--o',.9);put(tail,x0+(ref.length+ins.length)*cw+12,y,'--b',.75);
      pic.append(S('path',{d:`M${x0+ref.length*cw} ${y+6}q10 -24 ${6} -24`,style:'fill:none;stroke:var(--mut);stroke-width:2'}),
       S('path',{d:`M${x0+(ref.length+ins.length)*cw+6} ${y-19}q10 0 ${6} 25`,style:'fill:none;stroke:var(--mut);stroke-width:2'}),
       S('path',{d:`M${x0+ref.length*cw} ${y+11}h${12+ins.length*cw}`,style:'fill:none;stroke:var(--mut);stroke-width:2'}));}
    else put(tail,x0+ref.length*cw+6,y,'--b',.75);
    put(read,x0+6*cw,y+78,'--o',.9);
    pic.append(S('text',{x:x0,y:y+70,class:'tick',style:'font-size:13px'},'a read from a person who has the extra piece'));
    m.textContent=graph?'Against the graph the read follows the alternative path and fits completely. The extra piece is part of the reference, so the variant can be seen and counted.':
     `Against the single line the middle of the read (${ins}) matches nothing. Such a read is usually thrown away or forced into a wrong place, and the variant is never seen.`};
  pic.style.maxWidth='560px';
  body('d-pan').append(choice('Reference',[['one line',0],['a graph',1]],0,x=>{graph=x;draw()}),el('div',{class:'scroll'},pic),m);draw();
})();
(()=>{
  const D=[['measured by experiment',217610],['predicted and published',214000000]];
  const m=say(),bars=svg(520,130,'Measured against predicted structures');
  const mx=Math.log10(D[1][1]),X=190;
  D.forEach(([n,v],i)=>{const w=Math.log10(v)/mx*(520-X-110),y=40+i*44;
    bars.append(S('rect',{x:X,y,width:Math.max(w,2),height:24,style:`fill:var(${i?'--o':'--b'});opacity:.85`}),
     S('text',{x:X-8,y:y+17,'text-anchor':'end',class:'tick',style:'font-size:12px'},n),
     S('text',{x:X+w+8,y:y+17,class:'tick',style:'font-size:12px'},v>1e6?(v/1e6)+' million':(v/1000).toFixed(0)+' thousand'))});
  bars.append(S('text',{x:16,y:20,class:'tick',style:'font-size:13px'},'protein shapes on file, on a scale of powers of ten'),
   S('text',{x:16,y:122,class:'tick',style:'font-size:12px'},'the bars differ by a factor of about a thousand'));
  bars.style.maxWidth='520px';
  m.textContent=`214 million against 217,610: for about one protein in a thousand the shape was measured, for the rest it is a prediction. A prediction is a hypothesis with a confidence attached, and the confidence is part of the result.`;
  body('d-gap').append(el('div',{class:'scroll'},bars),m);
})();
