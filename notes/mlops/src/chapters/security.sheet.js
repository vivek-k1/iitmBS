const mem={
 new:'Guard the walls, and also the food.',
 six:'Before training: poison. After it: evade, rebuild, recognise, copy.',
 evasion:'Random noise cancels out, aimed noise adds up.',
 poison:'A few false labels are enough if they all point the same way.',
 privacy:'Each exact answer gives a little of the model away.',
 defence:'Who are you, what may you do, and how often?',
 plan:'Threats: what could happen? Scenarios: what do we do then?',
 cases:'Close the open door before you fear the clever attack.'};
module.exports={mem,
sheet:[['Attacks',[
 ['Poisoning','training','\\text{false data}\\to\\text{false model}','poison','two'],
 ['Evasion','use','x\'=x+\\varepsilon\\cdot\\text{worst direction}','evasion','small'],
 ['Inversion, membership','use, aim is data','\\text{answers}\\to\\text{private data}','privacy','member'],
 ['Stealing','use, aim is the model','\\text{questions}+\\text{answers}\\to\\text{copy}','privacy','steal']]],
 ['Protection',[
 ['Data','before each training','\\text{origin},\\ \\text{checks},\\ \\text{clean test set}','poison','signs'],
 ['API','every service','\\text{login}\\to\\text{role}\\to\\text{limit}\\to\\text{coarse answer}','defence','api'],
 ['Model file','loading and storing','\\text{registry},\\ \\text{signature},\\ \\text{safe format}','defence','files']]],
 ['Planning',[
 ['Threat planning','before the release','\\text{value}\\to\\text{attacker}\\to\\text{way in}','plan','threat'],
 ['Scenario planning','before the bad day','\\text{story}\\to\\text{who does what}\\to\\text{drill}','plan','scenario']]]],
mistakes:['An API without login and limit.','Looking only at the average accuracy after new data.','Changing the test set together with the training data.','Returning exact scores without need.','Learning from user feedback without a filter.','Fearing clever attacks while a database stands open.'],
map:['Security of models',[
 ['l','A new target','new',[['castle and living being','castle'],['why it is hard','hard']]],
 ['l','Six attacks','attacks',[['the list','list']]],
 ['l','Evasion','evasion',[['aimed changes','small'],['what helps','defend']]],
 ['l','Poisoning','poison',[['random or aimed','two'],['protection','signs']]],
 ['r','Privacy and theft','privacy',[['who was in it?','member'],['stealing','steal']]],
 ['r','Protection and cases','defence',[['seven areas','seven'],['the open door','api'],['planning','threat'],['Tay to DeepSeek','tay'],['interview answers','asked']]]]]};
