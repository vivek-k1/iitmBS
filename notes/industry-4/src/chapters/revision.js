/* one rule, four stories: act (one more piece, keep the seat, make the visit) if the chance is above over/(over+under) */
const reLimit=(over,under)=>over/(over+under);
if(typeof document!=='undefined'){
(()=>{const T={bread:{n:'Bakery',o:1,u:2,ol:'Left over',ul:'Missed',x:(l,o,u)=>`One more croissant costs ${o} if it is left over, and brings ${u} if it is sold. Bake it as long as it is sold with a chance above ${l} %.`,s:'The newsvendor'},
 seat:{n:'Plane',o:4,u:6,ol:'Empty seat',ul:'Refused guest',x:(l,o,u)=>`The cheap ticket brings ${o}, the late one ${o+u}. Keep the seat as long as a late guest comes with a chance above ${l} %.`,s:'Littlewood'},
 visit:{n:'Machine',o:1,u:4,ol:'Needless visit',ul:'Breakdown extra',x:(l,o,u)=>`A visit costs ${o}, a breakdown ${o+u}. Go as soon as the risk is above ${l} %.`,s:'Predictive maintenance'},
 part:{n:'Part',o:1,u:9,ol:'On the shelf',ul:'Stop',x:(l,o,u)=>`One more part on the shelf costs ${o}, one that is missing ${u}. Keep it as long as it is needed with a chance above ${l} %.`,s:'Spare parts'}};
 let k='bread',o=1,u=2;const m=say(),pic=svg(440,96,'The limit on a scale from 0 to 100 per cent');
 const so=slider('Too much costs',1,10,1,o,String,v=>{o=v;draw()}),su=slider('Too little costs',1,10,1,u,String,v=>{u=v;draw()});
 function draw(){const l=reLimit(o,u),X=v=>20+v*400;pic.replaceChildren(S('rect',{x:X(0),y:30,width:400*l,height:26,class:'g0'}),S('rect',{x:X(l),y:30,width:400*(1-l),height:26,class:'f-g'}),S('path',{d:`M${X(l)} 22V64`,class:'c-o',style:'stroke-width:4'}),S('text',{x:X(l),y:16,class:'lab','text-anchor':l<.12?'start':l>.88?'end':'middle'},(100*l).toFixed(0)+' %'),S('text',{x:20,y:82,class:'tick'},'0 %'),S('text',{x:420,y:82,class:'tick','text-anchor':'end'},'100 %'));m.textContent=T[k].x((100*l).toFixed(0),o,u)}
 body('d-same').append(row(choice('Story',Object.entries(T).map(([a,b])=>[b.n,a]),k,v=>{k=v;o=T[v].o;u=T[v].u;so.set(o);su.set(u);draw()})),pic,m,so,su);draw()})();
const H=['for years','for weeks or months','today'];
vQuiz('d-long',[
 ['Where does the new depot stand?',H,0,'A building cannot be moved.'],
 ['Which seats do we still sell cheaply?',H,2,'It changes with each booking.'],
 ['How many winter jackets do we order from the factory?',H,1,'Once for the season.'],
 ['Which three machines does the technician visit?',H,2,'Tomorrow the risks are different.'],
 ['Do we build a line or separate departments?',H,0,'Rebuilding costs months.'],
 ['With how many stations does the line run this quarter?',H,1,'It follows demand, and people can be moved.'],
 ['In which order does the lorry drive?',H,2,'New every morning.'],
 ['Do we make the motor ourselves?',H,0,'Whoever loses the skill does not get it back quickly.']],'For how long does this decision hold?','How expensive would it be to change your mind next week?');
const K=['Newsvendor','Order quantity','Dynamic programming','Set covering','p-median','Winters','Littlewood','Vehicle routing'];
const P=(...i)=>i.map(j=>K[j]);
vQuiz('d-which',[
 ['A bakery orders strawberries for one day.',P(0,1,2),0,'Once, uncertain, and it spoils.'],
 ['A workshop uses 20 bolts every day, all year.',P(0,1,6),1,'Even and certain demand, order cost against holding cost.'],
 ['Demand for the next six months is known and different each month.',P(1,2,0),1,'Known but uneven: plan backwards.'],
 ['Everybody should reach a fire engine in ten minutes, with as few stations as possible.',P(4,3,7),1,'Within ten minutes or not. This is covering.'],
 ['Five schools for a district, short ways on average.',P(3,4,7),1,'The number is given, and the distances are added up.'],
 ['Ice cream sales grow and have a summer.',['Simple smoothing','Holt','Winters'],2,'Level, trend and season.'],
 ['A hotel has 80 rooms, a cheap price for early bookings and a high one for late guests.',P(6,1,5),0,'Keep rooms back for those who come late.'],
 ['Eight vans, 90 parcels, limited space.',['Travelling salesman','Vehicle routing','Cross-median'],1,'Several vehicles with limited space.'],
 ['One warehouse in a town with streets like a chessboard.',['Centre of gravity','Cross-median','Set covering'],1,'Distances round the corner: twice the median.'],
 ['Which traits do unreliable suppliers share?',['Apriori','ARIMA','Littlewood'],0,'What often appears together.']],'Which model fits?','Look for the word that decides: once, even, known, within, on average.');
vQuiz('d-pairs',[
 ['Programmers in another country, but in our own branch.',['Outsourcing','Offshoring'],1,'Where changes, who stays the same.'],
 ['43 seats are kept for late guests.',['Protection level','Booking limit'],0,'The booking limit is what is left: 57 of 100.'],
 ['The copy receives data from the machine, but cannot steer it.',['Digital shadow','Digital twin'],0,'One way only.'],
 ['Each product leaves the line 60 seconds after the last one.',['Cycle time','Throughput time'],0,'Throughput time is how long one product stays in the line.'],
 ['19 of 20 orders arrive complete with this stock.',['Service level','Lift'],0,'Lift belongs to patterns.'],
 ['80 % of customers who buy A also buy B.',['Support','Confidence'],1,'Support is the share of all baskets with both.'],
 ['The forecast error of last month enters the model.',['AR','MA'],1,'AR uses past values, MA past errors.'],
 ['The model says what will break, and nobody orders the part.',['Predictive','Prescriptive'],0,'The action is missing.'],
 ['12 pallets lie in the lorry on the motorway.',['Cycle stock','Pipeline stock'],1,'Demand times days on the way.'],
 ['The learner needs no table of probabilities.',['Value iteration','Q-learning'],1,'It learns from what happens.']],'Which of the two?','What is the one difference between them?');
}
if(typeof module!=='undefined')module.exports={reLimit};
