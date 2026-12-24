module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
group('Compute');
num('Cycle time','takt',[[8,320],[7.5,450],[16,1200]],(h,R)=>({
 q:`<p>A line runs ${h} hours a day and has to make ${R} pieces. What is the cycle time in seconds?</p>`,a:h*3600/R,tol:.06,
 w:[[h*60/R,'That is in minutes.'],[R/h,'These are pieces an hour.'],[h/R,'That is in hours.']],h:'Time available divided by pieces, in seconds.',s:`<p>$${h}\\cdot3600/${R}=${r(h*3600/R)}$ seconds.</p>`}));
num('Fewest stations','nmin',[[340,60],[275,50],[182,40]],(s,C)=>({
 q:`<p>One piece needs ${s} seconds of work in total. The cycle time is ${C} seconds. What is the smallest number of stations according to the formula?</p>`,a:Math.ceil(s/C),tol:.001,
 w:[[s/C,'Round up. There is no part of a station.'],[Math.floor(s/C),'Rounded down, the work does not fit.']],h:'Work divided by cycle time, rounded up.',s:`<p>${s} / ${C} = ${r(s/C)}, so ${Math.ceil(s/C)}.</p>`}));
num('Efficiency','eff',[[10,60,185],[6,45,240],[5,30,132]],(N,C,s)=>({
 q:`<p>A line has ${N} stations, a cycle time of ${C} seconds and ${s} seconds of work on each piece. What is its efficiency in per cent?</p>`,a:100*s/(N*C),tol:.06,
 w:[[100-100*s/(N*C),'That is the balance delay.'],[s/(N*C),'Now in per cent.'],[100*N*C/s,'The other way round.']],h:'Work divided by paid time.',s:`<p>$${s}/(${N}\\cdot${C})=${r(s/(N*C),4)}$, so ${r(100*s/(N*C),1)} %.</p>`}));
num('Idle time','eff',[[4,50,180],[7,30,190],[5,70,310]],(N,C,s)=>({
 q:`<p>${N} stations, cycle time ${C} seconds, ${s} seconds of work. How many seconds are idle for each piece, over all stations?</p>`,a:N*C-s,tol:.1,
 w:[[C-s/N,'That is the average for one station.'],[100*(N*C-s)/(N*C),'Seconds are wanted, not per cent.']],h:'N times C minus the work.',s:`<p>$${N}\\cdot${C}-${s}=${N*C-s}$.</p>`}));
num('Largest output','limits',[[40,8],[25,7],[75,10]],(t,h)=>({
 q:`<p>The longest task takes ${t} seconds and cannot be divided or doubled. How many pieces can the line make at most in ${h} hours?</p>`,a:h*3600/t,tol:.6,
 w:[[h*60/t,'Hours to seconds, please.'],[3600/t,'That is one hour only.']],h:'The shortest cycle time is the longest task.',s:`<p>$${h}\\cdot3600/${t}=${r(h*3600/t)}$.</p>`}));
group('Understand');
mcq('Too many wanted','limits','The longest task takes 45 seconds. A cycle time of 40 is wanted. What helps?',[
 ['Two equal stations side by side for this task',1,'Right. Each has 80 seconds for its piece.'],['One more station at the end',0,'The long task still does not fit.'],['A smaller number of stations',0,'That makes it worse.'],['Distributing the other tasks better',0,'The 45 seconds stay.']],'Where is the obstacle?','Dividing the task or a better tool would help as well.');
mcq('Adding a station','eff','Work and cycle time stay the same, but someone adds a fifth station to a line that works with four. What happens to the efficiency?',[
 ['It falls',1,'Right. More paid time for the same work.'],['It rises',0,'The work does not grow.'],['It stays the same',0,'N stands in the denominator.'],['It becomes 100 %',0,'On the contrary.']],'Efficiency = work / (N C).','More stations help only if the cycle time falls with them.');
mcq('Same station allowed?','program','Task a has to come before task b. May both be done at the same station?',[
 ['Yes, if both fit into the cycle time',1,'Right. The condition allows equal station numbers.'],['No, b needs a later station',0,'The worker simply does a first.'],['Only if b is longer',0,'The length does not matter.'],['Only at the last station',0,'It holds everywhere.']],'Look at the sign in the last condition.','Smaller or equal, not smaller.');
multiq('Lower limit','nmin','Why can a line need more stations than the formula says?',[['Tasks cannot be cut in pieces',1],['Some tasks have to wait for others',1],['The formula is only valid for cars',0],['The cycle time is too long',0],['It rounds down',0]],'What does the formula ignore?','It counts only seconds, as if work were a liquid.');
mcq('Weights','rank','Which task is placed first by the rule with the weights?',[
 ['The one with the largest sum of its own time and all that follow',1,'Right. Much depends on it.'],['The longest task',0,'Only its own time would count then.'],['The shortest task',0,'Much would remain for later.'],['The last one before packing',0,'It has a small weight.']],'What does a weight contain?','So C came before B in the lamp.');
