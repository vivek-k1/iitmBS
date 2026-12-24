const erCount=y=>2300*2**((y-1971)/2);
if(typeof document!=='undefined'){
const N=['1.0','2.0','3.0','4.0'];
vQuiz('d-era',[
 ['A loom is driven by steam instead of by hand.',N,0,'Mechanisation came first.'],
 ['Cars move past the workers, and each worker does one step.',N,1,'Mass production with electric power.'],
 ['A robot welds car bodies, always the same movement.',N,2,'A fixed program, but no conversation with the parts.'],
 ['A machine reports that its bearing is wearing out, and the plan for tomorrow changes by itself.',N,3,'Data from the machine leads to a decision.'],
 ['Offices send the first e-mails.',N,2,'E-mail belongs to computers and IT.'],
 ['The telephone replaces the messenger.',N,1,'Same time as crude oil and the combustion engine.'],
 ['A technician sees the wiring plan through glasses, laid over the real machine.',N,3,'Augmented reality is the communication of 4.0.'],
 ['A milling machine is controlled by numbers from a computer.',N,2,'This is CNC.'],
 ['A truck drives through the port without a driver.',N,3,'An electric motor alone would still be 3.0. The decision makes the difference.']],'Which era is it?','Not this one. What is the new thing about it: power, division of work, computers, or decisions?');
const R=['Evolution','Revolution'];
vQuiz('d-revo',[
 ['Horse carriages get better springs and lighter wheels.',R,0,'Everybody expected it, and it came slowly.'],
 ['A car that ordinary people can afford.',R,1,'People had asked for faster horses.'],
 ['A restaurant delivers to two more districts.',R,0,'The same business, a bit larger.'],
 ['An app shows all restaurants of a city, and somebody else delivers.',R,1,'A new kind of business, within a few years.'],
 ['Paper files are scanned, year after year.',R,0,'It has gone on since the third era.'],
 ['A spare part is sent as a file and printed where it is needed.',R,1,'No factory manager of 1980 would have ordered that.'],
 ['Robots in the warehouse become a little faster every year.',R,0,'Steady improvement over decades.']],'Did it creep in, or did it change everything quickly?','Ask two questions: was it unexpected, and was it fast?');
const W=['In the moment','Rarely'];
vQuiz('d-when',[
 ['Where do we build the next plant?',W,1,'You live with it for decades.'],
 ['The truck with the steel is five hours late. What do we produce now?',W,0,'The answer is needed within minutes.'],
 ['Do we stop this pump tonight for repair?',W,0,'It depends on what the sensors say today.'],
 ['Do we make this part ourselves or buy it?',W,1,'Contracts and machines cannot be changed every week.'],
 ['Do we still sell this seat at the low price?',W,0,'It changes with every booking.'],
 ['How do we arrange the machines in the hall?',W,1,'Moving them costs a lot.']],'How often is this decided?','Think of how expensive it would be to change your mind tomorrow.');
(()=>{let y=2000;const m=say(),pic=svg(440,210,'Transistors on a chip, doubled every two years');
  function draw(){const X=v=>50+(v-1971)/50*370,Y=v=>170-Math.log10(v/1000)/8.2*150;pic.replaceChildren(S('path',{d:'M50 12V170H430',class:'axis'}),S('path',{d:`M${X(1971)} ${Y(2300)}L${X(2021)} ${Y(erCount(2021))}`,class:'c-b'}),S('circle',{cx:X(y),cy:Y(erCount(y)),r:7,class:'f-o'}));[[1e3,'10³'],[1e6,'10⁶'],[1e9,'10⁹']].forEach(([v,t])=>pic.append(S('text',{x:44,y:Y(v)+5,class:'tick','text-anchor':'end'},t)));[1971,1996,2021].forEach(v=>pic.append(S('text',{x:X(v),y:192,class:'tick','text-anchor':'middle'},String(v))));
    const c=erCount(y);m.textContent=`${y}: ${((y-1971)/2).toFixed(1)} doublings, so about ${c>=1e9?(c/1e9).toFixed(1)+' billion':c>=1e6?(c/1e6).toFixed(1)+' million':Math.round(c/100)*100} transistors. The scale goes up in powers of ten.`}
  body('d-double').append(pic,m,slider('Year',1971,2021,1,y,String,v=>{y=v;draw()}));draw()})();
}
if(typeof module!=='undefined')module.exports={erCount};
