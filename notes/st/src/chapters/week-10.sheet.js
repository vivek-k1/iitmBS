const mem={
 yoyo:'[[Always start again at the bottom, except after super. ~~ Hamesha neeche se shuru, super ke baad ko chhodkar.]]',
 anomaly:'[[Missing, hidden, wrong, too early. ~~ Gayab, chhupa, galat, waqt se pehle.]]',
 poly:'[[Sequences, times classes, times defs and uses. ~~ Sequences, guna classes, guna defs aur uses.]]'};
module.exports={mem,sheet:[['Objects',[
 ['Overriding, hiding','[[same name in the child ~~ child mein same naam]]','\\text{method: object decides},\\ \\text{variable: code decides}','yoyo','oo'],
 ['Yo-yo graph','[[follow a call ~~ call ka peecha]]','\\text{one row per class}','[[Up for super, down for the rest. ~~ super par upar, baaki par neeche.]]','yoyo'],
 ['Anomalies','[[a bug after inheritance ~~ inheritance ke baad bug]]','\\text{SDA, SDIH, SDI, ACB, IC}','anomaly','anomalies']]],
 ['Coupling',[
 ['Criteria','[[two calls, one object ~~ do calls, ek object]]','\\text{APDU}\\Rightarrow\\text{APC, ACDU}\\Rightarrow\\text{ACS}','poly','coupling']]]],
mistakes:['[[Choosing the method by the type of the variable. ~~ Variable ke type se method chun lena.]]','[[Thinking that a hidden variable is overridden. ~~ Chhupe hue variable ko overridden samajhna.]]','[[Starting the search one class too low after super. ~~ super ke baad khoj ek class neeche se shuru karna.]]']};
