(()=>{
  let s={edited:false,staged:false,mine:0,both:1,theirs:0},t=['Start with an edit.','Edit se shuru karo.'];const pic=el('div'),r=el('div',{class:'ctl'}),m=say();
  const A=[['Edit a file','File badlo',()=>{s.edited=true;return['The change is only in your folder.','Badlaav sirf tumhare folder mein hai.']}],
   ['git add','git add',()=>{if(!s.edited)return['Nothing was changed.','Kuch badla hi nahi.'];s.edited=false;s.staged=true;return['The change waits for the next commit.','Badlaav agle commit ka intezaar kar raha hai.']}],
   ['git commit','git commit',()=>{if(!s.staged)return['Nothing is staged. Add first.','Kuch staged nahi. Pehle add karo.'];s.staged=false;s.mine++;return['Saved in your own history. Nobody else sees it yet.','Tumhari history mein save. Abhi koi aur nahi dekh sakta.']}],
   ['git push','git push',()=>{if(s.theirs)return['Rejected: the server has a commit that you do not have. Pull first.','Reject: server par ek commit hai jo tumhare paas nahi. Pehle pull karo.'];if(!s.mine)return['Everything is up to date.','Sab up to date hai.'];s.both+=s.mine;s.mine=0;return['Now your team can get it.','Ab team ise le sakti hai.']}],
   ['git pull','git pull',()=>{if(!s.theirs)return['Nothing new on the server.','Server par kuch naya nahi.'];const g=s.mine>0;s.both+=s.theirs;s.theirs=0;if(g)s.mine++;return g?['Fetched and merged. The merge is a commit of its own.','Laaya aur joda. Merge khud ek commit hai.']:['The commit of your teammate is here.','Teammate ka commit aa gaya.']}],
   ['Teammate pushes','Teammate push kare',()=>{s.theirs++;return['The server is ahead of you now.','Server ab tumse aage hai.']}]];
  function draw(){const p=svg(440,150,L('Your folder, staging, your history and the server','Tumhara folder, staging, tumhari history aur server'));p.style.cssText='display:block;width:100%;max-width:520px;margin:12px auto 0';
    [[L('Folder','Folder'),s.edited?1:0],['Staging',s.staged?1:0],[L('My history','Meri history'),s.both+s.mine],['Server',s.both+s.theirs]].forEach(([n,c],i)=>{const x=6+i*109;p.append(S('rect',{x,y:10,width:101,height:104,rx:9,style:'fill:var(--bg);stroke:var(--rule);stroke-width:2'}),S('text',{x:x+50,y:138,'text-anchor':'middle',style:'font:600 13px "Plex Sans",sans-serif;fill:var(--ink)'},n));
      const own=i===2?s.mine:0,th=i===3?s.theirs:0;for(let j=0;j<Math.min(c,8);j++){const mineDot=i<2||(own&&j>=c-own),theirDot=th&&j>=c-th;p.append(S('circle',{cx:x+19+(j%4)*21,cy:38+Math.floor(j/4)*34,r:8,style:`fill:var(${mineDot?'--o':theirDot?'--b':'--g'})`}))}});
    pic.replaceChildren(p);r.replaceChildren(...A.map(([a,b,f],i)=>btn(L(a,b),()=>{t=f();draw();$$('button',r)[i].focus()},i>0&&i<5?'btn':'btn quiet')));m.textContent=L(...t)}
  body('d-git').append(pic,m,r);onLang(draw);draw();
})();