group('Real situations');
mcq('New machine','slowest','Station 2 takes 50 seconds, station 4 takes 62. A salesman offers a machine that brings station 2 down to 30. How much more comes out?',[
 ['Nothing',1,'Right. Station 4 still sets the pace.'],['40 % more',0,'Only at station 2, and there it piles up.'],['About 20 % more',0,'The slowest station has not changed.'],['Twice as much',0,'No.']],'Who sets the pace?','First bring station 4 under 50.');
mcq('Order rises','takt','The customer wants 25 % more in the same time. By which factor does the cycle time change?',[
 ['It becomes 80 % of the old one',1,'Right. 1 / 1.25 = 0.8.'],['It falls by 25 %',0,'Nearly, but divide by 1.25.'],['It rises by 25 %',0,'More pieces mean less time for each.'],['It stays the same',0,'Then the output does as well.']],'C = T / R.','A cycle of 50 becomes 40 seconds.');
mcq('Everybody busy','eff','A plan has 99 % efficiency on paper. What worries you?',[
 ['There is no reserve when a step takes a little longer',1,'Right. Real times vary.'],['It is too good for the workers',0,'On the contrary, it is hard for them.'],['It cannot be calculated',0,'It can, but only with averages.'],['Nothing',0,'Think of a screw that falls down.']],'Does everyone always need the same time?','A little spare time or a buffer keeps the line moving.');
mcq('A wrong headline','ford','A text says: "From 1914 on, a Ford left the line every 93 minutes." What do you answer?',[
 ['93 minutes were the work in one chassis, and one left every 0.4 minutes',1,'Right. Work and cycle time are two things.'],['It is correct',0,'Then only five would be made in a shift.'],['It was 93 seconds',0,'Neither.'],['It took twelve hours',0,'This was the work before the moving line.']],'1200 in eight hours.','Many places work at once.');
nm('cq',[[27000,600],[28800,480],[25200,350]],(T,R)=>({q:`<p>A shift has ${T} seconds, and ${R} pieces are wanted. What is the cycle time in seconds?</p>`,a:T/R,tol:.02,w:[[R/T,'The other way round.']],h:'C = T / R.',s:`<p>$${T}/${R}=${r(T/R)}$.</p>`}));
nm('nq',[[180,40],[210,50],[95,30]],(s,C)=>({q:`<p>${s} seconds of work, cycle time ${C}. What is the lower limit for the stations?</p>`,a:Math.ceil(s/C),tol:.001,w:[[s/C,'Round up.'],[Math.floor(s/C),'Round up, not down.']],h:'Divide and round up.',s:`<p>${s} / ${C} = ${r(s/C)}, so ${Math.ceil(s/C)}.</p>`}));
nm('effq',[[5,40,180],[8,30,150],[4,60,216]],(N,C,s)=>({q:`<p>${N} stations, cycle time ${C}, work ${s} seconds. What is the balance delay in per cent?</p>`,a:100-100*s/(N*C),tol:.06,w:[[100*s/(N*C),'That is the efficiency. The delay is the rest.'],[N*C-s,'That is the idle time in seconds.']],h:'Idle time divided by N times C.',s:`<p>$(${N}\\cdot${C}-${s})/(${N}\\cdot${C})=${r(1-s/(N*C),4)}$, so ${r(100-100*s/(N*C),1)} %.</p>`}));
mc('rankq','After D come E (35), F (10), G (20) and H (25). D itself takes 15. What is its weight?',[['105',1,'Right. 15 + 35 + 10 + 20 + 25.'],['90',0,'Its own time belongs to it.'],['15',0,'The tasks after it count too.'],['50',0,'Not only the next one, all that follow.']],'Own time plus all that follow.','D lies behind C (130) and B (120).');
mc('fordq','Ford needed 93 minutes of work for a chassis. How can one leave the line every 1.2 minutes?',[['Because about 80 places work on different chassis at the same time',1,'Right. 93 / 1.2 is 77.5, so at least 78.'],['Because the work took only 1.2 minutes',0,'The work for each chassis stayed at 93 minutes.'],['Because the lines ran at night',0,'The number is for eight hours.']],'Nmin = work / C.','Many short tasks side by side in time.');
mc('first','"How would you raise the output of this line?" Which beginning is strongest?',[
 ['"I would measure each station and find the slowest, because it sets the pace."',1,'Right.'],['"I would buy more robots."',0,'Where? And would the output rise?'],['"I would add stations everywhere."',0,'It costs money and helps only at one place.'],['"Everybody should work faster."',0,'Most of them would then only wait longer.']],'What decides the output?','Then: move tasks, simplify, double the station.');
};
