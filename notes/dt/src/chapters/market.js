/* Where do you lose them? */
(()=>{
  const K=[['CPI in rupees',10,60,1,20],['Try it once',10,90,5,40],['Still there after a month',5,70,5,25]],v=K.map(k=>k[4]),B=20000,m=say(),pic=svg(400,170,'Funnel from installations to regular users');
  function draw(){const inst=B/v[0],act=inst*v[1]/100,ret=act*v[2]/100,R=[['installed',inst],['tried once',act],['still there',ret]],mx=2000;
    pic.replaceChildren(...R.flatMap(([t,n],i)=>{const w=Math.max(3,n/mx*270);return[S('rect',{x:110,y:14+i*50,width:w,height:30,rx:2,class:i===2?'f-o':'f-b'}),S('text',{x:102,y:34+i*50,'text-anchor':'end',style:'font:400 14px "Plex Sans",sans-serif;fill:var(--ink)'},t),S('text',{x:Math.min(118+w,350),y:34+i*50,class:'tick'},Math.round(n))]}));
    const c=B/ret;
    m.textContent=`For 20,000 rupees you get ${Math.round(ret)} regular users. Each one costs ${Math.round(c)} rupees. `+(v[1]<=30?'Most people never experience what the app is good for. Look at the first minute.':v[2]<=25?'Many try it, few stay. Cheaper installs would not cure this.':v[0]>=40?'People stay. Now it is worth looking for a cheaper way to reach them.':'A solid pipe. Advertising is worth the money now.')}
  body('d-funnel').append(el('div',{style:'max-width:540px'},pic),...K.map((k,i)=>slider(k[0],k[1],k[2],k[3],v[i],x=>x+(i?' %':''),x=>{v[i]=x;draw()})),m);draw();
})();
/* Does it spread by itself? */
(()=>{
  let i=4,c=15;const m=say(),pic=svg(400,190,'Number of users over twelve rounds of invitations');
  function draw(){const k=i*c/100;let u=100,n=100;const L=[u];for(let r=0;r<12;r++){n*=k;u+=n;L.push(u)}const cap=1000,X=r=>66+r*26,Y=v=>150-Math.min(v,cap)/cap*130;
    pic.replaceChildren(S('path',{class:'axis',d:'M50 12V150H392'}),...L.map((v,r)=>S('rect',{x:X(r)-9,y:Y(v),width:18,height:150-Y(v),class:v>cap?'f-o':'f-b'})),S('text',{x:56,y:24,class:'tick'},'1000 users'),S('text',{x:X(0)-8,y:172,class:'tick'},'start'),S('text',{x:388,y:172,'text-anchor':'end',class:'tick'},'round 12'));
    m.textContent=`k = ${k.toFixed(2)}. `+(k>1.001?`Each round is larger than the last one. After twelve rounds there ${L[12]>8e9?'would be more users than people on Earth':'are '+(L[12]>1e6?(L[12]/1e6).toFixed(0)+' million':Math.round(L[12]).toLocaleString('en'))+' users, at least on paper'}. In real life the friends who have not been asked yet soon run out.`:k>.999?'Each user brings exactly one. It grows steadily, in a straight line.':k<.05?'Hardly anybody comes through invitations.':`It dies down. 100 users turn into about ${Math.round(100/(1-k))}. ${k>=.5?'You pay for less than half of them.':'The others are a welcome present, but not an engine.'}`)}
  body('d-loop').append(el('div',{style:'max-width:540px'},pic),slider('Invitations per user',0,10,1,i,v=>String(v),v=>{i=v;draw()}),slider('Accepted',0,50,5,c,v=>v+' %',v=>{c=v;draw()}),m);draw();
})();
/* Which step is leaking? */
vQuiz('d-leak',[
 ['The store page has 9,000 visitors, but only 200 installations.',['Acquisition','Activation','Retention','Referral','Revenue'],0,'They look and leave. Title, pictures and reviews do not convince them.'],
 ['Thousands install the language app, but most stop at the form with twelve fields.',['Acquisition','Activation','Retention','Referral','Revenue'],1,'They have not even learned a word yet.'],
 ['Everybody loves the tax app. In April. Then nobody opens it for eleven months.',['Acquisition','Activation','Retention','Referral','Revenue'],2,'Perhaps this is normal here. Count from year to year, and not from day to day.'],
 ['Regular users are very content, but nobody knows that friends can be invited.',['Acquisition','Activation','Retention','Referral','Revenue'],3,'The wish is there. The way is missing.'],
 ['Two million people use the free version every day. The company is running out of money.',['Acquisition','Activation','Retention','Referral','Revenue'],4,'The benefit is there, but nobody has asked what it is worth to them.'],
 ['On the first day everybody is enthusiastic. After a week nine of ten have gone.',['Acquisition','Activation','Retention','Referral','Revenue'],2,'The first experience was good. There is no reason for the second.']],
 'At which step are most people lost?','Follow the people: do they come, experience the benefit, come back, tell others, pay?');
